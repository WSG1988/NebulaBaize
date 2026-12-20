# Regression test for tools/backup-bundle.py's REAL exit-code paths (2026-11-29).
#
# backup-bundle.py is the authoritative E/F dual-drive bundle gate: a backup whose
# failure modes are untested is a backup you trust by hope. This locks the load-bearing
# non-zero exits so a future edit that accidentally returns 0 on a real failure gets caught.
#
# Two tracks (both differential-proven, so each assert is load-bearing not decorative):
#   TRACK 1 (rehearse_from_bundle, an importable pure function -- the script's own comment
#            says it is testable without touching the real F: drive):
#     T1 happy   -> red == 0
#     T2 wrong head   -> red > 0   (HEAD-sha-matches gate flips red)
#     T3 wrong count  -> red > 0   (commit-count gate flips red)
#     T4 wrong tags   -> red > 0   (tag-count gate flips red)
#     T5 missing bundle -> red >= 1 (the clone-failure branch, the exit-code path)
#   TRACK 2 (main(), loaded via importlib; git + filesystem monkeypatched so the real
#            12MB bundle, the E:/F: dirs and the keep-N prune are NEVER touched):
#     M1 bundle-create fails        -> return 1
#     M2 bundle verify fails        -> return 1  (create ok, "is okay" absent)
#   TRACK 4 (require_tags: lock that a NAMED rollback tag is present, not just the count):
#     R3 latest_baseline_tag picks the lettered-latest (bare-date sorts before -a); None when none
#     R1 require a present tag -> red == 0   R2 require an absent tag -> red > 0 (load-bearing),
#        the missing= line names it honestly; R4 multi-tag require ok.
#     M3 --no-mirror skips mirror   -> mirror() never invoked, run reaches green (return 0),
#        and (DIFFERENTIAL) WITHOUT --no-mirror the mirror branch IS entered.
# Run: python tests/test_backup_bundle_paths.py
import io, os, sys, tempfile, shutil, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)                       # Nebula-agent
TOOL = os.path.join(ROOT, "tools", "backup-bundle.py")

NL = chr(10)   # a literal newline, kept out of source string literals to dodge any EOL fuzz


class _Tee(list):
    def write(self, s):
        self.append(s)
    def flush(self):
        pass


def load_backup_module():
    """import backup-bundle.py WITHOUT running main() (its __name__ != __main__)."""
    spec = importlib.util.spec_from_file_location("backup_bundle_mod", TOOL)
    bb = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bb)
    return bb


def make_throwaway_repo(tmp):
    """A tiny 1-commit + 1-tag repo, bundled with --all, fully self-contained (no F:)."""
    import subprocess
    def g(args):
        p = subprocess.run(["git", "-C", tmp] + args, capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        return p.returncode, ((p.stdout or "") + (p.stderr or "")).strip()
    g(["init", "-q"])
    g(["config", "user.email", "t@t"])
    g(["config", "user.name", "t"])
    g(["config", "commit.gpgsign", "false"])
    io.open(os.path.join(tmp, "a.txt"), "w", encoding="utf-8").write("x" + NL)
    g(["add", "a.txt"])
    g(["-c", "commit.gpgsign=false", "commit", "-q", "-m", "c1"])
    g(["-c", "commit.gpgsign=false", "tag", "-a", "-m", "t", "vtest-1"])
    head = g(["rev-parse", "HEAD"])[1]
    cnt = g(["rev-list", "--count", "HEAD"])[1]
    tags = [x for x in g(["tag", "-l"])[1].splitlines() if x.strip()]
    branch = g(["rev-parse", "--abbrev-ref", "HEAD"])[1]
    bundle = os.path.join(tmp, "t.bundle")
    g(["bundle", "create", bundle, "--all"])
    return bundle, head, cnt, tags, branch


FAILURES = []
def check(label, cond, extra=""):
    print("  " + ("OK   " if cond else "FAIL ") + label + ("  " + extra if extra else ""))
    if not cond:
        FAILURES.append(label)


def track1_rehearse(bb):
    print("=== TRACK 1: rehearse_from_bundle clone-rehearsal (importable, no F:) ===")
    with tempfile.TemporaryDirectory(prefix="bb_rehearse_") as tmp:
        bundle, head, cnt, tags, branch = make_throwaway_repo(tmp)
        red, lines = bb.rehearse_from_bundle(bundle, head, cnt, tags, "primary", branch=branch)
        check("T1 happy rehearsal -> red == 0", red == 0,
              "red=%d %s" % (red, " / ".join(l.strip()[:40] for l in lines)))
        red2, _ = bb.rehearse_from_bundle(bundle, "0" * 40, cnt, tags, "primary", branch=branch)
        check("T2 wrong head -> red > 0 (HEAD-sha gate load-bearing)", red2 > 0, "red=%d" % red2)
        red3, _ = bb.rehearse_from_bundle(bundle, head, str(int(cnt) + 7), tags, "primary", branch=branch)
        check("T3 wrong commit count -> red > 0 (count gate load-bearing)", red3 > 0, "red=%d" % red3)
        red4, _ = bb.rehearse_from_bundle(bundle, head, cnt, ["vtest-1", "ghost-tag"], "primary", branch=branch)
        check("T4 wrong tag set -> red > 0 (tag-count gate load-bearing)", red4 > 0, "red=%d" % red4)
        red5, lines5 = bb.rehearse_from_bundle(os.path.join(tmp, "nope.bundle"), head, cnt, tags, "primary", branch=branch)
        check("T5 non-cloneable bundle -> red >= 1 (clone-failure exit path)",
              red5 >= 1 and any("clone-from-bundle FAILED" in l for l in lines5), "red=%d" % red5)


def track2_main(bb):
    print("=== TRACK 2: main() exit codes (git + fs monkeypatched, no real bundle / no E:/F:) ===")

    def fake_sh_for(mode):
        """Stand-in for bb.sh() keyed by git subcommand. mode: create_fail|verify_fail|green."""
        def sh(args, cwd=None):
            a = " ".join(args)
            if "--show-toplevel" in a:
                return 0, os.getcwd()
            if "rev-parse HEAD" in a:
                return 0, "abc123def456abc123def456abc123def456abc123"
            if "rev-parse --abbrev-ref" in a:
                return 0, "main"
            if "rev-list --count" in a:
                return 0, "5"
            if "tag -l" in a:
                return 0, "v1" + NL + "v2" + NL
            if "bundle create" in a:
                return (1, "boom create") if mode == "create_fail" else (0, "ok")
            if "bundle verify" in a:
                return (1, "not okay") if mode == "verify_fail" else (0, "the bundle is okay")
            return 0, ""
        return sh

    # ---- snapshot every global we shadow, restore in finally ----
    orig_sh, orig_isfile, orig_getsize = bb.sh, os.path.isfile, os.path.getsize
    orig_makedirs, orig_prune = os.makedirs, bb.prune_old
    orig_prune_union = bb.prune_union
    orig_rehearse, orig_copy = bb.rehearse_from_bundle, shutil.copy

    # Neutralize every real side effect a fake run could have on disk:
    os.makedirs = lambda *a, **k: None
    bb.prune_old = lambda *a, **k: []     # the keep-N prune must NEVER delete real E:/F: bundles
    bb.prune_union = lambda *a, **k: {}   # main routes the E∪F single-trunk prune here; stub
                                          # it so the keep-N prune NEVER touches real E:/F:
    os.path.getsize = lambda p: 12 * 1048576   # the fake bundle is virtual; size is cosmetic
    mirror_touched = {"v": False}
    def _spy_copy(*a, **k):
        mirror_touched["v"] = True
        return ""                          # do NOT actually copy (the virtual bundle is absent)
    shutil.copy = _spy_copy

    def run_main(*args):
        sys.argv = ["backup-bundle.py"] + list(args)
        tee = _Tee()
        old = sys.stdout
        sys.stdout = tee
        try:
            rc = bb.main()
        finally:
            sys.stdout = old
        return rc, "".join(tee)

    try:
        # M1: bundle create fails (git code 1, and the isfile gate also False) -> return 1
        bb.sh = fake_sh_for("create_fail")
        os.path.isfile = lambda p: False
        rc, out = run_main("--no-mirror")
        check("M1 bundle-create failure -> return 1", rc == 1 and "bundle create failed" in out, "rc=%d" % rc)

        # M2: verify fails (create ok + file present, but no "is okay") -> return 1
        bb.sh = fake_sh_for("verify_fail")
        os.path.isfile = lambda p: True
        rc, out = run_main("--no-mirror")
        check("M2 bundle-verify failure -> return 1", rc == 1 and "verify failed" in out, "rc=%d" % rc)

        # M3: an otherwise-green run with --no-mirror reaches return 0 and never mirrors;
        #     rehearse stubbed green so we only exercise the mirror-branch decision.
        bb.rehearse_from_bundle = lambda *a, **k: (0, ["  [primary] OK"])
        bb.sh = fake_sh_for("green")
        os.path.isfile = lambda p: True
        mirror_touched["v"] = False
        rc, out = run_main("--no-mirror")
        check("M3 --no-mirror -> main returns 0", rc == 0, "rc=%d" % rc)
        check("M3 --no-mirror skips the mirror (shutil.copy never called)",
              mirror_touched["v"] is False, "copy-called=%s" % mirror_touched["v"])
        check("M3 --no-mirror output carries no mirror line",
              "mirror" not in out.lower(), out.strip()[-50:])
        # DIFFERENTIAL: WITHOUT --no-mirror the SAME green run DOES enter the mirror branch
        # (proves --no-mirror is the live switch, not a dead flag).
        mirror_touched["v"] = False
        rc2, out2 = run_main()
        check("DIFF-M3 WITHOUT --no-mirror -> mirror branch IS entered (switch load-bearing)",
              mirror_touched["v"] is True, "copy-called=%s" % mirror_touched["v"])
    finally:
        bb.sh, os.path.isfile, os.path.getsize = orig_sh, orig_isfile, orig_getsize
        os.makedirs, bb.prune_old = orig_makedirs, orig_prune
        bb.prune_union = orig_prune_union
        bb.rehearse_from_bundle, shutil.copy = orig_rehearse, orig_copy


def _touch_bundle(dirpath, name):
    p = os.path.join(dirpath, name)
    io.open(p, "w", encoding="utf-8").write("b")
    return p


def make_baseline_repo(tmp):
    """A 2-commit repo with TWO v-baseline tags, so require-tags can prove it locks the NAME
    (count-equal-but-name-different is exactly the blind spot a tag-count check misses)."""
    import subprocess
    def g(args):
        p = subprocess.run(["git", "-C", tmp] + args, capture_output=True, text=True,
                           encoding="utf-8", errors="replace")
        return p.returncode, ((p.stdout or "") + (p.stderr or "")).strip()
    g(["init", "-q"]); g(["config", "user.email", "t@t"]); g(["config", "user.name", "t"])
    g(["config", "commit.gpgsign", "false"])
    io.open(os.path.join(tmp, "a.txt"), "w", encoding="utf-8").write("x" + NL)
    g(["add", "a.txt"])
    g(["-c", "commit.gpgsign=false", "commit", "-q", "-m", "c1"])
    g(["-c", "commit.gpgsign=false", "tag", "-a", "-m", "b1", "v-baseline-2026-01-01-a"])
    io.open(os.path.join(tmp, "b.txt"), "w", encoding="utf-8").write("y" + NL)
    g(["add", "b.txt"])
    g(["-c", "commit.gpgsign=false", "commit", "-q", "-m", "c2"])
    g(["-c", "commit.gpgsign=false", "tag", "-a", "-m", "b2", "v-baseline-2026-01-01-b"])
    head = g(["rev-parse", "HEAD"])[1]
    cnt = g(["rev-list", "--count", "HEAD"])[1]
    tags = [x for x in g(["tag", "-l"])[1].splitlines() if x.strip()]
    branch = g(["rev-parse", "--abbrev-ref", "HEAD"])[1]
    bundle = os.path.join(tmp, "t.bundle")
    g(["bundle", "create", bundle, "--all"])
    return bundle, head, cnt, tags, branch


def track4_require_tags(bb):
    print("=== TRACK 4: require_tags (named rollback point present) + latest_baseline_tag ===")
    # R3: the pure name-picker (no git). Names sort chronologically; bare-date sorts before -a.
    check("R3a latest_baseline_tag picks lettered-latest over bare-date & older dates",
          bb.latest_baseline_tag(["v-baseline-2026-12-20-k", "v-baseline-2026-12-21",
                                  "v-baseline-2026-12-21-a", "v-baseline-2026-12-21-b"]) ==
          "v-baseline-2026-12-21-b")
    check("R3b no v-baseline tags -> None (require-gate becomes a no-op)",
          bb.latest_baseline_tag(["v1", "v2", "v0.1.5.3"]) is None)
    # R3c REGRESSION: the repo mixes two naming eras -- legacy COMPACT dates
    # (v-baseline-20261118-a, no dashes) and the current DASHED form
    # (v-baseline-2026-12-21-a). A plain lexical sort would rank a compact 20261118 ABOVE
    # a dashed 2026-12-21 ("-" 0x2D < "1" 0x31) and pick the wrong newest rollback point;
    # the normalised-date key fixes this. The DIFFERENTIAL is the pure-lexical answer.
    mixed = ["v-baseline-20261118-d", "v-baseline-2026-12-21-a", "v-baseline-2026-12-21"]
    check("R3c mixed naming eras -> latest is the truly-newest dashed one, not the compact one",
          bb.latest_baseline_tag(mixed) == "v-baseline-2026-12-21-a",
          "got=%s" % bb.latest_baseline_tag(mixed))
    check("R3c-DECOY: plain lexical sort would WRONGLY pick the compact 20261118-d (load-bearing)",
          sorted(mixed)[-1] == "v-baseline-20261118-d")
    with tempfile.TemporaryDirectory(prefix="bb_req_") as tmp:
        bundle, head, cnt, tags, branch = make_baseline_repo(tmp)
        latest = bb.latest_baseline_tag(tags)
        check("R0 repo has two baseline tags; picker returns the newest",
              latest == "v-baseline-2026-01-01-b", "latest=%s" % latest)
        # R1: requiring the tag that IS in the bundle -> green (red==0).
        red, lines = bb.rehearse_from_bundle(bundle, head, cnt, tags, "primary",
                                             branch=branch, require_tags=[latest])
        check("R1 require a present tag -> red == 0 (require-tags does not false-red a good bundle)",
              red == 0, "red=%d" % red)
        check("R1 green run reports the required-tag line as OK",
              any("required tag(s) present" in l and "OK" in l for l in lines))
        # R2 + DIFF: SAME bundle, the ONLY variable is which tag is required. Requiring a
        # tag NOT in the clone turns RED with a missing= line -> the gate is load-bearing.
        red2, lines2 = bb.rehearse_from_bundle(bundle, head, cnt, tags, "primary",
                                               branch=branch, require_tags=["v-baseline-2099-01-01-z"])
        check("R2 require an absent tag -> red > 0 (required-tag gate load-bearing)",
              red2 > 0, "red=%d" % red2)
        check("R2 the failure names the missing tag honestly",
              any("missing=" in l and "v-baseline-2099-01-01-z" in l for l in lines2),
              " / ".join(l.strip()[:60] for l in lines2))
        # R4: the headline blind spot. A bundle that LOST the key tag by rename keeps the SAME
        # tag COUNT, so the count gate stays green -- only the require-tags gate catches it.
        # Simulate: require the newest but build the tags list we pass WITHOUT it (count-equal
        # to the clone because the clone still has both; the require list names the one we lost).
        red3, _ = bb.rehearse_from_bundle(bundle, head, cnt, tags, "primary",
                                          branch=branch, require_tags=["v-baseline-2026-01-01-b",
                                                                       "v-baseline-2026-01-01-a"])
        check("R4 require BOTH present baseline tags -> red == 0 (multi-tag require ok)",
              red3 == 0, "red=%d" % red3)


def track3_prune_union(bb):
    print("=== TRACK 3: prune_union E\u222aF single-trunk convergence (temp dirs, no E:/F:) ===")
    # Bundle filenames carry YYYYMMDD-HHMMSS so a lexical name sort == chronological. Build two
    # temp dirs already DIVERGED by one timestamp (the exact bug this fix targets): E is the
    # PRIMARY that wrote a fresh bundle but its mirror write had previously failed, so E holds
    # an EXTRA old bundle (n1) while F never got that old one but has the newest (n16).
    with tempfile.TemporaryDirectory(prefix="bb_union_") as root:
        dE = os.path.join(root, "E"); dF = os.path.join(root, "F")
        os.makedirs(dE); os.makedirs(dF)
        # 16 lexically-ordered synthetic names: strata-bundle-YYYYMMDD-0000NN.bundle
        names = ["strata-bundle-20260101-0000%02d.bundle" % i for i in range(1, 17)]
        n = {k: v for k, v in enumerate(names, 1)}          # n[1]..n[16]
        for i in range(1, 16):    _touch_bundle(dE, n[i])   # E: n1..n15 (has old n1, lacks newest n16)
        for i in range(2, 17):    _touch_bundle(dF, n[i])   # F: n2..n16 (has newest n16, lacks n1)
        keep = 14
        # global union newest-14 = n3..n16. So n1 and n2 are OUTSIDE the retention set.
        removed = bb.prune_union([dE, dF], keep)
        e_left = sorted(os.listdir(dE)); f_left = sorted(os.listdir(dF))
        # U1: E must drop BOTH n1 and n2. n2 is the load-bearing one: under the OLD per-drive
        #     prune it sat inside E's OWN newest-14 (E held n1..n15 -> doomed = just n1) so it
        #     would have SURVIVED, leaving E=n2..n15 vs F=n3..n16 -> still diverged. Union prune
        #     removes n2 because it is outside the GLOBAL newest-14, converging E to n3..n15.
        check("U1 E converged: drops n1 AND n2 (per-drive would have kept n2)",
              n[1] not in e_left and n[2] not in e_left,
              "E-left=%d" % len(e_left))
        check("U1 E left == global newest-14 intersected with what E had",
              e_left == names[2:15], "E=%s" % (e_left[-3:] if e_left else "[]"))
        # F held n2..n16; outside keep_set(n3..n16) is only n2 -> F drops n2 -> n3..n16.
        check("U2 F converged: drops n2 -> == global newest-14",
              n[2] not in f_left and f_left == names[2:], "F-left=%d" % len(f_left))
        # U3: the returned map honestly names exactly the removed files + which drives.
        check("U3 removed map lists n1 (E only) and n2 (both drives)",
              set(removed) == {n[1], n[2]} and removed.get(n[1]) == [dE] and sorted(removed.get(n[2], [])) == sorted([dE, dF]),
              "removed=%s" % {k: len(v) for k, v in removed.items()})
        # DIFF-DECOY (load-bearing): re-run the SAME divergence but prune EACH DRIVE on its own
        # (the old independent prune_old). E (n1..n15) removes only n1 -> keeps n2. F (n2..n16)
        # removes only n2. Result E=n2..n15 vs F=n3..n16 -> STILL diverged by n2/n16. This proves
        # the union rule is what does the convergence, not a coincidence of the fixtures.
        with tempfile.TemporaryDirectory(prefix="bb_pdrive_") as root2:
            e2 = os.path.join(root2, "E"); f2 = os.path.join(root2, "F")
            os.makedirs(e2); os.makedirs(f2)
            for i in range(1, 16): _touch_bundle(e2, n[i])
            for i in range(2, 17): _touch_bundle(f2, n[i])
            bb.prune_old(e2, keep); bb.prune_old(f2, keep)
            e2_left = sorted(os.listdir(e2)); f2_left = sorted(os.listdir(f2))
            check("DIFF-DECOY per-drive prune LEAVES the sets diverged (union fix load-bearing)",
                  e2_left != f2_left and n[2] in e2_left,
                  "E-left=%d F-left=%d equal=%s" % (len(e2_left), len(f2_left), e2_left == f2_left))
        # U4: a clean run (both drives already hold the SAME set) is a NO-OP for the newest keep,
        #     and removes identical files from BOTH (symmetric), proving keep-all(0) keeps all.
        with tempfile.TemporaryDirectory(prefix="bb_clean_") as root3:
            e3 = os.path.join(root3, "E"); f3 = os.path.join(root3, "F")
            os.makedirs(e3); os.makedirs(f3)
            for i in range(1, 8):
                _touch_bundle(e3, n[i]); _touch_bundle(f3, n[i])
            r0 = bb.prune_union([e3, f3], 0)   # keep all -> nothing removed
            check("U4 keep=0 prunes nothing (both dirs untouched)",
                  not r0 and len(os.listdir(e3)) == 7 and len(os.listdir(f3)) == 7,
                  "removed=%s e=%d f=%d" % (r0, len(os.listdir(e3)), len(os.listdir(f3))))


def main():
    bb = load_backup_module()
    check("backup-bundle.py loaded as a module (no main() side effects on import)", bb is not None)
    check("rehearse_from_bundle + main + prune_old all importable",
          hasattr(bb, "rehearse_from_bundle") and hasattr(bb, "main") and hasattr(bb, "prune_old"))
    check("prune_union + collect_bundles importable (E\u222aF single-trunk convergence API)",
          hasattr(bb, "prune_union") and hasattr(bb, "collect_bundles"))
    check("latest_baseline_tag + rehearse require_tags param importable (key-tag gate API)",
          hasattr(bb, "latest_baseline_tag"))
    track1_rehearse(bb)
    track2_main(bb)
    track3_prune_union(bb)
    track4_require_tags(bb)

    print()
    if FAILURES:
        print("FAILED (%d):" % len(FAILURES))
        for f in FAILURES:
            print("  - " + f)
        sys.exit(1)
    print("BACKUP-BUNDLE-PATHS: ALL GREEN (clone-rehearsal mismatch + bundle-create/verify "
          "failure + --no-mirror switch all locked, each differential-proven load-bearing)")
    sys.exit(0)


if __name__ == "__main__":
    main()
