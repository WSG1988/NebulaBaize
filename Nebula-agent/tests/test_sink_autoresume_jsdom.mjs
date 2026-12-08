/* sediment-vs-autoresume mutual-exclusion gate (2026-12 fix: 自动续跑 vs 任务完成自动沉淀 互不阻止).

Background: finalize (inside streamAssistant) is an if/else. The compaction-resume branch (A:
`if (pendingCompact ...)`) used to `return` (compactResume off) or fall through to send(), so a turn
that ended via ANY compaction path silently SKIPPED the three sinks (maybeAutoLearn / maybeProposeMemory
/ maybeProposeDesign) that were written ONLY in the else branch (B). That is the "auto-resume blocked
auto-sediment" report. Fix: hoist the three fire-and-forget sinks ABOVE the branch so they run on every
finished turn; idempotency is each sink's own have-set, and none sets busy, so auto-resume timing is
untouched and the two can never block each other.

Method: EXTRACT the REAL streamAssistant body from app.js (anti-drift: lock the shipped source), then
static-lock the decision, and PROVE each lock is load-bearing with a "restore-the-old-structure" DECOY
that must flip the lock red. All counting is plain split-based (no regex metachar traps).

Run standalone: node tests/test_sink_autoresume_jsdom.mjs
*/
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, "..", "serve", "web");
const FAILURES = [];
const check = (label, cond, extra) => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8").replace(/\r\n/g, "\n");

// brace-balanced extract of the whole "async function streamAssistant(...) { ... }"
function extractFn(sig) {
  const s = appSrc.indexOf(sig);
  if (s < 0) return null;
  const b = appSrc.indexOf("{", s);
  let depth = 0, started = false;
  for (let j = b; j < appSrc.length; j++) {
    const c = appSrc[j];
    if (c === "{") { depth++; started = true; }
    else if (c === "}") { depth--; if (started && depth === 0) return appSrc.slice(s, j + 1); }
  }
  return null;
}
const FN = extractFn("async function streamAssistant(");
check("streamAssistant extractable (anti-drift anchor)", !!FN && FN.length > 1000, FN ? "len=" + FN.length : "null");
if (!FN) { console.log("\nHALTED: finalize body not found"); process.exit(1); }

const SINKS = ["maybeAutoLearn(m)", "maybeProposeMemory(m)", "maybeProposeDesign(m)"];
const BRANCH = "if (pendingCompact && (!pendingCompactOwner || pendingCompactOwner === activeId)) {";
const count = (src, s) => src.split(s + ";").length - 1;   // call-site count (statement form)
check("finalize branch anchor present (anti-drift)", FN.includes(BRANCH));

// ---- LOCK S1: each sink runs EXACTLY once inside finalize (no double-sediment after the hoist) ----
for (const s of SINKS) {
  check("S1 " + s + " called exactly once in finalize [no double sedimentation]", count(FN, s) === 1, "count=" + count(FN, s));
}

// ---- LOCK S2: every sink call appears BEFORE the top-level branch (so branch-A cannot skip them) ----
const bIdx = FN.indexOf(BRANCH);
for (const s of SINKS) {
  const sIdx = FN.indexOf(s + ";");
  check("S2 " + s + " hoisted above the pendingCompact branch [A-branch cannot skip it]", sIdx >= 0 && sIdx < bIdx, "sink@" + sIdx + " branch@" + bIdx);
}

// ---- DECOY: restore the OLD structure by stripping the hoisted sink lines and re-adding them
//      INSIDE the else branch. The hoisted copies are the lines that sit before BRANCH. ----
function buildDecoy() {
  let d = FN;
  const bi = d.indexOf(BRANCH);
  const before = d.slice(0, bi), after = d.slice(bi);
  // drop every hoisted sink line from the `before` part
  let beforeClean = before;
  for (const s of SINKS) {
    const at = beforeClean.indexOf("  " + s + ";");
    if (at >= 0) { const end = beforeClean.indexOf("\n", at) + 1; beforeClean = beforeClean.slice(0, at) + beforeClean.slice(end); }
  }
  // re-insert the sinks INSIDE the else branch (after `} else {\n    renderInspector();`)
  const elseAnchor = "  } else {\n    renderInspector();\n";
  const reinsert = SINKS.map((s) => "    " + s + "; // restored-old\n").join("");
  let afterNew = after.replace(elseAnchor, elseAnchor + reinsert);
  return beforeClean + afterNew;
}
const DECOY = buildDecoy();
check("DECOY built and differs from shipped source [decoy is a real perturbation]", DECOY !== FN);

// S2-decoy: in the OLD layout at least one sink sits INSIDE the else branch (after BRANCH) -> S2 flips red.
{
  const bIdxD = DECOY.indexOf(BRANCH);
  const anyInside = SINKS.some((s) => { const i = DECOY.indexOf(s + ";"); return i >= 0 && i > bIdxD; });
  const allAbove = SINKS.every((s) => { const i = DECOY.indexOf(s + ";"); return i >= 0 && i < bIdxD; });
  check("DECOY (old structure) drops a sink INSIDE the else branch -> S2 decoy flips red", anyInside && !allAbove);
}

// S1-decoy: duplicating a sink makes its count 2 -> proves S1 counts call-sites and would flip on a double-sink.
{
  const dup = FN + "\nmaybeAutoLearn(m);\n";
  check("DECOY duplicate learn call -> S1 count becomes 2 [S1 decoy flips red]", count(dup, "maybeAutoLearn(m)") === 2, "count=" + count(dup, "maybeAutoLearn(m)"));
}

// S2-decoy(alt): move ALL sinks back below BRANCH -> "all above branch" must become false -> S2 would fail on all 3.
{
  // build a variant where the sinks are removed from before and appended after the branch header
  const bi = FN.indexOf(BRANCH);
  let before = FN.slice(0, bi);
  for (const s of SINKS) { const at = before.indexOf("  " + s + ";"); if (at >= 0) { const end = before.indexOf("\n", at) + 1; before = before.slice(0, at) + before.slice(end); } }
  const moved = before + BRANCH + "\n" + SINKS.map((s) => "  " + s + "; // moved").join("\n") + FN.slice(bi + BRANCH.length);
  const bIdxM = moved.indexOf(BRANCH);
  const allAboveNow = SINKS.every((s) => { const i = moved.indexOf(s + ";"); return i >= 0 && i < bIdxM; });
  check("DECOY all-sinks-below-branch -> 'all above branch' is false [S2 load-bearing across all 3]", !allAboveNow);
}

console.log("");
if (FAILURES.length) { console.log(`FAILED (${FAILURES.length}): ` + FAILURES.join(" | ")); process.exit(1); }
console.log("SINK-AUTORESUME: ALL GREEN");
process.exit(0);
