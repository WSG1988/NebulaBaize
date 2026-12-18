// Static contract lock: the two 自主维护记忆 timing fields (min / max / default)
// must agree between the app.js MEM_FIELD_SPECS single source of truth and the
// index.html input fallback attributes. If a future edit changes a range/default
// in ONE place only, this gate goes RED -- it is the drift guard the owner asked
// for. It also pins the factory defaults (idle=30, grace=30) so the new debounce
// default cannot silently regress. A decoy (flip the html value) proves the
// comparison is load-bearing.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "serve", "web");
const APP = readFileSync(join(dir, "app.js"), "utf8");
const IDX = readFileSync(join(dir, "index.html"), "utf8").replace(/\r\n/g, "\n");

let fails = 0;
const ok = (c, m) => { if (c) console.log("OK   " + m); else { console.log("FAIL " + m); fails++; } };

// --- parse MEM_FIELD_SPECS out of app.js (collapse CRLF so the object body is contiguous) ---
const specsSrc = APP.replace(/\r\n/g, "\n");
const block = specsSrc.match(/const MEM_FIELD_SPECS = \{([\s\S]*?)\r?\n\};/);
ok(!!block, "app.js defines MEM_FIELD_SPECS block");
if (!block) process.exit(1);

function parseSpec(key) {
  const m = block[1].match(new RegExp(key + ":\\s*\\{([^}]*)\\}"));
  if (!m) return null;
  const body = m[1];
  const g = (k) => { const r = body.match(new RegExp(k + ":\\s*\"?([0-9A-Za-z._-]+)\"?")); return r ? r[1] : null; };
  return { inputId: g("inputId"), warnId: g("warnId"), min: +g("min"), max: +g("max"), def: +g("def") };
}
const specIdle = parseSpec("memCompactIdleSec");
const specGrace = parseSpec("memActivityGraceSec");
ok(specIdle && specGrace, "both field specs parsed from app.js");
if (!specIdle || !specGrace) process.exit(1);

function htmlAttrs(inputId, src) {
  const m = src.match(new RegExp('id="' + inputId + '"[^>]*'));
  if (!m) return null;
  const tag = m[0];
  const a = (k) => { const r = tag.match(new RegExp(k + '="([^"]*)"')); return r ? r[1] : null; };
  return { min: a("min"), max: a("max"), value: a("value") };
}

// --- SPECS vs index.html fallback attrs must match (the drift guard) ---
function parity(spec, label, src) {
  const at = htmlAttrs(spec.inputId, src);
  ok(!!at, label + ": input #" + spec.inputId + " exists in index.html");
  if (!at) return;
  ok(at.min === String(spec.min), label + ": html min(" + at.min + ") === SPECS min(" + spec.min + ")");
  ok(at.max === String(spec.max), label + ": html max(" + at.max + ") === SPECS max(" + spec.max + ")");
  ok(at.value === String(spec.def), label + ": html value(" + at.value + ") === SPECS def(" + spec.def + ")");
}
parity(specIdle, "idle", IDX);
parity(specGrace, "grace", IDX);
const specWindow = parseSpec("memTierWindow");
ok(!!specWindow, "memTierWindow spec parsed from app.js");
if (specWindow) { parity(specWindow, "window", IDX);
  ok(specWindow.def === 22, "memTierWindow factory default == 22 (owner-raised 2026-12; real-data scan 20->22 trims ~1.4k hot-injection tok/round, load-bearing; conservative upper-tail)");
  ok(specWindow.min === 6 && specWindow.max === 24, "memTierWindow range == 6..24"); }

// --- RL run-hot (2026-12-17): self-cite verdict threshold + boost cap are MEM_FIELD_SPECS single-source fields ---
const specCite = parseSpec("memSelfCiteMinLen");
const specCap = parseSpec("memSelfUpMax");
ok(!!specCite && !!specCap, "self-cite + cap specs parsed from app.js");
if (!specCite || !specCap) process.exit(1);
parity(specCite, "selfcite", IDX);
parity(specCap, "selfcap", IDX);
ok(specCite.def === 12, "memSelfCiteMinLen factory default == 12 (lowered from 24 so self-boost fires; floor guards false hits)");
ok(specCite.min === 6 && specCite.max === 30, "memSelfCiteMinLen range == 6..30");
ok(specCap.def === 13, "memSelfUpMax factory default == 13 = cap 1.3 (stored x10; +30% ceiling, anti-domination)");
ok(specCap.min === 10 && specCap.max === 200, "memSelfUpMax range == 10..200 (x100, so 1.0..2.0)");
// DECOY for the new fields: tampering the html value must break parity -> load-bearing proof.
const tCite = IDX.replace(new RegExp('id="' + specCite.inputId + '"[^>]*value="' + specCite.def + '"'),
  (s) => s.replace('value="' + specCite.def + '"', 'value="99"'));
const tcAt = htmlAttrs(specCite.inputId, tCite);
ok(tcAt && tcAt.value !== String(specCite.def), "DECOY: tampered selfcite html value 99 != SPECS def (parity guard load-bearing)");

// --- factory defaults pinned (idle=30 wait, grace=30 debounce) ---
ok(specGrace.def === 30, "grace factory default == 30 (owner-set new default, 2026-11-30)");
ok(specIdle.def === 30, "idle factory default == 30 (owner-set new default, 2026-11-30)");
ok(specGrace.min === 1, "grace min == 1 (>= waitIdle 1s poll step)");

// --- decoy: a mismatched html value must break the grace parity (load-bearing proof) ---
const tampered = IDX.replace(new RegExp('id="' + specGrace.inputId + '"[^>]*value="' + specGrace.def + '"'),
  (s) => s.replace('value="' + specGrace.def + '"', 'value="999"'));
const tamAt = htmlAttrs(specGrace.inputId, tampered);
ok(tamAt && tamAt.value !== String(specGrace.def), "DECOY: tampered html value 999 != SPECS def (parity guard is load-bearing)");

// --- ledgerCapMb (2026-12-17 snapshot-driven rotation cap): single-source field pinned ---
const specCap2 = parseSpec("ledgerCapMb");
ok(!!specCap2, "ledgerCapMb spec parsed from app.js");
if (!specCap2) process.exit(1);
parity(specCap2, "ledgercapmb", IDX);
ok(specCap2.def === 16, "ledgerCapMb factory default == 16 MB (matches backend ledger_cap.CAP_MB_DEF; owner-raised 2026-12-18 to widen fold-ledger retention after the chain-C dedup fix freed 56% of the bytes)");
ok(specCap2.min === 1 && specCap2.max === 1024, "ledgerCapMb range == 1..1024 (matches backend CAP_MB_MIN/MAX)");
// DECOY: tampering the html value must break parity -> load-bearing proof.
const tCap = IDX.replace(new RegExp('id="' + specCap2.inputId + '"[^>]*value="' + specCap2.def + '"'),
  (s) => s.replace('value="' + specCap2.def + '"', 'value="777"'));
const tcAt2 = htmlAttrs(specCap2.inputId, tCap);
ok(tcAt2 && tcAt2.value !== String(specCap2.def), "DECOY: tampered ledgercapmb html value 777 != SPECS def (parity guard load-bearing)");

if (fails) { console.log("\n" + fails + " FAIL"); process.exit(1); }
console.log("\nMEM FIELD PARITY OK");
