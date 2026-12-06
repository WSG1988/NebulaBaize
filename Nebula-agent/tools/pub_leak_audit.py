# -*- coding: utf-8 -*-
"""pub_leak_audit.py —— 把"某个 git 提交树 / 目录 全树脱敏扫描"固化成可复用、可回归工具。

互补分工：
  * secret_scan.py   = 扫工作区被 git 跟踪文件（push 前拦截门禁）。
  * pub_leak_audit.py= 扫【git 提交树（默认 origin/main，即实际公开内容）或普通目录】，
                       判据复用 secret_scan 的密钥形态集；额外查个人信息词；
                       脱敏只报 file:line、不吐 token/词本体（连前缀都不泄）。

判据铁律：
  * 密钥形态复用 secret_scan 的 CREDENTIAL_PATTERNS/_is_placeholder/IGNORED_PATH_RE 作
    唯一真相源（try/except 双路径 import），绝不复制 —— 两处判据永不漂移。
  * 个人信息词 + 版权头署名一律用字符串拼接构造（如 "时空"+"象容"），使脚本源码字节
    不含连续词 —— 脚本被 git 跟踪后会被自扫；配套测试把该性质锁成契约。
  * 默认跳过版权头署名行（设计性可见、非意外泄露）；--include-copyright 可含头复扫。

性能：密钥形态与隐私词均用【单次 git grep】取 path:line（非逐文件 cat-file），再在命中行
      本地跑 CREDENTIAL_PATTERNS 过滤占位 —— 一次进程调用扫全树，快。

用法：
  python -X utf8 tools/pub_leak_audit.py               # 扫 origin/main
  python -X utf8 tools/pub_leak_audit.py <ref>         # 扫指定 ref 的提交树
  python -X utf8 tools/pub_leak_audit.py --words "词1,词2"
  python -X utf8 tools/pub_leak_audit.py --include-copyright

退出码：0 = 干净；1 = 至少一处发现；2 = 用法/ref 错误。
"""
import os
import re
import sys
import subprocess

_HERE = os.path.dirname(os.path.abspath(__file__))
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)
try:
    from secret_scan import CREDENTIAL_PATTERNS, IGNORED_PATH_RE, _is_placeholder
except ImportError:  # 直接以仓库根运行时
    from tools.secret_scan import CREDENTIAL_PATTERNS, IGNORED_PATH_RE, _is_placeholder

# 个人信息词（拼接构造防自扫；只应住在 gitignored private.md 里）。
DEFAULT_PRIVACY_WORDS = ["\u65f6\u7a7a" + "\u8c61\u5bb9", "\u5bb6" + "\u5e84"]
# 版权头署名（设计性可见的法律署名，非意外泄露）—— 默认跳过；--include-copyright 计入。
COPYRIGHT_SIG = "(c) 2026 " + "\u65f6\u7a7a" + "\u8c61\u5bb9"


def _run(args, cwd):
    return subprocess.run(["git", "-C", cwd] + list(args),
                          capture_output=True, text=True, encoding="utf-8", errors="replace")


def is_git_repo(path):
    r = subprocess.run(["git", "-C", path, "rev-parse", "--git-dir"],
                       capture_output=True)
    return r.returncode == 0


def resolve_repo_root(path):
    r = _run(["rev-parse", "--show-toplevel"], path)
    if r.returncode == 0 and r.stdout.strip():
        return r.stdout.strip()
    return os.path.abspath(path)


def _resolve_ref(root, ref):
    r = _run(["rev-parse", "--verify", "--quiet", ref], root)
    return r.returncode == 0 and bool(r.stdout.strip())


def _skip(path):
    return bool(IGNORED_PATH_RE.search(path.replace("\\", "/")))


def _build_alt(words):
    """把若干词编成一个 alternation 正则；无词返回 None。"""
    ws = [w for w in words if w]
    if not ws:
        return None
    return "(?:" + "|".join(re.escape(w) for w in ws) + ")"


def _collect_lines_gitgrep(root, ref, regex):
    """单次 git grep -I -n -E 取命中行。返回 [(path, line_no, text)]。
    注意：不依赖 git 的 alternation 语义（用本地 regex 重过滤，保证可移植）。"""
    if regex is None:
        return []
    r = _run(["grep", "-I", "-n", "-E", "-e", regex, ref], root)
    if r.returncode not in (0, 1):
        return []
    out = []
    for ln in r.stdout.splitlines():
        if not ln.strip():
            continue
        parts = ln.split(":", 2)
        if len(parts) < 2:
            continue
        path, lineno, text = parts[0], parts[1], (parts[2] if len(parts) > 2 else "")
        try:
            out.append((path, int(lineno), text))
        except ValueError:
            continue
    return out


def _collect_lines_walk(root):
    """非 git 上下文：walk 目录取 (path, line_no, text)。跳过 .git 与 ignored 路径。"""
    out = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d != ".git"]
        for fn in filenames:
            full = os.path.join(dirpath, fn)
            rel = os.path.relpath(full, root).replace("\\", "/")
            if _skip(rel):
                continue
            try:
                with open(full, "rb") as fh:
                    raw = fh.read()
            except OSError:
                continue
            if b"\0" in raw[:8192]:
                continue
            for i, line in enumerate(raw.decode("utf-8", errors="replace").splitlines(), 1):
                out.append((rel, i, line))
    return out


def _scan_one_line(text):
    """对一行文本跑密钥形态集，返回真实（非占位）token 列表。"""
    toks = []
    for rule, pat in CREDENTIAL_PATTERNS:
        for m in pat.finditer(text):
            tok = m.group(m.lastindex or 0) if m.lastindex else m.group(0)
            if not _is_placeholder(tok):
                toks.append(rule)
    return toks


def scan_tree(root, ref=None, privacy_words=None, include_copyright=False):
    """扫一棵树，返回 {"secrets":[(path,line,rule)], "privacy":[(path,line)]}。
    ref 给定=扫该 git 提交树；ref 为 None=扫 root 目录（非 git 退化）。
    渲染永不带 token / 词本体。"""
    words = privacy_words if privacy_words is not None else DEFAULT_PRIVACY_WORDS
    secrets, privacy = [], []

    if ref is not None:
        if not _resolve_ref(root, ref):
            return {"secrets": [], "privacy": []}
        secret_lines = _collect_lines_gitgrep(root, ref, r"sk-|AKIA|gh[pousr]_|xox|AIza|SG\.|hf_")
        priv_alt = _build_alt(words)
        priv_lines = _collect_lines_gitgrep(root, ref, priv_alt) if priv_alt else []
    else:
        all_lines = _collect_lines_walk(root)
        secret_lines = [t for t in all_lines if _scan_one_line(t[2])]
        priv_alt = _build_alt(words)
        priv_lines = [t for t in all_lines if priv_alt and re.search(priv_alt, t[2])] if priv_alt else []

    # secrets：本地重跑形态过滤（git grep 的粗筛可能有假阳，此处用同一真相源精筛）
    for path, lineno, text in secret_lines:
        if _skip(path):
            continue
        for rule in _scan_one_line(text):
            secrets.append((path, lineno, rule))

    # privacy：本地重跑 alternation 精筛 + 跳过版权头
    for path, lineno, text in priv_lines:
        if _skip(path):
            continue
        if (not include_copyright) and COPYRIGHT_SIG in text:
            continue
        if priv_alt and re.search(priv_alt, text):
            privacy.append((path, lineno))

    return {"secrets": secrets, "privacy": privacy}


def render(result):
    """只 file:line（密钥带 rule），不含本体/前缀 —— 脱敏不变式本体。"""
    out = []
    s = result["secrets"]
    if s:
        out.append("SECRET-SHAPE HITS (%d):" % len(s))
        for path, ln, rule in s:
            out.append("  %s:%d  [%s]" % (path, ln, rule))
    p = result["privacy"]
    if p:
        out.append("PRIVACY-WORD HITS (%d):" % len(p))
        for path, ln in p:
            out.append("  %s:%d" % (path, ln))
    return out


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    ref = "origin/main"
    words = list(DEFAULT_PRIVACY_WORDS)
    include_copyright = False
    i = 0
    while i < len(argv):
        if argv[i] == "--include-copyright":
            include_copyright = True
            i += 1
        elif argv[i] == "--words" and i + 1 < len(argv):
            words = [w for w in argv[i + 1].split(",") if w]
            i += 2
        else:
            ref = argv[i]
            i += 1

    root = resolve_repo_root(os.path.dirname(_HERE))
    if is_git_repo(root) and not _resolve_ref(root, ref):
        print("pub-leak-audit: ref not found: %s" % ref)
        return 2
    if is_git_repo(root):
        result = scan_tree(root, ref, words, include_copyright)
    else:
        result = scan_tree(root, None, words, include_copyright)

    lines = render(result)
    ns, np = len(result["secrets"]), len(result["privacy"])
    if ns or np:
        print("pub-leak-audit: RED  secrets=%d privacy=%d" % (ns, np))
        for l in lines:
            print(l)
        return 1
    print("pub-leak-audit: ALL GREEN  secrets=0 privacy=0  (no token / no privacy word)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
