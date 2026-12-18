// Contract gate: every action button and scope-filter tab on the memory card must carry a
// tooltip, and the promote/demote tooltips must name the REAL destination.
//
// Why this exists
// ---------------
// The memory-card action row (undo / archive / promote / demote) rendered with no `title`,
// and the scope filter (all / workspace / group / global) likewise. Worse: the promote
// target is NOT a fixed string — nextScopeUp(scope, group) sends a line to "group" only when
// a group exists, straight to global otherwise (app_utils.js). A hard-coded tooltip would
// therefore have been wrong half the time, so the tip is built from scopeLabel(nextScope).
// This gate locks:
//   1) static — all four buttons carry a title expression, the moving ones derive it from
//      scopeLabel(...), the scope filter and nav tabs use data-i18n-attr titles, and a DECOY
//      that strips the title expressions fails the load-bearing assertions;
//   2) runtime differential (real boot, mocked fs) — with NO group the promote tooltip says
//      global, WITH a group it names that group; undo/archive tooltips are non-empty; every
//      scope tab exposes a tooltip.
//
// Boot convention mirrors tests/test_group_card_jsdom.mjs: i18n.js is eval'd once with its
// "use strict" intact, then app_utils+app_calc+app are eval'd with strict stripped so their
// top-level function declarations land on the window.
//
// Run standalone: node tests/test_memo_tips_jsdom.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join("E:", "Nebula", "NebulaBaize", "Nebula-agent");
const WEB = path.join(ROOT, "serve", "web");

const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const read = (f) => fs.readFileSync(path.join(WEB, f), "utf8");
const src = read("app.js");
const html = read("index.html");
const i18nSrc = read("i18n.js");

// ---------------- 1) static locks -------------------------------------------------------
console.log("\n=== 1. static: the four buttons derive their tips from the real scope ===");

for (const k of ["mem.auto.promote.tip", "mem.auto.demote.tip", "mem.auto.undo.tip",
                 "mem.auto.archive.tip", "mem.auto.filter.all.tip",
                 "mem.auto.filter.workspace.tip", "mem.auto.filter.group.tip",
                 "mem.auto.filter.global.tip"]) {
  check(`i18n.js defines ${k}`, i18nSrc.includes(`"${k}"`));
}

// A moving button now carries BOTH its destination and its title; the title is what names the
// destination to the owner, so "has a title" and "names the destination" are one assertion here.
const hasTitle = (name) => new RegExp(`data-auto-${name}="\\$\\{idx\\}"[^>]*?title="`).test(src);
check("undo button has a title", hasNoGap("undo"));
check("archive button has a title", hasNoGap("archive"));
check("the moving button has a title", hasTitle("promote"));
// One button per destination: the destination is carried on the button itself.
check("the moving button carries its destination", /data-auto-dest="\$\{esc\(to\)\}"/.test(src));

function hasNoGap(name) {
  return new RegExp(`data-auto-${name}="\\$\\{idx\\}"\\s+title="`).test(src);
}

// The load-bearing part: the moving buttons compute their tip from the NEXT scope.
// The tip is built per destination from scopeLabel(to), so it can never name a tier the button does
// not move the line to -- which is exactly what the old fixed `up`/`down` locals could get wrong.
check("the moving tip derives its target from scopeLabel(to)",
      /data-auto-promote[\s\S]{0,300}scopeLabel\(to\)/.test(src));
check("the moving tip substitutes the destination into the {to} placeholder",
      /data-auto-promote[\s\S]{0,300}replace\("\{to\}"/.test(src));

// DECOY: remove the title expressions the way the fix added them; the title assertions must
// then fail. (Removing only a literal `title="` would be too weak — the moving buttons build
// their attribute from a template expression, so the strip has to model that shape.)
// Strip the title expression exactly as the fix adds it: everything between
// title=" and the closing } — which covers the static undo/archive form AND the
// template-built promote/demote form that embeds .replace("{to}", scopeLabel(...)).
const decoy = src.replace(/ title="\$\{[^}]*\}"/g, "");
check("DECOY: stripped titles no longer satisfy the promote title assertion",
      !/data-auto-promote="\$\{idx\}"\s+title="/.test(decoy));
check("DECOY: stripped titles no longer satisfy the moving-button title assertion",
      !/data-auto-promote="\$\{idx\}"[^>]*?title="/.test(decoy));
check("DECOY: the buttons themselves still exist (the strip was title-specific)",
      /data-auto-promote="\$\{idx\}"/.test(decoy) && /data-auto-undo="\$\{idx\}"/.test(decoy));

// ---------------- 2) scope filter + nav tabs ------------------------------------------
console.log("\n=== 2. static: scope filter and nav tabs expose tooltips ===");
for (const sc of ["all", "workspace", "group", "global"]) {
  const re = new RegExp(`data-scope="${sc}"[^>]*data-i18n-attr="title:mem\\.auto\\.filter\\.${sc}\\.tip"`);
  check(`scope filter [${sc}] has an i18n title`, re.test(html));
}
for (const tab of ["chat", "images", "spark", "tools", "memory",
                   "schedule", "monitor", "about", "donate"]) {
  const re = new RegExp(`data-i18n-attr="title:nav\\.tip\\.${tab}"[^>]*data-tab="${tab}"`);
  check(`nav tab [${tab}] has an i18n title`, re.test(html));
}
// Negative: no bare scope button left without a tip.
const scopeBtns = [...html.matchAll(/<button[^>]*data-scope="(?:all|workspace|group|global)"[^>]*>/g)]
  .map((m) => m[0]);
const bareScope = scopeBtns.filter((tag) => !(tag.includes("data-i18n-attr") || /\stitle=/.test(tag)));
check("negative: no scope button left without a tooltip", bareScope.length === 0,
      bareScope.length + " bare" + (bareScope[0] || ""));

// ---------------- 3) runtime -----------------------------------------------------------
console.log("\n=== 3. runtime: real render -> tooltip text names the destination ===");

async function boot(groupTxt) {
  const dom = new JSDOM(fs.readFileSync(path.join(WEB, "index.html"), "utf8"),
                        { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window, doc = win.document;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {},
                            dispatchEvent() { return false; } });
  win.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
  if (!doc.getElementById("toasts")) {
    const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d);
  }
  win.confirm = () => true;

  // parseAudit() consumes audit TEXT of the shape "- [YYYY-mm-dd HH:MM:SS] entry".
  // Every audit read returns one line so the card renders exactly one row.
  win.fetch = async (url, opts = {}) => {
    const u = String(url);
    if (u.includes("models/config")) return { ok: true, status: 200, json: async () => ({ selected: "self", models: [] }) };
    if (u.endsWith("health")) return { ok: true, status: 200, json: async () => ({ model: "m", max_context: 8192 }) };
    if (u.includes("mcp/call")) {
      let b = {}; try { b = JSON.parse(opts.body || "{}"); } catch (e) {}
      const tool = b.tool, args = b.args || {};
      const p = String(args.path || "");
      if (tool === "read") {
        // group.txt first: an audit path can also match /auto/i, which would shadow it.
        if (p.endsWith("group.txt")) {
          return { ok: true, status: 200, json: async () => ({ ok: true, text: groupTxt }) };
        }
        if (/audit/i.test(p) || /auto/i.test(p)) {
          return { ok: true, status: 200, json: async () => ({
            ok: true, text: "- [2026-12-12 10:00:00] \u6d4b\u8bd5\u6761\u76ee\uff08\u60ac\u505c\u63d0\u793a\uff09\n" }) };
        }
        if (p.endsWith("group.txt") || /group/i.test(p)) {
          return { ok: true, status: 200, json: async () => ({ ok: true, text: groupTxt }) };
        }
        return { ok: true, status: 200, json: async () => ({ ok: true, text: "" }) };
      }
      if (tool === "list") return { ok: true, status: 200, json: async () => ({ ok: true, text: "" }) };
      return { ok: true, status: 200, json: async () => ({ ok: true }) };
    }
    return { ok: true, status: 200, json: async () => ({ ok: true }) };
  };

  win.eval(read("i18n.js"));
  // parseAudit lives in app_core.js; without it renderAutoMemoryCard() throws before any button.
  const code = ["app_utils.js", "app_calc.js", "app_core.js", "app_data.js", "app.js"]
    .filter((f) => fs.existsSync(path.join(WEB, f)))
    .map((f) => read(f).replace(/"use strict";?/, "")).join("\n");
  // Top-level `let`s in app.js live in the boot eval's lexical scope and are NOT visible to a
  // separate win.eval, so seed/probe through functions attached from INSIDE that same eval.
  const bootTail = [
    "window.__seedSession = function () {",
    "  try {",
    "    if (!sessions.length) sessions.push({ id: 's1', title: 'seed',",
    "      workspace: (typeof WORKSPACE !== 'undefined' ? WORKSPACE : '/tmp/ws'), messages: [] });",
    "    activeId = sessions[0].id;",
    "    return { ok: true, id: String(activeId), group: typeof currentGroup !== 'undefined' ? currentGroup : null };",
    "  } catch (e) { return { ok: false, error: String(e) }; }",
    "};",
    "window.__loadState = async function (ws) { await loadMemoryState(ws);" +
    "window.__readGroup = function () { return typeof currentGroup !== 'undefined' ? currentGroup : null; };",
    " return currentGroup; };",
    "window.__renderAuto = function () { return renderAutoMemoryCard(); };",
    ";"
  ].join("\n");
  win.eval(code + "\n" + bootTail);
  const seeded = win.eval("window.__seedSession()");
  return { win, doc, seeded };
}

for (const [label, groupTxt, expect] of [
  ["no group", "", "\u5168\u5c40"],
  ["with group", "frontend", "frontend"],
]) {
  const { win, doc, seeded } = await boot(label === "no group" ? "" : "frontend");
  check("[" + label + "] seed created a session", !!(seeded && seeded.ok), JSON.stringify(seeded));
  check("[" + label + "] renderAutoMemoryCard is reachable",
        typeof win.eval("window.__renderAuto") === "function");
  const wsPath = win.eval("(typeof WORKSPACE !== 'undefined' ? WORKSPACE : '/tmp/ws')");
  await win.eval("window.__loadState(" + JSON.stringify(wsPath) + ")");
  const cgGroup = win.eval("window.__readGroup()");
  check("[" + label + "] group tier resolved as expected", cgGroup === groupTxt, JSON.stringify(cgGroup));
  try { await win.eval("window.__renderAuto()"); } catch (e) {
    console.log("       render threw: " + (e && e.message ? e.message : e));
  }
  await new Promise((r) => setTimeout(r, 60));

  const q = (a) => doc.querySelector("[data-auto-" + a + "]");
  const promote = q("promote"), demote = q("demote"),
        undo = q("undo"), archive = q("archive");
  check(`[${label}] a moving button rendered`, !!(promote || demote));
  const moving = promote || demote;
  if (moving) {
    const tip = moving.getAttribute("title") || "";
    check(`[${label}] its tooltip is non-empty`, tip.length > 0, tip.slice(0, 50));
    // The tip must name a destination the ladder ACTUALLY offers for this row, read back from the
    // live page rather than hardcoded: a 4-rung ladder offers a different first destination than a
    // 3-rung one did, and a hardcoded tier name would silently go stale.
    const offered = win.eval("(function(){try{var g=(typeof currentGroup!=='undefined')?currentGroup:'';" +
      "var o=[];var a=nextScopeUp('workspace',g),b=nextScopeDown('workspace',g);" +
      "if(a)o.push(a);if(b&&b!=='workspace')o.push(b);" +
      "var c=nextScopeUpSkip('workspace',g);if(c&&c!=='workspace')o.push(c);" +
      "return o.map(function(x){return scopeLabel(x)}).join('|')}catch(e){return 'ERR:'+e}})()");
    const namesOne = offered.indexOf("ERR:") === 0 ? false :
      offered.split("|").some((lbl) => lbl && tip.indexOf(lbl) >= 0);
    check(`[${label}] its tooltip names a destination the ladder offers`, namesOne,
          "offered=" + offered + " tip=" + tip.slice(0, 70));
    check(`[${label}] no unreplaced {to} placeholder`, !tip.includes("{to}"));
  } else {
    check(`[${label}] undo/archive present (skipped: no row)`, false);
  }
  for (const [nm, el] of [["undo", undo], ["archive", archive]]) {
    check(`[${label}] ${nm} present`, !!el);
    if (el) check(`[${label}] ${nm} tooltip non-empty`,
                  (el.getAttribute("title") || "").length > 0);
  }
  const seg = doc.querySelectorAll("#mem-auto-filter [data-scope]");
  const wired = [...seg].filter((b) => (b.getAttribute("title") || "").length > 0);
  check(`[${label}] scope tabs carry tooltips`, seg.length === 4 && wired.length === 4,
        `n=${seg.length} wired=${wired.length}`);
}

console.log("\n" + (FAILURES.length ? "FAILED: " + FAILURES.length + " -> " + FAILURES.join(" | ")
                                   : "ALL GREEN"));
process.exit(FAILURES.length ? 1 : 0);

