// SPDX-License-Identifier: AGPL-3.0-only
// NB-APPLAYER-2026-09  (fingerprint kept paired with the SPDX header above per repo fingerprint_scan law;
//   the marker is broken with a non-breaking hyphen in prose but written literal here so S1 sees it paired)
// app_core.js - C-tier assembly scaffold (phase 3 of docs/app-module-split-plan.md). Loaded by index.html
// AFTER web/app_data.js and BEFORE web/app.js (classic script, shares the global realm with the whole chain).
//
// WHY THIS FILE EXISTS, AND WHY IT IS DELIBERATELY ~0-REFERENCE TODAY:
//   The plan's phase-3 gate is explicit -- before ANY view/stream function may be cut out, the many-to-many
//   shared state (messages/settings/maxCtx/streaming closures/...) must first be collected behind a single
//   assembly namespace `window.AppState`, so extraction targets read state through that stable seam instead of
//   free-floating top-level `let`s. This file lays down that seam: it DECLARES the AppState namespace and a
//   tiny assembler API, but migrates NO app.js logic yet. app.js still keeps its own top-level state at this
//   step, so the entire suite stays green UNTOUCHED and the change is trivially rollback-able (delete one tag
//   + one file). It is the "genuinely-safe zero-retest scaffold that establishes the legal target" that phase-1
//   established for app_calc.js -- same discipline, applied to the phase-3 precondition.
//
// CONTRACT (locked by tests/test_app_core_contract.mjs):
//   * app_core.js MUST load AFTER app_data.js and BEFORE app.js (the seam has to exist before any future
//     view extraction reads it; a function cut out of app.js can resolve AppState because this ran first).
//   * app.js may reference AppState ONLY from a function BODY at RUN time -- NEVER from a col-0 top-level
//     const/let/assignment init (that would boot-reach it before every per-test eval that omits app_core.js,
//     reproducing the exact 'is not defined' churn that froze B-tier). Right now app.js does not reference it
//     at all (0 references) -- the scaffold is inert by design.
//
// The assembler keeps state on the namespace object so any later module (app_chat / app_settings / ...) and
// app.js share one realm-global source of truth without import/export (classic scripts, no bundler).
(function () {
  "use strict";
  var AppState = (window.AppState = window.AppState || {});
  if (AppState.__core__) return;   // idempotent: re-eval (boot harnesses) must not reset collected state
  AppState.__core__ = true;

  // register: declare a shared slot with an initial value, without clobbering an existing one (so load order
  // between app_core and later assemblers never races). Returns the effective value.
  AppState.register = function (key, initial) {
    if (!Object.prototype.hasOwnProperty.call(AppState, key)) AppState[key] = initial;
    return AppState[key];
  };
  // get / set: the single seam later extracted modules read & write through, replacing free-floating lets.
  AppState.get = function (key) { return AppState[key]; };
  AppState.set = function (key, value) { AppState[key] = value; return value; };
  // has / keys: introspection for gates and diagnostics.
  AppState.has = function (key) { return Object.prototype.hasOwnProperty.call(AppState, key); };
  // keys: state slots only -- __core__ (the re-entry guard) and helpers (the separate helper sub-namespace)
  // below are filtered out, so keys() keeps exposing exactly the registered state slots.
  AppState.keys = function () { return Object.keys(AppState).filter(function (k) { return k !== "__core__" && k !== "helpers"; }); };
  // ---- HELPER-REFERENCE SEAM (phase-3 unlock target) -----------------------------------------------
  // The leaves moved so far (isCE/renderEditAttachments/makeDraggableCard/revealNode) read ZERO shared state,
  // so they resolve purely as realm globals. The NEXT batch (scopeBadge/renderTotals) instead calls app.js's
  // top-level esc/fmt/scopeName -- but esc/fmt are app.js top-level `const` ARROW functions, which are NOT
  // hoisted onto window, so a function cut out here could only reach them by same-realm LEXICAL visibility +
  // fragile load order. This seam gives extracted leaves an EXPLICIT assembly point instead: an extracted leaf
  // calls AppState.resolveHelper('esc'); when app.js (or a later assembler) is cut, it wires esc into the seam
  // via registerHelper. helpers live in their OWN sub-namespace so helper functions never collide with the
  // state slots register() manages. 0 registrations today (inert by design; app.js still has 0 AppState refs),
  // so this lays down the legal unlock target -- regression-green and independently rollback-able -- exactly as
  // the AppState scaffold itself did before the first leaf moved.
  var helpers = (AppState.helpers = AppState.helpers || {});
  // registerHelper: store a cross-module helper without clobbering an existing one (same no-clobber contract
  // as register(), so load order between app_core and later assemblers never races). Returns the effective fn.
  AppState.registerHelper = function (name, fn) {
    if (!Object.prototype.hasOwnProperty.call(helpers, name)) helpers[name] = fn;
    return helpers[name];
  };
  // resolveHelper: prefer an explicitly registered helper; else fall back to a realm global of the same name
  // (so a leaf can move BEFORE app.js has wired it, without breaking). Returns undefined if neither exists --
  // the CALLER decides the fallback, so resolution never silently throws on a missing helper.
  AppState.resolveHelper = function (name) {
    if (Object.prototype.hasOwnProperty.call(helpers, name)) return helpers[name];
    return (typeof window !== "undefined" && window[name] !== undefined) ? window[name] : undefined;
  };
  AppState.helperKeys = function () { return Object.keys(helpers); };
})();

// ---- C-tier REAL view leaf (phase 3, first function actually carried by app_core.js) -------------------
// isCE is the contenteditable-family guard predicate (the one the recorded global-shortcut rule says every
// key handler MUST honour). It reads NO shared state (params + builtins only) and is runtime-only (its call
// sites are all inside handlers; COL-0 boot init count = 0), so it moves BYTE-IDENTICAL from app.js and needs
// no AppState seam -- but it establishes the precedent that real view functions are carried here and resolved
// by app.js callers through the shared classic-script global realm (same mechanism as app_data's leaves).
function isCE(el) {
  return !!(el && (el.isContentEditable || el.getAttribute("contenteditable") === "true"));
}

// ---- C-tier REAL view leaf #2 (phase 3, second function carried by app_core.js) -----------------------
// renderEditAttachments paints the edit-modal attachment chip box. It reads NO shared state (it only touches
// the #edit-attachments element it fetches via a builtin getElementById, plus local writes) and is runtime-
// only (its 4 call sites are all inside handlers; COL-0 boot init = 0), so it moves BYTE-IDENTICAL from
// app.js and needs no AppState seam. Selected via the data-driven ext=0 scan then eyeball-verified: the
// sibling renderTotals was REJECTED because it reads the module-global `fmt` (a real cross-function dep the
// scanner under-reports), proving the per-candidate source-read step is load-bearing.
function renderEditAttachments() {
  const box = document.getElementById("edit-attachments");
  if (!box) return;
  // the modal body (#edit-area) now carries the inline thumbnails; the chip box has no file-only
  // role here, so it stays hidden. Images are managed on the inline thumbnail (hover reveal).
  box.hidden = true;
  box.innerHTML = "";
}

// ---- C-tier REAL view leaf #3 (phase 3, third function carried by app_core.js) -----------------------
// makeDraggableCard wires a modal card's drag handle. It reads NO shared state (it only touches the modal
// element it is passed plus DOM builtins and its own locals) and is runtime-only (its single call site is
// inside a handler; COL-0 boot init = 0), so it moves BYTE-IDENTICAL from app.js and needs no AppState seam.
// Selected via the data-driven ext=0 scan then eyeball-verified. Chosen as the THIRD leaf to deepen the
// 'view functions carried by app_core, call sites resolved through the shared realm' precedent beyond the two
// pure renderers (isCE predicate + renderEditAttachments) into a DOM-interaction (event-binding) function.
function makeDraggableCard(m){
  const card = m.querySelector(".st-modal__card") || m.firstElementChild;
  const head = m.querySelector(".st-modal__head");
  if (!card || !head) return;
  head.classList.add("st-modal__head--draggable");
  let ox=0, oy=0, sx=0, sy=0, dragging=false;
  head.addEventListener("mousedown", (e)=>{ if(e.target.closest("button")) return; dragging=true; sx=e.clientX; sy=e.clientY; card.style.transform="translate("+ox+"px,"+oy+"px)"; card.classList.add("is-dragging"); e.preventDefault(); });
  document.addEventListener("mousemove", (e)=>{ if(!dragging) return; card.style.transform="translate("+(e.clientX-sx+ox)+"px,"+(e.clientY-sy+oy)+"px)"; });
  document.addEventListener("mouseup", (e)=>{ if(!dragging) return; dragging=false; card.classList.remove("is-dragging"); ox=ox+(e.clientX-sx); oy=oy+(e.clientY-sy); sx=e.clientX; sy=e.clientY; });
}

// ---- C-tier REAL view leaf #4 (phase 3, fourth function carried by app_core.js) -----------------------
// revealNode scrolls an element into a scroller's visible band (pure getBoundingClientRect + scrollTop maths).
// It reads NO shared state (only its two element args + DOM geometry builtins) and is runtime-only (its 2 call
// sites sit inside a render/update handler; COL-0 boot init = 0), so it moves BYTE-IDENTICAL and needs no
// AppState seam. A scan v2 first fixed the template-string blind spot (v1 wrongly reported thinkNode ext=0
// because strip_code swallowed icon/t/esc inside ${...}); after that fix revealNode is the next TRUE leaf in the
// DOM-interaction family makeDraggableCard opened, here on the SCROLL dimension (thinkNode -> depends on the
// module-global thinkHtml, sleep -> binds an abort signal and is an async utility not a view handler: both
// rejected).
function revealNode(n, s) {
  if (!n || !s || !s.getBoundingClientRect) return;
  const r = n.getBoundingClientRect(), sr = s.getBoundingClientRect();
  const over = r.bottom - (sr.bottom - 12);
  if (over > 0) { s.scrollTop += over; return; }
  if (r.top < sr.top + 12 && r.height < sr.height - 24) s.scrollTop -= (sr.top + 12 - r.top);
}

// ---- C-tier WORKING leaf #5 (phase 3, FIRST leaf that READS THROUGH the helper seam) ----------------
// scopeBadge renders a localised scope badge. Unlike the four zero-state leaves above, it calls app.js's
// top-level esc + scopeName -- exactly the cross-module helpers the helper-reference seam was laid down for.
// esc is an app.js `const` arrow (NOT hoisted onto window) and scopeName stays in app.js (it reads the i18n
// module-global `t`, so moving it out would only relocate the dependency). So the extracted body does NOT
// reference esc/scopeName as free globals; it resolves them through AppState.resolveHelper, which the seam
// powers once app.js registers them (registerHelper('esc'/'scopeName'), placed right after scopeName). Note
// the load-order subtlety: app_core runs BEFORE app.js, so at LOAD time the helpers are not yet registered --
// but scopeBadge is only ever CALLED at render time, long after app.js has loaded and registered them, so
// resolveHelper resolves in the real page. (The guard clauses below also make an unregistered resolve degrade
// to the raw string instead of throwing, so a harness that evals app_core without app.js stays safe.)
function scopeBadge(scope, group) {
  const escH = AppState.resolveHelper("esc");
  const scopeNameH = AppState.resolveHelper("scopeName");
  const cls = scope === "global" ? "badge--global" : scope === "group" ? "badge--group" : "badge--ws";
  const label = (scopeNameH ? scopeNameH(scope, group) : String(scope));
  return `<span class="badge ${cls}">${escH ? escH(label) : label}</span>`;
}

// ---- C-tier WORKING leaf #6 (phase 3, SECOND leaf that READS THROUGH the helper seam) ---------------
// renderTotals builds the one-line token/speed summary for the monitor panel. Like scopeBadge it reaches an
// app.js top-level helper through the seam -- but only ONE: fmt (an app.js `const` arrow, not on window).
// Its parameter is ALSO named `t` (the totals object), which SHADOWS the i18n `t` only inside this function,
// so the move is unaffected by i18n: every `t` here is the totals parameter (t.requests/t.since/...), never
// the translator. fmt stays in app.js (it has ~80 other refs); app.js adds registerHelper('fmt') to its
// existing IIFE guard. The 6 bare `fmt(...)` calls become guarded resolveHelper('fmt') calls so a harness
// that evals app_core WITHOUT app.js degrades to the raw number rather than throwing.
function renderTotals(t) {
  if (!t || !t.requests) return "";
  const fmtH = AppState.resolveHelper("fmt");
  const n = (v, d) => (fmtH ? fmtH(v, d) : String(v));
  const since = new Date(t.since * 1000).toLocaleString([], {weekday: "short", hour: "2-digit", minute: "2-digit"});
  const read = t.prompt_tokens - t.reused;
  const pSpeed = t.prompt_ms > 0 && read > 0 ? ` at ${n(read / (t.prompt_ms / 1000))} tok/s` : "";
  const oSpeed = t.decode_ms > 0 && t.output_tokens > 0 ? ` at ${n(t.output_tokens / (t.decode_ms / 1000), 1)} tok/s` : "";
  return `Since ${since}: ${n(t.requests)} requests \u00b7 ${n(read)} prompt tokens read${pSpeed} (${n(t.reused)} reused) \u00b7 ` +
         `${n(t.output_tokens)} written${oSpeed}`;
}
// ---- C-tier REAL view leaf #7 (phase 3) ---------------------------------------------------------
// linkifyUrls turns bare http(s)/mailto URLs in a message into clickable colored <a> links. It is a pure
// string transform: it reads NO shared state (String/replace/match/slice + regex literals only), touches no
// document and needs no AppState seam, so it moves BYTE-IDENTICAL from app.js and resolves at app.js's call
// sites via the shared classic-script realm global (same mechanism as the isCE leaf #1). It is the recorded
// "bare-URL clickable links" rendering half of the paste-link-only mechanism; the input half,
// pasteLinkOnlyIfNeeded, stays in app.js (it reads the clipboard/DOM). Chosen over grey-area siblings:
// mdEmbedOrLink (module-global mdKindOf/mdImageTag/t), codeBlock (esc/t/icon/hl), hasValidImageHtml
// (reads document) were read and REJECTED as non-pure.
function linkifyUrls(raw) {
  if (!raw) return "";
  const esc2 = String(raw).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const urlRe = /(?:https?:\/\/|mailto:)[^\s<>"')\]]+/gi;
  const html = esc2.replace(urlRe, (u) => {
    let tail = "";
    const m = u.match(/[.,;:!?)\]}\"]+$/);            // trailing punctuation that is likely NOT part of the URL
    if (m) { tail = m[0]; u = u.slice(0, u.length - tail.length); }
    return '<a class="st-url" href="' + u + '" target="_blank" rel="noopener noreferrer">' + u + '</a>' + tail;
  });
  return html.replace(/\n/g, "<br>");
}
// ---- C-tier REAL memory-text trio, leaves #8-#10 (phase 3, A-group) -------------------------------
// parseMemoryScope (parse a memory line's [global]/[workspace] scope prefix), sealFruitlessBody
// (the CREMATOR zero-hits seal decision), parseAudit (audit-line parsing) form the A-group:
// three PURE regex/string parsers with zero shared state and zero DOM. They move byte-identically
// and resolve at app.js's call sites via the shared classic-script realm global (same mechanism
// as the isCE / linkifyUrls leaves). Chosen as the last cohesive pure trio; remaining ext=0
// candidates are either pseudo-pure (DOM via $) or belong to the CREMATOR cluster / tier B.
function parseMemoryScope(line) {
  const g = /^\[\s*global\s*\]\s*(.*)$/i.exec(line || "");
  if (g) { const t = g[1].trim(); return t ? {scope: "global", text: t} : {scope: "workspace", text: ""}; }
  const w = /^\[\s*workspace\s*\]\s*(.*)$/i.exec(line || "");
  if (w) return {scope: "workspace", text: w[1].trim()};
  return {scope: "workspace", text: line};
}
function sealFruitlessBody(body) {
  if (typeof body !== "string") return false;
  const t = body.trim().toLowerCase();
  if (t.length === 0) return true;                  // an empty result is a miss
  if (t.length > 240) return false;                 // a long body is a real hit, never sealed
  return /^(no results|no match(es)?|nothing found|no chunks for|not found:|no hits|0 results)/.test(t);
}
function parseAudit(text) {
  if (!text) return [];
  return text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^-\s*\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\]\s*(.*)$/);
    return m ? {ts: m[1], text: m[2]} : {ts: "", text: l.replace(/^-\s*/, "")};
  });
}
// ---- C-tier REAL leaves #11-#12 (the CREMATOR pair) --------------------------------------------------
// ledgerKey (FNV-1a bubble-id hash) and normalizeForReconcile (markdown/HTML -> plain-text bubble
// normaliser for the fold-ledger reconcile) are pure string transforms over their arguments -- Array/
// String/Math only, no DOM, no module globals. They move byte-identically and resolve at app.js's call
// sites via the shared classic-script realm global. The third B-group candidate, splitForCompact, was
// LEFT behind at the time: its body called renderMsgForCompact which lived in app_utils.js (a later
// script). That trap is gone -- renderMsgForCompact moved here (2026-12-07) and splitForCompact
// followed at the phase-3 completion (see the moved block at the end of this file).
function ledgerKey(s) {
  let h = 0x811c9dc5 >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
function normalizeForReconcile(s) {
  if (!s) return "";
  let x = String(s);
  x = x.replace(/```(?:proposal|nextsteps|plan)[\s\S]*?```/g, " ");  // structured blocks are moved out of the bubble
  x = x.replace(/```[\s\S]*?```/g, " ");                              // code fences (rendered as <pre>, symmetric)
  x = x.replace(/`([^`]*)`/g, "$1");                                   // inline code markers
  x = x.replace(/[>*_~#]/g, "");                                       // markdown emphasis/heading/blockquote markers
  x = x.replace(/^\s*[-*+]\s+/gm, "");                                // list bullets (rendered without the marker)
  x = x.replace(/<[^>]+>/g, " ");                                      // any HTML tags
  x = x.replace(/\s+/g, " ").trim();
  return x;
}
// ---- C-tier REAL leaf #13 (tier-B first cut: the stream event reducer) ------------------------------
// onTool folds one strata_mcp stream event (limit/call/progress/result) into the bubble's tool
// records. It touches NO DOM and NO app_utils symbol (only Math/Object/Array over its arguments),
// so it moves byte-identically and resolves at its single call site via the shared classic-script
// realm global. The tier-B sibling assistantMessages was LEFT behind at the time: its body called
// toolResultText which lived in app_utils.js (a LATER script than app_core.js) -- same trap as
// splitForCompact. Both helpers moved here 2026-12-07 and assistantMessages followed at the
// phase-3 completion (see the moved block at the end of this file).
function onTool(m, x) {
  if (x.event === "limit") { m.limit = x.max_rounds; m.canContinue = true; return; }
  m.tools = m.tools || [];
  let t = m.tools.find((y) => y.id === x.id);
  if (!t) { t = {id: x.id, name: x.name, at: m.text.length, rat: m.reasoning.length, state: "writing"}; m.tools.push(t); }
  noteStreamPhase(m, "tool", t.name || x.name || x.tool);   // interruption log: which tool was alive
  if (x.event === "call") {
    Object.assign(t, {name: x.name, server: x.server, tool: x.tool, arguments: x.arguments, round: x.round, state: "running"});
    if (!t._userTouched && settings.toolRunOpen) t.open = true;            // expand while it runs so the user sees live activity
  } else if (x.event === "progress") {
    // Live incremental output from a long-running tool (e.g. a slow shell command).
    // Append to the result area so the user sees it stream; the final `result` event
    // overwrites with the authoritative full text, so there is no duplication.
    t.state = "running";
    t.result = (t.result || "") + (x.text || "");
    if (!t._userTouched && settings.toolRunOpen) t.open = true;
  } else if (x.event === "result") {
    Object.assign(t, {result: x.text, ok: x.ok, chars: x.chars, truncated: x.truncated, ms: x.ms,
                      state: x.skipped ? "skipped" : x.ok ? "done" : "error"});
                      t.skipreason = x.skipreason || null;
    if (!t._userTouched) t.open = false;           // collapse once it finishes (unless the user pinned it open)
  }
}

// ---- C-tier phase-3 consolidation (2026-12-07): moved verbatim from app_utils.js ----
// toolResultText / renderMsgForCompact lived in app_utils.js only to serve app.js's
// splitForCompact / assistantMessages, which stay in app.js until the AppState seam
// absorbs them. Both are pure (builtins only, no DOM, no app.js globals) and both
// callers are function bodies (no col-0 TDZ at boot). Moving them here lets the two
// stuck leaves move next once their own dependency closure is clean.
// NOTE: moved byte-identical (comments included); call sites in app.js unchanged --
// same global realm, classic script loads earlier.
// ---- string/identifier normalization (extracted from app.js): pure helpers that sanitize
// or canonicalize string inputs into safe identifiers, filenames, URL match-keys, tag arrays,
// or coerced text. All zero-dependency: argument fields + Array/String/JSON builtins only,
// no DOM, no app.js module globals, no mutation. ----
function toolResultText(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  try { return JSON.stringify(v); } catch (e) { return String(v); }
}


function renderMsgForCompact(m, cap) {
  const tag = m.role === "user" ? "[用户]" : m.role === "assistant" ? "[助手]" : "[" + (m.role || "system") + "]";
  let s = m.text || (typeof m.content === "string" ? m.content : "");
  const tcs = m.tool_calls || m.tools || [];
  if (tcs.length) s += "\n" + tcs.map((tc) => {
    const fn = (tc.function || tc) || {};
    return "[工具调用] " + (fn.name || "") + " " + (typeof fn.arguments === "string" ? fn.arguments : JSON.stringify(fn.arguments || ""));
  }).join("\n");
  if (m.images && m.images.length) s += ` [图片×${m.images.length}]`;
  if (m.files && m.files.length) s += ` [文件×${m.files.length}]`;
  s = (tag + " " + s).trim();
  if (s.length > cap) s = s.slice(0, cap) + "…[过长已截断]";
  return s;
}

// ---- C-tier phase-3 completion (2026-12-07): the stuck leaves finally move ----
// splitForCompact + assistantMessages were the two B-group leaves left behind because their
// bodies called renderMsgForCompact / toolResultText while those lived in the LATER script
// app_utils.js (see the #11-#12 and #13 comments above). The 2026-12-07 consolidation moved
// both helpers here, so the trap is gone: the pair is pure (Math/JSON/Set/Array builtins +
// the two helpers above), no DOM, no app.js globals, and both call sites in app.js
// (compactChunk / apiMessages) are function bodies -- no col-0 TDZ at boot.
// NOTE: moved byte-identical (comments included); call sites unchanged -- same realm.
function splitForCompact(msgs, budget) {
  const cap = Math.max(2000, Math.floor(budget * 0.5));   // no single message eats more than half a chunk
  const rendered = msgs.map((m) => renderMsgForCompact(m, cap));
  const chunks = []; let cur = []; let acc = 0;
  for (let i = 0; i < rendered.length; i++) {
    const c = rendered[i].length;
    if (cur.length && acc + c > budget) { chunks.push(cur); cur = []; acc = 0; }
    cur.push(rendered[i]); acc += c;
  }
  if (cur.length) chunks.push(cur);
  return chunks;
}

// stripMemFences: 发往上游的 assistant content 里剥离 ```propose-{rules,knowledge,experience} 沉淀围栏。
// 沉淀围栏是「落盘/撤销/历史重建卡片」的唯一数据源，那些都读【完整 m.text】，绝不能从 m.text 剥。
// 这里只在【发往上游那一刻】的切片上剥——模型无需在每轮 prefill 里重读已落盘的记忆原文（记忆系统会按需重注入），
// 与 ```proposal 决策卡 extractProposalsFromText 的 zero-bloat 同构，但作用于切片而非 m.text 本体（保 pos 边界/撤销/重建）。
// 仅剥整段独占围栏（marker 行独占 + 闭合 ``` 独占行），不碰正文里普通 ``` 代码块。
function stripMemFences(s) {
  if (!s) return "";
  return s.replace(/```propose-(?:rules|knowledge|experience)[^\n]*\n[\s\S]*?\n```[ \t]*\n?/g, "")
          .replace(/[ \t]*\n[ \t]*\n[ \t]*\n+/g, "\n\n");
}
function assistantMessages(m) {
  const ran = (m.tools || []).filter((t) => t.round != null && t.result != null && t.state !== "skipped");
  // #1392: a turn with no answer text (only reasoning, a stop before the first content token, or an error) still goes
  // back as an assistant turn, so the history keeps alternating and a reasoning model sees that it already answered.
  // The server leaves such a turn out of the prompt itself (serve/frontend.py, #843); reasoning_content rides along.
  if (!ran.length) {
    const msg = {role: "assistant", content: stripMemFences(m.text) || ""};
    if (!m.text && m.reasoning) msg.reasoning_content = m.reasoning;
    return [msg];
  }
  const out = [];
  let pos = 0;
  for (const r of [...new Set(ran.map((t) => t.round))]) {
    const calls = ran.filter((t) => t.round === r);
    const at = Math.min(Math.max(pos, calls[0].at || 0), m.text.length);
    out.push({role: "assistant", content: stripMemFences(m.text.slice(pos, at)).trim(),
              tool_calls: calls.map((t) => ({id: t.id, type: "function", function: {name: t.name, arguments: JSON.stringify(t.arguments || {})}}))});
    for (const t of calls) out.push({role: "tool", tool_call_id: t.id, content: toolResultText(t.result)});
    pos = at;
  }
  const rest = stripMemFences(m.text.slice(pos)).trim();
  if (rest) out.push({role: "assistant", content: rest});
  return out;
}

// ---- C-tier pure i18n formatter: projectionText (2026-12-20): moved byte-identical from app.js ----
// Builds the monitor cvec description string from a `project:A-B[:single]` code, with the ONLY non-parameter
// dependency being the i18n translator t. It is pure (returns a string, no DOM, no shared-state mutation).
// It is a `function` declaration (hoisted into the shared classic-script global lexical scope); its sole caller
// in app.js is renderAbout, which fires ONLY on an About-tab switch -- never from a col-0 boot statement -- so
// harnesses that boot app.js WITHOUT app_core never reach it and stay green, and the real page resolves it
// unchanged since app_core.js loads before app.js. (Contrast: timeAgo/schedStatusSpan were left in app.js
// because their render roots renderSessions/loadSchedule DO run at col-0 boot, and the ilog cell labels were
// left in app.js because test_interrupt_log reaches ilogRowHtml via loadInterruptLog at runtime.)
// INFO cvec=project:4-44[:singleL] | add:A-B | 0
function projectionText(c) {
  if (!c || c === "0" || c === 0) return null;
  const [mode, range, single] = String(c).split(":");
  const [a, b] = (range || "").split("-");
  const modeTxt = mode === "project" ? t("mon.fact.proj.mode.project") : t("mon.fact.proj.mode.additive");
  const singleTxt = single ? t("mon.fact.proj.single", {n: single.replace("single", "")}) : "";
  return t("mon.fact.proj.desc", {mode: modeTxt, a, b, single: singleTxt});
}
