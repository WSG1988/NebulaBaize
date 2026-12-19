/* Regression lock for the CTRL+F5 English-flash bug (2026-12-19).
 *
 * ROOT CAUSE: i18n.js is an IIFE that only DEFINES + EXPOSES applyI18n; it never CALLED it.
 * The first-paint translation lived solely at app.js:14695 (boot end). index.html bakes English
 * fallback text into ~305 data-i18n nodes (e.g. #lang-select's label "Interface language"). On a
 * CTRL+F5 hard refresh the browser re-downloads all 7 <script src> tags (none deferred/versioned);
 * while app.js (520KB+) is still downloading/parsing -- or fails that round -- the UI sits in those
 * ENGLISH fallbacks. A later refresh lets app.js land and repaint Chinese. Hence "goes English,
 * need several refreshes to come back".
 *
 * FIX: i18n.js now translates the static markup ITSELF at the end of its IIFE (readyState-guarded),
 * so the first paint is Chinese even if app.js never runs. app.js's boot-end applyI18n() is kept
 * (idempotent). This gate proves the fix is load-bearing:
 *   T1  loading i18n.js ALONE (NO app.js) into index.html already translates an English-fallback
 *       node (#about.lang -> 界面语言)
 *   T2  DECOY: strip the new IIFE self-call block -> the same node stays in its English fallback
 *       (proves the self-call is exactly what fixes it, not something incidental)
 *   T3  window.i18n.lang defaults to zh when localStorage has no saved choice (sanity)
 *
 * Boots via jsdom runScripts:"outside-only" + win.eval(i18n.js only). DOM is parsed at construction.
 * Run: node tests/test_i18n_first_paint.mjs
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

const HTML = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const I18N = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
const ZH_LABEL = "界面语言";   // about.lang zh (read from the dict, not guessed)
const EN_FALLBACK = "Interface language"; // the static fallback baked into index.html

function boot(codeToEval) {
  const dom = new JSDOM(HTML, { url: "http://127.0.0.1:8767/", runScripts: "outside-only" });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
  w.localStorage.clear();  // no saved choice -> should default to zh
  w.eval(codeToEval);      // i18n.js ONLY -- app.js deliberately NOT loaded
  return w;
}
// Mirror real-browser timing: a body-end <script> runs while readyState is still
// "loading", so i18n.js registers a DOMContentLoaded listener; jsdom fires that event
// ~50ms after construction (probed). Await past it before asserting first-paint translation.
const settle = () => new Promise((r) => setTimeout(r, 80));

console.log("\n=== T1: i18n.js ALONE (no app.js) translates the English fallback to Chinese ===");
const w1 = boot(I18N);
await settle();
// find the #lang-select sibling label by its data-i18n key (stable contract: the about-card label)
const labelEl = w1.document.querySelector('label[for="lang-select"][data-i18n="about.lang"]');
const labelTxt = (labelEl && labelEl.textContent) || "";
check("the about.lang label exists in the DOM", !!labelEl);
check("after i18n.js self-translates, the label reads the CHINESE value",
      labelTxt === ZH_LABEL, JSON.stringify(labelTxt));
check("the English fallback is gone (proves applyI18n ran without app.js)",
      labelTxt !== EN_FALLBACK);

console.log("\n=== T3: with no saved choice, window.i18n.lang defaults to zh ===");
check("i18n.lang === 'zh' (DEFAULT_LANG honoured)", w1.i18n && w1.i18n.lang === "zh",
      JSON.stringify(w1.i18n && w1.i18n.lang));

console.log("\n=== T2: DECOY -- strip the IIFE self-call -> label stays in English fallback ===");
// Reverse our own insert: cut from the "// first-paint i18n" comment up to (exclusive of) "})();".
// head ends at "  };\r\n", after[...] starts at the comment; splice head + "})();" = original shape.
const cmt = "  // first-paint i18n";
const ci = I18N.indexOf(cmt);
const decoyCode = ci === -1 ? null : I18N.slice(0, ci) + I18N.slice(I18N.indexOf("})();", ci));
check("decoy code was produced (the fix marker is present in i18n.js)", ci !== -1);
const w2 = boot(decoyCode || I18N);
await settle();
const labelEl2 = w2.document.querySelector('label[for="lang-select"][data-i18n="about.lang"]');
const labelTxt2 = (labelEl2 && labelEl2.textContent) || "";
check("without the self-call, the label STAYS in the English fallback (self-call is load-bearing)",
      labelTxt2 === EN_FALLBACK, JSON.stringify(labelTxt2));

console.log("");
if (FAILURES.length) {
  console.log(`I18N-FIRST-PAINT: ${FAILURES.length} FAILED`);
  FAILURES.forEach((f) => console.log("  - " + f));
} else {
  console.log("I18N-FIRST-PAINT: ALL PASSED");
}
process.exit(FAILURES.length ? 1 : 0);
