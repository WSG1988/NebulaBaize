"""E/F dual-drive bundle-set parity self-check (NO git, NO upload).

WHY: backup-bundle.py converges the E primary + F mirror onto a SINGLE trunk timeline
(prune_union), but if a mirror copy fails mid-run the two drives' bundle-name sets can
still diverge by one timestamp (one drive wrote a fresh bundle the other never received).
The owner wants that divergence caught AUTOMATICALLY every regression round (a red gate),
not by a human eyeballing an ls of two Chinese-named network drives.

This script asserts the two drives hold the SAME set of bundle names (ONLY_IN_E == 0 and
ONLY_IN_F == 0) and that every COMMON bundle has the SAME byte size (a same-name-different-
content copy is corruption, size-mismatch catches it cheaply without MD5-ing 14 x 14 MB).

A MISSING MIRROR DRIVE (F not attached -- single-disk CI box, a different machine) is an
honest SKIP, NOT a failure: parity cannot be violated when there is only one drive, and
the CI must not go red just because F is absent. F's presence is auto-detected via the
directory existing.

Usage:
  python tools/backup_parity_check.py            # checks DEFAULT primary + mirror
  python tools/backup_parity_check.py E_DIR F_DIR  # explicit (used by the gate's temp dirs)
  python tools/backup_parity_check.py --quiet     # only the VERDICT line

Exit 0 = green (identical sets) OR skipped (mirror dir absent). Exit 1 = RED (divergence).
Pure stdlib, <1s, importable: check_parity() is the reusable pure predicate.
"""
import os, sys, glob, argparse

# Always emit UTF-8: the console code page must not decide the encoding of the bytes we
# append to data/backup.log (a GBK console would write GBK and make every later reader
# show mojibake). errors="replace" keeps a stray unmappable char from killing the run.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass  # Python < 3.7 or a non-tty stream: fall back to whatever the console gave us

DEFAULT_PRIMARY = "E:\\星云备份\\星云白泽"
DEFAULT_MIRROR = "F:\\星云备份\\星云白泽"


def bundle_names(dest):
    """Map bundle basename -> byte size for BOTH bundle prefixes. {} when the dir is absent
    (so callers can distinguish 'no drive' from 'empty drive'). Reads size via os.stat only."""
    if not dest or not os.path.isdir(dest):
        return None                       # None == drive/dir not mounted (distinct from {})
    out = {}
    for pat in ("strata-bundle-*.bundle", "星云白泽-bundle-*.bundle"):
        for f in glob.glob(os.path.join(dest, pat)):
            try:
                out[os.path.basename(f)] = os.path.getsize(f)
            except OSError:
                out[os.path.basename(f)] = -1
    return out


def check_parity(primary_map, mirror_map):
    """Pure predicate: primary_map/mirror_map are bundle basename -> size dicts (from
    bundle_names()). Returns (red:int, lines:[str]).
      * mirror_map is None  -> SKIP (mirror drive absent): red=0, lines say skip.
      * primary_map is None -> primary itself absent: red=1 (a backup that lost even E is fatal).
      * otherwise: RED for every name ONLY in one drive, and RED for every COMMON name whose
        sizes differ. ONLY_IN must be 0 and every common size must match -> red=0."""
    lines = []
    if mirror_map is None:
        lines.append("  parity  : SKIP (mirror drive not mounted -- single-disk box; nothing to compare)")
        return 0, lines
    if primary_map is None:
        lines.append("  parity  : FAIL primary drive dir absent")
        return 1, lines
    only_p = sorted(set(primary_map) - set(mirror_map))
    only_m = sorted(set(mirror_map) - set(primary_map))
    common = set(primary_map) & set(mirror_map)
    size_bad = sorted(n for n in common if primary_map[n] != mirror_map[n])
    red = 0
    for n in only_p:
        lines.append("  parity  : FAIL only-on-primary %s" % n); red += 1
    for n in only_m:
        lines.append("  parity  : FAIL only-on-mirror   %s" % n); red += 1
    for n in size_bad:
        lines.append("  parity  : FAIL size differs %s  %d vs %d" % (n, primary_map[n], mirror_map[n])); red += 1
    if red == 0:
        lines.append("  parity  : OK single trunk -- identical sets (%d common, ONLY_IN=0, sizes match)"
                     % len(common))
    return red, lines


def main(argv=None):
    ap = argparse.ArgumentParser(add_help=True)
    ap.add_argument("primary", nargs="?", default=DEFAULT_PRIMARY)
    ap.add_argument("mirror", nargs="?", default=DEFAULT_MIRROR)
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args(argv)
    pm = bundle_names(a.primary)
    mm = bundle_names(a.mirror)
    if pm is not None and mm is not None:
        print("primary : %d bundles  %s" % (len(pm), a.primary))
        print("mirror  : %d bundles  %s" % (len(mm), a.mirror))
    red, lines = check_parity(pm, mm)
    if not a.quiet:
        for ln in lines:
            print(ln)
    print("BACKUP-PARITY: " + ("SKIP (green)" if red == 0 and mm is None
                               else ("ALL GREEN (single trunk)" if red == 0 else "RED (%d divergent)" % red)))
    return 0 if red == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
