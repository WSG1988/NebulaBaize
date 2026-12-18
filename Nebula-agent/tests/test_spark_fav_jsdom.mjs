/* [常用便签 2026-12-15] Regression for the "常用便签" (favourite notes) feature:
 * fav toggle on each note + a composer strip that pushes a note's content INTO #input
 * WITHOUT sending (empty -> fill, non-empty -> append), fav strip lists fav-only notes
 * sorted by favAt desc. Plus C-series CONTRACT locks for the A+ strip layout:
 * the fav list + label are FULL WIDTH (no 560px cap, no auto centering) and the
 * common-notes list sits ABOVE a collapsed "New note" jot box; drag order uses an
 * INDEPENDENT store key (spark.favOrder), kept fully separate from the note-list sort store.
 *
 * Reuses the real index.html + i18n.js + app_utils/app_calc/app_core/app.js boot from
 * test_spark.mjs. Asserts real handlers, plus DECOY differentials that must flip RED.
 *
 * Run: node tests/test_spark_fav_jsdom.mjs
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
  win.eval(i18nCode + "\n;\n" + appCode + "\n;window.__favStore = store;\n");
  return { win, doc: win.document, calls };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// dispatch a drag-family event with a dataTransfer shim so the production
// delegation (closest-based) fires identically to a real browser.
function fire(win, node, type) {
  const ev = new win.Event(type, { bubbles: true, cancelable: true });
  ev.dataTransfer = { effectAllowed: "", dropEffect: "", setData() {}, getData() { return ""; } };
  node.dispatchEvent(ev);
  return ev;
}

const main = async () => {
  console.log("=== 常用便签 (favourite notes) regression ===");
  const { win, doc, calls } = boot();
  const $ = (s) => doc.querySelector(s);
  const stored = () => JSON.parse(win.localStorage.getItem("strata.spark") || "[]");
  await sleep(40);
  $("#tab-btn-spark").click();
  const addSpark = (text) => { $("#spark-add-input").textContent = text; $("#spark-add-btn").click(); };

  // T1: every note card carries a fav toggle button.
  addSpark("note A");
  addSpark("note B");
  check("T1 fav toggle button on each card", doc.querySelectorAll("#spark-list .spark-item .spark-fav").length === 2,
        `n=${doc.querySelectorAll("#spark-list .spark-item .spark-fav").length}`);

  // T2: toggle fav ON persists fav=true + favAt, button shows cancel/is-fav.
  const firstId = stored()[0].id;            // note B (unshift newest)
  doc.querySelector(`#spark-list .spark-item[data-id="${firstId}"] .spark-fav`).click();
  let sB = stored().find((s) => s.id === firstId);
  check("T2 fav persisted true", sB.fav === true, `fav=${sB.fav}`);
  check("T2 favAt set when favourited", typeof sB.favAt === "number" && sB.favAt > 0, `favAt=${sB.favAt}`);
  check("T2 button reflects fav state (is-fav)", !!doc.querySelector(`#spark-list .spark-item[data-id="${firstId}"] .spark-fav.is-fav`));

  // T3: toggle OFF clears fav.
  doc.querySelector(`#spark-list .spark-item[data-id="${firstId}"] .spark-fav.is-fav`).click();
  sB = stored().find((s) => s.id === firstId);
  check("T3 un-fav persisted false", sB.fav === false && sB.favAt === null, `fav=${sB.fav} favAt=${sB.favAt}`);

  // T4: fav strip lists ONLY favourited notes (DECOY: unfaved must be absent).
  addSpark("note B");                         // re-add a fresh B (newest first) and favourite it
  const bId = stored()[0].id;
  doc.querySelector(`#spark-list .spark-item[data-id="${bId}"] .spark-fav`).click();
  // favourite note A too
  const aId = stored().find((s) => s.text === "note A").id;
  doc.querySelector(`#spark-list .spark-item[data-id="${aId}"] .spark-fav`).click();
  const favItems = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")];
  check("T4 fav strip lists exactly the 2 favourited", favItems.length === 2, `n=${favItems.length}`);
  check("T4 fav strip excludes nothing extra (every listed id is fav)",
        favItems.every((el) => stored().find((s) => s.id === el.dataset.id && s.fav)),
        `ids=${favItems.map((e) => e.dataset.id)}`);
  // DECOY: unfavourite A -> fav strip drops to 1.
  doc.querySelector(`#spark-list .spark-item[data-id="${aId}"] .spark-fav`).click();
  check("T4-DECOY unfav removes from fav strip (1 left)",
        doc.querySelectorAll("#spark-fav-list .spark-fav__item").length === 1,
        `n=${doc.querySelectorAll("#spark-fav-list .spark-fav__item").length}`);

  // T5: push into composer with EMPTY #input -> fills; NO chat request fired (no send).
  const chatBefore = calls.filter((c) => c.url.endsWith("v1/chat/completions")).length;
  const inp = $("#input");
  inp.textContent = "";
  const bId2 = doc.querySelector("#spark-fav-list .spark-fav__item").dataset.id;
  doc.querySelector(`#spark-fav-list .spark-fav__push[data-id="${bId2}"]`).click();
  check("T5 empty composer filled by push", (inp.textContent || "").includes("note B"), `text=${inp.textContent}`);
  check("T5 push did NOT send (no new chat request)",
        calls.filter((c) => c.url.endsWith("v1/chat/completions")).length === chatBefore,
        `delta=${calls.filter((c) => c.url.endsWith("v1/chat/completions")).length - chatBefore}`);

  // T6: non-empty composer -> append (never clobber what user typed).
  inp.textContent = "user draft";
  doc.querySelector(`#spark-fav-list .spark-fav__push[data-id="${bId2}"]`).click();
  check("T6 push appends, keeps user draft", (inp.textContent || "").startsWith("user draft") && (inp.textContent || "").includes("note B"), `text=${inp.textContent}`);

  // T7: fav strip order = favAt desc (most recent favourite first). Favourite A after B.
  doc.querySelector(`#spark-list .spark-item[data-id="${aId}"] .spark-fav`).click();   // fav A (newest favAt)
  const order = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")].map((el) => el.dataset.id);
  check("T7 fav strip sorts favAt desc (A first)", order[0] === aId, `order=${order}`);

  // T8: drag-reorder the fav strip OVERRIDES the favAt default and persists.
  let itemA = doc.querySelector(`#spark-fav-list .spark-fav__item[data-id="${aId}"]`);
  let itemB = doc.querySelector(`#spark-fav-list .spark-fav__item[data-id="${bId}"]`);
  check("T8 fav items draggable", itemA.getAttribute("draggable") === "true" && !!itemA.querySelector(".spark-fav__grip"),
        `a=${itemA.getAttribute("draggable")} grip=${!!itemA.querySelector(".spark-fav__grip")}`);
  fire(win, itemA, "dragstart");
  fire(win, itemB, "dragover");
  fire(win, itemB, "drop");
  let order2 = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")].map((el) => el.dataset.id);
  check("T8 drag A onto B puts B first (override)", order2[0] === bId, `order=${order2}`);
  // DECOY: an explicit re-render reads the persisted order back from the store (not in-memory only).
  win.eval("renderSparkFavStrip();");
  let order3 = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")].map((el) => el.dataset.id);
  check("T8-DECOY re-render keeps custom order (persisted through store)", order3[0] === bId, `order=${order3}`);
  // DECOY 2: un-favourite B now that favOrder has B first -> favOrder drops B, order stays clean.
  doc.querySelector(`#spark-list .spark-item[data-id="${bId}"] .spark-fav`).click();
  let order4 = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")].map((el) => el.dataset.id);
  check("T8-DECOY2 unfav removes B from list AND favOrder (A sole, no ghost)",
        order4.length === 1 && order4[0] === aId, `order=${order4}`);

  // T6b [spark-close 2026-12-18]: pushing a fav into the composer AUTO-CLOSES the strip --
  // the action already focused #input, so the strip must not keep blocking the chat view.
  // (After T8-DECOY2 only note A is still favoured, so push THAT one.)
  const stripEl = $("#spark-strip");
  stripEl.hidden = false;
  doc.querySelector(`#spark-fav-list .spark-fav__push[data-id="${aId}"]`).click();
  check("T6b push auto-closes the fav strip (strip.hidden===true)", stripEl.hidden === true, `hidden=${stripEl.hidden}`);

  // T6c [spark-close 2026-12-18]: sending a fav as a task AUTO-CLOSES the strip too.
  // addSpark makes a NON-sent spark, so executeSpark passes its !s.sent guard and fires.
  addSpark("send-close probe");
  const scId = stored()[0].id;
  doc.querySelector(`#spark-list .spark-item[data-id="${scId}"] .spark-fav`).click();
  stripEl.hidden = false;
  doc.querySelector(`#spark-fav-list .spark-fav__send[data-id="${scId}"]`).click();
  check("T6c send auto-closes the fav strip (strip.hidden===true)", stripEl.hidden === true, `hidden=${stripEl.hidden}`);

  // ---- C-series: contract locks (CSS centering + independent drag key) ----
  // Read the REAL app.css, normalize CRLF->LF so a needle never false-reds on
  // Windows line endings (app.css is CRLF).
  const css = fs.readFileSync(path.join(WEB, "app.css"), "utf8").replace(/\r\n/g, "\n");
  const listRule = (c) => (c.match(/\.spark-fav__list\s*\{([^}]*)\}/) || [])[1] || "";
  const labelRule = (c) => (c.match(/\.spark-fav__label\s*\{([^}]*)\}/) || [])[1] || "";
  // A+ (2026-12): the fav list + label are FULL WIDTH and left-aligned, flush with the
  // strip edges. (The old 560px auto-centered column left a misaligned gutter; A+ removed it.)
  const isFullWidth = (rule) => !/max-width\s*:/.test(rule) && !/margin:[^;]*\bauto\b/.test(rule);
  check("C1 .spark-fav__list is full width (no cap, no auto-centering)", isFullWidth(listRule(css)),
        `rule=${listRule(css)}`);
  check("C2 .spark-fav__label is full width (no cap, no auto-centering)", isFullWidth(labelRule(css)),
        `rule=${labelRule(css)}`);
  // DECOY: re-introducing a centered 560px cap (the pre-A+ form) must flip the full-width lock RED.
  const cssDecoy = css.replace(/\.spark-fav__list\s*\{[^}]*\}/, ".spark-fav__list{max-width:560px;margin:0 auto}");
  check("C-DECOY re-adding a centered 560px cap flips the full-width lock RED",
        !isFullWidth(listRule(cssDecoy)));

  // C4: A+ DOM structure -- the common-notes list precedes the collapsed jot box, and the
  // jot composer is collapsed by default (hidden). Locks the "fav-first + collapsed-jot" order.
  const htmlSrc = fs.readFileSync(path.join(WEB, "index.html"), "utf8").replace(/\r\n/g, "\n");
  const Q = String.fromCharCode(34);
  const iFav = htmlSrc.indexOf("id=" + Q + "spark-fav-list" + Q);
  const iAdd = htmlSrc.indexOf("id=" + Q + "spark-strip-addtoggle" + Q);
  check("C4 A+ order: fav list precedes the New-note button", iFav !== -1 && iAdd !== -1 && iFav < iAdd,
        `fav=${iFav} add=${iAdd}`);
  const compTag = (htmlSrc.match(/<div[^>]*id="spark-strip-composer"[^>]*>/) || [""])[0];
  check("C4 A+ jot composer is collapsed by default (hidden)", /\bhidden\b/.test(compTag),
        `tag=${compTag}`);

  // C3: fav-strip drag order persists to its OWN key, never the note-list sparkSortMode.
  const beforeSortMode = win.localStorage.getItem("sparkSortMode");
  let fi = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")];
  if (fi.length < 2) {
    addSpark("note C");
    const cId = stored().find((s) => s.text === "note C").id;
    doc.querySelector(`#spark-list .spark-item[data-id="${cId}"] .spark-fav`).click();
    fi = [...doc.querySelectorAll("#spark-fav-list .spark-fav__item")];
  }
  fire(win, fi[0], "dragstart");
  fire(win, fi[fi.length - 1], "dragover");
  fire(win, fi[fi.length - 1], "drop");
  const favOrderStored = win.__favStore.get("spark.favOrder", null);
  check("C3 drag wrote the independent spark.favOrder key",
        Array.isArray(favOrderStored) && favOrderStored.length >= 2,
        `favOrder=${JSON.stringify(favOrderStored)}`);
  check("C3 drag did NOT write the note-list sparkSortMode key (isolation)",
        win.localStorage.getItem("sparkSortMode") === beforeSortMode,
        `before=${beforeSortMode} after=${win.localStorage.getItem("sparkSortMode")}`);

  console.log();
  if (FAILURES.length) {
    console.log(`FAILED (${FAILURES.length}):`);
    for (const f of FAILURES) console.log("  - " + f);
    process.exit(1);
  }
  console.log("SPARK FAV TESTS PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });
