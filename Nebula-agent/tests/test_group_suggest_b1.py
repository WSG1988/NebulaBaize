# -*- coding: utf-8 -*-
"""Behaviour + e2e gate for B1 (cross-workspace auto-group SUGGESTION, 方案1 阶段B, 2026-12-19).

When the user opens a brand-new workspace (打砖块2) and starts a task, B1 probes the GLOBAL
semantic store; if the matching lessons came from workspaces that DO belong to a group
(游戏开发), and >= min_hits share that group, it proposes "join 游戏开发?" -- WITHOUT writing
group.txt itself (grouping stays an explicit one-click confirm in the UI). This is the
"suggest + 一键确认" the plan locked, NOT auto-grouping.

Two layers:
  * judge compute_group_suggestion (pure, stdlib): threshold, current-workspace self-skip,
    __none__/blank group filtering, majority pick, sample<=3.
  * IO read_group_label / collect_groups_map (real temp group.txt, incl. the __none__ sentinel)
    + an e2e that uses a REAL SemanticMemory (temp db, real FTS) + real group.txt and then
    faithfully replays the direct-loop wiring to assert a group_suggest event would fire, with
    the threshold as the single load-bearing variable (one lesson => no suggestion).
  * static lock: the 8099 direct loop actually calls compute_group_suggestion and emits
    strata_group_suggest, and only while the workspace has no group.txt yet.

Run: python -X utf8 tests/test_group_suggest_b1.py   (exit 0 = green)
"""
import io
import os
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "runtime"))

FAILS = []

def ok(cond, msg):
    print(("  ok: " if cond else "  FAIL: ") + msg)
    if not cond:
        FAILS.append(msg)

import http_server as H
from memory.semantic import SemanticMemory


# ───────────────── pure judge: compute_group_suggestion ─────────────────
LESS1 = "打砖块出生点被地图静态墙占用要改图并用BFS找空位兜底"
LESS2 = "打砖块碰撞检测用AABB即可无需SAT"

# J1 阈值达标：两条来自"已分组区(游戏开发)"的命中 -> 建议游戏开发
gmap = {H._norm_ws(r"D:\work\打砖块1"): "游戏开发",
        H._norm_ws(r"D:\work\打砖块9"): "游戏开发"}
hits2 = [{"text": LESS1, "meta": {"workspace": r"D:\work\打砖块1"}},
         {"text": LESS2, "meta": {"workspace": r"D:\work\打砖块9"}}]
s2 = H.compute_group_suggestion(hits2, r"D:\work\打砖块2", gmap, min_hits=2)
ok(s2 and s2["group"] == "游戏开发", "J1 two grouped-sibling lessons propose group 游戏开发 (got %r)" % (s2,))
ok(s2 and s2["count"] == 2, "J1 count reflects the two corroborating lessons")
ok(s2 and all(x in s2["sample"] for x in (LESS1, LESS2)), "J1 sample carries the matched lessons")

# J2 阈值差分 load-bearing：只一条命中 -> 低于阈值 -> None（阈值不是装饰）
s1 = H.compute_group_suggestion(hits2[:1], r"D:\work\打砖块2", gmap, min_hits=2)
ok(s1 is None, "J2 a SINGLE grouped lesson does NOT suggest (min_hits is load-bearing) got %r" % (s1,))

# J3 当前工作区自身的命中不计数（区已/正在分组不能自我建议）
self_map = {H._norm_ws(r"D:\work\打砖块2"): "游戏开发"}
self_hits = [{"text": LESS1, "meta": {"workspace": r"D:\work\打砖块2"}},
             {"text": LESS2, "meta": {"workspace": r"D:\work\打砖块2"}}]
ok(H.compute_group_suggestion(self_hits, r"D:\work\打砖块2", self_map, min_hits=1) is None,
   "J3 the current workspace's own lessons never trigger a suggestion (self-skip)")

# J4 兄弟区未分组 / __none__ 哨兵 -> 永不建议
nog_map = {H._norm_ws(r"D:\work\打砖块X"): "", H._norm_ws(r"D:\work\打砖块Y"): H._NO_GROUP}
nog_hits = [{"text": LESS1, "meta": {"workspace": r"D:\work\打砖块X"}},
            {"text": LESS2, "meta": {"workspace": r"D:\work\打砖块Y"}}]
ok(H.compute_group_suggestion(nog_hits, r"D:\work\打砖块2", nog_map, min_hits=1) is None,
   "J4 an ungrouped / __none__ sibling never yields a suggestion (only a real group counts)")

# J5 多数投票：跨两组的命中取较多那组
mix_map = {H._norm_ws(r"D:\work\g1"): "frontend", H._norm_ws(r"D:\work\g2"): "游戏开发"}
mix_hits = [{"text": "x1", "meta": {"workspace": r"D:\work\g2"}},
            {"text": "x2", "meta": {"workspace": r"D:\work\g2"}},
            {"text": "x3", "meta": {"workspace": r"D:\work\g1"}}]
mj = H.compute_group_suggestion(mix_hits, r"D:\work\新区", mix_map, min_hits=1)
ok(mj and mj["group"] == "游戏开发" and mj["count"] == 2,
   "J5 picks the group with the most supporting lessons (got %r)" % (mj,))

# J6 sample 上限 3
many = [{"text": "lesson-%d" % i, "meta": {"workspace": r"D:\work\g1"}} for i in range(5)]
m6 = H.compute_group_suggestion(many, r"D:\work\新区", {H._norm_ws(r"D:\work\g1"): "frontend"}, min_hits=2)
ok(m6 and len(m6["sample"]) <= 3, "J6 sample list capped at 3 (got %d)" % (len(m6["sample"]) if m6 else -1))

# J7 边界：空 hits / 无映射 -> None，不崩
ok(H.compute_group_suggestion([], r"D:\work\新区", gmap, min_hits=2) is None, "J7 no hits -> None")
ok(H.compute_group_suggestion(hits2, r"D:\work\新区", {}, min_hits=2) is None, "J7 empty group map -> None")


# ───────────────── IO: real group.txt reads ─────────────────
def make_ws(group_label):
    t = tempfile.mkdtemp(prefix="b1_ws_")
    os.makedirs(os.path.join(t, ".Nebula-memory"))
    if group_label is not None:
        with io.open(os.path.join(t, ".Nebula-memory", "group.txt"), "w", encoding="utf-8") as f:
            f.write(group_label + "\n")
    return t

ws_g = make_ws("游戏开发")
ws_none = make_ws("__none__")
ws_blank = make_ws(None)   # no group.txt at all (a brand-new workspace)

ok(H.read_group_label(ws_g) == "游戏开发", "IO1 read_group_label returns the set label")
ok(H.read_group_label(ws_none) == "", "IO2 the __none__ sentinel reads back as '' (opt-out)")
ok(H.read_group_label(ws_blank) == "", "IO3 no group.txt -> '' (unconfigured)")
ok(H.read_group_label(r"Z:\does\not\exist") == "", "IO4 a missing path -> '' (never raises)")

gmap_io = H.collect_groups_map([ws_g, ws_none, ws_blank])
ok(gmap_io.get(H._norm_ws(ws_g)) == "游戏开发", "IO5 collect_groups_map keeps the grouped workspace")
ok(H._norm_ws(ws_none) not in gmap_io and H._norm_ws(ws_blank) not in gmap_io,
   "IO6 collect drops the __none__ and blank workspaces (only real groups kept)")


# ───────────────── e2e: REAL SemanticMemory + real group.txt → suggestion ─────────────────
# Seed two 打砖块 lessons into a REAL global-style store, tag their workspace to ws_g (which has
# group.txt=游戏开发), then replay the direct-loop wiring for a fresh 打砖块2 task and assert a
# group_suggest would fire. The threshold is the single flipped variable (1 lesson => silence).
db = os.path.join(tempfile.mkdtemp(prefix="b1_e2e_"), "semantic.db")
sem = SemanticMemory(db, store_embedding=False)
sem.add(LESS1, meta={"source": "propose-item", "workspace": ws_g})
sem.add(LESS2, meta={"source": "propose-item", "workspace": ws_g})

NEW_WS = make_ws(None)   # 打砖块2, brand-new, no group


def replay_wiring(ws_abs, query, min_hits, hits_fetch):
    """Faithfully mirror the direct-loop B1 block; return the event payload or None.
    Mirrors http_server's call site: skip if the ws HAS a group; else search -> collect ->
    compute -> (would) sse(strata_group_suggest)."""
    if read_guarded(ws_abs):            # ws already grouped -> no probe
        return None
    hits = hits_fetch(query) if len(query.strip()) >= 4 else []
    groups = collect_guarded()
    groups.pop(H._norm_ws(ws_abs), None)
    return H.compute_group_suggestion(hits, ws_abs, groups, min_hits=min_hits)


def read_guarded(ws_abs):
    return bool(H.read_group_label(ws_abs))


def collect_guarded():
    return H.collect_groups_map([ws_g, NEW_WS])   # only ws_g has a group in this world


QUERY = "再做一个打砖块游戏 出生点老被墙挡住怎么办"   # shares 打砖块/出生点/墙 bigrams
hits_all = sem.search(QUERY, top_k=6)

ev2 = replay_wiring(NEW_WS, QUERY, min_hits=2, hits_fetch=lambda q: sem.search(q, top_k=6))
ok(ev2 and ev2["group"] == "游戏开发", "E2 fresh 打砖块2 task with 2 grouped lessons => suggest 游戏开发 (got %r)" % (ev2,))

# threshold decoy: bump min_hits to 3 (> the 2 available) => NO suggestion -> single-variable proof
ev3 = replay_wiring(NEW_WS, QUERY, min_hits=3, hits_fetch=lambda q: sem.search(q, top_k=6))
ok(ev3 is None, "E3 raising min_hits above the available lessons silences the suggestion (threshold load-bearing) got %r" % (ev3,))

# already-grouped workspace => no probe even with a strong signal
WS_GROUPED = make_ws("游戏开发")
ev4 = replay_wiring(WS_GROUPED, QUERY, min_hits=1, hits_fetch=lambda q: sem.search(q, top_k=6))
ok(ev4 is None, "E4 an already-grouped workspace is never re-proposed (probe gated on no-group)")


# ───────────────── static lock: the direct loop actually wires this ─────────────────
src = io.open(os.path.join(ROOT, "runtime", "http_server.py"), "rb").read().decode("utf-8", "replace")
code = "\n".join(l for l in src.splitlines() if not l.strip().startswith("#"))
ok("def compute_group_suggestion(" in code, "compute_group_suggestion exists (pure judge)")
ok("_sug = compute_group_suggestion(" in code, "the direct loop calls the judge on the live turn")
ok('sse({"strata_group_suggest": _sug})' in code, "the direct loop emits strata_group_suggest")
ok("not read_group_label(ws_abs)" in code,
   "the probe is gated on the workspace having NO group yet (no re-spam once grouped)")
ok('"__none__"' in code and "_NO_GROUP" in code,
   "the __none__ opt-out sentinel is honoured server-side")

print("\nGROUP-SUGGEST-B1:", "ALL GREEN" if not FAILS else ("FAILURES: %r" % FAILS))
sys.exit(0 if not FAILS else 1)
