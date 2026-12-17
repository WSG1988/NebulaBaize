#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""tests/test_park_idempotency.py

Differential regression lock for the cross-turn duplicate-parking fix in cremator.park_folds.

Bug (observed 2026-12-18): data/recall-ledger.jsonl held the SAME dedup entry (id=7796b5f1) parked
29 times. Root cause (read off the code, confirmed): fold_view runs on EVERY conversation turn;
dedupe_identical's `seen` map is per-call and fold_ledger_key is a pure hash of the body, so a pair
of still-redundant wire repeats re-derives the SAME lid every turn; park_folds then BLINDLY appends
(without checking the id already exists) -> k identical jsonl lines, which (lacking a sid field) all
then collapse into the "" accumulator bucket.

The fix loads the ledger's existing ids once and skips any id already stored (and dedups within the
current fold list). This test proves it is load-bearing:
  T1 first park of a fold writes exactly 1 line.
  T2 parking the SAME fold again (the cross-turn scenario) writes NOTHING MORE (still 1 line).
  T3 parking a DIFFERENT id still appends (fix is a per-id skip, not a global suppress).
  DECOY T4 a replica of the OLD blind-append park_folds parked twice writes 2 lines -> the exact
     duplicate the fix prevents; the single-variable difference (dedup vs not) is what changes the count.
"""
import os
import sys
import json
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "runtime"))

import cremator  # noqa: E402

# Isolate: park_folds calls _ledger_acc.add(sid="",...) which would write the real data/ledger_acc.json.
# Disable it for this test (we are testing the LEDGER jsonl dedup, not the accumulator).
cremator._ledger_acc = None

FAILS = []


def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + (("  " + extra) if extra else ""))
    if not cond:
        FAILS.append(name)


def n_lines(path):
    if not os.path.exists(path):
        return 0
    return sum(1 for ln in open(path, "r", encoding="utf-8") if ln.strip())


def old_park_folds_replica(path, folds):
    """DECOY: the pre-fix blind-append loop (no id check), same record shape."""
    with open(path, "a", encoding="utf-8") as fh:
        for f in folds:
            if not isinstance(f, dict) or not f.get("id"):
                continue
            fh.write(json.dumps({"id": str(f.get("id")), "kind": str(f.get("kind", "dedup")),
                                 "tool": str(f.get("tool", "")),
                                 "body": f.get("body", "")}, ensure_ascii=False) + "\n")


def main():
    tmp = tempfile.mkdtemp(prefix="park-test-")

    foldX = {"id": "7796b5f1", "kind": "dedup", "tool": "shell__exec", "body": "X" * 500}
    foldY = {"id": "aaaaaaaa", "kind": "dedup", "tool": "shell__exec", "body": "Y" * 500}

    # ---- with fix: cross-turn re-park is idempotent ----
    acc = os.path.join(tmp, "ledger_fixed.jsonl")
    cremator.park_folds(acc, [dict(foldX)], cap_bytes=10**9)
    check("T1 first park writes exactly 1 line", n_lines(acc) == 1, "n=%d" % n_lines(acc))

    # simulate the next 3 turns re-parking the SAME body -> must stay 1
    for _ in range(3):
        cremator.park_folds(acc, [dict(foldX)], cap_bytes=10**9)
    check("T2 re-parking same id across turns stays at 1 line (cross-turn idempotency)",
          n_lines(acc) == 1, "n=%d (fix must skip already-stored id)" % n_lines(acc))

    # different id still appends
    cremator.park_folds(acc, [dict(foldY)], cap_bytes=10**9)
    check("T3 a NEW id still appends (per-id skip, not global suppress)",
          n_lines(acc) == 2, "n=%d" % n_lines(acc))

    # same-list duplicate (foldX twice in ONE call) also collapses
    acc2 = os.path.join(tmp, "ledger_incall.jsonl")
    cremator.park_folds(acc2, [dict(foldX), dict(foldX)], cap_bytes=10**9)
    check("T3b duplicate within one fold list collapses to 1",
          n_lines(acc2) == 1, "n=%d" % n_lines(acc2))

    # ---- DECOY: pre-fix replica blind-appends the same id twice -> 2 lines (the bug) ----
    bug = os.path.join(tmp, "ledger_old.jsonl")
    old_park_folds_replica(bug, [dict(foldX)])
    old_park_folds_replica(bug, [dict(foldX)])
    check("DECOY T4 old blind-append replica parks same id twice -> 2 lines (bug reproduced)",
          n_lines(bug) == 2, "n=%d (without dedup, duplicates appear)" % n_lines(bug))

    print("\nPARK-IDEMPOTENCY: %s (%d fails)" % ("ALL PASS" if not FAILS else "FAILURES", len(FAILS)))
    if FAILS:
        print("  failed: " + ", ".join(FAILS))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
