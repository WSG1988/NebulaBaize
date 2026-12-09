# -*- coding: utf-8 -*-
"""Gate: maintain_git_objects.plan_gc decision logic (2026-12-10, owner item-1).

WHY it exists: this repo hit 4249 loose objects sitting at ~94 MB and git's OWN auto-gc never
fired, because gc.auto gates on a loose-object COUNT (default 6700) and 4249 < 6700. So our
maintainer must fire on heavy-but-few. The BYTE arm (loose_bytes >= min_mb) is the load-bearing
discriminator that a count-only gate would miss -- these tests prove the byte arm is real, not
decorative. Each differential flips exactly ONE variable so a single-arm-only implementation
would fail the matching case.

Pure stdlib, no git subprocess (plan_gc + should_rotate are pure functions), <1s -> quick tier.
ASCII output.
"""
import importlib.util
import os
import sys


def _load():
    here = os.path.dirname(os.path.abspath(__file__))
    mod_path = os.path.join(os.path.dirname(here), "tools", "maintain_git_objects.py")
    spec = importlib.util.spec_from_file_location("maintain_git_objects_under_test", mod_path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


MB = 1024 * 1024
FAILS = 0


def check(name, cond, detail=""):
    global FAILS
    print(("PASS" if cond else "FAIL") + " " + name + (("  -- " + detail) if (detail and not cond) else ""))
    if not cond:
        FAILS += 1


def main():
    m = _load()
    pg = m.plan_gc
    sr = m.should_rotate
    MINL, MINB = m.MIN_LOOSE, m.MIN_MB   # 1500 / 30.0

    # G1: an empty store (0 loose, 0 bytes) -> never GC.
    check("G1 empty(0,0) -> False", pg(0, 0) is False)

    # G2: loose count at/over min_loose -> True (the count arm).
    check("G2 count>=min_loose -> True", pg(MINL, 0) is True)
    check("G2b count just under min_loose, tiny bytes -> False",
          pg(MINL - 1, 1 * MB) is False)

    # G3 HEAVY-BUT-FEW (the exact 94MB/4249 failure mode this maintainer exists for): count is
    # BELOW min_loose but bytes cross min_mb -> must still be True. A count-only gate returns
    # False here, which is precisely git's built-in blind spot.
    heavy_few = pg(MINL - 1000, int(MINB * MB) + 5 * MB)   # count low, bytes ~35MB
    check("G3 heavy-but-few(count low, bytes>min_mb) -> True",
          heavy_few is True,
          "count-only gate would WRONGLY return False here")

    # G4: both arms under threshold -> False (a small/clean store stays untouched).
    check("G4 both-under -> False",
          pg(MINL - 1000, int((MINB - 1) * MB)) is False)

    # G5 LOAD-BEARING byte-arm differential: hold count fixed BELOW min_loose, sweep bytes
    # across min_mb; the decision must flip False -> True exactly at the byte threshold. This
    # proves the byte arm (not the count arm) is what fires for heavy-but-few.
    below = pg(MINL - 1000, int((MINB - 0.01) * MB))   # just under byte gate
    atmin = pg(MINL - 1000, int(MINB * MB))            # at byte gate
    above = pg(MINL - 1000, int((MINB + 0.01) * MB))   # just over byte gate
    check("G5 byte-arm is load-bearing (count fixed low): False->True across min_mb",
          below is False and atmin is True and above is True,
          "below=%s atmin=%s above=%s" % (below, atmin, above))

    # G6 LOAD-BEARING count-arm differential: hold bytes fixed BELOW min_mb, sweep count across
    # min_loose; the decision must flip False -> True exactly at the count threshold.
    cbelow = pg(MINL - 1, int((MINB - 1) * MB))
    catmin = pg(MINL, int((MINB - 1) * MB))
    check("G6 count-arm is load-bearing (bytes fixed low): False->True across min_loose",
          cbelow is False and catmin is True,
          "cbelow=%s catmin=%s" % (cbelow, catmin))

    # G7 custom knobs: a caller can tighten/loosen via --min-loose/--min-mb; the function must
    # honour the passed min_mb (not the module constant).
    tight = pg(0, int(5 * MB), min_loose=MINL, min_mb=1.0)   # tiny 5MB now crosses 1MB gate
    loose_knob = pg(0, int(5 * MB), min_loose=MINL, min_mb=10.0)  # 5MB under 10MB gate
    check("G7 honours per-call min_mb (5MB: True at min_mb=1, False at min_mb=10)",
          tight is True and loose_knob is False,
          "tight=%s loose_knob=%s" % (tight, loose_knob))

    # G8 should_rotate: rotate at/over the cap, not below; 0 disables.
    check("G8 should_rotate: >=cap True, <cap False, cap<=0 disables",
          sr(2 * MB, MB) is True and sr(MB - 1, MB) is False and sr(999, 0) is False)

    # G9 DECOY (anti-decorative): reimplement a COUNT-ONLY gate (drop the byte arm entirely,
    # exactly what git's gc.auto does) and show it WOULD return False on the heavy-but-few
    # scenario that plan_gc returns True on -> proves the byte arm is load-bearing for THIS repo.
    def count_only(count, loose_bytes, min_loose=MINL, min_mb=MINB):
        if count <= 0 and loose_bytes <= 0:
            return False
        return count >= min_loose
    real = pg(MINL - 1000, int(MINB * MB) + 5 * MB)
    decoy = count_only(MINL - 1000, int(MINB * MB) + 5 * MB)
    check("G9 DECOY: count-only gate misses heavy-but-few (real True vs count-only False)",
          real is True and decoy is False,
          "real=%s decoy=%s" % (real, decoy))

    if FAILS == 0:
        print("GIT-GC-PLAN: ALL GREEN")
        return 0
    print("GIT-GC-PLAN: FAIL (%d)" % FAILS)
    return 1


if __name__ == "__main__":
    sys.exit(main())
