#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""test_sidevis_switch_title.py — lock the "按需精修 hover title" decisions for the controls whose rows carry
NO inline explanatory text, all in the DECLARATIVE data-i18n-attr idiom (these are STATIC DOM in index.html,
so applyI18n translates the attr -- correct per batch A/B; NOT the app.js esc(t()) idiom).

Scope (per the owner): give a hover title ONLY to controls that have no inline hint (to avoid redundancy with
existing grey hint text). Two such controls exist:
  (a) the 10 data-sidevis sidebar-visibility toggles in the 显示设置 modal -- the only role=switch rows whose
      sibling text is just the tab NAME (no per-row hint). Shared title key sidebar.vis.toggle.tip.
  (b) the MCP fold-summary #mcp-sum -- a static span whose textContent renderMcp() fills with a tool/ready/
      total COUNT that never says what the fold does. Its own title key mon.mcp.summary.tip.

Checks (run on serve/web/index.html + serve/web/i18n.js):
  V1 every one of the 10 data-sidevis toggles carries data-i18n-attr "title:sidebar.vis.toggle.tip";
  V2 each also carries a self-naming aria-label (tab.<id>, or debug.title for debug -- a real trap);
  V3 the shared title key sidebar.vis.toggle.tip is defined in i18n.js;
  V4 DIFFERENTIAL: dropping ONE toggle's title cell flips the per-toggle title scan red;
  V5 NEGATIVE: drawer switches that DO carry an inline hint (s-autocompact etc.) must NOT have a title --
     pins the "only 旁无说明 才补" scope;
  V6 #mcp-sum carries a declarative title (mon.mcp.summary.tip) AND that key is defined in i18n.js;
  V7 SHORTEN contract: the shared sidebar title value was deliberately shortened to a short phrase; the new
     short zh + en values are present and the OLD full-sentence values are GONE (so it cannot silently regress
     to the verbose wording); DIFFERENTIAL: removing the short zh value flips V7 red.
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
LABEL_KEY = {t: ("debug.title" if t == "debug" else "tab." + t) for t in SIDEVIS_TABS}
TITLE_KEY = "sidebar.vis.toggle.tip"
MCP_SUM_KEY = "mon.mcp.summary.tip"
# drawer switches that already carry an inline hint -> must NOT have a title (scope pin)
HINT_ONLY_SWITCHES = ["s-autocompact", "s-automemory", "s-archiveon"]
# V7 shortener: the deliberate SHORT values + the OLD verbose values that must now be absent.
SHORT_ZH = "显示/隐藏本标签页边栏"
SHORT_EN = "Show/hide the sidebar on this tab"
OLD_ZH = "在此标签页显示或隐藏左侧边栏"        # verbose substring that must be gone
OLD_EN = "Show or hide the left sidebar"  # verbose substring that must be gone


def read(path):
    return io.open(path, encoding="utf-8", errors="replace").read()


def switch_tag(html, token):
    i = html.find(token)
    if i == -1:
        return None
    start = html.rfind("<button", 0, i)
    end = html.find(">", i)
    if start == -1 or end == -1:
        return None
    return html[start:end + 1]


def _title_scan(html, miss_title, miss_label):
    """Shared body of V1/V2 so the DIFFERENTIAL can reuse it. Appends reasons."""
    for t in SIDEVIS_TABS:
        tok = 'data-sidevis="%s"' % t
        tag = switch_tag(html, tok)
        if tag is None:
            miss_title.append("no switch tag for " + tok)
            miss_label.append("no switch tag for " + tok)
            continue
        if ("title:" + TITLE_KEY) not in tag:
            miss_title.append(tok)
        if ("aria-label:" + LABEL_KEY[t]) not in tag:
            miss_label.append("%s (want aria-label:%s)" % (tok, LABEL_KEY[t]))


def run_checks(html, i18n):
    fails = []
    reasons = []

    # V1 + V2
    miss_title, miss_label = [], []
    _title_scan(html, miss_title, miss_label)
    if miss_title:
        reasons.append("V1 missing hover title on: " + ", ".join(miss_title))
    if miss_label:
        reasons.append("V2 missing/incorrect aria-label on: " + ", ".join(miss_label))

    # V3 shared key defined
    if ('"%s"' % TITLE_KEY) not in i18n:
        reasons.append("V3 i18n.js missing key " + TITLE_KEY)

    # V4 DIFFERENTIAL: strip one title cell -> the per-toggle scan must find a miss for chat.
    probe = 'data-sidevis="chat" role="switch" data-i18n-attr="aria-label:tab.chat,title:' + TITLE_KEY + '"'
    if probe in html:
        stripped = html.replace("title:" + TITLE_KEY + '"', '"', 1)
        miss2, _ = [], []
        _title_scan(stripped, miss2, [])
        v1_red = any("chat" in m for m in miss2)
        if not v1_red:
            reasons.append("V4 DIFFERENTIAL: stripping a title must flip the per-toggle title check red")
    else:
        reasons.append("V4 anchor present (chat toggle carries title) else differential cannot run")

    # V5 NEGATIVE: hint-only drawer switches must NOT carry a title.
    wrong = []
    for sid in HINT_ONLY_SWITCHES:
        tag = switch_tag(html, 'id="%s"' % sid)
        if tag and re.search(r'(data-i18n-attr="[^"]*\btitle:|\btitle="[^"])', tag):
            wrong.append(sid)
    if wrong:
        reasons.append("V5 hint-only switches gained a title (should stay hint-only): " + ", ".join(wrong))

    # V6 MCP fold-summary carries a declarative title + key defined.
    mcp = switch_tag(html, 'id="mcp-sum"') or _span_tag(html, 'id="mcp-sum"')
    if mcp is None:
        reasons.append("V6 #mcp-sum span not found")
    else:
        if ("title:" + MCP_SUM_KEY) not in mcp:
            reasons.append("V6 #mcp-sum missing declarative title:" + MCP_SUM_KEY)
    if ('"%s"' % MCP_SUM_KEY) not in i18n:
        reasons.append("V6 i18n.js missing key " + MCP_SUM_KEY)

    # V7 SHORTEN contract.
    title_val_zh_ok = ('"%s": "%s"' % (TITLE_KEY, SHORT_ZH)) in i18n
    title_val_en_ok = ('"%s": "%s"' % (TITLE_KEY, SHORT_EN)) in i18n
    gone_zh = OLD_ZH not in i18n
    gone_en = OLD_EN not in i18n
    if not (title_val_zh_ok and title_val_en_ok and gone_zh and gone_en):
        reasons.append("V7 title value not in shortened form (zh=%s en=%s old-zh-gone=%s old-en-gone=%s)"
                       % (title_val_zh_ok, title_val_en_ok, gone_zh, gone_en))
    # DIFFERENTIAL: removing the short zh value must flip V7 red.
    probe_zh = '"%s": "%s"' % (TITLE_KEY, SHORT_ZH)
    if probe_zh in i18n:
        regressed = i18n.replace(SHORT_ZH, OLD_ZH, 1)   # simulate a regression to the verbose wording
        v7_red = ('"%s": "%s"' % (TITLE_KEY, SHORT_ZH)) not in regressed or OLD_ZH in regressed
        if not v7_red:
            reasons.append("V7 DIFFERENTIAL: reverting the short value to verbose must flip V7 red")
    else:
        reasons.append("V7 short zh value present else differential cannot run")

    if reasons:
        fails.extend(reasons)
    return fails


def _span_tag(html, token):
    i = html.find(token)
    if i == -1:
        return None
    start = html.rfind("<span", 0, i)
    end = html.find(">", i)
    if start == -1 or end == -1:
        return None
    return html[start:end + 1]


CHECK_NAMES = [
    "V1 all 10 data-sidevis toggles carry a hover title",
    "V2 each data-sidevis toggle carries a self-naming aria-label",
    "V3 shared title key defined in i18n.js",
    "V4 DIFFERENTIAL: stripping a title flips the title check red",
    "V5 hint-only drawer switches carry NO title (scope pin)",
    "V6 MCP fold-summary carries a declarative title + key defined",
    "V7 shared title value is in the shortened form (no verbose regression)",
]


def main():
    html = read(INDEX)
    i18n = read(I18N)
    fails = run_checks(html, i18n)
    prefix_failed = {f.split()[0] for f in fails}
    for c in CHECK_NAMES:
        if c.split()[0] not in prefix_failed:
            sys.__stdout__.write("PASS " + c + "\n")
    for f in fails:
        sys.__stdout__.write("FAIL " + f + "\n")
    sys.__stdout__.flush()
    print("SIDEVIS-SWITCH-TITLE: " + ("ALL GREEN" if not fails else "RED -> " + "; ".join(fails)))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())
