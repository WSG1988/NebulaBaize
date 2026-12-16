// test_mem_feedback_autovote.mjs -- 2026-12 auto-vote: guardrail maths + injection-capture sink.
// Pure app_utils.js harness (sloppy eval -> top-level vars/functions land on global), no DOM.
import fs from "fs";
const code = fs.readFileSync("serve/web/app_utils.js", "utf8").replace(/"use strict";?/, "");
(0, eval)(code);
const F = global._memFbFactor;
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) pass++; else { fail++; console.log("FAIL " + name); } }
const f = (rec) => F({ "k": rec }, "k");

// ---- Guardrail G1: human DOWN cancels ALL auto-up credit (a human thumb always wins) ----
ok("G1 human down cancels auto up", Math.abs(f({ down: 1 }) - f({ down: 1, aup: 5 })) < 1e-9);
// DECOY for G1 load-bearing: if the effAup gate were removed, these would differ (5 auto-ups
// would lift the human-down line) -> prove the gate is what makes them equal.
const noGate = (1 + 0.5 * 0) * 0.5 * (1 + 0.1 * 5); // if effAup were NOT zeroed: 0.5 * 1.5 = 0.75
ok("G1 decoy: without gate auto-up would lift (0.75 != 0.5)", Math.abs(noGate - f({ down: 1 })) > 1e-9);

// ---- Guardrail G2: auto weight << human weight (one human up >= capped 5 auto-ups) ----
ok("G2 one human up >= max capped auto up", f({ up: 1 }) >= f({ aup: 5 }));
ok("G2b two human ups strictly exceed max auto up", f({ up: 2 }) > f({ aup: 5 }));

// ---- Guardrail G3: auto-down floor (0.5) is NEVER harsher than human-down floor (0.25) ----
ok("G3 auto-down floor > human-down floor", f({ adown: 99 }) > f({ down: 99 }));
ok("G3b auto floor == 0.5", Math.abs(f({ adown: 99 }) - 0.5) < 1e-9);
ok("G3c human floor == 0.25", Math.abs(f({ down: 99 }) - 0.25) < 1e-9);

// ---- backward compat: a legacy {up,down}-only record still scores as before ----
ok("BC legacy record", Math.abs(f({ up: 2, down: 1 }) - (1 + 0.5 * 2) * Math.max(0.25, 1 - 0.5)) < 1e-9);
ok("BC empty -> 1", f({}) === 1);

// ---- injection-capture sink gating (the private-never-captured guardrail relies on this) ----
const sink = [];
global._autoVoteArm(sink);
// capture OFF (default) -> _memTier writes nothing to the sink even for a kept line
global._autoVoteCaptureOn(false);
const offBefore = sink.length;
global._memTier("X", "- a kept line\n- another kept line", {}, 99999, 12, false, {}); // under budget -> full-text branch
ok("CAPTURE off -> sink untouched", sink.length === offBefore);
// capture ON -> full-text branch pushes every non-comment non-blank line
global._autoVoteCaptureOn(true);
global._memTier("X", "- a kept line\n- another kept line", {}, 99999, 12, false, {});
ok("CAPTURE on -> sink got the kept lines", sink.length === offBefore + 2);
// private (forceSummary=true) under budget does NOT take the full-text branch -> capture stays off
// (and in the real flow private never arms the sink at all; here capture is on but forceSummary
//  skips the full-text push, mirroring that a private line is never credited).
sink.length = 0; global._autoVoteArm(sink); global._autoVoteCaptureOn(true);
global._memTier("PRIVATE", "- a private line\n- another private line", {}, 99999, 12, true, {});
ok("CAPTURE forceSummary(private) under budget -> not credited via full-text branch", sink.length === 0);
global._autoVoteCaptureOn(false); global._autoVoteArm(null);

console.log("MEM AUTO-VOTE AUTOWEIGHT: " + (fail === 0 ? "ALL GREEN" : "FAIL") + "  PASS=" + pass + " FAIL=" + fail);
process.exit(fail === 0 ? 0 : 1);
