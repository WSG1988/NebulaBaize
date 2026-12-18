# -*- coding: utf-8 -*-
# CREMATOR layer-3 reversible fold-ledger backend gate. Drives _api_ledger with a fake self
# (provides _read_json/_json/path), isolating the on-disk JSONL to a temp path via STRATA_LEDGER.
# Offline, no network, no gateway. Locks:
#   L1 POST {entry:{id,...}} persists one line; GET ?id= returns the newest match (found:true)
#   L2 APPEND-ONLY (load-bearing): a second POST for a DIFFERENT id must not clobber the first;
#      re-POSTing the SAME id appends a new line (tail wins) and the older line is still on disk
#   L3 GET ?id= for an unknown id -> found:false (no 500, no crash)
#   L4 GET ?n= tails newest-first by insertion order (cap respected)
#   L5 POST with no id -> 400; POST non-dict -> 400; bad method -> 405
#   L6 body normalisation: a non-string body is JSON-stringified; a str body kept verbatim
#   L7 empty file GET -> entries:[] count:0 (no-file is a normal state)
import io, os, sys, json, tempfile
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RT = os.path.join(HERE, "runtime")
sys.path.insert(0, RT)
_tmp = os.path.join(tempfile.mkdtemp(), "recall-ledger.jsonl")
os.environ["STRATA_LEDGER"] = _tmp
# Isolate the per-session accumulator BEFORE the import so EVERY POST below (L1/L2/L6 as well
# as L12) writes the temp acc file instead of polluting the real data/ledger_acc.json.
_acc = os.path.join(os.path.dirname(_tmp), "ledger_acc.json")
os.environ["STRATA_LEDGER_ACC"] = _acc

import http_server as hs  # noqa: E402

checks = 0
def ok(c, m):
    global checks
    assert c, m
    checks += 1

class FakeSelf:
    """Stand in for BaseHTTPRequestHandler: _read_json/_json/path capture + query parsing."""
    def __init__(self, body=None, path="/api/ledger"):
        self._body = body if body is not None else {}
        self.path = path
        self.resp = None
    def _read_json(self):
        return self._body
    def _json(self, code, payload):
        self.resp = (code, payload)

def call(method, body=None, path="/api/ledger"):
    fs = FakeSelf(body, path)
    hs.GatewayHandler._api_ledger(fs, method)
    return fs.resp

# 0) empty file GET -> entries []
if os.path.exists(_tmp):
    os.remove(_tmp)
code, p = call("GET", path="/api/ledger?n=10")
ok(code == 200, "GET empty 200")
ok(p.get("entries") == [] and p.get("count") == 0, "empty ledger -> entries:[] count:0 (L7)")

# L1) POST a record, then GET it back by id
code, p = call("POST", {"entry": {"id": "abc123", "kind": "dedup", "tool": "fs__read", "body": "BIGBODY-ONE"}})
ok(code == 200 and p.get("ok") and p.get("id") == "abc123", "POST 200 + echoes id")
code, p = call("GET", path="/api/ledger?id=abc123")
ok(code == 200 and p["found"] is True, "GET by id finds it")
ok(p["entry"]["body"] == "BIGBODY-ONE" and p["entry"]["tool"] == "fs__read", "GET returns the stored body verbatim")

# L6) body normalisation: a dict body -> JSON-stringified; id coerced to str
code, p = call("POST", {"entry": {"id": "objbody", "body": {"a": 1}}})
code, p = call("GET", path="/api/ledger?id=objbody")
ok(p["found"] and isinstance(p["entry"]["body"], str), "non-string body is JSON-stringified")
ok(json.loads(p["entry"]["body"]) == {"a": 1}, "stringified body round-trips")

# L2 APPEND-ONLY (load-bearing): a DIFFERENT id must not clobber the first; the first is still restorable
code, p = call("POST", {"entry": {"id": "def456", "kind": "seal", "tool": "websearch__search", "body": "MISS-TWO"}})
ok(code == 200, "second POST 200")
code, p = call("GET", path="/api/ledger?id=abc123")
ok(p["found"] and p["entry"]["body"] == "BIGBODY-ONE", "append-only: first record survives a second POST")
# re-POST the SAME id with a NEWER body -> tail wins, older line still physically present on disk
code, p = call("POST", {"entry": {"id": "abc123", "body": "BIGBODY-NEW"}})
code, p = call("GET", path="/api/ledger?id=abc123")
ok(p["entry"]["body"] == "BIGBODY-NEW", "tail-wins: same-id re-POST returns the newest body")
raw = io.open(_tmp, encoding="utf-8").read().splitlines()
ok(any("BIGBODY-ONE" in ln for ln in raw), "older same-id line stays on disk (truly append-only)")

# L3) unknown id -> found:false (not a 500)
code, p = call("GET", path="/api/ledger?id=nope-999")
ok(code == 200 and p["found"] is False and p["entry"] is None, "unknown id -> found:false (L3)")

# L4) GET ?n= tails, newest-first by insertion order, capped
code, p = call("GET", path="/api/ledger?n=2")
ok(code == 200 and p["count"] == 2, "GET ?n=2 returns 2 entries")
ids = [e["id"] for e in p["entries"]]
expect_ids = [json.loads(ln)["id"] for ln in raw[-2:]]   # the file's last 2 lines, in physical order
ok(ids == expect_ids, "tail == the last n physical lines in insertion order (L4)")

# L5) error branches
code, p = call("POST", {"entry": {"body": "no id"}})
ok(code == 400, "POST without id -> 400")
code, p = call("POST", ["not", "a", "dict"])
ok(code == 400, "POST non-dict body -> 400")
code, p = call("PUT")
ok(code == 405, "bad method (PUT) -> 405")

# L8 [one-click purge 2026-12-08] DELETE clears the ledger by sending it to the recycle bin --
#   never a physical delete. We monkeypatch the platform mover to a recorder (offline, no COM),
#   then prove: it is invoked on the ledger AND its rotation backup, returns ok:true, reports both
#   names in "cleared", and the on-disk files are NOT removed by the code path (the mover did the
#   moving, not os.remove). A decoy that neuters the mover would yield an empty cleared list.
_orig_mover = hs._recycle_send_to_bin
_seen = []
def _rec_mover(folder, name):
    _seen.append(name)
    return "OK"
hs._recycle_send_to_bin = _rec_mover
# stage a rotation backup next to the ledger so the loop visits both files
_bak = _tmp + ".1"
io.open(_bak, "w", encoding="utf-8").write(json.dumps({"id": "old-rot", "body": "x"}) + "\n")
code, p = call("DELETE")
hs._recycle_send_to_bin = _orig_mover
ok(code == 200 and p.get("ok") is True, "DELETE -> 200 ok:true")
_base = os.path.basename(_tmp)
_bakbase = os.path.basename(_bak)
ok(_base in p.get("cleared", []) and _bakbase in p.get("cleared", []),
   "cleared lists both the ledger and its .1 rotation backup")
ok(_seen and _base in _seen, "the recycle bin mover was actually invoked on the ledger (not os.remove)")
ok(os.path.exists(_tmp) and os.path.exists(_bak),
   "the code path never physically deletes (mover owns the move -> files persist when mover is mocked)")
_neuter_cleared = []  # decoy: if the mover is never called the cleared list stays empty
_orig2 = hs._recycle_send_to_bin
hs._recycle_send_to_bin = lambda folder, name: "WEIRD"   # an unrecognised verdict -> not counted
code, p = call("DELETE")
hs._recycle_send_to_bin = _orig2
ok(p.get("ok") is True and p.get("cleared") == [] and len(p.get("notes", [])) >= 1,
   "decoy: a non-OK mover verdict leaves cleared empty + records a note (load-bearing verdict check)")
# L9 [aggregate 2026-12-17] GET cumulative saved_bytes must read the .1 rotation backup too: after
#   a rotation the older half moves ONLY into .1, and without reading it the panel's "累计折叠"
#   cumulative figure would silently DROP on every rotation. Stage a big fold that lives ONLY in
#   .1, prove the GET stats.saved_bytes rises by that record's saving (>= body-210); then a decoy
#   (remove .1) must fall back to the active-only figure (proves reading .1 is load-bearing).
_act_saved = call("GET", path="/api/ledger?n=1")[1]["stats"]["saved_bytes"]
io.open(_bak, "w", encoding="utf-8").write(
    json.dumps({"id": "rot-only", "kind": "dedup", "body": "Z" * 2000}) + "\n")
_agg_saved = call("GET", path="/api/ledger?n=1")[1]["stats"]["saved_bytes"]
ok(_agg_saved >= _act_saved + (2000 - 210),
   "aggregate: a fold that lives only in .1 is counted in cumulative saved_bytes (L9)")
# decoy: remove the .1 backup -> the .1-only fold vanishes from the cumulative figure again
os.remove(_bak)
_post_saved = call("GET", path="/api/ledger?n=1")[1]["stats"]["saved_bytes"]
ok(_post_saved == _act_saved,
   "decoy: with .1 gone the cumulative figure drops back to active-only (L9 load-bearing)")
# L10 overlap NOT double-counted: put the SAME id in both .1 (old body) and active (new body);
#   tail-wins must prefer the ACTIVE copy and count the id exactly once (no inflation).
io.open(_bak, "w", encoding="utf-8").write(
    json.dumps({"id": "ovl", "kind": "dedup", "body": "O" * 1000}) + "\n")
call("POST", {"entry": {"id": "ovl", "kind": "dedup", "body": "N" * 1000}})
_ovl_before = call("GET", path="/api/ledger?n=1")[1]["stats"]["saved_bytes"]
os.remove(_bak)
_ovl_after = call("GET", path="/api/ledger?n=1")[1]["stats"]["saved_bytes"]
ok(_ovl_before == _ovl_after,
   "overlap: same id present in both .1 and active is counted ONCE (tail-wins, no double-count)")
# L11 [snapshot-driven 2026-12-17] the backend rotation cap is read LIVE from the sampling
#   snapshot (ledgerCapMb), NOT a hardcoded constant. Isolate the snapshot via
#   STRATA_SAMPLING_SNAPSHOT (same override the reader honours), point the reader at it, and
#   prove _ledger_append rotates at the SNAPSHOT cap, not the 8MB factory default.
_snap = os.path.join(os.path.dirname(_tmp), "sampling_snapshot.json")
os.environ["STRATA_SAMPLING_SNAPSHOT"] = _snap
# reset the reader cache so the very first lookup below reads the freshly-written snapshot
hs._ledger_cap_bytes._cache = None
io.open(_snap, "w", encoding="utf-8").write(json.dumps({"ledgerCapMb": 1}))
ok(hs._ledger_cap_bytes() == 1 * 1024 * 1024,
   "reader resolves 1MB from snapshot ledgerCapMb (backend reads the snapshot, L11a)")
# corrupt/missing ledgerCapMb -> falls back to the 16MB factory default
io.open(_snap, "w", encoding="utf-8").write(json.dumps({"somethingElse": 1}))
hs._ledger_cap_bytes._cache = None
ok(hs._ledger_cap_bytes() == 16 * 1024 * 1024,
   "reader falls back to 16MB default when ledgerCapMb is absent (L11a)")
io.open(_snap, "w", encoding="utf-8").write("{ not json")
hs._ledger_cap_bytes._cache = None
ok(hs._ledger_cap_bytes() == 16 * 1024 * 1024,
   "reader falls back to 16MB default on corrupt snapshot (L11a)")
# rotation ACTUALLY honours the snapshot cap: set 1MB, append big records until past it
if os.path.exists(_tmp): os.remove(_tmp)
if os.path.exists(_bak): os.remove(_bak)
io.open(_snap, "w", encoding="utf-8").write(json.dumps({"ledgerCapMb": 1}))
hs._ledger_cap_bytes._cache = None
for _i in range(6):   # 6 x ~200KB bodies > 1MB -> must rotate
    hs._ledger_append(_tmp, {"id": "big%d" % _i, "kind": "dedup", "body": "B" * 200000})
ok(os.path.exists(_bak) and os.path.getsize(_tmp) < os.path.getsize(_bak),
   "snapshot cap 1MB triggers rotation (old half moved to .1, active shrank, L11b load-bearing)")
# DECOY: a huge snapshot cap -> no rotation even past the old 8MB constant. Re-append enough to
# exceed 8MB of activity; with cap=1024MB it must NOT rotate (proves the live snapshot cap,
# not the 8MB factory default, gates rotation).
os.remove(_bak)
io.open(_snap, "w", encoding="utf-8").write(json.dumps({"ledgerCapMb": 1024}))
hs._ledger_cap_bytes._cache = None
_before = os.path.getsize(_tmp)
for _i in range(60):   # ~12MB of appends, far past the old 8MB constant
    hs._ledger_append(_tmp, {"id": "decoy%d" % _i, "kind": "dedup", "body": "C" * 200000})
ok((not os.path.exists(_bak)) and os.path.getsize(_tmp) > _before,
   "DECOY: snapshot cap 1024MB suppresses rotation past 8MB (cap is live snapshot, not hardcoded)")

# L12 [per-session cumulative 2026-12-18] the per-sid accumulator (ledger_acc) is a SEPARATE
#   monotonic ledger keyed by conversation sid. STRATA_LEDGER_ACC is already isolated to the
#   temp _acc above (before the import) so no POST in this test touches the real data file.
#   Differential locks: new-sid starts 0; monotonic-up; clearing the fold ledger does NOT roll
#   it back; reset zeroes ONLY that bucket (per-sid isolation decoy).
_ACC = hs._ledger_acc
_SID = "sessL12"
_OTHER = "otherSid"
# (0) a brand-new sid has no bucket -> zeros (新会话清0)
ok(_ACC.get(_SID) == {"saved_bytes": 0, "count": 0}, "new conversation cumulative starts at 0 (L12a)")
# (1) monotonic: two folds for the SAME sid accumulate; count + saved never decrease
call("POST", {"entry": {"id": "a1", "kind": "dedup", "sid": _SID, "body": "X" * 4000}})
_g1 = _ACC.get(_SID)
call("POST", {"entry": {"id": "a2", "kind": "dedup", "sid": _SID, "body": "Y" * 4000}})
_g2 = _ACC.get(_SID)
ok(_g1["count"] == 1 and _g2["count"] == 2 and _g2["saved_bytes"] > _g1["saved_bytes"],
   "monotonic-up: same-sid folds accumulate, count+saved grow (L12b load-bearing)")
# seed a second bucket BEFORE reset so the per-sid isolation decoy is real
call("POST", {"entry": {"id": "b1", "kind": "dedup", "sid": _OTHER, "body": "Z" * 4000}})
_o1 = _ACC.get(_OTHER)
# (2) clearing the fold ledger does NOT roll the accumulator back (acc is a separate file).
for _c in (_tmp, _bak):
    if os.path.exists(_c): os.remove(_c)
ok(_ACC.get(_SID) == _g2 and _ACC.get(_OTHER) == _o1,
   "ledger clear does NOT reset the cumulative accumulator (separate file, L12c)")
# (3) owner-triggered reset zeroes EXACTLY that one bucket to 0, leaving the other intact
code, p = call("POST", {"reset_sid": _SID})
ok(code == 200 and p.get("acc") == {"saved_bytes": 0, "count": 0},
   "reset_sid zeroes the conversation cumulative to 0 (L12d)")
ok(_ACC.get(_SID) == {"saved_bytes": 0, "count": 0}, "reset persisted to acc file (L12d)")
# DECOY differential: reset of _SID left _OTHER untouched -> proves reset is per-sid, not global
ok(_ACC.get(_OTHER) == _o1 and _ACC.get(_OTHER)["saved_bytes"] > 0,
   "DECOY: reset of sessL12 left otherSid bucket intact (per-sid isolation load-bearing)")

print("LEDGER-ENDPOINT: ALL %d CHECKS PASSED" % checks)
