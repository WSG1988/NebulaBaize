# -*- coding: utf-8 -*-
# 注入回放（每轮注入清单快照）门禁：后端 _api_mem_inject_log GET/POST/环形裁剪/字段规整/405，
# 前端接线静态锁（selfEvalTurn POST /api/mem-inject-log、renderInjectReplayCard 定义+进 dispatch、
# index.html 卡片 DOM）。落盘用 temp 文件隔离（设 hs.MEM_INJECT_LOG），纯离线、绝不碰真实账本。
import io, os, sys, tempfile, json, re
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

# isolate the log file to a temp path (the method reads the module global at call time)
hs.MEM_INJECT_LOG = os.path.join(tempfile.mkdtemp(), "mem_inject_log.json")

# 1) GET on no file yet -> entries []
fs = FakeSelf(); hs.GatewayHandler._api_mem_inject_log(fs, "GET")
ok(fs.resp[0] == 200 and fs.resp[1]["entries"] == [], "GET empty -> entries []")

# 2) POST one turn -> appended; GET returns the snapshot
line = "- 星云白泽的生图默认采样器是 euler_a"
fs = FakeSelf({"turn": "sess-abc-123456789", "lines": [
    {"key": "fb:deadbeef", "text": line, "evidence": "cited", "aid": "used", "conf": 0.8},
    {"key": "fb:cafebabe", "text": "another line", "evidence": "absent", "aid": "unclear", "conf": 0.2},
]})
hs.GatewayHandler._api_mem_inject_log(fs, "POST")
ok(fs.resp[0] == 200 and fs.resp[1]["count"] == 1, "POST turn -> count 1")
fs = FakeSelf(); hs.GatewayHandler._api_mem_inject_log(fs, "GET")
entries = fs.resp[1]["entries"]
ok(len(entries) == 1, "GET after POST -> 1 entry")
e0 = entries[0]
ok(e0["turn"] == "sess-abc-123456789", "turn id preserved")
ok(isinstance(e0["at"], int) and e0["at"] > 0, "at epoch int present")
ok(len(e0["lines"]) == 2 and e0["lines"][0]["key"] == "fb:deadbeef", "lines preserved with keys")
ok(e0["lines"][0]["evidence"] == "cited" and e0["lines"][0]["conf"] == 0.8, "evidence/conf preserved")

# 3) field coercion: bad evidence -> absent, bad aid -> unclear, conf clamp, bad key skipped
fs = FakeSelf({"turn": "t", "lines": [
    {"key": "fb:1", "text": "x", "evidence": "garbage", "aid": "weird", "conf": 5},
    {"key": "", "text": "no key", "evidence": "cited", "aid": "used", "conf": 0.9},
    {"key": 123, "text": "int key skipped"},
    "not-a-dict-line",
]})
hs.GatewayHandler._api_mem_inject_log(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_inject_log(fs, "GET")
last = fs.resp[1]["entries"][-1]
ok(len(last["lines"]) == 1, "bad-key/int-key/non-dict lines all skipped -> 1 kept")
ok(last["lines"][0]["evidence"] == "absent", "bad evidence coerced to absent (conservative)")
ok(last["lines"][0]["aid"] == "unclear", "bad aid coerced to unclear")
ok(last["lines"][0]["conf"] == 1.0, "conf clamped to <=1.0")

# 4) ring buffer: KEEP+2 turns -> only the last KEEP survive, oldest dropped (load-bearing differential)
hs.MEM_INJECT_LOG = os.path.join(tempfile.mkdtemp(), "ring.json")
KEEP = hs.MEM_INJECT_LOG_KEEP
ok(KEEP == 50, "KEEP default is 50")
total = KEEP + 2
for i in range(total):
    fs = FakeSelf({"turn": "t%d" % i, "lines": [{"key": "fb:%d" % i, "text": "L%d" % i, "evidence": "absent", "aid": "unclear", "conf": 0.2}]})
    hs.GatewayHandler._api_mem_inject_log(fs, "POST")
fs = FakeSelf(); hs.GatewayHandler._api_mem_inject_log(fs, "GET")
ents = fs.resp[1]["entries"]
ok(len(ents) == KEEP, "ring keeps exactly KEEP=%d turns (posted %d)" % (KEEP, total))
ok(ents[0]["turn"] == "t2", "oldest dropped: first surviving turn is t2 (got %s)" % ents[0]["turn"])
ok(ents[-1]["turn"] == "t%d" % (total - 1), "newest turn preserved at tail")

# 5) non-GET/POST -> 405
fs = FakeSelf(); hs.GatewayHandler._api_mem_inject_log(fs, "DELETE")
ok(fs.resp[0] == 405, "DELETE -> 405")

# 6) POST invalid body (lines not a list) -> 400
fs = FakeSelf({"lines": "not-a-list"}); hs.GatewayHandler._api_mem_inject_log(fs, "POST")
ok(fs.resp[0] == 400, "POST lines not a list -> 400")

# 7) DECOY (load-bearing on the ring): a hand-written non-ring writer would keep ALL, so the
#    differential above (len==KEEP not ==total) is the proof the trim is active.

# ---------- static frontend wiring locks ----------
app = io.open(os.path.join(HERE, "serve", "web", "app.js"), encoding="utf-8", errors="replace").read().replace("\r\n", "\n")
ok('fetch("/api/mem-inject-log"' in app and "method: \"POST\"" in app.split('fetch("/api/mem-inject-log"', 1)[1][:80],
   "app.js POSTs /api/mem-inject-log")
ok("var _injectSnap = [];" in app and "_injectSnap.push({ key: h, text: line" in app,
   "selfEvalTurn accumulates _injectSnap (key+text+evidence)")
ok("async function renderInjectReplayCard" in app, "renderInjectReplayCard defined")
ok("renderColdCard(); renderInjectReplayCard(); memWireDisplayLang();" in app,
   "renderInjectReplayCard wired into renderMemory dispatch (after cold, before lang fill)")

idx = io.open(os.path.join(HERE, "serve", "web", "index.html"), encoding="utf-8", errors="replace").read()
ok('data-mem="injectreplay"' in idx and "mem-inject-replay-lines" in idx, "index.html injection-replay card present")
ok(idx.count('data-mem="injectreplay"') == 2, "subtab button + panel both present (2 occurrences)")

# DECOY on frontend: stripping the POST fetch would flip the first lock red.
ok(app.count('fetch("/api/mem-inject-log"') == 2, "exactly one POST (selfEvalTurn) + one GET (renderInjectReplayCard) = 2 fetches")

# ---------- 按证据过滤 (helped/cited/copied/absent) wiring locks ----------
ok("function evPass" in app and 'filt === "helped"' in app and
   'return e === "cited" || e === "copied"' in app,
   "evidence filter evPass present; helped == cited OR copied (load-bearing: helped must accept BOTH, not just cited)")
ok("var injectFilterWired = false;" in app and
   'injectFilterWired = true; fEl.addEventListener("change"' in app,
   "filter change is wired via a one-shot flag + addEventListener (no inline handler, no duplicate binding per render)")
ok("shown.slice().reverse().map" in app and
   "return keep.length ? { at: turn.at, turn: turn.turn, lines: keep } : null;" in app,
   "filter rewrites per-turn lines (keep matching only) and drops turns with no match -> filter is load-bearing on the rendered set")
ok("mem.inject.emptyFilter" in app,
   "empty-filter distinct empty-state key referenced (distinguishes no-data vs filtered-out)")
# index.html: real <select> with the 5 evidence options, NO inline onchange (no-inline-handler rule)
ok('id="mem-inject-filter"' in idx, "filter select present in index.html")
for _v in ["all", "helped", "cited", "copied", "absent"]:
    ok(('value="%s"' % _v) in idx, "filter option value=%s present" % _v)
ok("onchange" not in idx.split('id="mem-inject-filter"', 1)[1].split("</select>", 1)[0],
   "filter select has NO inline onchange handler (wiring lives in app.js; DECOY: an inline onchange would flip this red)")

print("MEM-INJECT-LOG-ENDPOINT: ALL %d CHECKS PASSED" % checks)
