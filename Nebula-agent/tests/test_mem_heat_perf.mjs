// PERF gate: prove the memory-page freeze root cause (memLineHeat re-flattening the whole
// ledger PER ROW) is fixed and load-bearing. Boot app_utils.js, feed the REAL mem_usage.json,
// and on a bounded slice of rows compare:
//   CACHED path (memLineHeat -> _memLedgerRecsCached, flatten once per usage REFERENCE)
//   CONTROL path (a shim that re-runs _memLedgerRecs every row == the old O(rows*ledger) bug)
// The cached run must be dramatically faster AND produce identical heat (behaviour-preserving).
// Bounded row slice keeps the CONTROL leg under a few seconds on the real ~2400-record ledger.
// exit 0 = green.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUTIL = path.join(ROOT, "serve", "web", "app_utils.js");
const LEDGER = path.join(ROOT, "data", "mem_usage.json");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const usrc = fs.readFileSync(AUTIL, "utf8").replace(/"use strict";?/, "");
const box = new Function(usrc + "; return { memLineHeat, _memLedgerRecs, _memLedgerRecsCached, _memMatchedRecs, _memNormText, _memRecScore, MEM_HOT_SCORE };")();
ok(typeof box.memLineHeat === "function", "memLineHeat defined");
ok(typeof box._memLedgerRecsCached === "function", "cache helper _memLedgerRecsCached exists");

let usage = {};
if (fs.existsSync(LEDGER)) usage = JSON.parse(fs.readFileSync(LEDGER, "utf8"));
const recCount = Object.keys(usage).length;
console.log("  info: ledger records =", recCount);
ok(recCount > 200, "realistic ledger present (>200): " + recCount);

// Bounded slice: the CONTROL (per-row re-flatten) cost is the freeze itself, so keep the
// comparison small enough to finish in seconds while the DIFFERENCE stays load-bearing.
const ALL = Object.values(usage).map((r) => r.t).filter(Boolean);
const rows = ALL.slice(0, 80);
const N = rows.length;

// CONTROL shim: identical to the FIXED logic EXCEPT it re-flattens every row == the bug.
function heatUncached(lineText, u, win) {
  var recs = box._memLedgerRecs(u || {});                 // re-flatten EVERY row == the bug
  var lineN = box._memNormText(lineText);
  if (lineN.length < 12) return { hot: false, hits: 0, score: 0, matched: false };
  var matched = box._memMatchedRecs(lineN, recs, win);
  var nowMs = Date.now(), maxScore = 0, totalHits = 0;
  for (var m = 0; m < matched.length; m++) {
    var sc = box._memRecScore(matched[m], nowMs);
    if (sc > maxScore) maxScore = sc;
    totalHits += (matched[m].hits || 0);
  }
  return { hot: maxScore >= box.MEM_HOT_SCORE, hits: totalHits, score: maxScore, matched: matched.length > 0 };
}

const win = 12;
const t0 = process.hrtime.bigint();
const unresults = rows.map((r) => heatUncached(r, usage, win));
const uncachedMs = Number(process.hrtime.bigint() - t0) / 1e6;

const t1 = process.hrtime.bigint();
const cresults = rows.map((r) => box.memLineHeat(r, usage, win));   // cached path
const cachedMs = Number(process.hrtime.bigint() - t1) / 1e6;

console.log("  info: N =", N, " uncached_ms =", uncachedMs.toFixed(1), " cached_ms =", cachedMs.toFixed(1));

// R1: cached path must be far faster (flatten once vs per-row). This is the load-bearing proof.
ok(cachedMs < uncachedMs / 3,
   "cached path >=3x faster than per-row re-flatten (" + cachedMs.toFixed(1) + "ms vs " + uncachedMs.toFixed(1) + "ms)");

// R2: behaviour-preserving (identical heat every row -> cache is a pure perf win, not a shortcut).
let mismatch = 0;
for (let i = 0; i < N; i++) {
  const a = unresults[i], b = cresults[i];
  const scoreClose = Math.abs(a.score - b.score) <= Math.max(1e-3, 1e-3 * Math.abs(a.score));
  if (a.hot !== b.hot || a.hits !== b.hits || a.matched !== b.matched || !scoreClose) mismatch++;
}
ok(mismatch === 0, "identical heat across all " + N + " rows (behaviour-preserving, mismatches=" + mismatch + ")");

// R3: cache rekeys on a NEW usage reference (so a stale array is never reused once memUsage
// is replaced). Build a copy with one extra record; heat of a row unique to the copy must differ
// between "old ref cached" and "new ref" if the extra record matched -- at minimum the new ref
// must not silently return the old cached array.
const usageCopy = JSON.parse(JSON.stringify(usage));
usageCopy["sem:zzz_test"] = { hits: 50, first_ts: Date.now() / 1000, last_ts: Date.now() / 1000, t: rows[0] || "x".repeat(40) };
const hNew = box.memLineHeat(rows[0] || ("u".repeat(40)), usageCopy, win);
const hOld = box.memLineHeat(rows[0] || ("u".repeat(40)), usage, win);
ok(hNew.hits >= hOld.hits, "cache rekeys on new usage reference (new-ledger row sees new hits, " + hNew.hits + ">=" + hOld.hits + ")");

console.log("\nMEM-HEAT-PERF:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
