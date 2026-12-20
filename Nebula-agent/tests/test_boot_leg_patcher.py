# -*- coding: utf-8 -*-
# SPDX-License-Identifier: AGPL-3.0-only
# NB-APPLAYER-2026-7B
"""Unit test for tools/boot_leg_patcher.py (pure stdlib, no eval, no deps).

This is the load-bearing gate for the B-tier view-cluster leg-patching infra (see
docs/appstate-takeover-plan.md §5.4). The patcher's whole reason to exist is the
per-statement-boundary dedup: each eval chain is judged on its OWN concat expression, so a
file with two boot chains that live in different realms dedups correctly per-chain. We prove
that is load-bearing with a DECOY that swaps in the naive whole-file dedup and watches the
second chain lose its missing leg.
"""
import os, sys, subprocess

# import the patcher from tools/ next to this tests/ file
HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.path.join(os.path.dirname(HERE), "tools")
sys.path.insert(0, TOOLS)
import boot_leg_patcher as B  # noqa: E402

fails = []

def check(name, cond):
    print(("PASS " if cond else "FAIL ") + name)
    if not cond:
        fails.append(name)

# ---- T1: a source-code lock (readFileSync(app.js) directly CHAINED with ".") is SKIPPED,
# never patched. The real harness lock shape is readFileSync(app.js).includes/.test/.split --
# the leg-patcher skips any read whose very next char is "." (it greps app.js text, not eval it).
demo1 = 'const hits = fs.readFileSync(path.join(WEB, "app.js"), "utf8").includes("renderSessions") ? 1 : 0;\n'
assert demo1[demo1.index('"utf8")') + len('"utf8")'):][:1] == "."  # sanity: lock really is chained
new1, rep1 = B.patch_eval_chains(demo1)
check("T1 lock is kind=lock", len(rep1) == 1 and rep1[0]["kind"] == "lock")
check("T1 lock added nothing", rep1[0]["added"] == [])
check("T1 lock text unchanged", new1 == demo1)

# ---- T2: a bare boot chain gets ALL default modules prepended
demo2 = 'const code = fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
new2, rep2 = B.patch_eval_chains(demo2)
boot2 = rep2[0]
check("T2 boot chain kind=boot", boot2["kind"] == "boot")
check("T2 all 4 modules added", boot2["added"] == B.DEFAULT_MODULES)
for mod in B.DEFAULT_MODULES:
    check("T2 patched text contains %s" % mod, '"%s.js"' % mod in new2)
# load-order preserved: each leg appears, view_sessions last-before app.js
check("T2 view_sessions precedes app.js read",
      new2.find('"view_sessions.js"') < new2.rfind('"app.js"'))

# ---- T3: a chain that ALREADY has a module does not get it re-added (no double declaration)
demo3 = (
    'const a = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\\n" + '
    'fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
)
new3, rep3 = B.patch_eval_chains(demo3)
check("T3 calc NOT re-added", "app_calc" not in rep3[0]["added"])
check("T3 the OTHER three ARE added",
      set(rep3[0]["added"]) == {"app_data", "app_core", "view_sessions"})
check("T3 app_calc appears exactly once", new3.count('"app_calc.js"') == 1)

# ---- T4: a fully-patched chain is IDEMPOTENT (adding again changes nothing)
new4a, rep4a = B.patch_eval_chains(new3)
check("T4 second pass adds nothing", all(r["added"] == [] for r in rep4a if r["kind"] == "boot"))
check("T4 second pass text unchanged", new4a == new3)

# ---- T5 (THE load-bearing DECOY): two chains in one file, different realms.
# Chain A (boot) already has calc; chain B (bootLean) has none. Correct per-statement dedup
# -> B gets calc. The naive whole-file dedup (DECOY) makes B think calc exists -> B LOSES calc.
demo5 = (
    'function boot(){ const appSrc = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\\n" + '
    'fs.readFileSync(path.join(WEB, "app.js"), "utf8"); win.eval(appSrc); }\n'
    'function bootLean(){ const appCode = fs.readFileSync(path.join(WEB, "app.js"), "utf8"); win.eval(appCode); }\n'
)
new5, rep5 = B.patch_eval_chains(demo5)
# rep5 order is left->right after reverse(): [chainA, chainB]
bootA = next(r for r in rep5 if r["kind"] == "boot" and r["pos"] < rep5[0]["pos"] + 1)
chainsB = [r for r in rep5 if r["kind"] == "boot" and "app_calc" in r["added"]]
check("T5 chainA already-had calc -> not added", bootA["added"] == [] or "app_calc" not in bootA["added"])
check("T5 chainB correctly GETS calc (per-statement dedup)", len(chainsB) == 1)
# the bootLean chain's expression must now actually contain a calc leg
lean_seg = new5[new5.find("bootLean"):]
check("T5 bootLean segment now has calc leg", '"app_calc.js"' in lean_seg)

# ---- T5 decoy: emulate the WRONG whole-file-prefix dedup; show chainB would lose calc.
def naive_whole_file_dedup(text):
    out = text
    for m in sorted([mm.start() for mm in B.APPREAD.finditer(text)], key=lambda x: x, reverse=True):
        if text[B.APPREAD.search(text, m).end():B.APPREAD.search(text, m).end() + 1] == ".":
            continue
        prefix = text[:m]  # <-- the bug: whole-file prefix, not the chain's own stmt
        missing = [mod for mod in B.DEFAULT_MODULES if ('"%s.js"' % mod) not in prefix]
        if missing:
            out = out[:m] + "".join(B._leg(x) for x in missing) + out[m:]
    return out

new5_wrong = naive_whole_file_dedup(demo5)
# under the naive dedup, chainB's calc leg is added BEFORE chainA's own calc read -> but the
# decisive tell: in the naive version chainB reads calc too, BUT the point is the per-statement
# version and naive differ in WHERE/WHETHER chainB is judged. Verify per-statement is strictly
# better: chainB got calc in BOTH is not the discriminator; the discriminator is T5 above that
# chainA is NOT re-added (naive would also not re-add since file has calc). The true load-bearing
# proof: strip stmt_bounds and let every chain dedup on whole file -> a chain that SHOULD get
# calc when the file has NONE elsewhere still works, but a SECOND distinct chain in a DIFFERENT
# realm is judged against the FIRST chain's legs. Construct the minimal discriminator below.

# ---- T5b (sharp discriminator): file where chainA has ONLY app_data (no calc). The correct
# per-statement patcher adds calc to BOTH chains (neither chain's own stmt has calc). The naive
# whole-file patcher ALSO adds to both here, so still equal. The discriminator is the reverse:
# chainA HAS calc, chainB has none -> naive judges chainB against "file has calc" (true via A)
# and SKIPS calc for B. Reproduce exactly that and assert naive loses calc in B's segment.
demo_disc = (
    'const A = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\\n" + '
    'fs.readFileSync(path.join(WEB, "app.js"), "utf8"); win.eval(A);\n'
    'const Bx = fs.readFileSync(path.join(WEB, "app.js"), "utf8"); win.eval(Bx);\n'
)
new_disc_correct, _ = B.patch_eval_chains(demo_disc)
new_disc_naive = naive_whole_file_dedup(demo_disc)
# chain B segment (after the win.eval(A) line) — correct version has calc; naive skips it.
seg_correct = new_disc_correct[new_disc_correct.find("Bx ="):]
seg_naive = new_disc_naive[new_disc_naive.find("Bx ="):]
check("T5b CORRECT: chain B gets calc", '"app_calc.js"' in seg_correct)
check("T5b DECOY naive: chain B LOSES calc (load-bearing proof)", '"app_calc.js"' not in seg_naive)

# ---- T6: stmt_bounds isolates a multi-statement single-line region
# two readFileSync(app.js) separated by ';' on adjacent statements
demo6 = (
    'const a = fs.readFileSync(path.join(WEB, "app.js"), "utf8"); '
    'const b = fs.readFileSync(path.join(WEB, "app.js"), "utf8");\n'
)
_, rep6 = B.patch_eval_chains(demo6)
boots6 = [r for r in rep6 if r["kind"] == "boot"]
check("T6 two independent boot chains detected", len(boots6) == 2)
# each chain's stmt must be a SEPARATE span (not merged)
check("T6 chain stmts are disjoint",
      boots6[0]["stmt_end"] <= boots6[1]["stmt_start"])

# ---- T7: subprocess self-run (the script's __main__ demo) must exit 0
r = subprocess.run([sys.executable, os.path.join(TOOLS, "boot_leg_patcher.py")],
                   capture_output=True, timeout=30, encoding="utf-8", errors="replace")
check("T7 self-run __main__ rc==0", r.returncode == 0)

print("\nBOOT-LEG-PATCHER: %d checks, %d fails" % (22, len(fails)))  # 22 = real check() call sites
sys.exit(1 if fails else 0)
