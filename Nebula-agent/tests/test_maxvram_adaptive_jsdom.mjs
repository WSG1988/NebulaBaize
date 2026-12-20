// test_maxvram_adaptive_jsdom.mjs — [MAXVRAM-ADAPTIVE 2026-12-12]
// Locks the --max-vram adaptive-budget feature end-to-end on the FRONTEND:
//   (A) behaviour of the two PURE helpers extracted from the REAL app.js body (grab-closure,
//       anti-drift; shipped source not a re-typed copy):
//         applyVramToArgs(args, vram) — strips any prior --max-vram <value> pair and appends
//                                       exactly one --max-vram <v>; 0 = adaptive, >0 = fixed GiB,
//                                       non-numeric/negative -> 0.
//         vramFromArgs(args)          — reads the current budget back for the control; absent -> "0".
//   (B) static wiring locks: index.html has the img-cfg-maxvram control; i18n has BOTH zh+en of
//       the new keys; app.js load hydrates the control via vramFromArgs(local.args) and save
//       rewrites args via applyVramToArgs(existingArgs, ...).
//   (C) DECOY: stripping the applyVramToArgs(...) call from the save line must flip that lock red,
//       proving the save-side lock is load-bearing (not decoration).
// Node-only ESM, no DOM needed (pure fns). Exit 0 = green.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(__dirname, "..", "serve", "web");
const APP = fs.readFileSync(path.join(WEB, "app.js"), "utf8");
const IX  = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const I18 = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
const CALC = fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8");

let FAIL = 0, PASS = 0;
function check(name, cond, extra) {
  if (cond) { PASS++; }
  else { FAIL++; console.log("FAIL  " + name + (extra != null ? "  got=" + JSON.stringify(extra) : "")); }
}

// ── (A) extract the two REAL helper bodies and eval them (grab-closure, anti-drift) ──
// A-tier 2026-12-20: these two PURE helpers moved byte-identical from app.js into app_calc.js, so the
// anti-drift grab-closure source is now app_calc.js. Call-site wiring (W5/W6 below) still pins app.js.
const fa = /function applyVramToArgs\(args, vram\) \{[\s\S]*?\r?\n\}/.exec(CALC);
check("A0 applyVramToArgs extractable from app_calc.js (anti-drift anchor)", !!fa);
const fv = /function vramFromArgs\(args\) \{[\s\S]*?\r?\n\}/.exec(CALC);
check("A0 vramFromArgs extractable from app_calc.js (anti-drift anchor)", !!fv);
if (!fa || !fv) { console.log("HALTED: helper bodies not found"); process.exit(1); }
// eslint-disable-next-line no-new-func
const F = new Function(fa[0] + "\n" + fv[0] + "\nreturn {applyVramToArgs, vramFromArgs};")();

// (A1) inject on a clean args list
let r = F.applyVramToArgs(["--vae-tiling", "--offload-to-cpu", "--mmap"], "0");
check("A1 vram=0 -> exactly one '--max-vram' token", r.filter(x => x === "--max-vram").length === 1, r);
check("A1 vram=0 -> value is '0' (adaptive)", r[r.indexOf("--max-vram") + 1] === "0", r);
check("A1 vram=0 -> other flags preserved", r.includes("--vae-tiling") && r.includes("--offload-to-cpu") && r.includes("--mmap"), r);

// (A2) REPLACE a pre-existing fixed budget (the shipped default 10/3 must NOT linger)
r = F.applyVramToArgs(["--max-vram", "10", "--vae-tiling", "--offload-to-cpu"], "3");
check("A2 stale --max-vram 10 fully removed", !r.includes("10"), r);
check("A2 new budget 3 written once", r.filter(x => x === "--max-vram").length === 1 && r[r.indexOf("--max-vram") + 1] === "3", r);
check("A2 untouched flags preserved", r.includes("--vae-tiling") && r.includes("--offload-to-cpu"), r);

// (A3) switching a fixed cap back to 0 (adaptive) collapses the old value too
r = F.applyVramToArgs(["--max-vram", "3", "--mmap"], "0");
check("A3 3->0 removes the '3' and writes '0'", !r.includes("3") && r[r.indexOf("--max-vram") + 1] === "0", r);

// (A4) junk / negative / missing -> 0 (adaptive), never NaN
for (const bad of ["abc", "", "-5", undefined, null]) {
  const rr = F.applyVramToArgs(["--x"], bad);
  check("A4 junk vram " + JSON.stringify(bad) + " -> 0", rr[rr.indexOf("--max-vram") + 1] === "0", rr);
}
// (A5) non-array args tolerated
r = F.applyVramToArgs(undefined, "8");
check("A5 undefined args -> just the budget pair", r.length === 2 && r[0] === "--max-vram" && r[1] === "8", r);

// (B-vram) vramFromArgs round-trip
check("B1 vramFromArgs reads back a set budget", F.vramFromArgs(["--x", "--max-vram", "5", "--y"]) === "5");
check("B2 vramFromArgs absent -> '0'", F.vramFromArgs(["--x", "--y"]) === "0");
check("B3 vramFromArgs empty/non-array -> '0'", F.vramFromArgs([]) === "0" && F.vramFromArgs(undefined) === "0");
// round-trip: apply then read yields the same value back
check("B4 apply->read round-trip (3)", F.vramFromArgs(F.applyVramToArgs(["--max-vram", "10"], "3")) === "3");
check("B5 apply->read round-trip (0)", F.vramFromArgs(F.applyVramToArgs(["--max-vram", "10"], "0")) === "0");

// ── (B) static wiring locks ──
check("W1 index.html has the img-cfg-maxvram control", IX.includes('id="img-cfg-maxvram"'));
check("W2 control defaults to adaptive value=0", /id="img-cfg-maxvram"[^>]*value="0"/.test(IX));
check("W3 i18n zh + en both define img.cfg.maxvram", (I18.match(/"img\.cfg\.maxvram":/g) || []).length === 2);
check("W4 i18n zh + en both define img.cfg.maxvram.hint", (I18.match(/"img\.cfg\.maxvram\.hint":/g) || []).length === 2);
check("W5 load hydrates control from args via vramFromArgs", /el\("img-cfg-maxvram"\)\.value = vramFromArgs\(local\.args\)/.test(APP));
// SAVE-side wiring (the decoy's victim)
const SAVE_RE = /existingArgs = applyVramToArgs\(existingArgs, el\("img-cfg-maxvram"\)/;
check("W6 save rewrites args from control via applyVramToArgs", SAVE_RE.test(APP));

// ── (C) DECOY: strip the save-side applyVramToArgs call -> W6 must flip red (load-bearing) ──
const stripped = APP.replace(SAVE_RE, "existingArgs = existingArgs");
check("C1 DECOY: removing the save call flips W6 (lock is load-bearing)", !SAVE_RE.test(stripped));

console.log("\nMAXVRAM-ADAPTIVE TESTS: PASS=" + PASS + " FAIL=" + FAIL + "  -> " + (FAIL ? "RED" : "GREEN"));
process.exit(FAIL ? 1 : 0);
