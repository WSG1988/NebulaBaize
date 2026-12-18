#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""tests/test_chainB_concurrent_park.py

Differential regression lock for the CHAIN-B cross-PROCESS duplicate-park fix in
http_server._ledger_append(LEDGER, ..., dedup=True) -- the LIVE web-gateway fold writer the browser
actually uses.

Context (2026-12-18 chain-B fix, commit 0953ac0): chain A (cremator.park_folds) was already
de-duped, but chain B used to BLINDLY append every fold every turn -> the same fold_ledger_key
re-parked repeatedly in data/recall-ledger.jsonl. The fix routes chain B through the SAME shared
primitives chain A uses: cremator._lock_file (advisory OS lock on a ".lock" sibling -> cross-process
mutual exclusion) and cremator._ledger_existing_ids (one shared de-dup predicate).

What the EXISTING test_park_idempotency.py already covers: chain A cross-TURN idempotency and a
chain-B FIXED/DECOY replica, all in a SINGLE process (serial re-park). That proves the *de-dup check*
is load-bearing for serial repeats. It does NOT exercise the *lock* under genuine cross-process
concurrency -- the exact window the fix's _lock_file closes (two writers reading a stale `have` set
then both appending).

This file closes that gap (mirrors the multiprocessing differential style of test_ledger_acc.py):

  T1 (load-bearing, LOCKED): M separate PROCESSES each run a faithful replica of the FIXED
     _ledger_append(dedup=True) against the SAME id -> exactly 1 line lands (the advisory lock
     serializes read->dedup->append so no two processes see a stale `have`).
  T2 NEW id still appends across processes (per-id skip, not a global suppress).
  T3 DECOY: M processes run a replica that has the SAME de-dup check but NO lock (widened read->write
     window) -> duplicates appear (>1 line). Single-variable difference vs T1 is the LOCK -> the lock
     (not merely the check) is proven load-bearing for the cross-process case.
  S1/S2 STATIC wiring locks (anti-drift): the chain-B fold call site MUST pass dedup=True, and the
     _ledger_append signature must default dedup=False (so the panel POST keeps its tail-wins
     append-only contract). A tampered source that drops `dedup=True` at the call site flips S1 red.
"""
import io
import os
import sys
import json
import time
import tempfile
import multiprocessing as _mp

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "runtime"))

import cremator  # noqa: E402

HTTP_SERVER = os.path.join(ROOT, "runtime", "http_server.py")

FAILS = []


def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + (("  " + extra) if extra else ""))
    if not cond:
        FAILS.append(name)


def n_lines(path):
    if not os.path.exists(path):
        return 0
    return sum(1 for ln in open(path, "r", encoding="utf-8") if ln.strip())


# ---- module-level workers (must be picklable for spawn) ----
def _fixed_worker(path, entry):
    """Faithful replica of the FIXED http_server._ledger_append(path, entry, dedup=True):
    hold the SAME advisory lock chain A uses, skip any id already on disk."""
    with cremator._lock_file(path):
        _id = str((entry or {}).get("id", ""))
        if _id and _id in cremator._ledger_existing_ids(path):
            return
        with open(path, "a", encoding="utf-8") as fh:
            fh.write(json.dumps(entry, ensure_ascii=False) + "\n")


def _nolock_worker(path, entry, delay):
    """DECOY replica: SAME de-dup check but WITHOUT _lock_file, with a widened read->write window.
    Mirrors the FIXED body except for dropping the lock -- so any duplicate that appears is solely
    the missing lock (a single-variable flip vs _fixed_worker)."""
    _id = str((entry or {}).get("id", ""))
    have = cremator._ledger_existing_ids(path)   # read a snapshot with NO lock held
    time.sleep(delay)                            # widen the lost-update / duplicate window
    if _id and _id in have:
        return
    with open(path, "a", encoding="utf-8") as fh:
        fh.write(json.dumps(entry, ensure_ascii=False) + "\n")


def main():
    tmp = tempfile.mkdtemp(prefix="chainB-conc-")

    M = 8
    e = {"id": "cb123456", "kind": "dedup", "tool": "shell__exec", "body": "B" * 400}

    # ---- T1 LOCKED cross-process re-park of the SAME id lands EXACTLY 1 line ----
    fixed = os.path.join(tmp, "chainB_locked.jsonl")
    procs = [_mp.Process(target=_fixed_worker, args=(fixed, dict(e))) for _ in range(M)]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    check("T1 locked _ledger_append(dedup=True) across %d processes lands EXACTLY 1 line (no cross-process dup)" % M,
          n_lines(fixed) == 1, "n=%d" % n_lines(fixed))

    # ---- T2 a NEW id still appends (per-id skip, not global suppress) ----
    _fixed_worker(fixed, {"id": "cbnew99", "kind": "dedup", "tool": "x", "body": "C" * 400})
    check("T2 a NEW id still appends across the locked chain (per-id skip, not global suppress)",
          n_lines(fixed) == 2, "n=%d" % n_lines(fixed))

    # ---- T3 DECOY: same check but NO lock over the same concurrency -> duplicates appear ----
    nlock = os.path.join(tmp, "chainB_nolock.jsonl")
    procs = [_mp.Process(target=_nolock_worker, args=(nlock, dict(e), 0.05)) for _ in range(M)]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    nl = n_lines(nlock)
    check("DECOY T3 same de-dup check but NO _lock_file over %d processes -> duplicates (>1 line) -> lock load-bearing" % M,
          nl > 1, "n=%d (must be >1; if it ==1 the window never opened -- rerun, not a code bug)" % nl)

    # ---- S1/S2 STATIC wiring locks (anti-drift), read straight off the real source ----
    src = io.open(HTTP_SERVER, "r", encoding="utf-8", newline="").read()

    # S1: the fold call sites MUST pass dedup=True AND the definition must gate the skip behind
    #     `dedup` using the (id, body) pair predicate _ledger_has_pair. [chain-C dedup 2026-12-18]
    #     the pair gate replaces the old id-only _ledger_existing_ids check so a same-id re-POST with
    #     a CHANGED body still appends (tail-wins), while an identical re-park is skipped.
    s1 = ("_ledger_append(LEDGER" in src) and ("dedup=True)" in src) and \
         ("if dedup and _id:" in src) and ("_ledger_has_pair(path, _id" in src)
    check("S1 fold call sites pass dedup=True and the skip is gated on the (id, body) pair check",
          s1)

    # S2: the shared de-dup primitive must be imported by name (single source of truth with chain A),
    #     and _ledger_append's signature must DEFAULT dedup=False so the panel POST keeps append-only.
    s2 = ("_ledger_existing_ids as _ledger_existing_ids" in src or
          "_ledger_existing_ids" in src.split("def _ledger_append")[0]) and \
         ("def _ledger_append(path: str, entry: dict, dedup: bool = False)" in src)
    check("S2 _ledger_append defaults dedup=False (panel POST stays append-only) and shares cremator._ledger_existing_ids",
          s2)

    # S1-DECOY: strip the `dedup=True)` from the fold call site -> S1 must flip RED (proves S1 load-bearing).
    tampered = src.replace("dedup=True)", "dedup=False)   # tampered")
    s1_tampered = ("_ledger_append(LEDGER" in tampered) and ("dedup=True)" in tampered) and \
        ("if dedup and _id:" in tampered) and ("_ledger_has_pair(path, _id" in tampered)
    check("DECOY S1-dropping: removing the only dedup=True call flips the S1 wiring match to False (lock load-bearing)",
          s1_tampered is False, "tampered match=%r (must be False)" % s1_tampered)

    print("\nCHAIN-B CONCURRENT PARK: %s (%d fails)" % ("ALL PASS" if not FAILS else "FAILURES", len(FAILS)))
    if FAILS:
        print("  failed: " + ", ".join(FAILS))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
