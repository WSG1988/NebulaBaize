/* B cold-archive FRONTEND gate (jsdom + grab-closure). renderColdCard() and restoreColdEntry() are
   top-level async fns in app.js. renderColdCard is rebuilt as an AsyncFunction with its free vars
   ($, esc, t, activeSession, memColdStores) injected over a REAL jsdom DOM; feed a stubbed cold
   listing and assert one row per archived entry + a [data-cold-restore] button per entry + the sum.
   A DECOY drops the Restore-button markup so the button-count assertion flips red (load-bearing).
   Plus a static order lock on restoreColdEntry: the live-store re-append happens BEFORE the cold
   file is pruned (a restored line can never be stranded out of both places). And the index.html
   three-place sync (subtab + card both carry data-mem="cold"). Run under run_tests (jsdom). exit 0. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const APPJS = path.join(ROOT, "serve", "web", "app.js");
const IDX = path.join(ROOT, "serve", "web", "index.html");
const require = createRequire(path.resolve(ROOT, "serve/web/index.html"));
let jsdom; try { jsdom = require("jsdom"); } catch (e) { jsdom = require(path.join("C:/Users/sk/.workbuddy/binaries/node/workspace", "node_modules/jsdom")); }
const { JSDOM } = jsdom;

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const app = fs.readFileSync(APPJS, "utf8");
function grab(name) {
  const di = app.indexOf("async function " + name + "(");
  if (di < 0) return null;
  let i = app.indexOf("{", di), depth = 0, end = -1;
  for (; i < app.length; i++) { const ch = app[i]; if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } } }
  return app.slice(di, end + 1);
}
const RC = grab("renderColdCard");
const RE = grab("restoreColdEntry");
ok(!!RC, "renderColdCard extracted");
ok(!!RE, "restoreColdEntry extracted");
if (!RC || !RE) { console.log("\nMEM-COLD-FRONTEND: FAIL (extract)"); process.exit(1); }

// static order lock: live-store re-append BEFORE cold-file prune
const liveWrite = RE.search(/await fsWrite\(\s*live\b/);
const coldWrite = RE.search(/await fsWrite\(\s*cold\b/);
ok(liveWrite >= 0 && coldWrite >= 0 && liveWrite < coldWrite,
   "restoreColdEntry writes the live store BEFORE pruning the cold file (never stranded in neither)");
ok(/\.includes\(text\)/.test(RE), "restoreColdEntry dedupes (never re-adds an existing live line)");
ok(!/store[^)]*===\s*"rules"/.test(RC), "renderColdCard has no rules branch (rules never archived)");
ok(/data-cold-trash/.test(RC), "static: renderColdCard emits a per-store [data-cold-trash] button (B send-to-bin)");
ok(/mem-cold-group__head/.test(RC), "static: renderColdCard wraps label + trash button in .mem-cold-group__head");

// jsdom DOM
const dom = new JSDOM(`<!doctype html><body>
  <div class="mem-tabpanel" data-mem="cold">
    <span id="mem-cold-sum"></span>
    <div id="mem-cold-lines"></div>
  </div></body>`);
const doc = dom.window.document;
const $ = (id) => doc.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = (k, o) => k.replace(/\{(\w+)\}/g, (_, key) => (o && o[key] != null ? o[key] : ""));
const listing = [
  { store: "knowledge", count: 2, entries: [{ stamp: "2026-12-14 13:00", text: "冷甲" }, { stamp: "2026-12-14 13:01", text: "冷乙" }] },
  { store: "experience", count: 1, entries: [{ stamp: "2026-12-14 13:02", text: "冷丙" }] },
];
const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;

// Replace the network call (await loadMemCold(base)) with a direct assignment to the injected
// memColdStores binding so the extracted body reads the fixture listing verbatim.
function buildBody(rcSrc) {
  return rcSrc
    .replace("await loadMemCold(base);", "memColdStores = fn_stores;")
    .replace("async function renderColdCard()", "async function _rc()")
    .replace(/^async function renderColdCard\b[^{]*/, "async function _rc()");
}
async function execRC(src) {
  $("mem-cold-lines").innerHTML = ""; $("mem-cold-sum").textContent = "";
  const body = buildBody(src) + "\n; await _rc();";
  const f = new AsyncFn("$", "esc", "t", "activeSession", "memColdStores", "fn_stores", body);
  await f($, esc, t, () => ({ workspace: ROOT + "/" }), null, listing);
}

(async () => {
  await execRC(RC);
  const texts = [...$("mem-cold-lines").querySelectorAll(".kb-source__name")].map((n) => n.getAttribute("title"));
  ok(texts.includes("冷甲") && texts.includes("冷乙") && texts.includes("冷丙"),
     "all 3 archived entries rendered: " + JSON.stringify(texts));
  const btns = $("mem-cold-lines").querySelectorAll("[data-cold-restore]");
  ok(btns.length === 3, "one Restore button per entry (got " + btns.length + ")");
  ok(btns[0] && btns[0].dataset.coldStore === "knowledge" && btns[0].dataset.coldText === "冷甲",
     "Restore button carries store + text");
  ok(/3/.test($("mem-cold-sum").textContent || "") || /mem\.cold\.count/.test($("mem-cold-sum").textContent || ""),
     "sum shows total 3 (" + $("mem-cold-sum").textContent + ")");

  // B send-to-bin: one [data-cold-trash] per store group header, carrying that store key.
  const trashBtns = $("mem-cold-lines").querySelectorAll("[data-cold-trash]");
  ok(trashBtns.length === 2, "one Send-to-bin button per store group (got " + trashBtns.length + ")");
  const tStores = [...trashBtns].map((b) => b.dataset.coldStore).sort();
  ok(JSON.stringify(tStores) === JSON.stringify(["experience","knowledge"]),
     "Send-to-bin buttons carry the right store keys: " + JSON.stringify(tStores));

  // DECOY: strip data-cold-trash -> the send-to-bin buttons vanish (load-bearing for the B action).
  await execRC(RC.replace(/data-cold-trash="1"/g, 'data-xtrash="1"'));
  ok($("mem-cold-lines").querySelectorAll("[data-cold-trash]").length === 0,
     "DECOY stripping data-cold-trash removes all Send-to-bin buttons");
  await execRC(RC);

  // DECOY: strip the data-cold-restore attr -> button count drops to 0
  await execRC(RC.replace(/data-cold-restore="1"/g, 'data-xcold="1"'));
  const decoyBtns = $("mem-cold-lines").querySelectorAll("[data-cold-restore]").length;
  ok(decoyBtns === 0, "DECOY stripping data-cold-restore removes all Restore buttons (" + decoyBtns + ")");

  // index.html three-place sync
  const idx = fs.readFileSync(IDX, "utf8");
  ok(/class="mem-subtab"[^>]*data-mem="cold"/.test(idx), "index.html has the cold subtab button");
  ok(/class="st-card mem-tabpanel" data-mem="cold"/.test(idx), "index.html has the cold card");

  console.log("\nMEM-COLD-FRONTEND:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})().catch((e) => { console.log("ERR", e && e.stack || e); process.exit(1); });
