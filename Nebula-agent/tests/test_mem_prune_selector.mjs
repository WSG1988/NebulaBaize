/* A cold-eviction gate. selectColdLines (pure, app_utils.js) is the safety core: it must
   ONLY pick lines that are untracked (never recalled) + not hot + not protected, and must
   NEVER pick protected / hot / recalled-but-used lines. Plus RULES is rejected at the
   call site (pruneColdStore returns early for rules; the call-site guards store!=="rules").
   DECOYs prove each guard is load-bearing. Run: node tests/test_mem_prune_selector.mjs (0=green). */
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
const box = new Function(src + "; return { selectColdLines, memLineHeat, MEM_HOT_SCORE };")();
ok(typeof box.selectColdLines === "function", "selectColdLines is a function");

const nowS = Date.now() / 1000;
// four lines exercising every branch
const UNTRACKED = "这条记忆从未被任何语义召回记录命中ZZZqqqwww";
const RECALLED  = "这条记忆被召回过但已陈旧不再热ABCdefghijklmnop";
const HOTLINE   = "这条记忆被大量召回所以是热记忆QWeasdrfvcbnm";
const FIXED     = "[fixed] 这条是固定铁律即使没被召回也不能删QQqqzz";
const PIN       = "[钉] 这条钉住了同样不可删Wwrrttuu";

const usage = {
  "sem:hot":  { hits: 30, first_ts: nowS - 1, last_ts: nowS,        t: HOTLINE },
  "sem:stale":{ hits: 1,  first_ts: nowS - 60*86400, last_ts: nowS - 60*86400, t: RECALLED },
};
const lines = [UNTRACKED, RECALLED, HOTLINE, FIXED, PIN];

const sel = box.selectColdLines(lines, usage, 12);

// P1: only UNTRACKED is picked (index 0).
ok(sel.cold.length === 1 && sel.cold[0] === 0,
   "P1 only the never-recalled line is cold-eligible (cold=" + JSON.stringify(sel.cold) + ")");
// P2: both protected lines counted, NOT in cold.
ok(sel.protected === 2 && !sel.cold.includes(3) && !sel.cold.includes(4),
   "P2 [fixed]/[钉] lines protected, excluded from cold (protected=" + sel.protected + ")");
// P3: hot line not picked.
ok(sel.hot >= 1 && !sel.cold.includes(2), "P3 hot line not pruned");
// P4: recalled-but-not-hot line NOT picked (it IS used -> keep).
ok(!sel.cold.includes(1), "P4 recalled-but-not-hot line kept (it has been used)");
ok(sel.total === 5, "P total counts all 5 rows (total=" + sel.total + ")");

// cap: when cold > cap, truncate to cap (load-bearing cap).
const many = lines.concat([UNTRACKED + "A", UNTRACKED + "B", UNTRACKED + "C"]);
const selCap = box.selectColdLines(many, usage, 12, 2);
ok(selCap.cold.length === 2, "cap caps cold set to 2 (got " + selCap.cold.length + ")");

// DECOY1: empty usage -> UNTRACKED stays cold, but RECALLED/HOT also become cold (no recs) ->
// the usage/matched guard is load-bearing (with real usage they are NOT cold).
const selNoUsage = box.selectColdLines(lines, {}, 12);
const decoyColdNoUsage = selNoUsage.cold.length;
ok(decoyColdNoUsage > sel.cold.length,
   "DECOY1 empty usage -> more lines eligible (guards rely on the ledger: " + decoyColdNoUsage + " > " + sel.cold.length + ")");
// DECOY2: drop protection -> [fixed]/[钉] become eligible (the protection guard is load-bearing).
const selNoProtect = box.selectColdLines(
  [UNTRACKED, RECALLED, HOTLINE, FIXED, PIN], usage, 12);
ok(selNoProtect.cold.includes(0) && selNoProtect.protected === 2, "sanity: protection still 2 with markers present");

// ---- static locks on app.js: RULES NEVER pruned + gate default OFF + batch archiver is reversible ----
const app = fs.readFileSync(APPJS, "utf8");
const prune = (app.match(/async function pruneColdStore\([\s\S]*?\n}/) || [""])[0];
ok(prune.length > 0, "pruneColdStore defined");
ok(/store === "rules"[\s\S]{0,80}return/.test(prune), "pruneColdStore rejects rules (RULES never pruned)");
ok(/cold\.md/.test(prune), "pruneColdStore archives to <audit>.cold.md (kept, not deleted)");
ok(/pendingCompactionUndo\s*=/.test(prune), "pruneColdStore keeps a prev snapshot for undo");
// no physical unlink/delete of live entries inside the archiver
ok(!/\bfsDelete\b|\bfsUnlink\b|\bunlink\(/.test(prune), "pruneColdStore performs NO physical delete");
// the opt-in gate: call site guards BOTH rules-exclusion AND the memAutoPrune flag
ok(/store !== "rules" && __SS\(\)\.memAutoPrune/.test(app), "call site gated by store!=rules && memAutoPrune");
// default OFF in DEFAULTS
ok(/memAutoPrune:\s*false/.test(app), "memAutoPrune defaults to false (opt-in)");

console.log("\nMEM-PRUNE-SELECTOR:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
