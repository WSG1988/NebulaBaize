# -*- coding: utf-8 -*-
# 语义库「检索健康度」只读探针（月度复跑评估冷归档规模）。2026-12-19 固化。
#
# 口径坑（务必保留，曾因这个口径错判成「100% 未命中」）：
#   data/mem_usage.json 的 key 带 store 前缀 —— 语义库条目是 "sem:<id>"、episodic 是 "epi:<id>"，
#   而 semantic.db items.id 是裸整数。join 时【必须先去掉 "sem:" 前缀】再与 items.id 对齐，
#   否则 usage key 与 semantic id 命名空间不同 → overlap=0 → 假结论「全部从未命中」。
#   （既有「按信号自动归档」最严 AND 判据 = created>90 天 且 从未命中 才算冷候选；候选 0 即不补归档。）
#
# 基线（2026-12-19 实测，semantic items=18048）：命中率 15.6%（2809 热命中）、
#   从未命中 15239(84.4%)、其中 created>90 天仍没命中的冷归档头号候选 = 0 条（整个库龄 max 仅 63 天）。
#   结论：当前候选 0，不补 step2 归档；待库龄跨过 90 天（约 1 个月后）复跑本探针再评估。
#
#   audit_health() 是纯计算入口，后端 /api/mem-recall-health 也 import 它（单一真源，防口径漂移）。
#   只读：不写库、不改前端、不 git；纯 stdlib。stdout 纯 ASCII（记忆铁律：验证脚本纯 ASCII 输出）。
#
# 用法: python -X utf8 tools/mem_recall_audit.py [--cutoff-days 90]
import os, sys, json, io, time, sqlite3, statistics, argparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent/
SEM_DB = os.environ.get("STRATA_SEMANTIC_DB", os.path.join(ROOT, "data", "semantic.db"))
MEM_USAGE = os.environ.get("STRATA_MEM_USAGE", os.path.join(ROOT, "data", "mem_usage.json"))
DAY = 86400.0


def audit_health(db_path, usage_path, now=None, cutoff_days=90):
    """只读：semantic.db items 全量 × mem_usage.json → 检索健康度统计 dict。

    join 口径：仅取 usage 里 "sem:" 前缀的记录，去前缀后与 items.id(str) 对齐。
    created_at / last_ts 单位 unix 秒。返回结构化 dict（失败时对应计数为 0/None，绝不抛）。
    """
    now = now if now is not None else time.time()
    out = {"ok": True, "semantic_items": 0, "usage_sem_records": 0, "overlap": 0,
           "hit_rate_pct": 0.0, "never_hit": 0, "never_recent_created": 0,
           "never_old_candidates": 0, "hit_recent": 0, "hit_mid": 0,
           "hit_old": 0, "hit_ancient": 0, "lib_age_days": {},
           "cutoff_days": cutoff_days, "generated_at": round(now)}

    # 1) 读 usage，仅取 sem: 前缀，去前缀建命中表 {裸id: rec}
    sem_hits = {}
    try:
        usage = json.load(io.open(usage_path, encoding="utf-8"))
    except (OSError, ValueError):
        usage = {}
    if isinstance(usage, dict):
        for k, v in usage.items():
            if k.startswith("sem:") and isinstance(v, dict):
                sem_hits[k[4:]] = v
    out["usage_sem_records"] = len(sem_hits)

    # 2) 读 semantic.db items：id + created_at
    id2ct = {}
    if os.path.isfile(db_path):
        try:
            con = sqlite3.connect(db_path)
            try:
                for rid, ct in con.execute("SELECT id, created_at FROM items").fetchall():
                    id2ct[str(rid)] = float(ct) if ct else 0.0
            finally:
                con.close()
        except sqlite3.Error:
            id2ct = {}
    out["semantic_items"] = len(id2ct)
    if not id2ct:
        return out

    # 3) join + 冷热分类
    inter = 0
    ages = []
    for sid, ct in id2ct.items():
        rec = sem_hits.get(sid)
        if ct and ct > 0:
            ages.append((now - ct) / DAY)
        if not isinstance(rec, dict):
            out["never_hit"] += 1
            ad = (now - ct) / DAY if ct and ct > 0 else None
            if ad is not None:
                if ad < 30:
                    out["never_recent_created"] += 1
                elif ad > cutoff_days:
                    out["never_old_candidates"] += 1
            continue
        inter += 1
        lt = float(rec.get("last_ts", 0) or 0)
        a = (now - lt) / DAY if lt else 999
        if a <= 30:
            out["hit_recent"] += 1
        elif a <= 90:
            out["hit_mid"] += 1
        elif a <= 180:
            out["hit_old"] += 1
        else:
            out["hit_ancient"] += 1
    out["overlap"] = inter
    out["hit_rate_pct"] = round(inter / len(id2ct) * 100.0, 1)
    if ages:
        ages_sorted = sorted(ages)
        p90 = ages_sorted[min(len(ages) - 1, int(len(ages) * 0.9))]
        out["lib_age_days"] = {"median": round(statistics.median(ages), 1),
                               "p90": round(p90, 1), "max": round(max(ages), 1)}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cutoff-days", type=int, default=90,
                    help="冷归档候选的库龄门槛(天)，与最严 AND 判据一致，默认 90")
    args = ap.parse_args()
    st = audit_health(SEM_DB, MEM_USAGE, cutoff_days=args.cutoff_days)
    print("== semantic recall-health probe (read-only) ==")
    print("semantic items         = %d" % st["semantic_items"])
    print("usage sem: hit records = %d  (join overlap after stripping 'sem:' prefix = %d)"
          % (st["usage_sem_records"], st["overlap"]))
    print("recall hit rate        = %.1f%%" % st["hit_rate_pct"])
    print("never-hit              = %d (recent-created<30d=%d, >%dd-never-hit=COLD-CANDIDATE=%d)"
          % (st["never_hit"], st["never_recent_created"], st["cutoff_days"], st["never_old_candidates"]))
    print("hit by age (recent/mid/old/ancient) = %d/%d/%d/%d"
          % (st["hit_recent"], st["hit_mid"], st["hit_old"], st["hit_ancient"]))
    la = st["lib_age_days"]
    if la:
        print("library age days median=%.1f p90=%.1f max=%.1f" % (la["median"], la["p90"], la["max"]))
    verdict = "COLD-ARCHIVE-WORTHWHILE (candidates>0)" if st["never_old_candidates"] > 0 \
        else "SKIP (candidates=0, library not old enough)"
    print("verdict: %s" % verdict)
    print("READ-ONLY probe: no writes, no git, stdlib only.")


if __name__ == "__main__":
    main()
