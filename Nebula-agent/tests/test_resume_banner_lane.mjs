/* Auto-resume BANNER lane differential gate.
   Root-cause lock: the persistent msg-notice banner used to hardcode the GENERIC
   resume.stopped text for ALL four auto-resume lanes, so a user who raised one drawer
   knob saw "still interrupted after 2 resumes" with no way to tell WHICH lane fused.
   Fix: each fuse site stamps m.resumeLane; syncBanners selects the matching i18n key.
   Plus the early-done lane now appends a clickable "tune this knob" <a.msg-notice__fix>
   that jumps straight to the drawer field (the banner is textContent, so the link can't
   live inside the i18n string).

   Locks, against the SHIPPED source (anti-drift: run the real functions, not copies):
     L1  each lane fuse stamps the correct m.resumeLane (contention/early/empty/main).
     L2  syncBanners renders .msg-notice from the lane-specific key (early->resume.stopped.early,
         empty->resume.stopped.empty, contention->resume.stopped.contention); a message with NO
         resumeLane (stale/reloaded) falls back to the generic resume.stopped.
     L3  DECOY: neutralising only the early lane's SELECTED VALUE ("resume.stopped.early" ->
         "resume.stopped", the ternary stays syntactically valid) makes the early banner fall
         back to the generic key, proving the laneKey branch is load-bearing, not decorative.
     L4  the early banner appends exactly one <a.msg-notice__fix> whose text comes from
         resume.stopped.early.fix; a NON-early lane appends none (the link is lane-gated).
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
let AUTO_RESUME_MAX=24; let AUTO_RESUME_FLOOR=12; let EARLY_DONE_CAP=3;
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
  const mc = { notice: { code: "context_contention", resumable: true } };
  h.run({ autoresume: true, contentionMax: 1 }, { cont: 1 }, mc);
  check("contention fuse stamps resumeLane=contention", mc.resumeLane === "contention", "got=" + mc.resumeLane);
}
{
  const h = makeHarness();
  const me = { text: "我先去定位代码的落点：" };  // dangling narration tail, no plan, no ?/你
  h.run({ autoresume: true, earlyDoneCap: 2 }, { early: 2 }, me);
  check("early fuse stamps resumeLane=early", me.resumeLane === "early", "got=" + me.resumeLane);
}
{
  const h = makeHarness();
  const mx = { notice: { code: "empty_round", resumable: false } };
  h.run({ autoresume: true, emptyRoundMax: 1 }, { empty: 1 }, mx);
  check("empty fuse stamps resumeLane=empty", mx.resumeLane === "empty", "got=" + mx.resumeLane);
}
{
  const h = makeHarness();
  const mm = { truncated: true };
  h.run({ autoresume: true, autoresumeMax: 1 }, { main: 1 }, mm);
  check("main fuse stamps resumeLane=main", mm.resumeLane === "main", "got=" + mm.resumeLane);
}

// ---- a tiny fake-DOM banner renderer (records keys + the appended <a>) ----
function mkDocument2(store) {
  const document2 = {
    createTextNode: (txt) => ({ nodeType: 3, text: txt }),
    createElement: () => {
      const n = { _cls: "", _text: "", _attrs: {}, children: [], isConnected: true };
      Object.defineProperty(n, "className", { set(v) { n._cls = v; n.cls = v; }, get() { return n._cls; } });
      Object.defineProperty(n, "textContent", { set(v) { n._text = v; n._plain = v; }, get() { return n._text; } });
      n.setAttribute = (k, v) => { n._attrs[k] = v; };
      n._handlers = {}; n.addEventListener = (ev, fn) => { n._handlers[ev] = fn; };
      n.click = () => { if (n._handlers.click) n._handlers.click({ preventDefault(){} }); };
      n.appendChild = (c) => { n.children.push(c); store.all.push(c); return c; };
      n.remove = () => { const i = store.top.indexOf(n); if (i >= 0) store.top.splice(i, 1); };
      return n;
    },
  };
  return document2;
}
function renderBannerInto(src, m) {
  const store = { top: [], all: [] };
  const document2 = mkDocument2(store);
  const fakeBubble = {
    querySelector: (sel) => { const c = sel.split(".").pop(); return store.top.find((n) => n.cls === c) || null; },
    appendChild: (n) => { store.top.push(n); return n; },
  };
  const keys = [];
  const tStub = (k) => { keys.push(k); return "K:" + k; };
  const od = { called: 0 };
  const f = new Function("document", "t", "noticeText", "inflightToolName", "openDrawer", "setTimeout", "$",
    src.replace(/\r\n/g, "\n") + "\n;return syncBanners;");
  f(document2, tStub, () => "", () => "", () => { od.called++; }, (cb) => cb(),
    () => ({ value: "", focus() {}, scrollIntoView() {} }))(fakeBubble, m);
  const _fixClick = () => { const fx = (notice0 => (notice0 ? notice0.children.find(c => c.cls === "msg-notice__fix") : null))(fakeBubble.querySelector(":scope > .msg-notice")); if (fx) fx.click(); };
  const notice = store.top.find((n) => n.cls === "msg-notice");
  return { text: notice ? notice._plain : "", keys, notice, store, openDrawer: od, clickFix: _fixClick };
}

// ---- extract the REAL syncBanners (anti-drift) ----
const gs = /function syncBanners\(bubble, m\) \{[\s\S]*?\r?\n\}/.exec(appSrc);
check("syncBanners extractable (anti-drift anchor)", !!gs);
if (!gs) { console.log("\nHALTED: syncBanners not found"); process.exit(1); }
const SYNC = gs[0];

console.log("\n=== L2: syncBanners renders .msg-notice from the lane-specific key ===");
{
  const early = renderBannerInto(SYNC, { resumeExhausted: 2, resumeLane: "early", canContinue: true });
  check("early banner uses resume.stopped.early key", early.keys.includes("resume.stopped.early"), JSON.stringify(early.keys));
  const empty = renderBannerInto(SYNC, { resumeExhausted: 12, resumeLane: "empty", canContinue: true });
  check("empty banner uses resume.stopped.empty key", empty.keys.includes("resume.stopped.empty"), JSON.stringify(empty.keys));
  const cont = renderBannerInto(SYNC, { resumeExhausted: 2, resumeLane: "contention", canContinue: true });
  check("contention banner uses resume.stopped.contention key", cont.keys.includes("resume.stopped.contention"), JSON.stringify(cont.keys));
  const stale = renderBannerInto(SYNC, { resumeExhausted: 5 });
  check("stale (no resumeLane) falls back to generic resume.stopped", stale.keys.includes("resume.stopped"), JSON.stringify(stale.keys));
}

console.log("\n=== L3: DECOY -- neutralise only the early lane's selected VALUE (ternary stays valid) ===");
{
  check("SYNC has exactly one early-lane value literal", (SYNC.match(/"resume\.stopped\.early"/g) || []).length === 1,
        "n=" + (SYNC.match(/"resume\.stopped\.early"/g) || []).length);
  const decoy = SYNC.replace(/"resume\.stopped\.early"/g, '"resume.stopped"');
  check("decoy altered the source (early value gone)", decoy !== SYNC && (decoy.match(/"resume\.stopped\.early"/g) || []).length === 0);
  const d = renderBannerInto(decoy, { resumeExhausted: 2, resumeLane: "early" });
  check("DECOY: early banner main text is no longer resume.stopped.early (lock is load-bearing)", !d.keys.includes("resume.stopped.early") && d.keys.includes("resume.stopped"), "keys=" + d.keys.join(","));
}

console.log("\n=== L4: early banner appends a lane-gated <a.msg-notice__fix>; non-early lanes append none ===");
{
  const early = renderBannerInto(SYNC, { resumeExhausted: 3, resumeLane: "early", canContinue: true });
  const fix = (early.notice ? early.notice.children : []).find((c) => c.cls === "msg-notice__fix");
  check("early banner appends exactly one <a.msg-notice__fix>", (early.notice.children.filter((c) => c.cls === "msg-notice__fix")).length === 1,
        "children=" + early.notice.children.map((c) => c.cls).join(","));
  check("that link's text comes from resume.stopped.early.fix", !!fix && fix._plain === "K:resume.stopped.early.fix", fix ? fix._plain : "no fix");
  // a NON-early lane must NOT get the knob-tuning link (it's about the early budget specifically)
  const empty = renderBannerInto(SYNC, { resumeExhausted: 5, resumeLane: "empty", canContinue: true });
  const emptyFix = (empty.notice ? empty.notice.children : []).find((c) => c.cls === "msg-notice__fix");
  check("empty lane appends NO msg-notice__fix link (link is early-gated)", !emptyFix, "found=" + (emptyFix && emptyFix._plain));
  // L4b: clicking the early link opens the drawer (the listener is load-bearing)
  const clickTest = renderBannerInto(SYNC, { resumeExhausted: 3, resumeLane: "early", canContinue: true });
  check("clicking the fix link calls openDrawer (listener is load-bearing)", (() => { clickTest.clickFix(); return clickTest.openDrawer.called === 1; })(), "calls=" + clickTest.openDrawer.called);
}

console.log("");
if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + "): " + FAILURES.join(" | ")); process.exit(1); }
console.log("RESUME-BANNER-LANE: ALL GREEN");
process.exit(0);
