# -*- coding: utf-8 -*-
"""B-lite (2026-12) backend contract gate for GET/POST /api/mem-feedback.

Calls the REAL GatewayHandler._api_mem_feedback bound to a fake self (captures
_json + supplies _read_json), with MEM_FEEDBACK pointed at an isolated temp file
via STRATA_MEM_FEEDBACK (set BEFORE import so the module constant picks it up).
No real socket, no real config/.

Reinforcement-safety contract locked (and proven load-bearing):
  A1 GET empty ledger -> {ok, feedback:{}}
  A2 POST up -> up=1 down=0; on-disk file is valid JSON (atomic write)
  A3 opposite-vote TOGGLE: up then down -> up retracts to 0, down=1; further down -> down=2,
     up stays 0 (floor: never negative)
  A4 repeated up increments to up=2
  A5 normal vote toggle can NEVER drive BOTH counters to 0 at once (each vote bumps one side
     to >=1), so a record only ever disappears via the explicit pop-when-both-zero branch which
     a normal user can't reach -> no phantom half-records; asserted via the floor math.
  A6 invalid vote -> 400; A7 blank key -> 400; A9 unsupported method -> 405
  A8 a LONE down NEVER deletes the line: the record stays with down>=1. The .md line lives in
     the store files (this ledger only holds {up,down} counts), and eviction safety is enforced
     in selectColdLines (rules/private never pruned) -- a 👎 demotes, it never erases.
exit 0 = green.
"""
import io, os, sys, json, tempfile

_tmp = tempfile.mkdtemp(prefix="strata_fb_")
os.environ["STRATA_MEM_FEEDBACK"] = os.path.join(_tmp, "mem_feedback.json")

_here = os.path.dirname(os.path.abspath(__file__))
_agent = os.path.dirname(_here)
# http_server uses bare sibling imports (parallel_probe etc.) -> runtime/ must be on sys.path
sys.path.insert(0, os.path.join(_agent, "runtime"))
sys.path.insert(0, _agent)
import http_server as hs

fn = hs.GatewayHandler._api_mem_feedback
MEMF = hs.MEM_FEEDBACK

class Fake:
    def __init__(self, body=None):
        self._body = body if body is not None else {}
        self.last = None
    def _json(self, status, obj):
        self.last = (status, obj)
    def _read_json(self):
        return self._body

FAIL = []
def ok(cond, msg):
    print(("  ok: " if cond else "  FAIL: ") + msg)
    if not cond: FAIL.append(msg)

def fresh(path):
    try: os.remove(path)
    except OSError: pass

def run():
    fresh(MEMF)
    # A1 GET empty
    f = Fake(); fn(f, "GET")
    ok(f.last and f.last[0] == 200 and f.last[1] == {"ok": True, "feedback": {}},
       "A1 GET empty -> 200 feedback={}")

    # A2 POST up -> up1 down0 + on-disk valid JSON
    f = Fake({"key": "fb:abc", "vote": "up"}); fn(f, "POST")
    ok(f.last[0] == 200 and f.last[1] == {"ok": True, "key": "fb:abc", "up": 1, "down": 0},
       "A2 POST up -> up1 down0")
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    ok(disk.get("fb:abc") == {"up": 1, "down": 0}, "A2 on-disk valid JSON has fb:abc up1")

    # A3 opposite-vote TOGGLE: up then down -> up retract 0, down 1; extra down floor never negative
    f = Fake({"key": "fb:abc", "vote": "down"}); fn(f, "POST")
    ok(f.last[1] == {"ok": True, "key": "fb:abc", "up": 0, "down": 1},
       "A3 up->down toggles up to 0, down=1")
    f = Fake({"key": "fb:abc", "vote": "down"}); fn(f, "POST")
    ok(f.last[1]["down"] == 2 and f.last[1]["up"] == 0, "A3 extra down: down=2, up stays 0 (no negative)")

    # A4 repeated up increments
    f = Fake({"key": "fb:zzz", "vote": "up"}); fn(f, "POST")
    f = Fake({"key": "fb:zzz", "vote": "up"}); fn(f, "POST")
    ok(f.last[1]["up"] == 2 and f.last[1]["down"] == 0, "A4 repeated up -> up=2")

    # A5 normal toggle can never null both -> no phantom half-records
    # drive a key: up(1,0) down(0,1) up(1,0) down(0,1) ... one side always >=1
    both_zero_seen = False
    for v in ["up", "down", "up", "down", "up", "down"]:
        f = Fake({"key": "fb:half", "vote": v}); fn(f, "POST")
        u, d = f.last[1]["up"], f.last[1]["down"]
        if u == 0 and d == 0: both_zero_seen = True
    ok(not both_zero_seen, "A5 vote toggle never drives both counters to 0 (no phantom null record)")

    # A6 invalid vote -> 400
    f = Fake({"key": "fb:a", "vote": "maybe"}); fn(f, "POST")
    ok(f.last[0] == 400, "A6 invalid vote -> 400")

    # A7 blank key -> 400
    f = Fake({"key": "   ", "vote": "up"}); fn(f, "POST")
    ok(f.last[0] == 400, "A7 blank key -> 400")

    # A8 lone down NEVER deletes/erases: record survives with down>=1
    fresh(MEMF)
    f = Fake({"key": "fb:keep", "vote": "down"}); fn(f, "POST")
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    ok("fb:keep" in disk and disk["fb:keep"]["down"] >= 1,
       "A8 lone down keeps the record present (a down demotes, never erases)")

    # A9 unsupported method -> 405
    f = Fake(); fn(f, "DELETE")
    ok(f.last[0] == 405, "A9 DELETE -> 405")

run()
print("\nMEM-FEEDBACK CONTRACT:", "ALL GREEN" if not FAIL else "FAIL " + json.dumps(FAIL))
sys.exit(1 if FAIL else 0)
