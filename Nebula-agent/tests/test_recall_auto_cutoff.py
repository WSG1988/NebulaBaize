# -*- coding: utf-8 -*-
"""[召回条数自动判定 2026-12-20] Lock build_recall_lines' auto-threshold + upper-bound.

The cross-workspace recall no longer injects a FIXED 5 rows: semantic hits come back ranked
by bm25 score (desc), and we keep only the ones within cutoff_ratio of the BEST hit, so the
injected COUNT adapts to match quality with ZERO extra LLM call. top_k is only an UPPER
BOUND (a UI field dials the ceiling). This gate feeds a mock ranked semantic store and
proves each branch is load-bearing (S6 flips the cut OFF and the count changes).
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "runtime"))

from loop import build_recall_lines, RECALL_CUTOFF_RATIO  # noqa: E402

FAILURES = []


def ok(cond, label):
    print("  " + ("OK   " if cond else "FAIL ") + label)
    if not cond:
        FAILURES.append(label)


class FakeSemantic:
    """Ranked (score desc) semantic store stub, shape mirrors runtime/memory/semantic.search."""
    def __init__(self, rows):
        self._rows = rows  # [(text, score)]

    def search(self, q, top_k=5):
        return [{"text": t, "score": s, "meta": {"workspace": "other"}} for t, s in self._rows][:top_k]


class NoScoreSemantic:
    def search(self, q, top_k=5):
        return [{"text": "\u5751A", "meta": {}}]  # no score field (legacy / malformed)


def run(rows, top_k=5, ratio=None, sem=None):
    s = sem or FakeSemantic(rows)
    return build_recall_lines(s, None, "\u7f13\u5b58\u4e0e\u7ebf\u7a0b\u5b89\u5168", top_k=top_k,
                              ws_name=r"C:\proj", cutoff_ratio=ratio)


def main():
    print("=== recall auto-cutoff gate (build_recall_lines auto-decides the count) ===")
    ok(RECALL_CUTOFF_RATIO == 0.5, "module default RECALL_CUTOFF_RATIO == 0.5 (factory)")

    # S1: strong(100)+mid(60>50 keep)+weak(30<50 drop) -> count adapts to 2
    r1 = run([("A", 100.0), ("B", 60.0), ("C", 30.0)])
    ok(len(r1) == 2, "S1 weak(<0.5*top) auto-dropped -> 2 lines (got %d)" % len(r1))
    ok(any("A" in x for x in r1), "S1 strong kept")
    ok(not any("C" in x for x in r1), "S1 weak tail NOT injected")

    # S2: only the top is strong -> auto drops to a single line (few when matches are weak)
    r2 = run([("X", 100.0), ("Y", 40.0)])
    ok(len(r2) == 1, "S2 only-top-kept auto-> 1 (got %d)" % len(r2))

    # S3: upper-bound guard -- even all-strong, top_k caps the count (the UI field's ceiling)
    r3 = run([("A", 100.0), ("B", 99.0), ("C", 98.0), ("D", 97.0), ("E", 96.0)], top_k=2)
    ok(len(r3) == 2, "S3 top_k is an UPPER BOUND -> 2 even with 5 strong (got %d)" % len(r3))

    # S4: a looser cutoff_ratio (what a UI field could dial) keeps the weak row too
    r4 = run([("A", 100.0), ("B", 60.0), ("C", 30.0)], ratio=0.1)
    ok(len(r4) == 3, "S4 cutoff_ratio=0.1 loosens -> weak kept, 3 (got %d)" % len(r4))

    # S5: rows WITHOUT a score (legacy/malformed) are never wrongly cut (backward compatible)
    r5 = run([], sem=NoScoreSemantic())
    ok(len(r5) == 1, "S5 no-score row not wrongly cut -> 1 (got %d)" % len(r5))

    # S6 DECOY: ratio=0 disables the cut -> S1's three rows all survive, proving S1's drop
    #      was produced by the auto-cutoff (load-bearing), not an accident.
    r6 = run([("A", 100.0), ("B", 60.0), ("C", 30.0)], ratio=0.0)
    ok(len(r6) == 3, "S6 DECOY ratio=0 -> no cut -> 3 (got %d; proves S1 drop load-bearing)" % len(r6))

    print("")
    if FAILURES:
        print("RECALL-AUTO-CUTOFF: %d FAILURES" % len(FAILURES))
        for f in FAILURES:
            print("  - " + f)
        return 1
    print("RECALL-AUTO-CUTOFF: ALL GREEN")
    return 0


if __name__ == "__main__":
    sys.exit(main())
