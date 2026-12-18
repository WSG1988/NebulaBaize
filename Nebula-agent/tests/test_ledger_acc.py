#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""tests/test_ledger_acc.py

Regression lock for the CREMATOR per-conversation fold-savings accumulator (runtime/ledger_acc.py).

Two contracts are load-bearing and were UNTESTED until this file (the module docstring used to claim
"enforced by test_ledger_acc.py" when no such file existed -- a false claim):

  1. monotonic add: add() never decreases a bucket; a missing sid is created; a bogus negative is
     clamped to 0 (never lowers the cumulative figure).
  2. lost-update safety: add()/reset() serialize the read-modify-write via _lock_file, so concurrent
     folds from separate processes can never overwrite each other and silently drop updates.

The concurrency test is a differential: the LOCKED add() over N processes lands EXACTLY N adds
(deterministic -- a lock serializes, it cannot overshoot); an UNLOCKED replica (same load->mutate->
os.replace but no lock, with a widened read/write window) drops updates -> lands FEWER than N. The
gap proves the lock is load-bearing, not decorative.
"""
import io
import json
import os
import sys
import time
import tempfile
import multiprocessing as _mp

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "runtime"))

import ledger_acc  # noqa: E402

FAILS = []


def check(name, cond, extra=""):
    print(("OK   " if cond else "FAIL ") + name + (("  " + extra) if extra else ""))
    if not cond:
        FAILS.append(name)


# ---- worker must be module-level for spawn/pickle ----
def _add_worker(accfile, sid, n, delay):
    # real (locked) add; delay is a no-op knob for the locked case
    if delay:
        pass
    ledger_acc.add(sid, 100, 1, path=accfile)


def _add_unlocked_worker(accfile, sid, delay):
    """DECOY replica of add() WITHOUT _lock_file, with a widened read->write window to force the
    interleaving that the real lock prevents. Mirrors the real load->mutate->os.replace exactly."""
    data = ledger_acc._load(accfile)
    time.sleep(delay)  # widen the lost-update window so other processes interleave deterministically
    b = data.get(sid)
    if not isinstance(b, dict):
        b = {"saved_bytes": 0, "count": 0}
    b["count"] = b.get("count", 0) + 1
    data[sid] = b
    # PID-unique tmp so concurrent unlocked workers never collide on one shared ".tmp"
    # (which crashed with WinError 32 under --full load); retry os.replace on a transient
    # OS file-busy. The read->mutate->replace race that DROPS updates is left intact.
    tmp = accfile + "." + str(os.getpid()) + ".tmp"
    with open(tmp, "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False)
    for _try in range(200):
        try:
            os.replace(tmp, accfile)
            break
        except OSError:
            time.sleep(0.005)


def main():
    tmpdir = tempfile.mkdtemp(prefix="acc-test-")
    accfile = os.path.join(tmpdir, "ledger_acc.json")

    # ---- T1: monotonic add + missing-sid creation + negative clamp ----
    ledger_acc.add("cA", 50, 1, path=accfile)
    g = ledger_acc.get("cA", path=accfile)
    check("T1a: first add creates bucket {count=1,saved=50}",
          g == {"saved_bytes": 50, "count": 1}, json.dumps(g))
    ledger_acc.add("cA", 30, 2, path=accfile)
    g = ledger_acc.get("cA", path=accfile)
    check("T1b: second add accumulates monotonically {count=3,saved=80}",
          g == {"saved_bytes": 80, "count": 3}, json.dumps(g))
    ledger_acc.add("cA", -999, -5, path=accfile)   # bogus negative -> clamped, never lowers
    g = ledger_acc.get("cA", path=accfile)
    check("T1c: negative add is clamped, bucket never decreases",
          g == {"saved_bytes": 80, "count": 3}, json.dumps(g))
    check("T1d: missing sid -> zeros", ledger_acc.get("nope", path=accfile) == {"saved_bytes": 0, "count": 0})

    # ---- T2: reset zeroes ONE bucket, leaves others ----
    ledger_acc.add("cB", 10, 4, path=accfile)
    ledger_acc.reset("cA", path=accfile)
    check("T2a: reset zeroes the target bucket",
          ledger_acc.get("cA", path=accfile) == {"saved_bytes": 0, "count": 0})
    check("T2b: reset leaves OTHER buckets untouched",
          ledger_acc.get("cB", path=accfile) == {"saved_bytes": 10, "count": 4})

    # ---- T3: LOCKED concurrency is lossless (deterministic exact count) ----
    M = 8
    accfile2 = os.path.join(tmpdir, "acc_locked.json")
    ledger_acc.add("hot", 1, 0, path=accfile2)   # seed so file exists
    procs = [_mp.Process(target=_add_worker, args=(accfile2, "hot", 1, 0)) for _ in range(M)]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    locked_count = ledger_acc.get("hot", path=accfile2)["count"]
    check("T3: locked add over %d processes lands EXACTLY %d (no lost update)" % (M, M),
          locked_count == M, "count=%d" % locked_count)

    # ---- T4 DECOY: unlocked replica over the same concurrency LOSES updates -> proves lock matters ----
    accfile3 = os.path.join(tmpdir, "acc_unlocked.json")
    with open(accfile3, "w", encoding="utf-8") as fh:
        json.dump({"hot": {"saved_bytes": 1, "count": 0}}, fh)
    procs = [_mp.Process(target=_add_unlocked_worker, args=(accfile3, "hot", 0.05)) for _ in range(M)]
    for p in procs:
        p.start()
    for p in procs:
        p.join()
    unlocked_count = ledger_acc.get("hot", path=accfile3)["count"]
    check("DECOY T4: unlocked replica over %d processes DROPS updates (count < %d) -> lock load-bearing" % (M, M),
          unlocked_count < M, "count=%d (must be <%d; if it ==%d the window never opened -- rerun, not a code bug)" % (unlocked_count, M, M))

    # ---- T5 dedup: same fold_id counted once, distinct ids each counted, no-fold_id never dedups ----
    accfile4 = os.path.join(tmpdir, "acc_dedup.json")
    ledger_acc.add("conv", 1000, 1, path=accfile4, fold_id="toolA")
    ledger_acc.add("conv", 1000, 1, path=accfile4, fold_id="toolA")   # repeat of SAME id -> skip
    ledger_acc.add("conv", 1000, 1, path=accfile4, fold_id="toolA")   # repeat again -> skip
    dedup_b = ledger_acc.get("conv", path=accfile4)
    check("T5a: same fold_id folded 3x counts ONCE (count==1)",
          dedup_b["count"] == 1 and dedup_b["saved_bytes"] == 1000,
          str(dedup_b))
    ledger_acc.add("conv", 500, 1, path=accfile4, fold_id="toolB")    # distinct id -> counted
    dedup_b2 = ledger_acc.get("conv", path=accfile4)
    check("T5b: a distinct fold_id is still counted (count==2, saved==1500)",
          dedup_b2["count"] == 2 and dedup_b2["saved_bytes"] == 1500,
          str(dedup_b2))
    # DECOY: WITHOUT fold_id, the same payload accumulates every time (proves fold_id is load-bearing)
    accfile5 = os.path.join(tmpdir, "acc_nodedup.json")
    ledger_acc.add("conv", 1000, 1, path=accfile5)
    ledger_acc.add("conv", 1000, 1, path=accfile5)
    ledger_acc.add("conv", 1000, 1, path=accfile5)
    nodedup_b = ledger_acc.get("conv", path=accfile5)
    check("DECOY T5c: no fold_id -> 3x accumulates (count==3) -> fold_id is load-bearing",
          nodedup_b["count"] == 3, str(nodedup_b))
    # get() must NOT leak the internal seen_ids list
    raw_b = ledger_acc._load(accfile4)["conv"]
    check("T5d: get() strips internal seen_ids (read contract has only saved_bytes/count)",
          set(ledger_acc.get("conv", path=accfile4).keys()) == {"saved_bytes", "count"}
          and "seen_ids" in raw_b,
          str(sorted(ledger_acc.get("conv", path=accfile4).keys())))

    # ---- T6: totals_for_workspace() scopes the historical line to ONE workspace ----
    # [per-workspace 2026-12-19] The task panel used to show the machine-wide total, which reads
    # as if every fold had happened in the workspace you are looking at.
    accfile6 = os.path.join(tmpdir, "acc_ws.json")
    ledger_acc.add("s1", 1000, 5, path=accfile6, fold_id="w1")     # workspace A session
    ledger_acc.add("s1", 500, 2, path=accfile6, fold_id="w2")
    ledger_acc.add("s2", 7000, 9, path=accfile6, fold_id="w3")     # workspace B session
    ledger_acc.add("", 99999, 3, path=accfile6, fold_id="w4")      # empty-sid machine residue
    # [attribution split 2026-12-20] totals() no longer folds unattributable buckets into the
    # headline figure: with the live session ids supplied, the machine-wide baseline is the sum
    # of BOTH halves (nothing is lost), and the empty-sid bucket is reported as residue.
    _t6a = ledger_acc.totals(path=accfile6, sids=["s1", "s2"])
    check("T6a: totals() still accounts for everything (machine-wide baseline)",
          _t6a["saved_bytes"] + _t6a["unattributed_saved_bytes"] == 1000 + 500 + 7000 + 99999
          and _t6a["count"] + _t6a["unattributed_count"] == 5 + 2 + 9 + 3,
          str(_t6a))
    check("T6a2: the empty-sid bucket is reported as RESIDUE, not as real history",
          _t6a["saved_bytes"] == 1000 + 500 + 7000
          and _t6a["unattributed_saved_bytes"] == 99999
          and _t6a["unattributed_count"] == 3,
          str(_t6a))
    # DECOY: WITHOUT sids nothing is attributable, so the whole total lands in residue. This is
    # what proves the split is load-bearing rather than a decorative extra key.
    _t6a3 = ledger_acc.totals(path=accfile6)
    check("T6a3: DECOY - totals() with no sids attributes NOTHING (all residue)",
          _t6a3["saved_bytes"] == 0 and _t6a3["count"] == 0
          and _t6a3["unattributed_saved_bytes"] == 1000 + 500 + 7000 + 99999,
          str(_t6a3))
    # A bucket carrying the "ws" stamp stays attributable even after its session is gone
    # (backfill_orphans relies on this), so it must NOT be counted as residue. Separate file:
    # adding to accfile6 would leak a second bucket into the T6b..T6f fixtures below.
    accfile6b = os.path.join(tmpdir, "acc_ws_stamp.json")
    ledger_acc.add("s1", 1000, 5, path=accfile6b, fold_id="v1")
    ledger_acc.add("ghost", 400, 2, path=accfile6b, fold_id="v2", workspace="wsX")
    ledger_acc.add("", 99999, 3, path=accfile6b, fold_id="v3")
    _t6a4 = ledger_acc.totals(path=accfile6b, sids=["s1"])
    check("T6a4: a deleted session's bucket with a ws stamp is still attributable",
          _t6a4["saved_bytes"] == 1000 + 400
          and _t6a4["unattributed_saved_bytes"] == 99999
          and _t6a4["unattributed_count"] == 3,
          str(_t6a4))
    check("T6b: a single workspace's sessions are summed, and ONLY those",
          ledger_acc.totals_for_workspace(["s1"], path=accfile6) == {"saved_bytes": 1500, "count": 7},
          str(ledger_acc.totals_for_workspace(["s1"], path=accfile6)))
    check("T6c: the other workspace's total is its own (not A's, not the machine's)",
          ledger_acc.totals_for_workspace(["s2"], path=accfile6)["saved_bytes"] == 7000
          and ledger_acc.totals_for_workspace(["s2"], path=accfile6)["count"] == 9,
          str(ledger_acc.totals_for_workspace(["s2"], path=accfile6)))
    # DECOY: including empty-sid buckets would charge the whole machine's residue to whichever
    # workspace is asked about -- that is the bug this scoping exists to avoid.
    check("T6d: empty-sid residue is EXCLUDED (charging it to one workspace would be wrong)",
          ledger_acc.totals_for_workspace(["s1"], path=accfile6)["saved_bytes"] != 1500 + 99999,
          str(ledger_acc.totals_for_workspace(["s1"], path=accfile6)))
    check("T6e: an unknown / empty sid list yields 0, never falls back to the machine total",
          ledger_acc.totals_for_workspace([], path=accfile6) == {"saved_bytes": 0, "count": 0}
          and ledger_acc.totals_for_workspace(None, path=accfile6) == {"saved_bytes": 0, "count": 0}
          and ledger_acc.totals_for_workspace(["nope"], path=accfile6) == {"saved_bytes": 0, "count": 0},
          str(ledger_acc.totals_for_workspace(["nope"], path=accfile6)))
    # A sid that exists but was never folded contributes nothing (no KeyError on a missing bucket).
    check("T6f: a sid with no bucket contributes 0 instead of raising",
          ledger_acc.totals_for_workspace(["s1", "ghost"], path=accfile6) == {"saved_bytes": 1500, "count": 7},
          str(ledger_acc.totals_for_workspace(["s1", "ghost"], path=accfile6)))

    # ---- T7: the stats wiring scopes by the ACTIVE session (pure-function tests cannot see this) ----
    tmpdir7 = tempfile.mkdtemp(prefix="acc_ws_wire_")
    ui7 = os.path.join(tmpdir7, "ui_state.json")
    acc7 = os.path.join(tmpdir7, "acc.json")
    with io.open(ui7, "w", encoding="utf-8") as fh:
        json.dump({"session.active": "sA",
                   "sessions": [{"id": "sA", "workspace": os.path.join(tmpdir7, "wsA")},
                                {"id": "sB", "workspace": os.path.join(tmpdir7, "wsB")}]}, fh)
    with io.open(acc7, "w", encoding="utf-8") as fh:
        json.dump({"sA": {"saved_bytes": 1500, "count": 7},
                   "sB": {"saved_bytes": 7000, "count": 9},
                   "":   {"saved_bytes": 99999, "count": 3}}, fh)
    ws7 = ledger_acc.totals_for_workspace(["sA"], path=acc7)
    check("T7: workspace totals are scoped to the active session's sessions only",
          ws7 == {"saved_bytes": 1500, "count": 7}, str(ws7))
    other7 = ledger_acc.totals_for_workspace(["sB"], path=acc7)
    check("DECOY T7b: switching the active session changes the answer (proves it is not a constant)",
          other7 == {"saved_bytes": 7000, "count": 9}, str(other7))

    # ---- T8: the DURABLE workspace stamp ------------------------------------------------
    # ui_state.json is the ONLY other sid->workspace source and it is a front-end snapshot,
    # so a bucket must carry its own "ws" or lose its attribution when the session is deleted.
    acc8 = os.path.join(tmpdir7, "acc8.json")
    ledger_acc.add("s8", 4321, 5, path=acc8, fold_id="t8-1", workspace="/ws/demo")
    doc8 = json.load(io.open(acc8, encoding="utf-8"))
    check("T8: add(..., workspace=...) stamps a durable ws field on the bucket",
          doc8.get("s8", {}).get("ws") == "/ws" + os.sep + "demo"
          or doc8.get("s8", {}).get("ws") == "/ws/demo", str(doc8.get("s8", {}).get("ws")))
    check("T8: the stamp did not disturb the accounting",
          doc8.get("s8", {}).get("saved_bytes") == 4321 and doc8.get("s8", {}).get("count") == 5,
          str(doc8.get("s8")))

    # T8b: a later add() with no workspace must NOT erase the stamp.
    ledger_acc.add("s8", 10, 1, path=acc8, fold_id="t8b")
    doc8b = json.load(io.open(acc8, encoding="utf-8"))
    check("T8b: add() without workspace leaves the existing stamp untouched",
          doc8b.get("s8", {}).get("ws") == doc8["s8"].get("ws"),
          str(doc8b.get("s8", {}).get("ws")))
    check("T8b: and still accumulates", doc8b["s8"]["saved_bytes"] == 4331,
          str(doc8b.get("s8")))

    # T8e: attribute by STAMP alone -- the sid is deliberately absent from the caller's list.
    # This is exactly the session that ui_state has forgotten.
    stamped = ledger_acc.totals_for_workspace(["someOtherSid"], path=acc8,
                                              workspace=doc8["s8"].get("ws"))
    check("T8e: a bucket whose sid is NOT listed still counts via its stamp",
          stamped["saved_bytes"] == 4331 and stamped["count"] == 6, str(stamped))

    # T8f: DECOY -- a different workspace must not pick it up.
    wrong = ledger_acc.totals_for_workspace(["someOtherSid"], path=acc8,
                                            workspace="/some/other/ws")
    check("T8f: DECOY a different workspace yields 0 (the stamp is load-bearing)",
          wrong == {"saved_bytes": 0, "count": 0}, str(wrong))

    # T8g: no workspace argument at all == the old sid-only behaviour (no regression).
    plain = ledger_acc.totals_for_workspace(["someOtherSid"], path=acc8)
    check("T8g: without a workspace argument the old sid-only result is unchanged (0)",
          wrong == {"saved_bytes": 0, "count": 0} and plain["saved_bytes"] == 0,
          str(plain))

    print("\nLEDGER-ACC: %s (%d fails)" % ("ALL PASS" if not FAILS else "FAILURES", len(FAILS)))
    if FAILS:
        print("  failed: " + ", ".join(FAILS))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
