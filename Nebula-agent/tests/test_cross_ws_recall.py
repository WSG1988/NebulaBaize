# -*- coding: utf-8 -*-
"""Behaviour gate for the cross-workspace proactive recall core (方案1 / A-core, 2026-12-19).

The bug this locks: proactive RAG used to surface at most 3 hits with an opaque
[semantic]/[episodic] label, so a lesson learned in the "打砖块1" workspace, though stored in
the GLOBAL semantic.db (reachable from any workspace), carried no signal telling the model
"this坑 came from another workspace, but it still applies". That is the user's "换个区就忘了、
坑重踩" complaint. build_recall_lines fixes it: top_k raised to 5, per-line source tags
(本区 / 来自:<other> / 全局), and line-level dedup.

Run: python -X utf8 tests/test_cross_ws_recall.py   (exit 0 = green)
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "runtime"))

FAILS = []

def ok(cond, msg):
    print(("  ok: " if cond else "  FAIL: ") + msg)
    if not cond:
        FAILS.append(msg)

import loop  # noqa: E402

build = loop.build_recall_lines


class FakeSemantic:
    """Duck-type the real SemanticMemory.search contract: returns [{text, meta, ...}]."""
    def __init__(self, rows):
        self._rows = rows
        self.calls = []            # record top_k passed -> proves the raise to 5

    def search(self, query, top_k=5):
        self.calls.append(top_k)
        return self._rows


class FakeEpisodic:
    def __init__(self, rows):
        self._rows = rows

    def search(self, query):
        return self._rows


# ---- T1 跨区召回 + 来源标签：来自"打砖块1"的坑，当前区是"打砖块" ----
sem = FakeSemantic([
    {"text": "单文件游戏出生点被地图墙占用，修复要改图+BFS找空位兜底",
     "meta": {"source": "auto-distill", "workspace": r"D:\work\打砖块1"}},
])
lines = build(sem, FakeEpisodic([]), "再做一个打砖块游戏 出生点", top_k=5, ws_name=r"D:\work\打砖块")
ok(len(lines) == 1, "T1 cross-ws lesson is recalled (len=%d)" % len(lines))
ok(lines and "经验·来自:打砖块1" in lines[0],
   "T1 a lesson from ANOTHER workspace is tagged 来自:<other> (got %r)" % (lines[0] if lines else None))
ok(lines and "出生点" in lines[0], "T1 the lesson text itself is preserved verbatim")

# ---- T2 本区：同工作区不标"来自"，避免误导 ----
sem2 = FakeSemantic([
    {"text": "BFS 找空位用 collections.deque 避免递归爆栈",
     "meta": {"source": "auto-distill", "workspace": r"D:\work\打砖块"}},
])
l2 = build(sem2, FakeEpisodic([]), "出生点空位", ws_name=r"D:\work\打砖块")
ok(l2 and "经验·本区" in l2[0], "T2 same-workspace lesson tagged 本区 (got %r)" % (l2[0] if l2 else None))

# ---- T3 全局：写侧未带 workspace 的旧记录（本次改动前的存量）诚实标 全局 ----
sem3 = FakeSemantic([
    {"text": "碰撞检测用 AABB 即可，无需 SAT", "meta": {"source": "auto-distill"}},
])
l3 = build(sem3, FakeEpisodic([]), "碰撞检测", ws_name=r"D:\work\打砖块2")
ok(l3 and "经验·全局" in l3[0], "T3 legacy row without workspace tag -> 全局 (got %r)" % (l3[0] if l3 else None))

# ---- T4 行级去重：同一条同时从 semantic 和 episodic 命中，只出现一次 ----
dup_text = "关卡墙布局随机时要保证出生点必然有空位"
sem4 = FakeSemantic([{"text": dup_text, "meta": {"workspace": r"D:\work\打砖块"}}])
epi4 = FakeEpisodic([{"event": dup_text, "meta": {}}])
l4 = build(sem4, epi4, "出生点空位", ws_name=r"D:\work\打砖块")
joined4 = "\n".join(l4)
ok(joined4.count(dup_text) == 1,
   "T4 same text from BOTH stores appears once (count=%d)" % joined4.count(dup_text))

# ---- T5 top_k 提顶到 5：semantic 收到的 top_k == 5（默认从 3 提到 5） ----
# NOTE: query MUST be >=4 chars, else build() short-circuits before search() and
# the assert would read a stale top_k left by an EARLIER test (false-green trap).
sem.calls.clear()
build(sem, FakeEpisodic([]), "再做一个打砖块", ws_name="x")
ok(len(sem.calls) == 1 and sem.calls[-1] == 5,
   "T5 fresh call: semantic.search invoked once with top_k=5 (got %r)" % (sem.calls,))
# explicit top_k override still honours it
sem.calls.clear()
build(sem, FakeEpisodic([]), "再做一个打砖块", top_k=2, ws_name="x")
ok(sem.calls == [2], "T5b explicit top_k override honoured (got %r)" % (sem.calls,))

# ---- 边界：短 query / 空 -> 不注入 ----
ok(build(FakeSemantic([{"text": "x", "meta": {}}]), FakeEpisodic([]), "ab") == [],
   "trivial query (<4 chars) -> no recall")
ok(build(FakeSemantic([]), FakeEpisodic([]), "打砖块怎么做") == [], "no matches -> empty (clean)")
ok(build(None, None, "打砖块怎么做") == [], "unwired stores -> empty, no crash")

# ---- DECOY: prove the 本区/来自 distinction is load-bearing. If ws_name is dropped,
#      the cross-ws lesson is no longer labelled 来自 (the tag would be decorative if
#      this still produced 来自). ----
semD = FakeSemantic([{"text": "出生点要 BFS", "meta": {"workspace": r"D:\work\打砖块1"}}])
d_no_ws = build(semD, FakeEpisodic([]), "出生点 BFS", ws_name="")   # no current-ws context
ok(d_no_ws and "来自" in d_no_ws[0], "DECOY sanity: cross-ws row still tags 来自 even with no ws_name")
d_same = build(semD, FakeEpisodic([]), "出生点 BFS", ws_name=r"D:\work\打砖块1")
ok(d_same and "本区" in d_same[0] and "来自" not in d_same[0],
   "DECOY load-bearing: when ws_name MATCHES the row, 来自 flips to 本区 (tag is decision, not decoration)")

# ---- static lock: _auto_recall must delegate to build_recall_lines (no raw top_k=3 loop) ----
src = io.open(os.path.join(ROOT, "runtime", "loop.py"), "rb").read().decode("utf-8", "replace")
code = [ln for ln in src.splitlines() if not ln.strip().startswith("#")]
body = "\n".join(code)
a_start = body.index("def _auto_recall(")
a_end = body.index("def _surface_skills(")
abody = body[a_start:a_end]
ok("build_recall_lines(" in abody, "_auto_recall body calls build_recall_lines")
ok("search(q, top_k=3)" not in abody, "_auto_recall no longer hard-codes top_k=3")
# read + write must both know the workspace
ok('self.workspace_name = workspace_name' in body, "__init__ stores workspace_name (read side)")
ok('"workspace": getattr(self, "workspace_name"' in body, "_distill stamps meta.workspace (write side)")

print("\nCROSS-WS-RECALL:", "ALL GREEN" if not FAILS else ("FAILURES: %r" % FAILS))
sys.exit(0 if not FAILS else 1)
