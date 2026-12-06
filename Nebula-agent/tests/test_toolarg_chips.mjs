/* Regression lock: 折叠态工具头部的参数 chip（方案A 白名单：timeout + cwd）
 *
 * 契约（app.js toolArgChipsHtml / toolHtml / patchTool）：
 *  R1  arguments 含 timeout:30  → 折叠头部渲染 data-k="timeout" chip，文案走 i18n（zh=超时 30s / en=timeout 30s）
 *  R2  arguments 含 cwd          → data-k="cwd" chip 只显示 basename，title 挂全路径
 *  R3  无 timeout/cwd 参数       → argchips 容器为空（不渲染空 chip）
 *  R4  command 等长文本参数      → 不出 chip（白名单语义，防头部被撑爆）
 *  R5  语言切换后重渲走新文案    → sig 含 toolArgChipsHtml+window.i18n.lang，patchTool 同步 innerHTML
 *  R6  DECOY：白名单外键（如 limit:9）不得出现 chip（锁死"仅白名单"）
 *
 * 跑法：node tests/test_toolarg_chips.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, "..", "serve", "web");
const FAILURES = [];
const ok = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

function makeDom(lang) {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder;
  win.matchMedia = () => ({ matches: false, addEventListener(){}, removeEventListener(){}, addListener(){}, removeListener(){}, dispatchEvent: () => false });
  win.localStorage.setItem("strata.lang", lang);
  if (!win.document.getElementById("toasts")) { const d = win.document.createElement("div"); d.id = "toasts"; win.document.body.appendChild(d); }
  win.fetch = async () => ({ ok: true, status: 200, json: async () => ({ model: "x", servers: [], tools: 0 }) });
  const code = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n" + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(WEB, "app_core.js"), "utf8") + "\n" +
    fs.readFileSync(path.join(WEB, "app.js"), "utf8") +
    "\n;window.__api = { toolArgChipsHtml, toolHtml, patchTool, toolPreview, toolBadge, toolMs, toolArgs: (t) => JSON.stringify(t.arguments || null) };";
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(code);
  return win;
}

const main = () => {
  // ---- R1/R2/R4/R6: pure-function chips (zh UI) ----
  const win = makeDom("zh");
  const api = win.__api;
  ok("boot: toolArgChipsHtml is a function", typeof api.toolArgChipsHtml === "function");

  const t1 = { tool: "shell__exec", state: "done", ok: true, result: "RECYCLED", arguments: { command: "echo hi", timeout: 30 } };
  const h1 = api.toolArgChipsHtml(t1);
  ok("R1 timeout chip rendered", h1.includes('data-k="timeout"'), h1);
  ok("R1 timeout chip text is i18n zh", h1.includes("超时 30s"), h1);
  ok("R4 command NOT shown as chip", !h1.includes("echo hi") && !h1.includes('data-k="command"'), h1);

  const t2 = { tool: "shell__exec", state: "done", ok: true, result: "x", arguments: { command: "ls", cwd: "E:\\项目\\Nebula-agent" } };
  const h2 = api.toolArgChipsHtml(t2);
  ok("R2 cwd chip rendered", h2.includes('data-k="cwd"'), h2);
  const probe = win.document.createElement("div");
  probe.innerHTML = h2;
  const chip = probe.querySelector('[data-k="cwd"]');
  ok("R2 cwd shows basename only", chip && chip.textContent === "目录 Nebula-agent", chip ? chip.textContent : "(no chip)");
  ok("R2 cwd full path in title", chip && chip.getAttribute("title") === "E:\\项目\\Nebula-agent", chip ? chip.getAttribute("title") : "(no chip)");

  const t3 = { tool: "filesystem__read", state: "done", ok: true, result: "x", arguments: { path: "a.txt" } };
  ok("R3 no whitelisted args → empty", api.toolArgChipsHtml(t3) === "");

  const t4 = { tool: "x", state: "done", ok: true, result: "x", arguments: { limit: 9, depth: 2 } };
  ok("R6 DECOY non-whitelist keys → no chip", api.toolArgChipsHtml(t4) === "");

  ok("edge null arguments → empty", api.toolArgChipsHtml({ tool: "x", arguments: null }) === "");

  // ---- R1-EN: english UI translation ----
  const winEn = makeDom("en");
  const hEn = winEn.__api.toolArgChipsHtml({ tool: "shell__exec", arguments: { timeout: 45 } });
  ok("R1-EN timeout chip uses en text", hEn.includes("timeout 45s"), hEn);

  // ---- R5: patchTool syncs chips + language switch re-render (sig carries chips html) ----
  const host = win.document.createElement("div");
  const tLive = { tool: "shell__exec", state: "running", arguments: { command: "ping", timeout: 30 } };
  host.innerHTML = api.toolHtml(tLive, 0, null);
  const node = host.querySelector(".tool-call");
  api.patchTool(node, tLive, 0, null);   // first patch seeds sig + chips
  const ac = node.querySelector(".tool-call__achips");
  ok("R5 patchTool renders timeout chip in header", ac && ac.innerHTML.includes("超时 30s"), ac ? ac.innerHTML : "(no container)");
  // language flip → sig changes (curLang baked in) → patch re-renders with en text
  win.i18n.setLang("en");
  api.patchTool(node, tLive, 0, null);
  ok("R5 language switch re-renders chip in en", ac.innerHTML.includes("timeout 30s"), ac.innerHTML);

  console.log();
  if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + ")"); FAILURES.forEach((f) => console.log("  - " + f)); process.exit(1); }
  console.log("TOOLARG-CHIPS: ALL PASSED");
  process.exit(0);
};

try { main(); } catch (e) { console.error(e); process.exit(1); }