/* A opt-in cold-archive GATE differential. We extract the exact gate block from app.js
   (the `if (store !== "rules" && __SS().memAutoPrune) { ... }` around the compaction-fallback)
   and drive it as an AsyncFunction with every free variable injected. The single flipped
   variable is __SS().memAutoPrune. We count how many times pruneColdStore is CALLED.
   Proves: default OFF -> the whole eviction chain is inert (0 calls); ON -> 1 call; and the
   call-site store!=="rules" guard means rules never prunes even when ON. Run: node
   tests/test_mem_autoprune_gate.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APPJS = path.join(__dirname, "..", "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const src = fs.readFileSync(APPJS, "utf8");
const head = src.indexOf('if (store !== "rules" && __SS().memAutoPrune) {');
ok(head > 0, "gate block opening found");
let i = src.indexOf("{", head), depth = 0, end = -1;
for (let j = i; j < src.length; j++) {
  if (src[j] === "{") depth++;
  else if (src[j] === "}") { depth--; if (depth === 0) { end = j; break; } }
}
ok(end > 0, "gate block closing brace matched");
const block = src.slice(head, end + 1);
ok((block.match(/pruneColdStore\(/g) || []).length === 1, "gate has exactly one pruneColdStore call");

// Build ONE driver function with ALL free vars as parameters; the gate block's `continue` is
// legal inside the for-of. A `count` closure ref is passed as a param and incremented by the
// injected pruneColdStore stub.
const driver = new Function(
  "store", "__SS", "pruneColdStore", "base", "currentGroup", "cfg", "fsRead", "storePath",
  "toast", "t", "restoreCompaction", "mergeMemoryInto", "appendMemoryAudit", "undoAutoMemory",
  "fresh", "bump",
  `"use strict"; return (async () => {
     const storeMaxLines = () => 80;
     for (const __it of [0]) {
       ${block}
     }
   })();`
);

async function runGate(autoPrune, storeVal) {
  let n = 0;
  const bump = () => { n++; };
  await driver(
    storeVal,
    () => ({ memAutoPrune: autoPrune }),
    async () => { bump(); return { changed: false, archived: 0 }; },
    "BASE", "GROUP",
    { maxPerTurn: 3, maxChars: 9999, title: "T" },
    async () => "",
    () => "PATH",
    () => {}, () => "TEXT",
    async () => {},
    async () => ({ added: [] }),
    async () => {},
    () => {},
    [],
    bump
  );
  return n;
}

(async () => {
  ok(await runGate(false, "knowledge") === 0, "OFF: eviction chain inert, pruneColdStore 0 calls");
  ok(await runGate(true, "knowledge") === 1, "ON + knowledge: pruneColdStore 1 call");
  ok(await runGate(true, "rules") === 0, "ON + rules: call-site store!=='rules' guard rejects (0 calls)");

  console.log("\nMEM-AUTOPRUNE-GATE:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})();
