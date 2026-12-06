// tests/test_tri_party_scripts.mjs
// TRI-PARTY SCRIPT CONTRACT (2026-12-07).
//
// Locks that the three parties that stage web/*.js agree on WHICH scripts exist,
// so moving a symbol between app_*.js files can never again leave a consumer
// booting an incomplete chain (the 2026-12-06 triple-red lesson: app_core/app_calc
// legs missing from eval-chains AND from the real-page copy-list).
//
// Party A : serve/web/index.html  <script src="web/X.js">   (canonical truth)
// Party B : tests/*.{mjs,js}      concat boot chains -- lines with >=2 readFileSync
//           legs. Frozen baseline: tests/_tri_party_baseline.json (per-test list of
//           sorted leg-sets). Gate rules:
//             B1  no chain may LOSE a leg present in the frozen baseline
//                 (the 2026-12-06 regression direction: legs dropped when a script
//                 moved between files);
//             B2  a chain may GAIN legs freely (adding app_core.js etc. is fine);
//             B3  a test file with chains that is absent from the baseline must be
//                 registered (deliberate baseline update in the same commit).
//           Opt-out marker: "TRI-PARTY:FREEFORM" in the file exempts it.
// Party C : the real-page e2e copy-list (test_autoverify_fix_realpage.py) must
//           contain every app script Party A names.
//
// Assertions (static read only, no jsdom, ASCII-only output):
//   T1  Party A canonical list == frozen expected list.
//   T2  B1 no lost legs vs frozen baseline.
//   T3  B3 every chained test file is registered in the baseline.
//   T4  Party C copy-list completeness.
//   T5  DECOY: stripping app_core.js from the copy-list flips T4 to fail.
//
// Run: node tests/test_tri_party_scripts.mjs

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");
const TESTS = path.join(ROOT, "tests");

let fails = 0;
const ok = (cond, label) => { console.log((cond ? "PASS " : "FAIL ") + label); if (!cond) fails++; };

const APP_FILES = ["app_utils.js", "app_calc.js", "app_data.js", "app_core.js", "app.js"];
const NAMES = ["i18n.js", ...APP_FILES, "admin.js"];

// ---- Party A: canonical truth ----
const idx = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const canon = [...idx.matchAll(/<script\s+src="web\/([\w.-]+)"/g)].map((m) => m[1]);
const EXPECTED = ["i18n.js", ...APP_FILES, "admin.js"];
ok(JSON.stringify(canon) === JSON.stringify(EXPECTED),
   "T1 index.html script list == " + EXPECTED.join(",") + " (got " + canon.join(",") + ")");

// ---- Party B: baseline no-loss + registration ----
const baseline = JSON.parse(fs.readFileSync(path.join(TESTS, "_tri_party_baseline.json"), "utf8"));
const NAME_ALT = NAMES.map((n) => n.replace(/\./g, "\\.")).join("|");
const readRe = new RegExp("readFileSync\\s*\\([^)]*?[\"'](" + NAME_ALT + ")[\"']", "g");

const testFiles = fs.readdirSync(TESTS).filter((f) => (f.endsWith(".mjs") || f.endsWith(".js")) && f !== "test_tri_party_scripts.mjs");
const lost = []; const unregistered = [];
let chainsSeen = 0;
for (const f of testFiles) {
  const raw = fs.readFileSync(path.join(TESTS, f), "utf8");
  if (raw.includes("TRI-PARTY:FREEFORM")) continue;
  const live = [];
  for (const line of raw.split(/\r?\n/)) {
    const code = line.replace(/\/\/.*$/, "");
    if (!code.includes("readFileSync")) continue;
    const legs = [...new Set([...code.matchAll(readRe)].map((m) => m[1]))].sort();
    if (legs.length >= 2) live.push(legs);
  }
  if (!live.length) continue;
  chainsSeen++;
  const base = baseline[f];
  if (!base) { unregistered.push(f); continue; }
  // B1: every baseline chain's legs must still be present in SOME live chain
  for (const bchain of base) {
    const covered = live.some((lchain) => bchain.every((n) => lchain.includes(n)));
    if (!covered) lost.push(f + " lost:" + bchain.join("/"));
  }
}
ok(lost.length === 0,
   "T2 no concat chain lost a baseline leg" + (lost.length ? " -- " + lost.join(" ; ") : "") +
   " [" + chainsSeen + " chained files]");
ok(unregistered.length === 0,
   "T3 every chained test file is registered in the baseline" +
   (unregistered.length ? " -- unregistered: " + unregistered.join(",") : ""));

// ---- Party C: real-page copy-list completeness ----
const rp = fs.readFileSync(path.join(TESTS, "test_autoverify_fix_realpage.py"), "utf8");
const rpLine = rp.split("\n").find((l) => /for\s+\w+\s+in\s*\[/.test(l) && /app\.js/.test(l));
ok(!!rpLine, "T4a realpage e2e has an app.js copy-list line");
const hasAll = (line) => APP_FILES.every((f) => line.includes('"' + f + '"'));
if (rpLine) ok(hasAll(rpLine), "T4b realpage copy-list contains every app script");

// ---- T5: DECOY ----
if (rpLine) {
  const decoy = rpLine.replace(/"app_core\.js",\s*/, "").replace(/,\s*"app_core\.js"/, "");
  ok(!hasAll(decoy), "T5 decoy: dropping app_core.js from the line makes T4b fail (load-bearing)");
}

console.log(fails === 0 ? "TRI-PARTY-SCRIPTS: ALL GREEN" : "TRI-PARTY-SCRIPTS: " + fails + " FAIL");
process.exit(fails === 0 ? 0 : 1);
