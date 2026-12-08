/* Full-auto mode gate (feat: 全自动模式 s-autofull, default OFF; 复用现有链式驱动 + Stop + 人类复位).

Locks the landing so a future edit cannot silently regress it:
  - DEFAULTS pins autoFullMode:false (default OFF).
  - MEM_FIELD_SPECS registers fullModeMaxTurns (def 500) + fullModeMaxMinutes (def 2880) as the single
    source of truth (bindNumGuard / loadDrawer / collect all read this table -- proven by their presence).
  - autoFullDrive (extracted REAL body):
      * OFF (default) -> NEVER self-ignites (no vacuum re-ignition)  [switch load-bearing]
      * ON + a live decision card -> does not ignite (decision card pauses)
      * ON + the suggestion chain still has an eligible step -> does NOT ignite (no double-send vs maybeAutoDrive)
      * ON + vacuum (no eligible step) -> ignites exactly once via autoFullIgnite + bumps counters
      * ON but autoDriveDepth >= AUTO_DRIVE_MAX (underlying breaker) -> does not ignite
      * turns fuse: at fullTurnChain >= turnsCap -> NOT ignite, resets, toasts stoppedTurns  [load-bearing]
      * minutes fuse: at >= minCap minutes -> NOT ignite, resets, toasts stoppedMinutes  [load-bearing]

Method: EXTRACT the REAL autoFullDrive body (anti-drift: run the shipped source), inject stub globals,
and drive DIFFERENTIAL scenarios proving each guard is load-bearing. Counters/Date.now are exposed via a
window hook so we can seed the fuses.

Run standalone: node tests/test_fullauto_mode_jsdom.mjs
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
const DRIVE = extractFn("function autoFullDrive(");
check("autoFullDrive extractable (anti-drift anchor)", !!DRIVE && DRIVE.length > 200, DRIVE ? "len=" + DRIVE.length : "null");
if (!DRIVE) { console.log("\nHALTED: autoFullDrive body not found"); process.exit(1); }

// ---- source-level anti-drift locks ----
check("DEFAULTS declares autoFullMode:false (default OFF)", /autoFullMode:\s*false/.test(appSrc));
const turnsRow = appSrc.match(/fullModeMaxTurns:\s*\{[^}]*def:\s*(\d+)[^}]*\}/);
const minRow = appSrc.match(/fullModeMaxMinutes:\s*\{[^}]*def:\s*(\d+)[^}]*\}/);
check("MEM_FIELD_SPECS registers fullModeMaxTurns def 500", !!turnsRow && turnsRow[1] === "500", turnsRow ? "def=" + turnsRow[1] : "none");
check("MEM_FIELD_SPECS registers fullModeMaxMinutes def 2880", !!minRow && minRow[1] === "2880", minRow ? "def=" + minRow[1] : "none");
// the finalize site wires autoFullDrive right after maybeAutoDrive on the no-compact branch
check("finalize wires autoFullDrive after the suggestion/resume drive",
  /if \(pendingHumanSend\) \{ pendingHumanSend = false; send\(true, _xowner\); \} else if \(!maybeAutoResume\(m, _xowner\)\) \{ maybeAutoDrive\(m, _xowner\); autoFullDrive\(m, _xowner\); \}/.test(appSrc));   // 方案A: queued human send fires first, then falls through to the auto lanes
// autoFullReset is invoked on BOTH the human-turn reset and StopAutoDrive (so the user can force-stop)
check("human-turn reset clears the full-auto counters (autoFullReset)", /autoResumeChain = 0; emptyRoundChain = 0; autoFullReset\(\);/.test(appSrc));
check("stopAutoDrive clears the full-auto counters (autoFullReset)", /function stopAutoDrive\(\) \{\r?\n\s*autoFullReset\(\)/.test(appSrc));
check("stopAutoDrive raises the STICKY autoFullAbort=true (fix B)", /autoFullAbort\s*=\s*true/.test(appSrc));
check("autoFullDrive early-returns on sticky autoFullAbort (fix B)", /if \(busy \|\| autoDriveAbort \|\| autoFullAbort \|\| pendingHumanSend\) return;/.test(appSrc));
check("human-turn reset clears the sticky autoFullAbort (fix B)", /autoFullReset\(\); autoFullAbort = false; \}/.test(appSrc));
check("autoFullDrive detects the ```no-tasks``` fence (fix A)", /no-tasks\\b/.test(appSrc) && /autofull\.noTasks/.test(appSrc));

// ---- behaviour harness: run the REAL autoFullDrive with injected stubs ----
// window carries the mutable counters + a fake clock we can seed; setTimeout is synchronous.
function makeHarness() {
  const src = `
"use strict";
const FULL_TURNS_CAP=9999, FULL_MIN_CAP=99999;
let busy=false, autoDriveAbort=false, autoFullAbort=false, autoDriveDepth=0, AUTO_DRIVE_MAX=5, pendingHumanSend=false;
let fullTurnChain, fullChainStartTs, NOW;
let settings={}; function __SS(){return settings;}
let ignited=0, toasts=[]; let igniteText=null;
function t(k){ if(k==="autofull.stoppedTurns") return "stoppedTurns:"+fullTurnChain; if(k==="autofull.stoppedMinutes") return "stoppedMinutes"; if(k==="autofull.noTasks") return "noTasks"; return k; }
function toast(kind,key){ toasts.push(key); }
function activeSession(){ return null; }
function autoFullIgnite(){ ignited++; }
function autoFullReset(){ fullTurnChain=0; fullChainStartTs=0; }
${DRIVE}
return {
  run:function(s,m,opts){ opts=opts||{};
    busy=false; autoDriveAbort=false; autoFullAbort=!!opts.fullAbort; autoDriveDepth=opts.depth||0; pendingHumanSend=!!opts.humanQueued;
    fullTurnChain=opts.chain||0; fullChainStartTs=opts.ts||0; NOW=opts.now||1000000;
    settings=s; ignited=0; toasts=[];
    Date.now=function(){ return NOW; };
    autoFullDrive(m);
    return {ignited, fullTurnChain, fullChainStartTs, toasts, autoFullAbort};
  }
};`;
  return new Function("Date", src)({ now: () => 0 });
}

console.log("\n=== switch gates: OFF never ignites; ON ignites only in true vacuum ===");
{
  const h = makeHarness();
  const vacuum = { steps: [], proposals: [] };   // no steps at all -> chain extinguished
  const off = h.run({ autoFullMode: false, autosteps: true }, vacuum);
  check("OFF (default): vacuum does NOT self-ignite [switch load-bearing]", off.ignited === 0, "ign=" + off.ignited);

  const onVac = h.run({ autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 }, vacuum);
  check("ON + vacuum: ignites exactly once + counter bumped", onVac.ignited === 1 && onVac.fullTurnChain === 1, "ign=" + onVac.ignited + " chain=" + onVac.fullTurnChain);

  // suggestion chain still has an eligible recommended step -> maybeAutoDrive owns the turn, no double-send.
  const withRec = { steps: [{ recommended: true }], proposals: [] };
  const onRec = h.run({ autoFullMode: true, autosteps: true, autostepsRec: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 }, withRec);
  check("ON + an eligible recommended step -> NOT ignited (no double-send vs the suggestion chain)", onRec.ignited === 0, "ign=" + onRec.ignited);

  // a live decision card pauses (handled by the autoResumeProposal path, not here).
  const card = { steps: [], proposals: [{ dismissed: false }] };
  const onCard = h.run({ autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 }, card);
  check("ON + live decision card -> NOT ignited (card pauses)", onCard.ignited === 0, "ign=" + onCard.ignited);

  // underlying chain breaker reached -> hand back to the human.
  const onCap = h.run({ autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 }, vacuum, { depth: 5 });
  check("ON but autoDriveDepth >= AUTO_DRIVE_MAX -> NOT ignited [underlying breaker respected]", onCap.ignited === 0, "ign=" + onCap.ignited);

  // 方案A: a queued human send outranks the full-auto chain -> no self-ignite (A4 load-bearing).
  const onQueued = h.run({ autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 }, vacuum, { humanQueued: true });
  check("ON but a human send is queued -> NOT ignited [human input outranks full-auto]", onQueued.ignited === 0, "ign=" + onQueued.ignited);
}

console.log("\n=== turns fuse: at cap -> stops + resets + toasts (load-bearing vs under-cap ignite) ===");
{
  const h = makeHarness();
  const vacuum = { steps: [], proposals: [] };
  const S = { autoFullMode: true, autosteps: true, fullModeMaxTurns: 3, fullModeMaxMinutes: 2880 };
  // seed chain already at the cap
  const atCap = h.run(S, vacuum, { chain: 3, ts: 1000000, now: 1000000 });
  check("turns at cap -> NOT ignited, counters reset, stoppedTurns toast",
    atCap.ignited === 0 && atCap.fullTurnChain === 0 && atCap.fullChainStartTs === 0 && atCap.toasts.some(x => x.indexOf("stoppedTurns") === 0),
    "ign=" + atCap.ignited + " chain=" + atCap.fullTurnChain + " toasts=" + JSON.stringify(atCap.toasts));

  // one under the cap -> DOES ignite (cap is load-bearing vs the fuse above)
  const under = h.run(S, vacuum, { chain: 2, ts: 1000000, now: 1000000 });
  check("turns one under cap -> DOES ignite [turns fuse load-bearing]", under.ignited === 1, "ign=" + under.ignited);
}

console.log("\n=== minutes fuse: past cap -> stops + resets + toasts (load-bearing vs fresh chain) ===");
{
  const h = makeHarness();
  const vacuum = { steps: [], proposals: [] };
  const S = { autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 10 };
  // chain started 11 minutes ago -> minutes fuse trips (turns well under cap)
  const ts = 100000; const now = 100000 + 11 * 60000;   // non-zero ts so the chain is NOT treated as fresh
  const minCap = h.run(S, vacuum, { chain: 1, ts, now });
  check("minutes past cap -> NOT ignited, reset, stoppedMinutes toast",
    minCap.ignited === 0 && minCap.toasts.some(x => x === "stoppedMinutes"),
    "ign=" + minCap.ignited + " toasts=" + JSON.stringify(minCap.toasts));

  // fresh chain (ts=0 so it re-anchors now) -> ignites (minutes fuse load-bearing vs fresh)
  const fresh = h.run(S, vacuum, { chain: 0, ts: 0, now });
  check("minutes under cap (fresh chain anchors now) -> DOES ignite [minutes fuse load-bearing]", fresh.ignited === 1, "ign=" + fresh.ignited);
}

console.log("");
console.log("\n=== fix B: sticky autoFullAbort suppresses re-ignition (the Stop button must actually stop full-auto) ===");
{
  const h = makeHarness();
  const vacuum = { steps: [], proposals: [] };
  const S = { autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 };
  // Control: sticky flag clear -> a genuine vacuum DOES ignite.
  const clear = h.run(S, vacuum, { fullAbort: false });
  check("control: autoFullAbort=false + vacuum -> ignites", clear.ignited === 1, "ign=" + clear.ignited);
  // FIX B: user pressed Stop -> sticky flag set -> the SAME vacuum must NOT ignite, even though
  // maybeAutoDrive would have already cleared autoDriveAbort before autoFullDrive runs.
  const stopped = h.run(S, vacuum, { fullAbort: true });
  check("STICKY autoFullAbort=true + vacuum -> NOT ignited [fix B load-bearing]", stopped.ignited === 0, "ign=" + stopped.ignited);
}

console.log("\n=== fix A: a ```no-tasks``` fence declares terminal -> hand back, do NOT re-ignite (the infinite-reassess killer) ===");
{
  const h = makeHarness();
  const S = { autoFullMode: true, autosteps: true, fullModeMaxTurns: 500, fullModeMaxMinutes: 2880 };
  // A terminal turn: no steps emitted (hasEligible false), and the text carries the empty ```no-tasks``` fence.
  const term = { steps: [], proposals: [], text: "评估完毕。\n```no-tasks```\n" };
  const r = h.run(S, term, { chain: 3, ts: 1000000, now: 1000000 });
  check("no-tasks fence -> NOT ignited + chain reset + noTasks toast [fix A load-bearing]",
    r.ignited === 0 && r.fullTurnChain === 0 && r.fullChainStartTs === 0 && r.toasts.some(x => x === "noTasks"),
    "ign=" + r.ignited + " chain=" + r.fullTurnChain + " toasts=" + JSON.stringify(r.toasts));
  // Control: same vacuum but WITHOUT the fence -> it WOULD still re-ignite (so the fence is what stops it).
  const noFence = { steps: [], proposals: [], text: "评估完毕。" };
  const c = h.run(S, noFence, { chain: 1, ts: 1000000, now: 1000000 });
  check("vacuum WITHOUT a no-tasks fence -> still ignites [no-tasks fence load-bearing]", c.ignited === 1, "ign=" + c.ignited);
}

if (FAILURES.length) { console.log(`FAILED (${FAILURES.length}): ` + FAILURES.join(" | ")); process.exit(1); }
console.log("FULLAUTO-MODE: ALL GREEN");
process.exit(0);
