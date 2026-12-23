#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""test_dynamic_button_title_convention.py — lock the cross-batch convention for giving a hover tooltip to a
button built by a JS string template (app.js innerHTML).

Background (measured across batches A/B/C):
  * index.html buttons are DECLARATIVE DOM -> their title is set with data-i18n-attr="title:key" and i18n.js's
    applyI18n translates them.
  * app.js builds most buttons at RUNTIME (innerHTML templates). The robust idiom there is to bake the title
    through t() at render time:  title="${esc(t("key"))}"  (backtick) or title="' + esc(t("key")) + '"
    (string concat). These views re-render on every language switch, so the title re-bakes automatically.

This gate guards BOTH truths, measured (not assumed):
  S1  every pinned batch-C dynamic button still bakes a RUNTIME title (exact render fragment present) -> a
      refactor that drops/renames it goes red.
  S2  a DECLARATIVE title on a JS-built button is only allowed at a call site that has a VERIFIED applyI18n
      follow-up. The three known-good spark-rich format buttons (bold/italic/list, whose render fn calls
      window.i18n.applyI18n right after inserting the bar -> the declarative attr DOES get translated) are
      EXEMPTED with that justification; a NEW data-i18n-attr title in app.js that is NOT exempted goes red,
      forcing the author to either switch to the runtime esc(t()) idiom or register the exemption (with an
      applyI18n follow-up). This mirrors the documented-EXEMPTIONS design of test_css_scroll_x_lock.py.
  S3  DIFFERENTIAL: rewriting one pinned button's RUNTIME title into the (non-exempt) DECLARATIVE form MUST
      flip S1 (that fragment is gone) AND S2 (a declarative title now appears outside the exemption set).
      Proves both locks are load-bearing, not decorative substring matches.
  S4  positive/negative control on the classifier: a runtime title is accepted, the declarative form is
      detected as declarative -> the gate is neither a no-op nor blind.

ASCII-only output. Exit 0 = green, 1 = red.
"""
import io
import os
import re
import sys

AGENT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APPJS = os.path.join(AGENT, "serve", "web", "app.js")

# S1: pinned batch-C dynamic buttons -- the exact render fragment that bakes a runtime (or hardcoded) title.
PINNED = [
    ("data-steps-clear",  'data-steps-clear title="${esc(t("nextsteps.clear.tip"))}"'),
    ("data-arc-del",      'data-arc-del="\' + esc(path) + \'" title="\' + esc(t("side.archive.del.tip"))'),
    ("data-ledger-reset", 'data-ledger-reset="1" title="\' + esc(t("drawer.ledger.reset.tip"))'),
    ("data-kb-del",       'data-kb-del="\' + esc(name) + \'" title="\' + esc(t("side.kb.del.tip"))'),
    ("data-note-del",     'data-note-del="\' + esc(path) + \'" title="\' + esc(t("side.note.del.tip"))'),
    ("spark-del",         'spark-del" data-id="${s.id}" data-i18n="spark.item.del" title="${esc(t("spark.item.del.tip"))}'),
    ("spark-mem-del",     'spark-mem-del" data-id="${m.id}" data-i18n="spark.item.del" title="${esc(t("spark.item.del.tip"))}'),
    ("data-mact=del",     'data-mact="del" title="${esc(t("model.delete.tip"))}'),
    ("ce-thumb trash",    'ce-thumb__x" data-delpid="${pid}" aria-label="${esc(t("attach.remove"))}" title="${esc(t("attach.remove"))}'),
    ("about copy",        'data-copy="${esc(v)}" aria-label="${esc(t("ctx.copy"))}" title="${esc(t("ctx.copy"))}'),
    ("edit-x close",      'id="edit-x" aria-label="Close" title="Close"'),
    ("ws-toggle chevron", 'aria-label="${esc(g.name)}" title="${esc(g.name)}"'),
]
CODE_COPY_ANCHOR = 'data-code-copy aria-label="${esc(t("ctx.copy.code"))}" title="${esc(t("ctx.copy.code"))}"'
CODE_COPY_WANT = 2

# S2: the ONLY declarative data-i18n-attr title keys allowed in app.js, each because its render function calls
# window.i18n.applyI18n on the inserted node right after building it (verified at app.js renderSparkEditor:
# innerHTML `…data-i18n-attr="title:spark.fmt.*"…` then applyI18n(rich); applyI18n(bar)). Any new declarative
# title in app.js not listed here -> red, so a future JS-built button must use esc(t()) OR register here.
EXEMPT_DECLARATIVE = {
    "spark.fmt.bold",    # spark-rich toolbar B  -- renderSparkEditor calls applyI18n(rich/bar)
    "spark.fmt.italic",  # spark-rich toolbar I  -- same render fn, same applyI18n follow-up
    "spark.fmt.list",    # spark-rich toolbar •  -- same render fn, same applyI18n follow-up
}

# S3 decoy: rewrite a pinned button's RUNTIME title into the DECLARATIVE form; the key is NOT in
# EXEMPT_DECLARATIVE, so it must trip S2, and the runtime fragment vanishing must trip S1.
DECOY_OLD = 'data-mact="del" title="${esc(t("model.delete.tip"))}"'
DECOY_NEW = 'data-mact="del" data-i18n-attr="title:model.delete.tip"'

DECL = re.compile(r'data-i18n-attr="([^"]*)\btitle:([^"]*)"')   # capture the title:<key> cell


def read(path):
    return io.open(path, encoding="utf-8", errors="replace").read()


def declarative_keys(app):
    """Return the list of title:<key> cells found in declarative data-i18n-attr attrs of app.js."""
    keys = []
    for m in DECL.finditer(app):
        keys.append(m.group(2).split('"')[0].strip())
    return keys


def run_checks(app):
    fails = []

    # S1 -- every pinned dynamic button still bakes a runtime title (exact render fragment present).
    missing = []
    for label, frag in PINNED:
        if frag not in app:
            missing.append("lost runtime title: " + label)
    if CODE_COPY_ANCHOR not in app or app.count(CODE_COPY_ANCHOR) < CODE_COPY_WANT:
        missing.append("lost runtime title on st-code__copy (want %d, got %d)"
                       % (CODE_COPY_WANT, app.count(CODE_COPY_ANCHOR)))
    if missing:
        fails.append("S1 all pinned dynamic buttons carry a runtime esc(t()) title")
        for m in missing:
            sys.__stdout__.write("     " + m + "\n")

    # S2 -- no declarative title in app.js outside the documented, verified EXEMPT set.
    keys = declarative_keys(app)
    offenders = [k for k in keys if k not in EXEMPT_DECLARATIVE]
    if offenders:
        fails.append("S2 declarative titles outside the EXEMPT set (%d: %s)"
                     % (len(offenders), ", ".join(sorted(set(offenders)))))

    # S3 -- DIFFERENTIAL. Rewrite the decoy runtime->declarative: S1 fragment gone AND a new (non-exempt)
    # declarative appears -> both must go red.
    if app.count(DECOY_OLD) < 1:
        fails.append("S3 decoy anchor present in source (else the differential cannot run)")
    else:
        defect = app.replace(DECOY_OLD, DECOY_NEW, 1)
        s1_red = DECOY_OLD not in defect
        s2_red = bool([k for k in declarative_keys(defect) if k not in EXEMPT_DECLARATIVE])
        if not (s1_red and s2_red):
            fails.append("S3 DIFFERENTIAL: declarative rewrite must flip BOTH S1 and S2 red (got S1=%s S2=%s)"
                         % (s1_red, s2_red))

    # S4 -- classifier control: runtime form accepted (not declarative); declarative form detected.
    good = '<button data-steps-clear title="${esc(t("z"))}">'
    bad = '<button data-steps-clear data-i18n-attr="aria-label:a,title:z">'
    ok_good = RUNTIME.search(good) is not None and not declarative_keys(good)
    ok_bad = RUNTIME.search(bad) is None and declarative_keys(bad) == ["z"]
    if not (ok_good and ok_bad):
        fails.append("S4 classifier accepts runtime form and detects declarative form")

    return fails


RUNTIME = re.compile(r'title="\$\{\s*esc\(\s*t\(')


ALL_CHECKS = ["S1 all pinned dynamic buttons carry a runtime esc(t()) title",
              "S2 declarative titles outside the EXEMPT set (0: )",
              "S3 decoy anchor present in source (else the differential cannot run)",
              "S4 classifier accepts runtime form and detects declarative form"]


def main():
    app = read(APPJS)
    fails = run_checks(app)
    # PASS lines: print the canonical name for each check that did NOT fail.
    ck_names = [
        "S1 all pinned dynamic buttons carry a runtime esc(t()) title",
        "S2 declarative titles outside the EXEMPT set (verified applyI18n sites exempted)",
        "S3 DIFFERENTIAL: declarative rewrite flips BOTH S1 and S2 red",
        "S4 classifier accepts runtime form and detects declarative form",
    ]
    # map each fail back to its S-index by prefix
    failed_s = {f.split()[0] for f in fails}
    for name in ck_names:
        if name.split()[0] not in failed_s:
            sys.__stdout__.write("PASS " + name + "\n")
    for f in fails:
        sys.__stdout__.write("FAIL " + f + "\n")
    sys.__stdout__.flush()
    print("DYN-BTN-TITLE-CONV: " + ("ALL GREEN" if not fails else "RED -> " + "; ".join(fails)))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())
