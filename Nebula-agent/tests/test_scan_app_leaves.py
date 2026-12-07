# -*- coding: utf-8 -*-
"""test_scan_app_leaves.py —— 把"app.js 不应残留零耦合可裸搬纯叶子"锁成回归网。

防漂移契约：tools/scan_app_leaves.py 是 app.js 模块化拆分的候选侦察器。A 档纯叶子(ext=0，body
不读任何模块级共享声明、可 byte-identical 裸搬)已全部采尽入 app_calc/app_data/app_core/app_utils。
本测试常驻锁两件事：
  1) 扫描器自身判 ext 的能力 load-bearing（微型 fixture：故意造一个 ext=0 纯叶子 + 一个 ext>=2
     高耦合叶子，断言扫描器确实把它们分别归入 ext=0 / ext>=2 —— 否则扫描器若坏成"永远报 ext=0=0"，
     下面的真实断言就是假绿）。这是 decoy 差分：去掉 fixture 里的共享引用，ext=0 数会变。
  2) 真实 app.js 的 ext=0 == 0（不回弹）。若将来 app.js 重新长出一个零耦合可裸搬纯叶子（搬迁被
     意外回退、或新加纯函数没搬去 app_calc），ext=0 变 >0 即红，提醒"这叶子该搬却没搬"。

只读：不写 app.js；fixture 写在系统 temp。退出码 0=绿。
"""
import io, os, re, sys, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
WS = os.path.dirname(HERE)  # Nebula-agent/
SCANNER = os.path.join(WS, "tools", "scan_app_leaves.py")
APP = os.path.join(WS, "serve", "web", "app.js")

fails = []
def ck(cond, msg):
    print(("  OK  " if cond else "  FAIL") + " " + msg)
    if not cond:
        fails.append(msg)


def run_scan(app_path, modules):
    """调扫描器，返回 (rc, ext0, ext1, ext2plus)。解析 stdout 三个计数行。"""
    cmd = [sys.executable, "-X", "utf8", SCANNER, app_path]
    if modules is not None:
        cmd += ["--modules", modules if modules else "__none__.js"]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    out = r.stdout or ""
    m0 = re.search(r"ext=0[^:]*:\s*(\d+)\s*==", out)
    m1 = re.search(r"ext=1[^:]*:\s*(\d+)\s*==", out)
    m2 = re.search(r"ext>=2[^:]*:\s*(\d+)\s*==", out)
    n0 = int(m0.group(1)) if m0 else -1
    n1 = int(m1.group(1)) if m1 else -1
    n2 = int(m2.group(1)) if m2 else -1
    return r.returncode, n0, n1, n2


# ---- T1: 微型 fixture 证扫描器判 ext 能力 load-bearing（decoy 差分）----
FIXTURE = (
    "const G = 1;\n"
    "let S = 2;\n"
    "function pureLeaf(a, b) {\n"      # ext=0：只用形参+内建，无共享声明引用，body>=5 行
    "  let t = a + b;\n"
    "  let u = t * 2;\n"
    "  let v = Math.floor(u);\n"
    "  let w = String(v).length;\n"
    "  return w + 1;\n"
    "}\n"
    "function coupledThing(x) {\n"     # ext>=2：引用两个共享声明 G、S + 共享函数 helper
    "  let y = G + x;\n"
    "  y += S;\n"
    "  y += helper(y);\n"
    "  return y * 2;\n"
    "}\n"
    "function helper(z) {\n"
    "  return z + 1;\n"
    "}\n"
)
tmp = tempfile.mkdtemp(prefix="scan_leaves_fix_")
fx = os.path.join(tmp, "app_fixture.js")
io.open(fx, "w", encoding="utf-8").write(FIXTURE)
rc, e0, e1, e2 = run_scan(fx, "")  # 无已搬模块（__none__.js 不存在 -> mod_top 空）
print("T1 fixture scan rc=%d ext0=%d ext1=%d ext2plus=%d" % (rc, e0, e1, e2))
ck(rc == 0, "scanner runs on fixture rc==0 (got %d)" % rc)
ck(e0 == 1, "scanner reports the one pure leaf as ext=0 (got %d)" % e0)
ck(e2 == 1, "scanner reports coupledThing as ext>=2 (helper body<5 filtered) (got %d)" % e2)
# DECOY 差分：去掉 coupledThing 里对 G/S/helper 的引用后，ext>=2 应下降（证 ext 计数 load-bearing
# 而非恒 0）。再造一份 coupled 变纯的版本。
FIX2 = FIXTURE.replace("  y += G + 0;\n", "").replace(
    "function coupledThing(x) {\n  let y = G + x;\n  y += S;\n  y += helper(y);\n  return y * 2;\n}",
    "function coupledThing(x) {\n  let y = x;\n  y += 1;\n  y += 2;\n  y += 3;\n  return y;\n}")
fx2 = os.path.join(tmp, "app_fixture2.js")
io.open(fx2, "w", encoding="utf-8").write(FIX2)
rc2, e0_2, _, e2_2 = run_scan(fx2, "")
print("T1-decoy fixture2 ext0=%d ext2plus=%d" % (e0_2, e2_2))
ck(e0_2 == 2 and e2_2 == 0,
   "DECOY: pure-ing coupledThing flips ext0 1->2 and ext2 1->0 (got ext0=%d ext2=%d)" % (e0_2, e2_2))

# ---- T2: 真实 app.js ext=0 不回弹 ----
rcA, e0A, e1A, e2A = run_scan(APP, None)
print("T2 real app.js rc=%d ext0=%d ext1=%d ext2plus=%d" % (rcA, e0A, e1A, e2A))
ck(rcA == 0, "scanner runs on real app.js rc==0 (got %d)" % rcA)
ck(e0A == 0, "app.js ext=0 == 0 (no un-harvested pure leaf; got %d)" % e0A)

print("test_scan_app_leaves: %s (%d fails)" % ("PASS" if not fails else "FAIL", len(fails)))
sys.exit(1 if fails else 0)
