/* Diff gate for the cross-workspace reference-session feature (ctxRefCrossWs, default OFF).
 *
 * Boots the real app.js (app_utils + app_calc + app.js legs, same boot shape as
 * test_model_switcher.mjs) and drives fillCtxRefSelect / ctxRefForSession directly.
 *
 *   A1  OFF (default): dropdown never lists the other-workspace session (no s3 option).
 *   A2  OFF: ctxRefForSession() returns "" for a cross-workspace ref (hard guard).
 *   A3  ON : the other-workspace session now appears (s3 option present).
 *   A4  ON : ctxRefForSession() injects the digest WITH the cross-workspace caveat
 *            header ("另一工作区") — proving both the body and the caveat.
 *   A5  same-workspace ref is byte-identical OFF vs ON (no regression for existing users).
 *   D1  DECOY: strip the caveat header from the source leg -> the caveat must vanish
 *            (proves the caveat text is load-bearing, not decoration).
 *   D2  DECOY: the same call flips from empty (OFF) to digest (ON) -> the guard is load-bearing.
 *
 * Run: node tests/test_ctxref_crossws_jsdom.mjs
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

const CROSS_HDR = "\u53e6\u4e00\u5de5\u4f5c\u533a";   // 另一工作区 (the caveat marker)

function boot(opts = {}) {
  const dom = new JSDOM(fs.readFileSync(path.join(WEB, "index.html"), "utf8"),
                        {url: "http://127.0.0.1/", runScripts: "outside-only"});
  const win = dom.window, doc = win.document;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; }});
  if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
  if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
  win.confirm = () => true;
  win.fetch = async () => ({ok: true, status: 200, json: async () => ({})});
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));

  let app = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  if (opts.stripCaveat) {
    // DECOY: break ONLY the cross-workspace caveat header (字面 \u for 「另一工作区」).
    app = app.replace('\\u6765\\u81ea\\u53e6\\u4e00\\u5de5\\u4f5c\\u533a', '\\u6765\\u81ea\\u81ea\\u81ea');
  }
  let code = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "")
    + "\n" + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8")
    + "\n" + app;
  code += `
;window.__api = {
  fillCtxRefSelect, ctxRefForSession, wsLabel,
  setSettings: (o) => { Object.assign(__SS(), o); },
  seed: (arr, active) => {
    sessions = arr;
    if (typeof AppState !== "undefined" && AppState.set) AppState.set("sessions", arr);
    activeId = active;
    if (typeof AppState !== "undefined" && AppState.set) AppState.set("activeId", active);
  },
};`;
  win.eval(code);
  return {win, doc, api: win.__api, $: (id) => doc.getElementById(id)};
}

function mkSessions() {
  // user messages use `text` (userText reads m.text); digest markers are ASCII.
  return [
    {id: "s1", workspace: "E:\\wsA", title: "Active A", ctxRefId: "", messages: []},
    {id: "s2", workspace: "E:\\wsA", title: "Sibling A", ctxRefId: "",
     messages: [{role: "user", text: "HELLO_SAME"}, {role: "assistant", text: "REPLY_SAME"}]},
    {id: "s3", workspace: "E:\\wsB", title: "Foreign B", ctxRefId: "",
     messages: [{role: "user", text: "HELLO_CROSS"}, {role: "assistant", text: "REPLY_CROSS"}]},
  ];
}
const foreign = {id: "s1", workspace: "E:\\wsA", title: "Active A", ctxRefId: "s3", messages: []};
const sameRef = {id: "s1", workspace: "E:\\wsA", title: "Active A", ctxRefId: "s2", messages: []};

console.log("\n=== A1/A2: OFF (default) restricts to same workspace ===");
{
  const {api, $} = boot();
  api.seed(mkSessions(), "s1");
  api.fillCtxRefSelect();
  const opts = [...$("ctx-ref-select").querySelectorAll("option")].map((o) => o.value);
  check("A1 OFF: same-workspace sibling listed, foreign NOT  " + JSON.stringify(opts),
        opts.includes("s2") && !opts.includes("s3"));
  const s3count = $("ctx-ref-select").querySelectorAll('option[value="s3"]').length;
  check("A1 OFF: no foreign option anywhere in the DOM  s3count=" + s3count, s3count === 0);

  const out = api.ctxRefForSession(foreign);
  check("A2 OFF: cross-workspace ref returns empty string", out === "");
}

console.log("\n=== A3/A4: ON lists other workspaces + injects caveat ===");
{
  const {api, $} = boot();
  api.seed(mkSessions(), "s1");
  api.setSettings({ctxRefCrossWs: true});
  api.fillCtxRefSelect();
  const s3count = $("ctx-ref-select").querySelectorAll('option[value="s3"]').length;
  check("A3 ON: foreign session option now present  s3count=" + s3count, s3count === 1);

  const out = api.ctxRefForSession(foreign);
  check("A4 ON: digest body present (HELLO_CROSS)", out.indexOf("HELLO_CROSS") >= 0);
  check("A4 ON: digest carries the cross-workspace caveat header", out.indexOf(CROSS_HDR) >= 0);
}

console.log("\n=== A5: same-workspace ref identical OFF vs ON (no regression) ===");
{
  const off = boot(); off.api.seed(mkSessions(), "s1");
  const offOut = off.api.ctxRefForSession(sameRef);
  const on = boot(); on.api.seed(mkSessions(), "s1"); on.api.setSettings({ctxRefCrossWs: true});
  const onOut = on.api.ctxRefForSession(sameRef);
  check("A5: same-workspace digest identical regardless of switch",
        offOut === onOut && offOut.indexOf("HELLO_SAME") >= 0);
  check("A5: same-workspace digest does NOT carry the cross caveat",
        offOut.indexOf(CROSS_HDR) === -1);
}

console.log("\n=== D1 DECOY: strip caveat header in source -> caveat vanishes ===");
{
  const {api} = boot({stripCaveat: true});
  api.seed(mkSessions(), "s1");
  api.setSettings({ctxRefCrossWs: true});
  const out = api.ctxRefForSession(foreign);
  check("D1: digest body still present but caveat header gone once source caveat stripped",
        out.indexOf("HELLO_CROSS") >= 0 && out.indexOf(CROSS_HDR) === -1);
}

console.log("\n=== D2 DECOY: same call flips empty(OFF) -> digest(ON) ===");
{
  const {api} = boot();
  api.seed(mkSessions(), "s1");
  const offOut = api.ctxRefForSession(foreign);          // OFF -> ""
  api.setSettings({ctxRefCrossWs: true});
  const onOut = api.ctxRefForSession(foreign);           // ON  -> digest
  check("D2: guard load-bearing (OFF empty, ON digest)",
        offOut === "" && onOut.indexOf("HELLO_CROSS") >= 0);
}

console.log("\nCTXREF-CROSSWS: " + (FAILURES.length ? (FAILURES.length + " FAILURE(S)") : "ALL PASSED"));
process.exit(FAILURES.length ? 1 : 0);   // jsdom boot leaves open timers; force deterministic exit
