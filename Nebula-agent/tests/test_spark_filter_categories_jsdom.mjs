/* [四分类 2026-12-18] Regression for promoting 未执行/已执行 to FIRST-CLASS filter categories.
 * The filter bar must carry [★常用][未执行][已执行][全部] as siblings; clicking 未执行 shows
 * only unexecuted notes, clicking 已执行 shows only executed notes; a single-state category
 * renders a FLAT list (no group headers). A DECOY asserts the two new sparkVisible branches
 * are load-bearing (static anchors present).
 *
 * Reuses the real index.html + i18n.js + app_utils/app_calc/app_core/app.js boot (same as
 * test_spark_favfilter_jsdom.mjs).
 *
 * Run: node tests/test_spark_filter_categories_jsdom.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");

const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

function boot() {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, media: "", onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
  if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
  if (typeof win.cancelAnimationFrame !== "function") win.cancelAnimationFrame = (id) => clearTimeout(id);
  win.localStorage.setItem("strata.lang", "en");
  win.localStorage.removeItem("strata.spark");
  win.localStorage.removeItem("strata.chat");
  win.fetch = async () => ({ ok: true, status: 200, json: async () => ({}) });
  win.confirm = () => true;
  const i18nCode = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
  const appCode = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n"
    + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n"
    + fs.readFileSync(path.join(WEB, "app_core.js"), "utf8") + "\n"
    + fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  win.eval(i18nCode + "\n;\n" + appCode + "\n;window.__store = store;\n");
  return { win, doc: win.document };
}

const main = async () => {
  console.log("=== 四分类 filter categories regression ===");
  const { win, doc } = boot();
  const $ = (s) => doc.querySelector(s);
  const sparks = () => win.__store.get("spark", []);
  const byText = (t) => sparks().find((s) => s.text === t);
  await new Promise((r) => setTimeout(r, 60));
  $("#tab-btn-spark").click();
  const addSpark = (text) => { $("#spark-add-input").textContent = text; $("#spark-add-input").dispatchEvent(new win.Event("input", { bubbles: true })); $("#spark-add-btn").click(); };

  // Build 4 notes; mark 2 as executed by stamping executedAt.
  addSpark("p-one"); addSpark("p-two"); addSpark("e-one"); addSpark("e-two");
  await new Promise((r) => setTimeout(r, 30));
  let arr = sparks();
  const e1 = arr.find((s) => s.text === "e-one"), e2 = arr.find((s) => s.text === "e-two");
  win.__store.set("spark", arr.map((s) => (s.text === "e-one" || s.text === "e-two") ? { ...s, executedAt: Date.now() } : s));
  await new Promise((r) => setTimeout(r, 30));

  // C1: filter bar carries the four first-class categories in order.
  const chips = [...doc.querySelectorAll("#spark-filters .spark-filter")].map((c) => c.dataset.filter);
  check("C1 filter bar has __fav__,__pending__,__executed__,all in that order (first four)",
        chips.slice(0, 4).join(",") === "__fav__,__pending__,__executed__,all", `order=${chips.join(",")}`);

  // C2: clicking 未执行 shows ONLY the 2 unexecuted notes.
  const pendChip = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__pending__");
  pendChip.click();
  let vis = [...doc.querySelectorAll("#spark-list .spark-item")].map((n) => n.dataset.id);
  const pendIds = sparks().filter((s) => !s.executedAt).map((s) => s.id).sort();
  check("C2 未执行 filter shows exactly the 2 unexecuted notes", vis.slice().sort().join(",") === pendIds.join(","),
        `visible=${vis.length} expect=${pendIds.length}`);

  // C3: 未执行 category renders a FLAT list (no group headers).
  check("C3 未执行 category has no group headers (flat list)",
        doc.querySelectorAll("#spark-list .spark-group").length === 0,
        `groups=${doc.querySelectorAll("#spark-list .spark-group").length}`);

  // C4: clicking 已执行 shows ONLY the 2 executed notes.
  const execChip = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__executed__");
  execChip.click();
  vis = [...doc.querySelectorAll("#spark-list .spark-item")].map((n) => n.dataset.id);
  const execIds = sparks().filter((s) => s.executedAt).map((s) => s.id).sort();
  check("C4 已执行 filter shows exactly the 2 executed notes", vis.slice().sort().join(",") === execIds.join(","),
        `visible=${vis.length} expect=${execIds.length}`);

  // C5: 已执行 category also flat (no group headers).
  check("C5 已执行 category has no group headers (flat list)",
        doc.querySelectorAll("#spark-list .spark-group").length === 0);

  // C6 (DECOY / static anchors): the two new sparkVisible branches are present (load-bearing).
  const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  check("C6 sparkVisible has __pending__ branch (static anchor, fav-exclusive)",
        appSrc.indexOf('if (sparkFilter === "__pending__") return !sparkIsExecuted(s) && !s.fav;') !== -1);
  check("C6 sparkVisible has __executed__ branch (static anchor, fav-exclusive)",
        appSrc.indexOf('if (sparkFilter === "__executed__") return sparkIsExecuted(s) && !s.fav;') !== -1);

  // C7: switching to 全部 restores all 4.
  const allChip = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "all");
  allChip.click();
  const allVis = doc.querySelectorAll("#spark-list .spark-item").length;
  check("C7 全部 restores all 4 notes", allVis === 4, `visible=${allVis}`);

  // C8 [常用独占 2026-12-18] a 常用 note graduates OUT of 未执行/已执行: it shows
  // ONLY in 常用 (and in 全部, which stays the full superset). Mark one unexecuted
  // note as 常用, then assert it is absent from 未执行 and present in 常用.
  const pOne = sparks().find((s) => s.text === "p-one");
  win.__store.set("spark", sparks().map((s) => s.id === pOne.id ? { ...s, fav: true } : s));
  await new Promise((r) => setTimeout(r, 30));
  const pendChip2 = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__pending__");
  pendChip2.click();
  const visPend2 = [...doc.querySelectorAll("#spark-list .spark-item")].map((n) => n.dataset.id);
  check("C8 常用 note is ABSENT from 未执行 (graduated out)",
        !visPend2.includes(pOne.id), `pOne=${pOne.id} in 未执行=${visPend2.includes(pOne.id)}`);
  const favChip = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__fav__");
  favChip.click();
  const visFav = [...doc.querySelectorAll("#spark-list .spark-item")].map((n) => n.dataset.id);
  check("C8 常用 note IS present in 常用", visFav.includes(pOne.id), `visFav=${visFav.join(",")}`);

  console.log();
  if (FAILURES.length) {
    console.log(`FAILED (${FAILURES.length}):`);
    for (const f of FAILURES) console.log("  - " + f);
    process.exit(1);
  }
  console.log("SPARK FILTER CATEGORIES TESTS PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });
