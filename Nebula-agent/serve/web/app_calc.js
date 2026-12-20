"use strict";
// app_calc.js - A-tier pure leaves extracted from app.js (plan docs/app-module-split-plan.md, phase 1).
// Loaded by index.html BEFORE app.js (classic script, shares the global realm with app_utils.js/app.js),
// so app.js call sites keep working UNCHANGED (no rename). These functions are BYTE-IDENTICAL to their
// originals in app.js (see the byte-identical gate test_calc_identical_jsdom.mjs): pure input->output,
// ZERO references to any app.js module-level mutable state (maxCtx/settings/messages/...) and no DOM.
// That "zero state coupling" is exactly what makes them byte-movable; everything that reads mutable
// globals (the compress-budget group, the cremator trio) stays in app.js until phase-2 param injection.
//
// NB-APPLAYER-2026-07  (fingerprint kept paired with the SPDX header below per repo fingerprint_scan law)
// SPDX-License-Identifier: AGPL-3.0-only

// estMsgChars: rough on-the-wire character estimate for one message (text + every tool call's
// name/arguments AND its result body, since tool RESULTS ride the wire too). Pure over the message
// object; used by the compact/pre-compaction budget math. (byte-identical: app.js was L4075-4088)
function estMsgChars(m) {
  if (!m) return 0;
  let n = (m.text || m.content || "").length;
  const tcs = m.tool_calls || m.tools || [];
  for (const tc of tcs) {
    const fn = (tc.function || tc) || {};
    n += (fn.name || "").length + ((typeof fn.arguments === "string") ? fn.arguments.length : 0) + 32;
    // tool RESULTS ride the wire too (apiMessages sends them as role:"tool") -- a single
    // read/grep back can dwarf every chat bubble. Ignoring them under-counts the estimate,
    // an over-window chat looks like it fits, the single-shot compact gets 400ed, deadlock.
    if (tc.result != null) n += String(tc.result).length;
  }
  return n;
}

// modelCompareKey: normalise a served model name for "same weights" comparison (lowercase, trimmed,
// with the cosmetic ".strata" suffix stripped). Pure string transform. (byte-identical: app.js L8663-8668)
function modelCompareKey(s) {
  const DECOR = [".strata"];
  let k = String(s || "").trim().toLowerCase();
  for (const suf of DECOR) { if (k.endsWith(suf)) { k = k.slice(0, -suf.length); break; } }
  return k;
}

// modelSameWeights: "are these two served names the same underlying weights?" -- exact, OR prefix
// match once both are >=4 chars (llama.cpp reports a truncated served name while config carries the
// full word, and a local name may differ from the served id by a prefix). Calls only modelCompareKey
// (same file). Pure. (byte-identical: app.js L8675-8681)
function modelSameWeights(a, b) {
  const ka = modelCompareKey(a), kb = modelCompareKey(b);
  if (!ka || !kb) return false;
  if (ka === kb) return true;
  if (ka.length < 4 || kb.length < 4) return false;        // too short to imply the same weights
  return ka.startsWith(kb) || kb.startsWith(ka);
}

// ---- C-tier pure-leaf batch (2026-12-07): 7 functions + 8 constants ----
// All TDZ pre-checks green (no col-0 initializer call sites); reference surfaces
// closed (no external refs beyond the app.js call sites). Moved byte-identical;
// call sites unchanged -- same realm.

// ---- fmtBytes ----
function fmtBytes(n) {
  if (n >= 1048576) return (n / 1048576).toFixed(1) + " MB";
  if (n >= 1024) return (n / 1024).toFixed(0) + " KB";
  return n + " B";
}
// ---- hlFamily ----
function hlFamily(lang) {
  const l = String(lang || "").trim().toLowerCase();
  if (/^(html|xml|svg|vue|htm)/.test(l)) return "html";                       // <!-- --> comments
  if (/^(py|python|sh|bash|zsh|shell|yaml|yml|toml|ini|conf|cfg|rb|ruby|pl|perl|r|dockerfile|makefile|ps1|powershell|sql|gitignore|env)/.test(l)) return "hash";  // # comments
  return "c";                                                                  // // and /* */ comments
}
// ---- TOOLCALL_TAG_RE ----
const TOOLCALL_TAG_RE = /^<\/?(?:antml:)?(?:function|parameter|tool_call)[^>]*>\s*$/i;
// ---- stripToolCallScaffolding ----
function stripToolCallScaffolding(text) {
  const src = String(text == null ? "" : text);
  if (src.indexOf("<") < 0) return src;                          // fast path: no angle brackets
  const lines = src.split("\n");
  let touched = false;
  for (let i = 0; i < lines.length; i++) {
    if (TOOLCALL_TAG_RE.test(lines[i].trim())) { lines[i] = ""; touched = true; }
  }
  if (!touched) return src;                                      // nothing matched -> original
  return lines.join("\n");
}
// ---- EARLY_NARRATE_RE ----
const EARLY_NARRATE_RE = /开始|接下来|现在|下面|下一步|让我|我来|我会|正在|准备|继续|接着|然后|先/;
// ---- EARLY_DONE_RE ----
const EARLY_DONE_RE = /已完成|已经完成|全部完成|都完成了|完成了|写好|写好了|搞定|完毕|大功告成|总结|以下是|详见|请查收|无需|不需要再/;
// ---- looksLikeNarration ----
function looksLikeNarration(s) {
  s = (s || "").trim();
  if (!s || s.length > 400) return false;
  if (s.indexOf("?") >= 0 || s.indexOf("\uff1f") >= 0 || s.indexOf("\u4f60") >= 0) return false;  // ? / ？ / 你  -> advice, a finished answer
  if (EARLY_DONE_RE.test(s)) return false;            // an explicit completion marker anywhere
  return EARLY_NARRATE_RE.test(s.slice(-160));        // a forward-looking verb in the tail before EOS
}
// ---- THINK_ORDER ----
const THINK_ORDER = ["off", "low", "medium", "high"];
// ---- THINK_AUTO ----
const THINK_AUTO = "auto";                  // 跟随模型: send NO reasoning_effort, let the engine choose
// ---- THINK_BUDGET ----
const THINK_BUDGET = { low: 1024, medium: 4096, high: 32768 };
// ---- normThink ----
function normThink(v) {                     // legacy: the old Off button wrote "none"
  const x = String(v || "").trim().toLowerCase();
  if (x === "none") return "off";
  return (x === THINK_AUTO || THINK_ORDER.includes(x)) ? x : "";   // anything unknown = unset
}
// ---- thinkingBudget ----
function thinkingBudget(level) {
  const lv = normThink(level);
  return (lv && THINK_BUDGET[lv]) || null;
}
// ---- attachPidSeq ----
let attachPidSeq = 0;                                // stable per-attachment number (deleting the middle never renumbers the rest)
// ---- attachNextPid ----
function attachNextPid() { return ++attachPidSeq; }
// ---- A-tier VRAM batch (2026-12-20): applyVramToArgs + vramFromArgs moved byte-identical from app.js
// (were L12970-L12991). PURE functions over the args array -- only Array/parseInt/Number/String, ZERO
// reference to app.js module-level state, no DOM. They share the --max-vram flag so they co-locate; app.js
// call sites (img-cfg-maxvram read/write) keep working UNCHANGED via the shared global realm.
// [MAXVRAM-ADAPTIVE 2026-12-12] --max-vram is a per-device GiB budget that sd-cli's --auto-fit
// (default on) uses to place weights "according to available memory"; 0 = no budget cap = fully
// adaptive to the real free VRAM at gen time, so a busy-GPU box never over-commits the graph
// (the exact "RAM graph capacity exceeded / weight preparation failed" crash this replaces the
// hand-tuned fixed value for). >0 = a fixed GiB cap. These two are PURE functions over the args
// array so a jsdom gate can pin them; they replace the --max-vram <value> token pair in place.
function applyVramToArgs(args, vram) {
  const src = Array.isArray(args) ? args : [];
  const out = [];
  for (let i = 0; i < src.length; i++) {
    if (String(src[i]) === "--max-vram") { i++; continue; }  // drop the flag AND its value token
    out.push(src[i]);
  }
  const v = parseInt(String(vram), 10);
  out.push("--max-vram", String(Number.isFinite(v) && v > 0 ? v : 0));  // non-numeric/<0 -> 0 (adaptive)
  return out;
}
function vramFromArgs(args) {
  const a = Array.isArray(args) ? args : [];
  for (let i = 0; i < a.length; i++) if (String(a[i]) === "--max-vram") { const v = parseInt(String(a[i + 1]), 10); return String(Number.isFinite(v) ? v : 0); }
  return "0";
}
