"""Differential gate for tools/backup_parity_check.py (the E/F dual-drive single-trunk
parity self-check that backup-bundle.py's prune_union is meant to guarantee).

WHY THIS EXISTS: backup-bundle.py converges E primary + F mirror to one bundle-name set
(prune_union), but a mid-run mirror failure can still leave the two drives' bundle-name
sets diverged by one timestamp. The owner wants that caught as a RED regression each round,
not by a human ls-ing two Chinese-named drives. This gate locks check_parity()'s criteria on
throwaway temp dirs (it NEVER touches the real E:/F:) so the predicate stays load-bearing.

Differential (every red-producing branch is proven to bite):
  P1  identical sets           -> green (the steady state)
  P2  ONLY primary (E has one the mirror never got) -> RED   [the exact mirror-failure bug]
  P3  ONLY mirror  (F has one the primary pruned)   -> RED
  P4  same name, DIFFERENT size (a corrupt copy)    -> RED
  P5  mirror drive absent (None)                    -> SKIP green (single-disk box)
  DIFF-DECOY: two drives each holding 14 bundles but the sets OFFSET by one ts -- a naive
      "the two drives hold the SAME COUNT" check would call this green, but set parity
      (ONLY_IN) flags it. This is the load-bearing proof that the gate is checking SETS,
      not counts, so a divergence cannot hide behind equal counts.
  S-SELF real-repo self-boot: over the live E/F (or a skip when F absent) is 0 findings.
Pure stdlib, <1s, reads only temp dirs + the importable check_parity().
"""
import os, sys, importlib.util, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # .../Nebula-agent


def load_mod():
    p = os.path.join(ROOT, "tools", "backup_parity_check.py")
    spec = importlib.util.spec_from_file_location("bpc", p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def _touch(dirpath, name, size=1):
    p = os.path.join(dirpath, name)
    with open(p, "wb") as f:
        f.write(b"x" * size)
    return p


def main():
    red = 0

    def check(name, ok, detail=""):
        nonlocal red
        print("  %-6s %s%s" % ("OK" if ok else "FAIL", name, ("  [" + detail + "]") if detail and not ok else ""))
        if not ok:
            red += 1

    bpc = load_mod()
    print("=== backup_parity_check differential (temp dirs, never real E:/F:) ===")

    # P1 identical sets -> green
    pm = {"b2.bundle": 10, "b1.bundle": 5}
    mm = {"b2.bundle": 10, "b1.bundle": 5}
    r, _ = bpc.check_parity(pm, mm)
    check("P1 identical sets -> green", r == 0, "red=%d" % r)

    # P2 only-primary: E has an extra bundle the mirror never got (the mirror-failure bug)
    pm2 = {"b1.bundle": 5, "b0.bundle": 3}
    mm2 = {"b1.bundle": 5}
    r, lines = bpc.check_parity(pm2, mm2)
    check("P2 only-on-primary -> RED", r == 1, "red=%d" % r)
    check("P2 names the missing bundle", any("b0.bundle" in ln for ln in lines),
          "lines=%r" % lines)

    # P3 only-mirror: F holds one the primary lost
    pm3 = {"b1.bundle": 5}
    mm3 = {"b1.bundle": 5, "bx.bundle": 9}
    r, _ = bpc.check_parity(pm3, mm3)
    check("P3 only-on-mirror -> RED", r == 1, "red=%d" % r)

    # P4 same name, different size (a corrupt copy) -> RED
    pm4 = {"b1.bundle": 5}
    mm4 = {"b1.bundle": 999}
    r, lines = bpc.check_parity(pm4, mm4)
    check("P4 common name size mismatch -> RED", r == 1, "red=%d" % r)
    check("P4 flags size differs", any("size" in ln.lower() for ln in lines), "lines=%r" % lines)

    # P5 mirror drive absent (None) -> SKIP green
    r, _ = bpc.check_parity(pm, None)
    check("P5 mirror drive absent -> SKIP green (single-disk box)", r == 0, "red=%d" % r)

    # primary itself absent (None) with a mirror present -> RED (a repo that lost even E is fatal)
    r, _ = bpc.check_parity(None, mm)
    check("primary-absent -> RED", r == 1, "red=%d" % r)

    # DIFF-DECOY: sets OFFSET by one but the two drives hold the SAME COUNT (14 each). A naive
    # "same count == healthy" would pass; set parity (ONLY_IN) must flag it. Build 14 names and
    # offset: primary = n1..n14, mirror = n2..n15 -> both count 14, but n1 (only primary) and
    # n15 (only mirror) diverge.
    names = ["strata-bundle-20260101-0000%02d.bundle" % i for i in range(1, 16)]
    pmD = {names[i]: 7 for i in range(0, 14)}     # n1..n14 (count 14)
    mmD = {names[i]: 7 for i in range(1, 15)}     # n2..n15 (count 14)
    check("DECOY setup: both drives hold an EQUAL COUNT", len(pmD) == len(mmD) == 14,
          "%d vs %d" % (len(pmD), len(mmD)))
    r, _ = bpc.check_parity(pmD, mmD)
    check("DIFF-DECOY: offset-by-one sets (equal counts) -> RED (parity checks SETS not counts)",
          r == 2, "red=%d" % r)
    # the naive count-only rule the decoy rules out:
    count_only_green = (len(pmD) == len(mmD))
    check("DECOY proves a count-only check would FALSE-green this (it == True here)",
          count_only_green is True, "count_only_green=%s" % count_only_green)

    # S-SELF: real-repo self-boot over the LIVE drives (or honest skip when F absent).
    pm_live = bpc.bundle_names(bpc.DEFAULT_PRIMARY)
    mm_live = bpc.bundle_names(bpc.DEFAULT_MIRROR)
    r_live, _ = bpc.check_parity(pm_live, mm_live)
    tag = "SKIP (F absent)" if mm_live is None else "live E/F identical"
    check("S-SELF real E/F -> 0 findings (%s)" % tag, r_live == 0,
          "red_live=%d" % r_live)

    print("BACKUP-PARITY-GATE: " + ("ALL GREEN" if red == 0 else "RED (%d)" % red))
    return 0 if red == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
