# -*- coding: utf-8 -*-
# 方案1 阶段 C 后端 GET /api/mem-scan 契约门禁（2026-12-19）。
# fake-self 直调 _api_mem_scan，temp 目录隔离三库 + 全局/组/ws 三层 RULES，纯离线绝不碰真实记忆库。
# 锁：GET 200 ok / c1 按 store 分组库内去重(成员带原行号) / 空 ws 兜底 / 非目录兜底 / 非 GET 405 /
#     c2 跨层同 KEY 措辞矛盾检出且 winner=本工作区(最具体，与前端 memPrecedenceNote 同向) /
#     DECOY: 全局与 ws 同 KEY 全同文本 -> 不算冲突(交 c1)。
# 临时 monkeypatch hs.ROOT 使 global_root=dirname(ROOT)/.Nebula-memory 落进 temp，从而隔离全局层。
# 跑：python -X utf8 tests/test_mem_scan_endpoint.py   （exit 0 = 绿）
import io, os, sys, tempfile, urllib.parse, json

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RT = os.path.join(HERE, "runtime")
sys.path.insert(0, RT)
os.environ["FS_ALLOW_FILE"] = os.path.join(tempfile.mkdtemp(), "fs_allowed_roots.txt")
import http_server as hs  # noqa: E402

checks = 0
def ok(c, m):
    global checks
    assert c, m
    checks += 1

class FakeSelf:
    def __init__(self, path):
        self.path = path
        self.resp = None
    def _json(self, code, payload):
        self.resp = (code, payload)


def call(ws, method="GET"):
    path = "/api/mem-scan?ws=" + urllib.parse.quote(ws)
    fs = FakeSelf(path)
    hs.GatewayHandler._api_mem_scan(fs, method)
    return fs.resp


# ── 造隔离环境：parent/.Nebula-memory(全局层) + parent/<group>/groups + parent/ws_dir/.Nebula-memory(本工作区) ──
def make_env(with_ws_files=True, group_label="frontend"):
    parent = tempfile.mkdtemp()
    gmem = os.path.join(parent, ".Nebula-memory")
    os.makedirs(gmem)
    # 全局 RULES：一条 + 一条与 ws 冲突的同 KEY 条目
    io.open(os.path.join(gmem, "RULES.md"), "w", encoding="utf-8").write(
        "# 全局注释\n"
        "回收站删除策略：默认送系统回收站\n"
        "登录鉴权：用 session cookie\n")
    # 全局 knowledge/experience
    io.open(os.path.join(gmem, "knowledge.md"), "w", encoding="utf-8").write(
        "知识全局甲\n知识全局乙\n")
    io.open(os.path.join(gmem, "experience.md"), "w", encoding="utf-8").write(
        "经验全局\n")
    ws_dir = os.path.join(parent, "ws_dir")
    if with_ws_files:
        wmem = os.path.join(ws_dir, ".Nebula-memory")
        os.makedirs(wmem)
        if group_label:
            io.open(os.path.join(wmem, "group.txt"), "w", encoding="utf-8").write(group_label + "\n")
        # 本工作区 knowledge：两条相近(会被 c1 聚成簇) + 一条独立
        io.open(os.path.join(wmem, "knowledge.md"), "w", encoding="utf-8").write(
            "baseline tag 命名一律用 git 系统真实日期\n"
            "baseline tag 命名一律用 git 命令运行时的系统真实日期\n"
            "用 Shell.Application 的 Namespace(10) 送回收站\n")
        # 本工作区 RULES：与全局「回收站删除策略」同 KEY 但措辞矛盾（应判冲突、winner=本工作区）
        io.open(os.path.join(ws_dir, "RULES.md"), "w", encoding="utf-8").write(
            "回收站删除策略：一律走 /api/recycle 端点\n")
    return parent, ws_dir


# ── monkeypatch hs.ROOT：使 dirname(ROOT)=parent，global_root=parent/.Nebula-memory ──
_real_root = hs.ROOT
def _in_env(parent, ws, method="GET"):
    hs.ROOT = os.path.join(parent, "Nebula-agent")  # dirname(ROOT)=parent
    try:
        return call(ws, method)
    finally:
        hs.ROOT = _real_root


try:
    # 1) 正常 ws（含相近知识条目 + 跨层冲突）
    parent, ws = make_env(True, group_label="")  # 先不归组，避免依赖 groups 目录
    code, p = _in_env(parent, ws)
    ok(code == 200, "S1 GET 200")
    ok(p["ok"] is True, "S1 ok True")
    ok(p["ws"].lower() == os.path.abspath(ws).lower(), "S1 ws 回显解析后绝对路径")

    # c1：knowledge 库里相近两条应聚成一簇（带原行号）
    c1 = {c["store"]: c for c in p["c1"]}
    ok("knowledge" in c1, "S1c1 knowledge 有去重簇: %s" % list(c1))
    kn = c1["knowledge"]
    ok(kn["count"] >= 1, "S1c1 count>=1")
    top = kn["clusters"][0]
    lns = sorted(m[0] for m in top["members"])
    ok(lns == [1, 2], "S1c1 相近两条(行1,2)成簇, 实=%s" % lns)
    ok(top["members"][0][1].startswith("baseline tag"), "S1c1 成员带原文")
    ok(isinstance(top["ratio"], float) and top["ratio"] > 0.8, "S1c1 ratio>0.8, 实=%s" % top["ratio"])

    # c2：跨层「回收站删除策略」措辞矛盾 -> 检出 1，winner=本工作区
    c2 = p["c2"]
    ok(c2["order"][-1] == "本工作区", "S1c2 order 最末=本工作区(最具体): %s" % c2["order"])
    cf = c2["conflicts"]
    ok(len(cf) == 1, "S1c2 检出 1 跨层冲突, 实=%d" % len(cf))
    if cf:
        c = cf[0]
        ok("回收站删除策略" in c["key"] or "回收站" in c["key"], "S1c2 冲突 KEY 命中主题: %s" % c["key"])
        ok(c["winner"] == "本工作区", "S1c2 winner=本工作区(最具体胜出), 实=%s" % c["winner"])
        ok("全局" in c["loser_layers"], "S1c2 全局列为被覆盖层, loser=%s" % c["loser_layers"])
        # lines 携带两层原文，供面板高亮对照
        ok(set(c["lines"].keys()) == {"全局", "本工作区"},
           "S1c2 lines 含两层原文, keys=%s" % list(c["lines"].keys()))
        ok(c["lines"]["本工作区"][1].startswith("回收站删除策略：一律走"),
           "S1c2 ws 行原文正确")

    # 2) 空 ws（无 .Nebula-memory）-> c1 空、c2 仅剩全局/本工作区骨架（全局可读但 ws 无库）
    parent2, ws2 = make_env(with_ws_files=False, group_label="")
    code, p2 = _in_env(parent2, ws2)
    ok(code == 200 and p2["c1"] == [], "S2 空 ws -> c1 空")
    ok(p2["c2"]["conflicts"] == [], "S2 空 ws -> c2 无冲突(全局无配对层)")
    ok(p2["c2"]["order"] == ["全局", "本工作区"], "S2 无组 -> order=[全局,本工作区]: %s" % p2["c2"]["order"])

    # 3) 非目录路径 -> 兜底（c1 空 + c2 骨架）
    code, p3 = _in_env(parent, "/no/such/workspace/xyzzy")
    ok(code == 200 and p3["c1"] == [] and p3["c2"]["conflicts"] == [],
       "S3 不存在 ws -> 兜底空")

    # 4) 非 GET -> 405
    code, p4 = _in_env(parent, ws, method="POST")
    ok(code == 405, "S4 POST -> 405 (只读端点)")

    # 5) DECOY：全局与 ws 同 KEY 但文本完全相同 -> 不算冲突（交 c1 去重）
    parent5 = tempfile.mkdtemp()
    g5 = os.path.join(parent5, ".Nebula-memory"); os.makedirs(g5)
    io.open(os.path.join(g5, "RULES.md"), "w", encoding="utf-8").write(
        "回收站删除策略：送系统回收站\n")
    w5 = os.path.join(parent5, "ws5"); os.makedirs(os.path.join(w5, ".Nebula-memory"))
    io.open(os.path.join(w5, "RULES.md"), "w", encoding="utf-8").write(
        "回收站删除策略：送系统回收站\n")  # 与全局逐字相同
    code, p5 = _in_env(parent5, w5)
    ok(p5["c2"]["conflicts"] == [],
       "S5 DECOY 同 KEY 全同文本 -> 不算冲突(证「全同交 c1」判定 load-bearing), 实=%d"
       % len(p5["c2"]["conflicts"]))

    # 6) 归组场景：group.txt=frontend -> groups/frontend/RULES.md 作为中间层参与 c2
    parent6, ws6 = make_env(True, group_label="frontend")
    g6 = os.path.join(parent6, ".Nebula-memory", "groups", "frontend")
    os.makedirs(g6)
    io.open(os.path.join(g6, "RULES.md"), "w", encoding="utf-8").write(
        "登录鉴权：组级统一用 OAuth\n")  # 与全局「登录鉴权」同 KEY 措辞矛盾 -> 冲突
    code, p6 = _in_env(parent6, ws6)
    ok("组·frontend" in p6["c2"]["order"], "S6 归组 -> order 含组·frontend: %s" % p6["c2"]["order"])
    keys6 = [c["key"] for c in p6["c2"]["conflicts"]]
    ok(any("登录鉴权" in k or "登录" in k for k in keys6),
       "S6 组级冲突检出: %s" % keys6)

finally:
    hs.ROOT = _real_root

print("MEM-SCAN-ENDPOINT: ALL GREEN (%d checks)" % checks)
sys.stdout.flush()
sys.exit(0)
