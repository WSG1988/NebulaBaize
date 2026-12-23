#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""test_sidevis_switch_title.py — lock that every sidebar-visibility (data-sidevis) switch carries a hover
title + an aria-label, and that it uses the DECLARATIVE data-i18n-attr idiom (these are STATIC DOM in
index.html, so applyI18n translates the declarative attr -- correct per batch A/B; this is NOT the app.js
esc(t()) idiom).

Background: the 10 data-sidevis toggles in the 显示设置 modal were the ONLY role=switch controls whose rows
carry NO per-row explanatory hint (their only sibling text is the tab-name label). Per the owner's 按需精修
decision (补 title only where there is no inline hint, to avoid redundancy), these got a shared hover title.
The other ~32 drawer switches already show drawer.<id>.hint grey text, so a title would be redundant -> they
are intentionally left without one. This gate pins that decision so a future edit cannot silently strip these
titles or wrongly re-add them to a switch that has a hint.

Checks (run on serve/web/index.html):
  V1 every one of the 10 data-sidevis toggles carries data-i18n-attr "title:sidebar.vis.toggle.tip";
  V2 each also carries a self-naming aria-label (the tab label key: tab.<id>, or debug.title for debug);
  V3 the shared title key sidebar.vis.toggle.tip is defined in i18n.js (both zh + en -> parity handled by
     test_i18n, here we only confirm presence);
  V4 DIFFERENTIAL: removing ONE toggle's title cell MUST flip V1 red (proves V1 is load-bearing);
  V5 NEGATIVE: the drawer switches that DO carry an inline hint (sample s-autocompact / s-automemory) must
     NOT have gained a title (they stay hint-only) -- pins the "only 旁无说明 才补" scope decision.
ASCII-only output. Exit 0 green / 1 red.
"""
import io
import os
import re
import sys

AGENT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(AGENT, "serve", "web", "index.html")
I18N = os.path.join(AGENT, "serve", "web", "i18n.js")

SIDEVIS_TABS = ["chat", "images", "spark", "debug", "tools", "memory", "schedule", "monitor", "about", "donate"]
# debug's label key is debug.title, NOT tab.debug (a real trap caught by test_i18n).
LABEL_KEY = {t: ("debug.title" if t == "debug" else "tab." + t) for t in SIDEVIS_TABS}
TITLE_KEY = "sidebar.vis.toggle.tip"
# drawer switches that already have an inline hint -> must NOT carry a title (scope pin)
HINT_ONLY_SWITCHES = ["s-autocompact", "s-automemory", "s-archiveon"]


def read(path):
    return io.open(path, encoding="utf-8", errors="replace").read()


def switch_tag(html, token):
    """Return the full <button ... token ... ...> tag string for the first match, or None."""
    i = html.find(token)
    if i == -1:
        return None
    start = html.rfind("<button", 0, i)
    end = html.find(">", i)
    if start == -1 or end == -1:
        return None
    return html[start:end + 1]


def run_checks(html, i18n):
    fails = []
    reasons = []

    # V1 + V2: each data-sidevis toggle carries title:TITLE_KEY and aria-label:<label key>.
    miss_title = []
    miss_label = []
    for t in SIDEVIS_TABS:
        tok = 'data-sidevis="%s"' % t
        tag = switch_tag(html, tok)
        if tag is None:
            miss_title.append("no switch tag for " + tok)
            miss_label.append("no switch tag for " + tok)
            continue
        if ('title:' + TITLE_KEY) not in tag:
            miss_title.append(tok)
        if ('aria-label:' + LABEL_KEY[t]) not in tag:
            miss_label.append("%s (want aria-label:%s)" % (tok, LABEL_KEY[t]))
    if miss_title:
        reasons.append("V1 missing hover title on: " + ", ".join(miss_title))
    if miss_label:
        reasons.append("V2 missing/incorrect aria-label on: " + ", ".join(miss_label))

    # V3: the shared title key exists in i18n.js.
    if ('"%s"' % TITLE_KEY) not in i18n:
        reasons.append("V3 i18n.js missing key " + TITLE_KEY)

    # V4 DIFFERENTIAL: drop one toggle's title cell -> V1's title scan must find a miss.
    probe = 'data-sidevis="chat" role="switch" data-i18n-attr="aria-label:tab.chat,title:' + TITLE_KEY + '"'
    if probe in html:
        stripped = html.replace('title:' + TITLE_KEY + '"', '"', 1)
        chat_tag = switch_tag(stripped, 'data-sidevis="chat"')
        v1_red = chat_tag is not None and ('title:' + TITLE_KEY) not in chat_tag
        if not v1_red:
            reasons.append("V4 DIFFERENTIAL: stripping a title must flip the per-toggle title check red")
    else:
        reasons.append("V4 anchor present (chat toggle carries title) else differential cannot run")

    # V5 NEGATIVE: hint-only drawer switches must NOT have a title (scope pin).
    wrong = []
    for sid in HINT_ONLY_SWITCHES:
        tag = switch_tag(html, 'id="%s"' % sid)
        if tag and re.search(r'(data-i18n-attr="[^"]*\btitle:|\btitle="[^"])', tag):
            wrong.append(sid)
    if wrong:
        reasons.append("V5 hint-only switches gained a title (should stay hint-only): " + ", ".join(wrong))

    if reasons:
        for r in reasons:
            fails.append(r)
    return fails


def main():
    html = read(INDEX)
    i18n = read(I18N)
    fails = run_checks(html, i18n)
    checks = ["V1 all 10 data-sidevis toggles carry a hover title",
              "V2 each data-sidevis toggle carries a self-naming aria-label",
              "V3 shared title key defined in i18n.js",
              "V4 DIFFERENTIAL: stripping a title flips V1 red",
              "V5 hint-only drawer switches carry NO title (scope pin)"]
    if not fails:
        for c in checks:
            sys.__stdout__.write("PASS " + c + "\n")
        print("SIDEVIS-SWITCH-TITLE: ALL GREEN")
        return 0
    # map failures back: print PASS for the S/V buckets with no matching reason prefix
    prefix_failed = {f.split()[0] for f in fails}
    for c in checks:
        if c.split()[0] not in prefix_failed:
            sys.__stdout__.write("PASS " + c + "\n")
    for f in fails:
        sys.__stdout__.write("FAIL " + f + "\n")
    sys.__stdout__.flush()
    print("SIDEVIS-SWITCH-TITLE: RED -> " + "; ".join(fails))
    return 1


if __name__ == "__main__":
    sys.exit(main())
