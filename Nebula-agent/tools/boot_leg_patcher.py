# -*- coding: utf-8 -*-
# SPDX-License-Identifier: AGPL-3.0-only
# NB-APPLAYER-2026-7A
"""boot_leg_patcher: B-tier (AppState seam) infra for the view-cluster split experiment.

Background (docs/appstate-takeover-plan.md §5.4 + docs/app-module-split-plan.md C-tier):
when a byte-identical "view leaf" module (e.g. view_sessions.js) is extracted from app.js,
every jsdom/node harness whose boot chain eval's app.js must ALSO load the new module, or the
moved renderers are `is not defined`. The split experiment showed the boot chains across the
186+ test files are heterogeneous (different realms, several per file, some are source-code
locks that only grep app.js text, not eval it). A naive "add the leg if the file already
mentions module X" patcher mis-dedups ACROSS chains; a per-statement-boundary dedup is required
so each eval chain is judged on its OWN concatenated expression only.

This module is the promoted, unit-testable core of that patcher (originally the throwaway
_q_batch2.py). It is pure stdlib: feed it a test-file's text (LF-normalized) and it returns
the patched text plus a per-chain report. No file IO, no eval, no deps -> trivially testable
in tests/test_boot_leg_patcher.py.

Load-order modules (app_utils/i18n are assumed already-present in every real chain):
    app_calc -> app_data -> app_core -> view_sessions
Only modules MISSING FROM THE SAME CONCAT EXPRESSION are prepended, and source-code locks
(readFileSync(app.js) immediately followed by ".") are skipped (they grep, not boot).
"""
import re

DEFAULT_MODULES = ["app_calc", "app_data", "app_core", "view_sessions"]

# matches the canonical boot read of app.js used across the harness suite
APPREAD = re.compile(r'fs\.readFileSync\(\s*path\.join\(\s*WEB,\s*"app\.js"\s*\)\s*,\s*"utf8"\s*\)')


def stmt_bounds(s, pos):
    """Return (start, end) span of the concat statement containing pos.

    A concat/readFileSync expression never spans a hard boundary char: ';' '{' or a '}' that
    ends a block. We back-scan to the nearest such char (exclusive) for start, and forward-scan
    to the next ';' for end. This isolates ONE eval chain even when a file holds several
    (e.g. a `boot()` and a `bootLean()` both building their own appCode from app.js).
    """
    start = 0
    for j in range(pos, -1, -1):
        c = s[j]
        if c in ";{":
            start = j + 1
            break
        if c == "}" and j + 1 < len(s) and s[j + 1] == "\n":
            start = j + 1
            break
    end = len(s)
    for j in range(pos, len(s)):
        if s[j] == ";":
            end = j
            break
    return start, end


def _leg(mod):
    """JS expression that loads `mod` and concatenates it ahead of the next readFileSync."""
    return 'fs.readFileSync(path.join(WEB, "%s.js"), "utf8") + "\\n" + ' % mod


def patch_eval_chains(text, modules=None):
    """Patch app.js boot-chain eval reads in `text`.

    Args:
        text: full test-file source, LF-normalized.
        modules: load-order list of split modules to (re)load; defaults to DEFAULT_MODULES.
    Returns:
        (new_text, report) where report is a list of dicts:
            {"pos": int, "kind": "boot"|"lock", "added": [missing modules], "stmt_start": int,
             "stmt_end": int}
        Only "boot" chains with non-empty "added" actually mutate text. Source-code locks
        (readFileSync(app.js) immediately followed by ".") are reported with kind="lock",
        added=[] and never changed.
    Processing is done right-to-left so earlier insertions never shift later match positions.
    """
    modules = list(modules or DEFAULT_MODULES)
    out = text
    report = []
    matches = [m for m in APPREAD.finditer(text)]
    # right-to-left: operate on the ORIGINAL text's offsets, inserting toward the front,
    # so a later (righter) edit never invalidates an earlier (left) match offset.
    for m in sorted(matches, key=lambda x: x.start(), reverse=True):
        pos = m.start()
        nxt = text[m.end():m.end() + 1]
        st, en = stmt_bounds(text, pos)
        stmt = text[st:en]
        if nxt == ".":
            report.append({"pos": pos, "kind": "lock", "added": [], "stmt_start": st, "stmt_end": en})
            continue
        missing = [mod for mod in modules if ('"%s.js"' % mod) not in stmt]
        if missing:
            out = out[:pos] + "".join(_leg(x) for x in missing) + out[pos:]
        report.append({"pos": pos, "kind": "boot", "added": missing, "stmt_start": st, "stmt_end": en})
    report.reverse()
    return out, report


if __name__ == "__main__":  # tiny manual demo; not used by tests
    demo = (
        'const a = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\\n" + '
        'fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
        'const src = fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
        'if (src.includes("x")) {}\n'
        'const lean = fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
    )
    new, rep = patch_eval_chains(demo)
    for r in rep:
        print(r["kind"], r["added"])
    print("has view_sessions:", '"view_sessions.js"' in new)
