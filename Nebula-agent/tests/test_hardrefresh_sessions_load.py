#!/usr/bin/env python3
# -*- coding: utf-8 -*-
# Hard-refresh sessions-loss regression (Ctrl+F5 丢历史根因防护).
# 真身差分：从 serve/web/app.js 提取 store.get 门槛与 _idbWarm 大值登记两段的
# 真实源码（不是手写复刻），用注入的 mock 环境跑 boot 竞态差分：
#   CONTROL（旧行为：warm 不按体积登记 _idbKeys）-> 大值 sessions 走 localStorage
#     分支被误读成默认 []（即刷新"丢"大段历史的根因）；
#   FIX（新行为：P1 按 JSON 体积 > IDB_THRESHOLD 登记 _idbKeys）-> store.get 命中
#     _idbCache 读到 sessions 真值。CONTROL 必空 / FIX 必非空，二者严格不同即
#     load-bearing。纯 stdlib、不依赖真 IndexedDB。
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent
APP = os.path.join(ROOT, "serve", "web", "app.js")
src = open(APP, "rb").read().decode("utf-8", "replace").replace("\r\n", "\n")


def _extract_one(rx, label):
    ms = re.findall(rx, src)
    if len(ms) != 1:
        raise SystemExit("EXTRACT %s count=%d (expected 1) -- source-drift guard" % (label, len(ms)))
    return ms[0]


# 静态锁三处真身存在（防漂移）：get 门槛 / P1 warm 登记 / P2 uiStateBoot 登记
get_line = _extract_one(
    r'if \(_idbKeys\.has\(k\)\) return \(k in _idbCache\) \? _idbCache\[k\] : d;', "get-threshold")
p1_line = _extract_one(
    r'\bif \(vs\[i\] !== undefined && JSON\.stringify\(vs\[i\]\)\.length > IDB_THRESHOLD\) _idbKeys\.add\(ks\[i\]\)', "P1-warm-register")
p2_line = _extract_one(
    r'\bif \(JSON\.stringify\(doc\[k\]\)\.length > IDB_THRESHOLD\) _idbKeys\.add\(k\)', "P2-uifill-register")

# 从真身源码取 IDB_THRESHOLD 数值
mt = re.search(r'IDB_THRESHOLD\s*=\s*(\d+)\s*\*\s*(\d+)', src)
if not mt:
    raise SystemExit("EXTRACT IDB_THRESHOLD failed")
THRESH = int(mt.group(1)) * int(mt.group(2))

# 行为差分仿真（用 Node 跑提取出的真身判据，注入 mock 环境）
import json
import subprocess

JS = r'''
// mock 环境：sessions 是 >IDB_THRESHOLD 大值，只存在于 _idbCache（IndexedDB），
// 从无 localStorage 副本（>256KB 只进 IDB 不写 localStorage）—— 与真实落盘模型一致。
const THRESH = __THRESH__;
const bigSessions = [{role:"u",content:"x".repeat(THRESH + 16)}];  // stringify 必 > THRESH

function makeStore(register) {
  const _idbCache = { sessions: bigSessions };   // IndexedDB 预热灌入的真值
  const _idbKeys = new Set();
  const localStorage = { getItem: () => null };  // sessions 从无 localStorage 副本
  const IDB_THRESHOLD = THRESH;
  const ks = ["sessions"], vs = [bigSessions];
  if (register) {
    // 真身 P1 登记逻辑（从 app.js 原文提取注入，单条 if 引用 ks[i]/vs[i]，外层补 for）
    for (let i = 0; i < ks.length; i++) { __P1__ }
  }
  // 真身 store.get 门槛（从 app.js 原文提取注入）
  __GET__
  return store.get("sessions", []);
}

// CONTROL = 旧代码（warm 不登记 _idbKeys）：大值 sessions 误走 localStorage -> []
// FIX     = 新代码（warm 按体积登记 _idbKeys）：get 命中 _idbCache -> 真值
const control = makeStore(false);
const fix = makeStore(true);
console.log(JSON.stringify({
  controlEmpty: Array.isArray(control) && control.length === 0,
  fixReal: Array.isArray(fix) && fix.length === 1 && fix[0].content.length > THRESH,
  differs: (control.length === 0) && (fix.length === 1),
}));
'''
js = (JS.replace("__THRESH__", str(THRESH))
        .replace("__P1__", p1_line)
        .replace("__GET__", "const store = { get(k, d) {\n  " + get_line.strip() + "\n  try { const v = localStorage.getItem(\"strata.\" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }\n} };"))

node = None
for cand in [r"E:\Program Files\nodejs\node.exe", "node"]:
    try:
        r0 = subprocess.run([cand, "-v"], capture_output=True, timeout=10)
        if r0.returncode == 0:
            node = cand
            break
    except Exception:
        continue
if node is None:
    print("SKIP: node not found")
    sys.exit(0)

r = subprocess.run([node, "-e", js], capture_output=True, text=True, encoding="utf-8", errors="replace")
if r.returncode != 0:
    print("HARDREFRESH FAIL: node error:", r.stderr.strip()[:300])
    sys.exit(1)
try:
    res = json.loads(r.stdout.strip())
except Exception:
    print("HARDREFRESH FAIL: bad output:", r.stdout[:200])
    sys.exit(1)

fails = 0
def ok(name, cond):
    global fails
    if cond:
        print("  OK   " + name)
    else:
        print("  FAIL " + name); fails += 1

ok("L1 get 门槛源码锁（_idbKeys.has -> _idbCache）存在", "if (_idbKeys.has(k))" in get_line)
ok("L2 P1 _idbWarm 按体积登记 _idbKeys 源码锁存在", "_idbKeys.add(ks[i])" in p1_line)
ok("L3 P2 uiStateBoot 回填登记 _idbKeys 源码锁存在", "_idbKeys.add(k)" in p2_line)
ok("D1 CONTROL(旧/不登记) 大值 sessions 被误读成空 []", res.get("controlEmpty") is True)
ok("D2 FIX(新/登记) store.get 命中 _idbCache 读到 sessions 真值", res.get("fixReal") is True)
ok("D3 差分 load-bearing（旧空 vs 新真值，仅登记 _idbKeys 翻转结果）", res.get("differs") is True)

print("HARDREFRESH:", "ALL GREEN" if fails == 0 else "%d FAILS" % fails)
sys.exit(0 if fails == 0 else 1)
