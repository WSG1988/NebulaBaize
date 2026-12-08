// Static + runtime contract lock for the app_core.js C-tier assembly scaffold (phase 3 precondition of
// docs/app-module-split-plan.md). Mirrors test_app_calc_contract / test_app_data_contract (pure static read,
// ASCII-only diagnostics, process.exit(0/1)) but adds a tiny REAL-RUN probe because app_core is a fresh module
// whose value is its ASSEMBLER BEHAVIOUR (register must not clobber, get/set round-trip), not just a moved leaf.
// Locks:
//   L1  load ORDER : index.html loads web/app_core.js AFTER web/app_data.js and BEFORE web/app.js (the seam
//                    must exist before any future view extraction cut out of app.js can resolve AppState).
//   L2  namespace  : app_core.js declares window.AppState and the assembler API (register/get/set/has/keys);
//                    app.js MUST NOT re-define window.AppState itself (single source of truth = app_core).
//   L3  0-ref / runtime-only : app.js references AppState ONLY ever from a function BODY at RUN time, NEVER
//                    from a col-0 top-level const/let/assignment init (that would boot-reach AppState before
//                    every per-test win.eval(app.js) that omits app_core.js -> the exact 'is not defined'
//                    churn that froze B-tier). app.js now WIRES the seam from such a run-time guard
//                    (registerHelper('esc'/'scopeName')), so it references AppState but never col-0.
//   L4  classic script (shares global realm, no type=module).
//   RUN real-run probe: eval app_core.js source in a fake-window vm and assert register is idempotent
//       (no clobber), get/set round-trips, keys()/has() reflect the namespace minus __core__.
// Decoys strip the tag / re-define AppState in app.js / add a col-0 AppState init to prove each lock
// load-bearing. The fingerprint marker NB‑APPLAYER‑2026‑09 lives only in app_core.js; this test file builds
// its SPDX needle by concatenation so fingerprint_scan never sees a self-referential marker here.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const WEB = join(dirname(fileURLToPath(import.meta.url)), "..", "serve", "web");
const INDEX = join(WEB, "index.html");
const DATA  = join(WEB, "app_data.js");
const CORE  = join(WEB, "app_core.js");
const APPJS = join(WEB, "app.js");

let fails = 0;
function ok(cond, label) { if (cond) console.log("PASS " + label); else { console.log("FAIL " + label); fails++; } }

const index = readFileSync(INDEX, "utf8").replace(/\r\n/g, "\n");
const core  = readFileSync(CORE, "utf8").replace(/\r\n/g, "\n");
const appjs = readFileSync(APPJS, "utf8").replace(/\r\n/g, "\n");
const utilsSrc = readFileSync(join(WEB, "app_utils.js"), "utf8").replace(/\r\n/g, "\n");

// ---- L1 load order app_data < app_core < app.js ----
function orderIdx(html) {
  const lines = html.split("\n"); let d = -1, core = -1, a = -1;
  for (let i = 0; i < lines.length; i++) {
    if (d < 0 && /<script[^>]+src=["'][^"']*app_data\.js["']/.test(lines[i])) d = i;
    if (core < 0 && /<script[^>]+src=["'][^"']*app_core\.js["']/.test(lines[i])) core = i;
    if (a < 0 && /<script[^>]+src=["'][^"']*\/app\.js["']/.test(lines[i])) a = i;
  }
  return { d, core, a };
}
const ord = orderIdx(index);
ok(ord.core >= 0, "L1a index loads app_core.js");
ok(ord.d >= 0 && ord.core >= 0 && ord.a >= 0, "L1b data/core/app tags present");
ok(ord.d < ord.core && ord.core < ord.a, "L1c load order app_data < app_core < app.js");
ok((index.match(/app_core\.js/g) || []).length === 1, "L1d app_core.js loaded exactly once");
const ordD = orderIdx(index.replace(/<script[^>]+src=["'][^"']*app_core\.js["']><\/script>\n?/g, ""));
ok(!(ordD.d < ordD.core && ordD.core < ordD.a), "L1-DECOY stripping app_core tag breaks order lock");

// ---- L2 namespace + assembler API present in app_core, not re-declared in app.js ----
ok(/window\.AppState\s*=/.test(core), "L2a app_core.js declares window.AppState");
for (const m of ["register", "get", "set", "has", "keys"]) {
  ok(new RegExp("AppState\\." + m + "\\s*=\\s*function").test(core), "L2b app_core.js defines AppState." + m);
}
ok(!/(^|\n)\s*(window\.)?AppState\s*=\s*\{/.test(appjs),
   "L2c app.js does NOT (re-)declare an AppState object literal (single source = app_core)");
const coreDecoy = core.replace(/window\.AppState\s*=\s*window\.AppState/g, "window.__nope = window.AppState");
ok(!/window\.AppState\s*=/.test(coreDecoy) && /window\.AppState\s*=/.test(core),
   "L2-DECOY stripping the AppState assignment trips the declare lock");

// ---- L3 wired seam / runtime-only: AppState refs exist but ONLY from run-time, NEVER a col-0 init ----
function col0AppRefs(src) {
  return src.split("\n").filter(l =>
    /^[A-Za-z_$]/.test(l) && /^(const|let|var)\b/.test(l) && /\bAppState\b/.test(l));
}
const appRefLines = appjs.split("\n").filter(l => /\bAppState\b/.test(l));
// L3a is a SHAPE lock (the docstring pre-authorised this change once the seam gained real references):
// app.js must (1) reference AppState at all -- the seam is WIRED, not inert; (2) every reference must be
// an INDENTED run-time line (a col-0 `const|let|var` init would boot-reach AppState before the ~90 test
// evals that omit app_core.js); (3) the wiring must actually go through registerHelper so the seam resolves.
ok(appRefLines.length >= 1, "L3a app.js references AppState (the helper seam is WIRED, not inert)");
ok(appRefLines.every(l => /^(\s|\/\/|function|\()/.test(l)),
   "L3a every AppState reference in app.js is an indented run-time / comment line (never a col-0 statement)");
ok(/registerHelper\(\s*["']esc["']/.test(appjs) && /registerHelper\(\s*["']scopeName["']/.test(appjs),
   "L3a the seam is wired by registering esc + scopeName (resolveHelper will find them)");
const bootHits = col0AppRefs(appjs);
ok(bootHits.length === 0, "L3b no col-0 AppState init in app.js (would boot-reach before test evals omit app_core)");
// decoy: a careless phase-3 edit that boot-ifies AppState (col-0 const that reads AppState) must trip the lock
const bootDecoy = appjs + "\nconst _as = AppState.get('settings');\n";
ok(col0AppRefs(bootDecoy).length >= 1, "L3b-DECOY a col-0 AppState init trips the runtime-only/boot-reach lock");
// decoy: if the scaffold ever gains real references, L3a is allowed to change -- lock the SHAPE not the count:
//   prove L3a is load-bearing by adding any reference line and flipping it red.
// decoy: unwiring the seam (drop every AppState reference line) must flip the WIRED (>=1 ref) lock red --
// this is the SHAPE the gate protects: the seam must stay connected, and no col-0 reference may appear.
const unwiredDecoy = appjs.split("\n").filter(l => !/\bAppState\b/.test(l)).join("\n");
ok(appRefLines.length >= 1 && unwiredDecoy.split("\n").filter(l => /\bAppState\b/.test(l)).length === 0,
   "L3a-DECOY removing every AppState reference trips the wired (>=1 ref) lock (shape is what is locked)");

// ---- L4 classic script ----
ok(/<script[^>]+src=["'][^"']*app_core\.js["'][^>]*>/.test(index) &&
   !/<script[^>]+src=["'][^"']*app_core\.js["'][^>]*\btype=["']module/.test(index),
   "L4 app_core.js is a classic script (no type=module, shares global realm)");

// ---- RUN real-run probe: assembler behaves, register never clobbers ----
try {
  const sandbox = { window: {}, Object, RegExp, Function, Array };
  vm.createContext(sandbox);
  vm.runInContext(core, sandbox, { filename: "app_core.js" });
  const AS = sandbox.window.AppState;
  ok(AS && typeof AS === "object", "RUN AppState namespace exists after real eval");
  ok(typeof AS.register === "function" && typeof AS.get === "function" && typeof AS.set === "function",
     "RUN assembler API is callable");
  AS.register("settings", { a: 1 });
  const first = AS.get("settings");
  AS.register("settings", { a: 999 });            // must NOT clobber an existing slot
  ok(AS.get("settings") === first && AS.get("settings").a === 1, "RUN register is idempotent (no clobber)");
  AS.set("messages", []);
  ok(AS.get("messages").length === 0, "RUN set/get round-trips");
  ok(AS.has("settings") && AS.has("messages")
     && AS.keys().includes("settings") && AS.keys().includes("messages")
     && AS.keys().indexOf("__core__") === -1,
     "RUN has()/keys() expose the registered slots and keys() excludes the __core__ sentinel");
  // idempotent re-eval must NOT reset collected state (boot harnesses may run it twice)
  vm.runInContext(core, sandbox, { filename: "app_core.js#re" });
  ok(AS.get("settings").a === 1, "RUN re-eval is idempotent (collected state survives __core__ guard)");
} catch (e) {
  ok(false, "RUN app_core eval threw: " + e.message);
}

// ---- L5 isCE migration (C-tier first REAL view leaf carried by app_core.js) ---------------------------
// isCE (the contenteditable-family guard predicate) moved BYTE-IDENTICALLY from app.js to app_core.js. It
// reads no shared state (params + builtins) and is runtime-only, so it hoists to the realm global from
// app_core's SLOPPY top level and app.js's runtime call sites resolve it via the shared classic-script realm.
const ISCE_SRC = "function isCE(el) {\n  return !!(el && (el.isContentEditable || el.getAttribute(\"contenteditable\") === \"true\"));\n}";
ok(core.includes(ISCE_SRC), "L5a app_core.js defines function isCE byte-identically");
ok(!/function\s+isCE\s*\(/.test(appjs), "L5b app.js no longer DEFINES isCE (it was moved out)");
ok(/[^\w]isCE\(/.test(appjs), "L5c app.js still CALLS isCE( (call sites intact, resolve via app_core global)");
// decoy: stripping isCE from app_core trips L5a
const coreNoIsc = core.replace(/function\s+isCE\s*\(el\)\s*\{[\s\S]*?\n\}/, "");
ok(coreNoIsc.includes(ISCE_SRC) === false && core.includes(ISCE_SRC), "L5-DECOY strip isCE from core trips the byte-identical lock");
// decoy: re-adding an isCE definition to app.js trips L5b
const appjsAddIsc = appjs + "\nfunction isCE(el) { return false; }\n";
ok(!/function\s+isCE\s*\(/.test(appjs) && /function\s+isCE\s*\(/.test(appjsAddIsc),
   "L5-DECOY re-adding isCE def to app.js trips the moved-out lock");
// RUN isCE behaviour in a fresh vm over the REAL core (the recorded guard must actually work)
try {
  const sb2 = { window: {}, Object, RegExp, Function, Array };
  vm.createContext(sb2);
  vm.runInContext(core, sb2, { filename: "app_core.js#isce" });
  // a bare top-level `function isCE` binds to the vm context global (sb2); app_core's AppState uses an
  // explicit `window.AppState=` assignment so it lands on sb2.window. Read host-agnostically.
  const isCE = (typeof sb2.isCE === "function") ? sb2.isCE : sb2.window.isCE;
  ok(typeof isCE === "function", "RUN isCE is a function on the global after real core eval");
  ok(isCE({ isContentEditable: true }) === true, "RUN isCE honours isContentEditable=true");
  ok(isCE({ getAttribute: () => "true" }) === true, "RUN isCE honours getAttribute(contenteditable)=true");
  ok(isCE({ isContentEditable: false, getAttribute: () => null }) === false && isCE(null) === false,
     "RUN isCE returns false for a plain element and is null-safe");
} catch (e) { ok(false, "RUN isCE probe threw: " + e.message); }

// ---- L6 renderEditAttachments migration (C-tier SECOND REAL view leaf on app_core.js) ----------------
// renderEditAttachments (the edit-modal attachment chip-box renderer) moved BYTE-IDENTICALLY from app.js to
// app_core.js. It reads no shared state (builtins + a local element it fetches) and is runtime-only, so it
// hoists to the realm global from app_core's SLOPPY top level and app.js's call sites resolve it via the
// shared classic-script realm. The sibling renderTotals was REJECTED (it reads the module-global fmt), which
// is why this C-tier move goes candidate-by-candidate rather than in bulk.
ok(core.includes("function renderEditAttachments() {") && core.includes("document.getElementById(\"edit-attachments\")")
   && core.includes("box.hidden = true;") && core.includes("box.innerHTML = \"\";"),
   "L6a app_core.js defines function renderEditAttachments with its full body (getElementById + hidden + clear)");
ok(!/function\s+renderEditAttachments\s*\(/.test(appjs), "L6b app.js no longer DEFINES renderEditAttachments (moved out)");
ok(/[^\w]renderEditAttachments\(/.test(appjs), "L6c app.js still CALLS renderEditAttachments( (call sites intact)");
// decoy1: stripping the function from core trips L6a
const coreNoRea = core.replace(/function\s+renderEditAttachments\s*\(\)\s*\{[\s\S]*?\n\}/, "");
ok(coreNoRea.includes("function renderEditAttachments() {") === false && core.includes("function renderEditAttachments() {"),
   "L6-DECOY strip renderEditAttachments from core trips the definition lock");
// decoy2: re-adding a def to app.js trips L6b
const appjsAddRea = appjs + "\nfunction renderEditAttachments() { return 1; }\n";
ok(!/function\s+renderEditAttachments\s*\(/.test(appjs) && /function\s+renderEditAttachments\s*\(/.test(appjsAddRea),
   "L6-DECOY re-adding renderEditAttachments def to app.js trips the moved-out lock");
// RUN renderEditAttachments behaviour: a fake #edit-attachments box must end up hidden + cleared
try {
  const box = { hidden: false, innerHTML: "stale-chips" };
  const sb6 = { window: {}, Object, RegExp, Function, Array, document: { getElementById: (id) => (id === "edit-attachments" ? box : null) } };
  vm.createContext(sb6);
  vm.runInContext(core, sb6, { filename: "app_core.js#rea" });
  const rea = (typeof sb6.renderEditAttachments === "function") ? sb6.renderEditAttachments : sb6.window.renderEditAttachments;
  ok(typeof rea === "function", "RUN renderEditAttachments is a function on the global after real core eval");
  rea();
  ok(box.hidden === true && box.innerHTML === "", "RUN renderEditAttachments hides and clears the #edit-attachments box");
} catch (e) { ok(false, "RUN renderEditAttachments probe threw: " + e.message); }

// ---- L7 makeDraggableCard migration (C-tier THIRD REAL view leaf on app_core.js) ---------------------
// makeDraggableCard (the modal drag-handle binder) moved BYTE-IDENTICALLY from app.js to app_core.js. It is a
// DOM-interaction function that reads no shared state (the passed modal element + DOM builtins + its own
// locals) and is runtime-only (its single call site is inside a handler; COL-0-init = 0), so it hoists to the
// realm global from app_core's SLOPPY top level and app.js's call site resolves it via the shared realm. It
// deepens the carried-view-leaf precedent beyond pure renderers (isCE predicate + renderEditAttachments) into
// an event-binding function. Siblings renderTotals / buildRequestCurl were REJECTED (module-global fmt / a
// typeof API_KEY|location grey area), so they stay in app.js until the AppState seam carries their state.
ok(core.includes("function makeDraggableCard(m){") && core.includes('querySelector(".st-modal__card")')
   && core.includes('classList.add("st-modal__head--draggable")'),
   "L7a app_core.js defines function makeDraggableCard with its body (querySelector + draggable class)");
ok(!/function\s+makeDraggableCard\s*\(/.test(appjs), "L7b app.js no longer DEFINES makeDraggableCard (moved out)");
ok(/[^\w]makeDraggableCard\(/.test(appjs), "L7c app.js still CALLS makeDraggableCard( (call site intact)");
// decoy1: stripping the function from core trips L7a
const coreNoMdc = core.replace(/function\s+makeDraggableCard\s*\(m\)\s*\{[\s\S]*?\n\}/, "");
ok(coreNoMdc.includes("function makeDraggableCard(m){") === false && core.includes("function makeDraggableCard(m){"),
   "L7-DECOY strip makeDraggableCard from core trips the definition lock");
// decoy2: re-adding a def to app.js trips L7b
const appjsAddMdc = appjs + "\nfunction makeDraggableCard(m) { return 1; }\n";
ok(!/function\s+makeDraggableCard\s*\(/.test(appjs) && /function\s+makeDraggableCard\s*\(/.test(appjsAddMdc),
   "L7-DECOY re-adding makeDraggableCard def to app.js trips the moved-out lock");
// RUN makeDraggableCard behaviour: a mocked modal gets the draggable class + drag events bound
try {
  const headAdds = []; const headH = []; const docH = [];
  const card = { style: {}, classList: { add: () => {}, remove: () => {} } };
  const head = { classList: { add: (c) => headAdds.push(c) }, addEventListener: (t) => headH.push(t) };
  const m7 = { querySelector: (sel) => (sel === ".st-modal__card" ? card : (sel === ".st-modal__head" ? head : null)), firstElementChild: null };
  const sb7 = { window: {}, Object, RegExp, Function, Array, document: { addEventListener: (t) => docH.push(t) } };
  vm.createContext(sb7);
  vm.runInContext(core, sb7, { filename: "app_core.js#mdc" });
  const mdc = (typeof sb7.makeDraggableCard === "function") ? sb7.makeDraggableCard : sb7.window.makeDraggableCard;
  ok(typeof mdc === "function", "RUN makeDraggableCard is a function on the global after real core eval");
  mdc(m7);
  ok(headAdds.indexOf("st-modal__head--draggable") >= 0, "RUN makeDraggableCard adds the draggable-handle class to the head");
  ok(headH.indexOf("mousedown") >= 0 && docH.indexOf("mousemove") >= 0 && docH.indexOf("mouseup") >= 0,
     "RUN makeDraggableCard binds mousedown on the head and mousemove/mouseup on the document");
} catch (e) { ok(false, "RUN makeDraggableCard probe threw: " + e.message); }

// ---- L8 revealNode migration (C-tier FOURTH REAL view leaf on app_core.js) ---------------------------
// revealNode scrolls an element into a scroller's visible band (getBoundingClientRect + scrollTop maths). It
// reads no shared state (two element args + DOM geometry builtins) and is runtime-only (its 2 call sites sit
// inside a render handler; COL-0-init = 0), so it hoists to the realm global from app_core's SLOPPY top level.
// It is the SECOND DOM-interaction leaf (after makeDraggableCard), here on the SCROLL dimension. Chosen by scan
// v2 (which fixed the template-string blind spot); thinkNode (needs the module-global thinkHtml) and sleep (an
// async abort-signal utility, not a view handler) were read and REJECTED, so they stay in app.js.
ok(core.includes("function revealNode(n, s) {") && core.includes("getBoundingClientRect")
   && core.includes("s.scrollTop += over"),
   "L8a app_core.js defines function revealNode with its body (getBoundingClientRect + scrollTop maths)");
ok(!/function\s+revealNode\s*\(/.test(appjs), "L8b app.js no longer DEFINES revealNode (moved out)");
ok(/[^\w]revealNode\(/.test(appjs), "L8c app.js still CALLS revealNode( (both call sites intact)");
// decoy1: stripping revealNode from core trips L8a
const coreNoRn = core.replace(/function\s+revealNode\s*\(n,\s*s\)\s*\{[\s\S]*?\n\}/, "");
ok(coreNoRn.includes("function revealNode(n, s) {") === false && core.includes("function revealNode(n, s) {"),
   "L8-DECOY strip revealNode from core trips the definition lock");
// decoy2: re-adding a def to app.js trips L8b
const appjsAddRn = appjs + "\nfunction revealNode(n, s) { return 1; }\n";
ok(!/function\s+revealNode\s*\(/.test(appjs) && /function\s+revealNode\s*\(/.test(appjsAddRn),
   "L8-DECOY re-adding revealNode def to app.js trips the moved-out lock");
// RUN revealNode scroll maths: a tall element overflowing the scroller bottom scrolls DOWN; a short element
// already inside the band must NOT move the scroll (the yank-back guard from test_bottom_anchor T5).
try {
  const rnCtx = { window: {}, Object, Math, RegExp, Function, Array, document: {} };
  vm.createContext(rnCtx);
  vm.runInContext(core, rnCtx, { filename: "app_core.js#rn" });
  const rn = (typeof rnCtx.revealNode === "function") ? rnCtx.revealNode : rnCtx.window.revealNode;
  ok(typeof rn === "function", "RUN revealNode is a function on the global after real core eval");
  const sc = { scrollTop: 0, getBoundingClientRect: () => ({ top: 0, bottom: 600, height: 600 }) };
  // The element rect is DOCUMENT-space projected through scrollTop, exactly like a real scroller / the
  // bottom_anchor harness: scrolling down moves content up, which is what makes revealNode self-limiting.
  const tall = { getBoundingClientRect: () => ({ top: -700 - sc.scrollTop, bottom: 900 - sc.scrollTop, height: 1200 }) };
  rn(tall, sc);
  ok(sc.scrollTop > 0, "RUN revealNode scrolls DOWN for a tall element over the fold");
  const after = sc.scrollTop; rn(tall, sc);
  ok(sc.scrollTop === after, "RUN revealNode is self-limiting: the element bottom lands on the band so a second call does not re-scroll");
  let sc2 = { scrollTop: 50, getBoundingClientRect: () => ({ top: 0, bottom: 600, height: 600 }) };
  let short = { getBoundingClientRect: () => ({ top: 200, bottom: 300, height: 100 }) }; // inside band
  rn(short, sc2);
  ok(sc2.scrollTop === 50, "RUN revealNode leaves an in-band short element untouched");
} catch (e) { ok(false, "RUN revealNode probe threw: " + e.message); }

// ---- L9 HELPER-REFERENCE SEAM (phase-3 unlock target) ------------------------------------------------
// The four zero-state leaves resolve purely as realm globals. scopeBadge (leaf #5) and renderTotals (leaf #6)
// instead call app.js's top-level esc/scopeName/fmt -- all app.js `const` ARROW functions (NOT hoisted onto
// window) -- so the seam gives those extracted leaves an EXPLICIT assembly point (resolveHelper); helpers live
// in their own sub-namespace so they never collide with register()'s state slots. NOTE: the seam's OWN RUN
// probe below evals app_core in ISOLATION (no app.js), so its helpers namespace legitimately starts EMPTY and
// resolveHelper('esc') is undefined there -- that 'inert' is about the app_core-only sandbox, NOT the real page
// where app.js registers esc/scopeName/fmt at load (that wiring is locked by L3a + L10d).
ok(core.includes("AppState.helpers = AppState.helpers") && /AppState\.registerHelper\s*=\s*function/.test(core)
   && /AppState\.resolveHelper\s*=\s*function/.test(core) && /AppState\.helperKeys\s*=\s*function/.test(core),
   "L9a app_core.js declares the helper seam (helpers sub-namespace + registerHelper + resolveHelper + helperKeys)");
ok(/keys[\s\S]{0,120}k !== "__core__"[\s\S]{0,40}k !== "helpers"/.test(core),
   "L9b app_core keys() filters BOTH __core__ and helpers (state-slot exposure unchanged)");
// decoy: stripping registerHelper from core trips L9a
const coreNoRegH = core.replace(/AppState\.registerHelper\s*=\s*function[\s\S]*?\n\s*\};/, "");
ok(/AppState\.registerHelper\s*=\s*function/.test(core) && !/AppState\.registerHelper\s*=\s*function/.test(coreNoRegH),
   "L9-DECOY strip registerHelper from core trips the seam-definition lock");
// RUN the seam against the REAL core: empty is inert, registerHelper is no-clobber, resolveHelper prefers
// registered over a window global and falls back to one when nothing is registered.
try {
  const w9 = {};
  const sb9 = { window: w9, Object, RegExp, Function, Array };
  vm.createContext(sb9);
  vm.runInContext(core, sb9, { filename: "app_core.js#seam" });
  const AS9 = sb9.window.AppState;
  ok(AS9 && AS9.helpers && typeof AS9.helpers === "object" && Object.keys(AS9.helpers).length === 0,
     "RUN seam starts with an EMPTY helpers namespace (0 registrations, inert by design)");
  ok(AS9.resolveHelper("esc") === undefined,
     "RUN seam is inert: resolveHelper('esc') is undefined with nothing registered (caller decides fallback)");
  const escA = function (s) { return "A" + s; };
  AS9.registerHelper("esc", escA);
  const escB = function (s) { return "B" + s; };
  AS9.registerHelper("esc", escB);                         // must NOT clobber
  ok(AS9.resolveHelper("esc") === escA, "RUN registerHelper is idempotent (no clobber)");
  w9.esc = function (s) { return "W" + s; };               // a realm-global of the same name
  ok(AS9.resolveHelper("esc") === escA, "RUN resolveHelper prefers a REGISTERED helper over a window global");
  w9.onlyGlobal = function () { return "g"; };
  ok(AS9.resolveHelper("onlyGlobal") === w9.onlyGlobal, "RUN resolveHelper falls back to a window global");
  ok(AS9.helperKeys().includes("esc") && AS9.keys().indexOf("helpers") === -1 && AS9.keys().indexOf("esc") === -1,
     "RUN helperKeys() lists registrations while keys() excludes helpers (no state-slot collision)");
} catch (e) { ok(false, "RUN seam probe threw: " + e.message); }

// ---- L10 renderTotals migration (C-tier SIXTH leaf; the SECOND that READS THROUGH the seam) ----------
// renderTotals builds the one-line token/speed summary shown by renderMonitor. Like scopeBadge it reaches
// app.js's top-level fmt through the seam rather than as a free global, because fmt is an app.js `const`
// ARROW (not hoisted onto window). Its parameter is ALSO named `t` (the totals object), which SHADOWS the
// i18n `t` only inside this function -- so the move is i18n-independent (every `t` here is the totals
// parameter). fmt STAYS in app.js (~80 other refs); app.js just adds registerHelper('fmt', fmt) so the
// extracted copy resolves it at render time. The call site sits inside renderMonitor (COL-0-init = 0), so no
// boot harness reaches it statically. Comment lines are stripped before the bare-fmt scan so a // note that
// mentions fmt cannot falsely trip L10a.
const coreNoCommentL10 = core.split("\n").filter(l => !/^\s*\/\//.test(l)).join("\n");
ok(core.includes("function renderTotals(t) {") && core.includes('AppState.resolveHelper("fmt")')
   && !/(?<![.\w$])fmt\s*\(/.test(coreNoCommentL10),
   "L10a app_core defines renderTotals and reaches fmt ONLY via resolveHelper (no bare fmt() outside comments)");
ok(!/function\s+renderTotals\s*\(/.test(appjs), "L10b app.js no longer DEFINES renderTotals (moved out)");
ok(/[^\w$]renderTotals\(/.test(appjs), "L10c app.js still CALLS renderTotals( (renderMonitor call site intact)");
const FMT_REG = /window\.AppState\.registerHelper\(\s*["']fmt["']\s*,\s*fmt\s*\)/;
ok(FMT_REG.test(appjs),
   "L10d app.js wires fmt into the seam (registerHelper('fmt', fmt)) so the extracted leaf resolves it");
// decoy1: stripping renderTotals from core trips the definition half of L10a
const coreNoRt = core.replace(/function\s+renderTotals\s*\(t\)\s*\{[\s\S]*?\n\}/, "");
ok(core.includes("function renderTotals(t) {") && !coreNoRt.includes("function renderTotals(t) {"),
   "L10-DECOY strip renderTotals from core trips the definition lock");
// decoy2: re-adding a renderTotals def to app.js trips L10b
const appjsAddRt = appjs + "\nfunction renderTotals(t) { return 1; }\n";
ok(!/function\s+renderTotals\s*\(/.test(appjs) && /function\s+renderTotals\s*\(/.test(appjsAddRt),
   "L10-DECOY re-adding renderTotals def to app.js trips the moved-out lock");
// decoy3: drop the REAL registerHelper('fmt', fmt) call (same full matcher as L10d, so the '(registerHelper
// ('fmt'))' prose in app.js comments cannot mask the removal) -> trips L10d, proving the wiring load-bearing.
const appjsNoFmtReg = appjs.split("\n").filter(l => !FMT_REG.test(l)).join("\n");
ok(FMT_REG.test(appjs) && !FMT_REG.test(appjsNoFmtReg),
   "L10-DECOY drop registerHelper('fmt', fmt) from app.js trips the seam-wiring lock");
// RUN renderTotals against the REAL core (same sandbox shape as the working L9 seam probe, so AppState
// resolves): an unregistered fmt degrades to the raw number (the guard clause, never a throw); once a probe
// fmt is registered it is USED (the two summaries differ -> the seam is load-bearing, not decorative).
try {
  // window MUST self-reference the vm global object: app_core assigns AppState to `window.AppState` inside a
  // strict IIFE, so the bare `AppState` in renderTotals's body is the GLOBAL-OBJECT property (browser has
  // window===global). A separate `window` object would park AppState off the global -> 'not defined'.
  const sb10 = { Object, RegExp, Function, Array, String, Number, Math, Date };
  sb10.window = sb10;
  vm.createContext(sb10);
  vm.runInContext(core, sb10, { filename: "app_core.js#rt" });
  ok(typeof sb10.AppState === "object", "RUN renderTotals sandbox exposes AppState on the global (window self-ref)");
  const rt = sb10.renderTotals;
  ok(typeof rt === "function", "RUN renderTotals is a function on the global after real core eval");
  ok(rt(null) === "" && rt({}) === "", "RUN renderTotals returns the empty string with no totals");
  const totals = { requests: 3, since: 1700000000, prompt_tokens: 100, reused: 40,
                   output_tokens: 50, prompt_ms: 2000, decode_ms: 1000 };
  const raw10 = rt(totals);          // fmt NOT registered -> numbers via the String() guard
  ok(typeof raw10 === "string" && raw10.includes("60"),
     "RUN renderTotals with fmt unregistered degrades to the raw number (guard, no throw)");
  sb10.AppState.registerHelper("fmt", function (v) { return "N" + Math.round(v); });
  const wired10 = rt(totals);        // fmt registered -> every number now passes through the probe fmt
  ok(wired10.includes("N60") && wired10 !== raw10,
     "RUN renderTotals USES the registered fmt (summary changes -> the seam is load-bearing, not decorative)");
} catch (e) { ok(false, "RUN renderTotals probe threw: " + e.message); }

// ---- L11 linkifyUrls migration (C-tier SEVENTH leaf; a PURE string transform) ----------------------
// linkifyUrls (bare http(s)/mailto -> clickable colored <a>) moved BYTE-IDENTICALLY from app.js to
// app_core.js. It reads no shared state (String/replace/match/slice + regex literals), no document, no
// AppState -- so it hoists to the realm global from app_core's SLOPPY top level and app.js's two render
// call sites resolve it via the shared classic-script realm (same mechanism as the isCE leaf #1). Chosen
// over grey-area siblings (mdEmbedOrLink/codeBlock read module globals; hasValidImageHtml reads document).
const LI_SRC = "function linkifyUrls(raw) {\n  if (!raw) return \"\";\n  const esc2 = String(raw).replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\");\n  const urlRe = /(?:https?:\\/\\/|mailto:)[^\\s<>\"')\\]]+/gi;\n  const html = esc2.replace(urlRe, (u) => {\n    let tail = \"\";\n    const m = u.match(/[.,;:!?)\\]}\\\"]+$/);            // trailing punctuation that is likely NOT part of the URL\n    if (m) { tail = m[0]; u = u.slice(0, u.length - tail.length); }\n    return '<a class=\"st-url\" href=\"' + u + '\" target=\"_blank\" rel=\"noopener noreferrer\">' + u + '</a>' + tail;\n  });\n  return html.replace(/\\n/g, \"<br>\");\n}";
ok(core.includes(LI_SRC), "L11a app_core.js defines function linkifyUrls byte-identically");
ok(!/function\s+linkifyUrls\s*\(/.test(appjs), "L11b app.js no longer DEFINES linkifyUrls (moved out)");
ok(/[^\w]linkifyUrls\(/.test(appjs), "L11c app.js still CALLS linkifyUrls( (render call sites intact)");
// decoy1: stripping linkifyUrls from core trips L11a
const coreNoLi = core.replace(/function\s+linkifyUrls\(raw\)\s*\{[\s\S]*?\n\}/, "");
ok(core.includes(LI_SRC) && !coreNoLi.includes(LI_SRC), "L11-DECOY strip linkifyUrls from core trips the byte-identical lock");
// decoy2: re-adding a def to app.js trips L11b
const appjsAddLi = appjs + "\nfunction linkifyUrls(r) { return r; }\n";
ok(!/function\s+linkifyUrls\s*\(/.test(appjs) && /function\s+linkifyUrls\s*\(/.test(appjsAddLi),
   "L11-DECOY re-adding linkifyUrls def to app.js trips the moved-out lock");
// RUN linkifyUrls behaviour in a fresh vm over the REAL core: bare URL -> colored clickable anchor;
// trailing punctuation outside the link; newline -> <br>; empty -> "".
try {
  const sb11 = { window: {}, Object, RegExp, Function, Array, String };
  vm.createContext(sb11);
  vm.runInContext(core, sb11, { filename: "app_core.js#li" });
  const li = (typeof sb11.linkifyUrls === "function") ? sb11.linkifyUrls : sb11.window.linkifyUrls;
  ok(typeof li === "function", "RUN linkifyUrls is a function on the global after real core eval");
  const out = li("see https://example.org/a for details");
  ok(out.includes("<a class=\"st-url\" href=\"https://example.org/a\"") && out.includes("target=\"_blank\""),
     "RUN linkifyUrls wraps a bare URL in a colored clickable anchor");
  ok(li("") === "" && li(null) === "", "RUN linkifyUrls is null/empty safe");
  const brOut = li("a https://x.org/p\nb");
  ok(brOut.includes("<br>"), "RUN linkifyUrls converts newlines to <br>");
  const tailOut = li("visit https://example.org/a.");
  ok(tailOut.includes("href=\"https://example.org/a\"") && tailOut.trim().endsWith(".") && !tailOut.includes("a.</a>"),
     "RUN linkifyUrls keeps trailing punctuation OUTSIDE the link");
} catch (e) { ok(false, "RUN linkifyUrls probe threw: " + e.message); }
// ---- L12 memory-text trio migration (C-tier leaves #8-#10; A-group) ----------------------------
// parseMemoryScope / sealFruitlessBody / parseAudit (three PURE regex/string parsers: memory-line
// scope prefix, zero-hits seal decision, audit-line parsing) moved BYTE-IDENTICALLY from app.js.
// Same realm-global mechanism as the isCE / linkifyUrls leaves. LI_SRC literals are generated from
// the actual core file (js_dq) to avoid hand-escaping errors.
const PARSEMEMORYSCOPE_SRC = "function parseMemoryScope(line) {\n  const g = /^\\[\\s*global\\s*\\]\\s*(.*)$/i.exec(line || \"\");\n  if (g) { const t = g[1].trim(); return t ? {scope: \"global\", text: t} : {scope: \"workspace\", text: \"\"}; }\n  const w = /^\\[\\s*workspace\\s*\\]\\s*(.*)$/i.exec(line || \"\");\n  if (w) return {scope: \"workspace\", text: w[1].trim()};\n  return {scope: \"workspace\", text: line};\n}";
const SEALFRUITLESSBODY_SRC = "function sealFruitlessBody(body) {\n  if (typeof body !== \"string\") return false;\n  const t = body.trim().toLowerCase();\n  if (t.length === 0) return true;                  // an empty result is a miss\n  if (t.length > 240) return false;                 // a long body is a real hit, never sealed\n  return /^(no results|no match(es)?|nothing found|no chunks for|not found:|no hits|0 results)/.test(t);\n}";
const PARSEAUDIT_SRC = "function parseAudit(text) {\n  if (!text) return [];\n  return text.split(\"\\n\").map((l) => l.trim()).filter(Boolean).map((l) => {\n    const m = l.match(/^-\\s*\\[(\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2})\\]\\s*(.*)$/);\n    return m ? {ts: m[1], text: m[2]} : {ts: \"\", text: l.replace(/^-\\s*/, \"\")};\n  });\n}";
ok(core.includes(PARSEMEMORYSCOPE_SRC), "L12a core defines parseMemoryScope byte-identically");
ok(core.includes(SEALFRUITLESSBODY_SRC), "L12a core defines sealFruitlessBody byte-identically");
ok(core.includes(PARSEAUDIT_SRC), "L12a core defines parseAudit byte-identically");
ok(!/function\s+parseMemoryScope\s*\(/.test(appjs) && !/function\s+sealFruitlessBody\s*\(/.test(appjs)
   && !/function\s+parseAudit\s*\(/.test(appjs), "L12b app.js no longer DEFINES the trio");
ok(/map\(parseMemoryScope\)/.test(appjs) && /[^\w]sealFruitlessBody\(/.test(appjs)
   && /[^\w]parseAudit\(/.test(appjs), "L12c app.js call sites intact");
// decoy: stripping one member trips its byte-identical lock
const coreNoTrio = core.replace(PARSEAUDIT_SRC, "");
ok(core.includes(PARSEAUDIT_SRC) && !coreNoTrio.includes(PARSEAUDIT_SRC), "L12-DECOY strip parseAudit trips the lock");
// RUN the trio's real behaviour on the realm global
try {
  const sb12 = { window: {}, Object, RegExp, Function, Array, String, JSON };
  vm.createContext(sb12);
  vm.runInContext(core, sb12, { filename: "app_core.js#trio" });
  const f = (n) => (typeof sb12[n] === "function") ? sb12[n] : sb12.window[n];
  ok(typeof f("parseMemoryScope") === "function" && typeof f("sealFruitlessBody") === "function"
     && typeof f("parseAudit") === "function", "RUN the trio are functions on the global after real core eval");
  ok(f("parseMemoryScope")("[global] x").scope === "global" && f("parseMemoryScope")("[global] x").text === "x",
     "RUN parseMemoryScope parses a [global] prefix");
  ok(f("parseMemoryScope")("plain").scope === "workspace", "RUN parseMemoryScope defaults to workspace");
  ok(f("sealFruitlessBody")("No results") === true && f("sealFruitlessBody")("a long real hit body ".repeat(20)) === false,
     "RUN sealFruitlessBody seals zero-hits and passes real hits");
  const au = f("parseAudit")("- [2026-12-06 12:00] did a thing");
  ok(au.length === 1 && au[0].ts === "2026-12-06 12:00" && au[0].text === "did a thing",
     "RUN parseAudit parses an audit line");
  ok(f("parseAudit")("") .length === 0, "RUN parseAudit is empty-safe");
} catch (e) { ok(false, "RUN trio probe threw: " + e.message); }
// ---- L13 the CREMATOR pair migration (C-tier leaves #11-#12) --------------------------------------
// ledgerKey (FNV-1a bubble-id hash) + normalizeForReconcile (markdown/HTML -> plain-text bubble
// normaliser) moved BYTE-IDENTICALLY from app.js; both are pure string transforms. splitForCompact
// was LEFT behind at the time (it called renderMsgForCompact in app_utils.js, a later script);
// 2026-12-07 both moved into app_core after the helper consolidation (see L13d/L13e).
const LEDGERKEY_SRC = "function ledgerKey(s) {\n  let h = 0x811c9dc5 >>> 0;\n  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }\n  return h.toString(16).padStart(8, \"0\");\n}";
const NORMREC_SRC = "function normalizeForReconcile(s) {\n  if (!s) return \"\";\n  let x = String(s);\n  x = x.replace(/```(?:proposal|nextsteps|plan)[\\s\\S]*?```/g, \" \");  // structured blocks are moved out of the bubble\n  x = x.replace(/```[\\s\\S]*?```/g, \" \");                              // code fences (rendered as <pre>, symmetric)\n  x = x.replace(/`([^`]*)`/g, \"$1\");                                   // inline code markers\n  x = x.replace(/[>*_~#]/g, \"\");                                       // markdown emphasis/heading/blockquote markers\n  x = x.replace(/^\\s*[-*+]\\s+/gm, \"\");                                // list bullets (rendered without the marker)\n  x = x.replace(/<[^>]+>/g, \" \");                                      // any HTML tags\n  x = x.replace(/\\s+/g, \" \").trim();\n  return x;\n}";
ok(core.includes(LEDGERKEY_SRC), "L13a core defines ledgerKey byte-identically");
ok(core.includes(NORMREC_SRC), "L13a core defines normalizeForReconcile byte-identically");
ok(!/function\s+ledgerKey\s*\(/.test(appjs) && !/function\s+normalizeForReconcile\s*\(/.test(appjs),
   "L13b app.js no longer DEFINES the pair");
// 2026-12-07 (Batch-3A): reconcileRender + its normalizeForReconcile calls moved OUT of
// app.js into app_utils.js -- the call-site fact now lives there, not in app.js.
ok(/[^\w]ledgerKey\(/.test(appjs) && /[^\w]reconcileRender\(/.test(appjs),
   "L13c app.js call sites intact (ledgerKey + reconcileRender)");
ok(/[^\w]normalizeForReconcile\(/.test(utilsSrc) && !/[^\w]normalizeForReconcile\(/.test(appjs),
   "L13c2 normalizeForReconcile call sites now live in app_utils (moved, not lost)");
// 2026-12-07: the LEFT-behind decision was overturned -- renderMsgForCompact moved into
// app_core first, then splitForCompact followed (phase-3 completion). Lock the new facts.
ok(/function\s+splitForCompact\s*\(/.test(core) && !/function\s+splitForCompact\s*\(/.test(appjs),
   "L13d splitForCompact now lives in app_core (moved 2026-12-07, no longer in app.js)");
ok(/splitForCompact\(original,\s*budget\)/.test(appjs), "L13e app.js call site intact");
const coreNoPair = core.replace(LEDGERKEY_SRC, "");
ok(core.includes(LEDGERKEY_SRC) && !coreNoPair.includes(LEDGERKEY_SRC), "L13-DECOY strip ledgerKey trips the lock");
// RUN the pair on the real core
try {
  const sb13 = { window: {}, Object, RegExp, Function, Array, String, Math };
  vm.createContext(sb13);
  vm.runInContext(core, sb13, { filename: "app_core.js#pair" });
  ok(typeof sb13.ledgerKey === "function" && sb13.ledgerKey("abc") === sb13.ledgerKey("abc")
     && sb13.ledgerKey("abc").length === 8, "RUN ledgerKey is a deterministic 8-hex FNV hash");
  ok(sb13.ledgerKey("abc") !== sb13.ledgerKey("abd"), "RUN ledgerKey separates distinct inputs");
  ok(sb13.normalizeForReconcile("# Title\n- **bold** <b>x</b> `c`") === "Title bold <bx</b c",
     "RUN normalizeForReconcile strips markdown/HTML (the [>*_~#] pass eats the tag '>' first, '<b>' degrades to '<bx</b' -- the REAL chain behaviour, asserted verbatim)");
  ok(sb13.normalizeForReconcile("") === "" && sb13.normalizeForReconcile(null) === "",
     "RUN normalizeForReconcile is null/empty safe");
} catch (e) { ok(false, "RUN pair probe threw: " + e.message); }
// ---- L14 the stream event reducer migration (C-tier real leaf #13; tier-B first cut) ------------------
// onTool (folds one strata_mcp stream event into the bubble tool records) moved BYTE-IDENTICALLY from
// app.js; pure over its arguments, no DOM, no app_utils symbols. Its tier-B sibling assistantMessages
// was LEFT behind at the time (it called toolResultText from app_utils.js -- same boot-order
// trap as splitForCompact); 2026-12-07 both moved into app_core after the helper consolidation.
// 2026-12-08: onTool expand branch gated by settings.toolRunOpen (default OFF);
// RUN probe injects settings:{toolRunOpen:false}; switch lock: tests/test_toolrun_open.mjs.
const ONTOOL_SRC = "function onTool(m, x) {\n  if (x.event === \"limit\") { m.limit = x.max_rounds; m.canContinue = true; return; }\n  m.tools = m.tools || [];\n  let t = m.tools.find((y) => y.id === x.id);\n  if (!t) { t = {id: x.id, name: x.name, at: m.text.length, rat: m.reasoning.length, state: \"writing\"}; m.tools.push(t); }\n  noteStreamPhase(m, \"tool\", t.name || x.name || x.tool);   // interruption log: which tool was alive\n  if (x.event === \"call\") {\n    Object.assign(t, {name: x.name, server: x.server, tool: x.tool, arguments: x.arguments, round: x.round, state: \"running\"});\n    if (!t._userTouched && settings.toolRunOpen) t.open = true;            // expand while it runs so the user sees live activity\n  } else if (x.event === \"progress\") {\n    // Live incremental output from a long-running tool (e.g. a slow shell command).\n    // Append to the result area so the user sees it stream; the final `result` event\n    // overwrites with the authoritative full text, so there is no duplication.\n    t.state = \"running\";\n    t.result = (t.result || \"\") + (x.text || \"\");\n    if (!t._userTouched && settings.toolRunOpen) t.open = true;\n  } else if (x.event === \"result\") {\n    Object.assign(t, {result: x.text, ok: x.ok, chars: x.chars, truncated: x.truncated, ms: x.ms,\n                      state: x.skipped ? \"skipped\" : x.ok ? \"done\" : \"error\"});\n                      t.skipreason = x.skipreason || null;\n    if (!t._userTouched) t.open = false;           // collapse once it finishes (unless the user pinned it open)\n  }\n}\n";
ok(core.includes(ONTOOL_SRC), "L14a core defines onTool byte-identically");
ok(!/function\s+onTool\s*\(/.test(appjs), "L14b app.js no longer DEFINES onTool");
ok(/[^\w]onTool\(m,\s*j\.strata_mcp\)/.test(appjs), "L14c app.js call site intact");
// 2026-12-07: same overturn as L13d -- toolResultText moved first, assistantMessages followed.
ok(/function\s+assistantMessages\s*\(/.test(core) && !/function\s+assistantMessages\s*\(/.test(appjs),
   "L14d assistantMessages now lives in app_core (moved 2026-12-07, no longer in app.js)");
ok(/\.\.\.assistantMessages\(m\)/.test(appjs), "L14e app.js call site intact");
const coreNoOT = core.replace(ONTOOL_SRC, "");
ok(core.includes(ONTOOL_SRC) && !coreNoOT.includes(ONTOOL_SRC), "L14-DECOY strip onTool trips the lock");
// RUN the reducer on the real core
try {
  const sb14 = { window: {}, Object, Array, Math, JSON, settings: { toolRunOpen: false } };
  vm.createContext(sb14);
  vm.runInContext(core, sb14, { filename: "app_core.js#ontool" });
  ok(typeof sb14.onTool === "function", "RUN onTool is a function on the global after real core eval");
  const m = { text: "", reasoning: "" };
  sb14.noteStreamPhase = () => {};
  sb14.onTool(m, { event: "limit", max_rounds: 3 });
  ok(m.limit === 3 && m.canContinue === true, "RUN onTool folds a limit event");
  sb14.onTool(m, { event: "call", id: "t1", name: "shell", server: "s", tool: "shell", arguments: "ls" });
  ok(Array.isArray(m.tools) && m.tools.length === 1 && m.tools[0].name === "shell"
     && m.tools[0].state === "running" && m.tools[0].open !== true,
     "RUN onTool opens a running call record and leaves it folded while toolRunOpen is off");
  sb14.onTool(m, { event: "result", id: "t1", text: "done", ok: true });
  ok(m.tools[0].result === "done" && m.tools[0].state === "done" && m.tools[0].open === false,
     "RUN onTool folds the result event and collapses the record");
  sb14.onTool(m, { event: "progress", id: "t2", text: "halfway" });
  ok(m.tools.length === 2 && m.tools[1].result === "halfway" && m.tools[1].state === "running",
     "RUN onTool appends progress text to a new record");
} catch (e) { ok(false, "RUN onTool probe threw: " + e.message); }

// ---- L15 AppState 收 settings 渐进登记试点 (2026-12-08; roadmap step-1 pilot) ---------------------
// settings is the LARGEST core let (150 read points, ~83 harnesses read the realm lexically), so the
// pilot keeps `let settings` intact and only REGISTERS the object into the seam (truth-source handle)
// plus SET-syncs the seam at every whole-object reassignment (store-resync + s-apply). This locks that
// the pilot exists and stays wired -- never a col-0 AppState init (must not boot-reach before the ~90
// test evals that omit app_core.js), and that both reassignment points carry the set-sync.
const REG_SETTINGS = /AppState\.register\(\s*["']settings["']\s*,\s*settings\s*\)/;
const SET_SETTINGS = /AppState\.set\(\s*["']settings["']\s*,\s*settings\s*\)/;
ok(REG_SETTINGS.test(appjs), "L15a app.js registers settings into the seam (truth-source handle registered)");
const setHits = appjs.split("\n").filter(l => SET_SETTINGS.test(l));
ok(setHits.length === 2,
   "L15b app.js set-syncs the seam at BOTH whole-object reassignment points (store-resync + s-apply); got " + setHits.length);
ok(/let settings = \{/.test(appjs),
   "L15c the `let settings` lexical binding is KEPT (progressive registration, not a read/write-site rewrite of 150 refs)");
// L15d: the new AppState references must NEVER be a col-0 top-level init (would boot-reach; reuse L3's check)
const settingsRefLines = appjs.split("\n").filter(l => REG_SETTINGS.test(l) || SET_SETTINGS.test(l));
ok(settingsRefLines.length >= 1 && settingsRefLines.every(l => /^\s/.test(l)),
   "L15d every settings register/set line is indented (runtime guard), never col-0 -> no boot-reach before omit-app_core evals");
// decoy: drop the register line -> L15a trips
const appjsNoReg = appjs.split("\n").filter(l => !REG_SETTINGS.test(l)).join("\n");
ok(REG_SETTINGS.test(appjs) && !REG_SETTINGS.test(appjsNoReg),
   "L15-DECOY drop AppState.register('settings', settings) trips the registration lock");
// decoy: filter OUT the set-sync lines -> L15b count drops below 2 and trips
const appjsNoSet = appjs.split("\n").filter(l => !SET_SETTINGS.test(l)).join("\n");
ok(SET_SETTINGS.test(appjs) && appjsNoSet.split("\n").filter(l => SET_SETTINGS.test(l)).length < 2,
   "L15-DECOY drop the set-sync lines trips the both-reassignment-points lock");
// decoy: a careless col-0 hoist of the register trips L15d
const appjsCol0 = appjs + "\nAppState.register(\"settings\", settings);\n";
const col0Settings = appjsCol0.split("\n").filter(l => (REG_SETTINGS.test(l) || SET_SETTINGS.test(l)) && !/^\s/.test(l));
ok(col0Settings.length >= 1,
   "L15-DECOY a col-0 hoist of the settings register trips the no-boot-reach lock");

// ---- L16 AppState collect messages progressive-registration pilot (2026-12-08 step-2; roadmap: 2nd core let after settings) --
// messages is the SECOND-largest core let. Unlike settings (an object swapped wholesale on reassignment),
// messages is an ARRAY: in-place push/splice/length rewrites keep the SAME array reference, so the seam
// (which holds that same reference) sees them automatically and needs NO set-sync. Only the 20 WHOLE-ARRAY
// reassignments (messages = <new array>) drop the old reference, so each must set-sync the seam. The pilot
// keeps `let messages` intact (harnesses + all read/mutate sites untouched, behaviour byte-identical).
const REG_MSG = /AppState\.register\(\s*["']messages["']\s*,\s*messages\s*\)/;
const SET_MSG = /AppState\.set\(\s*["']messages["']\s*,\s*messages\s*\)/;
ok(REG_MSG.test(appjs), "L16a app.js registers messages into the seam (truth-source handle registered)");
const msgSetHits = appjs.split("\n").filter(l => SET_MSG.test(l));
ok(msgSetHits.length === 20,
   "L16b app.js set-syncs the seam at ALL 20 whole-array reassignment points of messages; got " + msgSetHits.length);
ok(/let messages = store\.get\("chat"/.test(appjs),
   "L16c the `let messages` lexical binding is KEPT (progressive registration, not a read/mutate-site rewrite)");
// L16d: the new AppState references must NEVER be a col-0 top-level init (would boot-reach before the ~90
// harness evals that omit app_core.js). Every register/set line must be indented (inside the guard).
const msgRefLines = appjs.split("\n").filter(l => REG_MSG.test(l) || SET_MSG.test(l));
ok(msgRefLines.length >= 1 && msgRefLines.every(l => /^\s/.test(l)),
   "L16d every messages register/set line is indented (runtime guard), never col-0 -> no boot-reach before omit-app_core evals");
// decoy: drop the register line -> L16a trips
const appjsNoRegMsg = appjs.split("\n").filter(l => !REG_MSG.test(l)).join("\n");
ok(REG_MSG.test(appjs) && !REG_MSG.test(appjsNoRegMsg),
   "L16-DECOY drop AppState.register('messages', messages) trips the registration lock");
// decoy: filter OUT the set-sync lines -> L16b count drops and trips
const appjsNoSetMsg = appjs.split("\n").filter(l => !SET_MSG.test(l)).join("\n");
ok(SET_MSG.test(appjs) && appjsNoSetMsg.split("\n").filter(l => SET_MSG.test(l)).length < 20,
   "L16-DECOY drop the messages set-sync lines trips the all-reassignment-points lock");
// decoy: a col-0 hoist of the messages register trips L16d
const appjsCol0Msg = appjs + "\nAppState.register(\"messages\", messages);\n";
const col0Msg = appjsCol0Msg.split("\n").filter(l => (REG_MSG.test(l) || SET_MSG.test(l)) && !/^\s/.test(l));
ok(col0Msg.length >= 1,
   "L16-DECOY a col-0 hoist of the messages register trips the no-boot-reach lock");

// ---- L17 AppState TAKEOVER maxCtx (2026-12-08 stage-4 标量接管; scope-lift: let 退役, 读写全走 seam) --
// TAKEOVER 2026-12-08 stage-4: maxCtx(number 标量, 值类型)。接管前为渐进登记双写(每赋值 set-sync, register 快照);
// 接管后词法 let 声明 L3746 整行注释化, register 登记初值 0, 2 写点直接 set(...,<新值>) __mxEng/_declW, 读点全走 AppState.get。
// number 是值类型 -> seam 不会活引用跟随, 故每个写点必须显式 set 新值(无 set-sync 双写)。锁「register 0 + 写 seam 新值 + 读 seam 次数 + 词法退役」。含接管专属 decoy 证 load-bearing。
const REG_MAX_TKO = /AppState\.register\(\s*["']maxCtx["']\s*,\s*0\s*\)/;
const SET_MAX_TKO = /AppState\.set\(\s*["']maxCtx["']\s*,\s*(__mxEng|_declW)\s*\)/;
const GET_MAX_TKO = /AppState\.get\(\s*["']maxCtx["']\s*\)/;
ok(REG_MAX_TKO.test(appjs), "L17a app.js register(\"maxCtx\", 0) 登记初值(post-takeover, 词法绑定已退役)");
const maxSetTKO = appjs.split("\n").filter(l => SET_MAX_TKO.test(l));
ok(maxSetTKO.length === 2,
   "L17b app.js 2 处写点都直接 AppState.set(\"maxCtx\", <新值>)（number 值类型每写必 set, 不再 set(…,maxCtx)）；got " + maxSetTKO.length);
// 读 seam 用「出现次数」计(部分行一行含 2 个读点, 如三元/复合表达式), 故次数(36) > 行数(29)。
const maxGetCount = appjs.split("AppState.get(\"maxCtx\")").length - 1;
ok(maxGetCount === 36,
   "L17c app.js 36 处读点都走 AppState.get(\"maxCtx\")（按出现次数计; 面板/inspector/measured/autoCompact/compact chunk/speed）；got " + maxGetCount);
// L17d 词法绑定彻底退役: 除注释 + AppState 字符串 key 外, 不应再有裸 maxCtx 标识符被引用。
const lexMaxTKO = appjs.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   const cut = l.replace(/\/\/.*$/, "");
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("maxCtx") !== -1 ? "X".repeat(m.length) : m;});
   return /\bmaxCtx\b/.test(cut2);
});
ok(lexMaxTKO.length === 0,
   "L17d 词法 maxCtx 标识符已从非注释非字符串上下文退役；lexRefs=" + lexMaxTKO.length + (lexMaxTKO.length ? " first="+lexMaxTKO[0].trim().slice(0,140) : ""));
// L17e 接管后这些 register/set/get 行仍不得是 col-0 顶层 init(会在省略 app_core 的 harness eval 前 boot-reach)。
const maxRefLinesTKO = appjs.split("\n").filter(l => REG_MAX_TKO.test(l) || SET_MAX_TKO.test(l) || GET_MAX_TKO.test(l));
ok(maxRefLinesTKO.length >= 1 && maxRefLinesTKO.every(l => /^\s/.test(l)),
   "L17e 所有 maxCtx register/set/get 行都缩进(非 col-0) -> 不在省略 app_core 的 eval 前 boot-reach");
// decoy: drop register 0 行 -> L17a trips
const appjsNoRegMaxTKO = appjs.split("\n").filter(l => !REG_MAX_TKO.test(l)).join("\n");
ok(REG_MAX_TKO.test(appjs) && !REG_MAX_TKO.test(appjsNoRegMaxTKO),
   "L17-DECOY drop AppState.register(\"maxCtx\", 0) trips the registration lock");
// decoy: drop set 新值行 -> L17b 归零
const appjsNoSetMaxTKO = appjs.split("\n").filter(l => !SET_MAX_TKO.test(l)).join("\n");
ok(SET_MAX_TKO.test(appjs) && appjsNoSetMaxTKO.split("\n").filter(l => SET_MAX_TKO.test(l)).length < 2,
   "L17-DECOY drop the set-新值 lines trips the write-side lock");
// decoy: drop 含 get 的读 seam 行 -> L17c 计数降(证按次数计仍 load-bearing)
const appjsNoGetMaxTKO = appjs.split("\n").filter(l => !GET_MAX_TKO.test(l)).join("\n");
ok(appjs.split("AppState.get(\"maxCtx\")").length - 1 === 36 && appjsNoGetMaxTKO.split("AppState.get(\"maxCtx\")").length - 1 < 36,
   "L17-DECOY drop the AppState.get(\"maxCtx\") read lines trips the read-side count lock");
// decoy(接管专属): 把一处写回退旧双写形态, L17d 词法锁应翻红
const appjsBackMaxTKO = appjs.replace('AppState.set("maxCtx", _declW)', 'maxCtx = _declW; if (typeof AppState !== "undefined" && AppState.set) AppState.set("maxCtx", maxCtx);');
const lexBackMaxTKO = appjsBackMaxTKO.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   const cut = l.replace(/\/\/.*$/, "");
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("maxCtx") !== -1 ? "X".repeat(m.length) : m;});
   return /\bmaxCtx\b/.test(cut2);
});
ok(lexBackMaxTKO.length > 0,
   "L17-DECOY 把一处写回退试点旧形态, 词法锁 L17d 应翻红(证 L17d 非装饰)");

// ---- L18 AppState TAKEOVER lastPromptTokens (2026-12-08 stage-3 sister; scope-lift: 姊妹 let 退役, 读写全走 seam) --
// TAKEOVER 2026-12-08 stage-3: lastPromptTokens 是 lastCacheTokens(见 L20)的同 let 行姊妹, 本轮一并退役。
// 声明 L3750 整行注释化; register 登记初值 0; 5 写点直接 set(...,<新值>) pt/0/_lp/__nxtPrompt; 读点全走 AppState.get。
// 锁「register 0 + 写 seam 新值 + 读 seam + 词法标识符退役」。含接管专属 decoy 证 load-bearing。
const REG_LPT_TKO = /AppState\.register\(\s*["']lastPromptTokens["']\s*,\s*0\s*\)/;
const SET_LPT_TKO = /AppState\.set\(\s*["']lastPromptTokens["']\s*,\s*(pt|0|_lp|__nxtPrompt)\s*\)/;
const GET_LPT_TKO = /AppState\.get\(\s*["']lastPromptTokens["']\s*\)/;
ok(REG_LPT_TKO.test(appjs), "L18a app.js register(\"lastPromptTokens\", 0) 登记初值(post-takeover, 词法绑定已退役)");
const lptSetTKO = appjs.split("\n").filter(l => SET_LPT_TKO.test(l));
ok(lptSetTKO.length === 5,
   "L18b app.js 5 处写点都直接 AppState.set(\"lastPromptTokens\", <新值>)（不再 set(…,lastPromptTokens)）；got " + lptSetTKO.length);
const lptGetTKO = appjs.split("\n").filter(l => GET_LPT_TKO.test(l));
ok(lptGetTKO.length === 12,
   "L18c app.js 12 处读点都走 AppState.get(\"lastPromptTokens\")（面板/inspector/measured/maybeAutoCompact）；got " + lptGetTKO.length);
// L18d 词法绑定彻底退役: 除注释 + AppState 字符串 key 外, 不应再有裸 lastPromptTokens 标识符被引用。
const lexLptTKO = appjs.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   const cut = l.replace(/\/\/.*$/, "");
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("lastPromptTokens") !== -1 ? "X".repeat(m.length) : m;});
   return /\blastPromptTokens\b/.test(cut2);
});
ok(lexLptTKO.length === 0,
   "L18d 词法 lastPromptTokens 标识符已从非注释非字符串上下文退役；lexRefs=" + lexLptTKO.length + (lexLptTKO.length ? " first="+lexLptTKO[0].trim().slice(0,140) : ""));
// L18e 接管后这些 register/set/get 行仍不得是 col-0 顶层 init(会在省略 app_core 的 harness eval 前 boot-reach)。
const lptRefLinesTKO = appjs.split("\n").filter(l => REG_LPT_TKO.test(l) || SET_LPT_TKO.test(l) || GET_LPT_TKO.test(l));
ok(lptRefLinesTKO.length >= 1 && lptRefLinesTKO.every(l => /^\s/.test(l)),
   "L18e 所有 lastPromptTokens register/set/get 行都缩进(非 col-0) -> 不在省略 app_core 的 eval 前 boot-reach");
// decoy: drop register 行 -> L18a trips
const appjsNoRegLptTKO = appjs.split("\n").filter(l => !REG_LPT_TKO.test(l)).join("\n");
ok(REG_LPT_TKO.test(appjs) && !REG_LPT_TKO.test(appjsNoRegLptTKO),
   "L18-DECOY drop AppState.register(\"lastPromptTokens\", 0) trips the registration lock");
// decoy: drop set 新值行 -> L18b 归零
const appjsNoSetLptTKO = appjs.split("\n").filter(l => !SET_LPT_TKO.test(l)).join("\n");
ok(SET_LPT_TKO.test(appjs) && appjsNoSetLptTKO.split("\n").filter(l => SET_LPT_TKO.test(l)).length < 5,
   "L18-DECOY drop the set-新值 lines trips the write-side lock");
// decoy: drop get 读 seam 行 -> L18c 归零
const appjsNoGetLptTKO = appjs.split("\n").filter(l => !GET_LPT_TKO.test(l)).join("\n");
ok(GET_LPT_TKO.test(appjs) && appjsNoGetLptTKO.split("\n").filter(l => GET_LPT_TKO.test(l)).length < 12,
   "L18-DECOY drop the AppState.get(\"lastPromptTokens\") read lines trips the read-side lock");
// decoy(接管专属): 把一处写回退旧双写形态 `lastPromptTokens = pt; ...set(…,lastPromptTokens)`, L18d 词法锁应翻红
const appjsBackLptTKO = appjs.replace('AppState.set("lastPromptTokens", pt);', 'lastPromptTokens = pt; if (typeof AppState !== "undefined" && AppState.set) AppState.set("lastPromptTokens", lastPromptTokens);');
const lexBackLptTKO = appjsBackLptTKO.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   const cut = l.replace(/\/\/.*$/, "");
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("lastPromptTokens") !== -1 ? "X".repeat(m.length) : m;});
   return /\blastPromptTokens\b/.test(cut2);
});
ok(lexBackLptTKO.length > 0,
   "L18-DECOY 把一处写回退试点旧形态, 词法锁 L18d 应翻红(证 L18d 非装饰)");

// ---- L19 AppState collect activeId pilot (2026-12-08 step-5; 5th core let, a SCALAR string/null; same law as maxCtx/lastPromptTokens) --
// activeId holds a session id (string) or null -- a VALUE type: AppState.register snapshots the value at registration
// time, so later `activeId = X` does NOT update the seam -> EVERY assignment (10 real, all semi; L1676 `= store.get(...)`
// is the let-declaration) must set-sync. activeId has its OWN single let line (no sibling on the same line, unlike the
// lastPromptTokens/lastCacheTokens pair), so there is nothing to guard-out. The pilot keeps `let activeId` intact.
const REG_AID = /AppState\.register\(\s*["']activeId["']\s*,\s*activeId\s*\)/;
const SET_AID = /AppState\.set\(\s*["']activeId["']\s*,\s*activeId\s*\)/;
ok(REG_AID.test(appjs), "L19a app.js registers activeId into the seam (scalar value-snapshot handle registered)");
const aidSetHits = appjs.split("\n").filter(l => SET_AID.test(l));
ok(aidSetHits.length === 10,
   "L19b app.js set-syncs the seam at ALL activeId assignments (10 real; scalar values never auto-follow so every = must set); got " + aidSetHits.length);
ok(/let activeId = store\.get\("session\.active"/.test(appjs),
   "L19c the `let activeId` lexical binding is KEPT (progressive registration, not a read-site rewrite)");
// L19d: the new AppState references must NEVER be a col-0 top-level init (would boot-reach before the ~90 harness
// evals that omit app_core.js). Every register/set line must be indented (inside the guard / inside a function body).
const aidRefLines = appjs.split("\n").filter(l => REG_AID.test(l) || SET_AID.test(l));
ok(aidRefLines.length >= 1 && aidRefLines.every(l => /^\s/.test(l)),
   "L19d every activeId register/set line is indented (runtime guard), never col-0 -> no boot-reach before omit-app_core evals");
// decoy: drop the register line -> L19a trips
const appjsNoRegAid = appjs.split("\n").filter(l => !REG_AID.test(l)).join("\n");
ok(REG_AID.test(appjs) && !REG_AID.test(appjsNoRegAid),
   "L19-DECOY drop AppState.register('activeId', activeId) trips the registration lock");
// decoy: filter OUT the set-sync lines -> L19b count drops and trips
const appjsNoSetAid = appjs.split("\n").filter(l => !SET_AID.test(l)).join("\n");
ok(SET_AID.test(appjs) && appjsNoSetAid.split("\n").filter(l => SET_AID.test(l)).length < 10,
   "L19-DECOY drop the activeId set-sync lines trips the every-assignment lock");
// decoy: a col-0 hoist of the activeId register trips L19d
const appjsCol0Aid = appjs + "\nAppState.register(\"activeId\", activeId);\n";
const col0Aid = appjsCol0Aid.split("\n").filter(l => (REG_AID.test(l) || SET_AID.test(l)) && !/^\s/.test(l));
ok(col0Aid.length >= 1,
   "L19-DECOY a col-0 hoist of the activeId register trips the no-boot-reach lock");

// ---- L20 AppState TAKEOVER lastCacheTokens (2026-12-08 stage-0; scope-lift: let 退役, 读写全走 seam) --
// TAKEOVER-PILOT 2026-12-08 stage-0: per docs/appstate-takeover-plan.md §5 stage-0, lastCacheTokens let 已退役,
// 读点改走 AppState.get("lastCacheTokens")、写点直接 AppState.set("lastCacheTokens", <新值>)、register 登记初值 0。
// 锁「读 seam + 写 seam + 不再有词法 lastCacheTokens 标识符被引用」。L3750 声明行只剩姊妹。
const REG_LCT = /AppState\.register\(\s*["']lastCacheTokens["']\s*,\s*0\s*\)/;
const SET_LCT_NEW = /AppState\.set\(\s*["']lastCacheTokens["']\s*,\s*(ct|0|__nxtCache)\s*\)/;
const GET_LCT = /AppState\.get\(\s*["']lastCacheTokens["']\s*\)/;
ok(REG_LCT.test(appjs), "L20a app.js register(\"lastCacheTokens\", 0) 登记初值(post-takeover, 词法绑定已退役)");
const lctSetNewTK = appjs.split("\n").filter(l => SET_LCT_NEW.test(l));
ok(lctSetNewTK.length === 4,
   "L20b app.js 4 处写点都直接 AppState.set(\"lastCacheTokens\", <新值>)（不再 set(…,lastCacheTokens)）；got " + lctSetNewTK.length);
const lctGetTK = appjs.split("\n").filter(l => GET_LCT.test(l));
ok(lctGetTK.length === 3,
   "L20c app.js 3 处读点都走 AppState.get(\"lastCacheTokens\")：面板缓存% / 会话恢复 / 三元 fallback；got " + lctGetTK.length);
// L20d 词法绑定彻底退役: 除注释 + AppState 字符串 key 外, 不应再有裸 lastCacheTokens 标识符被引用。
// 静态近似: 找形如 `lastCacheTokens ||` 或 `lastCacheTokens)` 或 `, lastCacheTokens` 等裸用法, 排除注释行与 "lastCacheTokens" 字符串。
const lexRefsTK = appjs.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   // 剥注释
   const cut = l.replace(/\/\/.*$/, "");
   // 剥字符串内的 lastCacheTokens (register/get/set key)
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("lastCacheTokens") !== -1 ? "X".repeat(m.length) : m;});
   return /\blastCacheTokens\b/.test(cut2);
});
ok(lexRefsTK.length === 0,
   "L20d 词法 lastCacheTokens 标识符已从非注释非字符串上下文退役；lexRefsTK=" + lexRefsTK.length + (lexRefsTK.length ? " first="+lexRefsTK[0].trim().slice(0,140) : ""));
// decoy: 剥 register 行 -> L20a trips
const appjsNoRegTK = appjs.split("\n").filter(l => !REG_LCT.test(l)).join("\n");
ok(REG_LCT.test(appjs) && !REG_LCT.test(appjsNoRegTK),
   "L20-DECOY drop AppState.register(\"lastCacheTokens\", 0) trips the registration lock");
// decoy: 剥 set 新值行 -> L20b 归零
const appjsNoSetTK = appjs.split("\n").filter(l => !SET_LCT_NEW.test(l)).join("\n");
ok(SET_LCT_NEW.test(appjs) && appjsNoSetTK.split("\n").filter(l => SET_LCT_NEW.test(l)).length < 4,
   "L20-DECOY drop the set-新值 lines trips the write-side lock");
// decoy: 剥读 seam 行 -> L20c 归零
const appjsNoGetTK = appjs.split("\n").filter(l => !GET_LCT.test(l)).join("\n");
ok(GET_LCT.test(appjs) && appjsNoGetTK.split("\n").filter(l => GET_LCT.test(l)).length < 3,
   "L20-DECOY drop the AppState.get(\"lastCacheTokens\") read lines trips the read-side lock");
// decoy(接管专属): 若把任意一处 set 改回旧双写形态 `lastCacheTokens = ...; ...set(…,lastCacheTokens)`, L20d 应翻红
const appjsBackPilotTK = appjs.replace('AppState.set("lastCacheTokens", ct);', 'lastCacheTokens = ct; if (typeof AppState !== "undefined" && AppState.set) AppState.set("lastCacheTokens", lastCacheTokens);');
const lexRefsBackTK = appjsBackPilotTK.split("\n").filter(l => {
   if (l.trim().startsWith("//")) return false;
   const cut = l.replace(/\/\/.*$/, "");
   const cut2 = cut.replace(/"(?:[^"\\]|\\.)*"/g, function(m){return m.indexOf("lastCacheTokens") !== -1 ? "X".repeat(m.length) : m;});
   return /\blastCacheTokens\b/.test(cut2);
});
ok(lexRefsBackTK.length > 0,
   "L20-DECOY 把一处写回退为试点旧形态, 词法锁 L20d 应翻红(证 L20d 非装饰)");

// ---- L21 AppState collect sessions progressive-registration pilot (2026-12-08 step-7 / 7th core let; an ARRAY, mirrors L16 messages) --
// sessions is an ARRAY. Like messages, in-place push/splice/unshift keep the SAME array reference, so the seam (holding
// that same reference) sees them automatically -> NO set-sync needed. Only the 6 WHOLE-ARRAY reassignments (sessions =
// store.get(...) / = sessions.filter(...) x3 / = backup in the batch-delete undo callback) drop the reference, so each
// must set-sync. The pilot keeps `let sessions` intact (harnesses + all read/mutate sites untouched, byte-identical).
// The ARRAY-specific load-bearing lock is L21d: mutate sites MUST NOT be set-synced (that would prove this was done as
// the scalar law "set every =", which is WRONG for an in-place array).
const REG_SESS = /AppState\.register\(\s*["']sessions["']\s*,\s*sessions\s*\)/;
const SET_SESS = /AppState\.set\(\s*["']sessions["']\s*,\s*sessions\s*\)/;
ok(REG_SESS.test(appjs), "L21a app.js registers sessions into the seam (array truth-source handle registered)");
const sessSetHits = appjs.split("\n").filter(l => SET_SESS.test(l));
ok(sessSetHits.length === 6,
   "L21b app.js set-syncs the seam at ALL 6 whole-array reassignment points of sessions; got " + sessSetHits.length);
ok(/let sessions = store\.get\("sessions"/.test(appjs),
   "L21c the `let sessions` lexical binding is KEPT (progressive registration, not a read/mutate-site rewrite)");
// L21d ARRAY LAW: every line that mutates sessions in place (push/unshift/splice) must NOT carry a sessions set-sync
// (the seam shares the reference, so an in-place mutation is already visible -> a guard there is redundant and signals
// the wrong (scalar) law was applied). This is the load-bearing difference between array-collapse and scalar-collapse.
const sessMutLines = appjs.split("\n").filter(l => /\bsessions\s*\.(push|unshift|splice|sort)\s*\(/.test(l));
ok(sessMutLines.length >= 1 && sessMutLines.every(l => !SET_SESS.test(l)),
   "L21d sessions in-place mutate sites are NOT set-synced (array shares the reference; the 11+ push/unshift mutate sites need no guard)");
// L21e: the new AppState references must NEVER be a col-0 top-level init (would boot-reach before omit-app_core evals).
const sessRefLines = appjs.split("\n").filter(l => REG_SESS.test(l) || SET_SESS.test(l));
ok(sessRefLines.length >= 1 && sessRefLines.every(l => /^\s/.test(l)),
   "L21e every sessions register/set line is indented (runtime guard), never col-0 -> no boot-reach before omit-app_core evals");
// decoy: drop the register line -> L21a trips
const appjsNoRegSess = appjs.split("\n").filter(l => !REG_SESS.test(l)).join("\n");
ok(REG_SESS.test(appjs) && !REG_SESS.test(appjsNoRegSess),
   "L21-DECOY drop AppState.register('sessions', sessions) trips the registration lock");
// decoy: filter OUT the set-sync lines -> L21b count drops and trips
const appjsNoSetSess = appjs.split("\n").filter(l => !SET_SESS.test(l)).join("\n");
ok(SET_SESS.test(appjs) && appjsNoSetSess.split("\n").filter(l => SET_SESS.test(l)).length < 6,
   "L21-DECOY drop the sessions set-sync lines trips the all-reassignment-points lock");
// decoy: a col-0 hoist of the sessions register trips L21e
const appjsCol0Sess = appjs + "\nAppState.register(\"sessions\", sessions);\n";
const col0Sess = appjsCol0Sess.split("\n").filter(l => (REG_SESS.test(l) || SET_SESS.test(l)) && !/^\s/.test(l));
ok(col0Sess.length >= 1,
   "L21-DECOY a col-0 hoist of the sessions register trips the no-boot-reach lock");
// decoy (array-law): if a guard were WRONGLY appended to a push line, L21d trips -> proves L21d is load-bearing
const appjsSessGuardMut = appjs.replace(/(\bsessions\.push\(s\);)/, "$1" + ' if (typeof AppState !== "undefined" && AppState.set) AppState.set("sessions", sessions);');
const sessGuardMutLines = appjsSessGuardMut.split("\n").filter(l => /\bsessions\s*\.(push|unshift|splice|sort)\s*\(/.test(l));
ok(sessGuardMutLines.some(l => SET_SESS.test(l)),
   "L21-DECOY wrongly set-syncing a sessions in-place push line trips the array-law lock (the mutate-no-set lock is load-bearing)");
console.log(fails === 0 ? "APP_CORE_CONTRACT: ALL GREEN" : "APP_CORE_CONTRACT: " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);
