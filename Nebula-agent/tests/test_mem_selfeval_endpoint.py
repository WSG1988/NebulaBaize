# -*- coding: utf-8 -*-
# 项3 后端门禁：_api_mem_selfeval POST 累积自评命中计数(selfMap[hash].hits, 供前端 _memFbFactor log 阻尼放大)。
# 锁: cited/copied -> hits+1; absent 保留历史 hits(证据强度可升不可清零); 无 hits 旧记录 -> 首次 cited=1(向后兼容);
# GET 回带 hits; DECOY 差分证 absent 不清零是 load-bearing。落盘隔离到 temp(设 hs.MEM_SELFEVAL), 纯离线不碰真实账本。
import io, os, sys, tempfile, json
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, "runtime"))
os.environ["FS_ALLOW_FILE"] = os.path.join(tempfile.mkdtemp(), "fs_allowed_roots.txt")
import http_server as hs  # noqa: E402

checks = 0
def ok(c, m):
    global checks
    assert c, m
    checks += 1

class FakeSelf:
    def __init__(self, body=None):
        self._body = body
        self.resp = None
    def _json(self, code, payload):
        self.resp = (code, payload)
    def _read_json(self):
        return self._body

# isolate the selfeval ledger to a temp file (the method reads the module global at call time)
hs.MEM_SELFEVAL = os.path.join(tempfile.mkdtemp(), "mem_selfeval.json")
KEY = "fb:abc123"

# 1) GET on no file -> empty map
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
ok(fs.resp[0] == 200 and fs.resp[1]["selfeval"] == {}, "GET empty -> selfeval {}")

# 2) first cited POST -> hits == 1
fs = FakeSelf({"key": KEY, "aid": "used", "conf": 0.9, "evidence": "cited", "turn": "t1"})
hs.GatewayHandler._api_mem_selfeval(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
rec = fs.resp[1]["selfeval"][KEY]
ok(rec["hits"] == 1, "first cited POST -> hits 1 (got %s)" % rec.get("hits"))

# 3) second cited POST (same key) -> hits accumulates to 2
fs = FakeSelf({"key": KEY, "aid": "used", "conf": 0.9, "evidence": "cited", "turn": "t2"})
hs.GatewayHandler._api_mem_selfeval(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
ok(fs.resp[1]["selfeval"][KEY]["hits"] == 2, "second cited POST -> hits 2 (accumulate)")

# 4) copied also counts toward hits (cited OR copied)
fs = FakeSelf({"key": KEY, "aid": "used", "conf": 0.9, "evidence": "copied", "turn": "t3"})
hs.GatewayHandler._api_mem_selfeval(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
ok(fs.resp[1]["selfeval"][KEY]["hits"] == 3, "copied POST also bumps hits -> 3")

# 5) absent verdict PRESERVES prior hits (never silently resets to 0) -- DECOY: an implementation
#    that rewrites hits=0 on absent would flip this red. Load-bearing.
fs = FakeSelf({"key": KEY, "aid": "unclear", "conf": 0.2, "evidence": "absent", "turn": "t4"})
hs.GatewayHandler._api_mem_selfeval(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
rec = fs.resp[1]["selfeval"][KEY]
ok(rec["evidence"] == "absent" and rec["aid"] == "unclear", "absent verdict recorded (latest stance)")
ok(rec["hits"] == 3, "absent PRESERVES prior hits (DECOY: a reset-to-0 impl flips this red)")

# 6) backward-compat: a legacy record WITHOUT hits field -> first cited yields hits=1 (no KeyError)
K2 = "fb:legacy"
se = {K2: {"aid": "used", "conf": 0.9, "evidence": "cited", "turn": "", "at": 1}}  # no "hits" key
with io.open(hs.MEM_SELFEVAL, "w", encoding="utf-8") as fh:
    json.dump(se, fh, ensure_ascii=False)
fs = FakeSelf({"key": K2, "aid": "used", "conf": 0.9, "evidence": "cited", "turn": "t5"})
hs.GatewayHandler._api_mem_selfeval(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_selfeval(fs, "GET")
ok(fs.resp[1]["selfeval"][K2]["hits"] == 1, "legacy no-hits record + cited -> hits 1 (backward compat)")

print("MEM-SELFEVAL-ENDPOINT: ALL %d CHECKS PASSED" % checks)
