// serve/web/app_utils.js - shared pure formatting helpers for app.js.

// ====================================================================
// FAMILY INDEX  app_utils.js groups (40 exported symbols in 14 families;
//   toolResultText + renderMsgForCompact moved to app_core.js 2026-12-07 -- they serve
//   app.js's splitForCompact / assistantMessages and will migrate back together).
//   Truth source for the export set: tests/test_app_utils_contract.mjs EXPORTS.
//  F1  timeStr, fmtBytesSel
//  F2  parsePlanItems
//  F3  extractNextSteps, extractProposalsFromText, detectLang
//  F4  firstPath, splitPath, nextScopeUp, nextScopeDown, clone
//  F5  classifyTool
//  F6  bugBoxSigKey, bugBoxStats, bugBoxGroups
//  F7  thinkPeek, dedupeThink
//  F8  configValue, safeCut, taskOrder, pickSeed
//  F9  snapSent, toolSeq, noteStreamPhase
//  F10 assembleStreamBubbles, computeWaterfall
//  F11 nebTaskFromTool, inflightToolName
//  F12 mdKindOf, mdImageTag, proposalMarkdown  (markdown render; MD_EXT_* Sets)
//  F13 designFileName, safeGroup, endpointKey, normalizeTags  (string/identifier
//      normalization)
//  F14 _memEstTokens, _memEntryCount  (memory text metrics)
//  then buildCtxArr (compaction) and sparkIsExecuted, sparkTimeCompare (spark) close
//  the file; they are exported but not fenced by their own index family banner above.
// ====================================================================
// Loaded BEFORE app.js (see index.html). Classic script: top-level function
// declarations land on the global scope, so app.js's call sites stay unchanged.
// Each function here touches only standard globals (Date/Number/String/RegExp)
// and no app.js state -- they are extracted as pure, dependency-free leaves.
"use strict";

// epoch ms / numeric time -> "HH:MM" (24h, zero-padded) for chat message meta lines.
function timeStr(t) { return new Date(t).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}); }

// bytes -> "x.y KB" / "x.y MB" (binary units, 1 decimal).
function fmtBytesSel(n) { return n < 1048576 ? (n / 1024).toFixed(1) + " KB" : (n / 1048576).toFixed(1) + " MB"; }

// markdown plan text -> [{done, label}] (a "- [x] do"/"* [ ] todo" checklist parser).
function parsePlanItems(raw) {
  return String(raw || "").split("\n").map((s) => s.trim()).filter(Boolean).map((s) => {
    const done = /^[-*]\s*\[[xX]\]/i.test(s);
    const label = s.replace(/^[-*]\s*\[[ xX]\]\s*/, "").trim();
    return {done, label};
  }).filter((it) => it.label);
}

// ---- next-steps / proposal fence extractors + language detect (pure text tools) ----

function extractNextSteps(text) {
  const m = (text || "").match(/```next-steps\s*\n([\s\S]*?)```/i);
  if (!m) return {text: text || "", steps: []};
  const steps = [];
  for (const raw of m[1].split("\n")) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    let recommended = false, avoid = false, hold = false;
    let body = trimmed.replace(/^\?\s*/, () => { hold = true; return ""; }).trim();   // "?" = 列给您看但 AI 等您答，不自动跑
    body = body.replace(/^[\*\u2022]+\s*/, () => { recommended = true; return ""; }).trim();
    body = body.replace(/^[!✗×x]+\s*/i, () => { avoid = true; return ""; }).trim();   // "!" = AI does NOT advise (risky / net-negative)
    body = body.replace(/^[\+\-–]+/, "").trim();     // remaining bullet chars (not the recommend marker)
    if (!body) continue;
    const i = body.indexOf("："), j = body.indexOf(":");
    const sep = i > 0 && (j < 0 || i < j) ? i : (j > 0 ? j : -1);
    steps.push(sep > 0
      ? {label: body.slice(0, sep).trim(), detail: body.slice(sep + 1).trim(), recommended, avoid, hold}
      : {label: body, detail: "", recommended, avoid, hold});
  }
  return {text: (text.slice(0, m.index) + text.slice(m.index + m[0].length)).trim(), steps};
}

function extractProposalsFromText(m) {
  if (!m || !m.text) return;
  // Only complete fences (with a closing ```) match; a fence still streaming in is left in m.text until done.
  const RE = /```proposal\s*\n([\s\S]*?)\n```/g;
  let mt, hits = [];
  while ((mt = RE.exec(m.text)) !== null) hits.push(mt[1]);
  if (!hits.length) return;
  if (!m.proposals) m.proposals = [];
  let changed = false;
  for (const body of hits) {
    let obj = null;
    try { obj = JSON.parse(body); } catch (e) { obj = null; }
    if (!obj || !obj.title) continue;              // malformed: keep the raw fence as text (safe fallback)
    const id = obj.id || ("prop_" + String(body).length.toString(36) + "_" + (m.proposals.length));
    if (m.proposals.some((p) => p.id === id)) continue;
    obj.id = id;
    if (obj.verified == null) obj.verified = false;
    obj.dismissed = false;
    m.proposals.push(obj);
    changed = true;
  }
  if (changed) {
    // Remove every proposal fence (plus one trailing newline) and collapse runs of blank lines.
    m.text = m.text.replace(/```proposal\s*\n[\s\S]*?\n```\s*\n?/g, "").replace(/\n{3,}/g, "\n\n").trim();
  }
}

function detectLang(text) {
  const s = text || "";
  if (!s.trim()) return "en";
  const cjk = (s.match(/[\u4e00-\u9fff]/g) || []).length;
  return cjk > s.replace(/\s/g, "").length * 0.15 ? "zh" : "en";
}

// ---- path / scope / deep-clone pure helpers (extracted from app.js) ----

function firstPath(args) {
  if (!args || typeof args !== "object") return "";
  for (const k of ["path", "file_path", "target", "destination", "file", "source"])
    if (typeof args[k] === "string" && args[k]) return args[k];
  for (const v of Object.values(args)) if (typeof v === "string" && /[\\/]/.test(v)) return v;
  return "";
}

// Split an absolute path into breadcrumb segments, each carrying its own absolute prefix (Windows-flavoured).
// Pure: references only its argument + String/Array/RegExp builtins.
function splitPath(p) {
  // Build [root, ..., folder] with each element carrying its own absolute prefix.
  const norm = String(p || "").replace(/\//g, "\\");
  const out = [];
  let acc = "";
  for (const part of norm.split("\\")) {
    if (!part) {
      if (acc === "") acc = "\\";   // leading "\" => drive-relative root marker
      continue;
    }
    acc = acc ? (acc === "\\" ? "\\" + part : acc + "\\" + part) : part;
    out.push({ name: part, path: acc });
  }
  // Windows drive letter: "C:" -> "C:\"
  if (out.length && /^[A-Za-z]:$/.test(out[0].name)) out[0].path = out[0].name + "\\";
  return out;
}

// ---- the scope ladder -------------------------------------------------------------------------
// Every tier a memory line can live on, declared as ONE table. The ladder is data rather than a pile
// of conditionals for two reasons:
//   1. adding a tier is a one-line edit here instead of a hunt through every scope switch in the app;
//   2. "up" and "down" cannot drift apart. They used to be two hand-written functions that had to
//      agree by eye, and the defect this panel shipped was exactly that disagreement.
//
// Each rung names BOTH neighbours so one table answers both directions:
//   parent = the NARROWER tier a demotion lands on   (null at the bottom of the ladder)
//   child  = the WIDER  tier a promotion goes to     (null at the top of the ladder)
// `needsGroup` marks a rung the workspace only holds once it belongs to a group.
//
// The shipped ladder has 4 rungs -- workspace -> project -> group -> global -- and `project` is the
// rung an ungrouped workspace does NOT hold. That is what makes nextScopeUpSkip load-bearing: a line
// at `group` has only `project` next door, which such a workspace cannot name, so the adjacent chain
// has nothing to offer and the line is stranded. That stranded shape is the defect the owner
// reported, and it is demonstrable rather than asserted because the ladder is real data.
const SCOPE_LADDER = [
  {scope: "workspace", parent: null,        child: "project", needsGroup: false},
  {scope: "project",   parent: "workspace", child: "group",   needsGroup: true},
  {scope: "group",     parent: "project",   child: "global",  needsGroup: true},
  {scope: "global",    parent: "group",     child: null,      needsGroup: false},
];
function tierRow(scope) {
  for (const r of SCOPE_LADDER) if (r.scope === scope) return r;
  return null;
}
// The tiers a given workspace can actually hold, narrowest first. A rung the workspace cannot name is
// absent from this list, so no consumer can be offered it.
function scopeLadder(group) {
  return SCOPE_LADDER.filter((r) => !r.needsGroup || !!group).map((r) => r.scope);
}
// The rung immediately next door on one side, or the scope itself when that rung is not one this
// workspace can name. Both directions read the SAME table, so they cannot disagree -- the point of
// the ladder existing. Walking PAST a nameless rung is deliberately NOT done here: that is
// nextScopeUpSkip's job, which keeps the two behaviours separately testable.
function adjacentScope(scope, group, dir) {
  const r = tierRow(scope);
  if (!r) return scope;
  const nx = dir === "up" ? r.child : r.parent;
  if (!nx) return scope;                             // this side is the end of the ladder
  const row = tierRow(nx);
  if (!row) return scope;
  return (!row.needsGroup || group) ? nx : scope;    // a nameless neighbour is not a destination
}
// The promotion chain, DERIVED from the ladder so the two can never disagree.
function nextScopeUp(scope, group) { return adjacentScope(scope, group, "up"); }
function nextScopeDown(scope, group) { return adjacentScope(scope, group, "down"); }
// The two DIRECT destinations -- the next rung ABOVE and the next rung BELOW that this workspace
// actually holds, skipping every nameless rung in between. They mirror each other and exist for the
// same reason:
//
//   adjacentScope answers "the rung immediately next door". Whenever that door is a rung the
//   workspace does not hold, the chain has nothing to offer and the line is STRANDED. Two real
//   cases on the shipped ladder:
//     - an ungrouped workspace line whose neighbour above is `project` (not held) -> no promotion;
//     - a GLOBAL line whose neighbour below is `project` (not held) -> no way back to the workspace
//       it was promoted from. That second one is item 4: without a direct narrower destination a
//       global line in an ungrouped workspace has NO move at all.
//
// Each walks the ladder in its own direction, passing nameless rungs OVER rather than stopping at
// them, and returns the scope itself when the ladder ends -- so a caller that filters out "the tier
// the line already lives on" needs no special case. tests/test_scope_move_dests.mjs proves each one
// load-bearing with a DECOY rather than merely asserting it.
function nextScopeUpSkip(scope, group) { return skipToRung(scope, group, 1); }
function nextScopeDownSkip(scope, group) { return skipToRung(scope, group, -1); }
// Walk the ladder `dir` (+1 up / -1 down) from `scope` and return the first rung the workspace
// holds. Nameless rungs are passed over, never offered. The scope itself when the ladder ends.
function skipToRung(scope, group, dir) {
  const ladder = scopeLadder(group);
  let k = ladder.indexOf(scope);
  if (k < 0) return scope;
  for (k += dir; k >= 0 && k < ladder.length; k += dir) {
    const row = tierRow(ladder[k]);
    if (row) return row.scope;
  }
  return scope;
}
function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return Array.isArray(o) ? o.slice() : o; } }

// ---- tool-result classifier (extracted from app.js): pure, depends only on firstPath above ----
const TEST_RE = /\b(pytest|unittest|nose|jest|mocha|tox|go test|npm test|node --test|cargo test|mvn test|gradle test|test_[a-z0-9_]+\.|\.test\.|__tests?__)\b/i;
const FILE_TOOL_BASE = new Set(["write", "write_file", "create", "create_file", "write_text_file", "move",
  "rename", "edit", "edit_file", "append", "append_file", "save", "put_file", "create_directory", "mkdir"]);
function classifyTool(t) {
  if (!t) return null;
  const srv = String(t.server || "").toLowerCase(), tool = String(t.tool || t.name || "").toLowerCase();
  const base = tool.split("__").pop();
  if (srv.includes("file") && FILE_TOOL_BASE.has(base)) {
    const p = firstPath(t.arguments);
    return p ? {kind: "file", path: p, ok: t.ok !== false} : null;
  }
  if (srv.includes("shell") || base.includes("shell") || srv.includes("terminal")) {
    const cmd = typeof t.arguments === "string" ? t.arguments : JSON.stringify(t.arguments || "");
    if (TEST_RE.test(cmd)) {
      const res = String(t.result || "");
      const fp = res.match(/(\d+)\s*passed/i);
      const fr = res.match(/(\d+)\s*failed/i) || res.match(/failures=(\d+)/i) || res.match(/errors=(\d+)/i);
      const tot = res.match(/Ran\s+(\d+)\s*tests?/i);
      const passed = fp ? +fp[1] : (tot ? +tot[1] : null);
      const failed = fr ? +fr[1] : 0;
      const ok = t.ok !== false && failed === 0 && !/FAILED|Traceback|Error:/i.test(res.slice(0, 500));
      return {kind: "test", cmd: cmd.replace(/\s+/g, " ").slice(0, 48), passed, failed, ok};
    }
  }
  return null;
}

// ---- bug-box pure aggregation trio (extracted from app.js): signature key, status counts, fold-by-signature groups. Pure over the passed array, no app.js state. ----
function bugBoxSigKey(e) {          // signature = same key the capture uses for merge
  return (e && e.sig != null) ? e.sig : (e && e.msg != null ? e.msg : '');
}
function bugBoxStats(all) {         // counts over the FULL box (status field already on every record)
  const s = { total: all.length, open: 0, fixing: 0, verified: 0 };
  for (const e of all) {
    const st = (!e.status || e.status === 'open') ? 'open' : e.status;   // pre-status legacy rows count as open
    if (st in s) s[st] += 1;
  }
  return s;
}
function bugBoxGroups(entriesDesc) { // fold same-signature rows into one representative + count
  const order = []; const bySig = new Map();
  for (const e of entriesDesc) {
    const sig = bugBoxSigKey(e);
    let g = bySig.get(sig);
    if (!g) { g = { rep: e, count: 1, tsList: [e.ts] }; bySig.set(sig, g); order.push(g); }
    else {
      g.count += 1; g.tsList.push(e.ts);
      if (e.ts > g.rep.ts) g.rep = e;            // representative = newest occurrence
    }
  }
  return order;
}

// ---- think-text pure transforms (extracted from app.js): thinkPeek = collapsed one-liner summary (skips fenced code); dedupeThink = fold >=3 identical consecutive lines to one. Pure string -> string, no DOM / no app.js state. ----
function thinkPeek(src) {                                // collapsed one-liner: the first sentence, at most ~90 chars
  // Skip fenced code when picking the one-liner: a thought that opens with a ```js dump would otherwise
  // summarise itself as "const opt = (oi != null …", which tells the reader nothing.
  let inFence = false, first = "";
  for (const line of String(src || "").split("\n")) {
    if (/^\s*```/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    if (line.trim()) { first = line; break; }
  }
  const s = (first || String(src || "")).replace(/\s+/g, " ").trim();
  const head = s.slice(0, 90);
  const m = head.match(/^[\s\S]*?[。！？!?；;\n]/);
  return ((m ? m[0] : head).trim() || head).trim();
}
function dedupeThink(src) {
  const MIN_RUN = 3;
  const lines = String(src || "").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const t = lines[i];
    if (t.trim() === "") { out.push(t); i++; continue; }          // blank lines pass through untouched
    let j = i;
    while (j < lines.length && lines[j] === t) j++;                // exact-identical run only
    if (j - i >= MIN_RUN) out.push(t);                             // fold the whole run to one line
    else { for (let k = i; k < j; k++) out.push(lines[k]); }        // <3 identical: keep verbatim
    i = j;
  }
  return out.join("\n");
}

// ---- stateless micro-utils (extracted from app.js): configValue = coerce a config <input> value by kind; safeCut = back up a streaming cut point to a line/blank-line/unclosed-fence edge; taskOrder = pinned-first then updatedAt-desc comparator; pickSeed = crypto-backed 1..2^31 seed. All pure/leaf: args-only or stdlib (crypto/Math), no app.js module globals, no DOM side effects. ----
function taskOrder(a, b) {
  if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1;   // pinned tasks float to the top of their group
  return (b.updatedAt || 0) - (a.updatedAt || 0);
}
function configValue(k, el) {
  const s = el.value.trim();
  if (s === "") return null;
  if (k.kind === "bool") return s === "true";
  if (k.kind === "number") return Number(s);
  return s;                                         // enum, or names (the server splits them at commas)
}
function safeCut(text, minStart) {
  let cut = minStart;
  while (cut > 0 && text[cut - 1] !== "\n") cut--;                 // back to a line start
  if (cut > 0) {                                                  // back to a blank-line edge if mid-block
    const prev = text.lastIndexOf("\n\n", cut - 1);
    if (prev >= 0) cut = prev + 2; else cut = 0;
  }
  const pref = text.slice(0, cut);
  if ((pref.match(/```/g) || []).length % 2 === 1) {              // odd -> an open fence; cut before its opener
    const open = pref.lastIndexOf("```");
    cut = open >= 0 ? open : 0;
  }
  return Math.max(0, cut);
}
function pickSeed() {
  try {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return 1 + (a[0] % 2147483646);
  } catch (e) {
    return 1 + Math.floor(Math.random() * 2147483646);
  }
}

// ---- stream/think-path helpers (extracted from app.js): snapSent = snap a streaming cut index forward to the next newline/CJK-terminator; toolSeq = fold consecutive identical (tool,server) calls into an {i,n} sequence badge or null; noteStreamPhase = tag the passed message object with the current streaming phase (+ alive tool name). All operate on their arguments only -- no app.js module globals, no DOM (noteStreamPhase mutates its `m` argument by design). ----
function snapSent(src, to, limit) {
  for (let i = to; i <= limit; i++) {
    const c = src[i - 1];
    if (c === "\n" || "。！？!?；;".includes(c)) return i;
  }
  return to;
}
function toolSeq(tools, k) {
  const a = tools[k], same = (b) => !!b && b.tool === a.tool && b.server === a.server;
  let i = 1, n = 1;
  for (let j = k - 1; j >= 0 && same(tools[j]); j--) { i++; n++; }
  for (let j = k + 1; j < tools.length && same(tools[j]); j++) n++;
  return n > 1 ? {i, n} : null;
}
function noteStreamPhase(m, phase, tool) {
  if (!m) return;
  m._phase = phase;
  m._phaseTool = phase === "tool" ? (tool || m._phaseTool || null) : null;
}

// ---- stream/session-record pure transforms (extracted from app.js): assembleStreamBubbles = group schedule stream entries by session and fold multi-chunk runs into one bubble (sort by seq, join text, carry last ok/done); computeWaterfall = turn a chunk_timeline into {total, segs[]} phase segments (queue/think/gen/tool/tail) for the debug waterfall bar. Both are pure data-in/data-out: only Array/Map/sort on their arguments, no DOM, no app.js module globals. ----
function computeWaterfall(rec) {
  const tl = (rec && rec.chunk_timeline || []).slice().sort((a, b) => a.t - b.t);
  if (tl.length === 0) return null;
  const total = (typeof rec.duration_s === "number" && rec.duration_s > 0) ? rec.duration_s : tl[tl.length - 1].t;
  if (total <= 0) return null;
  const segs = [{ kind: "queue", start: 0, dur: tl[0].t }];
  for (let i = 0; i < tl.length; i++) {
    const t = tl[i].t;
    const dur = ((i + 1 < tl.length ? tl[i + 1].t : total) - t);
    if (dur <= 0) continue;
    const type = tl[i].type;
    let kind = "tail";
    if (type === "thinking") kind = "think";
    else if (type === "content") kind = "gen";
    else if (type === "tool_call" || type === "tool_result" || type === "tool_progress" || type === "mcp") kind = "tool";
    segs.push({ kind, start: t, dur });
  }
  // de-duplicate zero-width (shouldn't happen) and return total for bar scaling
  return { total, segs: segs.filter((s) => s.dur > 0.0001) };
}
function assembleStreamBubbles(entries) {
  if (!Array.isArray(entries) || !entries.length) return [];
  const bySession = new Map();
  for (const e of entries) {
    const key = e.session_name || e.entry || "schedule";
    if (!bySession.has(key)) bySession.set(key, []);
    bySession.get(key).push(e);
  }
  const out = [];
  for (const [key, arr] of bySession) {
    if (arr.length === 1) { out.push({ session_name: key, ...arr[0] }); continue; }
    arr.sort((a, b) => (a.seq == null ? 0 : a.seq) - (b.seq == null ? 0 : b.seq));
    const last = arr[arr.length - 1];
    out.push({
      session_name: key,
      workspace: (last && last.workspace) || (arr.find((x) => x && x.workspace) || {}).workspace || "",
      text: arr.map((x) => (x && x.text) ? x.text : "").join("\n"),
      ok: !!last.ok,
      done: !!last.done,
      chunks: arr.length,
    });
  }
  return out;
}

// ---- tool/task-name pure resolvers (extracted from app.js): nebTaskFromTool = map a tool name to a coarse task bucket (search/code/shell/image/read) by keyword regex or null; inflightToolName = scan a message's tools newest-first and return the name of the one still running/writing or never settled, else empty string. Both pure: only read their argument (String/regex/array scan), no DOM, no app.js module globals, no mutation. ----
function nebTaskFromTool(tool) {
  const n = String(tool || "").toLowerCase();
  if (/search|web|fetch|http|browser|nav|wiki|google|duck|bing|url/.test(n)) return "search";
  if (/code|edit|write|patch|sed|diff|format|create|fs_write|fs_edit|file_write|refactor/.test(n)) return "code";
  if (/shell|exec|run|terminal|bash|cmd|powershell|python|node|command/.test(n)) return "shell";
  if (/image|img|draw|paint|generate|diffus|sdxl|dalle|art|photo/.test(n)) return "image";
  if (/read|open|cat|get|load|view|fetch_file/.test(n)) return "read";
  return null;
}
function inflightToolName(m) {
  const ts = (m && m.tools) || [];
  for (let i = ts.length - 1; i >= 0; i--) {
    const t0 = ts[i];
    if (t0.state === "running" || t0.state === "writing") return t0.name || t0.tool;
    if ((t0.state === "skipped" || t0.state == null) && t0.ok === undefined && !t0.result) {
      return t0.name || t0.tool;
    }
  }
  return "";
}

// ---- markdown media type/tag pure helpers (extracted from app.js): mdKindOf = classify a url/data:-URI into img/video/audio/doc/link by stripped extension or MIME half; mdImageTag = emit the lazy <img> tag. Both pure: String/RegExp only over their argument, read the co-moved MD_EXT_* keyword Sets (plain literals), no DOM, no app.js module globals, no mutation. ----
// data: URIs carry their type in the MIME half, NOT in an extension (and remote URLs carry it in a
// ?query that the extension probe must strip first, e.g. x.png?x-bce-process=...).
function mdKindOf(url) {
  const d = /^data:([a-z0-9.+-]+)\/([a-z0-9.+-]+)/i.exec(url);
  if (d) return d[1] === "image" ? "img" : (d[1] === "video" ? "video" : (d[1] === "audio" ? "audio" : "doc"));
  const m = url.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i);
  const ext = m ? m[1].toLowerCase() : "";
  if (MD_EXT_IMG.has(ext)) return "img";
  if (MD_EXT_VIDEO.has(ext)) return "video";
  if (MD_EXT_AUDIO.has(ext)) return "audio";
  if (MD_EXT_DOC.has(ext)) return "doc";
  return "link";
}
// animated GIF/WebP/APNG ride the native <img> animation for free - no extra code path.
// No inline onerror here: the project ships with ZERO inline handlers (and no CSP), so the
// broken-image fallback stays pure CSS (.md-broken) to keep that invariant.
function mdImageTag(alt, url) {
  return `<img class="md-img" src="${url}" alt="${alt}" loading="lazy">`;
}

// ---- markdown decision-card render (extracted from app.js): proposalMarkdown turns a
// proposal object into a human-readable markdown document (title + verified-state + options
// comparison table + evidence + next). Pure: Array/String/template builtins only over its
// argument; reads no DOM and no app.js module globals, and does not mutate the argument. ----
function proposalMarkdown(p) {
  const lines = [`# 建议决策卡：${p.title}`, "", `**验证状态**：${p.verified ? "已验证" : "待验证"}`, ""];
  if (p.summary) lines.push(`**结论**：${p.summary}`, "");
  if (p.options && p.options.length) {
    lines.push("## 选项对照", "", "| 选项 | 结论 | 好处 | 坏处 |", "| --- | --- | --- | --- |");
    for (const o of p.options) {
      const pros = (o.pros || []).join("；") || "-";
      const cons = (o.cons || []).join("；") || "-";
      lines.push(`| ${o.label || ""} | ${o.verdict || ""} | ${pros} | ${cons} |`);
    }
    lines.push("");
  }
  if (p.evidence) lines.push("## 验证方式", "", p.evidence, "");
  if (p.next) lines.push("## 下一步", "", p.next, "");
  return lines.join("\n");
}

function normalizeTags(v) {
  if (Array.isArray(v)) return [...new Set(v.map((t) => String(t).trim()).filter(Boolean))];
  if (typeof v !== "string") return [];
  return [...new Set(v.split(",").map((t) => t.trim()).filter(Boolean))];
}

function designFileName(title) {
  const safe = (title || "未命名设计").replace(/[\/\\:*?"<>|\n\r]+/g, " ").trim().slice(0, 60);
  return `${safe}.md`;
}

function safeGroup(name) { return String(name || "").replace(/[<>:"/\\|?*]/g, "").trim(); }

function endpointKey(u) {
  return String(u || "").trim().toLowerCase()
    .replace(/^https?:\/\//, "").replace(/\/+$/, "").replace(/\/v1$/, "");
}

// ---- memory text metrics (extracted from app.js): pure measures over a memory-store text
// body (a .md blob). Both are zero-dependency: argument string + String/Array/Math builtins
// only, no DOM, no app.js module globals, no mutation. ----
function _memEstTokens(s) {
  var c = (s.match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g) || []).length;
  return c + Math.floor((s.length - c) / 4);
}

function _memEntryCount(s) {
  if (!s || !s.trim()) return 0;
  return s.trim().split(/\n/).filter(function(l){ return l.trim() && !/^#/.test(l.trim()); }).length;
}

// ---- C hot/cold knowledge tiering (pure; same store contract as _memEntryCount) ----
// memory__recall writes a hit ledger (data/mem_usage.json) recording, per recalled
// entry, a text preview ("t") + hit count + last_ts. _memInject used to fold a WHOLE
// store the instant it crossed the budget, hiding even the lines a user keeps actively
// recalling. These pure fns score each line and keep HOT lines in full, folding only
// the cold remainder. With no ledger yet accumulated nothing matches -> identical to
// the old whole-store fold (zero regression until real use-data accrues).
var MEM_HOT_HALF_LIFE_DAYS = 14;  // time decay: a hit's freshness halves every 14 days
var MEM_HOT_SCORE = 1.0;          // >= this keeps a line in full (time-decay * log1p(hits))

function _memNormText(s) {
  // lowercase; keep letters+digits (incl. CJK via \p{L}) and drop all punctuation/space
  // so line-vs-preview comparison ignores markdown bullets, spacing and code-fence noise.
  try {
    return (s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  } catch (e) {
    // old engines without unicode property escapes -> conservative ASCII-ish keep set
    return (s || "").toLowerCase().replace(/[^\w]+/g, "");
  }
}

// Does `lineN` (normalized) share text with `pvN` (a normalized preview)? Fixed-window
// shingles + a head-equality shortcut so a PARTIAL overlap (the common case between a
// refined rule line and its longer source chunk) still matches. Load-bearing: remove
// this and no line ever matches, so every store folds == the old behavior.
function _memShingleHit(lineN, pvN, win) {
  if (!lineN || !pvN || lineN.length < 12) return false;
  if (lineN.length >= 24 && lineN.slice(0, 24) === pvN.slice(0, 24)) return true;
  // W = the fixed shingle window. Default 12 is calibrated 2026-12 (18 matched only 2/202 knowledge
  // lines; 12 -> 11) and stays the safe factory value. `win` is owner-tunable via the drawer setting
  // memTierWindow: LARGER = needs a longer exact substring to count as a hit => FEWER lines score hot
  // => MORE conservative (folds more); SMALLER = a short fragment matches => more lines hot => more
  // aggressive. The <12 short-line guard and the 24 head-equality shortcut below are the algorithm's
  // structural constants (a too-short preview is unreliable) and are intentionally NOT tunable.
  var W = (typeof win === "number" && win >= 6 && win <= 24) ? win : 12;
  for (var i = 0; i + W <= lineN.length; i += W) {
    if (pvN.indexOf(lineN.substr(i, W)) !== -1) return true;
  }
  if (lineN.length > W && pvN.indexOf(lineN.slice(-W)) !== -1) return true;
  return false;
}

// The ledger records a line matched, as [{hits,last_ts}...]. Returns [] when nothing
// covers the line (cold -> no time signal -> score 0).
function _memMatchedRecs(lineN, recs, win) {
  var out = [];
  for (var i = 0; i < recs.length; i++) {
    if (_memShingleHit(lineN, recs[i].n, win)) out.push(recs[i]);
  }
  return out;
}

// Flatten the usage ledger into [{n: normalizedPreview, hits, last_ts}]. Skips records
// with no text (cannot be matched to a line).
function _memLedgerRecs(usage) {
  var out = [];
  if (!usage || typeof usage !== "object") return out;
  var ks = Object.keys(usage);
  for (var i = 0; i < ks.length; i++) {
    var rec = usage[ks[i]];
    if (rec && rec.t) {
      var n = _memNormText(rec.t);
      if (n) out.push({ n: n, hits: Number(rec.hits) || 0, last_ts: Number(rec.last_ts) || 0 });
    }
  }
  return out;
}

// Score one already-matched record: time decay (PRIMARY) * log1p(hits) (booster).
function _memRecScore(rec, nowMs) {
  var ageDays = Math.max(0, (nowMs - (rec.last_ts * 1000)) / 86400000);
  var decay = Math.pow(0.5, ageDays / MEM_HOT_HALF_LIFE_DAYS);
  return decay * (1 + Math.log(1 + rec.hits));
}

// ---- B-lite explicit human feedback (2026-12): the reinforcement channel. ----
// The four .md cards have no stable semantic id (they borrow semantic-ledger hits via
// text shingles), so a line is keyed by a deterministic FNV-1a hash of its NORMALIZED
// text. The SAME _memLineHash is fed to the /api/mem-feedback ledger (key) AND used to
// look a line's up/down tally up when scoring, so a human's thumbs-up/down re-ranks the
// line in the NEXT injection -- the reward -> policy-update loop. Tunables live here as
// the single source; down is a DEMOTION with a hard floor, never a kill.
var MEM_FB_UP_W = 0.5;      // each explicit up multiplies the score by (1 + this)
var MEM_FB_DOWN_W = 0.5;    // each explicit down multiplies by (1 - this), floored below
var MEM_FB_DOWN_FLOOR = 0.25; // a down-voted line never drops below 25% of its earned score (never a kill)
// AUTO-vote weights (2026-12, opt-in auto-vote). Guardrail: auto signals are ALWAYS weaker
// than human so a human thumb dominates, AND an auto-down can never push a line lower than
// the human floor (auto floor 0.5 > human floor 0.25) -- an auto demotion is gentler than a
// human demotion. These are the SINGLE source of the auto weighting; the backend only caps
// aup so a clean turn that injects many lines can't wash out the human signal.
var MEM_FB_AUTO_UP_W = 0.1;       // auto-up is a nudge, 5x weaker than a human up
var MEM_FB_AUTO_DOWN_W = 0.2;     // auto-down is a soft hint, gentler than a human down
var MEM_FB_AUTO_DOWN_FLOOR = 0.5; // an auto-down never drops a line below 50% (never harsher than a human down)
function _memLineHash(lineText) {
  var s = _memNormText(lineText);
  if (!s) return "";
  var h = 0x811c9dc5;                       // FNV-1a 32-bit
  for (var i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return "fb:" + h.toString(16);
}
// Net multiplicative factor from explicit votes for one line hash. Up boosts unbounded;
// down demotes but NEVER past MEM_FB_DOWN_FLOOR (so a line the human disliked still keeps
// a quarter of its recall-earned weight -> weaker in injection order, never force-folded
// or evicted on a human thumb). Returns 1 when no feedback exists.
// RL Gap B (2026-12) SELF-EVAL constants (see docs/RL-gap-B-selfeval-design.md). These fold
// the agent's self attribution into INJECTION scoring ONLY when the frontend passes a non-empty
// selfMap (mode=vote). They NEVER feed eviction: selectColdLines reads only memFeedback.down.
// Self-up weight is deliberately tiny (a whisper below the 0.1 auto weight) so a self-judgment
// can never out-rank a human or even a clean-turn auto nudge on its own -- defense D5.
var MEM_FB_SELF_UP_W = 0.04;     // conf-weighted self credit, 2.5x weaker than an auto nudge
var MEM_FB_SELF_CITE_CONF = 0.6; // a self-up only counts if conf >= this AND evidence is cited/copied
var MEM_FB_SELF_UP_MAX = 1.3; // HARD CAP on selfUpF (2026-12-17): even a repeatedly self-cited line
                              // gets at most +30% injection score -> no domination / no over-fitting
var _selfUpMaxOverride = null; // 2026-12-17 owner-tunable cap; app.js sets settings.memSelfUpMax/10; null => MEM_FB_SELF_UP_MAX
function selfEvidenceVerdict(lineText, turnText, minLen) {
  // P2 evidence extraction (design D2: ban "I feel"). CONSERVATIVE by default (design Q2): only a
  // sufficiently long CONTIGUOUS fragment of the line's body appearing verbatim in the turn text
  // counts as "cited"; a shorter exact line match counts "copied"; otherwise "absent" (no credit).
  var body = _memLineBody(lineText);
  if (!body || !turnText) return "absent";
  var hay = String(turnText).toLowerCase();
  var needle = body.toLowerCase();
  if (hay.indexOf(needle) >= 0) return "copied";          // whole line body quoted verbatim
  // a distinctive contiguous chunk: >= SELF_CITE_MINLEN chars, must be a real substring
  var SELF_CITE_MINLEN = (Number.isFinite(minLen) && minLen >= 6) ? Math.round(minLen) : 12;   // owner-tunable (drawer.selfcitelen); default 12
  if (needle.length >= SELF_CITE_MINLEN) {
    // take the longest run that survives as a substring: try the head, then tail windows
    for (var w = needle.length; w >= SELF_CITE_MINLEN; w -= 4) {
      if (hay.indexOf(needle.slice(0, w)) >= 0) return "cited";
    }
  }
  return "absent";
}
function _memLineBody(lineText) {
  // strip a leading markdown bullet / tag brackets so evidence matching uses the substantive text
  if (!lineText) return "";
  var s = String(lineText).trim();
  s = s.replace(/^[-*+> ]+/, "");
  var m = s.match(/^\[[^\]]*\]\s*/);   // [fixed]/[钉]/[sensitive] style prefixes
  if (m) s = s.slice(m[0].length);
  return s.trim();
}
function selfAidFromEvidence(evidence, used) {
  // P2->P1 mapping: NO verbatim evidence => NEVER a positive attribution (D2). Only "cited"/"copied"
  // may yield "used"; everything else is "unclear" (recorded, but generates no up credit).
  if ((evidence === "cited" || evidence === "copied") && used) return "used";
  return "unclear";
}
function _memFbFactor(fbMap, lineHash, selfMap, upMax) {
  if (!lineHash) return 1;
  var up = 0, down = 0, aup = 0, adown = 0, hasFb = false;
  if (fbMap && typeof fbMap === "object") {
    var r = fbMap[lineHash];
    if (r && typeof r === "object") {
      up = Number(r.up) || 0; down = Number(r.down) || 0;
      aup = Number(r.aup) || 0; adown = Number(r.adown) || 0;
      if (up || down || aup || adown) hasFb = true;
    }
  }
  // RL Gap B P3 (2026-12): fold the agent SELF credit FIRST -- it must apply EVEN when the line
  // has no human/auto votes at all, which is the COMMON case (a memory the agent cited this turn
  // that nobody ever voted on). selfMap is supplied ONLY when memSelfEvalMode === "vote". A human
  // down>0 zeroes the self credit (defense D4: human always wins, mirroring effAup).
  var selfUpF = 1;
  if (selfMap && typeof selfMap === "object") {
    var sr = selfMap[lineHash];
    if (sr && typeof sr === "object" && sr.aid === "used"
        && (sr.evidence === "cited" || sr.evidence === "copied")
        && (Number(sr.conf) || 0) >= MEM_FB_SELF_CITE_CONF
        && down === 0) {  // human-down (down>0) zeroes self credit (D4)
      // 2026-12-17: amplify self credit by how OFTEN the line has been self-cited across turns
      // (backend accumulates sr.hits). log-damped + HARD-CAPPED by MEM_FB_SELF_UP_MAX so a heavily-
      // cited memory never dominates injection nor over-fits to recent preference. D4 (down==0) still gates.
      var _sh = Number(sr.hits) || 0;
      var _amp = 1 + Math.log(1 + _sh);   // hits=0 ->1.0 (byte-identical to today), grows sub-linearly
      selfUpF = Math.min(1 + MEM_FB_SELF_UP_W * (Number(sr.conf) || 0) * _amp, (Number.isFinite(upMax) && upMax >= 1.0) ? upMax : (_selfUpMaxOverride != null ? _selfUpMaxOverride : MEM_FB_SELF_UP_MAX));
    }
  }
  if (!hasFb) return selfUpF;   // no human/auto votes -> only the (possibly-1) self factor applies
  // human factor (UNCHANGED weights -> human stays dominant)
  var humanUpF = 1 + MEM_FB_UP_W * up;
  var humanDownF = Math.max(MEM_FB_DOWN_FLOOR, 1 - MEM_FB_DOWN_W * down);
  // GUARDRAIL: a human DOWN cancels ALL auto-up credit for that line (a human thumbs-down always
  // wins over a machine thumbs-up). auto-up is a nudge, fully overridden by an explicit human
  // dislike. This is the load-bearing "human down dominates any auto up" invariant.
  var effAup = (down > 0) ? 0 : aup;
  var autoUpF = 1 + MEM_FB_AUTO_UP_W * effAup;
  // auto-down floored ABOVE the human floor -> an auto demotion is never harsher than a human one
  var autoDownF = Math.max(MEM_FB_AUTO_DOWN_FLOOR, 1 - MEM_FB_AUTO_DOWN_W * adown);
  return humanUpF * humanDownF * autoUpF * autoDownF * selfUpF;
}

// Compose the injected block for one store. Under budget -> full (unchanged). Over
// budget -> per-line score; hot lines kept verbatim, cold lines folded into a counted
// hint. No/empty ledger -> no line scores -> the EXACT old summary-only fold.
// Display-only heat readout (B, 2026-12). Reuses _memMatchedRecs + _memRecScore (the
// SAME primitives _memTier uses to decide hot/cold on injection), so a badge marked hot
// is exactly a line the prompt keeps verbatim, and a cold badge is a folded line. The
// four .md cards borrow semantic-ledger hits via text shingle matching, so untracked=0
// means "this exact line has never been recalled" (the case the human wants to see to
// prune zero-use noise). NO behavioural change: this is read-only.
// Flatten the ledger ONCE per identical usage REFERENCE. B's memLineHeat is called per
// .md-card row; without this each row re-ran _memLedgerRecs over all ~2400 previews
// (~1.24M chars through a unicode regex) x every row -> the memory page froze. This
// mirrors how _memTier/_memTierStats flatten once per store then reuse. Keyed by object
// identity (memUsage is a stable module reference across one render pass), so all rows in
// one pass share one flattened array and it recomputes only when usage is replaced.
var _memLedgerCacheSrc = null, _memLedgerCacheRecs = null;
function _memLedgerRecsCached(usage) {
  if (usage && typeof usage === "object" && usage === _memLedgerCacheSrc) return _memLedgerCacheRecs;
  var recs = _memLedgerRecs(usage || {});
  _memLedgerCacheSrc = usage; _memLedgerCacheRecs = recs;
  return recs;
}

function memLineHeat(lineText, usage, win, fbMap) {
  var recs = _memLedgerRecsCached(usage);
  var lineN = _memNormText(lineText);
  var hash = _memLineHash(lineText);
  var fbRec = (fbMap && typeof fbMap === "object" && hash) ? fbMap[hash] : null;
  var up = (fbRec && typeof fbRec === "object") ? (Number(fbRec.up) || 0) : 0;
  var down = (fbRec && typeof fbRec === "object") ? (Number(fbRec.down) || 0) : 0;
  var aup = (fbRec && typeof fbRec === "object") ? (Number(fbRec.aup) || 0) : 0;
  var adown = (fbRec && typeof fbRec === "object") ? (Number(fbRec.adown) || 0) : 0;
  if (lineN.length < 12) return { hot: false, hits: 0, score: 0, matched: false, fbKey: hash, up: up, down: down, aup: aup, adown: adown };
  var matched = _memMatchedRecs(lineN, recs, win);
  var nowMs = Date.now();
  var maxScore = 0, totalHits = 0;
  for (var m = 0; m < matched.length; m++) {
    var sc = _memRecScore(matched[m], nowMs);
    if (sc > maxScore) maxScore = sc;
    totalHits += (matched[m].hits || 0);
  }
  // B-lite: fold the human thumbs into the SAME score that decides hot/cold, so a
  // thumbs-up can pull a borderline line into the kept set and a thumbs-down pushes it
  // toward fold -- but the down floor means a disliked line still keeps >=25% of its
  // recall-earned weight (demotion, never a kill).
  maxScore = maxScore * _memFbFactor(fbMap, hash);
  return { hot: maxScore >= MEM_HOT_SCORE, hits: totalHits, score: maxScore, matched: matched.length > 0, fbKey: hash, up: up, down: down, aup: aup, adown: adown };
}

// A (2026-12, opt-in reversible eviction). PURE selector: given a store's live lines
// + the usage ledger, return the indices eligible for cold-archival. A line is eligible
// ONLY when ALL hold: (1) it is NOT protected by a leading [fixed]/[钉]/[permanent] marker,
// (2) memLineHeat says it was NEVER recalled (matched === false -> the semantic system has
// literally never retrieved it), and (3) it is not hot. This is intentionally the strictest
// AND: an untracked line is the single safest eviction target (zero evidence of use). Hot or
// any-recalled lines are NEVER touched. The caller (pruneColdStore) archives -- never
// deletes -- these lines, and rules are excluded at the call site (RULES is never pruned).
var MEM_PROTECT_MARKERS = ["[fixed]", "[pin]", "[permanent]", "[钉]", "[固定]", "[永久]"];
function _memLineProtected(lineText) {
  var t = String(lineText || "").trim().toLowerCase();
  for (var m = 0; m < MEM_PROTECT_MARKERS.length; m++) {
    if (t.indexOf(MEM_PROTECT_MARKERS[m].toLowerCase()) === 0) return true;
  }
  return false;
}
// Returns {cold: [indices], protected: n, hot: n, recalled: n, total: n}.
// cold = indices eligible for archival. Cap the returned set to `cap` coldest-by-nothing
// (we keep insertion order; the caller archives them). win = same window as the badge.
// RL gap-closure (2026-12): fbMap is the memFeedback map; a never-recalled line is
// cold-eligible ONLY if a HUMAN explicitly disliked it (fbMap[hash].down > 0). That
// human 👎 is an ADDITIONAL necessary condition, never sufficient (so a 👎 alone can
// NEVER evict), and AUTO thumbs-down is deliberately ignored here. Effect: STRICTER
// eviction than the old untracked-only rule. rules/private never reach this store.
function selectColdLines(lines, usage, win, cap, fbMap) {
  var out = { cold: [], protected: 0, hot: 0, recalled: 0, total: (lines || []).length };
  if (!lines || !lines.length) return out;
  for (var i = 0; i < lines.length; i++) {
    var lt = lines[i];
    if (!lt || !lt.trim()) continue;
    if (_memLineProtected(lt)) { out.protected++; continue; }
    var h = memLineHeat(lt, usage, win, fbMap);
    if (h.hot) { out.hot++; continue; }
    if (h.matched) { out.recalled++; continue; }   // recalled-but-not-hot: keep (it IS used)
    // reinforcement-aware gate: a never-recalled line is cold-eligible ONLY if a HUMAN
    // explicitly disliked it (down>0). ADDITIONAL necessary condition, never sufficient;
    // AUTO thumbs-down (adown) is NOT considered here (only human may feed eviction).
    if (!(h.down > 0)) continue;
    out.cold.push(i);
  }
  if (cap && cap > 0 && out.cold.length > cap) out.cold = out.cold.slice(0, cap);
  return out;
}

// AUTO-VOTE capture sink (2026-12, opt-in). While `_autoVoteCapture` is true, every
// memory line that _memTier actually keeps verbatim in the prefill is pushed (by its
// line hash) into `_autoVoteSink`, so the turn-finalizer can credit those lines with an
// auto thumb (clean turn -> auto-up, interrupted/edited turn -> auto-down). The flag is
// set ONLY by _memInject in app.js (knowledge/experience stores) -- private stores call
// _memTier directly with forceSummary=true and NEVER arm the sink, so a private line is
// structurally impossible to auto-vote (guardrail: private never auto-voted). No-op when
// the sink is null (default). This is the SINGLE capture point mirroring _memTier exactly.
var _autoVoteSink = null;
// RL Gap B (2026-12): hash -> source line text, captured alongside the auto-vote sink so the
// self-evaluator (selfEvalTurn) can run verbatim-evidence extraction over the injected lines.
var _autoVoteTextMap = {};
var _autoVoteCapture = false;
function _autoVoteArm(sink) { _autoVoteSink = sink || null; }
function _autoVoteCaptureOn(on) { _autoVoteCapture = !!on && !!_autoVoteSink; }
function _autoVotePush(lineText) {
  if (!_autoVoteCapture || !_autoVoteSink) return;
  var h = _memLineHash(lineText);
  if (h) { _autoVoteSink.push(h); _autoVoteTextMap[h] = lineText; }
}
function _memTier(label, content, usage, threshold, win, forceSummary, fbMap, selfMap) {
  if (!content || !content.trim()) return "";
  var trimmed = content.trim();
  var budget = (typeof threshold === "number" && threshold > 0) ? threshold : 3000;
  if (!forceSummary && trimmed.length <= budget) {
    if (_autoVoteCapture) {
      var _fl = trimmed.split("\n");
      for (var _fi = 0; _fi < _fl.length; _fi++) {
        var _ft = _fl[_fi].trim();
        if (_ft && !/^#/.test(_ft)) _autoVotePush(_fl[_fi]);
      }
    }
    return "\n\n\u3010" + label + "\u3011\n" + trimmed;
  }
  // sensitive/private stores pass forceSummary=true: NEVER inject full text even when
  // under budget, so on-disk private entries are kept as a one-line summary only and
  // surface solely via explicit memory__recall hits (Plan A, 2026-12).

  var recs = _memLedgerRecs(usage);
  var nowMs = Date.now();
  var lines = trimmed.split("\n");
  var kept = [], cold = 0;
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i];
    if (!l.trim() || /^#/.test(l.trim())) { kept.push(l); continue; }  // structural lines verbatim
    var hot = false;
    if (recs.length) {
      var matched = _memMatchedRecs(_memNormText(l), recs, win);
      var _fbf = _memFbFactor(fbMap, _memLineHash(l), selfMap);   // B-lite re-rank + RL Gap B self credit (vote only)
      for (var m = 0; m < matched.length; m++) {
        if (_memRecScore(matched[m], nowMs) * _fbf >= MEM_HOT_SCORE) { hot = true; break; }
      }
    }
    if (hot) { kept.push(l); _autoVotePush(l); } else cold++;
  }

  var anyKept = kept.some(function(x){ return x.trim() && !/^#/.test(x.trim()); });
  if (!anyKept) {
    // nothing hot (cold start / no time-fresh match): replicate the old fold exactly
    return "\n\n\u3010" + label + "\u3011(" + _memEntryCount(trimmed) +
           " \u6761\uff0c\u5185\u5bb9\u8f83\u5927\u5df2\u7701\u7565\u5168\u6587\uff0c\u8bf7\u7528 memory__recall \u5de5\u5177\u6309\u9700\u68c0\u7d22)";
  }
  var note = cold > 0
    ? ("\n\u2026" + cold + " \u6761\u4f4e\u9891/\u9648\u65e7\u672a\u5c55\u5f00\uff0c\u53ef\u7528 memory__recall \u68c0\u7d22")
    : "";
  return "\n\n\u3010" + label + "\u3011(\u70ed\u70b9\u5168\u6587)\n" + kept.join("\n") + note;
}

// Rough token estimate (CJK ~1 token/char, latin ~4 chars/token); pure std, used only
// for the panel's "how much did tiering save" readout.
function estimateTokens(s) {
  if (!s) return 0;
  var cjk = (s.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u3000-\u303f]/g) || []).length;
  var other = s.length - cjk;
  return cjk + Math.ceil(other / 4);
}

// Mirror of _memTier's keep/fold decision WITHOUT building the string, so the panel can
// show the SAME hot/cold counts + the exact chars the injector spares. Decision logic must
// stay byte-identical to _memTier: same helpers, same thresholds, same summary fold branch.
function _memTierStats(label, content, usage, threshold, win, forceSummary, fbMap, selfMap) {
  var empty = { underBudget: true, hot: 0, cold: 0, lines: 0, savedChars: 0, savedTokens: 0, tokens: 0 };
  if (!content || !content.trim()) return empty;
  var trimmed = content.trim();
  var budget = (typeof threshold === "number" && threshold > 0) ? threshold : 3000;
  if (!forceSummary && trimmed.length <= budget) { empty.tokens = estimateTokens(trimmed); return empty; }

  var recs = _memLedgerRecs(usage);
  var nowMs = Date.now();
  var lines = trimmed.split("\n");
  var kept = [], cold = 0, hot = 0, nonHeader = 0;
  for (var i = 0; i < lines.length; i++) {
    var l = lines[i];
    if (!l.trim() || /^#/.test(l.trim())) { kept.push(l); continue; }
    nonHeader++;
    var isHot = false;
    if (recs.length) {
      var matched = _memMatchedRecs(_memNormText(l), recs, win);
      var _fbf = _memFbFactor(fbMap, _memLineHash(l), selfMap);   // mirror _memTier (vote-only self credit)
      for (var m = 0; m < matched.length; m++) {
        if (_memRecScore(matched[m], nowMs) * _fbf >= MEM_HOT_SCORE) { isHot = true; break; }
      }
    }
    if (isHot) { hot++; kept.push(l); } else cold++;
  }
  var anyKept = kept.some(function (x) { return x.trim() && !/^#/.test(x.trim()); });
  var fullLen = ("\n\n\u3010" + label + "\u3011\n" + trimmed).length;
  var tiered;
  if (!anyKept) {
    tiered = ("\n\n\u3010" + label + "\u3011(" + _memEntryCount(trimmed) +
              " \u6761\uff0c\u5185\u5bb9\u8f83\u5927\u5df2\u7701\u7565\u5168\u6587\uff0c\u8bf7\u7528 memory__recall \u5de5\u5177\u6309\u9700\u68c0\u7d22)").length;
  } else {
    var note = cold > 0 ? ("\n\u2026" + cold + " \u6761\u4f4e\u9891/\u9648\u65e7\u672a\u5c55\u5f00\uff0c\u53ef\u7528 memory__recall \u68c0\u7d22") : "";
    tiered = ("\n\n\u3010" + label + "\u3011(\u70ed\u70b9\u5168\u6587)\n" + kept.join("\n") + note).length;
  }
  var saved = Math.max(0, fullLen - tiered);
  return { underBudget: false, hot: hot, cold: cold, lines: nonHeader,
           savedChars: saved, savedTokens: Math.round(saved / 4),
           tokens: estimateTokens(trimmed) };
}

// ---- compaction pure transforms (extracted from app.js): buildCtxArr = per-turn context occupancy percent series from message stats (the single source shared by the sparkline + freeze so chart and freeze can never drift); renderMsgForCompact = render one message into a compact-summary string (role tag + text + tool_calls + image/file counts, cap-truncated). Both pure: Array/String/JSON/Math only over their arguments, no DOM, no app.js module globals, no mutation. ----
// The per-turn occupancy series, derived from message stats. Shared by renderInspector and the
// compaction freeze below so "what the chart shows" and "what gets frozen" can never drift apart.
function buildCtxArr(msgs) {
  const out = [];
  for (const mm of msgs) if (mm.role === "assistant" && mm.stats && mm.stats.ctxMax)
    out.push(Math.round(100 * (mm.stats.ctxUsed || 0) / mm.stats.ctxMax));
  return out;
}

// ---- spark execution-state / sort pure helpers (extracted from app.js): sparkIsExecuted = true when a note has run (executedAt set or status done); sparkTimeCompare = the time-mode sort comparator (unexecuted first, newest-created on top; executed below, most-recently-executed on top). Both pure: read only their argument's fields, no DOM, no app.js module globals, no mutation. ----
// [排序方式 2026-11-24] time-mode comparator (NOT persisted; render-only).
// Group 1 on top: notes never executed (no executedAt). Group 2 below: executed notes,
// newest-executed first so the OLDEST executed sinks to the very bottom (owner wording).
// Inside group 1: newest created first. Inside group 2: executedAt desc. All ties stable.
function sparkIsExecuted(s) { return s.executedAt != null || s.status === "done"; }
function sparkTimeCompare(a, b) {
  const ea = sparkIsExecuted(a), eb = sparkIsExecuted(b);
  if (ea !== eb) return ea ? 1 : -1;                       // unexecuted first
  if (!ea) return (b.createdAt || 0) - (a.createdAt || 0); // unexecuted: newest created on top
  return (b.executedAt || 0) - (a.executedAt || 0);        // executed: most recent on top, oldest bottom
}

// ---- Batch-3A (2026-12-07): 8 more pure leaves moved out of app.js (call sites unchanged, all globals).
// Pure = params + module-level pure constants only; no DOM, no global mutation. ----
const MD_EXT_IMG = new Set(["png", "jpg", "jpeg", "gif", "webp", "apng", "avif", "bmp", "svg"]);
const MD_EXT_VIDEO = new Set(["mp4", "webm", "mov", "m4v", "ogv"]);
const MD_EXT_AUDIO = new Set(["mp3", "wav", "ogg", "oga", "m4a", "flac", "aac"]);
const MD_EXT_DOC = new Set(["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "md",
  "markdown", "rst", "json", "jsonl", "csv", "tsv", "xml", "yaml", "yml", "toml", "ini", "log",
  "zip", "rar", "7z", "gz", "tar", "epub"]);   // TEXT_EXT + pdf, per design

function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

function sealSearchLikeName(name) {
  if (typeof name !== "string") return false;
  return /search|recall|grep|find|glob|lookup/.test(name.toLowerCase());
}

function estWireChars(w) {
  if (!w) return 0;
  let n = 0;
  const c = w.content;
  if (typeof c === "string") n += c.length;
  else if (Array.isArray(c)) {
    for (const b of c) {
      if (!b) continue;
      if (typeof b.text === "string") n += b.text.length;
      else if (b.type === "image_url") n += 64;   // image part: fixed small token proxy
    }
  }
  const tcs = w.tool_calls || [];
  for (const tc of tcs) {
    const fn = (tc.function || tc) || {};
    n += (fn.name || "").length + ((typeof fn.arguments === "string") ? fn.arguments.length : 0) + 32;
  }
  return n;
}

// a file's text in the message, fenced with more backticks than it contains itself
function fileBlock(f) {
  const longest = Math.max(2, ...(f.text.match(/`+/g) || []).map((s) => s.length));
  const fence = "`".repeat(longest + 1);
  return `File: ${f.name}\n${fence}\n${f.text}\n${fence}`;
}

function reconcileRender(rawContent, renderedText) {
  const raw = normalizeForReconcile(rawContent);
  const ren = normalizeForReconcile(renderedText);
  if (!raw) return { status: "ok", rawLen: 0, renderLen: ren.length, missing: 0 };
  if (ren.includes(raw)) return { status: "ok", rawLen: raw.length, renderLen: ren.length, missing: 0 };
  // Not contained: measure how much of the tail is genuinely missing (tolerate tiny normalization gaps).
  let i = 0; const n = Math.min(raw.length, ren.length);
  while (i < n && raw[i] === ren[i]) i++;
  const missing = raw.length - i;
  const THRESHOLD = 12;                                                // tolerate only tiny tail gaps from normalization
  if (missing <= THRESHOLD) return { status: "ok", rawLen: raw.length, renderLen: ren.length, missing };
  return { status: "diverged", rawLen: raw.length, renderLen: ren.length, missing, at: i };
}

// ------------------------------------------------------------------ Markdown (escaped first, then formatted)
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });
  s = esc(s)
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?![*\w])/g, "$1<em>$2</em>")
    .replace(/!\[([^\]\n]*)\]\((https?:\/\/[^)\s]+|data:image\/[^)\s]+|\/data\/uploads\/[^)\s]+)\)/g,
             (_, alt, url) => mdImageTag(alt, url))
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+|data:(?:image|video|audio)\/[^)\s]+|\/data\/uploads\/[^)\s]+)\)/g,
             (_, label, url) => mdEmbedOrLink(label, url));
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code class="inline">${esc(codes[+i])}</code>`);
}

// Inline media in message text (2026-11-11). URL/label arrive already esc()-escaped, so putting
// them straight into an attribute is the same contract the pre-existing link branch used.
// ORDER MATTERS: the image branch must run BEFORE the link branch (standard Markdown priority),
// or ![alt](url) would be swallowed as a link.
// [name](url) dispatches on type: video / audio / image / document-card; a plain link is
// byte-for-byte the old output (regression lock).
function mdEmbedOrLink(label, url) {
  const kind = mdKindOf(url);
  if (kind === "img") return mdImageTag(label, url);
  if (kind === "video") return `<video class="md-media" src="${url}" controls preload="metadata">${t("md.video.unsupported") || ""}</video>`;
  if (kind === "audio") return `<audio class="md-media" src="${url}" controls preload="metadata">${t("md.audio.unsupported") || ""}</audio>`;
  if (kind === "doc") return `<a class="md-card" href="${url}" target="_blank" rel="noopener noreferrer"><span class="md-card__ico">${icon("attach")}</span><span class="md-card__name">${label}</span><span class="md-card__act">${icon("download")}</span></a>`;
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

// The media dispatch shared by the think area and tool-card bodies: esc + image branch +
// link-dispatch branch, and NOTHING else (no bold/em/code). Rationale: these regions must
// keep the source verbatim (gate lock) -- only real ![alt](url) / [name](url) media syntax
// may render. For plain text / JSON / brackets the output is byte-identical to esc().
function inlineMedia(s) {
  return esc(s)
    .replace(/!\[([^\]\n]*)\]\((https?:\/\/[^)\s]+|data:image\/[^)\s]+|\/data\/uploads\/[^)\s]+)\)/g,
             (_, alt, url) => mdImageTag(alt, url))
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+|data:(?:image|video|audio)\/[^)\s]+|\/data\/uploads\/[^)\s]+)\)/g,
             (_, label, url) => mdEmbedOrLink(label, url));
}
