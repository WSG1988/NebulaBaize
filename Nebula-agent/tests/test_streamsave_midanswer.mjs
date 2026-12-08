// test_streamsave_midanswer.mjs
// Runtime + static gate for the 2026-12 refresh-loss fix and its 2026-12 follow-up
// (the throttle cadence is now settings.streamSaveMs, default 3000 ms, not hardcoded).
// We extract the REAL blocks from app.js (no hand-typed copy, so it cannot drift),
// run them against fake state, and assert:
//   R1  send() lands the just-sent user turn BEFORE streaming            (static)
//   R2  throttle block: first tick saves / too-soon suppressed / far-apart saves /
//       a NON-active session never saves                                  (runtime, load-bearing)
//   R3  finally{} persists a partial answer even on abort                 (static)
//   S1  streamSaveMs(): value in range is taken; out-of-range / NaN falls back to
//       STREAM_SAVE_MS_DEF (default), proving the clamp is load-bearing    (runtime)
//   S2  the cadence constants pin to def=3000 min=1000 max=30000           (static)
//   S3  drawer wiring exists as a matched set: DEFAULTS + index.html input +
//       loadDrawer read-back + collectSettings write + outputs + oninput    (static)
// DECOYs re-evaluate blocks with a guard / the fallback removed to prove the
// matching assertion is load-bearing (would otherwise silently regress).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = readFileSync(path.join(root, "serve", "web", "app.js"), "utf8").replace(/\r\n/g, "\n");
const html = readFileSync(path.join(root, "serve", "web", "index.html"), "utf8").replace(/\r\n/g, "\n");

let fails = 0;
const ok = (name, cond) => { if (cond) console.log("PASS " + name); else { console.log("FAIL " + name); fails++; } };

// ---- R1: send() persists the just-sent user turn before streaming ----
const r1 = /renderAttachments\(\);\s*\n\s*saveChat\(\);\s*\/\/[^\n]*so a refresh\/push mid-answer still shows it[^\n]*\n\s*ceSetText\(\$\("input"\), ""\);[\s\S]{0,60}?await streamAssistant\(targetSession\);/;
ok("R1 send lands user turn before streamAssistant", r1.test(src));

// ---- R3: finally{} persists a partial answer even on abort ----
const r3 = /finally \{\s*\n\s*clearInterval\(liveTimer\);(?:\s*\/\/[^\n]*\n)+\s*if \(activeId === busy\.sessionId\) \{ try \{ saveChat\(\); \}/;
ok("R3 finally persists partial answer even on abort", r3.test(src));

// ---- cadence constants (single source) ----
const cDef = +((src.match(/const STREAM_SAVE_MS_DEF = (\d+);/) || [])[1] || NaN);
const cMin = +((src.match(/const STREAM_SAVE_MS_MIN = (\d+);/) || [])[1] || NaN);
const cMax = +((src.match(/const STREAM_SAVE_MS_MAX = (\d+);/) || [])[1] || NaN);
ok("S2 cadence constants pinned def=3000 min=1000 max=30000",
   cDef === 3000 && cMin === 1000 && cMax === 30000);

// ---- R2 runtime: extract the real throttle block (now reads streamSaveMs()) and run it ----
function extractBlock(text, startNeedle) {
  const i = text.indexOf(startNeedle);
  if (i < 0) return null;
  let depth = 0, j = i;
  for (;; j++) {
    const ch = text[j];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) break; }
  }
  return text.slice(i, j + 1);
}
const block = extractBlock(src, "if (activeId === busy.sessionId && Date.now() - _lastStreamSave > streamSaveMs())");
ok("R2 throttle block extractable from app.js", !!block);

function runThrottle(code, { activeId, sessionId, now, last }) {
  const saves = [];
  const busy = { sessionId };
  // The real block reads/writes module-scope `let _lastStreamSave` and calls
  // `streamSaveMs()`. Both are shadowed as params so each case starts from a known
  // baseline; the cadence here is fixed at the default 3000 ms.
  // eslint-disable-next-line no-new-func
  const fn = new Function(
    "activeId", "busy", "Date", "saveChat", "_lastStreamSave", "streamSaveMs",
    "return (function () { " + code + " })();"
  );
  try {
    fn(activeId, busy, { now: () => now }, () => saves.push(1), last, () => 3000);
  } catch (e) { return { err: String(e) }; }
  return { saves };
}

if (block) {
  const a = runThrottle(block, { activeId: "s1", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2a first far-apart tick saves (now-last 4000 > 3000)", !!a.saves && a.saves.length === 1);
  const b = runThrottle(block, { activeId: "s1", sessionId: "s1", now: 7000, last: 6000 });
  ok("R2b too-soon tick suppressed (now-last 1000 < 3000)", !!b.saves && b.saves.length === 0);
  const c = runThrottle(block, { activeId: "s2", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2c non-active session never saves", !!c.saves && c.saves.length === 0);

  const decoy = block.replace("activeId === busy.sessionId && ", "");
  const d = runThrottle(decoy, { activeId: "s2", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2-decoy guard removal makes non-active save (load-bearing proof)", !!d.saves && d.saves.length === 1);

  // DECOY 2: cadence wired through streamSaveMs() is load-bearing — if a future edit
  // hardcodes a much smaller cadence (e.g. 0), a too-soon tick WOULD save, so the
  // R2b "suppressed" result proves the running cadence actually comes from the setting.
  const hardZero = block.replace("> streamSaveMs()", "> 0");
  const e = runThrottle(hardZero, { activeId: "s1", sessionId: "s1", now: 7000, last: 6000 });
  ok("R2-decoy2 hardcoded cadence makes too-soon tick save (cadence read is load-bearing)", !!e.saves && e.saves.length === 1);
}

// ---- S1 runtime: streamSaveMs() clamp behaviour (extract the real function) ----
const fnMatch = src.match(/function streamSaveMs\(\)[\s\S]*?\n\}/);
ok("S1 streamSaveMs() extractable", !!fnMatch);
function runStreamSaveMs(code, rawValue) {
  // eslint-disable-next-line no-new-func
  const fn = new Function(
    "__SS", "STREAM_SAVE_MS_MIN", "STREAM_SAVE_MS_MAX", "STREAM_SAVE_MS_DEF",
    code + " return streamSaveMs();"
  );
  try { return fn(() => ({ streamSaveMs: rawValue }), cMin, cMax, cDef); }
  catch (e) { return { err: String(e) }; }
}
if (fnMatch) {
  ok("S1a in-range value is taken as-is", runStreamSaveMs(fnMatch[0], 5000) === 5000);
  ok("S1b out-of-range (too high) falls back to default", runStreamSaveMs(fnMatch[0], 99999) === cDef);
  ok("S1c out-of-range (too low) falls back to default", runStreamSaveMs(fnMatch[0], 10) === cDef);
  ok("S1d non-numeric falls back to default", runStreamSaveMs(fnMatch[0], "abc") === cDef);
  // DECOY: replace the fallback with the raw value -> out-of-range no longer returns def
  const decoy = fnMatch[0].replace("? v : STREAM_SAVE_MS_DEF", "? v : v");
  ok("S1-decoy removing fallback lets out-of-range through (fallback load-bearing)",
     runStreamSaveMs(decoy, 99999) !== cDef);
}

// ---- S3 static: drawer wiring matched set (renaming any one leg flips this red) ----
ok("S3a DEFAULTS declares streamSaveMs default 3000", /streamSaveMs:\s*3000,/.test(src));
ok("S3b index.html has number input s-streamsavems", /id="s-streamsavems"[^>]*type="number"/.test(html));
ok("S3c loadDrawer read-back references s-streamsavems", /\$\("s-streamsavems"\)\.value = \(\+s\.streamSaveMs/.test(src));
ok("S3d collectSettings writes streamSaveMs from input", /streamSaveMs: \(function \(\) \{ const v = Math\.round\(\+\(\$\("s-streamsavems"\)\.value\)\)/.test(src));
ok("S3e outputs paints o-streamsavems seconds", /\$\("o-streamsavems"\)\.textContent[^\n]*\/ 1000/.test(src));
ok("S3f s-streamsavems oninput bound to outputs (number box, not whitelist)", /\$\("s-streamsavems"\)\.oninput = outputs;/.test(src));
ok("S3g streamsavems-row OWNS its own hint and both its divs close (the 2026-12 misnest regression)",
   /id="s-streamsavems-row"[\s\S]{0,400}?data-i18n="drawer\.streamsavems\.hint"[\s\S]{0,120}?<\/div><\/div>/.test(html));
// DECOY: if streamsavems-row borrowed the PREVIOUS row's hint (the original bug), S3g flips red.
const decoyHtml = html.replace(/(id="s-streamsavems-row"[\s\S]{0,400}?data-i18n=")drawer\.streamsavems\.hint/, "$1drawer.stalebar.hint");
ok("S3g-decoy borrowing stalebar hint would fail (load-bearing)", !/id="s-streamsavems-row"[\s\S]{0,400}?data-i18n="drawer\.streamsavems\.hint"[\s\S]{0,120}?<\/div><\/div>/.test(decoyHtml));
// ---- S4: streamSaveMs participates in the two-tier default baseline (方案A 双层基线) ----
// s-setdefault persists the WHOLE settings object (JSON.parse(JSON.stringify(settings)))
// into store key sampling.default, so streamSaveMs is covered automatically as long as its
// field NAME stays consistent across the reset-baseline DEFAULTS, loadDrawer read-back,
// collectSettings write, and the live settings object. These locks stop a rename of any
// one leg from silently dropping the field from the reset/snapshot path.
ok("S4a DEFAULTS carries the streamSaveMs default (reset baseline includes it)", /\bstreamSaveMs:\s*3000\b/.test(src));
ok("S4b s-setdefault snapshots the ENTIRE settings object into sampling.default", /s-setdefault"[\s\S]{0,300}?store\.set\("sampling\.default",\s*JSON\.parse\(JSON\.stringify\(settings\)\)\)/.test(src));
// the SAME field name must appear on all legs; a rename on any one breaks the reset/snapshot chain.
ok("S4c streamSaveMs field name consistent across DEFAULTS + loadDrawer + collectSettings",
   /\bstreamSaveMs:\s*3000\b/.test(src) &&
   /\$\("s-streamsavems"\)\.value = \(\+s\.streamSaveMs/.test(src) &&
   /streamSaveMs: \(function \(\) \{ const v = Math\.round\(\+\(\$\("s-streamsavems"\)\.value\)\)/.test(src));
// DECOY: if s-setdefault were changed to a per-field whitelist that OMITS streamSaveMs,
// S4b flips red -> proves the snapshot really is the whole settings object (load-bearing),
// i.e. streamSaveMs rides the snapshot only because it is a settings member.
const decoyWhitelist = src.replace(/store\.set\("sampling\.default",\s*JSON\.parse\(JSON\.stringify\(settings\)\)\)/, 'store.set("sampling.default", { temp: 1, topp: 1 })');
ok("S4-decoy whitelist snapshot (no whole-object) fails S4b (load-bearing)",
   decoyWhitelist !== src && !/s-setdefault"[\s\S]{0,300}?store\.set\("sampling\.default",\s*JSON\.parse\(JSON\.stringify\(settings\)\)\)/.test(decoyWhitelist));

console.log(fails === 0 ? "STREAMSAVE: ALL GREEN" : "STREAMSAVE: " + fails + " FAILS");
process.exit(fails === 0 ? 0 : 1);
