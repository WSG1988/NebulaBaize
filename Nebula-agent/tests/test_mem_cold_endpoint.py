# -*- coding: utf-8 -*-
# B 冷归档浏览后端门禁：GET /api/mem-cold?ws=<abs ws> 用 fake-self 直调 _api_mem_cold，
# 真测 GET 读回 .cold.md 条目 / 空目录兜底 [] / 非 workspace 路径兜底 [] / 非 GET 405 /
# 解析 "- [STAMP] text" 两字段 / rules 不出现在结果里。落盘用 temp 目录隔离，纯离线、
# 绝不碰真实工作区的 .cold.md。ws 传绝对路径 -> _ABS_PATH_RE 直接解析，不依赖 recorded roots。
import io, os, sys, tempfile, urllib.parse
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RT = os.path.join(HERE, "runtime")
sys.path.insert(0, RT)
# isolate recorded-workspaces file so the test never reads/touches the real allow list
_dummy_allow = os.path.join(tempfile.mkdtemp(), "fs_allowed_roots.txt")
os.environ["FS_ALLOW_FILE"] = _dummy_allow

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

def make_ws(with_files=True):
    d = tempfile.mkdtemp()
    if with_files:
        memd = os.path.join(d, ".Nebula-memory")
        os.makedirs(memd)
        io.open(os.path.join(memd, "auto-knowledge.md.cold.md"), "w", encoding="utf-8").write(
            "- [2026-12-14 13:00] 知识冷条目甲\n"
            "- [2026-12-14 13:01] 知识冷条目乙\n")
        io.open(os.path.join(memd, "auto-experience.md.cold.md"), "w", encoding="utf-8").write(
            "- [2026-12-14 13:02] 经验冷条目\n")
    return d

def call(ws, method="GET"):
    path = "/api/mem-cold?ws=" + urllib.parse.quote(ws)
    fs = FakeSelf(path)
    hs.GatewayHandler._api_mem_cold(fs, method)
    return fs.resp

# 1) GET with cold files -> grouped by store, counts + parsed stamp/text
ws = make_ws(True)
code, p = call(ws)
ok(code == 200, "GET 200")
ok(p["ok"] is True, "ok True")
stores = {s["store"]: s for s in p["stores"]}
ok(set(stores) == {"knowledge", "experience"}, "both stores present: %s" % list(stores))
ok(stores["knowledge"]["count"] == 2, "knowledge count 2")
ok(stores["experience"]["count"] == 1, "experience count 1")
ok(stores["knowledge"]["entries"][0]["text"] == "知识冷条目甲", "parsed text")
ok(stores["knowledge"]["entries"][0]["stamp"].startswith("2026-12-14"), "parsed stamp")
# rules must NEVER appear in cold listing
ok("rules" not in stores, "rules never listed as cold")

# 2) GET empty workspace (no .cold.md files) -> stores [] (cold start)
ws_empty = make_ws(False)
code, p = call(ws_empty)
ok(code == 200 and p["stores"] == [], "empty ws -> stores []")

# 3) GET a path that is not a directory -> stores [] (no traversal, resolve rejects)
code, p = call("/no/such/workspace/xyzzy")
ok(code == 200 and p["stores"] == [], "non-existent ws -> stores []")

# 4) non-GET -> 405
code, p = call(ws, method="POST")
ok(code == 405, "POST -> 405 (cold archive is read-only to the browser)")

# 5) a cold file with a malformed line (no stamp) is skipped, valid kept
ws2 = tempfile.mkdtemp(); os.makedirs(os.path.join(ws2, ".Nebula-memory"))
io.open(os.path.join(ws2, ".Nebula-memory", "auto-knowledge.md.cold.md"), "w", encoding="utf-8").write(
    "no stamp line here\n- [2026-12-14 14:00] good\n")
code, p = call(ws2)
stores = {s["store"]: s for s in p["stores"]}
ok(stores["knowledge"]["count"] == 1, "malformed line skipped, valid kept (count 1)")

print("MEM-COLD-ENDPOINT: ALL %d CHECKS PASSED" % checks)
