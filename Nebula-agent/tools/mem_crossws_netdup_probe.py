# -*- coding: utf-8 -*-
# 跨区重复率「净」探针：扣除"同项目盘位镜像"噪声后的真·跨项目重复率 + 镜像噪声本身占比。
#   动机：粗探针报 70.2% 跨区重复，但样本 100% 两侧 basename 同名(NebulaBaize)、ratio=1.0，
#   坐实主因是 E:\NebulaBaize 与 E:\Nebula\NebulaBaize 同项目盘位镜像自我重复，会误导决策。
#   本探针按"工作区目录名尾段(project-name)"分组：同名 = 同项目盘位副本，异名 = 真不同项目。
#   复用 mem_scan 同口径(NFKC normalize)，纯 stdlib，只读。输出纯 ASCII。
#
# 用法: python -X utf8 tools/mem_crossws_netdup_probe.py [--threshold 0.5]
import os, sys, argparse, importlib.util, hashlib
from collections import defaultdict, OrderedDict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def _load():
    sd = os.path.join(ROOT, "serve")
    try:
        from serve.mem_scan import parse_entries, normalize  # type: ignore
        return parse_entries, normalize
    except Exception:
        spec = importlib.util.spec_from_file_location("mem_scan", os.path.join(sd, "mem_scan.py"))
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        return m.parse_entries, m.normalize
parse_entries, normalize = _load()
WS_STORES = {"rules":"RULES.md","knowledge":"knowledge.md","experience":"experience.md"}

def discover(roots):
    seen, out = set(), []
    for r in roots:
        if not os.path.isdir(r): continue
        for dp, dn, fn in os.walk(r):
            if os.path.basename(dp) == ".Nebula-recycle":
                dn[:] = []; continue
            if os.path.basename(dp) == ".Nebula-memory":
                rp = os.path.realpath(dp)
                if rp not in seen: seen.add(rp); out.append(dp)
                dn[:] = []
    return out

def proj_name(memdir):
    # 工作区根 = .Nebula-memory 的父目录；取路径尾段名作为 project-name(盘位镜像判定键)
    ws = os.path.dirname(memdir).rstrip("/\\")
    return os.path.basename(ws) or ws

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--threshold", type=float, default=0.9)
    ap.add_argument("--root", action="append", default=None); args = ap.parse_args()
    roots = args.root or ["E:\\Nebula", "E:\\NebulaBaize"]
    memdirs = discover(roots)

    # 按 store：norm_hash -> 该 hash 出现在哪些 (project, ws_abs)  (exact 内容分组, O(n) 非 O(n^2))
    print("== NET cross-project duplicate-rate probe (mirror-noise separated) ==")
    print("threshold(norm-equal, exact content) = %.2f  |  group by NFKC-normalized hash\n" % args.threshold)
    grand_unique = grand_dedup_loss = grand_crossproj_loss = 0
    for store, fname in WS_STORES.items():
        # h -> list of (project, ws_abs)
        byhash = defaultdict(list)
        total = 0
        for md in memdirs:
            f = os.path.join(md, fname)
            if not os.path.isfile(f): continue
            raw = open(f, encoding="utf-8", errors="replace").read()
            for _ln, text in parse_entries(raw):
                total += 1
                h = hashlib.sha256(normalize(text).encode("utf-8")).hexdigest()
                byhash[h].append((proj_name(md), os.path.dirname(md).rstrip("/\\")))
        unique = len(byhash)
        # 每个 unique hash 只保留 1 条；其余是"副本损失"。再按这些 hash 涉及的 project 数判跨项目。
        dup_loss = total - unique
        crossproj_loss = 0
        mirror_loss = 0
        for h, occ in byhash.items():
            if len(occ) <= 1: continue
            extra = len(occ) - 1
            projs = set(p for p, _ in occ)
            if len(projs) >= 2:
                crossproj_loss += extra   # 跨"不同 project-name"=真跨项目重复
            else:
                mirror_loss += extra      # 全同 project-name=同项目盘位镜像
        if total == 0:
            print("[%s] entries=0 -> n/a" % store); continue
        print("[%s] entries=%d  unique=%d  total_dup_loss=%d  -> "
              "MIRROR-same-project=%d (%.1f%%)  TRUE-CROSS-project=%d (%.1f%%)"
              % (store, total, unique, dup_loss,
                 mirror_loss, mirror_loss/total*100, crossproj_loss, crossproj_loss/total*100))
        grand_unique += unique; grand_dedup_loss += dup_loss; grand_crossproj_loss += crossproj_loss
    print("")
    if grand_unique:
        gt = grand_unique + grand_dedup_loss
        print("GRAND total=%d unique=%d  dup_loss=%d  of which TRUE cross-project=%d (%.1f%% of all)  "
              "=> net cross-project redundancy=%s"
              % (gt, grand_unique, grand_dedup_loss, grand_crossproj_loss, grand_crossproj_loss/gt*100,
                 "LOW(<10%%)" if grand_crossproj_loss/gt*100 < 10 else
                 ("MODERATE" if grand_crossproj_loss/gt*100 < 30 else "HIGH")))
    print("READ-ONLY. no writes. stdlib only.")

if __name__ == "__main__":
    main()
