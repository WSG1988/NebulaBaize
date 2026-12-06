/* Regression test for the 工具运行实时展开 switch (s-toolrunopen, settings.toolRunOpen, default OFF).
 *
 * The rule under test (app_core.js onTool, the strata_mcp event reducer):
 *   - toolRunOpen OFF (default): a tool card stays folded while it runs — t.open stays false
 *     through call / progress events (only the collapsed summary line is visible).
 *   - toolRunOpen ON: the SAME events expand the running tool card (t.open becomes true),
 *     so the user can watch its live output.
 *   - manual override still wins in BOTH modes: t._userTouched locks the card either way.
 *   - a finished tool (result event) folds back to false in BOTH modes (unchanged behavior).
 *
 * This is the load-bearing differential: the ONLY difference between the two modes is the value
 * of settings.toolRunOpen — if the gate in onTool were removed, mode A's call/progress events
 * would flip t.open to true and FAIL.
 *
 * Boots the REAL index.html + app_utils.js + app_core.js + app.js, like test_steps_fold.mjs.
 * Run: node tests/test_toolrun_open.mjs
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
  const ok = !!cond;
  console.log("  " + (ok ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!ok) FAILURES.push(label);
};

const SEED = [
  { role: "user", text: "Q1", time: 1 },
  { role: "assistant", text: "Checking the file.", time: 2,
    tools: [{ id: "t1", tool: "fs.read", server: "fs", state: "running", at: 0, arguments: { path: "a.js" } }] },
];

function makeDom(sampling) {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  const doc = win.document;
  win.TextDecoder = TextDecoder;
  win.TextEncoder = TextEncoder;
  win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
  if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
  win.localStorage.setItem("strata.lang", "en");
  if (sampling) win.localStorage.setItem("strata.sampling", JSON.stringify(sampling));
  win.localStorage.setItem("strata.chat", JSON.stringify(SEED));
  win.fetch = async (url) => {
    const u = String(url);
    if (u.endsWith("health")) return { ok: true, status: 200, json: async () => ({ model: "test-model" }) };
    if (u.endsWith("mcp")) return { ok: true, status: 200, json: async () => ({ servers: [], tools: 0 }) };
    return { ok: true, status: 200, json: async () => ({}) };
  };
  const appCode = (fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n" + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n" +
                   fs.readFileSync(path.join(WEB, "app_core.js"), "utf8") + "\n" +
                   fs.readFileSync(path.join(WEB, "app.js"), "utf8")) +
    "\n;window.__api = { onTool, getSettings: () => settings, msgEl, updateAssistant };";
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(appCode);
  return { win, doc };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  console.log("=== toolRunOpen switch regression ===");

  // ── Mode A: default OFF — the running tool card stays FOLDED ───────────────────────
  console.log("\n[A] toolRunOpen OFF (default): running tool stays folded");
  {
    const { win, doc } = makeDom(null);
    await sleep(30);
    const api = win.__api;
    check("settings.toolRunOpen defaults to false", api.getSettings().toolRunOpen === false,
      "got " + JSON.stringify(api.getSettings().toolRunOpen));

    const m = { role: "assistant", time: Date.now(), text: "Checking the file.", reasoning: "",
                tools: [{ id: "t1", tool: "fs.read", server: "fs", state: "running", at: 0, arguments: { path: "a.js" } }] };

    api.onTool(m, { id: "t1", name: "fs.read", event: "call", ts: 0 });
    check("call event leaves t.open unset (folded) while OFF", m.tools[0].open !== true, "open=" + m.tools[0].open);

    api.onTool(m, { id: "t1", event: "progress", text: "partial output", ts: 1 });
    check("progress event leaves t.open unset (folded) while OFF", m.tools[0].open !== true, "open=" + m.tools[0].open);

    api.onTool(m, { id: "t1", event: "result", result: "file body", ts: 2 });
    check("result event leaves t.open unset (folded) while OFF", m.tools[0].open !== true, "open=" + m.tools[0].open);

    // live DOM probe: render a fresh assistant message and assert no tool card is open
    const el = api.msgEl(m, 1);
    doc.getElementById("chat").appendChild(el);
    api.updateAssistant(el, m, false);
    const openCards = [...el.querySelectorAll(".tool-call")].filter((d) => d.open).length;
    check("rendered tool cards are all folded while OFF", openCards === 0, "open=" + openCards);
  }

  // ── Mode B: switch ON — the running tool card EXPANDS (load-bearing differential) ──────
  console.log("\n[B] toolRunOpen ON: running tool expands");
  {
    const { win } = makeDom({ toolRunOpen: true });
    await sleep(30);
    const api = win.__api;
    check("settings.toolRunOpen is true when set", api.getSettings().toolRunOpen === true);

    const m = { role: "assistant", time: Date.now(), text: "", reasoning: "", tools: [] };
    api.onTool(m, { id: "t1", name: "fs.read", event: "call", ts: 0 });
    check("call event expands t.open while ON", m.tools[0].open === true, "open=" + m.tools[0].open);

    api.onTool(m, { id: "t1", event: "progress", text: "partial", ts: 1 });
    check("progress event keeps t.open true while ON", m.tools[0].open === true, "open=" + m.tools[0].open);

    api.onTool(m, { id: "t1", event: "result", result: "body", ts: 2 });
    check("result event still folds to false while ON", m.tools[0].open === false, "open=" + m.tools[0].open);
  }

  // ── Manual override wins in BOTH modes (a manual toggle beats the auto gate) ───────────
  console.log("\n[C] manual override (_userTouched) wins in both modes");
  {
    // OFF + manual open: stays open
    const { win } = makeDom(null);
    await sleep(30);
    const api = win.__api;
    const m = { role: "assistant", time: Date.now(), text: "", reasoning: "", tools: [] };
    api.onTool(m, { id: "t1", event: "call", ts: 0 });
    m.tools[0]._userTouched = true;               // user manually expanded it
    m.tools[0].open = true;
    api.onTool(m, { id: "t1", event: "progress", ts: 1 });
    check("manual-open card stays open while OFF (progress does not re-fold)", m.tools[0].open === true,
      "open=" + m.tools[0].open);
  }
  {
    // ON + manual fold: stays folded
    const { win } = makeDom({ toolRunOpen: true });
    await sleep(30);
    const api = win.__api;
    const m = { role: "assistant", time: Date.now(), text: "", reasoning: "", tools: [] };
    api.onTool(m, { id: "t1", event: "call", ts: 0 });
    m.tools[0]._userTouched = true;               // user manually folded it
    m.tools[0].open = false;
    api.onTool(m, { id: "t1", event: "progress", ts: 1 });
    check("manual-folded card stays folded while ON (progress does not re-expand)", m.tools[0].open !== true,
      "open=" + m.tools[0].open);
  }

  console.log();
  if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + ")"); FAILURES.forEach((f) => console.log("  - " + f)); process.exit(1); }
  console.log("TOOLRUNOPEN: ALL PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });