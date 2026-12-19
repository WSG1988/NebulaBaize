# -*- coding: utf-8 -*-
"""方案1 阶段 C 后端扫描引擎门禁（2026-12-19）。

mem_scan.py = C1（difflib 三库去重候选）+ C2（同 KEY 跨层冲突按优先级标 winner）的纯引擎叶子，
面板/HTTP 路由两处复用它做单一真相源。本门禁离线单测纯函数（合成数据 + 真库集成），含 load-bearing 差分。

  T1 parse_entries：裸行（磁盘真实现状）+ 带 "- " 前缀都认；跳空行/# 注释；line_no 正确。
  T2 similarity：相近措辞高、异题低（阈值方向差分）。
  T3 find_duplicates：相近两条成簇 + 成员正确 + DECOY(阈值升到 0.99 该对不再成簇 -> 证阈值 load-bearing)。
  T4 entry_key：冒号前主题 / 无冒号截断到 max_len。
  T5 find_conflicts：同 KEY 跨层措辞矛盾 -> winner = order 中 index 最大(最具体)层；
     DECOY(反转 order -> winner 变最通用层 -> 证 winner 随优先级方向 load-bearing，与 B3 同向)。
  T6 同 KEY 跨层文本全同 -> 不算冲突(交 C1)；DECOY(改措辞即翻成冲突 -> 证「全同交 C1」判定 load-bearing)。
  T7 真库集成：读真实三库磁盘文件 parse 出 >0 条目、find_duplicates/find_conflicts 返回结构合法不崩。

跑：python -X utf8 tests/test_mem_scan_engine.py   （exit 0 = 绿）
"""
import os, sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "serve"))
import mem_scan as ms

FAILS = []
def ok(c, m):
    print(("  ok: " if c else "  FAIL: ") + m)
    if not c:
        FAILS.append(m)

# ── T1 parse_entries 双格式 + 跳注释空行 + line_no ──
raw = "# 注释行\n第一条：铁律\n- 第二条带dash\n\n第三条无dash\n"
pe = ms.parse_entries(raw)
ok([t for _, t in pe] == ["第一条：铁律", "第二条带dash", "第三条无dash"],
   "T1a parse 裸行/带dash 统一剥前缀、跳注释空行")
ok([ln for ln, _ in pe] == [2, 3, 5], "T1b parse 保留原 1-based 行号(定位/回写用)")

# ── T2 similarity 阈值方向差分 ──
s1 = "baseline tag 命名一律用 git 系统真实日期"
s2 = "baseline tag 命名一律用 git 命令运行时的系统真实日期"
s3 = "用 Shell.Application 送回收站须 EnsureDispatch 静态包装"
ok(ms.similarity(s1, s2) > 0.6, "T2a 相近措辞 similarity 高(>0.6)")
ok(ms.similarity(s1, s3) < 0.4, "T2b 异主题 similarity 低(<0.4)")
ok(ms.similarity(s1, s1) == 1.0, "T2c 自反 similarity==1")
ok(ms.similarity("", "abc") == 0.0, "T2d 空串 similarity==0(不误配)")

# ── T3 find_duplicates 成簇 + DECOY 阈值 ──
dups = ms.find_duplicates([(1, s1), (2, s2), (3, s3)], threshold=0.6)
ok(len(dups) == 1 and sorted(ln for ln, _ in dups[0]["members"]) == [1, 2],
   "T3a 相近两条成簇、第三条约外(成员正确)")
hi = ms.find_duplicates([(1, s1), (2, s2), (3, s3)], threshold=0.99)
ok(len(hi) == 0, "T3b DECOY 阈值升 0.99 -> 该对不再成簇(证阈值 load-bearing)")

# ── T4 entry_key 冒号前 / 无冒号截断 ──
ok(ms.entry_key("回收站删除策略：默认送系统回收站") == "回收站删除策略",
   "T4a entry_key 取冒号前主题")
k = ms.entry_key("这是一条没有任何冒号分隔符的很长很长很长的记忆条目内容需要截断", max_len=10)
ok(len(k) <= 10 and k != "", "T4b entry_key 无冒号时截断到 max_len 且非空")

# ── T5 find_conflicts winner=最具体层 + DECOY 反转 order ──
tiers = {
    "全局":   [(1, "回收站删除策略：默认送系统回收站")],
    "本工作区": [(5, "回收站删除策略：一律走 /api/recycle 端点")],
}
cf = ms.find_conflicts(tiers, order=["全局", "本工作区"])
ok(len(cf) == 1, "T5a 同 KEY 跨层措辞矛盾 -> 检出 1 冲突")
ok(cf and cf[0]["winner"] == "本工作区", "T5b winner=order 中 index 最大的最具体层(与 B3 同向)")
cf_rev = ms.find_conflicts(tiers, order=["本工作区", "全局"])  # 反转优先级
ok(cf_rev and cf_rev[0]["winner"] == "全局",
   "T5c DECOY 反转 order -> winner 变最通用层(证 winner 随优先级方向 load-bearing)")

# ── T6 全同跨层不算冲突(交 C1) + DECOY 改措辞即冲突 ──
same = {"全局": [(1, "完全相同内容：x")], "本工作区": [(5, "完全相同内容：x")]}
ok(ms.find_conflicts(same, order=["全局", "本工作区"]) == [],
   "T6a 同 KEY 跨层文本全同 -> 不算冲突(交 C1 去重处理)")
diff = {"全局": [(1, "完全相同内容：x")], "本工作区": [(5, "完全相同内容：xy")]}
ok(len(ms.find_conflicts(diff, order=["全局", "本工作区"])) == 1,
   "T6b DECOY 改一字措辞 -> 即算冲突(证「全同交 C1」判定 load-bearing)")

# ── T7 真库集成：读真实三库磁盘文件跑通、不崩 ──
BASE = r"E:\Nebula\NebulaBaize\.Nebula-memory"
stores = {}
try:
    import io
    for name in ["knowledge", "experience", "RULES"]:
        p = os.path.join(BASE, name + ".md")
        if os.path.exists(p):
            stores[name] = ms.parse_entries(io.open(p, encoding="utf-8").read())
    if stores:
        total = sum(len(v) for v in stores.values())
        ok(total > 0, "T7a 真库 parse 出 >0 条目(读到 %d 条)" % total)
        flat = [(ln, t) for v in stores.values() for ln, t in v]
        d = ms.find_duplicates(flat, threshold=0.85, max_compare=120)  # 大库节流：仅相近长度比
        ok(isinstance(d, list) and all(set(c.keys()) == {"members", "ratio"} for c in d),
           "T7b 真库 find_duplicates 返回结构合法(list of {members,ratio})")
        c = ms.find_conflicts(stores, order=["全局", "组·frontend", "本工作区"])
        ok(isinstance(c, list), "T7c 真库 find_conflicts 不崩、返回列表")
    else:
        ok(False, "T7 真库文件缺失(意外)：%s" % BASE)
except Exception as e:
    ok(False, "T7 真库集成异常：%r" % e)

print("\nMEM-SCAN-ENGINE:", "ALL GREEN" if not FAILS else "FAILURES: " + repr(FAILS))
sys.exit(1 if FAILS else 0)
