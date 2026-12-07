# -*- coding: utf-8 -*-
"""scan_app_leaves.py —— 把"app.js 顶层函数按状态耦合度(ext)分档"的只读候选扫描固化成可复用工具。

用途：app.js 模块化拆分(A/B/C 档)的候选侦察。日后想深拆时一键重扫，据 ext 分布决定「是否还有
零耦合可裸搬叶子」——不替人做最终研判(纪律要求逐个读 body 核验)，只把候选按耦合度排出来。

ext(external-deps) 定义：一个顶层 function 的 body 内引用的、住在 app.js 或已搬模块
(app_calc/app_data/app_core/app_utils) 里的「模块级共享声明名」的个数(减去形参、减去 body 内
局部 const/let/var/参数同名遮蔽、减去 realm global/Math/Object/String/JSON/... 这些不在 app.js
顶层声明里的内建)。ext=0 = body 不读任何模块级共享态 = 可 byte-identical 裸搬(A/B 档纯叶子)。

判据/局限：
  * 这是粗筛，不是终审——扫描器对「对象默认值参数」「模板字符串 ${} 内代码」「property-key-as-
    computed」有启发式误差(历史上把 renderTotals/buildRequestCurl 误报 ext=0)，故每个候选仍须
    逐个读 body 研判后再搬。
  * 只读：不改任何文件、不写盘、退出码恒 0(除非 app.js 读不到)。
  * ext>=2 = C 档高耦合硬骨头(视图/流式/状态多对多)，需 AppState.resolveHelper 接缝逐叶研判。

用法：python tools/scan_app_leaves.py [app.js 路径] [--modules a.js,b.js] [--min-lines N]
"""
import io, os, re, sys, argparse

HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.dirname(HERE)  # Nebula-agent/
DEFAULT_APP = os.path.join(WS, "serve", "web", "app.js")
DEFAULT_MODULES = ["app_calc.js", "app_data.js", "app_core.js", "app_utils.js"]


def read(p):
    return io.open(p, "r", encoding="utf-8", errors="replace").read()


def balance(s, open_idx, op="{", cl="}"):
    depth = 0
    i = open_idx
    while i < len(s):
        if s[i] == op:
            depth += 1
        elif s[i] == cl:
            depth -= 1
            if depth == 0:
                return s[open_idx:i + 1], i
        i += 1
    return s[open_idx:], len(s)


def paren_after(s, from_idx):
    """返回 s 中第一个 ( 起、括号平衡闭合的参数串(正确处理对象默认值里的嵌套括号)。"""
    i = s.find("(", from_idx)
    if i == -1:
        return "", from_idx
    body, _ = balance(s, i, "(", ")")
    return body[1:-1], i


def strip_code(s):
    """去 // 行注释、/* */ 块注释、字符串内容；模板字符串保留 ${...} 内代码(修 v1 模板盲区)。"""
    out = []
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        d = s[i + 1] if i + 1 < n else ""
        if c == "/" and d == "/":
            j = s.find("\n", i)
            i = j if j != -1 else n
            continue
        if c == "/" and d == "*":
            j = s.find("*/", i)
            i = j + 2 if j != -1 else n
            continue
        if c in "\"'":
            q = c
            i += 1
            while i < n and s[i] != q:
                if s[i] == "\\":
                    i += 1
                i += 1
            i += 1
            out.append(" ")
            continue
        if c == "`":
            i += 1
            out.append(" ")
            while i < n and s[i] != "`":
                if s[i] == "\\":
                    i += 2
                    continue
                if s[i] == "$" and i + 1 < n and s[i + 1] == "{":
                    depth = 1
                    i += 2
                    out.append(" (")
                    while i < n and depth > 0:
                        ch = s[i]
                        if ch == "{":
                            depth += 1
                        elif ch == "}":
                            depth -= 1
                        if depth > 0:
                            out.append(ch)
                        i += 1
                    out.append(") ")
                    continue
                i += 1
                out.append(" ")
            i += 1
            continue
        out.append(c)
        i += 1
    return "".join(out)


def top_decl_names(src):
    """col-0 function 名 + col-0 const/let/var 标识符。"""
    names = set()
    for m in re.finditer(r"^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)", src, re.M):
        names.add(m.group(1))
    for m in re.finditer(r"^(?:const|let|var)\s+(.{0,200})", src, re.M):
        for idm in re.finditer(r"[A-Za-z_$][\w$]*", m.group(1)):
            names.add(idm.group(0))
    return names


def scan(app_path, module_paths, min_lines):
    app = read(app_path)
    app_top = top_decl_names(app)
    mod_top = set()
    for mp in module_paths:
        if os.path.isfile(mp):
            mod_top |= top_decl_names(read(mp))
    shared = (app_top | mod_top) - {"module", "exports", "require", "__name__"}

    rows = []
    for m in re.finditer(r"^([ \t]*)(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(", app, re.M):
        if m.group(1) != "":
            continue  # 仅 col-0 顶层函数
        name = m.group(2)
        params, _ = paren_after(app, m.end() - 1)
        brace = app.find("{", m.end() - 1)
        if brace == -1:
            continue
        body, _ = balance(app, brace)
        lines = body.count("\n") + 1
        if lines < min_lines:
            continue
        bs = strip_code(body)
        params_set = set(re.findall(r"[A-Za-z_$][\w$]*", params))
        locals_ = set(re.findall(r"\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)", bs))
        locals_ |= set(re.findall(r"\bfunction\s+([A-Za-z_$][\w$]*)", bs))
        refs = set(re.findall(r"[A-Za-z_$][\w$]*", bs))
        refs -= params_set
        refs -= locals_
        ext = sorted(r for r in refs if r in shared and r != name)
        rows.append((name, lines, ext, len(ext)))

    ext0 = sorted([(n, l) for n, l, e, c in rows if c == 0], key=lambda x: -x[1])
    ext1 = sorted([(n, l, e) for n, l, e, c in rows if c == 1], key=lambda x: -x[1])
    n2 = sum(1 for _, _, _, c in rows if c >= 2)
    return rows, ext0, ext1, n2


def main():
    ap = argparse.ArgumentParser(description="app.js 顶层函数 ext 分档只读扫描")
    ap.add_argument("app", nargs="?", default=DEFAULT_APP)
    ap.add_argument("--modules", default=None, help="逗号分隔已搬模块名(相对 serve/web 或绝对路径)")
    ap.add_argument("--min-lines", type=int, default=5, dest="min_lines")
    a = ap.parse_args()
    web = os.path.join(WS, "serve", "web")
    if a.modules:
        mods = []
        for x in a.modules.split(","):
            x = x.strip()
            if not x:
                continue
            mods.append(x if os.path.isabs(x) else os.path.join(web, x))
    else:
        mods = [os.path.join(web, m) for m in DEFAULT_MODULES]
    if not os.path.isfile(a.app):
        sys.stderr.write("ERR app not found: %s\n" % a.app)
        return 1
    rows, ext0, ext1, n2 = scan(a.app, mods, a.min_lines)
    print("APP = %s" % a.app)
    print("top-level function (body>= %d lines) = %d" % (a.min_lines, len(rows)))
    print("== ext=0  (零模块级共享态耦合，可 byte-identical 裸搬 / A·B 档候选): %d ==" % len(ext0))
    for n, l in ext0:
        print("   %-28s %d 行" % (n, l))
    print("== ext=1  (引用 1 个共享声明，走 AppState.resolveHelper 接缝可拆): %d ==" % len(ext1))
    for n, l, e in ext1[:40]:
        print("   %-28s %d 行  deps=%s" % (n, l, e))
    print("== ext>=2 (C 档高耦合硬骨头，多对多，需逐叶研判): %d ==" % n2)
    print("(粗筛非终审：ext=0 仍须逐个读 body 核验对象默认值/模板/property-key 启发式误差)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
