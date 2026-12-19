// test_pick_history.mjs -- the native dialog must REMEMBER its last location, per kind.
//
// Two independent contracts, both of which were missing before 2026-12-18:
//
//  1. native_picker._pick_folder_windows must SEED the dialog at `start`. SHBrowseForFolderW has
//     no lpstrInitialDir (unlike GetOpenFileNameW, which does and already worked); its lpszRoot
//     CONSTRAINS the tree rather than opening it, so the only route is answering BFFM_INITIALIZED
//     with BFFM_SETSELECTION. Without that the dialog always opens at "This PC".
//
//  2. http_server must remember the location per kind in data/pick_history.json, reading it back
//     when the caller passes no start, and writing it back ONLY on a real confirmation -- a cancel
//     must not wipe what the user carefully chose last time.
//
// A DECOY reverts each fix and asserts the checks turn red, proving they are load-bearing.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const NP = path.join(ROOT, "runtime", "native_picker.py");
const HS = path.join(ROOT, "runtime", "http_server.py");

const np = fs.readFileSync(NP, "utf8");
const hs = fs.readFileSync(HS, "utf8");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (extra ? "  -> " + extra : "")); }
}

// ---- L1: native_picker seeds the folder dialog via BFFM_SETSELECTION ----
check("L1a a BFFM_SETSELECTION constant exists", /_BFFM_SETSELECTIONW\s*=/.test(np));
check("L1b the BFFM_INITIALIZED handler is wired",
      /msg\s*==\s*_BFFM_INITIALIZED/.test(np));
check("L1c the handler sends BFFM_SETSELECTION",
      /SendMessageW\(\s*hwnd,\s*_BFFM_SETSELECTIONW/.test(np));
check("L1d the seed is only applied when the directory still exists",
      /os\.path\.isdir\(\s*_seed\s*\)/.test(np) || /isdir\(_seed\)/.test(np));
check("L1e the seed is cleared rather than blindly applied when absent",
      /_seed_path\[0\]\s*=\s*None|_seed_path\[0\]\s*=\s*_seed/.test(np));
check("L1f the previous dark-mode callback is still reached (no silent drop)",
      /_BF_PROC\(\s*hwnd,\s*msg,\s*lp\s*\)/.test(np));

// ---- L2: http_server keeps a per-kind memory ----
check("L2a a PICK_HISTORY path constant exists (env-overridable for tests)",
      /PICK_HISTORY\s*=\s*os\.environ\.get\(\s*"STRATA_PICK_HISTORY"/.test(hs));
check("L2b the kinds are an explicit tuple, not an open set",
      /PICK_HISTORY_KINDS\s*=\s*\(\s*"folder",\s*"file"\s*\)/.test(hs));
check("L2c a read helper exists", /def _pick_history_read\(\)/.test(hs));
check("L2d a write helper exists", /def _pick_history_write\(kind,\s*path\)/.test(hs));
check("L2e the write is read-modify-write (remembering one kind spares the other)",
      /doc\s*=\s*_pick_history_read\(\)\s*\n\s*doc\[kind\]\s*=\s*path/.test(hs));
check("L2f the write flushes+fsyncs (a killed gateway must not lose it)",
      /fh\.flush\(\)\s*\n\s*os\.fsync\(fh\.fileno\(\)\)/.test(hs));

// ---- L3: the read-back is gated on a still-existing directory ----
check("L3a _api_pick falls back to the memory when no start was passed",
      /if not start:\s*\n\s*remembered\s*=\s*_pick_history_read\(\)/.test(hs));
check("L3b the fallback still requires isdir (a stale path is worse than none)",
      /remembered and os\.path\.isdir\(remembered\)/.test(hs));

// ---- L4: the write-back is gated on a REAL confirmation ----
check("L4a the write is gated on status == native (not on any outcome)",
      /if st == "native" and p and kind in PICK_HISTORY_KINDS/.test(hs));
// A cancel returning early without writing is the whole point: assert no write sits outside that gate.
// Count CALL sites only -- the "def _pick_history_write(kind, path):" definition line must not
// be mistaken for one, which is what made this check report 2 before being corrected.
const writeCalls = (hs.match(/[^a-zA-Z_]_pick_history_write\(/g) || [])
  .filter((m, i, arr) => true).length;
const defSites = (hs.match(/def\s+_pick_history_write\s*\(/g) || []).length;
check("L4b _pick_history_write is called from exactly one place (the native gate)",
      writeCalls - defSites === 1,
      "calls=" + writeCalls + " defs=" + defSites);

// ---- L7: the reset entry point (item 1 of the 2026-12-18 follow-up) ----
// The dialog memory is per-project state; switching projects must not keep opening the old folder.
check("L7a a reset helper exists and takes an optional kind",
      /def _pick_history_reset\(kind=None\):/.test(hs));
check("L7b reset with no kind clears BOTH kinds (the project-switch case)",
      /if kind is None:\s*\n\s*doc = \{\}/.test(hs));
check("L7c reset with a kind clears only that kind",
      /doc\.pop\(kind, None\)/.test(hs));
check("L7d reset reports what it dropped (so the UI can confirm concretely)",
      /dropped = dict\(doc\)/.test(hs) && /return dropped/.test(hs));
check("L7e reset removes the file when nothing remains (no empty stub left behind)",
      /elif os\.path\.exists\(PICK_HISTORY\):\s*\n\s*os\.remove\(PICK_HISTORY\)/.test(hs));
// The two dispatch sites (GET + POST) each call it; the def line carries no parens, so the call
// pattern must appear exactly twice.
check("L7f the reset route is registered at BOTH dispatch sites (GET + POST)",
      (hs.match(/self\._api_pick_reset\(\)/g) || []).length === 2,
      "expected exactly 2 route calls");
check("L7g the reset handler exists", /def _api_pick_reset\(self\):/.test(hs));
check("L7h an unknown kind is rejected rather than silently clearing everything",
      /kind not in PICK_HISTORY_KINDS/.test(hs));

// Front-end wiring: the button must exist, carry i18n, and confirm before discarding.
const idx = fs.readFileSync(path.join(HERE, "..", "serve", "web", "index.html"), "utf8");
check("L7i the reset button is present in the workspace modal",
      /id="ws-pickreset"/.test(idx));
check("L7j the button carries an i18n tooltip key (not hardcoded text only)",
      /ws-pickreset[\s\S]{0,300}?ws\.pickreset\.tip/.test(idx));
const appjs = fs.readFileSync(path.join(HERE, "..", "serve", "web", "app.js"), "utf8");
check("L7k the button is wired to the reset endpoint",
      /\$\("ws-pickreset"\)[\s\S]{0,600}?api\/pick\/reset/.test(appjs));
check("L7l the wiring confirms via askConfirm before discarding state",
      /\$\("ws-pickreset"\)[\s\S]{0,600}?askConfirm/.test(appjs));
check("L7m the toast call uses the real (kind, title, text) argument order",
      /\$\("ws-pickreset"\)[\s\S]{0,700}?toast\("ok"/.test(appjs) &&
      /\$\("ws-pickreset"\)[\s\S]{0,700}?toast\("err"/.test(appjs));
const i18n = fs.readFileSync(path.join(HERE, "..", "serve", "web", "i18n.js"), "utf8");
check("L7n the i18n keys exist in BOTH language blocks",
      (i18n.match(/"ws\.pickreset"/g) || []).length >= 2 &&
      (i18n.match(/"ws\.pickreset\.tip"/g) || []).length >= 2);

// ---- L8 DECOY: drop the reset and prove L7 turns red ----
// CRLF-safe decoy anchor: http_server.py is CRLF (reset's body ends `return dropped\r\n\r\n\r\n`
// before the next def), so the gap must tolerate \r\n -- a bare \n\n\n never matches a \r\n\r\n\r\n
// sequence and the replace silently no-ops, leaving the reset def in place (the L8a false-red).
const decoyD = hs.replace(/def _pick_history_reset\(kind=None\):[\s\S]*?\r?\n\r?\n\r?\ndef _pick_history_write/,
                          "def _pick_history_write");
check("L8a DECOY: without the helper, L7a/L7d go red",
      !/def _pick_history_reset\(kind=None\):/.test(decoyD));
const decoyE = hs.replace(/doc\.pop\(kind, None\)/, "pass");
check("L8b DECOY: a kind-less reset would clear everything instead of one kind",
      !/doc\.pop\(kind, None\)/.test(decoyE) && /if kind is None:/.test(decoyE));

// ---- L5 DECOY: revert each fix and prove the checks turn red ----
// (a) drop the SETSELECTION message -> L1c must fail
const decoyA = np.replace(/SendMessageW\(\s*hwnd,\s*_BFFM_SETSELECTIONW[^\n]*\n/, "");
check("L5a DECOY: without the SETSELECTION send, L1c goes red",
      !/SendMessageW\(\s*hwnd,\s*_BFFM_SETSELECTIONW/.test(decoyA));
// (b) drop the per-kind gate -> L4a must fail
const decoyB = hs.replace(/if st == "native" and p and kind in PICK_HISTORY_KINDS/,
                          'if p and kind in PICK_HISTORY_KINDS');
check("L5b DECOY: without the native gate, a cancel would also write (L4a goes red)",
      /if p and kind in PICK_HISTORY_KINDS/.test(decoyB) &&
      !/if st == "native" and p and kind in PICK_HISTORY_KINDS/.test(decoyB));
// (c) overwrite instead of read-modify-write -> L2e must fail
const decoyC = hs.replace(/doc\s*=\s*_pick_history_read\(\)\s*\n\s*doc\[kind\]\s*=\s*path/,
                          "doc = {}\n    doc[kind] = path");
check("L5c DECOY: an overwrite loses the other kind (L2e goes red)",
      !/doc\s*=\s*_pick_history_read\(\)\s*\n\s*doc\[kind\]\s*=\s*path/.test(decoyC));

// ---- L6: behavioural -- run the real helpers in a child process with an isolated path ----
const tmp = path.join(os.tmpdir(), "strata-pick-history-" + process.pid + ".json");
const probe = `
import importlib.util, io, json, os, sys
root = ${JSON.stringify(ROOT)}
os.environ["STRATA_PICK_HISTORY"] = ${JSON.stringify(tmp)}
sys.path.insert(0, os.path.join(root, "runtime"))
spec = importlib.util.spec_from_file_location("hs", os.path.join(root, "runtime", "http_server.py"))
hs = importlib.util.module_from_spec(spec)
try:
    spec.loader.exec_module(hs)
except SystemExit:
    pass
assert hs._pick_history_read() == {}, "empty state must read as {}"
hs._pick_history_write("folder", "E:\\\\alpha")
hs._pick_history_write("file", "C:\\\\beta")
doc = hs._pick_history_read()
assert doc.get("folder") == "E:\\\\alpha", "folder lost: %r" % (doc,)
assert doc.get("file") == "C:\\\\beta", "file lost: %r" % (doc,)
hs._pick_history_write("folder", "D:\\\\gamma")
doc = hs._pick_history_read()
assert doc["folder"] == "D:\\\\gamma" and doc["file"] == "C:\\\\beta", "clobbered: %r" % (doc,)
io.open(${JSON.stringify(tmp)}, "w", encoding="utf-8").write("{not json")
assert hs._pick_history_read() == {}, "corrupt must degrade to {}"
io.open(${JSON.stringify(tmp)}, "w", encoding="utf-8").write("[1,2,3]")
assert hs._pick_history_read() == {}, "non-dict must degrade to {}"
io.open(${JSON.stringify(tmp)}, "w", encoding="utf-8").write(json.dumps({"folder":"E:\\\\x","bogus":"y","file":5}))
assert hs._pick_history_read() == {"folder": "E:\\\\x"}, "unknown kinds must be filtered"
os.remove(${JSON.stringify(tmp)})
print("PROBE-OK")
`;
const probeFile = path.join(os.tmpdir(), "strata-pick-probe-" + process.pid + ".py");
fs.writeFileSync(probeFile, probe, "utf8");
let probeOut = "";
try {
  probeOut = execFileSync(process.execPath === "" ? "python" : "python", [probeFile],
                          { encoding: "utf8", timeout: 60000 });
} catch (e) {
  probeOut = (e.stdout || "") + (e.stderr || "");
}
check("L6 the real helpers behave (per-kind memory survives, corrupt degrades, junk filtered)",
      /PROBE-OK/.test(probeOut), probeOut.slice(-300));
try { fs.unlinkSync(probeFile); } catch {}

console.log(fail ? `PICK-HISTORY: ${fail} FAILED (${pass} passed)` : `PICK-HISTORY: ALL GREEN (${pass})`);
process.exit(fail ? 1 : 0);
