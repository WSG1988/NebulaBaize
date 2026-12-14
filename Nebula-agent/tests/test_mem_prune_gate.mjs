/* A cold-eviction GATE behavioural probe (grab-closure). Take the REAL opt-in gate block from
   app.js — `if (store !== "rules" && __SS().memAutoPrune) { ...pruneColdStore... }` — rebuild it
   as an AsyncFunction with every free variable injected, then flip ONE variable (memAutoPrune) and
   count how many times pruneColdStore is called. Proves the block is INERT (0 calls) at the shipped
   default memAutoPrune=false, and that store==="rules" is rejected even when the flag is ON.
   The single-variable flip (0 vs 1 calls) is the load-bearing differential.
   Run as *.mjs under run_tests. exit 0 = green. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const APPJS = path.join(ROOT, "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const app = fs.readFileSync(APPJS, "utf8");
const opener = 'if (store !== "rules" && __SS().memAutoPrune) {';
const oi = app.indexOf(opener);
ok(oi >= 0, "gate opener found in app.js");
if (oi < 0) { console.log("\nMEM-PRUNE-GATE: FAIL (no gate)"); process.exit(1); }
let i = app.indexOf("{", oi), depth = 0, end = -1;
for (; i < app.length; i++) { const ch = app[i]; if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } } }
const inner = app.slice(oi, end + 1);
ok(/pruneColdStore\(/.test(inner), "gate block really calls pruneColdStore");
ok(/memAutoPrune:\s*false/.test(app), "DEFAULTS keeps memAutoPrune: false (opt-in)");

const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;

async function runOnce({ memAutoPrune, store }) {
  let calls = 0;
  const deps = {
    store,
    __SS: () => ({ memAutoPrune }),
    pruneColdStore: async () => { calls++; return { changed: true, archived: 2 }; },
    base: "E:/ws", currentGroup: null,
    cfg: { maxPerTurn: 5, maxChars: 4000, title: "知识" },
    fsRead: async () => "a\nb\nc\n",
    storePath: () => "PATH", storeMaxLines: () => 50,
    mergeMemoryInto: async () => ({ added: ["x"] }),
    appendMemoryAudit: async () => {},
    undoAutoMemory: async () => {},
    restoreCompaction: async () => {},           // gate's toast undo callback
    toast: () => {}, t: (k, o) => k,
    fresh: ["a new entry line"],
  };
  const argNames = Object.keys(deps);
  const argVals = Object.keys(deps).map((k) => deps[k]);
  const fn = new AsyncFn(...argNames, "for (const _z of [0]) {" + inner + "}");
  await fn.apply(null, argVals);
  return calls;
}

(async () => {
  const offCalls = await runOnce({ memAutoPrune: false, store: "knowledge" });
  ok(offCalls === 0, "G1 default OFF: pruneColdStore NOT called (calls=" + offCalls + ") -> eviction chain is inert");
  const onCalls = await runOnce({ memAutoPrune: true, store: "knowledge" });
  ok(onCalls === 1, "G2 ON: pruneColdStore called once (calls=" + onCalls + ") -> the flip is load-bearing");
  const rulesOn = await runOnce({ memAutoPrune: true, store: "rules" });
  ok(rulesOn === 0, "G3 rules store: pruneColdStore NOT called even when ON (calls=" + rulesOn + ") -> rules double-reject");
  console.log("\nMEM-PRUNE-GATE:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})().catch((e) => { console.log("ERR", e && e.stack || e); process.exit(1); });
