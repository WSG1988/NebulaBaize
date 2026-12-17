/* RL Gap B self-eval gate (2026-12). Pure functions from app_utils.js (box harness, like
   test_mem_prune_selector). Locks the FIVE anti-self-reinforcement defenses:
     P2  selfEvidenceVerdict: copied / cited / absent (conservative verbatim match)
     D2  selfAidFromEvidence: NO verbatim evidence => NEVER "used"
     P3  _memFbFactor(...,selfMap) folds self credit ONLY for aid=used + cited/copied + conf>=0.6
     D3  insufficient confidence (< 0.6) => NO fold (factor stays exactly what no-self gave)
     D4  a human down>0 zeroes the self credit (human always wins, mirrors effAup)
     OFF byte-equivalence: _memFbFactor(fb,h) === _memFbFactor(fb,h,{})  (off/readonly = today)
     S2  selectColdLines NEVER consumes self-eval -> a self verdict can NEVER drive eviction
         (differential: eviction needs a HUMAN memFeedback down>0; an EMPTY feedback map -> 0 cold)
   Run: node tests/test_mem_selfeval.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUTIL = path.join(ROOT, "serve", "web", "app_utils.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const utils = fs.readFileSync(AUTIL, "utf8").replace(/"use strict";?/, "");
const box = new Function(utils + "; return { selfEvidenceVerdict, selfAidFromEvidence, _memLineBody, _memFbFactor, _memLineHash, selectColdLines, MEM_FB_SELF_CITE_CONF, MEM_FB_SELF_UP_MAX, MEM_FB_SELF_UP_W, setOverride: function (v) { _selfUpMaxOverride = v; } };")();
for (const f of ["selfEvidenceVerdict", "selfAidFromEvidence", "_memFbFactor", "selectColdLines"])
  ok(typeof box[f] === "function", f + " is a function");

// ---------- P2 evidence extraction ----------
const LINE = "- 星云白泽的生图默认采样器是 euler_a，hires 用内置 Lanczos 放大（缺口A闭合后淘汰层只认人工反对票）";
const body = box._memLineBody(LINE);
ok(box.selfEvidenceVerdict(LINE, "如前所述：" + body + "，所以这次按它配置") === "copied", "P2 copied: whole line body quoted verbatim");
ok(box.selfEvidenceVerdict(LINE, "我记得默认采样器是 " + body.slice(0, 30) + " 这样跑") === "cited", "P2 cited: a long contiguous fragment (>24ch) quoted");
ok(box.selfEvidenceVerdict(LINE, "本轮完全没提到这条记忆的任何片段内容XYZ") === "absent", "P2 absent: no verbatim trace -> no credit");
ok(box.selfEvidenceVerdict(LINE, "") === "absent", "P2 absent on empty turn text");

// ---------- D2 no-evidence never "used" ----------
ok(box.selfAidFromEvidence("cited", true) === "used", "D2 cited+used -> used");
ok(box.selfAidFromEvidence("copied", true) === "used", "D2 copied -> used");
ok(box.selfAidFromEvidence("absent", true) === "unclear", "D2 absent NEVER becomes used (even if a naive used=true)");
ok(box.selfAidFromEvidence("cited", false) === "unclear", "D2 evidence but not used -> unclear");

// ---------- P3 / D3 / D4 _memFbFactor fold ----------
const H = box._memLineHash(LINE);
const fbEmpty = {};
const selfGood = {}; selfGood[H] = { aid: "used", conf: 0.9, evidence: "cited", turn: "", at: 1 };
const baseNoSelf = box._memFbFactor(fbEmpty, H);                       // ==1 (no votes)
const baseWithSelf = box._memFbFactor(fbEmpty, H, selfGood);
ok(baseWithSelf > baseNoSelf && baseWithSelf < 1.05,
   "P3 fold: used+cited+conf0.9 lifts factor slightly (1 + conf*0.04) but stays tiny (got " + baseWithSelf.toFixed(4) + ")");

// D3: insufficient confidence (<0.6) => NO fold (factor == no-self)
const selfLow = {}; selfLow[H] = { aid: "used", conf: 0.5, evidence: "cited", turn: "", at: 1 };
ok(box._memFbFactor(fbEmpty, H, selfLow) === baseNoSelf, "D3 conf<0.6 => NO self fold (factor unchanged)");
// D2 in fold: absent evidence => NO fold
const selfAbsent = {}; selfAbsent[H] = { aid: "used", conf: 0.9, evidence: "absent", turn: "", at: 1 };
ok(box._memFbFactor(fbEmpty, H, selfAbsent) === baseNoSelf, "D2 fold: absent evidence => NO self credit");
// aid not "used" => NO fold
const selfUnclear = {}; selfUnclear[H] = { aid: "unclear", conf: 0.9, evidence: "cited", turn: "", at: 1 };
ok(box._memFbFactor(fbEmpty, H, selfUnclear) === baseNoSelf, "fold: aid!=used => NO self credit");

// D4: a HUMAN down>0 zeroes self credit (human wins) -- the human-down demotion still applies
const fbHumanDown = {}; fbHumanDown[H] = { up: 0, down: 1, aup: 0, adown: 0 };
const humanDownOnly = box._memFbFactor(fbHumanDown, H);            // <1 (human down demotes)
const humanDownSelf = box._memFbFactor(fbHumanDown, H, selfGood); // self must NOT lift it back
ok(Math.abs(humanDownSelf - humanDownOnly) < 1e-9,
   "D4 human down>0 zeroes self credit: self can NOT undo a human thumbs-down (" + humanDownOnly.toFixed(4) + ")");

// OFF byte-equivalence: no selfMap arg === empty selfMap (off/readonly byte-for-byte today)
ok(box._memFbFactor(fbHumanDown, H) === box._memFbFactor(fbHumanDown, H, {}),
   "OFF equivalence: _memFbFactor(fb,h) === _memFbFactor(fb,h,{}) (readonly/off unchanged)");

// ---------- 2026-12-17 RL run-hot: lowered cite threshold (24->12) + self-cite hit accumulation + tunable cap ----------
// P2b (item-2): SELF_CITE_MINLEN lowered 24->12. Same contiguous-substring semantics; a 16-char quote is now
// cited (old 24 gate would reject), an 11-char fragment stays absent (threshold lowered, NOT disabled).
const head16 = body.slice(0, 16);
ok(head16.length >= 13, "P2b fixture: 16-char quote >=13");
ok(box.selfEvidenceVerdict(LINE, "prefix:" + head16) === "cited", "P2b: a 16-char contiguous quote is cited (lowered gate fires)");
ok(box.selfEvidenceVerdict(LINE, "x " + body.slice(0, 11) + " y") === "absent", "P2b guard: an 11-char fragment (<12) NOT cited (anti-false-positive floor intact)");
ok(box.selfEvidenceVerdict(LINE, "z " + body.slice(0, 12)) === "cited", "P2b boundary: exactly 12-char quote is cited");
// owner-tunable: pass an explicit minLen that is HIGHER than a fragment -> that fragment falls back to absent.
ok(box.selfEvidenceVerdict(LINE, "q " + body.slice(0, 16), 20) === "absent", "P2b tunable: with minLen=20 a 16-char fragment is NOT cited (drawer threshold honored)");

// P3b (item-3): self credit AMPLIFIES by sr.hits (backend-accumulated), log-damped, capped at MEM_FB_SELF_UP_MAX.
const selfNoH = {}; selfNoH[H] = { aid: "used", conf: 0.9, evidence: "cited", turn: "", at: 1 };
const selfH1  = {}; selfH1[H]  = { aid: "used", conf: 0.9, evidence: "cited", hits: 1, turn: "", at: 1 };
const selfH8  = {}; selfH8[H]  = { aid: "used", conf: 0.9, evidence: "cited", hits: 8, turn: "", at: 1 };
const fNo = box._memFbFactor(fbEmpty, H, selfNoH);
ok(fNo === baseWithSelf, "P3b backward-compat: no hits field === old formula (byte-identical), got " + fNo.toFixed(5));
ok(box._memFbFactor(fbEmpty, H, selfH1) > fNo, "P3b monotonic: hits=1 boosts more than hits=0");
ok(box._memFbFactor(fbEmpty, H, selfH8) > box._memFbFactor(fbEmpty, H, selfH1), "P3b monotonic: more citations keep boosting (sub-linear)");
ok(box._memFbFactor(fbEmpty, H, selfH8) <= box.MEM_FB_SELF_UP_MAX + 1e-9, "P3b cap: never exceeds MEM_FB_SELF_UP_MAX (anti-domination)");
// D4 still gates the amplified self too.
ok(Math.abs(box._memFbFactor(fbHumanDown, H, selfH8) - box._memFbFactor(fbHumanDown, H)) < 1e-9,
   "P3b D4 holds: hits amplification is still zeroed by a human down>0");

// P3c (item-4): the cap itself is OWNER-TUNABLE via the _selfUpMaxOverride bridge app.js writes from settings.memSelfUpMax.
const selfBig = {}; selfBig[H] = { aid: "used", conf: 0.9, evidence: "cited", hits: 2000, turn: "", at: 1 };
const rawCap = 1 + box.MEM_FB_SELF_UP_W * 0.9 * (1 + Math.log(2001));   // uncapped selfUpF
box.setOverride(null);
const capDefault = box._memFbFactor(fbEmpty, H, selfBig);
ok(rawCap > 1.3, "P3c fixture: raw uncapped selfUpF (" + rawCap.toFixed(4) + ") exceeds 1.3 so the cap is genuinely engaged");
ok(Math.abs(capDefault - 1.3) < 1e-6, "P3c default cap: override null => selfUpF capped at 1.3, got " + capDefault.toFixed(4));
box.setOverride(1.5);
const cap15 = box._memFbFactor(fbEmpty, H, selfBig);
ok(cap15 > capDefault && (Math.abs(cap15 - 1.5) < 1e-6 || Math.abs(cap15 - rawCap) < 1e-6),
   "P3c owner-raised cap 1.5 lets a heavily-cited line exceed the old 1.3 (aggressive mode), got " + cap15.toFixed(4));
box.setOverride(1.0);
ok(Math.abs(box._memFbFactor(fbEmpty, H, selfBig) - 1) < 1e-6, "P3c cap 1.0 disables self-boost entirely (selfUpF pinned to 1.0)");
box.setOverride(null);
ok(Math.abs(box._memFbFactor(fbEmpty, H, selfBig) - capDefault) < 1e-6, "P3c override restore: null => back to default 1.3 cap");

// ---------- S2 eviction structurally never consumes self-eval ----------
const nowS = Date.now() / 1000;
const UNTRACKED = "这条记忆从未被任何语义召回命中ZZZqqqwww";
// eviction needs a HUMAN memFeedback down>0; the self-eval ledger is NEVER passed to selectColdLines.
const fbEvict = {}; fbEvict[box._memLineHash(UNTRACKED)] = { up: 0, down: 1, aup: 0, adown: 0 };
const selHuman = box.selectColdLines([UNTRACKED], {}, 12, 0, fbEvict);
ok(selHuman.cold.length === 1, "S2: a HUMAN down>0 untracked line IS cold-eligible");
// EMPTY human feedback (self-eval does NOT live in memFeedback) -> NEVER cold, no matter what self says.
const selEmpty = box.selectColdLines([UNTRACKED], {}, 12, 0, {});
ok(selEmpty.cold.length === 0, "S2: an EMPTY memFeedback => NEVER cold (a self verdict alone can never evict)");
// selectColdLines signature stays 5 (no selfMap param): passing a 6th arg is ignored.
ok(box.selectColdLines.length === 5, "S2: selectColdLines takes exactly (lines,usage,win,cap,fbMap) -- never a self-eval map");

console.log("\nMEM-SELFEVAL:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
