# -*- coding: utf-8 -*-
"""Add a dedicated regression lock for chain-C (id, body) pair dedup semantics.
This locks the exact behaviour the FIX-1 change introduced, so a future refactor cannot
silently drop the pair check without turning this suite red."""
import io, sys, os, json, tempfile
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "runtime"))
sys.path.insert(0, HERE)

# import the real _ledger_append + _ledger_has_pair from http_server by loading the module
import importlib.util
spec = importlib.util.spec_from_file_location("hs_for_pairtest", os.path.join(ROOT, "runtime", "http_server.py"))
hs = importlib.util.module_from_spec(spec)
try:
    spec.loader.exec_module(hs)
except Exception as e:
    print("IMPORT FAIL:", repr(e))
    sys.exit(2)

FAILS = []
def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + (("  " + extra) if extra else ""))
    if not cond:
        FAILS.append(name)

tmp = tempfile.mkdtemp(prefix="chainC-pair-")
led = os.path.join(tmp, "recall-ledger.jsonl")

# isolate the cap reader so no rotation interferes
os.environ["STRATA_SAMPLING_SNAPSHOT"] = os.path.join(tmp, "snap.json")
io.open(os.environ["STRATA_SAMPLING_SNAPSHOT"], "w", encoding="utf-8").write(json.dumps({"ledgerCapMb": 1024}))
if hasattr(hs, "_ledger_cap_bytes"):
    hs._ledger_cap_bytes._cache = None

e1 = {"id": "pair1", "kind": "stale", "tool": "", "body": "X" * 300}
e2 = {"id": "pair1", "kind": "stale", "tool": "", "body": "Y" * 300}   # same id, NEW body
e3 = {"id": "pair2", "kind": "stale", "tool": "", "body": "Z" * 300}   # different id

def nlines(pth):
    return sum(1 for ln in io.open(pth, "r", encoding="utf-8") if ln.strip()) if os.path.exists(pth) else 0

# 1) first park writes 1 line
hs._ledger_append(led, dict(e1), dedup=True)
check("P1 first (id,body) park writes exactly 1 line", nlines(led) == 1, "n=%d" % nlines(led))

# 2) identical re-park (same id AND same body) is skipped -> still 1 line
hs._ledger_append(led, dict(e1), dedup=True)
check("P2 identical re-park is skipped (the 577-dup-line bug)", nlines(led) == 1, "n=%d" % nlines(led))

# 3) same id but a CHANGED body appends a NEW line (tail-wins update path preserved)
hs._ledger_append(led, dict(e2), dedup=True)
check("P3 same-id changed-body appends (tail-wins update kept)", nlines(led) == 2, "n=%d" % nlines(led))

# 4) a different id appends
hs._ledger_append(led, dict(e3), dedup=True)
check("P4 a different id appends (per-pair skip, not global suppress)", nlines(led) == 3, "n=%d" % nlines(led))

# 5) GET-by-id returns the NEWEST body for pair1 (tail-wins)
newest = hs._ledger_find(led, "pair1")
check("P5 GET-by-id returns the newest body for a changed pair", newest and newest["body"] == "Y" * 300,
      "body[:8]=%r" % ((newest or {}).get("body", "")[:8]))

# 6) DECOY: a blind-append replica (no pair check) re-parks e1 5x -> 5 lines (bug reproduced)
for _ in range(5):
    hs._ledger_append(led, dict(e1), dedup=False)
check("DECOY blind-append (dedup=False) re-parks same pair -> duplicates", nlines(led) == 8,
      "n=%d (must be 8; without the pair check duplicates accumulate)" % nlines(led))

# 7) _ledger_has_pair direct unit checks
check("U1 _ledger_has_pair true for stored pair", hs._ledger_has_pair(led, "pair1", "X" * 300) is True)
check("U2 _ledger_has_pair false for changed body", hs._ledger_has_pair(led, "pair1", "Q" * 300) is False)
check("U3 _ledger_has_pair false for unknown id", hs._ledger_has_pair(led, "nope", "X" * 300) is False)
check("U4 _ledger_has_pair false on missing file", hs._ledger_has_pair(os.path.join(tmp, "gone.jsonl"), "a", "b") is False)

print("\nCHAIN-C PAIR DEDUP: %s (%d fails)" % ("ALL PASS" if not FAILS else "FAILURES", len(FAILS)))
if FAILS:
    print("  failed: " + ", ".join(FAILS))
sys.exit(1 if FAILS else 0)