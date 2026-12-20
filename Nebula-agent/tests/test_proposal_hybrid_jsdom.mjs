/* 决策卡「混合体」渲染契约（owner ratified 2026-12-20）
 *
 * 混合体 = 选项行收起时像 next-steps 建议条（label + 推荐/不推荐徽标 + 采用按钮的轻盈芯片行），
 * 展开 <details> 后露出 pros/cons「论据」两列（建议条装不下的实测对比）。外层卡片(badge/title/
 * evidence/next/save/dismiss)保留。
 *
 * 锁（真 i18n.js + 真 app.js，jsdom 渲染 proposalCardHtml）：
 *   H1 选项渲染成芯片行 .proposal__opt（容器是 div，不再是 4 列 <table class="proposal__opts">）；
 *   H2 展开区 .proposal__arg 含两个 .proposal__arg-col，列头=好处/坏处（读 i18n proposal.pros/cons 真值）；
 *   H3 有 pros/cons 的选项是可展开 <details>；无 pros/cons 的退化成 flat 行（无 details、无展开区）；
 *   H4 负向：不再有旧 table 形态（无 <tbody>、无 .proposal__opts th）——防回退成表格。
 * Run: node tests/test_proposal_hybrid_jsdom.mjs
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
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
const win = dom.window, doc = win.document;
win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
win.matchMedia = () => ({ matches: false, media: "", onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
if (typeof win.cancelAnimationFrame !== "function") win.cancelAnimationFrame = (id) => clearTimeout(id);
win.localStorage.setItem("strata.lang", "zh");
if (!win.crypto || typeof win.crypto.getRandomValues !== "function") Object.defineProperty(win, "crypto", { configurable: true, value: { getRandomValues: (a) => { for (let i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 4294967296); return a; } } });
win.fetch = async () => ({ ok: true, status: 200, json: async () => ({}) });

win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
win.eval(fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n" +
  fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n" +
  fs.readFileSync(path.join(WEB, "app.js"), "utf8") + `
;window.__api = { proposalCardHtml, renderProposals, msgEl, dict: () => i18n._dict };`);
const api = win.__api;

const PROS_KW = api.dict().zh["proposal.pros"];
const CONS_KW = api.dict().zh["proposal.cons"];
check("i18n proposal.pros/cons 存在（展开区列头据此）", !!PROS_KW && !!CONS_KW, `pros=${PROS_KW} cons=${CONS_KW}`);

console.log("\n=== H1/H2/H3: 混合体芯片 + 展开区 ===");
{
  const p = { id: "p1", title: "方案对比", verified: true, options: [
    { label: "A", verdict: "推荐", pros: ["快", "省"], cons: ["小改动"] },
    { label: "C", pros: [], cons: [] },   // 无 pros/cons → flat
  ] };
  const host = doc.createElement("div");
  host.innerHTML = api.proposalCardHtml(p, 0);
  const opts = host.querySelector(".proposal__opts");
  check("H1 容器存在", !!opts);
  check("H1 不再是 <table>（芯片式容器，容器标签非 table）", opts && opts.tagName.toLowerCase() !== "table", opts && opts.tagName);
  check("H1 选项行用 .proposal__opt（恰 2 行）", host.querySelectorAll(".proposal__opts .proposal__opt").length === 2,
    "n=" + host.querySelectorAll(".proposal__opts .proposal__opt").length);
  check("H1 class 未粘连（每行独立 class proposal__opt 与 proposal__opt--rec）",
    !!host.querySelector(".proposal__opts .proposal__opt.proposal__opt--rec") &&
    !(opts || { innerHTML: "" }).innerHTML.includes("proposal__optproposal__opt"));

  // H2 展开区两列 + 列头
  const recOpt = host.querySelector(".proposal__opt--rec");
  const arg = recOpt && recOpt.querySelector(".proposal__arg");
  check("H2 推荐行有展开区 .proposal__arg", !!arg);
  const cols = arg ? arg.querySelectorAll(".proposal__arg-col") : [];
  check("H2 展开区含两个 .proposal__arg-col（好处 / 坏处）", cols.length === 2, "n=" + cols.length);
  check("H2 第一列头含『好处』词、列里有 2 条", !!cols[0] && cols[0].textContent.includes(PROS_KW) && cols[0].querySelectorAll("li").length === 2,
    cols[0] ? ("li=" + cols[0].querySelectorAll("li").length) : "");
  check("H2 第二列头含『坏处』词、列里有 1 条", !!cols[1] && cols[1].textContent.includes(CONS_KW) && cols[1].querySelectorAll("li").length === 1,
    cols[1] ? ("li=" + cols[1].querySelectorAll("li").length) : "");

  // H3 可展开 vs flat
  check("H3 有论据的推荐行是可展开 <details>", recOpt && recOpt.tagName.toLowerCase() === "details", recOpt && recOpt.tagName);
  check("H3 推荐行默认 open（绿色 do-this 直接摊开论据）", recOpt && recOpt.hasAttribute("open"));
  const flat = host.querySelector(".proposal__opt--flat");
  check("H3 无论据选项渲染成 flat 行", !!flat);
  check("H3 flat 行无展开区（无 .proposal__arg）", !!flat && !flat.querySelector(".proposal__arg"));
  check("H3 flat 行仍是 div（非 details 可展开）", flat && flat.tagName.toLowerCase() === "div", flat && flat.tagName);
}

console.log("\n=== H4: 负向锁——已无旧 table 形态 ===");
{
  const p = { id: "p1", title: "T", verified: true, options: [
    { label: "A", verdict: "推荐", pros: ["x"], cons: ["y"] }, { label: "B", pros: ["z"], cons: ["w"] } ] };
  const host = doc.createElement("div");
  host.innerHTML = api.proposalCardHtml(p, 0);
  const opts = host.querySelector(".proposal__opts");
  check("H4 展开后无 <tbody>（旧表格已移除）", !!opts && opts.querySelectorAll("tbody").length === 0);
  check("H4 展开后无 <th>（旧表头已移除）", !!opts && opts.querySelectorAll("th").length === 0);
}

console.log("");
if (FAILURES.length) {
  console.log(`FAILED (${FAILURES.length}): ` + FAILURES.join(" | "));
  process.exit(1);
}
console.log("PROPOSAL-HYBRID: ALL GREEN");
process.exit(0);
