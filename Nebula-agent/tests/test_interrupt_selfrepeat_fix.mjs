/* A+B fix differential gate for "always interrupted" self-repeat.
   Root cause (read from source): the early-done lane re-fed the resume prompt when my
   turn ENDED on a forward-looking verb ("先/继续/正在…") even though that turn had ALREADY
   CALLED TOOLS (the screenshot showed "13 次工具调用 / 5 次 思考" turns that were actively
   working yet got auto-resumed). Plus the resume prompt itself contained NARRATE verbs
   (继续/接着/先) which the model echoes back on the next turn -> infinite self-repeat.

   Two fixes, both proven load-bearing here:
     B  toolRanThisTurn guard: if the assistant message actually ran a tool this turn
        (m.tools has a done/error entry), it is genuinely progressing -> NOT a premature
        close, so the early lane must NOT fire (for both the plan and narration sub-lanes).
     A2 resume-prompt hygiene: chat.resume.cmd must not contain any EARLY_NARRATE_RE verb,
        so re-feeding it cannot seed the next premature-close.

   Anti-drift: run the REAL maybeAutoResume (+ the extracted looksLikeNarration) and read
   the REAL i18n chat.resume.cmd. Pure stdlib, ASCII-only verdicts.
   Run: node tests/test_interrupt_selfrepeat_fix.mjs
*/
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, "..", "serve", "web");
const FAILURES = [];
const check = (label, cond, extra) => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};
const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
const calcSrc = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8");
const i18Src = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");

// extract the REAL maybeAutoResume + looksLikeNarration
const gm = /function maybeAutoResume\(m(?:, targetSession = null)?\) \{[\s\S]*?\r?\n\}/.exec(appSrc);
check("maybeAutoResume extractable (anti-drift anchor)", !!gm);
if (!gm) { console.log("\nHALTED: gate body not found"); process.exit(1); }
const GATE = gm[0];
const NARR = (function () {
  const s = calcSrc.indexOf("const EARLY_NARRATE_RE");
  if (s < 0) return "";
  const f = calcSrc.indexOf("function looksLikeNarration", s);
  if (f < 0) return "";
  let depth = 0, started = false;
  for (let j = f; j < calcSrc.length; j++) {
    const c = calcSrc[j];
    if (c === "{") { depth++; started = true; }
    else if (c === "}") { depth--; if (started && depth === 0) return calcSrc.slice(s, j + 1); }
  }
  return "";
})();

function makeHarness() {
  const src = `
"use strict";
let AUTO_RESUME_MAX=24; let AUTO_RESUME_FLOOR=12; let EARLY_DONE_CAP=2;
let autoResumeChain=0, emptyRoundChain=0, earlyDoneChain=0, contentionChain=0;
let busy=false; let settings={};
function __SS(){return settings;}
let tLog=[]; function t(k){tLog.push(k);return k;}
function toast(kind,k1,k2){tLog.push("TOAST:"+k1+"|"+(k2||""));}
function renderChat(){} function ceSetText(){} let resumeSnapshot=null;
let continueRequested=false;
let pendingResume=null; function compactConversation(){tLog.push("COMPACT");}
function taskResumeSnapshot(){return {leftItems:null};}
function send(){} let resumeBadge=null; function renderInspector(){}
function $(){return {value:""};} function activeSession(){return null;}
${NARR.replace(/\r\n/g, "\n")}
${GATE.replace(/\r\n/g, "\n")}
return { run: function(s, seeds, m){ busy=false; settings=s; tLog=[];
  autoResumeChain=seeds.main||0; emptyRoundChain=seeds.empty||0;
  earlyDoneChain=seeds.early||0; contentionChain=seeds.cont||0;
  return maybeAutoResume(m); },
  tlog: ()=>tLog };`;
  return new Function("setTimeout", src)((cb) => { cb(); return 0; });
}

console.log("\n=== B: a turn that RAN A TOOL this turn is genuinely working -> early lane must NOT fire ===");
{
  // narration close (would carry without the guard) BUT a tool actually completed -> exempt
  const narrWorked = { text: "目录为空、Node v24 可用。现在开始写 app.js patch。",
                       tools: [{ name: "shell__exec", state: "done", result: "ok" }] };
  const carried = makeHarness().run({ autoresume: true, autoresumeMax: 24, emptyRoundMax: 2, earlyDoneCap: 2 },
                                    { early: 0 }, narrWorked);
  check("narration close + tool ran this turn -> NOT early-resumed (B guard)", carried === false, "carried=" + carried);

  // narration close, NO tool ran -> still carries (B guard is tool-gated, not a blanket off)
  const narrIdle = { text: "目录为空、Node v24 可用。现在开始写 app.js patch。" };
  const carried2 = makeHarness().run({ autoresume: true, autoresumeMax: 24, emptyRoundMax: 2, earlyDoneCap: 2 },
                                     { early: 0 }, narrIdle);
  check("narration close + NO tool this turn -> still carried [B guard is load-bearing, not a kill-switch]", carried2 === true, "carried=" + carried2);

  // a tool in 'writing'/'running' (not yet done) must NOT count as "ran" -> still carries
  const narrRunning = { text: "现在开始写 patch。", tools: [{ name: "x", state: "running" }] };
  const carried3 = makeHarness().run({ autoresume: true, autoresumeMax: 24, emptyRoundMax: 2, earlyDoneCap: 2 },
                                     { early: 0 }, narrRunning);
  check("tool only 'running' (not done) -> still carried [guard counts done/error only]", carried3 === true, "carried=" + carried3);

  // DECOY: strip the B guard clause from the real source; the same worked turn now carries
  // (proving the guard, not something else, is what exempts it).
  const decoySrc = GATE.replace(/&&\s*!\s*(?:early)?[Tt]oolRan\b/g, "");
  check("DECOY alters the source (the guard usage && !toolRan is gone)", decoySrc !== GATE && !/&&\s*!\s*toolRan\b/.test(decoySrc), "len " + GATE.length + "->" + decoySrc.length);
  if (decoySrc !== GATE) {
    const src2 = `
"use strict";
let AUTO_RESUME_MAX=24; let AUTO_RESUME_FLOOR=12; let EARLY_DONE_CAP=2;
let autoResumeChain=0, emptyRoundChain=0, earlyDoneChain=0, contentionChain=0;
let busy=false; let settings={};
function __SS(){return settings;}
let tLog=[]; function t(k){tLog.push(k);return k;}
function toast(k1,k2){tLog.push(k1);}
function renderChat(){} function ceSetText(){} let resumeSnapshot=null;
let continueRequested=false;
let pendingResume=null; function compactConversation(){}
function taskResumeSnapshot(){return {leftItems:null};}
function send(){} let resumeBadge=null; function renderInspector(){}
function $(){return {value:""};} function activeSession(){return null;}
${NARR.replace(/\r\n/g, "\n")}
${decoySrc.replace(/\r\n/g, "\n")}
return { run: function(m){ busy=false; settings={autoresume:true,autoresumeMax:24,emptyRoundMax:2,earlyDoneCap:2};
  earlyDoneChain=0; return maybeAutoResume(m); } };`;
    const decoyRun = new Function("setTimeout", src2)((cb)=>{cb();return 0;});
    const dCarry = decoyRun.run({ text: "现在开始写 patch。", tools: [{ name: "shell__exec", state: "done", result: "ok" }] });
    check("DECOY (guard stripped): the SAME worked turn now carries -> B guard is load-bearing", dCarry === true, "carried=" + dCarry);
  }
}

console.log("\n=== A2: the resume prompt must not seed a premature close (no EARLY_NARRATE_RE verb) ===");
{
  // grab the EARLY_NARRATE_RE alternation tokens straight from app_calc.js
  const reMatch = /const EARLY_NARRATE_RE = \/([^/]+)\//.exec(calcSrc);
  check("EARLY_NARRATE_RE extractable", !!reMatch);
  const verbs = reMatch ? reMatch[1].split("|") : [];
  // find every chat.resume.cmd value (zh + en) in i18n.js
  const cmdVals = [...i18nCmds(i18Src)];
  check("chat.resume.cmd present in BOTH languages", cmdVals.length === 2, "count=" + cmdVals.length);
  for (const v of cmdVals) {
    const hits = verbs.filter((vb) => v.indexOf(vb) >= 0);
    check("a chat.resume.cmd value contains NO forward verb", hits.length === 0, "verb-hits=" + JSON.stringify(hits) + " :: " + v.slice(0, 40));
  }
  // the plan-re-check core (the thing test_early_done_lane relies on) must SURVIVE A2
  const hasRecheckZh = cmdVals.some((v) => v.indexOf("计划清单") >= 0 && v.indexOf("未勾") >= 0);
  const hasRecheckEn = cmdVals.some((v) => /plan checklist/i.test(v) && /unchecked/i.test(v));
  check("A2 kept the zh plan-re-check wording", hasRecheckZh);
  check("A2 kept the en plan-re-check wording", hasRecheckEn);
}
function i18nCmds(i18) {
  const out = [];
  const re = /"chat\.resume\.cmd"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(i18))) out.push(m[1]);
  return out;
}

console.log("");
if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + "): " + FAILURES.join(" | ")); process.exit(1); }
console.log("INTERRUPT-SELFREPEAT-FIX: ALL GREEN");
process.exit(0);
