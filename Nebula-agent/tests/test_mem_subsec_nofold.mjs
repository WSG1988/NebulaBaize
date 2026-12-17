/* Contract gate for the 逐行调权 sub-section independent fold (2026-12-22).
 * Bug: clicking the sub-section title (逐行调权) used to fold the WHOLE card, because
 * the sub-title was a plain `.req-head` that is a direct child of `.mem-tabpanel`, so
 * the card-level delegated handler `closest(".mem-tabpanel>.req-head")` caught it and
 * folded the whole card. Fix: the sub-title is now `.mem-subhead` inside a
 * `.mem-subsec` wrapper (no longer a .mem-tabpanel>.req-head), and the delegated
 * handler gains a dedicated sub-branch (running BEFORE the card branch) that folds
 * only the sub-section body, persisted under a namespaced key "sub:<key>".
 *
 * This test grabs the REAL delegated block + helper fns from app.js and runs real
 * clicks in jsdom:
 *   P1  click .mem-subhead  -> subsec gets is-subcollapsed; tabpanel NOT is-collapsed
 *   P1b click again         -> subsec re-expands
 *   P2  click card .req-head-> tabpanel toggles is-collapsed (card fold still works)
 *   P3  DECOY: feed an OLD-shape DOM (sub-title is a .req-head direct child) to the
 *       REAL block with the sub-branch removed -> clicking it FOLDS THE WHOLE CARD,
 *       reproducing the original bug. Proves both fix halves (rename + sub-branch)
 *       are load-bearing.
 * Run standalone: node tests/test_mem_subsec_nofold.mjs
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

const src = fs.readFileSync(path.join(WEB, "app.js"), "utf8").replace(/\r\n/g,"\n");
const lines = src.split("\n");

// ---- grab the delegated click block ----
const start = lines.findIndex(l => l.includes("// delegated click: a card title row toggles"));
const end = lines.findIndex(l => l.includes("applyMemSubTab();  // first paint"));
check("delegated-click block boundary found", start>=0 && end>start);
if (!(start>=0 && end>start)) { console.log("no boundary -> abort"); process.exit(1); }
const block = lines.slice(start, end).join("\n");
check("block contains the sub-branch guard (subhead + summary row)", block.includes('.closest(".mem-subhead, .mem-tune-sum")'));
check("block still contains the card-branch guard", block.includes('.closest(".mem-tabpanel>.req-head")'));

// ---- grab helper fns by name ----
function grabFn(name){
  const di = lines.findIndex(l => l.trim().startsWith("function "+name+"("));
  if(di<0){ check("helper "+name+" found in source", false); return ""; }
  let depth=0, e=di;
  for(;e<lines.length;e++){
    for(const ch of lines[e]){ if(ch==="{") depth++; else if(ch==="}") depth--; }
    if(depth===0 && e>=di && lines[e].includes("}")) break;
  }
  return lines.slice(di, e+1).join("\n");
}
const HELPERS = ["memCardKey","memCardCollapsed","memCollapseSet","memSubCollapsed","memSubSet"]
  .map(grabFn).join("\n");
check("helpers include memSubCollapsed + memSubSet",
      HELPERS.includes("function memSubCollapsed(") && HELPERS.includes("function memSubSet("));

const NEW_DOM = `<!doctype html><body>
  <div class="mem-tabpanel" data-mem="kb">
    <div class="req-head"><span class="card-title">Knowledge</span></div>
    <div class="kb-panel__list" id="mem-kb-list"></div>
    <div class="mem-subsec" data-subkey="kb">
      <div class="mem-subhead"><span class="card-title">逐行调权</span></div>
      <div class="muted small mem-tune-sum" id="mem-tune-kb-sum"></div>
      <div class="kb-panel__list mem-subsec__body" id="mem-kb-lines"></div>
    </div>
  </div></body>`;

// OLD shape (pre-fix): sub-title is a SECOND .req-head that is a direct child of the
// tabpanel -- exactly what the card-level handler used to (wrongly) catch.
const OLD_DOM = `<!doctype html><body>
  <div class="mem-tabpanel" data-mem="kb">
    <div class="req-head"><span class="card-title">Knowledge</span></div>
    <div class="kb-panel__list" id="mem-kb-list"></div>
    <div class="req-head"><span class="card-title">逐行调权</span></div>
    <div class="kb-panel__list" id="mem-kb-lines"></div>
  </div></body>`;

function boot(html, blockText){
  const dom = new JSDOM(html, { url: "http://127.0.0.1/" });
  const document = dom.window.document;
  const memCollapsed = {};
  const __SS = () => ({ memFold: false, debugFold: false });
  // eslint-disable-next-line no-new-func
  new Function("document","__SS","memCollapsed", HELPERS + "\n" + blockText)(document, __SS, memCollapsed);
  return { dom, document };
}
function click(doc, win, el){
  el.dispatchEvent(new win.MouseEvent("click", {bubbles:true, cancelable:true}));
}

// ============ P1: real fix -- click subhead folds ONLY the sub-section ============
{
  const { dom, document } = boot(NEW_DOM, block);
  const win = dom.window;
  const subsec  = document.querySelector('[data-subkey="kb"]');
  const tabpanel= document.querySelector('[data-mem="kb"]');
  const subhead = document.querySelector('[data-subkey="kb"] .mem-subhead');
  click(document, win, subhead);
  check("P1 subhead click -> subsec is-subcollapsed", subsec.classList.contains("is-subcollapsed"));
  check("P1 subhead click -> tabpanel NOT is-collapsed (no whole-card fold)",
        !tabpanel.classList.contains("is-collapsed"));
  click(document, win, subhead);
  check("P1b second subhead click re-expands subsec", !subsec.classList.contains("is-subcollapsed"));
}

// ============ P2: card req-head still folds the whole card ============
{
  const { dom, document } = boot(NEW_DOM, block);
  const win = dom.window;
  const tabpanel = document.querySelector('[data-mem="kb"]');
  const cardhead = document.querySelector('[data-mem="kb"] > .req-head');
  click(document, win, cardhead);
  check("P2 card req-head click -> tabpanel is-collapsed", tabpanel.classList.contains("is-collapsed"));
  click(document, win, cardhead);
  check("P2b second req-head click re-expands card", !tabpanel.classList.contains("is-collapsed"));
}

// ============ P4: tuning summary row (.mem-tune-sum) click also toggles the sub-section ============
{
  const { dom, document } = boot(NEW_DOM, block);
  const win = dom.window;
  const subsec  = document.querySelector('[data-subkey="kb"]');
  const tabpanel= document.querySelector('[data-mem="kb"]');
  const sum     = document.querySelector('#mem-tune-kb-sum');
  check("P4 a .mem-tune-sum summary row exists in the sub-section", !!sum);
  // first click on the summary row -> folds that sub-section only
  click(document, win, sum);
  check("P4 summary-row click -> subsec is-subcollapsed", subsec.classList.contains("is-subcollapsed"));
  check("P4 summary-row click -> tabpanel NOT is-collapsed (no whole-card fold)",
        !tabpanel.classList.contains("is-collapsed"));
  // click again while collapsed -> EXPANDS the vote list back (the point of plan-C click-to-expand)
  click(document, win, sum);
  check("P4b summary-row click while collapsed -> re-expands subsec (expand vote list)",
        !subsec.classList.contains("is-subcollapsed"));
}

// ============ P3 DECOY: strip sub-branch + old DOM shape => whole-card fold bug ============
{
  // strip the sub-branch (the dedicated handler) from the block
  const decoyBlock = block.replace(
    /const sub = e\.target\.closest && e\.target\.closest\("\.mem-subhead, \.mem-tune-sum"\);[^\n]*\n\s*if \(sub\)\{[\s\S]*?\n  \}\n/,
    "");
  check("DECOY: sub-branch successfully stripped from block", decoyBlock !== block);
  const { dom, document } = boot(OLD_DOM, decoyBlock);
  const win = dom.window;
  const tabpanel = document.querySelector('[data-mem="kb"]');
  const heads = document.querySelectorAll('[data-mem="kb"] > .req-head');
  check("DECOY: old DOM has the sub-title as a 2nd .req-head direct child", heads.length === 2);
  // click the SECOND req-head (the 逐行调权 title in its pre-fix shape) -> folds WHOLE CARD
  click(document, win, heads[1]);
  check("DECOY: with fix reverted, clicking sub-title FOLDS THE WHOLE CARD (bug reproduced)",
        tabpanel.classList.contains("is-collapsed"));
}

console.log("");
if (FAILURES.length) { console.log("FAILED ("+FAILURES.length+"): "+FAILURES.join(" | ")); process.exit(1); }
console.log("MEM-SUBSEC-NOFOLD: ALL GREEN");
process.exit(0);
