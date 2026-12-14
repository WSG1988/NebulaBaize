/* Static lock: a fenced code block's <pre> must WRAP long lines (no horizontal scrollbar).
   Root cause fixed 2026-12: the generic `.st-code pre` had no white-space rule, so UA default
   `white-space: pre` kept long lines (e.g. a wide proposal JSON that degraded to a code block) on
   one line, forcing a horizontal drag. It must carry pre-wrap + overflow-wrap: anywhere, matching
   the proven .tool-call__pre/.mem-src-body siblings. Decoy: turning it back to `white-space: pre`
   flips the lock -> proves it is load-bearing. Run: node tests/test_code_block_wrap.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CSS = path.join(__dirname, "..", "serve", "web", "app.css");
const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

// normalize CRLF->LF so the rule regex is line-ending agnostic (app.css is pure CRLF)
const css = fs.readFileSync(CSS, "utf8").replace(/\r\n/g, "\n");

// S1: a `.st-code pre` rule that sets both pre-wrap and an overflow-wrap.
const ruleRe = /\.st-code\s+pre\s*\{[^}]*\}/g;
const rules = (css.match(ruleRe) || []);
const wrapRules = rules.filter(r => /white-space:\s*pre-wrap/.test(r) && /overflow-wrap:\s*(anywhere|break-word)/.test(r));
ok(rules.length >= 1, "a `.st-code pre` rule exists");
ok(wrapRules.length >= 1, ".st-code pre sets pre-wrap + overflow-wrap (long lines wrap, no h-scroll)");

// S2: negative — it must NOT be pinned to the UA's non-wrapping `white-space: pre` (only).
const barePreOnly = rules.some(r => /white-space:\s*pre(?![-\w])/.test(r));
ok(!barePreOnly, ".st-code pre is not pinned to non-wrapping white-space: pre");

// DECOY: rewrite the wrap rule back to `white-space: pre` (UA default behaviour) -> S1 flips.
const decoy = css.replace(/(\.st-code\s+pre\s*\{[^}]*white-space:\s*)pre-wrap/, "$1pre");
const decoyRules = (decoy.match(ruleRe) || []);
const decoyWrap = decoyRules.filter(r => /white-space:\s*pre-wrap/.test(r) && /overflow-wrap:\s*(anywhere|break-word)/.test(r));
ok(decoy !== css, "DECOY applied (pre-wrap -> pre)");
ok(decoyWrap.length === 0, "DECOY flips the wrap lock (proves it is load-bearing)");

console.log("\nCODE-BLOCK-WRAP:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
process.exit(FAIL.length ? 1 : 0);
