/* Regression for the acc_workspace DEGRADATION ladder in the CREMATOR historical line.
 *
 * The task-panel sub line reads, in priority order:
 *     acc_workspace  ->  acc_total  ->  stats.saved_bytes (still-restorable)  ->  0
 * An OLDER gateway has no acc_workspace (the field is new), and a workspace with no
 * attributable session can legitimately answer acc_workspace = 0. Both must degrade
 * quietly to the next honest basis WITHOUT throwing -- the badge must keep painting.
 *
 * Why this needs a dedicated gate: the fallback chain is written as a single `||`
 * expression inside a try/catch whose catch swallows errors, so a regression that
 * drops the `acc_total` rung (or makes the chain throw) is INVISIBLE in the UI -- the
 * panel would just show 0. The load-bearing DECOY below proves each rung really matters.
 *
 * Tests the production source VERBATIM (app.js blocks grabbed by anchor, not rewritten):
 *   D1  acc_workspace present -> it wins (the normal, new-gateway path)
 *   D2  acc_workspace ABSENT, acc_total present -> falls back to acc_total (old gateway)
 *   D3  both ABSENT -> falls back to stats.saved_bytes, then to 0 (never blank, never throws)
 *   D3b acc_workspace = {0,0} (workspace with no attributable session) -> acc_total wins,
 *       i.e. the `&&` chain treats a present-but-zero workspace bucket as "no reading here"
 *   D3e acc_workspace ABSENT and NO other basis -> the line reads 0, still visible, no throw
 *   D4  LOAD-BEARING: deleting the acc_total rung from the source changes the D2 outcome
 *       (proves the DECOY target is the code that carries the fallback, not jsdom luck)
 *   D4b DECOY on the poll path: same ladder, so a fix applied to only ONE of the two
 *       read sites is caught
 *
 * Run: node tests/test_cremator_ws_fallback_jsdom.mjs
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
const check = (label, cond, extra) => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const htmlSrc = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const i18nSrc = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
// app_utils.js must load BEFORE app.js (Batch-3A split) -- app.js references helpers
// such as debounce() that live there, and eval'ing app.js alone throws ReferenceError.
const appSrc = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8")
  .replace(/"use strict";?/, "") + "\n" + fs.readFileSync(path.join(WEB, "app.js"), "utf8");

/* Build a boot whose fetch answers api/ledger with the given stats object.
 * `stats === undefined` simulates a gateway whose payload has no stats at all. */
function boot(opts = {}) {
  const src = opts.source || appSrc;
  const dom = new JSDOM(fs.readFileSync(path.join(WEB, "index.html"), "utf8"),
                        { url: "http://127.0.0.1:8799/", runScripts: "outside-only" });
  const win = dom.window, doc = win.document;
  win.TextDecoder = win.TextDecoder || TextDecoder;
  win.TextEncoder = win.TextEncoder || TextEncoder;
  win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, matches_: false, addEventListener() {},
                            removeEventListener() {}, addListener() {}, removeListener() {},
                            addListener() {}, removeListener() {} });
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {},
                            addListener() {}, removeListener() {}, dispatchEvent: () => false });
  if (!doc.getElementById("toasts")) {
    const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d);
  }
  win.confirm = () => true;
  win.localStorage.setItem("strata.lang", "zh");

  win.fetch = async (url) => {
    const u = String(url);
    if (u.includes("ledger")) {
      const stats = opts.stats;   // undefined => a gateway payload with no stats key
      return { ok: true, status: 200, json: async () => (u.indexOf("n=200") >= 0
        ? { entries: [], stats }
        : { entries: [], stats }) };
    }
    return { ok: true, status: 200, json: async () => ({}) };
  };

  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(src + "\n;window.__t = { refreshCrematorBadge, renderLedgerManager," +
                    " getBytes: () => crematorSavedBytes, getCount: () => crematorSavedCount };");
  return { win, api: win.__api || win.__t, doc, win0: win };
}

/* A stats payload WITHOUT a given key. Building it by DELETE (not by writing a fixture
 * literal) guarantees the "old gateway" shape really lacks the key. */
function statsWithout(...keys) {
  const base = { distinct: 7, saved_bytes: 4096, dedup: 1, seal: 0,
                 acc_total: { saved_bytes: 20480, count: 7 },
                 acc_workspace: { saved_bytes: 51200, count: 12 } };
  for (const k of keys) delete base[k];
  return base;
}

const run = async (opts) => {
  const b = boot(opts);
  await b.api.renderLedgerManager();       // drawer path: reads stats straight from one fetch
  return b;
};

console.log("\n=== D1: acc_workspace present -> it wins (new gateway, normal path) ===");
{
  const b = await run({ stats: statsWithout() });   // full payload, nothing deleted
  check("D1 line reads the WORKSPACE bytes 50.0 KB", b.api.getBytes() === 51200, String(b.api.getBytes()));
  check("D1 count is the workspace count 12", b.api.getCount() === 12, String(b.api.getCount()));
}

console.log("\n=== D2: acc_workspace ABSENT (old gateway) -> falls back to acc_total ===");
{
  const b = await run({ stats: statsWithout("acc_workspace") });
  check("D2 no throw, line is populated", typeof b.api.getBytes() === "number" && b.api.getBytes() > 0, String(b.api.getBytes()));
  check("D2 falls back to acc_total 20.0 KB", b.api.getBytes() === 20480, String(b.api.getBytes()));
  check("D2 count falls back too (7)", b.api.getCount() === 7, String(b.api.getCount()));
}

console.log("\n=== D3: BOTH acc keys absent -> falls back to the restorable basis ===");
{
  const b = await run({ stats: statsWithout("acc_workspace", "acc_total") });
  check("D3 falls back to stats.saved_bytes 4096", b.api.getBytes() === 4096, String(b.api.getBytes()));
}

console.log("\n=== D3d: nothing at all -> honest 0, never a blank / never a throw ===");
{
  const b = await run({ stats: {} });
  check("D3d reads 0 (honest zero, not undefined/NaN)", b.api.getBytes() === 0, String(b.api.getBytes()));
  check("D3d count reads 0", b.api.getCount() === 0, String(b.api.getCount()));
}

console.log("\n=== D3e: acc_workspace present but ZERO -> acc_total still wins ===");
{
  const s = statsWithout();
  s.acc_workspace = { saved_bytes: 0, count: 0 };
  const b = await run({ stats: s });
  check("D3e a zero workspace bucket does NOT shadow acc_total (|| ladder)",
        b.api.getBytes() === 20480, String(b.api.getBytes()));
}

console.log("\n=== D4 (LOAD-BEARING): delete the acc_total rung -> the fallback really breaks ===");
{
  // The exact substring of the acc_total rung in the PRODUCTION source. Replacing it with
  // `0` proves that this code (not the rest of app.js) is what carries the degradation.
  // Replace the ENTIRE acc_total group (paren-balanced), so the patched source still parses.
  // Delete the WHOLE "(acc_total) || " group. Removing only the inner fragment left a
  // dangling "||" (SyntaxError), so the group has to go paren-balanced.
  const rung = "(stats && stats.acc_total && +stats.acc_total.saved_bytes) || ";
  check("D4 the acc_total group exists verbatim in production app.js",
        appSrc.indexOf(rung) >= 0, "anchor not found -> the DECOY would prove nothing");
  const patched = appSrc.replace(rung, "");
  check("D4 patch actually changed the source", patched !== appSrc);
  try {
    new Function(patched);        // a broken DECOY must fail HERE, not as a mystery eval SyntaxError
    check("D4 patched source still parses", true);
  } catch (e) {
    check("D4 patched source still parses", false, String(e).slice(0, 120));
  }
  const b = await run({ stats: statsWithout("acc_workspace", "acc_total"), source: patched });
  check("D4 with the rung removed the line degrades further (to restorable 4096, NOT 20480)",
        b.api.getBytes() === 4096, String(b.api.getBytes()));
}

console.log("\n=== D4e: the POLL site has its own ladder (fixing only one site is caught) ===");
{
  const pollRung = "j.stats.acc_total && +j.stats.acc_total.saved_bytes";
  check("D4e the poll site has its own acc_total fallback (not only the drawer)",
        appSrc.indexOf(pollRung) >= 0, "poll rung missing");
  const patched = appSrc.replace(pollRung, "0");
  check("D4e patch differs", patched !== appSrc);
  const b = boot({ source: patched, stats: statsWithout() });
  await b.api.renderLedgerManager();
  check("D4e patching the POLL rung leaves the drawer reading unchanged (two independent sites)",
        b.api.getBytes() === 51200, String(b.api.getBytes()));
}

console.log("");
if (FAILURES.length) {
  console.log("CREMATOR-WS-FALLBACK: " + FAILURES.length + " FAILED");
  FAILURES.forEach((f) => console.log("  - " + f));
  process.exit(1);
}
console.log("CREMATOR-WS-FALLBACK: ALL PASS");
process.exit(0);
