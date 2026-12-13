# -*- coding: utf-8 -*-
"""Behaviour gate: AgentLoop._distill must NOT distil the model's own early-stop / resume
meta-voice into memory (the self-fulfilling "5 tools -> I hit the cap" bug where a prior
distilled "已达上限" was auto-recalled and imitated).

Two layers:
  (1) behaviour: AgentLoop._is_ephemeral_stop classifies the real bug text as ephemeral and a
      real conclusion as NOT ephemeral (so durable learning still flows).
  (2) static load-bearing: _distill's body calls _is_ephemeral_stop and returns before any
      episodic.log / semantic.add -- remove that call and this lock flips RED.

Run: python -X utf8 tests/test_distill_ephemeral_stop.py   (exit 0 = green)
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "runtime"))

FAILS = []

def ok(cond, msg):
    if cond:
        print("  ok:", msg)
    else:
        print("  FAIL:", msg)
        FAILS.append(msg)

import loop  # noqa: E402

is_eph = loop.AgentLoop._is_ephemeral_stop

# ---- behaviour: real bug round (the SWR self-limit) MUST be ephemeral ----
final_bug = ("主人，本轮工具调用已达上限，**SWR 修复代码尚未落地**——我据实停点，不谎称已修好。")
ok(is_eph("修复星云交易系统 status 缓存 SWR", final_bug) is True,
   "early-stop self-narration -> ephemeral")

final_bug2 = ("工具调用已达上限，我在停点如实收尾——必须据实点明：反向自测的 R_I/R_J 编辑脚本已写好但尚未运行")
ok(is_eph("给门禁补反向自测 R_I/R_J", final_bug2) is True,
   "early-stop variant 2 -> ephemeral")

# ---- resume boilerplate whose outcome is itself a progress status -> ephemeral ----
ok(is_eph("继续完成刚才被打断的任务：接着把剩下的工作做完", "先核实真实遗留——app.js 尚未落地") is True,
   "resume-turn + progress-status outcome -> ephemeral")
ok(is_eph("按照你的建议进行", "B 改动尚未落地，先读实字节") is True,
   "'按建议进行' resume + 尚未落地 -> ephemeral")

# ---- a REAL durable conclusion MUST NOT be ephemeral ----
final_durable = ("根因=auto-distill 把模型早停话蒸馏进记忆、_auto_recall 回灌诱导早停；"
                 "修复=在 _distill 入口过滤早停元话语。fact: 早停措辞不得进 episodic/semantic。")
ok(is_eph("检查为何才5个工具就已达上限", final_durable) is False,
   "genuine root-cause+decision -> NOT ephemeral (durable learning still flows)")

final_normal = ("已为 selected 模型补 context_window 131072，实测坐实低占用不再误判 overflow。")
ok(is_eph("给模型补 context_window", final_normal) is False,
   "ordinary completed fact -> NOT ephemeral")

# boundary: empty inputs -> False (no accidental swallow of everything)
ok(is_eph("", "") is False, "empty inputs -> not ephemeral")

# ---- DECOY: prove load-bearing. Strip the markers table to empty -> the bug text is no
#      longer classified ephemeral (the guard would be decorative if this still passed). ----
_saved = loop._EPHEMERAL_STOP_MARKERS
try:
    loop._EPHEMERAL_STOP_MARKERS = ()
    flipped = is_eph("x", final_bug)
    ok(flipped is False, "DECOY: emptying markers flips the bug text back to NOT-ephemeral (guard is load-bearing)")
finally:
    loop._EPHEMERAL_STOP_MARKERS = _saved

# ---- static lock: _distill must call the guard BEFORE any episodic.log/semantic.add ----
src = io.open(os.path.join(ROOT, "runtime", "loop.py"), "rb").read().decode("utf-8", "replace")
# strip comment-only lines so a doc/comment mentioning _is_ephemeral_stop can't false-match
code = [ln for ln in src.splitlines() if not ln.strip().startswith("#")]
body = "\n".join(code)
d_start = body.index("def _distill(")
d_end = body.index("def _auto_recall(")
dbody = body[d_start:d_end]
ok("_is_ephemeral_stop(" in dbody, "_distill body references _is_ephemeral_stop")
# the guard's return must precede the first episodic.log in the body
gpos = dbody.index("_is_ephemeral_stop(")
lpos = dbody.index("episodic.log(")
ok(gpos < lpos, "_distill guard precedes episodic.log (so BOTH legs are skipped)")

print("\nDISTILL-EPHEMERAL:", "ALL GREEN" if not FAILS else ("FAILURES: %r" % FAILS))
sys.exit(0 if not FAILS else 1)
