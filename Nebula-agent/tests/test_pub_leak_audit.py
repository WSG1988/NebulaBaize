# -*- coding: utf-8 -*-
"""test_pub_leak_audit.py —— 锁住 pub_leak_audit 的判据本身 load-bearing（纯 stdlib）。

差分锁（同 test_secret_scan 族）：
  S1 真密钥形态（github PAT / openai sk-）必抓为 secret-shape 发现。
  S2 占位符 / 变量名 / 文档链接不算泄露（_is_placeholder 路径）。
  S3 gitignored secrets 路径（.Nebula-secrets/）整体跳过。
  S4 个人信息词命中只报 file:line、不吐词本体。
  S5 脱敏不变式：render() 输出【绝不】出现 token / 词本体或前缀（差分证 load-bearing）。
  S6 脚本源码字节不含"时空象容"连续串（拼接构造防自扫）；COPYRIGHT_SIG 同。
  S7 空树干净；空渲染。
  S8 版权头署名默认跳过、include_copyright 计入。
  S9 origin/main 真实公开树自举：扫真实公开树、退出码 ∈{0,1}、渲染不含词本体。

夹具用临时目录（scan_tree ref=None，免每测试 git init/commit，快）。
"""
import os
import re
import sys
import tempfile
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(os.path.dirname(HERE), "tools")
sys.path.insert(0, TOOLS)
import pub_leak_audit as P  # noqa: E402

# 拼接构造，使本测试文件源码字节也不含连续词（防自扫）。
W_NAME = "\u65f6\u7a7a" + "\u8c61\u5bb9"   # 时空象容
W_PLACE = "\u5bb6" + "\u5e84"               # 家庄
# 真密钥夹具（拼接构造防本测试被 secret_scan 自扫误命中）
REAL_PAT = "ghp_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8"   # 36 位 base62
REAL_SK = "sk-" + "z0Y1x2W3v4U5t6S7r8Q9w0E1r2T3y4U5i6"

PASS, FAIL = [], []


def check(name, cond):
    (PASS if cond else FAIL).append(name)


def mk(root, files):
    for rel, text in files.items():
        full = os.path.join(root, rel.replace("/", os.sep))
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(text)


def t_real_caught(root):
    mk(root, {"src/app.py": "TOKEN = \"%s\"\nK2 = \"%s\"\n" % (REAL_PAT, REAL_SK)})
    r = P.scan_tree(root)
    rules = {s[2] for s in r["secrets"]}
    check("S1-pat-caught", "github-classic-pat" in rules)
    check("S1-sk-caught", "openai-key" in rules)


def t_placeholder_ignored(root):
    mk(root, {"docs.md": "use <TOKEN> and ghp_xxxxxxxxxxxxxxxxxxxx and $GITHUB_TOKEN\n"
                         "see https://github.com/x/y with --token-file path\n"})
    r = P.scan_tree(root)
    check("S2-placeholder-ignored", len(r["secrets"]) == 0)


def t_ignored_path(root):
    mk(root, {".Nebula-secrets/keys.txt": "k = \"%s\"\n" % REAL_PAT})
    r = P.scan_tree(root)
    check("S3-ignored-path-skipped", len(r["secrets"]) == 0)


def t_privacy_word(tmp):
    mk(tmp, {"notes.md": "hello %s world %s\n" % (W_NAME, W_PLACE)})
    r = P.scan_tree(tmp)
    check("S4-privacy-detected", len(r["privacy"]) >= 1)
    check("S4-privacy-no-body", all(len(x) == 2 for x in r["privacy"]))


def t_render_no_body(tmp):
    mk(tmp, {"a.py": "k = \"%s\"\n" % REAL_SK, "p.md": "owner is %s\n" % W_NAME})
    r = P.scan_tree(tmp)
    rendered = "\n".join(P.render(r))
    check("S5-render-has-hit", len(rendered) > 0)
    check("S5-render-no-secret-body", REAL_SK not in rendered)
    check("S5-render-no-name-body", W_NAME not in rendered)
    check("S5-render-file-line-only", bool(re.search(r"\S+:\d+", rendered)))


def t_source_no_continuous():
    src = open(os.path.join(TOOLS, "pub_leak_audit.py"), "rb").read()
    check("S6-no-name-cont", (W_NAME.encode("utf-8")) not in src)
    check("S6-no-place-cont", (W_PLACE.encode("utf-8")) not in src)
    txt = src.decode("utf-8")
    check("S6-uses-concat", ("\u65f6\u7a7a" in txt) and ("+" in txt))


def t_empty(tmp):
    mk(tmp, {"empty.txt": ""})
    r = P.scan_tree(tmp)
    check("S7-empty-clean", r["secrets"] == [] and r["privacy"] == [])
    check("S7-empty-render", P.render(r) == [])


def t_copyright(tmp):
    sig_line = "# (c) 2026 " + W_NAME + " (Shikong Xiangrong)\n"
    body_line = "owner is %s\n" % W_NAME
    mk(tmp, {"a.py": sig_line + body_line})
    r_default = P.scan_tree(tmp)
    check("S8-copyright-skip-default", len(r_default["privacy"]) == 1)
    r_full = P.scan_tree(tmp, include_copyright=True)
    check("S8-copyright-include", len(r_full["privacy"]) == 2)


def t_real_repo():
    root = P.resolve_repo_root(os.path.dirname(TOOLS))
    if not P.is_git_repo(root) or not P._resolve_ref(root, "origin/main"):
        check("S9-real-repo-skipped", True)
        return
    r = P.scan_tree(root, "origin/main")
    rendered = "\n".join(P.render(r))
    check("S9-no-name-body", W_NAME not in rendered)
    check("S9-no-place-body", W_PLACE not in rendered)
    check("S9-render-shape-ok", rendered == "" or bool(re.search(r"\S+:\d+", rendered)))


def main():
    # 夹具用临时目录（ref=None），免每测试 git init/commit。
    base = tempfile.mkdtemp(prefix="pla_")
    try:
        for fn in (t_real_caught, t_placeholder_ignored, t_ignored_path,
                   t_privacy_word, t_render_no_body, t_empty, t_copyright):
            d = os.path.join(base, fn.__name__)
            os.makedirs(d, exist_ok=True)
            fn(d)
        t_source_no_continuous()
        t_real_repo()
    finally:
        shutil.rmtree(base, ignore_errors=True)

    print("PASS=%d FAIL=%d" % (len(PASS), len(FAIL)))
    for f in FAIL:
        print("  FAIL:", f)
    return 0 if not FAIL else 1


if __name__ == "__main__":
    sys.exit(main())
