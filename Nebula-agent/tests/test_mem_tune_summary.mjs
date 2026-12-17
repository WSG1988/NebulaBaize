/* Runtime + static gate for the tuning-card summary line (2026-12-24, plan C):
 * 独立调权卡的「知识库/经验库」两子节各加一行主列表预览/计数摘要 (共 N 条 · 首行预览),
 * 便于不展开就能扫读当前正注入的那一集。实现: renderStoreLines 加可选第4参 summaryEl,
 * 在已算出的 rows 上填充; 调权两调用点传入 #mem-tune-kb-sum / #mem-tune-exp-sum。
 * rules/global 调用点不传 summaryEl => 原行为零改动。
 *
 * Gate: grab the REAL renderStoreLines from app.js (brace-balance), inject its free
 * vars (t backed by the REAL i18n strings for mem.tune.summary / mem.a1.empty), feed
 * controlled fsRead text, then assert the summary span text:
 *   S1 多行 -> "共 3 条 · <首行预览>"  (uses real i18n template)
 *   S2 首行 >48 字符 -> 截断到 48 + 省略号
 *   S3 空 -> mem.a1.empty
 *   S4 DECOY: 不传 summaryEl (rules 路径) -> summary 元素保持空 (不污染)
 *   S5 static: 两调用点确实传了对应 span; index.html 两个 span 存在
 * Run standalone: node tests/test_mem_tune_summary.mjs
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
const check = (label, cond, extra="") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8").replace(/\r\n/g,"\n");
const i18nSrc = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8").replace(/\r\n/g,"\n");
const idxSrc = fs.readFileSync(path.join(WEB, "index.html"), "utf8").replace(/\r\n/g,"\n");
const lines = appSrc.split("\n");

// real i18n zh strings for the two keys used by the summary
function zhVal(key){
  const re = new RegExp('"'+key.replace(/\./g,"\\.")+'":\\s*"((?:[^"\\\\]|\\\\.)*)"');
  const m = i18nSrc.match(re);
  return m ? m[1] : null;
}
const TPL = zhVal("mem.tune.summary");
const EMPTY = zhVal("mem.a1.empty");
check("i18n has mem.tune.summary (zh)", !!TPL, TPL||"");
check("i18n has mem.a1.empty (zh)", !!EMPTY, EMPTY||"");
check("mem.tune.summary uses {n} and {preview}", /{n}/.test(TPL) && /{preview}/.test(TPL));

// t stub: replace {key} with param, mirroring the app's t()
function t(key, params){
  let s = (key === "mem.tune.summary") ? TPL : (key === "mem.a1.empty") ? EMPTY : ("?"+key);
  if (params) for (const k of Object.keys(params)) s = s.replace("{"+k+"}", params[k]);
  return s;
}

// grab renderStoreLines (brace-balance)
function grabFn(name){
  const di = lines.findIndex(l => l.trim().startsWith("function "+name+"(") || l.trim().startsWith("async function "+name+"("));
  check("fn "+name+" found", di>=0);
  if(di<0) return "";
  let depth=0, e=di;
  for(;e<lines.length;e++){
    for(const ch of lines[e]){ if(ch==="{") depth++; else if(ch==="}") depth--; }
    if(depth===0 && e>=di && lines[e].includes("}")) break;
  }
  return lines.slice(di, e+1).join("\n");
}
const RSL = grabFn("renderStoreLines");
check("renderStoreLines signature has summaryEl param", /renderStoreLines\(store, scope, container, summaryEl\)/.test(RSL));
check("renderStoreLines fills summaryEl via mem.tune.summary", RSL.includes('"mem.tune.summary"'));

function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }

// AsyncFunction: inject free vars renderStoreLines captures
function makeFn(block){
  // eslint-disable-next-line no-new-func
  return new Function("t","esc","activeSession","currentGroup","storePath","fsRead","memLineHeat","memTierWin","memUsage","memFeedback","memTranslateFill",
    block + "\n; return renderStoreLines;")(t, esc,
      () => ({ workspace: "E:/ws/" }), "", () => "P",
      async (p) => makeFn._feed || "",
      undefined, undefined, {}, {}, undefined);
}

const dom = new JSDOM(`<!doctype html><body><span id="sum"></span></body>`, { url:"http://127.0.0.1/" });
const document = dom.window.document;

// S1: 多行 -> 计数 + 首行预览
makeFn._feed = "first line here\nsecond\nthird";
let rsl = makeFn(RSL);
await rsl("knowledge","workspace", document.createElement("div"), document.getElementById("sum"));
check("S1 multi-row summary has count 3", document.getElementById("sum").textContent.includes("3"), document.getElementById("sum").textContent);
check("S1 summary contains first-line preview", document.getElementById("sum").textContent.includes("first line here"), document.getElementById("sum").textContent);

// S2: long first line truncated to 48 + ellipsis
makeFn._feed = "A".repeat(80)+"\nB";
rsl = makeFn(RSL);
const sum2 = dom.window.document.createElement("span");
await rsl("knowledge","workspace", dom.window.document.createElement("div"), sum2);
check("S2 long first line truncated + ellipsis", /A{48}/.test(sum2.textContent) && sum2.textContent.includes("…") && !/A{49}/.test(sum2.textContent), sum2.textContent.slice(-12));

// S3: empty -> mem.a1.empty
makeFn._feed = "";
rsl = makeFn(RSL);
const sum3 = dom.window.document.createElement("span");
await rsl("knowledge","workspace", dom.window.document.createElement("div"), sum3);
check("S3 empty store -> a1.empty text", sum3.textContent === EMPTY, sum3.textContent);

// S4 DECOY: no summaryEl (rules path) -> summary span untouched (stays empty)
makeFn._feed = "x\ny";
rsl = makeFn(RSL);
const untouched = dom.window.document.createElement("span");
await rsl("rules","workspace", dom.window.document.createElement("div")); // no 4th arg
check("S4 DECOY no-summaryEl call leaves span empty", untouched.textContent === "");

// S5 static: 调用点传 span + index.html span 存在
check("S5 kb call passes #mem-tune-kb-sum", appSrc.includes('renderStoreLines("knowledge", "workspace", $("mem-kb-lines"), $("mem-tune-kb-sum"))'));
check("S5 exp call passes #mem-tune-exp-sum", appSrc.includes('renderStoreLines("experience", "workspace", $("mem-exp-lines"), $("mem-tune-exp-sum"))'));
check("S5 index.html has #mem-tune-kb-sum", /id="mem-tune-kb-sum"/.test(idxSrc));
check("S5 index.html has #mem-tune-exp-sum", /id="mem-tune-exp-sum"/.test(idxSrc));
check("S5 rules call still has NO summaryEl (3 args)", appSrc.includes('renderStoreLines("rules", "workspace", $("mem-rules-lines"))') && appSrc.includes('renderStoreLines("rules", "global", $("mem-global-lines"))'));

console.log("");
if (FAILURES.length) { console.log("FAILED ("+FAILURES.length+"): "+FAILURES.join(" | ")); process.exit(1); }
console.log("MEM-TUNE-SUMMARY: ALL GREEN");
process.exit(0);
