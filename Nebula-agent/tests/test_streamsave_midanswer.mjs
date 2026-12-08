// test_streamsave_midanswer.mjs
// Runtime + static gate for the 2026-12 fix: persisting the in-flight round so a
// refresh/push mid-answer no longer drops the whole round (was: saveChat only ran
// at finalize). We extract the REAL throttle block from app.js (no hand-typed copy,
// so it cannot drift), run it against fake state, and assert:
//   R1  send() lands the just-sent user turn BEFORE streaming  (static)
//   R2  throttle block: first tick saves, a too-soon tick is suppressed, a far-apart
//       tick saves again, and a NON-active session never saves  (runtime, load-bearing)
//   R3  finally{} persists a partial answer even on abort  (static)
// A DECOY pass re-evaluates the block with the session guard REMOVED to prove the
// "non-active never saves" assertion is load-bearing (fix would otherwise write the
// wrong view's history).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = readFileSync(path.join(root, "serve", "web", "app.js"), "utf8").replace(/\r\n/g, "\n");

let fails = 0;
const ok = (name, cond) => { if (cond) console.log("PASS " + name); else { console.log("FAIL " + name); fails++; } };

// ---- R1: send() persists the just-sent user turn before streaming ----
const r1 = /renderAttachments\(\);\s*\n\s*saveChat\(\);\s*\/\/[^\n]*so a refresh\/push mid-answer still shows it[^\n]*\n\s*ceSetText\(\$\("input"\), ""\);[\s\S]{0,60}?await streamAssistant\(targetSession\);/;
ok("R1 send lands user turn before streamAssistant", r1.test(src));

// ---- R3: finally{} persists a partial answer even on abort ----
const r3 = /finally \{\s*\n\s*clearInterval\(liveTimer\);(?:\s*\/\/[^\n]*\n)+\s*if \(activeId === busy\.sessionId\) \{ try \{ saveChat\(\); \}/;
ok("R3 finally persists partial answer even on abort", r3.test(src));

// ---- R2 runtime: extract the real throttle block and run it ----
function extractThrottle(text) {
  const i = text.indexOf('if (activeId === busy.sessionId && Date.now() - _lastStreamSave > 3000)');
  if (i < 0) return null;
  let depth = 0, j = i;
  for (;; j++) {
    const ch = text[j];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) break; }
  }
  return text.slice(i, j + 1);
}
const block = extractThrottle(src);
ok("R2 throttle block extractable from app.js", !!block);

function runThrottle(code, { activeId, sessionId, now, last }) {
  const saves = [];
  const busy = { sessionId };
  // The real block reads/writes a module-scope `let _lastStreamSave`; we shadow it
  // as a function param so each case starts from a known `last`. The in-block
  // `_lastStreamSave = Date.now();` write only touches this local copy (harmless,
  // cases are independent).
  // eslint-disable-next-line no-new-func
  const fn = new Function(
    "activeId", "busy", "Date", "saveChat", "_lastStreamSave",
    "return (function () { " + code + " })();"
  );
  try {
    fn(activeId, busy, { now: () => now }, () => saves.push(1), last);
  } catch (e) { return { err: String(e) }; }
  return { saves };
}

if (block) {
  // First tick: 4s since last save, on the active session -> must save once
  const a = runThrottle(block, { activeId: "s1", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2a first far-apart tick saves", !!a.saves && a.saves.length === 1);
  // Too-soon tick (1s since last) -> suppressed
  const b = runThrottle(block, { activeId: "s1", sessionId: "s1", now: 7000, last: 6000 });
  ok("R2b too-soon tick suppressed (throttle holds)", !!b.saves && b.saves.length === 0);
  // User switched to another session mid-stream -> never writes the wrong view
  const c = runThrottle(block, { activeId: "s2", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2c non-active session never saves", !!c.saves && c.saves.length === 0);

  // DECOY: strip the session guard from the block -> the "non-active never saves"
  // assertion must flip red (proves that guard is load-bearing, not decoration).
  const decoy = block.replace("activeId === busy.sessionId && ", "");
  const d = runThrottle(decoy, { activeId: "s2", sessionId: "s1", now: 10000, last: 6000 });
  ok("R2-decoy guard removal makes non-active save (load-bearing proof)", !!d.saves && d.saves.length === 1);
}

console.log(fails === 0 ? "STREAMSAVE: ALL GREEN" : "STREAMSAVE: " + fails + " FAILS");
process.exit(fails === 0 ? 0 : 1);
