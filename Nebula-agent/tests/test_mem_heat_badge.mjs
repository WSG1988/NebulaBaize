/* B heat-badge gate (display-only): prove memLineHeat scores a matched-and-fresh line HOT,
   a never-recalled line COLD/untracked, and a time-stale line COLD (load-bearing decay);
   DECOY: empty usage -> everything untracked. Plus static locks that renderStoreLines
   renders the badge as a SIBLING of .kb-source (so memTranslateFill's textContent rewrite
   can't erase it), calls memLineHeat(rowText), and emits hot+cold class variants.
   Run: node tests/test_mem_heat_badge.mjs (0=green).
   memLineHeat is a pure function in app_utils.js (no DOM) -> eval it in sloppy mode. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUTIL = path.join(ROOT, "serve", "web", "app_utils.js");
const APPJS = path.join(ROOT, "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

// boot app_utils.js sloppy (strip use strict so top-level function decls land in scope)
let src = fs.readFileSync(AUTIL, "utf8").replace(/"use strict";?/, "");
const box = new Function(src + "; return { memLineHeat, _memNormText, _memMatchedRecs, _memRecScore, MEM_HOT_SCORE };")();
const { memLineHeat, MEM_HOT_SCORE } = box;
ok(typeof memLineHeat === "function", "memLineHeat is a function");

const nowS = Date.now() / 1000;
const LINE = "完全相同的这行记忆文本内容测试ABCdefghijklmnop";

// T1: a fresh, heavily-recalled line that matches a ledger record -> HOT
const usageHot = { "sem:1": { hits: 10, first_ts: nowS - 1, last_ts: nowS, t: LINE } };
const h1 = memLineHeat(LINE, usageHot, 12);
ok(h1.matched === true && h1.hot === true && h1.hits >= 10,
   "matched+fresh -> hot (score=" + h1.score.toFixed(2) + ")");

// T2: a line with NO matching record -> untracked/cold
const coldLine = "这条记忆内容从没被任何语义召回记录命中过ZZZqqqwww";
const h2 = memLineHeat(coldLine, usageHot, 12);
ok(h2.matched === false && h2.hot === false && h2.hits === 0, "no-match -> untracked/cold");

// T3: a matched but STALE (old) hit -> cold via time decay (load-bearing decay)
const usageStale = { "sem:2": { hits: 1, first_ts: nowS - 60 * 86400, last_ts: nowS - 60 * 86400, t: LINE } };
const h3 = memLineHeat(LINE, usageStale, 12);
ok(h3.matched === true && h3.hot === false,
   "matched but 60-day-stale -> cold via decay (score=" + h3.score.toFixed(3) + ")");

// DECOY: empty usage -> EVERYTHING untracked (guard is load-bearing, not decorative)
const decoy = memLineHeat(LINE, {}, 12);
ok(decoy.matched === false && decoy.hot === false, "DECOY: empty usage -> untracked (ledger removal flips hot->cold)");

// ---- static locks on app.js wiring ----
const app = fs.readFileSync(APPJS, "utf8");
ok(/function renderStoreLines\(/.test(app), "renderStoreLines defined");
ok(/renderStoreLines[\s\S]{0,1500}?memLineHeat\(rowText/.test(app), "renderStoreLines calls memLineHeat(rowText,...)");
const rowTpl = app.match(/return '<div class="mem-heat-item">'[\s\S]*?\.join\(""\)/);
ok(!!rowTpl, "row template uses the .mem-heat-item sibling wrapper");
if (rowTpl) {
  ok(rowTpl[0].indexOf("mem-heat-item") < rowTpl[0].indexOf("data-mem-src"),
     "badge wrapper precedes data-mem-src (badge OUTSIDE the translate-rewritten node)");
}
// hot/cold class strings live in the _hb ternary that PRECEDES the return line -> scan the
// whole renderStoreLines body (wider, still load-bearing).
const fnBody = (app.match(/async function renderStoreLines\([\s\S]*?\n}/) || [""])[0];
ok(/mem-heat-badge--hot/.test(fnBody) && /mem-heat-badge--cold/.test(fnBody),
   "renderStoreLines emits hot + cold badge class variants");
ok(/class="mem-heat-badge /.test(fnBody), "renderStoreLines emits a .mem-heat-badge span");

console.log("\nMEM-HEAT-BADGE:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
