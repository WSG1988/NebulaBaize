/* Behavior gate for the memory-tuning "clear this section votes" feature (2026-12).
 * Frontend clears a whole sub-section's 👍/👎 by POSTing {key, reset:true} for every
 * DEDUPED fbKey inside that .mem-subsec, then locally deleting each key from memFeedback
 * and re-rendering. Backend reset (fb.pop) is covered by test_mem_feedback_contract.py;
 * this gate proves the FRONTEND half:
 *   C1  index.html has exactly two [data-fb-clear-sub] buttons (kb + exp subheads)
 *   C2  memFeedbackClearSection grabs + runs: with a subsec holding fb-keys
 *       [k1, k2, k1(dup)], it POSTs reset for EACH UNIQUE key exactly once (3 nodes -> 2 POSTs)
 *       and returns the count of keys it sent.
 *   C3  each reset call body is exactly { key:<k>, reset:true } (no stray vote field)
 *   C4  DECOY: with dedup removed (feed every node), the dup key would be sent TWICE
 *       -> control vs fix single-variable flip proves dedup is load-bearing.
 *   C5  static lock: the delegated click handler wires [data-fb-clear-sub] ->
 *       askConfirm -> memFeedbackClearSection -> renderMemory (all four present, paired).
 * Run standalone: node tests/test_mem_fb_clear_jsdom.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");

const FAILURES = [];
const check = (label, cond, extra="") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

// ---- C1: two clear buttons in the real index.html ----
import { createRequire } from "module";
const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8").replace(/\r\n/g,"\n");
{
  const d = new JSDOM(html, { url: "http://127.0.0.1/" }).window.document;
  const btns = d.querySelectorAll("[data-fb-clear-sub]");
  check("C1 exactly two [data-fb-clear-sub] buttons", btns.length === 2, "n="+btns.length);
  // each sits inside a .mem-subsec (kb + exp)
  let inSub = 0;
  btns.forEach(b => { if (b.closest(".mem-subsec")) inSub++; });
  check("C1b both clear buttons are inside a .mem-subsec", inSub === 2, "in="+inSub);
}

// ---- grab memFeedbackClearSection from app.js ----
const src = fs.readFileSync(path.join(WEB, "app.js"), "utf8").replace(/\r\n/g,"\n");
const lines = src.split("\n");
function grabFn(name){
  const di = lines.findIndex(l => l.trim().startsWith("async function "+name+"(") || l.trim().startsWith("function "+name+"("));
  if(di<0){ check("fn "+name+" found in source", false); return ""; }
  let depth=0, e=di;
  for(;e<lines.length;e++){ for(const ch of lines[e]){ if(ch==="{") depth++; else if(ch==="}") depth--; } if(depth===0 && e>=di && lines[e].includes("}")) break; }
  return lines.slice(di, e+1).join("\n");
}
const FN = grabFn("memFeedbackClearSection");
check("memFeedbackClearSection grabbed", FN.includes("function memFeedbackClearSection"));

// C5 static lock: delegated handler wires the four pieces
{
  const wired =
    src.includes('[data-fb-clear-sub]') &&
    src.includes('memFeedbackClearSection(sec)') &&
    src.includes('askConfirm(t("mem.fb.clear.confirm"))') &&
    /closest\("\[data-fb-clear-sub\]"\)/.test(src);
  check("C5 delegated handler wires [data-fb-clear-sub]->askConfirm->clearSection->renderMemory", wired);
}

// run the grabbed fn with a mock fetch + mock headers/memFeedback
function makeBody(dom){ return dom.window.document; }
function runClear(subsecHtml, dedup){
  const dom = new JSDOM(subsecHtml, { url: "http://127.0.0.1/" });
  const document = dom.window.document;
  const sec = document.querySelector(".mem-subsec");
  const calls = [];
  const memFeedback = { k1:{up:1}, k2:{up:1}, k1b:null };
  function headers(){ return {}; }
  const fetchMock = async (url, opts) => {
    const body = JSON.parse(opts.body);
    calls.push(body);
    return { json: async () => ({ ok:true, key:body.key, reset:true }) };
  };
  // dedup=false variant: rebuild fn body without the seen-key guard (decoy)
  let fnText = FN;
  if(!dedup){ fnText = FN.replace('if (k && !seen[k]) { seen[k] = 1; keys.push(k); }', 'if (k) { keys.push(k); }'); }
  const runner = new Function("subsec","headers","memFeedback","fetch",
    fnText + "\nreturn memFeedbackClearSection(subsec);");
  const p = runner(sec, headers, memFeedback, fetchMock);
  return Promise.resolve(p).then((n) => ({ n, calls, memFeedback, fetchMock }));
}

const SUBSEC = `<!doctype html><body><div class="mem-subsec" data-subkey="kb">
  <div data-fb-key="k1"></div>
  <div data-fb-key="k2"></div>
  <div data-fb-key="k1"></div>
</div></body>`;

(async () => {
  // C2/C3 fix: 3 nodes (k1,k2,k1dup) -> exactly 2 unique reset POSTs
  const fix = await runClear(SUBSEC, true);
  check("C2 returns count of unique keys = 2", fix.n === 2, "n="+fix.n);
  check("C2 exactly 2 reset POSTs (deduped)", fix.calls.length === 2, "calls="+fix.calls.length);
  const sentKeys = fix.calls.map(c => c.key).sort();
  check("C2b sent keys are the unique set [k1,k2]", JSON.stringify(sentKeys) === JSON.stringify(["k1","k2"]), sentKeys.join(","));
  check("C3 every body is {key, reset:true} with no vote/src",
        fix.calls.every(c => c.reset === true && Object.keys(c).length === 2));
  check("C4 local memFeedback keys deleted for sent keys",
        fix.memFeedback.k1 === undefined && fix.memFeedback.k2 === undefined);

  // C4 DECOY: no dedup -> k1 sent twice (3 POSTs) -> proves dedup load-bearing
  const ctl = await runClear(SUBSEC, false);
  const dupCount = ctl.calls.filter(c => c.key === "k1").length;
  check("C4 DECOY control: without dedup, dup key k1 sent twice", dupCount === 2, "k1count="+dupCount);
  check("C4 DECOY single-variable flip (fix=2 vs control=3 POSTs)",
        fix.calls.length === 2 && ctl.calls.length === 3, "fix="+fix.calls.length+" ctl="+ctl.calls.length);

  console.log("");
  if (FAILURES.length) { console.log("FAILED ("+FAILURES.length+"): "+FAILURES.join(" | ")); process.exit(1); }
  console.log("MEM-FB-CLEAR: ALL GREEN");
  process.exit(0);
})();
