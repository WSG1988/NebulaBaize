#!/usr/bin/env python
# -*- coding: utf-8 -*-
# Gate: the LEDGER SPEED-VIEW's "current latest rollback point" tag must be named with the
# REAL system-day date of the commit it derefs to (not the ledger business-accounting day).
#
# WHY scoped to the speed-view "latest" pointer (not every tag): a repo-wide audit finds 29
# historical baseline tags whose name-date != commit-ci-date -- those are legitimate dual-day
# legacy explicitly blessed in RULES.md, so a blanket "name==ci over all tags" would turn the
# whole suite red. The load-bearing contract the master ratified (twice, 2026-12-04 then again
# 2026-12-09 after the 12-10 false-date incident) is precisely: THE NEWEST rollback point must
# use the real system day. So this gate locks exactly that one tag, in BOTH ledgers.
#
# run_checks(zh, en, resolve, ci_of) is pure/dependency-free (resolve: tag->sha; ci_of: sha->date)
# so it can be differentiatioed; main() does the git/IO assembly. ASCII output only.
import io, os, re, subprocess, sys

AG = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # Nebula-agent/
ZH_LEX = os.path.join(AG, "docs", "baseline-tag-archive.md")
EN_LEX = os.path.join(AG, "docs", "baseline-tag-archive.en.md")

_NAME_RE = re.compile(r"(v-baseline-(\d{4})-(\d{2})-(\d{2})-[a-z])")
ZH_MARK = "> \u5f53\u524d\u6700\u65b0\u56de\u6eda\u70b9 = "          # "> 当前最新回滚点 = "
EN_MARK = "> Current latest rollback point = "


def latest_from(text, marker):
    for line in text.split("\n"):
        s = line.strip()
        if s.startswith(marker):
            m = _NAME_RE.search(s)
            if m:
                return m.group(1), "%s-%s-%s" % (m.group(2), m.group(3), m.group(4))
    return None, None


def run_checks(zh_text, en_text, resolve, ci_of):
    """Pure. resolve(tag)->sha (None if unknown); ci_of(sha)->'YYYY-MM-DD'.
       Returns list of issue strings (empty == green)."""
    issues = []
    tags = []
    for label, text, marker in (("zh", zh_text, ZH_MARK), ("en", en_text, EN_MARK)):
        tag, name_date = latest_from(text, marker)
        if not tag:
            issues.append("%s: could not parse latest rollback point from speed-view" % label)
            continue
        tags.append(tag)
        sha = resolve(tag)
        if not sha:
            issues.append("%s: tag %s deref sha unknown" % (label, tag))
            continue
        real = ci_of(sha)
        if name_date != real:
            issues.append("%s: latest rollback tag %s named %s but deref commit real system-day "
                          "ci date is %s -> FALSE-DATE tag (must use system real day)"
                          % (label, tag, name_date, real))
    if len(tags) == 2 and tags[0] != tags[1]:
        issues.append("zh/en latest rollback point tags differ: %s vs %s" % (tags[0], tags[1]))
    return issues


def main():
    zh = io.open(ZH_LEX, "rb").read().decode("utf-8", "replace").replace("\r\n", "\n")
    en = io.open(EN_LEX, "rb").read().decode("utf-8", "replace").replace("\r\n", "\n")

    def resolve(tag):
        r = subprocess.run(["git", "rev-list", "-n1", tag], cwd=AG, capture_output=True)
        return r.stdout.decode("utf-8", "replace").strip() or None

    # %cI (not %ci): strict ISO-8601 rendered in the COMMIT'S OWN offset, so the extracted day is
    # identical on the dev box (+0800) and on GitHub's UTC runner. %ci would re-render in the
    # runner TZ and flip a +0800-midnight tag back a day -> CI FALSE-DATE false-red.
    def ci_of(sha):
        r = subprocess.run(["git", "show", "-s", "--format=%cI", sha], cwd=AG, capture_output=True)
        return r.stdout.decode("utf-8", "replace").strip()[:10]

    issues = run_checks(zh, en, resolve, ci_of)

    # ---- S2 DECOY (load-bearing): force ci_of to return a WRONG day for the SAME real tag.
    # With the genuine ci_of the run is green; with a doctored ci (the tag-name day shifted by
    # one) the SAME tag/date pair must be flagged FALSE-DATE -> proves the date==ci comparison
    # (not merely "tag parses") is what makes the gate pass. ----
    tag, name_date = latest_from(zh, ZH_MARK)
    shifted = "9999-01-01"  # any value guaranteed != a real 2026 ci date
    decoy_issues = run_checks(zh, en, resolve, lambda sha: shifted)
    decoy_caught = any("FALSE-DATE" in s for s in decoy_issues) and (tag is not None)

    print("latest-zh:", latest_from(zh, ZH_MARK)[0])
    print("latest-en:", latest_from(en, EN_MARK)[0])
    print("decoy-caught:", decoy_caught)
    if not decoy_caught:
        issues.append("DECOY not caught: same tag with a doctored ci was NOT flagged "
                      "FALSE-DATE -> the date==ci check is decorative")
    for s in issues:
        print("ISSUE:", s)
    if issues:
        print("TAG-NAMED-DATE: FAIL (%d)" % len(issues))
        return 1
    print("TAG-NAMED-DATE: ALL GREEN (latest rollback tag name-date == deref commit system-day ci)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
