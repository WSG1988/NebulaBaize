/* Auto-resume BANNER lane differential gate.
   Root-cause lock: the persistent msg-notice banner used to hardcode the GENERIC
   resume.stopped text for ALL four auto-resume lanes, so a user who raised one drawer
   knob saw "still interrupted after 2 resumes" with no way to tell WHICH lane fused.
   Fix: each fuse site stamps m.resumeLane; syncBanners selects the matching i18n key.

   Locks, against the SHIPPED source (anti-drift: run the real functions, not copies):
     L1  each lane fuse stamps the correct m.resumeLane (contention/early/empty/main).
     L2  syncBanners renders .msg-notice from the lane-specific key (early->resume.stopped.early,
         empty->resume.stopped.empty, contention->resume.stopped.contention); a message with NO
         resumeLane (stale/reloaded) falls back to the generic resume.stopped.
     L3  DECOY: neutralising only the early lane's SELECTED VALUE ("resume.stopped.early" ->
         "resume.stopped", the ternary stays syntactically valid) makes the early banner fall
         back to the generic key, proving the laneKey branch is load-bearing, not decorative.
   Pure stdlib; prints ASCII only. Run: node tests/test_resume_banner_lane.mjs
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

// ---- extract the REAL maybeAutoResume + looksLikeNarration (anti-drift) ----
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
let continueRequested=false; function compactConversation(){tLog.push("COMPACT");}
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

console.log("\n=== L1: each lane fuse stamps the correct m.resumeLane ===");
{
  const h = makeHarness();
  // contention fuse (cont chain at its cap): must stamp "contention"
  const mc = { notice: { code: "context_contention", resumable: true } };
  h.run({ autoresume: true, contentionMax: 1 }, { cont: 1 }, mc);
  check("contention fuse stamps resumeLane=contention", mc.resumeLane === "contention", "got=" + mc.resumeLane);
}
{
  // early fuse (early chain at its cap): narration text, no plan, not awaiting reply
  const h = makeHarness();
  const me = { text: "我先去定位代码的落点：" };  // dangling narration tail, no plan, no ?/你
  h.run({ autoresume: true, earlyDoneCap: 1 }, { early: 1 }, me);
  check("early fuse stamps resumeLane=early", me.resumeLane === "early", "got=" + me.resumeLane);
}
{
  // empty fuse (empty chain at its cap)
  const h = makeHarness();
  const mx = { notice: { code: "empty_round", resumable: false } };
  h.run({ autoresume: true, emptyRoundMax: 1 }, { empty: 1 }, mx);
  check("empty fuse stamps resumeLane=empty", mx.resumeLane === "empty", "got=" + mx.resumeLane);
}
{
  // main fuse (truncated, main chain at cap): must stamp "main"
  const h = makeHarness();
  const mm = { truncated: true };
  h.run({ autoresume: true, autoresumeMax: 1 }, { main: 1 }, mm);
  check("main fuse stamps resumeLane=main", mm.resumeLane === "main", "got=" + mm.resumeLane);
}

// ---- a tiny fake-DOM banner renderer that records which i18n key resolves to msg-notice ----
function renderBannerInto(src, m) {
  const nodes = [];
  const fakeBubble = {
    querySelector: (sel) => { const c = sel.split(".").pop(); return nodes.find((n) => n.cls === c) || null; },
    appendChild: (n) => { nodes.push(n); return n; },
  };
  let usedKey = null;
  const document2 = {
    createElement: () => {
      const n = { _cls: "", _text: "", isConnected: true };
      Object.defineProperty(n, "className", { set(v) { n._cls = v; n.cls = v; }, get() { return n._cls; } });
      Object.defineProperty(n, "textContent", { set(v) { n._text = v; }, get() { return n._text; } });
      n.remove = () => { nodes.splice(nodes.indexOf(n), 1); };
      return n;
    },
  };
  const f = new Function("document", "t", "noticeText", "inflightToolName",
    src.replace(/\r\n/g, "\n") + "\n;return syncBanners;");
  f(document2, (k) => { usedKey = k; return "K:" + k; }, () => "", () => "")(fakeBubble, m);
  const notice = nodes.find((n) => n.cls === "msg-notice");
  return { text: notice ? notice._text : "", usedKey };
}

// ---- extract the REAL syncBanners (anti-drift) and run it on a fake bubble ----
const gs = /function syncBanners\(bubble, m\) \{[\s\S]*?\r?\n\}/.exec(appSrc);
check("syncBanners extractable (anti-drift anchor)", !!gs);
if (!gs) { console.log("\nHALTED: syncBanners not found"); process.exit(1); }
const SYNC = gs[0];

console.log("\n=== L2: syncBanners renders .msg-notice from the lane-specific key ===");
{
  const early = renderBannerInto(SYNC, { resumeExhausted: 2, resumeLane: "early", canContinue: true });
  check("early banner uses resume.stopped.early key", early.usedKey === "resume.stopped.early", JSON.stringify(early));
  const empty = renderBannerInto(SYNC, { resumeExhausted: 12, resumeLane: "empty", canContinue: true });
  check("empty banner uses resume.stopped.empty key", empty.usedKey === "resume.stopped.empty", JSON.stringify(empty));
  const cont = renderBannerInto(SYNC, { resumeExhausted: 2, resumeLane: "contention", canContinue: true });
  check("contention banner uses resume.stopped.contention key", cont.usedKey === "resume.stopped.contention", JSON.stringify(cont));
  // stale/reloaded message carries resumeExhausted but NO resumeLane -> generic fallback
  const stale = renderBannerInto(SYNC, { resumeExhausted: 5 });
  check("stale (no resumeLane) falls back to generic resume.stopped", stale.usedKey === "resume.stopped", JSON.stringify(stale));
}

console.log("\n=== L3: DECOY -- neutralise only the early lane's selected VALUE (ternary stays valid) ===");
{
  // The fully-quoted value "resume.stopped.early" appears exactly once in the laneKey ternary.
  // Replace ONLY that value (not the condition), so the ternary stays legal and an early
  // banner falls back to the generic key.
  check("SYNC has exactly one early-lane value literal", (SYNC.match(/"resume\.stopped\.early"/g) || []).length === 1,
        "n=" + (SYNC.match(/"resume\.stopped\.early"/g) || []).length);
  const decoy = SYNC.replace(/"resume\.stopped\.early"/g, '"resume.stopped"');
  check("decoy altered the source (early value gone, generic now 1x more)",
        decoy !== SYNC && (decoy.match(/"resume\.stopped\.early"/g) || []).length === 0);
  const d = renderBannerInto(decoy, { resumeExhausted: 2, resumeLane: "early" });
  check("DECOY: early banner no longer uses resume.stopped.early (lock is load-bearing)", d.usedKey !== "resume.stopped.early", "usedKey=" + d.usedKey);
}

console.log("");
if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + "): " + FAILURES.join(" | ")); process.exit(1); }
console.log("RESUME-BANNER-LANE: ALL GREEN");
process.exit(0);
