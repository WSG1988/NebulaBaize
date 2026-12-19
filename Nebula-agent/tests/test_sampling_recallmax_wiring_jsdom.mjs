/* Regression gate for the sampling-drawer 召回条数上限 field (s-recallmax) — its four wirings.

The owner added a user-tunable "召回条数上限" (recall-max) number field in the sampling drawer
(commit fd8403c). The backend now AUTO-decides how many cross-workspace lessons to inject (build_recall_lines
auto-thresholds by score); top_k is only an upper bound. The drawer field feeds that upper bound. This
gate pins the four FRONT-END wirings so a later refactor can't silently drop one and turn the field
decorative:

  T1  factory: DEFAULTS.recallMax === 5 (the documented default).
  T2  hydrate  : loadDrawer(s) writes s.recallMax into #s-recallmax.value; 0 / missing -> fall back to 5.
  T3  save     : #s-apply's handler collects #s-recallmax.value into the live settings.recallMax (12 -> 12,
                 empty/garbage -> 5). settings is reassigned at the TOP of the handler, so we await it and
                 read __SS().recallMax even though later render calls may throw under jsdom.
  T4  body     : sendMessage injects body.strata_recall_max from __SS().recallMax (static source lock —
                 it reads the LIVE setting, NOT a hard-coded literal). Locked because sendMessage is a huge
                 network-bound routine impractical to invoke under jsdom.
  T5  decoy    : a settings-blind loadDrawer copy always writes "5"; the real one honours a non-default
                 value -> they DIVERGE, proving the hydrate read is load-bearing (the field is not decorative).

Run: node Nebula-agent/tests/test_sampling_recallmax_wiring_jsdom.mjs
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

const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const appCode = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
const dom = new JSDOM(html, { url: "http://127.0.0.1:8766/", runScripts: "outside-only" });
const win = dom.window;
win.TextDecoder = TextDecoder;
win.TextEncoder = TextEncoder;
win.AbortController = AbortController;
win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
if (typeof win.cancelAnimationFrame !== "function") win.cancelAnimationFrame = (id) => clearTimeout(id);
win.localStorage.setItem("strata.lang", "en");
win.fetch = async () => ({ ok: true, status: 200, json: async () => ({}), text: async () => "", headers: { get: () => null } });
if (typeof win.EventSource !== "function") { win.EventSource = function () { this.close = () => {}; this.addEventListener = () => {}; }; }

// All split front-end modules are CONCATENATED and eval'd ONCE so every top-level `const`/`function`
// shares one realm (loadDrawer -> sessionThink -> normThink in app_calc, AppState in app_core, etc.
// all resolve; a const from a SEPARATE win.eval would be script-scoped and invisible). Strip each file's
// leading "use strict" so it doesn't make the whole concatenated script strict (function declarations must
// still bind to window for the inline handlers / our __api refs).
const strip = (s) => s.replace(/"use strict";?/, "");
const ORDER = ["i18n.js", "app_core.js", "app_calc.js", "app_utils.js", "app.js"];
const parts = ORDER.filter((f) => fs.existsSync(path.join(WEB, f)))
  .map((f) => strip(fs.readFileSync(path.join(WEB, f), "utf8")));
let code = parts.join("\n") + `
;window.__api = {
  DEFAULTS,
  loadDrawer,
  getSettings: () => __SS(),
  setSettings: (s) => { settings = Object.assign({}, __SS(), s); },
};`;
win.eval(code);
const api = win.__api;
const $ = (id) => win.document.getElementById(id);

// ---- T1: factory default ----
console.log("\n=== T1. factory: DEFAULTS.recallMax === 5 ===");
check("DEFAULTS.recallMax === 5", api && api.DEFAULTS && api.DEFAULTS.recallMax === 5, "got " + (api && api.DEFAULTS && api.DEFAULTS.recallMax));
check("#s-recallmax exists in index.html", !!$("s-recallmax"));
{
  const el = $("s-recallmax");
  check("#s-recallmax type=number", el && el.getAttribute("type") === "number");
  check("#s-recallmax min=1", el && el.getAttribute("min") === "1");
  check("#s-recallmax default value=5", el && el.getAttribute("value") === "5", "got " + (el && el.getAttribute("value")));
}

// ---- T2: hydrate (loadDrawer writes the live setting into the input) ----
console.log("\n=== T2. hydrate: loadDrawer(s) -> #s-recallmax.value (0/missing -> 5) ===");
{
  api.loadDrawer({ recallMax: 8, thinking: "high" });
  check("loadDrawer({recallMax:8}) -> input '8'", $("s-recallmax").value === "8", "got " + JSON.stringify($("s-recallmax").value));
  api.loadDrawer({ recallMax: 0, thinking: "high" });
  check("loadDrawer({recallMax:0}) -> falls back to '5'", $("s-recallmax").value === "5", "got " + JSON.stringify($("s-recallmax").value));
  api.loadDrawer({ recallMax: undefined, thinking: "high" });
  check("loadDrawer({missing}) -> falls back to '5'", $("s-recallmax").value === "5", "got " + JSON.stringify($("s-recallmax").value));
  api.loadDrawer({ recallMax: 30, thinking: "high" });
  check("loadDrawer({recallMax:30}) -> input '30'", $("s-recallmax").value === "30", "got " + JSON.stringify($("s-recallmax").value));
}

// ---- T3: save (#s-apply handler collects the input into live settings.recallMax) ----
console.log("\n=== T3. save: #s-apply collects #s-recallmax -> settings.recallMax ===");
{
  api.setSettings({ recallMax: 5, thinking: "high" });   // reset to factory-ish
  $("s-recallmax").value = "12";
  const handler = $("s-apply") && $("s-apply").onclick;
  check("#s-apply has an onclick handler", typeof handler === "function");
  if (typeof handler === "function") {
    try { await handler.call($("s-apply")); } catch (e) { /* later render/network calls may throw under jsdom; settings already set at top */ }
    check("after apply with input '12' -> settings.recallMax === 12", api.getSettings().recallMax === 12, "got " + api.getSettings().recallMax);
  }
  // garbage input -> || 5 fallback
  $("s-recallmax").value = "";
  if (typeof handler === "function") {
    try { await handler.call($("s-apply")); } catch (e) {}
    check("after apply with EMPTY input -> settings.recallMax === 5", api.getSettings().recallMax === 5, "got " + api.getSettings().recallMax);
  }
}

// ---- T4: body injection (static lock: sendMessage reads the LIVE setting, not a literal) ----
console.log("\n=== T4. body: sendMessage injects body.strata_recall_max from __SS().recallMax (static) ===");
{
  const inject = /body\.strata_recall_max\s*=\s*\+\s*__SS\(\)\.recallMax\s*\|\|\s*5\s*;/.test(appCode);
  check("body.strata_recall_max = +__SS().recallMax || 5 present (reads LIVE setting)", inject);
  // decoy for this lock: a hard-coded literal would mean the field is decorative
  const hardcoded = /body\.strata_recall_max\s*=\s*5\s*;/.test(appCode);
  check("NOT hard-coded to a literal 5 (field not decorative)", !hardcoded);
}

// ---- T5: decoy differential (prove the hydrate read is load-bearing) ----
console.log("\n=== T5. decoy: settings-blind loadDrawer copy always writes 5 -> real diverges ===");
{
  const blindHydrate = (s) => { $("s-recallmax").value = "5"; };
  api.loadDrawer({ recallMax: 8, thinking: "high" });
  const realVal = $("s-recallmax").value;
  blindHydrate({ recallMax: 8, thinking: "high" });
  const blindVal = $("s-recallmax").value;
  check("real loadDrawer put '8' (honours setting)", realVal === "8", "got " + realVal);
  check("blind decoy put '5' (ignores setting)", blindVal === "5", "got " + blindVal);
  check("real DIVERGES from decoy (hydrate read is load-bearing)", realVal !== blindVal);
}

console.log("\n" + (FAILURES.length ? "SAMPLING-RECALLMAX-WIRING: " + FAILURES.length + " FAILED -> " + FAILURES.join(" | ") : "SAMPLING-RECALLMAX-WIRING: ALL PASSED"));
process.exit(FAILURES.length ? 1 : 0);
