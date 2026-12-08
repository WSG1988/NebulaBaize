# -*- coding: utf-8 -*-
# test_seam_writeset_drift.py -- static anti-drift gate for AppState seam keys.
#
# Why: the AppState seam stores each registered key as a *reference/value snapshot*
# (number/string keys hold a value; object/array keys hold a reference). A lexical
# *wholesale reassignment* (`X = ...`, a new binding) does NOT update the seam unless
# the site also calls AppState.set("X", ...). If a future rename/rollback drops that
# co-located set-sync, the seam silently diverges (lexical reads a new value, seam
# keeps the stale one). This gate locks: every wholesale write of a registered seam
# key must be followed by a matching AppState.set within the same statement's tail.
#
# Array-type *in-place* mutations (X.push/splice/pop/shift/unshift/sort/reverse,
# X.length = N, X[i] = v) keep the same reference, so the seam sees them automatically
# -- they are NOT required to set-sync (that would be redundant dual-write). They are
# scanned for reporting only, never flagged.
#
# Pure stdlib. run_checks(lines) is unit-testable on already-loaded source; main()
# only assembles IO. Registered in tools/run_tests.py SUITES (quick tier).
import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "serve", "web", "app.js")

# Seam keys the takeover batch took over (the doc's registry + the 7 named here).
SEAM_KEYS = [
    "activeId", "sessions", "maxCtx", "lastPromptTokens",
    "lastCacheTokens", "messages", "settings",
]


def _strip_literals(line):
    s = re.sub(r'"(?:[^"\\]|\\.)*"', "S", line)
    s = re.sub(r"'(?:[^'\\]|\\.)*'", "S", s)
    s = re.sub(r"`(?:[^`\\]|\\.)*`", "S", s)
    return s


def _is_decl(line):
    code = line.split("//")[0]
    return bool(re.match(r"\s*(?:let|var|const)\s", code))


def _statement_end(lines, start):
    depth = 0
    for i in range(start, min(start + 200, len(lines))):
        code = re.sub(r"//.*$", "", lines[i])
        code = _strip_literals(code)
        for ch in code:
            if ch in "{[(":
                depth += 1
            elif ch in "}])":
                depth -= 1
        if depth <= 0 and ";" in code:
            return i
    return min(start, len(lines) - 1)


def _has_set_near(lines, i, end, key):
    window = "\n".join(lines[end:end + 6]) + "\n" + lines[i]
    a = 'AppState.set("' + key + '"'
    b = "AppState.set('" + key + "'"
    return (a in window) or (b in window)


def run_checks(lines):
    """Return (ok, report_lines). Pure -- receives already-loaded source lines."""
    src_text = "\n".join(lines)
    rep = []
    ok = True

    # S0: every seam key must still have a register/registerHelper call. Guards
    # against a register being silently deleted, which would make S1 vacuous.
    for key in SEAM_KEYS:
        reg = ('register("' + key) in src_text or ('Helper("' + key) in src_text
        if not reg:
            ok = False
            rep.append("S0 FAIL: %s has no register/registerHelper" % key)
    if ok:
        rep.append("S0: all %d seam keys register-present" % len(SEAM_KEYS))

    # S1: every wholesale lexical write must be followed by AppState.set for that key.
    total_writes = 0
    bad = []
    for key in SEAM_KEYS:
        for i, line in enumerate(lines):
            code = line.split("//")[0]
            cc = _strip_literals(code)
            if _is_decl(line):
                continue
            if re.match(r"\s*//.*\b(?:let|var|const)\s+" + re.escape(key) + r"\b", line):
                continue
            m = re.search(r"(?<![\w.$])" + re.escape(key) + r"\s*=(?!=)", cc)
            if not m:
                continue
            if re.search(r"[<>!]=", cc[max(0, m.start() - 1):m.start() + 2]):
                continue
            if re.search(re.escape(key) + r"\.length\s*=", cc):
                continue
            total_writes += 1
            end = _statement_end(lines, i)
            if not _has_set_near(lines, i, end, key):
                bad.append((key, i + 1, code.strip()[:90]))
    if bad:
        ok = False
        for key, ln, snippet in bad:
            rep.append("S1 FAIL: %s wholesale write at L%d no AppState.set: %s" % (key, ln, snippet))
    elif total_writes:
        rep.append("S1: %d wholesale seam writes all set-sync" % total_writes)
    else:
        ok = False
        rep.append("S1 FAIL: found 0 wholesale writes -- scanner broke, gate vacuous")

    # S2 (informational): report array in-place mutations (must NOT be forced to set).
    muts = 0
    for key in ["sessions", "messages"]:
        for line in lines:
            code = line.split("//")[0]
            cc = _strip_literals(code)
            if (re.search(re.escape(key) + r"\.(?:push|splice|pop|shift|unshift|sort|reverse)\(", cc)
                    or re.search(re.escape(key) + r"\.length\s*=\s*\d", cc)
                    or re.search(re.escape(key) + r"\[\s*[\w'.]+\s*\]\s*=(?!=)", cc)):
                muts += 1
    rep.append("S2: %d in-place array mutations (reference-shared, set not required)" % muts)

    return ok, rep


def _decoy_flip(lines):
    """Return True if renaming ONE messages set-sync key flips the gate red.

    The set-sync sits on the SAME line as the wholesale write (co-located), so we
    must NOT drop the whole line (that would delete the write too, making it vacuous).
    Instead rename the set's key on a line that carries BOTH the messages write and
    its set-sync; the write stays but no longer matches its set -> S1 must go red.
    """
    needle = 'AppState.set("messages", messages)'
    idx = -1
    for i, l in enumerate(lines):
        if needle in l and re.search(r"(?<![\w.$])messages\s*=(?!=)", _strip_literals(l.split("//")[0])):
            idx = i
            break
    if idx < 0:
        return False
    copy = list(lines)
    copy[idx] = lines[idx].replace(needle, 'AppState.set("messagesX", messages)')
    d_ok, _ = run_checks(copy)
    return (not d_ok)


def main():
    with io.open(APP, "rb") as f:
        raw = f.read().decode("utf-8")
    lines = raw.replace("\r\n", "\n").split("\n")
    ok, rep = run_checks(lines)

    if not _decoy_flip(lines):
        print('DECOY FAIL: renaming a messages set-sync key did NOT flip the gate '
              '(decorative or anchor AppState.set("messages", messages) missing)')
        return 1

    print("\n".join(rep))
    print("DECOY: renaming a messages set-sync key flips gate red (load-bearing)")
    print("VERDICT:", "ALL GREEN" if ok else "RED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
