/* 决策卡 brief「同轮去重铁律」契约锁（2026-12-20）
 * 背景：模型同轮既发「建议条 next-steps」又发「决策卡 proposal」时，若两栏列同一组 A/B/C 用户就得对同样东西点两次。
 * 主人拍板档1：只补 brief 输出纪律（不动前端渲染层），要求「同轮双发时两栏不得列同一组选项——卡带论据/条当菜单互斥」。
 *
 * 锁法：截 app.js _computeWorkspaceSystem 里注入给模型的「决策卡 brief」那段（只依赖参数 ws，无重型全局），
 *   用 Function 构造器跑出实际注入文本 txt，断言含去重铁律的标志性措辞（互斥/卡带论据/条当菜单/同轮去重）。
 *   DECOY：从 txt 里把去重铁律句剥掉 → 标志措辞消失（证该锁 load-bearing、非只锁既有 verdict 文案）。
 * Run: node tests/test_brief_proposal_dedup.mjs
 */
import fs from "fs";
import path from "path";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");
const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
const fnStart = appSrc.indexOf("function _computeWorkspaceSystem(ws) {");
check("S1 _computeWorkspaceSystem 存在", fnStart >= 0);

// 抽函数体内「let txt = ...」到决策卡 brief 追加语句闭合处。锚点：含「同轮去重铁律」的那行 txt+= 语句末尾分号。
// 决策卡 brief 段是纯字符串（只含 ${ws}），不碰 __SS/memPrecedenceNote 等全局，故截到此处即可独立求值。
const bodyFrom = appSrc.indexOf("let txt = `", fnStart);
const dedupLine = appSrc.indexOf("同轮去重铁律", fnStart);
check("S2 源码含「同轮去重铁律」追加", dedupLine >= 0);
// 找到该 txt+= 语句的闭合分号（在「选项）。」之后第一个 `;）
const closeTick = appSrc.indexOf("`;", dedupLine);
check("S3 去重语句闭合反引号+分号存在", closeTick > dedupLine);
let snippet = appSrc.slice(bodyFrom, closeTick + 2);  // 到 `; 含

// 防 snippet 误吞到后续 let：截断到第一个「const memOn」之前（决策卡段之后才是 mem 逻辑）
const memOnIdx = snippet.indexOf("const memOn");
if (memOnIdx > 0) snippet = snippet.slice(0, memOnIdx);
snippet += "\nreturn txt;";

let injected;
try {
  injected = new Function("ws", snippet)("E:\\Demo\\Ws");
  check("S4 注入文本成功求值（函数体语法合法、只依赖 ws）", typeof injected === "string" && injected.length > 0, "len=" + (injected ? injected.length : 0));
} catch (e) {
  check("S4 注入文本成功求值", false, "THROW " + e.message);
}

if (typeof injected === "string") {
  console.log("\n=== 断言注入给模型的 brief 真含去重铁律 ===");
  check("D1 含『同轮去重铁律』标头", injected.includes("同轮去重铁律"));
  check("D2 含『不得列同一组选项』(互斥核心)", injected.includes("不得列同一组选项"));
  check("D3 含『卡带论据、条当菜单』口诀", injected.includes("卡带论据、条当菜单"));
  check("D4 含『同轮两栏互斥』收束", injected.includes("同轮两栏互斥"));
  check("D5 既仍含既有决策卡 verdict 指令（未被误删）", injected.includes("给每个选项填 verdict") || injected.includes("标绿置顶"));

  console.log("\n=== DECOY：剥掉去重铁律句 → 标志措辞应全部消失（证 load-bearing）===");
  // 去重铁律句从「同轮去重铁律」起到该 txt+= 闭合。在 injected 文本里它紧跟「...标琥珀排最后。」之后。
  const cut = injected.indexOf("同轮去重铁律");
  const cutEnd = injected.indexOf("同轮两栏互斥、不列同一组选项）");
  const stripped = cut >= 0 && cutEnd >= 0 ? injected.slice(0, cut) + injected.slice(cutEnd + "同轮两栏互斥、不列同一组选项）".length) : "";
  check("X1 剥后不再含『同轮去重铁律』", !stripped.includes("同轮去重铁律"));
  check("X2 剥后不再含『不得列同一组选项』", !stripped.includes("不得列同一组选项"));
  check("X3 但既有 verdict 指令仍在（去重句是可剥的独立追加，非改写既有句）", stripped.includes("给每个选项填 verdict") || stripped.includes("标绿置顶"));
}

console.log("\n" + (FAILURES.length ? "BRIEF-DEDUP: " + FAILURES.length + " FAILED -> " + FAILURES.join(" | ") : "BRIEF-DEDUP: ALL GREEN"));
process.exit(FAILURES.length ? 1 : 0);
