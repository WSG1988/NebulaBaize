/* B heat-badge RUNTIME probe (grab-closure): take the REAL renderStoreLines body from app.js,
   rebuild it as an AsyncFunction whose PARAMETERS inject every dependency (memLineHeat is the
   real one from app_utils). Run it against a jsdom container and assert:
     R1 a recalled+fresh line -> .mem-heat-badge--hot span,
     R2 a never-recalled line -> .mem-heat-badge--cold,
     R3 badge is a SIBLING of .kb-source, and survives a memTranslateFill-style wholesale
        rewrite of the data-mem-src node's textContent (load-bearing sibling placement).
   Run as *.mjs under run_tests. exit 0 = green. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { JSDOM } from "jsdom";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUTIL = path.join(ROOT, "serve", "web", "app_utils.js");
const APPJS = path.join(ROOT, "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const dom = new JSDOM(`<!DOCTYPE html><body><div id="box"></div></body>`);
const doc = dom.window.document;

// real primitives from app_utils (pure, no DOM)
const usrc = fs.readFileSync(AUTIL, "utf8").replace(/"use strict";?/, "");
const box0 = new Function(usrc + "; return { memLineHeat, MEM_HOT_SCORE };")();
ok(typeof box0.memLineHeat === "function", "memLineHeat is a function");

// grab the REAL renderStoreLines body
const app = fs.readFileSync(APPJS, "utf8");
const fn = app.match(/async function renderStoreLines\([\s\S]*?\n}/);
ok(!!fn, "extracted renderStoreLines source");
if (!fn) { console.log("\nMEM-HEAT-RUNTIME: FAIL (no fn)"); process.exit(1); }
const start = fn[0].indexOf("{");
const inner = fn[0].slice(start + 1, fn[0].lastIndexOf("}"));

const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
// inject EVERY free variable as a parameter (renderStoreLines only uses these)
const nowS = Date.now() / 1000;
const HOTLINE = "这条热记忆被大量召回它会保持热点ABCdefghijklmnop";
const COLLINE = "这条记忆内容从没被任何语义召回记录命中过ZZZqqqwww";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const t = (k, o) => (o ? k + JSON.stringify(o) : k);
const deps = {
  memLineHeat: box0.memLineHeat,
  memTierWin: () => 12,
  memUsage: { "sem:1": { hits: 12, first_ts: nowS - 1, last_ts: nowS, t: HOTLINE } },
  esc, t,
  activeSession: () => ({ workspace: "E:/ws" }),
  currentGroup: null,
  storePath: () => "PATH",
  fsRead: async () => HOTLINE + "\n" + COLLINE,
  memTranslateFill: async () => {},   // no-op here; R3 rewrites by hand
};
const argNames = ["store", "scope", "container"].concat(Object.keys(deps));
const argVals = ["knowledge", "workspace", null].concat(Object.keys(deps).map((k) => deps[k]));
const rsl = new AsyncFn(...argNames, inner);

(async () => {
  const box = doc.getElementById("box");
  argVals[2] = box; // container
  await rsl.apply(null, argVals);
  const badges = box.querySelectorAll(".mem-heat-badge");
  ok(badges.length === 2, "two badge spans rendered (got " + badges.length + ")");
  const hot = box.querySelector(".mem-heat-badge--hot");
  const cold = box.querySelector(".mem-heat-badge--cold");
  ok(!!hot, "R1 recalled+fresh line -> .mem-heat-badge--hot present");
  ok(!!cold, "R2 never-recalled line -> .mem-heat-badge--cold present");
  if (hot) {
    const parentCls = hot.parentElement ? hot.parentElement.className : "";
    ok(/mem-heat-item/.test(parentCls) && !/(^|\s)kb-source(\s|$)/.test(parentCls),
       "badge parent is .mem-heat-item (sibling of .kb-source), not inside .kb-source");
    const badgeText = hot.textContent;
    const srcs = box.querySelectorAll("[data-mem-src]");
    for (const el of srcs) el.textContent = "TRANSLATED-ONLY";
    ok(box.querySelector(".mem-heat-badge--hot") && hot.textContent === badgeText,
       "R3 after translate rewrite of .kb-source, the sibling badge span survives with text intact");
  }
  console.log("\nMEM-HEAT-RUNTIME:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})().catch((e) => { console.log("ERR", e && e.stack || e); process.exit(1); });
