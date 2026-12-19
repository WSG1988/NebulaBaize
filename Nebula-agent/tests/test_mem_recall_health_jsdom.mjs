/* Runtime contract test for the memory-panel "recall health" readout (2026-12-19).
 *
 * The panel surfaces semantic.db hit-rate / library-age / cold-archive-candidate count on the
 * knowledge-base card summary line, sourced from GET /api/mem-recall-health (which reuses the
 * SAME pure audit_health the monthly tools/mem_recall_audit.py probe runs -- single source of truth).
 * This jsdom gate drives the REAL loadRecallHealth + renderKbCard and asserts:
 *   T1  loadRecallHealth() fetches api/mem-recall-health and writes d.health into memRecallHealth
 *   T2  an offline/failed fetch keeps the PRIOR readout (never nulled)
 *   T3  renderKbCard paints the hit-rate readout onto #mem-kb-sum when memRecallHealth is real
 *   T4  DECOY: with memRecallHealth null, the health readout is NOT painted (guard load-bearing)
 *   T5  DECOY: zero-item stats also suppress the readout (no '0%' noise)
 *
 * Boots i18n + app_utils + app_calc + app.js exactly like test_model_switcher.mjs; module-scoped
 * let/const (mcpInfo) is NOT reachable from a fresh win.eval, so renderKbCard + a mcpInfo setter are
 * exposed through ONE window.__api closure defined inside the boot eval (the codebase's own rule).
 *
 * Run: node tests/test_mem_recall_health_jsdom.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(path.resolve(HERE, ".."), "serve", "web");

const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const dom = new JSDOM(fs.readFileSync(path.join(WEB, "index.html"), "utf8"),
                      {url: "http://127.0.0.1:8766/", runScripts: "outside-only"});
const win = dom.window, doc = win.document;
win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
win.EventSource = class { constructor() {} close() {} addEventListener() {} };   // app boot opens a session SSE; stub it absent
win.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; }});
if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
win.confirm = () => true;
win.localStorage.setItem("strata.lang", "en");

const HEALTH = {ok: true, semantic_items: 18048, usage_sem_records: 2840, overlap: 2809,
  hit_rate_pct: 15.6, never_hit: 15239, never_recent_created: 6973, never_old_candidates: 0,
  hit_recent: 2809, hit_mid: 0, hit_old: 0, hit_ancient: 0,
  lib_age_days: {median: 31, p90: 56, max: 63}, cutoff_days: 90};

let healthBody = {ok: true, health: HEALTH};
let healthShouldThrow = false;
win.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes("mem-recall-health")) {
    if (healthShouldThrow) throw new Error("offline gateway");
    return {ok: true, status: 200, json: async () => healthBody};
  }
  // mcp/call & everything else: renderKbCard awaits mcpTxt("memory","sources") -> return a real
  // string-shaped MCP result so the KB card has one source row (the health block runs BEFORE the
  // empty-rows short-circuit anyway, so this only affects the surrounding rows list).
  return {ok: true, status: 200, json: async () => ({content: "kb-demo: 3 chunks"})};
};

let code = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n" +
  fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n" +
  fs.readFileSync(path.join(WEB, "app.js"), "utf8");
// Expose the module-scope fns / mcpInfo through ONE closure (same realm as app.js). loadRecallHealth
// is a top-level function (reachable), but mcpInfo is a module-scope `let` -> must come from here.
code += `
;window.__api = {
  loadRecallHealth,
  renderKbCard,
  setTools: (t) => { mcpInfo.tools = t; },
  getMcp: () => mcpInfo,
};`;
// eval i18n FIRST (defines window.i18n / t), then the app code in ONE eval so __api sees module scope.
win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
win.eval(code);
const api = win.__api;

console.log("\n=== T1: loadRecallHealth fetches api/mem-recall-health and stores d.health ===");
check("memRecallHealth starts null (top-level var reachable on win)", win.memRecallHealth === null, JSON.stringify(win.memRecallHealth));
let sawHealthFetch = false;
const origFetch = win.fetch;
win.fetch = async (url, opts) => { if (String(url).includes("mem-recall-health")) sawHealthFetch = true; return origFetch(url, opts); };
const got = await api.loadRecallHealth();
check("the endpoint was fetched", sawHealthFetch);
check("d.health landed in memRecallHealth", win.memRecallHealth && win.memRecallHealth.hit_rate_pct === 15.6,
      JSON.stringify(win.memRecallHealth && win.memRecallHealth.hit_rate_pct));
check("the function returns the same object", got && got.semantic_items === 18048);

console.log("\n=== T2: a failed/offline fetch keeps the PRIOR readout (never nulls it) ===");
win.memRecallHealth = HEALTH;
healthShouldThrow = true;
await api.loadRecallHealth();
check("offline keeps the prior readout (non-null)", win.memRecallHealth && win.memRecallHealth.hit_rate_pct === 15.6);
healthShouldThrow = false;

console.log("\n=== T3: renderKbCard paints the hit-rate readout onto #mem-kb-sum ===");
win.memRecallHealth = HEALTH;
api.setTools([{name: "sources"}]);   // pass the KB card's mcp guard (module-scope mcpInfo via __api closure)
await api.renderKbCard();
const sumTxt = (doc.getElementById("mem-kb-sum") || {}).textContent || "";
check("#mem-kb-sum got the recall-health readout (rate 15.6 / age 31)",
      /15\.6/.test(sumTxt) && /Recall health/i.test(sumTxt), JSON.stringify(sumTxt.slice(0, 90)));

console.log("\n=== T4: DECOY -- null readout paints NO health line ===");
win.memRecallHealth = null;
await api.renderKbCard();
const sumNull = (doc.getElementById("mem-kb-sum") || {}).textContent || "";
check("with memRecallHealth null, the readout is absent (guard is load-bearing)",
      !/Recall health/i.test(sumNull) && !/15\.6/.test(sumNull), JSON.stringify(sumNull.slice(0, 90)));

console.log("\n=== T5: DECOY -- zero-item stats suppress the readout ===");
win.memRecallHealth = {ok: true, semantic_items: 0, hit_rate_pct: 0, never_old_candidates: 0, lib_age_days: {median: 0}};
await api.renderKbCard();
const sumZero = (doc.getElementById("mem-kb-sum") || {}).textContent || "";
check("with semantic_items 0, no '0%' noise line", !/Recall health/i.test(sumZero));

console.log("");
if (FAILURES.length) {
  console.log(`MEM-RECALL-HEALTH: ${FAILURES.length} FAILED`);
  FAILURES.forEach((f) => console.log("  - " + f));
} else {
  console.log("MEM-RECALL-HEALTH: ALL PASSED");
}
process.exit(FAILURES.length ? 1 : 0);
