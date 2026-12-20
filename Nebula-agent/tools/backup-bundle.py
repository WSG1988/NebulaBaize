"""
Local git-bundle backup for the 星云白泽 (Nebula Baize) repo (NO remote, NO open-source, NO upload).

Why: the user keeps the source private (not on GitHub public) and wants a local,
versioned, fully-restorable backup that supersedes the fragile tools/_backup
timestamp-dir + .bak pile. A `git bundle --all` is ONE self-contained file that
carries the ENTIRE commit history, every branch, every tag -- so `git clone` of
that bundle reproduces the repo exactly. Stored OUTSIDE the repo, same drive.

This script is self-verifying:
  1. git bundle create --all        (full history, all refs, single file)
  2. git bundle verify              (git's own integrity check)
  3. clone-from-bundle rehearsal    (clone to a temp dir, prove it is identical:
                                     same HEAD sha, same total commit count,
                                     same tag count, current branch reachable)
Exit 0 = all green, non-zero = RED (a gate you can chain).

Usage:
  python tools/backup-bundle.py [DEST_DIR]
  DEST_DIR default:  E:\\星云备份\\星云白泽   (outside the repo, same drive)

Run from anywhere; the repo root is derived at runtime via git (no hardcoded
Chinese path in the command line -- subprocess passes paths as unicode argv).
"""
import os, sys, subprocess, tempfile, shutil, datetime, hashlib

# Always emit UTF-8: the console code page must not decide the encoding of the bytes we
# append to data/backup.log (a GBK console would write GBK and make every later reader
# show mojibake). errors="replace" keeps a stray unmappable char from killing the run.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass  # Python < 3.7 or a non-tty stream: fall back to whatever the console gave us

DEFAULT_DEST = "E:\\星云备份\\星云白泽"
# Keep the most recent N bundles; older ones are pruned after a green run. Daily backup
# for ~2 weeks. 0 disables pruning (keep everything).
DEFAULT_KEEP = 14
# Cross-drive mirror: the source repo lives on drive E (an NVMe SSD). A backup on the SAME
# physical disk is no backup at all (one disk failure loses source + backup together), so after
# a GREEN run the verified bundle is also copied to an INDEPENDENT physical disk. F is Disk 1
# (Hitachi HDD), source E is Disk 3 (NVMe SSD) -> genuinely separate hardware. Disable with
# --no-mirror (e.g. when F is not attached).
MIRROR_DEST = "F:\\星云备份\\星云白泽"


def sh(args, cwd=None):
    """Run a command (argv list, unicode-safe), return (code, stdout+stderr text)."""
    p = subprocess.run(args, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def prune_old(dest, keep):
    """Keep only the newest `keep` bundles in dest (by timestamped filename). 0 = keep all."""
    if keep <= 0:
        return []
    import glob, re
    # match BOTH the legacy strata-bundle-* and the new 星云白泽-bundle-* prefixes so a
    # prefix migration does not strand the old bundles outside the prune (keep-N) window.
    pats = sorted(
        glob.glob(os.path.join(dest, "strata-bundle-*.bundle")) +
        glob.glob(os.path.join(dest, "星云白泽-bundle-*.bundle")))
    # filename carries YYYYMMDD-HHMMSS, so a lexical sort is a chronological sort
    pats.sort()
    doomed = pats[:-keep] if len(pats) > keep else []
    removed = []
    for f in doomed:
        try:
            os.remove(f); removed.append(os.path.basename(f))
        except OSError:
            pass
    return removed


def collect_bundles(dest):
    """Map bundle basename -> full path for BOTH the legacy strata-bundle-* and the new
    \u661f\u4e91\u767d\u6cfd-bundle-* prefixes (a prefix migration must never strand the old
    bundles outside the keep-N prune window). Empty map when the dir is absent."""
    if not dest or not os.path.isdir(dest):
        return {}
    import glob
    paths = (glob.glob(os.path.join(dest, "strata-bundle-*.bundle")) +
             glob.glob(os.path.join(dest, "\u661f\u4e91\u767d\u6cfd-bundle-*.bundle")))
    return {os.path.basename(f): f for f in paths}


def _baseline_date_key(name):
    """Normalise a v-baseline-* tag name to a (Y, M, D) tuple for chronological ordering.
    The repo carries TWO naming eras: legacy COMPACT dates (v-baseline-20261118-a, no dashes)
    and the current DASHED form (v-baseline-2026-12-21-a). A plain lexical sort would rank a
    compact 20261118 tag ABOVE a dashed 2026-12-21 one ("-" 0x2D < "1" 0x31), picking the WRONG
    newest rollback point. Parsing the leading 8 digits (dashes optional) to (Y, M, D) fixes it."""
    import re
    m = re.match(r"v-baseline-(\d{4})-?(\d{2})-?(\d{2})", name)
    if not m:
        return (0, 0, 0)
    return (int(m.group(1)), int(m.group(2)), int(m.group(3)))


def latest_baseline_tag(tags):
    """The most recent rollback point among a tag-name list, ordered by NORMALISED DATE then by
    name. Same-date tags are broken by the raw-name lexical tail: a bare date sorts before its
    -a/-b siblings, and within one same-date era (dashes are uniform there) the letter tail orders
    correctly, so the lettered latest always wins. Returns None when there is no v-baseline-* tag
    -> the require-tag gate is a no-op (a fresh / non-baseline repo stays green). This is the tag
    the bundle MUST carry: silently losing the newest rollback point (a rename, a mis-prune, a
    bundle built off the wrong ref) is exactly what a tag-COUNT check cannot catch."""
    bl = [t for t in tags if t.startswith("v-baseline-")]
    if not bl:
        return None
    return max(bl, key=lambda t: (_baseline_date_key(t), t))


def prune_union(dests, keep):
    """Converge the E primary + F mirror to a SINGLE trunk timeline. The logical retention
    set is the newest `keep` bundle NAMES across the UNION of all drives (a bundle filename
    carries YYYYMMDD-HHMMSS, so a lexical sort of names == a chronological sort). Each drive
    then removes ONLY the bundles it physically holds that are OUTSIDE that one retention
    set. This replaces the old two independent per-drive prune_old calls, which let one drive
    fall a timestamp ahead/behind the other when a mirror copy failed mid-run: each side
    pruned against its OWN physical listing, so the two sets diverged by one ts and each
    kept pruning its own newest-14 -> never re-converged. Called ONLY after the mirror is
    green (a failing mirror returns first, leaving both drives on their previous identical
    state), so ONE green run re-converges any pre-existing divergence. keep<=0 = keep all.
    Returns {basename: [drives it was removed from]} for honest logging."""
    if keep <= 0:
        return {}
    listings = [(d, collect_bundles(d)) for d in dests if d]
    all_names = set()
    for _d, m in listings:
        all_names |= set(m)
    ordered = sorted(all_names)               # chronological (filename carries the ts)
    keep_set = set(ordered[-keep:]) if keep else set(ordered)
    removed = {}
    for d, m in listings:
        for name, full in m.items():
            if name in keep_set:
                continue
            try:
                os.remove(full); removed.setdefault(name, []).append(d)
            except OSError:
                pass
    return removed


def rehearse_from_bundle(bundle, head, cnt, tags, label="primary", branch=None, require_tags=None):
    """Clone-from-bundle rehearsal: clone `bundle` into a temp dir and prove it reproduces the
    repo exactly (same HEAD sha, same branch commit count, same tag count, current branch reachable).
    Returns (red, lines): red = number of failed checks (0 = green), lines = human-readable
    result lines. Shared by the primary bundle AND the cross-drive mirror so BOTH copies are
    proven openable -- a backup you have never restored is not a backup. Importable + testable
    without touching the real F: drive (the gate rehearses a throwaway bundle)."""
    tmp = tempfile.mkdtemp(prefix="strata_restore_")
    clone = os.path.join(tmp, "restored")
    code, out = sh(["git", "clone", bundle, clone])
    if code:
        shutil.rmtree(tmp, ignore_errors=True)
        return 1, ["  [%s] clone-from-bundle FAILED: %s" % (label, out.strip()[:200])]
    _, rhead = sh(["git", "rev-parse", "HEAD"], cwd=clone)
    rhead = rhead.strip()
    _, rb = sh(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=clone)
    rb = rb.strip()
    # The clone's own current branch is the only branch a clone of this bundle is guaranteed to
    # have; use it unless the caller pinned one (main does, the gate does not -> it self-detects,
    # which keeps callers that pass positionally, e.g. (bundle, head, cnt, tags, label) valid).
    eff = (branch or rb)
    _, rcnt = sh(["git", "rev-list", "--count", "refs/heads/" + eff], cwd=clone)
    rcnt = rcnt.strip()
    _, rtagraw = sh(["git", "tag", "-l"], cwd=clone)
    rtags = [x for x in rtagraw.splitlines() if x.strip()]
    shutil.rmtree(tmp, ignore_errors=True)
    checks = [
        ("HEAD sha matches", rhead == head, "%s == %s" % (rhead[:12], head[:12])),
        ("commit count matches", rcnt == cnt, "%s == %s" % (rcnt, cnt)),
        ("tag count matches", len(rtags) == len(tags), "%d == %d" % (len(rtags), len(tags))),
        ("%s reachable" % eff, rb == eff, rb),
    ]
    if require_tags:
        # Lock the PRESENCE of specific named rollback tags, not just the count: a rename /
        # mis-prune that swaps one baseline tag for another keeps the count identical yet loses
        # the key point -> this check is what catches it.
        missing = [t for t in require_tags if t not in rtags]
        checks.append(("required tag(s) present", not missing,
                         "missing=%s" % (missing if missing else "none")))
    red = 0
    lines = []
    for name, ok, detail in checks:
        lines.append("  [%s] %-22s %s  %s" % (label, name, "OK" if ok else "FAIL", detail))
        if not ok:
            red += 1
    return red, lines


def main():
    # args: [DEST_DIR] [--keep N]. A bare --keep is honored WITHOUT a positional DEST so
    # the scheduler can call "backup-bundle.py --keep 14" and keep the default destination.
    dest = DEFAULT_DEST
    keep = DEFAULT_KEEP
    mirror = MIRROR_DEST
    rest = sys.argv[1:]
    i = 0
    pos = []
    while i < len(rest):
        a = rest[i]
        if a == "--keep":
            keep = int(rest[i + 1]); i += 2; continue
        if a.startswith("--keep="):
            keep = int(a.split("=", 1)[1]); i += 1; continue
        if a == "--no-mirror":
            mirror = None; i += 1; continue
        pos.append(a); i += 1
    if pos:
        dest = pos[0]

    here = os.path.dirname(os.path.abspath(__file__))
    code, out = sh(["git", "rev-parse", "--show-toplevel"], cwd=here)
    if code:
        print("RESULT: RED (cannot find git repo root from %s)" % here)
        print(out)
        return 1
    repo = out.strip()

    # repo HEAD + commit count + tag count (the ground truth we restore against)
    _, head = sh(["git", "rev-parse", "HEAD"], cwd=repo)
    head = head.strip()
    # Resolve the CURRENT branch once, then use it everywhere instead of a hardcoded "master",
    # so this gate works on any repo whose default branch is main (or anything else).
    _, branch = sh(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=repo)
    branch = branch.strip()
    # Count the PORTABLE formal history (refs/heads/<current-branch>), NOT --all: --all pulls in
    # refs/stash, whose WIP/index commits a `git clone` deliberately does NOT restore
    # (expected git behaviour, not data loss). The branch covers every baseline tag on its chain.
    _, cnt = sh(["git", "rev-list", "--count", "refs/heads/" + branch], cwd=repo)
    cnt = cnt.strip()
    _, tagraw = sh(["git", "tag", "-l"], cwd=repo)
    tags = [x for x in tagraw.splitlines() if x.strip()]
    # The bundle MUST carry the newest rollback point; require it by NAME in every rehearsal so
    # a future run that loses it (rename / wrong-ref bundle / mis-prune) turns RED even though the
    # tag COUNT is unchanged.
    key_tag = latest_baseline_tag(tags)
    require_tags = [key_tag] if key_tag else None

    ts = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    os.makedirs(dest, exist_ok=True)
    bundle = os.path.join(dest, "星云白泽-bundle-%s.bundle" % ts)

    print("repo    :", repo)
    print("HEAD    :", head)
    print("commits :", cnt, " tags:", len(tags))
    print("key tag :", key_tag or "(none)")
    print("dest    :", dest)

    # 1) create the full bundle (all refs => self-contained, cloneable)
    code, out = sh(["git", "bundle", "create", bundle, "--all"], cwd=repo)
    if code or not os.path.isfile(bundle):
        print("RESULT: RED (bundle create failed)")
        print(out)
        return 1
    size = os.path.getsize(bundle)
    print("bundle  :", os.path.basename(bundle), "(%.2f MB)" % (size / 1048576.0))

    # 2) git's own integrity check
    code, out = sh(["git", "bundle", "verify", bundle], cwd=repo)
    v_ok = (code == 0 and "is okay" in out)
    print("verify  :", "OK" if v_ok else "FAIL")
    if not v_ok:
        print(out)
        print("RESULT: RED (bundle verify failed)")
        return 1

    # 3) clone-from-bundle rehearsal -> prove the bundle reproduces the repo
    red, lines = rehearse_from_bundle(bundle, head, cnt, tags, "primary", branch=branch, require_tags=require_tags)
    for ln in lines:
        print(ln)
    if red:
        print("RESULT: RED (restore rehearsal mismatch: %d)" % red)
        return 1
    print("RESULT: ALL GREEN (bundle verified + clone-rehearsal reproduced the repo)")
    print("restorable with:  git clone \"%s\" <dir>" % bundle)
    # Cross-drive mirror: copy the ALREADY-VERIFIED bundle to an independent physical disk and
    # prove byte-identity by MD5. Only reaches here on a green run, so a bad bundle is never
    # propagated. --no-mirror skips it (F not attached / scheduler on a single disk).
    if mirror:
        os.makedirs(mirror, exist_ok=True)
        mb = os.path.join(mirror, os.path.basename(bundle))
        try:
            shutil.copy(bundle, mb)
            same = hashlib.md5(open(bundle, "rb").read()).hexdigest() == \
                   hashlib.md5(open(mb, "rb").read()).hexdigest()
            print("mirror  :", ("OK  " + mb) if same else "FAIL MD5 mismatch -> " + mb)
            if not same:
                print("RESULT: RED (mirror copy MD5 mismatch)")
                return 1
        except OSError as e:
            print("mirror  : FAIL cannot write %s (%s)" % (mirror, e))
            print("RESULT: RED (mirror copy failed)")
            return 1
        # The mirror is only a real backup if the COPY is openable on the OTHER disk, not just
        # byte-identical. Run the SAME clone rehearsal against the F-side bundle: a drive that
        # silently corrupts, a partial write, an unfetchable clone all land here as RED.
        mred, mlines = rehearse_from_bundle(mb, head, cnt, tags, "mirror(F)", branch=branch, require_tags=require_tags)
        for ln in mlines:
            print(ln)
        if mred:
            print("RESULT: RED (mirror clone-rehearsal mismatch: %d)" % mred)
            return 1
        # prune happens ONLY here (mirror green); see prune_union for the single-trunk rule
        pdrives = [dest, mirror]
    else:
        pdrives = [dest]
    removed = prune_union(pdrives, keep)
    if removed:
        for name, drives in sorted(removed.items()):
            print("pruned  : %s (from %d drive(s))" % (name, len(drives)))
        print("pruned  : kept newest %d on the single E\u222aF trunk timeline" % keep)
    elif keep > 0:
        print("pruned  : kept newest %d, nothing to remove" % keep)
    return 0


if __name__ == "__main__":
    sys.exit(main())
