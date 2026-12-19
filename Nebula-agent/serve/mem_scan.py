# -*- coding: utf-8 -*-
# mem_scan.py — 方案1 阶段 C 后端扫描引擎（C1 difflib 去重候选 + C2 同 KEY 跨层冲突）。
# 纯 stdlib、纯函数（接收文本不读盘、无副作用），便于离线单测 + 面板/HTTP 路由两处复用同一真相源。
# 磁盘三库真实格式（2026-12-19 字节坐实）：一行一条、裸文本、CRLF、UTF-8 无 BOM；注入侧才加 "- " 展示。
# SPDX-License-Identifier: AGPL-3.0-only
import difflib
import re
import unicodedata

# 不参与逻辑的来源指纹（保持 SPDX↔指纹成对；fingerprint_scan 据此举证原创代码来源）
NB_APPLAYER_FINGERPRINT = "NB-APPLAYER-2026-3C"

# 归一化时剔除的标点/空白类（让「同一约定、措辞略异」能被相似度捞到，也让 KEY 对齐可靠）
_PUNCT_RE = re.compile(r"[\s，,。.、：:；;！!？?（）()\[\]【】\"'`*#\-—_~·…/\\|<>{}+=]")


def parse_entries(raw_text):
    """把记忆库原文切成条目列表。

    磁盘真实存储是一行一条裸文本（非 markdown bullet），故逐行切、跳过空行与 # 注释行。
    返回 [(line_no, text), ...]，line_no 为 1-based 原行号，便于面板定位与一键合并回写。
    """
    out = []
    for i, ln in enumerate(raw_text.split("\n")):
        s = ln.strip()
        if not s or s.startswith("#"):
            continue
        # 容错：兼容两种存储——裸行（磁盘真实现状）与带 "- " 前缀（注入/手填风格），统一剥展示 dash。
        if s.startswith("- "):
            s = s[2:].strip()
            # 剥前缀会丢失原列对齐，但条目身份是内容本身；保留原 line_no 即可定位。
        if s:
            out.append((i + 1, s))
    return out


def normalize(s):
    """相似度比较用的归一化：NFKC + 小写 + 剔除标点/空白。让措辞/标点差异不掩盖内容相似度。"""
    s = unicodedata.normalize("NFKC", s).lower()
    return _PUNCT_RE.sub("", s)


def similarity(a, b):
    """两条原文的相似度 [0,1]（difflib.SequenceMatcher，对归一化串做 char-level 匹配，中文适用）。"""
    na, nb = normalize(a), normalize(b)
    if not na or not nb:
        return 0.0
    if na == nb:
        return 1.0
    return difflib.SequenceMatcher(None, na, nb).ratio()


def find_duplicates(entries, threshold=0.5, max_compare=None):
    """C1：在条目里找疑似重复簇。

    entries: [(line_no, text), ...]（parse_entries 产物，或纯 text 列表会被自动适配）。
    返回簇列表 [{"members": [(line_no, text), ...], "ratio": max_pairwise}]，
    按 ratio 降序。贪心并查集：任一对 >= threshold 即并入同一簇（避免同一行被多簇重复使用）。
    max_compare：可选预算护栏，>N 条时仅对归一化长度相近的做比较（面板大库节流；测试默认 None 全比）。
    """
    norm = [(ln, tx, normalize(tx)) for ln, tx in _coerce(entries)]
    parent = list(range(len(norm)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    ratios = {}
    n = len(norm)
    for i in range(n):
        for j in range(i + 1, n):
            if max_compare and abs(len(norm[i][2]) - len(norm[j][2])) > max_compare:
                continue
            r = difflib.SequenceMatcher(None, norm[i][2], norm[j][2]).ratio()
            if r >= threshold:
                union(i, j)
                key = (find(i), find(j))
                ratios[max(i, j)] = max(ratios.get(max(i, j), 0.0), r)

    groups = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)
    clusters = []
    for _, members in groups.items():
        if len(members) < 2:
            continue
        # 簇内最大两两相似度作为该簇代表 ratio
        best = 0.0
        for a in range(len(members)):
            for b in range(a + 1, len(members)):
                ra, rb = members[a], members[b]
                rr = difflib.SequenceMatcher(None, norm[ra][2], norm[rb][2]).ratio()
                best = max(best, rr)
        clusters.append({
            "members": [(norm[m][0], norm[m][1]) for m in members],
            "ratio": round(best, 4),
        })
    clusters.sort(key=lambda c: c["ratio"], reverse=True)
    return clusters


_KEY_SPLIT_RE = re.compile(r"[：:]")


def entry_key(text, max_len=24):
    """C2：抽一条目里参与冲突比对的 KEY（主题标识）。

    取第一个全/半角冒号「之前的主题前缀」（很多 RULES 条目形如「X铁律：」「X约定：」）；
    无冒号则退回归一化前 max_len 字作 fingerprint。返回归一化后的 KEY（小写去标点），便于跨层对齐。
    绝不返回空串（空则无法定位，调用方据此跳过该条）。
    """
    head = _KEY_SPLIT_RE.split(text, 1)[0].strip()
    if not head:
        head = text
    nk = normalize(head)
    if not nk:
        return ""
    return nk[:max_len] if len(nk) > max_len else nk


def find_conflicts(tier_entries, order):
    """C2：检测同 KEY 跨层措辞矛盾，并按优先级标注「生效是哪条」。

    tier_entries: {层名: 该层条目列表(parse_entries 产物或 text 列表)}。
    order: 优先级排序列表，**最具体/最优先的层排最后**（如 ["全局","组·X","本工作区"]，
           与 B3 memPrecedenceNote 一致——index 越大越权威）。
    返回 [{"key", "lines": {层名: (line_no, text)}, "winner": 层名, "loser_layers": [...]}]，
    仅当同一 KEY 出现在 >=2 层且这些层的文本**不完全相同**（相同=真重复非冲突，交 C1 去重处理）时才算冲突。
    winner = 出现该 KEY 的层里优先级最高（index 最大）的那个。
    """
    by_key = {}  # key -> {层名: (line_no, text)}
    for layer, entries in tier_entries.items():
        for ln, tx in _coerce(entries):
            k = entry_key(tx)
            if not k:
                continue
            by_key.setdefault(k, {})
            # 同层同 KEY 多条：保留首见（同层冲突非 C2 跨层范畴）。
            by_key[k].setdefault(layer, (ln, tx))

    conflicts = []
    for k, per_layer in by_key.items():
        if len(per_layer) < 2:
            continue
        texts = {lay: val[1] for lay, val in per_layer.items()}
        # 跨层文本全同 -> 真重复（交 C1），非冲突。
        if len(set(texts.values())) < 2:
            continue
        # winner = 这些层里在 order 中 index 最大的（最具体）。order 里没有的层按出现顺序排最末。
        def rank(lay):
            return order.index(lay) if lay in order else len(order)
        winner = max(per_layer.keys(), key=rank)
        losers = [lay for lay in per_layer if lay != winner]
        conflicts.append({
            "key": k,
            "lines": per_layer,
            "winner": winner,
            "loser_layers": losers,
        })
    return conflicts


def _coerce(entries):
    """条目列表兼容适配：元素若是 (line_no, text) 元组直接用；纯字符串补占位行号 0。"""
    out = []
    for e in entries:
        if isinstance(e, (tuple, list)) and len(e) == 2 and isinstance(e[0], int):
            out.append((e[0], e[1]))
        else:
            out.append((0, e))
    return out
