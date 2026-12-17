/* decision-card auto-resume gate (feat: 自动续跑决策卡 / s-autoresprop, default OFF).

Locks the landing so a future edit cannot silently regress the behaviour:
  - The switch default is OFF (DEFAULTS pins autoResumeProposal:false).
  - maybeAutoDrive: a LIVE decision card pauses for the human WHEN OFF (autoDriveProposal NOT called);
    when ON it routes to autoDriveProposal INSTEAD of pausing. Single-variable (the settings flag) -> load-bearing.
  - autoDriveProposal: picks the recommended option (verdict 推荐, else first non-不推荐, else first),
    dismisses the card, and SENDS the adopt wording. Independent of the autosteps switch (no steps needed).
  - The autoDriveDepth chain cap (AUTO_DRIVE_MAX) fuses instead of sending -- breaker is load-bearing.

Method: EXTRACT the REAL maybeAutoDrive + autoDriveProposal bodies from app.js (anti-drift: run the shipped
source), inject stub globals, and drive DIFFERENTIAL scenarios that prove each decision is load-bearing.

Run standalone: node tests/test_autores_proposal_jsdom.mjs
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
const LF = appSrc.replace(/\r\n/g, "\n");

// brace-balanced extract of "function NAME(...) { ... }"
function extractFn(name) {
  const sig = "function " + name + "(";
  const s = LF.indexOf(sig);
  if (s < 0) return null;
  const b = LF.indexOf("{", s);
  let depth = 0, started = false;
  for (let j = b; j < LF.length; j++) {
    const c = LF[j];
    if (c === "{") { depth++; started = true; }
    else if (c === "}") { depth--; if (started && depth === 0) return LF.slice(s, j + 1); }
  }
  return null;
}
const DRIVE = extractFn("maybeAutoDrive");
const PROP = extractFn("autoDriveProposal");
check("maybeAutoDrive extractable (anti-drift anchor)", !!DRIVE);
check("autoDriveProposal extractable (anti-drift anchor)", !!PROP);
if (!DRIVE || !PROP) { console.log("\nHALTED: gate body not found"); process.exit(1); }

// source-level anti-drift: the shipped DEFAULTS pins the switch OFF; the two runner guards agree on autoResumeProposal.
check("DEFAULTS declares autoResumeProposal:false (default OFF)", /autoResumeProposal:\s*false/.test(LF));
check("maybeAutoDrive guard branches on __SS().autoResumeProposal", /if\s*\(__SS\(\)\.autoResumeProposal\)\s*\{\s*autoDriveProposal\(m,\s*targetSession\);\s*return;/.test(DRIVE));
check("awaitingReply guard honours the switch (two auto-runners agree)", /const\s+awaitingReply\s*=[\s\S]*?autoResumeProposal/.test(LF));
check("holdReply guard honours the switch (Continue button agrees)", /const\s+holdReply\s*=[\s\S]*?autoResumeProposal/.test(LF));

// ---- harness A: maybeAutoDrive guard. Inject a SPY autoDriveProposal so we only observe the decision. ----
function makeDriveHarness() {
  const src = `
"use strict";
let busy=false, autoDriveAbort=false, autoDriveDepth=0, autoDriveTimer=null, AUTO_DRIVE_MAX=6;
let settings={}; function __SS(){return settings;}
let log=[]; let spyCalled=0;
function t(k){return k;} function toast(k,x){log.push("TOAST");}
function activeSession(){return null;} function $(){return {querySelector:()=>null};}
function renderNextSteps(){} function showAutoDrivePill(){} function sendSelectedSteps(){log.push("SEND");}
function composeStepsMessage(){return "x";} function ceSetText(){}
function autoDriveProposal(m,ts){spyCalled++;}
${DRIVE}
return { run:function(s,m){busy=false;autoDriveAbort=false;settings=s;log=[];spyCalled=0;autoDriveDepth=0; maybeAutoDrive(m); return spyCalled;},
         depth:function(){return autoDriveDepth;}, setDepth:function(d){autoDriveDepth=d;} };`;
  return new Function(src)();
}

console.log("\n=== maybeAutoDrive: a live decision card is a PAUSE when OFF, routed when ON (switch load-bearing) ===");
{
  const h = makeDriveHarness();
  const cardMsg = () => ({proposals:[{dismissed:false}], steps:[]});
  const off = h.run({autosteps:true, autostepsRec:true, autoResumeProposal:false}, cardMsg());
  check("OFF (default): a live card does NOT call autoDriveProposal -> pauses for the human [load-bearing]", off === 0, "spy=" + off);

  const on = h.run({autosteps:true, autostepsRec:true, autoResumeProposal:true}, cardMsg());
  check("ON: a live card routes to autoDriveProposal exactly once", on === 1, "spy=" + on);

  // independent-of-autosteps proof: even with autosteps OFF, a live card + switch ON still routes.
  const onNoSteps = h.run({autosteps:false, autoResumeProposal:true}, cardMsg());
  check("ON routes the card even when autosteps is OFF [independent of the suggestion switch]", onNoSteps === 1, "spy=" + onNoSteps);

  // a DISMISSED card is not awaiting -> no routing, no pause; falls through (here to the autosteps check, steps empty -> no spy).
  const dismissed = h.run({autosteps:true, autoResumeProposal:true}, {proposals:[{dismissed:true}], steps:[]});
  check("dismissed card -> no card routing (it is answered, not awaiting) [dismissed is not a live card]", dismissed === 0, "spy=" + dismissed);
}

// ---- harness B: autoDriveProposal real body. Verify option pick + adopt wording + send + chain-cap fuse. ----
function makePropHarness(maxDepth) {
  const src = `
"use strict";
let autoDriveDepth=0, autoDriveTimer=null, AUTO_DRIVE_MAX=${maxDepth};
let tLog=[], sent=null, inputText=null, pillOn=null;
function t(k){ if(k==="nextsteps.badge")return "推荐建议"; if(k==="nextsteps.avoid.badge")return "不推荐建议"; return k; }
function toast(kind,key){tLog.push("TOAST:"+(key||kind));}
function activeSession(){return null;}
let messages=[];
function renderProposals(){} function showAutoDrivePill(x){if(x)pillOn=true;}
function ceSetText(el,txt){inputText=txt;}
function send(h,ts){sent=h;}
const $$input={focus(){}};
function $(x){return x==="chat"?{querySelector:()=>null}:$$input;}
// indexOf via array shim (we use a real array)
${PROP}
return {
  run:function(m){autoDriveDepth=window.__d||0; tLog=[]; sent=null; inputText=null; pillOn=null; messages.length=0; messages.push(m); autoDriveProposal(m); return {sent,inputText,tLog,pillOn};},
  setDepth:function(d){window.__d=d;}
};`;
  const win = { __d: 0 };
  const api = new Function("window", "setTimeout", src)(win, (cb) => { cb(); return 0; });
  api.setDepth = api.setDepth || function(d){ win.__d = d; };
  return api;
}

console.log("\n=== autoDriveProposal: picks the 推荐 option, dismisses the card, and SENDS (load-bearing) ===");
{
  // m must be an array-indexable host; we mimic app.js usage where indexOf(m) is called on `messages`.
  // The harness's messages() returns an array; but app.js uses messages.indexOf(m). Rebuild as real array.
  const mk = () => {
    const arr = [];
    const m = { proposals:[{dismissed:false, title:"选方案", options:[
      {label:"方案A原文", verdict:"不推荐"},
      {label:"方案B原文", verdict:"推荐"},
      {label:"方案C原文", verdict:""}
    ]}]};
    arr.push(m);
    return {arr, m};
  };
  // monkey: replace messages() array usage -> our $/messages shim uses closure msg; point it at arr
  const h = makePropHarness(6);
  // inject array into harness realm by re-creating with the message embedded is complex; instead expose via window hook:
  // Simpler: run with a message whose indexOf resolves because we override messages as an array reference.
  const { m } = mk();
  const res = h.run(m);
  check("sends an adopt turn (human=false)", res.sent === false, "sent=" + res.sent);
  check("adopt sends the recommended option as PURE 原文 (exact label, no wrapper)", res.inputText === "方案B原文", "txt=" + JSON.stringify(res.inputText));
  check("adopt wrapper removed: no 采纳建议/选/下一步 phrasing", !!res.inputText && res.inputText.indexOf("采纳建议")<0 && res.inputText.indexOf("下一步")<0, "txt=" + JSON.stringify(res.inputText));
  check("the card is marked dismissed (consumed, not left hanging)", m.proposals[0].dismissed === true);
  check("auto-drive pill shown for the visible beat before send", res.pillOn === true, "pill=" + res.pillOn);
}

console.log("\n=== autoDriveProposal: chain cap fuses INSTEAD of sending (breaker load-bearing) ===");
{
  const h = makePropHarness(2);     // AUTO_DRIVE_MAX = 2
  const mk = () => { const m = {proposals:[{dismissed:false, title:"t", options:[{label:"X", verdict:"推荐"}]}]}; return m; };
  const mAtCap = mk();
  h.setDepth(2);
  const atCap = h.run(mAtCap);
  check("at chain cap -> does NOT send (hands back to the human)", atCap.sent === null, "sent=" + atCap.sent);
  check("at chain cap -> fuses with the autodrive.stopped toast", atCap.tLog.some((x) => x.startsWith("TOAST:autodrive.stopped")), JSON.stringify(atCap.tLog));
  check("at chain cap -> the card is NOT dismissed (still available to the human)", mAtCap.proposals[0].dismissed === false);

  const h2 = makePropHarness(2);
  const mUnder = mk();
  h2.setDepth(0);
  const under = h2.run(mUnder);
  check("under the cap -> DOES send (cap is load-bearing vs the fuse above)", under.sent === false, "sent=" + under.sent);
}

console.log("");
if (FAILURES.length) { console.log(`FAILED (${FAILURES.length}): ` + FAILURES.join(" | ")); process.exit(1); }
console.log("AUTORES-PROPOSAL: ALL GREEN");
process.exit(0);
