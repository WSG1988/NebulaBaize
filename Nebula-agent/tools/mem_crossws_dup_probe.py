# -*- coding: utf-8 -*-
# 跨工作区三库「重复率」只读探针（方案1 第1条前置取证）。
#   目的：量化"手动 propose 三库每区各存一份"到底跨区重复了多少，据此决定要不要做跨区合并。
#   口径：复用 serve/mem_scan.py 的 parse_entries / similarity / find_duplicates（单一真相源，
#         与面板/引擎同口径），绝不复制相似度逻辑（记忆铁律：复用既有模式集防漂移）。
#   只读：不写库、不改前端、不 git；纯 stdlib。stdout 纯 ASCII（中文只打印命中计数+样本片段，
#         样本片段用 unicode_escape 防代码页吞字，记忆铁律：验证脚本纯 ASCII 输出）。
#
# 用法: python -X utf8 tools/mem_crossws_dup_probe.py [--threshold 0.5] [--top 5]
import os, sys, argparse, importlib.util, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent/

# —— 复用 mem_scan（镜像 http_server 的 serve 注入双路径，防 sys.path 偏）——
def _load_mem_scan():
    serve_dir = os.path.join(ROOT, "serve")
    try:
        from serve.mem_scan import parse_entries, similarity, find_duplicates  # type: ignore
        return parse_entries, similarity, find_duplicates
    except Exception:
        spec = importlib.util.spec_from_file_location("mem_scan", os.path.join(serve_dir, "mem_scan.py"))
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        return m.parse_entries, m.similarity, m.find_duplicates

parse_entries, similarity, find_duplicates = _load_mem_scan()

# —— 枚举工作区 .Nebula-memory ——
#   自动发现：从磁盘扫所有含 .Nebula-memory 的目录（跨 E: 全盘），
#   排除 .Nebula-recycle（历史回收归档区，intended 留盘非现行库）。
WS_STORES = {"rules": "RULES.md", "knowledge": "knowledge.md", "experience": "experience.md"}

def discover_workspaces(roots):
    seen, out = set(), []
    for r in roots:
        if not os.path.isdir(r):
            continue
        for dp, dn, fn in os.walk(r):
            base = os.path.basename(dp)
            if base == ".Nebula-recycle":
                dn[:] = []  # 不深入回收区
                continue
            if base == ".Nebula-memory":
                rp = os.path.realpath(dp)
                if rp not in seen:
                    seen.add(rp); out.append(dp)
                dn[:] = []  # 不再深入单个 memory 目录内部
    return sorted(out)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--threshold", type=float, default=0.5)
    ap.add_argument("--top", type=int, default=5)
    ap.add_argument("--root", action="append", default=None,
                    help="扫描根(可多次)，默认 E:\\ 全盘")
    args = ap.parse_args()
    roots = args.root or ["E:\\"]

    ws_dirs = discover_workspaces(roots)
    # 按 store 收集所有工作区的条目：entries[store] = [(ws_label, line_no, text), ...]
    collect = {s: [] for s in WS_STORES}
    ws_with = {s: set() for s in WS_STORES}
    for md in ws_dirs:
        ws_label = os.path.dirname(md)            # 工作区根（.Nebula-memory 的父目录）
        for store, fname in WS_STORES.items():
            f = os.path.join(md, fname)
            if not os.path.isfile(f):
                continue
            try:
                raw = open(f, encoding="utf-8", errors="replace").read()
            except Exception as e:
                print("[skip] %s: %r" % (f, e)); continue
            for line_no, text in parse_entries(raw):
                collect[store].append((ws_label, line_no, text))
                ws_with[store].add(ws_label)

    thr = args.threshold
    print("== cross-workspace triple-library duplicate-rate probe ==")
    print("threshold (similarity) = %.2f   |   difflib norm (NFKC+lower+punct-strip), reuse mem_scan" % thr)
    print("scanned workspaces (.Nebula-memory) = %d" % len(ws_dirs))
    print("")
    grand_total = grand_dupitems = 0
    for store in ("rules", "knowledge", "experience"):
        items = collect[store]
        n = len(items)
        ws_count = len(ws_with[store])
        if n == 0:
            print("[%s] entries=0  workspaces=%d  -> n/a" % (store, ws_count)); continue
        # 跨区：把每条挂上来源；用 mem_scan.find_duplicates 对全集合(跨区混一起)找簇
        #   _coerce 接受 [(line,text)]；这里传 (text) 列表，行号仅占位，来源另用 idx 对齐
        entries = [(i + 1, it[2]) for i, it in enumerate(items)]
        clusters = find_duplicates(entries, threshold=thr)
        # 只计"跨区"簇：簇内 members 至少来自 2 个不同工作区
        cross_clusters = 0
        cross_items = 0
        exact_pairs = approx_pairs = 0
        sample_rows = []
        for c in clusters:
            members = c["members"]  # [(line_no, text)]
            src_ws = set()
            for ln, tx in members:
                idx = ln - 1  # 对齐 items 下标
                if 0 <= idx < n:
                    src_ws.add(items[idx][0])
            if len(src_ws) >= 2:
                cross_clusters += 1
                cross_items += len(members)
                if c["ratio"] >= 0.999:
                    exact_pairs += 1
                else:
                    approx_pairs += 1
                if len(sample_rows) < args.top:
                    # 样本：簇内两条(各取其工作区)，片段 ASCII 化
                    a_ln, a_tx = members[0]; b_ln, b_tx = members[-1]
                    a_ws = items[a_ln - 1][0] if 0 <= a_ln - 1 < n else "?"
                    b_ws = items[b_ln - 1][0] if 0 <= b_ln - 1 < n else "?"
                    sample_rows.append((c["ratio"], a_ws, a_tx[:60], b_ws, b_tx[:60], len(src_ws)))
        rate = (cross_items / n * 100.0) if n else 0.0
        grand_total += n; grand_dupitems += cross_items
        print("[%s] entries=%d  distinct_workspaces=%d  cross-ws_dup_clusters=%d "
              "(exact=%d approx=%d)  items_in_cross_dup=%d  cross_dup_rate=%.1f%%"
              % (store, n, ws_count, cross_clusters, exact_pairs, approx_pairs, cross_items, rate))
        for r, aw, at, bw, bt, sws in sample_rows:
            print("    ratio=%.3f ws=%d:" % (r, sws))
            print("      [%s] %s" % (os.path.basename(aw.rstrip("/\\") or aw), at.encode("unicode_escape").decode()))
            print("      [%s] %s" % (os.path.basename(bw.rstrip("/\\") or bw), bt.encode("unicode_escape").decode()))
        print("")
    if grand_total:
        print("GRAND: cross-ws duplicate rate (items in >=2-ws clusters) = %d / %d = %.1f%%"
              % (grand_dupitems, grand_total, grand_dupitems / grand_total * 100.0))
    print("READ-ONLY probe: no writes, no git, stdlib only.")

if __name__ == "__main__":
    main()
