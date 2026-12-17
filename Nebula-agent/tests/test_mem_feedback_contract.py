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
    ok(f.last[0] == 200 and f.last[1] == {"ok": True, "key": "fb:abc", "up": 1, "down": 0, "aup": 0, "adown": 0, "src": "human"},
       "A2 POST up -> up1 down0")
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    ok(disk.get("fb:abc") == {"up": 1, "down": 0, "aup": 0, "adown": 0}, "A2 on-disk valid JSON has fb:abc up1")

    # A3 opposite-vote TOGGLE: up then down -> up retract 0, down 1; extra down floor never negative
    f = Fake({"key": "fb:abc", "vote": "down"}); fn(f, "POST")
    ok(f.last[1] == {"ok": True, "key": "fb:abc", "up": 0, "down": 1, "aup": 0, "adown": 0, "src": "human"},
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

    # A10 auto-vote (2026-12): src="auto" bumps aup/adown, NEVER touches human up/down.
    fresh(MEMF)
    f = Fake({"key": "fb:auto", "vote": "up", "src": "auto"}); fn(f, "POST")
    ok(f.last[1] == {"ok": True, "key": "fb:auto", "up": 0, "down": 0, "aup": 1, "adown": 0, "src": "auto"},
       "A10 auto up bumps aup only, human up/down untouched")

    # A11 auto-up CAP: many clean turns must NOT wash out the human signal -- aup caps at 5.
    fresh(MEMF)
    for _ in range(8):
        f = Fake({"key": "fb:cap", "vote": "up", "src": "auto"}); fn(f, "POST")
    ok(f.last[1]["aup"] == 5, "A11 auto-up capped at 5 (8 votes -> aup=5)")

    # A12 human/auto counters are INDEPENDENT: an auto-up does not retract a human down, and
    # vice-versa (the "human down cancels all auto-up" rule is enforced in the SCORE fn,
    # _memFbFactor -- not here in storage; storage keeps both counts intact).
    fresh(MEMF)
    f = Fake({"key": "fb:ind", "vote": "down", "src": "human"}); fn(f, "POST")
    f = Fake({"key": "fb:ind", "vote": "up", "src": "auto"}); fn(f, "POST")
    ok(f.last[1]["down"] == 1 and f.last[1]["aup"] == 1 and f.last[1]["up"] == 0,
       "A12 human down + auto up coexist; auto up does not erase human down in storage")

    # A9 unsupported method -> 405
    f = Fake(); fn(f, "DELETE")
    ok(f.last[0] == 405, "A9 DELETE -> 405")

    # A13 reset drops the WHOLE vote record for a key (both human + auto counters),
    #     NOT a toggle. This is the only path to a zeroed state.
    fresh(MEMF)
    f = Fake({"key": "fb:rs", "vote": "up"}); fn(f, "POST")            # up=1
    f = Fake({"key": "fb:rs", "vote": "up", "src": "auto"}); fn(f, "POST")  # aup=1
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    ok("fb:rs" in disk and disk["fb:rs"]["up"] == 1 and disk["fb:rs"]["aup"] == 1,
       "A13 pre-reset record has human up + auto up")
    f = Fake({"key": "fb:rs", "reset": True}); fn(f, "POST")
    ok(f.last[0] == 200 and f.last[1] == {"ok": True, "key": "fb:rs", "reset": True},
       "A13 reset -> 200 {ok, key, reset:true}")
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    ok("fb:rs" not in disk, "A13 reset popped the whole record from the on-disk ledger")

    # A14 GET after reset must NOT contain the key (frontend then drops its optimistic copy).
    f = Fake(); fn(f, "GET")
    ok("fb:rs" not in f.last[1]["feedback"], "A14 GET after reset omits the key")

    # A15 reset with blank key -> 400 (same key validation as votes).
    f = Fake({"key": "   ", "reset": True}); fn(f, "POST")
    ok(f.last[0] == 400, "A15 reset blank key -> 400")

    # A16 DECOY / load-bearing: a normal VOTE toggle can NEVER zero an auto-up record
    #     (bumping the opposite auto stance re-triggers the cap / flips, record survives),
    #     so the ONLY way to clear it is reset. Without reset the key stays -> proves reset is
    #     not decorative.
    fresh(MEMF)
    f = Fake({"key": "fb:dec", "vote": "up", "src": "auto"}); fn(f, "POST")   # aup=1
    still = True
    for v in ["down", "up", "down", "up", "down", "up"]:                    # try to zero by toggling
        f = Fake({"key": "fb:dec", "vote": v, "src": "auto"}); fn(f, "POST")
    with io.open(MEMF, encoding="utf-8") as fh: disk = json.load(fh)
    still = "fb:dec" in disk                                                # never vanishes via toggle
    ok(still, "A16 control: pure toggle never clears the auto-up record (key survives)")
    f = Fake({"key": "fb:dec", "reset": True}); fn(f, "POST")
    with io.open(MEMF, encoding="utf-8") as fh: disk2 = json.load(fh)
    ok(("fb:dec" not in disk2) and still,
       "A16 FIX: reset clears what toggle cannot (single-variable flip => reset load-bearing)")

run()
print("\nMEM-FEEDBACK CONTRACT:", "ALL GREEN" if not FAIL else "FAIL " + json.dumps(FAIL))
sys.exit(1 if FAIL else 0)
