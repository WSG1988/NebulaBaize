# -*- coding: utf-8 -*-
# [hard-refresh cache-bust 2026-12-19] 锁定 http_server 对 index.html 的 ?v=<VERSION> serve 时注入契约。
# 后端在 SERVE 时把 web/*.js <script src> 打上 ?v=VERSION（CTRL+F5 逐资源 revalidate 不会新旧 JS 混载）；
# 磁盘 index.html 必须保持【无 query】，这样所有读磁盘 index.html 的测试（加载序 contract、jsdom boot
# marker、test_tri_party_scripts）零改动。本门禁【不依赖运行中的 8099】：从生产源码里抽出真实注入正则的
# 字节串（防漂移：改了生产正则它就跟着变），对磁盘 index.html 套用，并断言四条契约。
#   C1 注入后恰好 7 个 web/*.js <script> 带 ?v=<VERSION>（i18n/app_utils/app_calc/app_data/app_core/app/admin）
#   C2 注入的 ?v= 值 == ROOT/VERSION 文件当前值（单一真源）
#   C3 磁盘 index.html 本身 ?v= 数为 0（注入只在 serve 时发生，磁盘保持干净）
#   C4 注入后加载序仍是 app_calc < app_data < app（契约不破；注入只加 query 不动顺序）
# 纯 stdlib；stdout 纯 ASCII；无网络、不起服务器。Run: python -X utf8 tests/test_index_verinject.py
import io, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # Nebula-agent/
HS   = os.path.join(ROOT, "runtime", "http_server.py")
IDX  = os.path.join(ROOT, "serve", "web", "index.html")
VFILE = os.path.join(ROOT, "VERSION")

FAILURES = []
def check(label, cond, extra=""):
    print("  " + ("OK  " if cond else "FAIL") + "  " + label + (("  " + str(extra)) if extra else ""))
    if not cond:
        FAILURES.append(label)

def main():
    hs_src = io.open(HS, encoding="utf-8", errors="replace").read()
    ver = io.open(VFILE, encoding="utf-8").read().strip()
    disk = open(IDX, "rb").read()

    # C3 先验磁盘干净：磁盘 index.html 必须【没有】任何 ?v= （否则方案B退化成方案A、测试侵入回来了）
    check("C3 on-disk index.html has ZERO ?v= (injection is serve-time only)",
          disk.count(b"?v=") == 0, disk.count(b"?v="))

    # 从生产源码里抽出真实注入用的正则字节串 rb'(<script\s+src="web/[\w.-]+)(\.js)(")'，防测试正则与生产漂移
    m = re.search(r"rb'(.*?script.*?src.*?web.*?\.js.*?)'", hs_src)
    check("the inject regex is extractable from http_server.py source", bool(m), m.group(1) if m else None)
    if not m:
        return
    pat = m.group(1)
    # 用真实正则（\s 等转义在 bytes 正则里生效）对磁盘 body 套用，复刻生产注入：query 插在 .js 与 " 之间
    injected = re.sub(pat.encode("ascii"),
                      lambda mm: mm.group(1) + mm.group(2) + ("?v=" + ver).encode("ascii") + mm.group(3),
                      disk)

    # C1 注入后恰好 7 个 ?v=（且没有多余：注入前磁盘是 0）
    n = injected.count(b"?v=")
    check("C1 inject adds EXACTLY 7 ?v= web/*.js stamps", n == 7, n)

    # C2 每个 ?v= 都等于 VERSION 文件值
    q_ok = injected.count(("?v=" + ver).encode("ascii")) == 7
    check("C2 every ?v= value == ROOT/VERSION content", q_ok, ("?v=" + ver))

    # C4 加载序注入后仍 app_calc < app_data < app（注入只加 query 不改顺序）
    def pos(name):
        # 注入后 src 是 web/<name>.js?v=<ver>，定位须含 .js（与下方 well-formed 断言一致）
        return injected.find(('src="web/%s.js?v=' % name).encode("ascii"))
    pc, pd, pa = pos("app_calc"), pos("app_data"), pos("app")
    order_ok = pc != -1 and pd != -1 and pa != -1 and pc < pd < pa
    check("C4 post-inject load order stays app_calc < app_data < app", order_ok, (pc, pd, pa))

    # 额外：每个注入后的 src 仍是 web/<name>.js?v=... 形式，没把文件名拼坏（防 group 切错）
    names = ["i18n", "app_utils", "app_calc", "app_data", "app_core", "app", "admin"]
    all_ok = all(('src="web/%s.js?v=%s"' % (nm, ver)).encode("ascii") in injected for nm in names)
    check("inject produces well-formed web/<name>.js?v= URLs for all 7", all_ok,
          [nm for nm in names if ('src="web/%s.js?v=%s"' % (nm, ver)).encode("ascii") not in injected])

if __name__ == "__main__":
    main()
    print("")
    if FAILURES:
        print("INDEX-VERINJECT: %d FAILED" % len(FAILURES))
        for f in FAILURES:
            print("  - " + f)
        sys.exit(1)
    print("INDEX-VERINJECT: ALL PASSED")
