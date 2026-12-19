# -*- coding: utf-8 -*-
"""Behaviour gate for A2' (cross-workspace recall precision, 2026-12-19).

distill used to store only the WHOLE final answer as one coarse semantic row, gated behind
_is_durable(). So a SPECIFIC lesson the model wrote inside a ```propose-* fence (which the UI
turns into a RULES.md / knowledge / experience line) was never individually recallable by FTS --
the user's "换个区又把坑重踩一遍" still leaked. A2' adds extract_propose_items(final) and has
_distill store each propose-* bullet as its OWN semantic row (content-hash dedup is inside add()).

This gate proves:
  * extract_propose_items pulls every propose-rules/knowledge/experience bullet, strips the
    [global] scope marker, drops short/dup lines, and returns [] when no fence exists.
  * _distill adds each propose item as its own semantic row EVEN WHEN the answer is not durable
    (the load-bearing difference vs the old durable-gated whole-row path) -- verified with a real
    AgentLoop + duck-typed fake semantic.
  * an ephemeral early-stop meta-voice is still fully skipped (the entry guard runs first).
  * rows carry meta.workspace so cross-workspace recall can label origin.

Run: python -X utf8 tests/test_propose_distill_a2p.py   (exit 0 = green)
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

extract = loop.extract_propose_items


# ---- P1 纯函数：抓全多条、跨多个围栏、剥离 [global]、丢短/丢重 ----
final = (
    "正文开头...\n"
    "```propose-rules\n"
    "- 出生点被墙占用要改图+BFS找空位兜底\n"
    "- [global] 建议决策卡用 proposal 围栏输出\n"
    "- 短\n"   # <4 chars -> dropped
    "- 出生点被墙占用要改图+BFS找空位兜底\n"  # dup -> dropped
    "```\n"
    "中间说明\n"
    "```propose-experience\n"
    "- 全套回归绿之后才落 commit\n"
    "```\n"
)
items = extract(final)
ok(len(items) == 3, "P1 extracts 3 distinct durable items (short+dup dropped) got=%d" % len(items))
ok(any(x == "出生点被墙占用要改图+BFS找空位兜底" for x in items), "P1 the rules lesson verbatim is captured")
ok(any(x == "建议决策卡用 proposal 围栏输出" for x in items), "P1 [global] scope marker stripped from text")
ok(any(x == "全套回归绿之后才落 commit" for x in items), "P1 the experience-block item is captured too")

# P2 无围栏 / 非 propose 围栏 -> 不抓
ok(extract("普通回答没有围栏") == [], "P2 no fence -> []")
ok(extract("```plan\n- 这只是计划不是沉淀\n```") == [], "P2 a non-propose fence is ignored")
ok(extract("") == [], "P2 empty -> []")


# ---- a duck-typed fake SemanticMemory: record (text, meta) per add() ----
class FakeSem:
    def __init__(self):
        self.rows = []  # [(text, meta)]
    def add(self, text, meta=None):
        self.rows.append(((text or "").strip(), dict(meta or {})))
        return len(self.rows)


def distill(final_text, ws_name="D:\\work\\打砖块", ephemeral_user="做个任务"):
    """Call the REAL AgentLoop._distill with a fake semantic; return (fake_sem, events)."""
    sem = FakeSem()
    events = []
    lp = loop.AgentLoop(client=None, executor=None, semantic=sem,
                        on_event=lambda e: events.append(e), workspace_name=ws_name)
    lp._distill(ephemeral_user, [], final_text)
    return sem, events


# ---- D1 关键差分 load-bearing：final 不含 durable 标记，但含 propose 围栏 -> items 仍入库 ----
# 旧代码：durable 门为假 -> 整条都不写。A2'：propose items 独立于 durable 门，必入库。
not_durable = ("我修了个渲染闪烁问题，原因是每拍重建 innerHTML；改完了。"
               "```propose-experience\n- 高频轮询的全量重建要加结构签名守卫防闪烁\n```\n")
sem1, _ = distill(not_durable)
ok(loop.AgentLoop._is_durable(not_durable) is False,
   "D1 setup: this final is NOT durable (no decision:/fact: marker)")
texts1 = [t for t, _m in sem1.rows]
ok(any("结构签名守卫防闪烁" in t for t in texts1),
   "D1 the propose item IS stored even though the answer is not durable (A2' load-bearing diff)")
# and the coarse whole-answer row was NOT stored (not durable) -- so the ONLY way the lesson got in
# is the new per-item path; if items were folded into the durable branch this would be empty.
ok(all(t != not_durable.strip() for t in texts1),
   "D1 no coarse whole-answer row leaked (proves it rode the per-item path, not the durable path)")

# ---- D2 durable final：整段 + 每条 propose item 都入库（向后兼容，不丢旧行为）----
durable = ("根因=缺签名守卫。fact: 全量重建要签名守卫。\n"
           "```propose-rules\n- 高频 innerHTML 重建必须加结构签名守卫\n```\n")
sem2, _ = distill(durable)
texts2 = [t for t, _m in sem2.rows]
ok(any(t == durable.strip() for t in texts2), "D2 durable whole-answer row still stored (back-compat)")
ok(any("结构签名守卫" in t and t != durable.strip() for t in texts2),
   "D2 the propose item ALSO stored as its own row alongside the digest")

# ---- D3 行 meta 带 workspace（跨区召回据此标出处）----
for _t, m in sem2.rows:
    pass
ok(len(sem2.rows) > 0 and all(m.get("workspace") == "D:\work\打砖块" for _t, m in sem2.rows),
   "D3 every stored row carries meta.workspace")

# ---- D4 ephemeral 早停话术仍被整体过滤（入口守卫先于 propose add）----
eph = ("工具调用已达上限，我据实停点，尚未落地。\n"
       "```propose-rules\n- 这条不该入库因为整轮是早停元话语\n```\n")
sem4, _ = distill(eph, ephemeral_user="做个任务")
ok(sem4.rows == [], "D4 ephemeral early-stop round stores NOTHING (entry guard precedes propose add)")

# ---- P3 DECOY：把 propose 围栏名故意写错 -> 纯函数漏抓（证围栏名匹配 load-bearing）----
bad = "```propose-rulez\n- 围栏名拼错应该抓不到\n```\n"
ok(extract(bad) == [], "P3 a misspelled fence name is not extracted (regex is specific, not blanket)")

# ---- static locks: _distill body calls extract_propose_items with propose-item meta ----
src = io.open(os.path.join(ROOT, "runtime", "loop.py"), "rb").read().decode("utf-8", "replace")
code = "\n".join(l for l in src.splitlines() if not l.strip().startswith("#"))
d_start = code.index("def _distill(")
d_end = code.index("def _auto_recall(")
dbody = code[d_start:d_end]
ok("for _item in extract_propose_items(final):" in dbody,
   "_distill body iterates extract_propose_items(final)")
ok('"source": "propose-item"' in dbody, "_distill stamps propose-item rows with a distinct source")
ok("def extract_propose_items(" in code, "extract_propose_items is a module-level function")
# the propose loop must sit AFTER the ephemeral guard return and inside the semantic block
gpos = dbody.index("_is_ephemeral_stop(")
ipos = dbody.index("for _item in extract_propose_items(")
ok(gpos < ipos, "ephemeral guard precedes the propose loop (no leak on meta-voice rounds)")

print("\nPROPOSE-DISTILL-A2P:", "ALL GREEN" if not FAILS else ("FAILURES: %r" % FAILS))
sys.exit(0 if not FAILS else 1)
