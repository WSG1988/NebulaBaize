/* A cold-eviction gate. selectColdLines (pure, app_utils.js) is the safety core. RL-gap
   closure (2026-12): a line is cold-eligible ONLY when ALL hold -- NOT protected, NOT hot,
   NEVER recalled, AND it carries an EXPLICIT HUMAN thumbs-down (fbMap[hash].down > 0). The
   human 👎 is an ADDITIONAL necessary condition, NEVER sufficient (a 👎 on a recalled/hot/
   protected line evicts nothing), and AUTO thumbs-down (adown) is deliberately IGNORED for
   eviction. Plus RULES is rejected at the call site. DECOYs prove each guard is load-bearing.
   Run: node tests/test_mem_prune_selector.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUTIL = path.join(ROOT, "serve", "web", "app_utils.js");
const APPJS = path.join(ROOT, "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

let src = fs.readFileSync(AUTIL, "utf8").replace(/"use strict";?/, "");
const box = new Function(src + "; return { selectColdLines, memLineHeat, MEM_HOT_SCORE, _memLineHash };")();
ok(typeof box.selectColdLines === "function", "selectColdLines is a function");
ok(box.selectColdLines.length === 5, "selectColdLines now takes (lines, usage, win, cap, fbMap)");

const nowS = Date.now() / 1000;
const UNTRACKED = "这条记忆从未被任何语义召回记录命中ZZZqqqwww";
const UNTRACKED_NODOWN = "这条也从未被召回但没人投过票YYYrrrqqq";
const RECALLED  = "这条记忆被召回过但已陈旧不再热ABCdefghijklmnop";
const HOTLINE   = "这条记忆被大量召回所以是热记忆QWeasdrfvcbnm";
const FIXED     = "[fixed] 这条是固定铁律即使没被召回也不能删QQqqzz";
const PIN       = "[钉] 这条钉住了同样不可删Wwrrttuu";
const H = (s) => box._memLineHash(s);

const usage = {
  "sem:hot":  { hits: 30, first_ts: nowS - 1, last_ts: nowS,        t: HOTLINE },
  "sem:stale":{ hits: 1,  first_ts: nowS - 60*86400, last_ts: nowS - 60*86400, t: RECALLED },
};
const lines = [UNTRACKED, RECALLED, HOTLINE, FIXED, PIN];

// fbMap: UNTRACKED got a HUMAN thumbs-down; RECALLED got a human thumbs-down too (must NOT evict
// because it WAS recalled -> a 👎 never evicts on its own).
const fb = {};
fb[H(UNTRACKED)] = { up: 0, down: 1, aup: 0, adown: 0 };
fb[H(RECALLED)]  = { up: 0, down: 3, aup: 0, adown: 0 };

const sel = box.selectColdLines(lines, usage, 12, 0, fb);

// P1: only UNTRACKED (never-recalled + human 👎) is cold-eligible (index 0).
ok(sel.cold.length === 1 && sel.cold[0] === 0,
   "P1 only never-recalled + human-👎 line is cold-eligible (cold=" + JSON.stringify(sel.cold) + ")");
// P2: protected lines counted, NOT cold.
ok(sel.protected === 2 && !sel.cold.includes(3) && !sel.cold.includes(4),
   "P2 [fixed]/[钉] protected, excluded from cold (protected=" + sel.protected + ")");
// P3: hot line not picked.
ok(sel.hot >= 1 && !sel.cold.includes(2), "P3 hot line not pruned");
// P4 (GUARDRAIL, load-bearing): a recalled line WITH a human 👎 is STILL kept -> 👎 never evicts alone.
ok(sel.recalled >= 1 && !sel.cold.includes(1),
   "P4 recalled+human-👎 line kept: a 👎 NEVER evicts on its own (recalled=" + sel.recalled + ")");
ok(sel.total === 5, "P total counts all 5 rows (total=" + sel.total + ")");

// G1 (TIGHTENING): a never-recalled line with NO vote is NOT cold anymore (stricter than old rule).
const selNoFb = box.selectColdLines([UNTRACKED], usage, 12, 0, {});
ok(selNoFb.cold.length === 0,
   "G1 untracked but UNVOTED line is NOT cold (human 👎 is now a necessary condition)");
// G2 (AUTO IGNORED): auto thumbs-down must NOT feed eviction -- only human 👎 counts.
const fbAutoOnly = {}; fbAutoOnly[H(UNTRACKED)] = { up: 0, down: 0, aup: 0, adown: 9 };
const selAuto = box.selectColdLines([UNTRACKED], usage, 12, 0, fbAutoOnly);
ok(selAuto.cold.length === 0,
   "G2 auto 👎 (adown) does NOT trigger eviction -- only explicit HUMAN down does");
// G3: human 👎 on a PROTECTED untracked line still evicts nothing (protection wins).
const fbProt = {}; fbProt[H(FIXED)] = { up: 0, down: 5, aup: 0, adown: 0 };
const selProt = box.selectColdLines([FIXED], usage, 12, 0, fbProt);
ok(selProt.cold.length === 0 && selProt.protected === 1,
   "G3 protected + human 👎 still protected: eviction never overrides protection");

// cap: when many cold (all untracked+👎), cap truncates (load-bearing cap).
const manyFb = {};
["a", "b", "c"].forEach((k) => { const s = UNTRACKED + k; manyFb[H(s)] = { up: 0, down: 1, aup: 0, adown: 0 }; });
const many = [UNTRACKED + "a", UNTRACKED + "b", UNTRACKED + "c"];
const selCap = box.selectColdLines(many, usage, 12, 2, manyFb);
ok(selCap.cold.length === 2, "cap caps cold set to 2 (got " + selCap.cold.length + ")");

// DECOY: drop the fbMap (pass {} instead of fb) -> the 👎-necessary-condition vanishes -> the
// untracked+👎 line is NO LONGER cold. Proves the human-👎 gate is load-bearing (the line is
// cold ONLY because it has a human down; remove the map and it would be kept under the
// stricter rule, vs old rule it'd be cold -- here we lock the NEW stricter behavior).
const selDecoy = box.selectColdLines([UNTRACKED], usage, 12, 0, undefined);
ok(selDecoy.cold.length === 0,
   "DECOY: without fbMap the untracked line is NOT cold (new rule needs a human 👎)");

// ---- static locks on app.js: call site PASSES memFeedback + RULES NEVER pruned + default OFF + reversible ----
const app = fs.readFileSync(APPJS, "utf8");
const prune = (app.match(/async function pruneColdStore\([\s\S]*?\n}/) || [""])[0];
ok(prune.length > 0, "pruneColdStore defined");
ok(/selectColdLines\(lines[\s\S]*?opts\.cap,\s*\(typeof memFeedback/.test(prune),
   "pruneColdStore passes memFeedback into selectColdLines (eviction consumes the reinforcement signal)");
ok(/store === "rules"[\s\S]{0,80}return/.test(prune), "pruneColdStore rejects rules (RULES never pruned)");
ok(/cold\.md/.test(prune), "pruneColdStore archives to <audit>.cold.md (kept, not deleted)");
ok(/pendingCompactionUndo\s*=/.test(prune), "pruneColdStore keeps a prev snapshot for undo");
ok(!/\bfsDelete\b|\bfsUnlink\b|\bunlink\(/.test(prune), "pruneColdStore performs NO physical delete");
ok(/store !== "rules" && __SS\(\)\.memAutoPrune/.test(app), "call site gated by store!=rules && memAutoPrune");
ok(/memAutoPrune:\s*false/.test(app), "memAutoPrune defaults to false (opt-in)");

console.log("\nMEM-PRUNE-SELECTOR:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
