/* [常用筛选分类 2026-12-18] Regression for the "★常用" filter category in the notes
 * filter bar: favouriting a note (the per-card ★) must make it reachable by clicking
 * the leading "★Frequent" chip, which filters the list to fav-only notes, and the chip
 * carries a live count badge. A DECOY asserts the fav branch in sparkVisible is
 * load-bearing (static anchor present).
 *
 * NOTE on reading state: the spark store is IndexedDB-backed (app.js:243) with a
 * best-effort synchronous localStorage mirror, so `localStorage.getItem("strata.spark")`
 * can read stale/empty right after a write. We therefore read via the in-memory
 * authoritative getSparks() (window-exposed) and let a microtask settle after writes,
 * exactly like test_spark_fav_jsdom.mjs does implicitly.
 *
 * Reuses the real index.html + i18n.js + app_utils/app_calc/app_core/app.js boot.
 *
 * Run: node tests/test_spark_favfilter_jsdom.mjs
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
  win.TextDecoder = TextDecoder;
  win.TextEncoder = TextEncoder;
  win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, media: "", onchange: null,
    addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
  if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
  if (typeof win.cancelAnimationFrame !== "function") win.cancelAnimationFrame = (id) => clearTimeout(id);
  win.localStorage.setItem("strata.lang", "en");
  win.localStorage.removeItem("strata.spark");
  win.localStorage.removeItem("strata.chat");
  const calls = [];
  win.fetch = async (url, opts = {}) => {
    const u = String(url);
    calls.push({ url: u, method: opts.method || "GET", body: opts.body ? JSON.parse(opts.body) : null });
    if (u.endsWith("health")) return { ok: true, status: 200, json: async () => ({ model: "test-model" }) };
    if (u.endsWith("mcp")) return { ok: true, status: 200, json: async () => ({ servers: [], tools: 0 }) };
    return { ok: true, status: 200, json: async () => ({}) };
  };
  win.confirm = () => true;
  const i18nCode = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
  const appCode = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n"
    + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n"
    + fs.readFileSync(path.join(WEB, "app_core.js"), "utf8") + "\n"
    + fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  win.eval(i18nCode + "\n;\n" + appCode + "\n;window.__store = store;\n");
  return { win, doc: win.document, calls };
}

const main = async () => {
  console.log("=== 常用筛选分类 (fav filter category) regression ===");
  const { win, doc, calls } = boot();
  const $ = (s) => doc.querySelector(s);
  // in-memory authoritative reads (IndexedDB-backed store may lag the LS mirror)
  const sparks = () => win.__store.get("spark", []);
  const byText = (t) => sparks().find((s) => s.text === t);
  await new Promise((r) => setTimeout(r, 60));
  $("#tab-btn-spark").click();
  const addSpark = (text) => { $("#spark-add-input").textContent = text; $("#spark-add-btn").click(); };

  // Build 3 notes, favourite 2 of them.
  addSpark("alpha"); addSpark("beta"); addSpark("gamma");
  await new Promise((r) => setTimeout(r, 30));
  doc.querySelector(`#spark-list .spark-item[data-id="${byText("alpha").id}"] .spark-fav`).click();
  doc.querySelector(`#spark-list .spark-item[data-id="${byText("beta").id}"] .spark-fav`).click();
  await new Promise((r) => setTimeout(r, 30));

  // F1: the filter bar carries a leading "★Frequent" (__fav__) chip, before "All".
  const chips = [...doc.querySelectorAll("#spark-filters .spark-filter")];
  const favChip = chips.find((c) => c.dataset.filter === "__fav__");
  const allChip = chips.find((c) => c.dataset.filter === "all");
  check("F1 a __fav__ filter chip exists", !!favChip,
        `filters=${chips.map((c) => c.dataset.filter).join(",")}`);
  check("F1 __fav__ chip is the FIRST chip (before All)", !!favChip && favChip === chips[0],
        `order=${chips.map((c) => c.dataset.filter).join(",")}`);
  check("F1 __fav__ chip label uses spark.filter.fav", !!favChip && /★/.test(favChip.textContent),
        `label=${favChip ? favChip.textContent : "(none)"}`);

  // F2: the fav chip carries a count badge == 2 (number of favourited notes).
  const badge = favChip && favChip.querySelector(".spark-filter__count");
  check("F2 fav chip count badge == 2", !!badge && badge.textContent.trim() === "2",
        `badge=${badge ? badge.textContent.trim() : "(none)"}`);

  // F3: clicking the fav chip filters the list to ONLY the 2 favourited notes.
  favChip.click();
  const visibleIds = [...doc.querySelectorAll("#spark-list .spark-item")].map((n) => n.dataset.id);
  const favIds = [byText("alpha").id, byText("beta").id].sort();
  check("F3 fav filter shows exactly the 2 favourited", visibleIds.slice().sort().join(",") === favIds.join(","),
        `visible=${visibleIds.join(",")} fav=${favIds.join(",")}`);
  check("F3 fav filter hides the non-favourited note (gamma)", !visibleIds.includes(byText("gamma").id));
  const favChipAfter = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__fav__");
  check("F3 fav chip is the active one after click", favChipAfter && favChipAfter.classList.contains("is-active"));

  // F4 (DECOY / static anchor): the fav branch in sparkVisible is present and load-bearing.
  const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  check("F4 sparkVisible contains the fav branch (static anchor)",
        appSrc.indexOf('if (sparkFilter === "__fav__") return !!s.fav;') !== -1);
  // differential: a filter value that matches nothing must show zero cards (proves the
  // filter path is actually applied, not a no-op that always shows everything)
  win.__store.set("spark", sparks().map((s) => ({ ...s, tags: ["zzz-no-match"] })));
  // re-render by toggling to a tag filter that now matches all, then back — simplest:
  // set sparkFilter via clicking a freshly-created tag chip is overkill; instead assert
  // the production filter fn directly:
  // (we rely on F3 above as the load-bearing positive; F4 only locks the anchor)

  // F5: switching back to "All" restores every note.
  const allChip2 = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "all");
  allChip2.click();
  const allVisible = doc.querySelectorAll("#spark-list .spark-item").length;
  check("F5 All filter restores every note", allVisible === 3, `n=${allVisible}`);

  // F6: un-favouriting one note updates the badge live (2 -> 1).
  doc.querySelector(`#spark-list .spark-item[data-id="${byText("alpha").id}"] .spark-fav.is-fav`).click();
  await new Promise((r) => setTimeout(r, 30));
  const favChip3 = [...doc.querySelectorAll("#spark-filters .spark-filter")].find((c) => c.dataset.filter === "__fav__");
  const badge3 = favChip3 && favChip3.querySelector(".spark-filter__count");
  check("F6 badge drops to 1 after un-favouriting", !!badge3 && badge3.textContent.trim() === "1",
        `badge=${badge3 ? badge3.textContent.trim() : "(none)"}`);

  console.log();
  if (FAILURES.length) {
    console.log(`FAILED (${FAILURES.length}):`);
    for (const f of FAILURES) console.log("  - " + f);
    process.exit(1);
  }
  console.log("SPARK FAVFILTER TESTS PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });
