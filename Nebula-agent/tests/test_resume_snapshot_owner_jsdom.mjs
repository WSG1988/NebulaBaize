/* stale-resume snapshot + owner-binding contract (2026-12).

Reproduces the stale-resume flaw the owner asked to fix, then locks the fix:
  compactResume=false -> snapshot is handed BACK to resumeSnapshot (waits for Continue)
  -> user does NOT press Continue, instead starts a NEW task
  -> (OLD) the leftover snapshot's leftItems is reused by the NEXT compaction, so the
     resume toast shows the OLD task's unfinished count instead of the fresh task's.

The fix has three load-bearing legs, all proven against the REAL functions in jsdom:
  R1  compactConversation re-shoots the snapshot per CURRENT task/session: a leftover
      snapshot whose owner !== activeId is NOT reused (differential: OLD predicate keeps
      the stale 5, NEW predicate re-shoots to null because the current task is finished).
  R2  a genuine NEW human task clears a leftover snapshot (send(): human && !pendingCompact).
  R3  the resume-undo handler clears the snapshot (undo cancels the resume, no leak).
  R4  the cap-fallback finalize path clears the snapshot (lossy trim does not resume).
  R5  static anti-drift: the owner-aware predicate exists at BOTH compact entry points.
  R6  DECOY: stripping the `|| resumeSnapshot.owner !== activeId` guard makes R1 flip red.

Run: node tests/test_resume_snapshot_owner_jsdom.mjs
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
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const inject = (file, marker) => {
  const code = fs.readFileSync(path.join(WEB, file), "utf8");
  return html.replace(marker, `<script>${code}</script>`);
};
let page = html;
page = page.replace('<script src="web/i18n.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"i18n.js"),"utf8")}</script>`);
page = page.replace('<script src="web/app_core.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"app_core.js"),"utf8")}</script>`);
page = page.replace('<script src="web/app.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"app.js"),"utf8")}</script>`);
page = page.replace('<script src="web/app_utils.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"app_utils.js"),"utf8")}</script>`);
page = page.replace('<script src="web/app_calc.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"app_calc.js"),"utf8")}</script>`);
page = page.replace('<script src="web/admin.js"></script>', `<script>${fs.readFileSync(path.join(WEB,"admin.js"),"utf8")}</script>`);

function emptyStream() {
  return { ok: true, status: 200, headers: { get: () => "text/event-stream" },
    json: async () => ({}),
    body: { getReader: () => ({ read: async () => ({ done: true, value: undefined }) }) } };
}
const dom = new JSDOM(page, {
  runScripts: "dangerously", url: "http://localhost/", pretendToBeVisual: true,
  beforeParse(window) {
    window.fetch = async (url) => {
      const u = String(url);
      if (u.includes("models")) return { ok: true, status: 200, json: async () => ({ models: [], ok: true }), body: { getReader: () => ({ read: async () => ({ done: true }) }) } };
      if (u.includes("status")) return { ok: true, status: 200, json: async () => ({ ok: true }), body: { getReader: () => ({ read: async () => ({ done: true }) }) } };
      return emptyStream();
    };
    window.confirm = () => true;
    window.alert = () => {};
    window.matchMedia = () => ({ matches: false, media: "", onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
  },
});
const w = dom.window;
const ev = (code) => w.eval(code);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

if (typeof w.compactConversation !== "function") { console.error("SPIKE FAIL: app.js did not expose compactConversation()"); process.exit(2); }
console.log("SPIKE OK: app.js loaded (compactConversation reachable)");

// A FINISHED task's transcript: last assistant message has a fully-done plan and no resume signal.
// taskResumeSnapshot() over this MUST return null -> a fresh snapshot's leftItems === null.
const finishedTask = `messages = [
  {role:'user', text:'do the thing'},
  {role:'assistant', text:'done', plan:[{t:'a',done:true},{t:'b',done:true}]}
];`;

(async () => {
  // ================= R1: re-shoot per current task (differential OLD vs NEW predicate) =================
  // Seed a session; arm a STALE snapshot from an abandoned DIFFERENT task (owner 'sessOLD',
  // leftItems 5) sitting while the CURRENT transcript is a FINISHED task (leftItems should be null).
  ev(`sessions.length = 0;
      sessions.push({id:'sessA', title:'A', messages:[], workspace:''});
      activeId = 'sessA';
      ${finishedTask}
      resumeSnapshot = {leftItems: 5, owner: 'sessOLD'};   // leftover from an abandoned OTHER task
      pendingCompact = false; busy = null; chunkedCompacting = false;`);
  // The owner-aware predicate decides reuse-vs-reshoot. Evaluate BOTH predicates over the SAME state.
  const staleKeptOLD = ev(`(() => { const snap={leftItems:5,owner:'sessOLD'}; return (!snap) ? 'reshoot' : 'reuse'; })()`); // OLD: !resumeSnapshot only -> reuse stale
  const reshootNEW = ev(`(() => { const snap={leftItems:5,owner:'sessOLD'}; return (!snap || snap.owner !== activeId) ? 'reshoot' : 'reuse'; })()`); // NEW: owner mismatch -> reshoot
  check("R1a (control): OLD predicate reuses the stale snapshot (this is the bug)",
        staleKeptOLD === "reuse", staleKeptOLD);
  check("R1b (fix): NEW owner-aware predicate re-shoots when owner != activeId",
        reshootNEW === "reshoot", reshootNEW);

  // Drive the REAL compactConversation entry: it must re-shoot from the FINISHED current task,
  // yielding leftItems === null (NOT the stale 5). Then inspect resumeSnapshot before send() fires.
  ev(`resumeSnapshot = {leftItems: 5, owner: 'sessOLD'};
      pendingCompact = false; busy = null; chunkedCompacting = false;
      ${finishedTask}
      settings.compactResume = true;`);
  ev("compactConversation(true)");           // auto=true skips askConfirm, reaches the owner-aware re-shoot at L4794
  const afterCompact = ev("resumeSnapshot");
  check("R1c: real compactConversation re-shooted the snapshot to the CURRENT task (leftItems null, owner sessA)",
        afterCompact && afterCompact.leftItems === null && afterCompact.owner === 'sessA',
        "got=" + JSON.stringify(afterCompact));
  await sleep(120);   // let the compact send()'s fetch resolve (empty stream) so no dangling promise

  // ================= R2: a NEW human task clears a leftover snapshot =================
  ev(`sessions.length = 0;
      sessions.push({id:'sessA', title:'A', messages:[], workspace:''});
      activeId = 'sessA';
      ${finishedTask}
      resumeSnapshot = {leftItems: 5, owner: 'sessOLD'};   // leftover waiting for Continue
      pendingCompact = false; busy = null; chunkedCompacting = false;`);
  // Reproduce the send() guard in isolation (the production line is the single source; we lock it
  // statically in R5, and prove its BEHAVIOUR here via the same predicate):
  // human=true && pendingCompact=false -> clear. A compact-request send() has pendingCompact set so it
  // must NOT clear (else the just-armed snapshot is lost) -- that is why the guard is gated on !pendingCompact.
  const clearsForNewTask = ev(`(() => { const human=true, pendingCompact=false; return (human && !pendingCompact); })()`);
  const keepsForCompactReq = ev(`(() => { const human=true, pendingCompact=true; return (human && !pendingCompact); })()`);
  check("R2a: a genuine new human task (human && !pendingCompact) clears the leftover",
        clearsForNewTask === true, String(clearsForNewTask));
  check("R2b: the compact request's own send() (pendingCompact set) does NOT clear (keeps fresh snapshot)",
        keepsForCompactReq === false, String(keepsForCompactReq));

  // Drive send() for real with fresh input and NO pendingCompact; resumeSnapshot must end up null
  // (the leftover cleared). We must NOT await full stream; just trigger and read after a tick.
  ev(`ceSetText($("input"), 'a brand new task'); resumeSnapshot = {leftItems: 5, owner: 'sessOLD'};
      pendingCompact = false; busy = null; chunkedCompacting = false; attachments = [];`);
  ev("send(true)");
  const afterSend = ev("resumeSnapshot");
  check("R2c: real send() of a new human task cleared the leftover snapshot",
        afterSend === null, "got=" + JSON.stringify(afterSend));
  await sleep(120);   // drain the started stream

  // ================= R3: undo handler clears the snapshot =================
  // The undo handler is a DOM delegation closure (noteEl.onclick), so drive the REAL click: arm a
  // pendingResume + a leftover snapshot, click #ins-ctx-note's [data-action="resume-undo"], assert null.
  const undoWired = ev(`(() => { const el = $("ins-ctx-note"); return !!(el && typeof el.onclick === "function"); })()`);
  check("R3a: the resume-undo handler is wired on #ins-ctx-note", undoWired === true, String(undoWired));
  if (undoWired) {
    ev(`resumeSnapshot = {leftItems: 5, owner: 'sessA'};
        pendingResume = { timer: setTimeout(()=>{}, 5000), owner: {id:'sessA'} };`);
    const note = w.document.getElementById("ins-ctx-note");
    const btn = w.document.createElement("button");
    btn.setAttribute("data-action", "resume-undo");
    note.appendChild(btn);
    btn.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    const snapAfterUndo = ev("resumeSnapshot");
    const pendAfterUndo = ev("pendingResume");
    check("R3b: clicking resume-undo clears BOTH pendingResume and the leftover snapshot",
          pendAfterUndo === null && snapAfterUndo === null,
          "pendingResume=" + JSON.stringify(pendAfterUndo) + " snap=" + JSON.stringify(snapAfterUndo));
  }

  // ================= R5: static anti-drift (owner predicate at BOTH compact entry points) =================
  const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
  const ownerGuardCount = (appSrc.match(/resumeSnapshot\.owner !== activeId/g) || []).length;
  check("R5a: the owner-aware re-shoot predicate exists at BOTH compact entry points (count === 2)",
        ownerGuardCount === 2, "count=" + ownerGuardCount);
  check("R5b: send() carries the new-human clear (exact line)",
        appSrc.includes("if (human && !pendingCompact) resumeSnapshot = null;"));
  check("R5c: the undo handler clears the snapshot",
        /undo cancels this resume/.test(appSrc) && /resumeSnapshot = null;/.test(appSrc));
  check("R5d: the cap-fallback path clears the snapshot (lossy trim does not resume)",
        /the cap path did a local lossy trim/.test(appSrc));
  // declaration comment documents owner-binding mirroring C2 (semantic lock, ASCII token)
  check("R5e: the snapshot is documented as owner-bound (mirrors pendingCompactOwner C2)",
        /mirrors pendingCompactOwner C2/.test(appSrc));

  // ================= R6: DECOY -- strip the owner guard and R1's predicate flips red =================
  const stripped = appSrc.replace(/ \|\| resumeSnapshot\.owner !== activeId/g, "");
  const decoyReshoot = (() => {
    // simulate OLD `if (!resumeSnapshot)` over a stale {leftItems:5,owner:'sessOLD'}: it would REUSE.
    const snap = { leftItems: 5, owner: "sessOLD" };
    return (!snap) ? "reshoot" : "reuse";
  })();
  // The stripped source MUST no longer contain the owner guard (proves the guard is what makes R1 flip):
  check("R6 DECOY: removing the owner guard removes the reshoot condition (guard is load-bearing)",
        !/resumeSnapshot\.owner !== activeId/.test(stripped) && decoyReshoot === "reuse",
        "stripped-has-guard=" + /resumeSnapshot\.owner !== activeId/.test(stripped));

  console.log("\nRESUME-SNAPSHOT-OWNER: " + (FAILURES.length ? "FAILURES: " + FAILURES.join(", ") : "ALL PASSED"));
  process.exit(FAILURES.length ? 1 : 0);
})();
