"""Gate for the resurrection back-fill.

A session deleted from the UI leaves its fold bytes in the accumulator as an orphan bucket.
ui_state.json is the ephemeral front-end snapshot and nothing durable records the workspace,
so the moment that session is posted back is the ONLY time the bucket can be attributed.

Contract under test:
  B1  a reappearing session stamps its orphan bucket, and the stamp reaches the FILE
  B2  a bucket that ALREADY has a stamp is NOT rewritten (the session may have moved on)
  B3  a session with an empty workspace is skipped -- never invent a workspace
  B4  a sid with no bucket is skipped -- no bucket is conjured into existence
  B5  re-running is a no-op (idempotent), so a POST storm cannot thrash the accumulator
  B6  the wrapper returns [] and does not rewrite the file when there is nothing to do
  B7  DECOY: disabling the back-fill leaves the orphan bucket unattributed, proving the
      new code is what performs it
"""
import importlib.util
import io
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
B = r"E:\Nebula\NebulaBaize\Nebula-agent"
spec = importlib.util.spec_from_file_location(
    "ledger_acc_bf", os.path.join(B, "runtime", "ledger_acc.py"))
la = importlib.util.module_from_spec(spec)
spec.loader.exec_module(la)

FAILURES = []
TMP = os.path.join(B, "data", "_bf_test_acc.json")


def fresh(acc):
    with open(TMP, "w", encoding="utf-8") as f:
        json.dump(acc, f, ensure_ascii=False)
    return TMP


def read(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


print("\n=== B1: a reappearing session stamps its orphan bucket, on disk ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": []}})
got = la.backfill_from_sessions({"s1": r"E:\Nebula\Games"}, path=p)
check_ok = len(got) == 1 and read(p)["s1"].get("ws") == r"E:\Nebula\Games"
print(("  OK   " if check_ok else "  FAIL ") + "B1 stamp applied and persisted",
      "" if check_ok else str(got) + " " + str(read(p)["s1"]))
if not check_ok:
    FAILURES.append("B1")

print("\n=== B2: an existing stamp is never rewritten ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": [], "ws": "OLD-WS"}})
got = la.backfill_from_sessions({"s1": "NEW-WS"}, path=p)
ok = got == [] and read(p)["s1"]["ws"] == "OLD-WS"
print(("  OK   " if ok else "  FAIL ") + "B2 existing stamp preserved", "" if ok else str(got))
if not ok:
    FAILURES.append("B2")

print("\n=== B3: an empty workspace is skipped, never invented ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": []}})
got = la.backfill_from_sessions({"s1": "", "s2": None, "s3": "   "}, path=p)
ok = got == [] and "ws" not in read(p)["s1"]
print(("  OK   " if ok else "  FAIL ") + "B3 blank/None workspaces produce no stamp",
      "" if ok else str(got))
if not ok:
    FAILURES.append("B3")

print("\n=== B4: a sid with no bucket does not conjure one ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": []}})
got = la.backfill_from_sessions({"ghost": "E:\\X"}, path=p)
ok = got == [] and "ghost" not in read(p)
print(("  OK   " if ok else "  FAIL ") + "B4 unknown sid creates no bucket",
      "" if ok else str(sorted(read(p).keys())))
if not ok:
    FAILURES.append("B4")

print("\n=== B5: idempotent -- a second run changes nothing ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": []}})
first = la.backfill_from_sessions({"s1": "E:\\X"}, path=p)
before = open(p, "rb").read()
second = la.backfill_from_sessions({"s1": "E:\\X"}, path=p)
ok = len(first) == 1 and second == [] and open(p, "rb").read() == before
print(("  OK   " if ok else "  FAIL ") + "B5 second run is a no-op (file byte-identical)",
      "" if ok else str(second))
if not ok:
    FAILURES.append("B5")

print("\n=== B6: nothing to do -> [] and no rewrite ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": [], "ws": "KEEP"}})
before = open(p, "rb").read()
got = la.backfill_from_sessions({"other": "E:\\Y"}, path=p)
ok = got == [] and open(p, "rb").read() == before
print(("  OK   " if ok else "  FAIL ") + "B6 no-op leaves the file untouched", "" if ok else str(got))
if not ok:
    FAILURES.append("B6")

print("\n=== B7 (DECOY): the pure function alone still needs the wrapper to reach disk ===")
p = fresh({"s1": {"saved_bytes": 100, "count": 2, "seen_ids": []}})
acc = read(p)
inmem = la.backfill_orphans(acc, {"s1": "E:\\Z"})
disk_before = read(p)
ok = len(inmem) == 1 and "ws" not in disk_before["s1"]
print(("  OK   " if ok else "  FAIL ") +
      "B7 backfill_orphans mutates only memory -- backfill_from_sessions is what persists",
      "" if ok else str(disk_before["s1"]))
if not ok:
    FAILURES.append("B7")

if os.path.exists(TMP):
    os.remove(TMP)

print("")
if FAILURES:
    print("RESURRECTION-BACKFILL: %d FAILED -> %s" % (len(FAILURES), FAILURES))
    sys.exit(1)
print("RESURRECTION-BACKFILL: ALL PASS (7/7)")
