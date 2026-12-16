// test_autovote_turn.mjs -- 2026-12 auto-vote TURN wiring: the closing-branch gate +
// autoVoteInjected body, run against the REAL production source (grab-closure). Proves that a
// clean turn POSTs a thumb-up (src=auto) for each injected memory line, that the autoVoteUp
// setting gates it (DECOY: removing the gate flips the assertion -> gate is load-bearing),
// and that the default is ON. Pure regex-grab + AsyncFunction (no DOM boot needed for the
// wiring logic). Run from Nebula-agent (cwd) so serve/web/app.js resolves.
import fs from "fs";
const src = fs.readFileSync("serve/web/app.js", "utf8");
const idx = fs.readFileSync("serve/web/index.html", "utf8");
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) pass++; else { fail++; console.log("FAIL " + name); } }

// ---- static: DEFAULTS default (autoVoteUp:true / autoVoteDown:false) ----
ok("S1 DEFAULTS autoVoteUp:true autoVoteDown:false",
   /stepsFold:\s*true,\s*autoVoteUp:\s*true,\s*autoVoteDown:\s*false/.test(src));
// ---- static: index.html aria-checked defaults (up=true, down=false) ----
ok("S2 html s-autovote default ON", /id="s-autovote" role="switch" aria-checked="true"/.test(idx));
ok("S3 html s-autovotedown default OFF", /id="s-autovotedown" role="switch" aria-checked="false"/.test(idx));

// ---- grab block1: autoVoteInjected body (unique) ----
const b1 = src.match(/async function autoVoteInjected\(vote\) \{[\s\S]*?\n\}/);
ok("S4 grab autoVoteInjected body", !!b1);
const AV_SRC = b1[0];

// build autoVoteInjected with injected closure globals
function buildAV(hashes) {
  const calls = [];
  const fetch = (url, opts) => {
    calls.push({ url, body: JSON.parse(opts.body) });
    return Promise.resolve({ json: () => Promise.resolve({ ok: true, aup: 1, adown: 0 }) });
  };
  const fn = new Function("_wsInjectedHashes", "fetch", "headers", "memFeedback",
    AV_SRC + "\nreturn autoVoteInjected;")(hashes, fetch, () => ({}), {});
  return { fn, calls };
}

(async () => {
  // T1 clean turn credits EACH injected line with an auto UP (src=auto, vote=up)
  const e1 = buildAV(["hashA", "hashB"]);
  await e1.fn("up");
  ok("T1 two injected lines -> two POSTs", e1.calls.length === 2);
  ok("T1b every POST is /api/mem-feedback src=auto vote=up for a hash key",
     e1.calls.every(c => c.url.includes("/api/mem-feedback") && c.body.src === "auto" &&
        c.body.vote === "up" && (c.body.key === "hashA" || c.body.key === "hashB")));

  // T2 empty injected set -> NO POST (guard load-bearing: turn that injected nothing fires nothing)
  const e2 = buildAV([]);
  await e2.fn("up");
  ok("T2 empty injected set -> zero POSTs", e2.calls.length === 0);

  // T3 fetch rejection swallowed (best-effort, never blocks a turn)
  const avThrow = new Function("_wsInjectedHashes", "fetch", "headers", "memFeedback",
    AV_SRC + "\nreturn autoVoteInjected;")(["h1"], () => Promise.reject(new Error("net down")), () => ({}), {});
  let threw = false; try { await avThrow("up"); } catch (e) { threw = true; }
  ok("T3 fetch error swallowed (best-effort)", !threw);

  // ---- grab block2: closing branch if(m){...} (unique via composite condition) ----
  const condAt = src.indexOf("if (!m.stopped && !m.error && __SS().autoVoteUp)");
  const mAt = src.lastIndexOf("if (m) {", condAt);
  function matchBrace(s, open) { let d = 0, p = open; while (p < s.length) { if (s[p] === "{") d++; else if (s[p] === "}") { d--; if (d === 0) return p; } p++; } return -1; }
  const bEnd = matchBrace(src, src.indexOf("{", mAt));
  const BLOCK2 = src.slice(mAt, bEnd + 1);
  ok("S5 grab closing branch", /__SS\(\)\.autoVoteUp/.test(BLOCK2) && /__SS\(\)\.autoVoteDown/.test(BLOCK2));

  function runClosing(m, settings, block) {
    const fired = [];
    const fn = new Function("m", "__SS", "autoVoteInjected", block || BLOCK2);
    fn(m, () => settings, (v) => { fired.push(v); });
    return fired;
  }
  // T4 clean + autoVoteUp ON -> [up]
  ok("T4 clean+up ON -> [up]", JSON.stringify(await runClosing({ stopped: false, error: null }, { autoVoteUp: true, autoVoteDown: false })) === '["up"]');
  // T5 clean + autoVoteUp OFF -> nothing (setting gate load-bearing)
  ok("T5 clean+up OFF -> no fire", (await runClosing({ stopped: false, error: null }, { autoVoteUp: false, autoVoteDown: true })).length === 0);
  // T6 stopped + autoVoteDown OFF (default) -> nothing
  ok("T6 stopped+down OFF -> no fire", (await runClosing({ stopped: true, error: null }, { autoVoteUp: true, autoVoteDown: false })).length === 0);
  // T7 stopped + autoVoteDown ON -> [down]
  ok("T7 stopped+down ON -> [down]", JSON.stringify(await runClosing({ stopped: true, error: null }, { autoVoteUp: true, autoVoteDown: true })) === '["down"]');
  // T8 errored turn -> no auto up (not a credit-worthy clean turn)
  ok("T8 errored turn -> no auto up", (await runClosing({ stopped: false, error: "boom" }, { autoVoteUp: true, autoVoteDown: false })).length === 0);

  // DECOY: drop the autoVoteUp gate -> clean turn fires even when setting OFF (proves gate load-bearing)
  const mutated = BLOCK2.replace("__SS().autoVoteUp", "true");
  const fr = await runClosing({ stopped: false, error: null }, { autoVoteUp: false, autoVoteDown: false }, mutated);
  ok("DECOY gate load-bearing (no gate -> fires despite setting OFF)", fr.length === 1 && fr[0] === "up");

  console.log("AUTO-VOTE TURN WIRING: " + (fail === 0 ? "ALL GREEN" : "FAIL") + "  PASS=" + pass + " FAIL=" + fail);
  process.exit(fail === 0 ? 0 : 1);
})();
