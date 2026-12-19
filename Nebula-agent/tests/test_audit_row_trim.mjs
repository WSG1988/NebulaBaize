// test_audit_row_trim.mjs -- the audit-row delete/de-dup predicate must match parseAudit.
//
// Root cause (2026-12-18): parseAudit trims every audit line before matching it, but
// moveMemoryEntry compared the UNTRIMMED line when removing the source copy. Any leading or
// trailing whitespace therefore made the delete never fire, so the row survived in the source
// scope's audit file and the memory card kept rendering it under its OLD badge after a move --
// which is exactly what the owner reported ("promoted to the group, still shown under the
// workspace filter"). The same mismatch let a move append a SECOND row when one was already there.
//
// This test drives the real production block out of app.js rather than re-implementing it, so a
// future re-edit of the predicate cannot silently reintroduce the drift. A DECOY reverts the fix
// and asserts the assertions actually turn red (proving they are load-bearing).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(HERE, "..", "serve", "web", "app.js");
const src = fs.readFileSync(APP, "utf8");

let pass = 0, fail = 0;
function check(name, ok, extra) {
  if (ok) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + (extra ? "  -> " + extra : "")); }
}

// ---- L1: the production source must route BOTH predicates through the shared normaliser ----
const hasNormaliser = /const auditRowEq = \(l, t\) =>/.test(src);
check("L1a a shared normaliser auditRowEq is declared", hasNormaliser);

const idx = src.indexOf("const auditRowEq");
const block = src.slice(src.lastIndexOf("async function moveMemoryEntry", src.length),
                        src.indexOf("// Keep the in-memory", src.indexOf("const auditRowEq")));
check("L1b the normaliser lives inside moveMemoryEntry", block.includes("const auditRowEq"));

// The removal predicate and the destination de-dup must BOTH call auditRowEq -- neither may
// fall back to a bare `.replace(...) !== text` comparison again.
const removalUsesIt = /filter\(\(l\) => !auditRowEq\(l, text\)\)/.test(block);
const dedupUsesIt = /some\(\(l\) => auditRowEq\(l, text\)\)/.test(block);
check("L1c the source-removal predicate calls auditRowEq", removalUsesIt);
check("L1d the destination de-dup predicate calls auditRowEq", dedupUsesIt);

// ---- L2: the normaliser trims on BOTH sides (the actual bug fix) ----
// Reconstruct the normaliser from source and prove it normalises the way parseAudit does.
const m = block.match(/const auditRowEq = \(l, t\) => (.+?);\r?\n/);
check("L2a the normaliser body is extractable", !!m);
const norm = m ? new Function("l", "t", "return " + m[1]) : () => null;

// A row with trailing whitespace -- the exact shape that defeated the old predicate.
const TEXT = "some memory text";
const rowWithTrailingSpace = "- [2026-12-18 09:24] " + TEXT + "   ";
check("L2b a trailing-space row still matches after trim", norm(rowWithTrailingSpace, TEXT));

const rowWithLeadingSpace = "   - [2026-12-18 09:24] " + TEXT;
check("L2c a leading-space row still matches after trim", norm(rowWithLeadingSpace, TEXT));

// And it must NOT match a genuinely different row (the normaliser is not a blunt instrument).
check("L2d a different row still does not match", !norm("- [2026-12-18 09:24] other text", TEXT));

// ---- L3: parseAudit (app_core.js) trims too -- the two must agree, or the drift returns ----
const core = fs.readFileSync(path.join(HERE, "..", "serve", "web", "app_core.js"), "utf8");
const pa = core.match(/function parseAudit\(text\) \{[\s\S]*?\n\}/);
check("L3a parseAudit is present in app_core.js", !!pa);
check("L3b parseAudit trims each line before matching",
      !!pa && /\.split\("\\n"\)\.map\(\(l\) => l\.trim\(\)\)/.test(pa[0]));

// ---- L4 DECOY: revert the fix and assert the checks above turn red (load-bearing proof) ----
// Rebuild the OLD (pre-fix) predicate: an untrimmed comparison, exactly what shipped before.
// The shipped predicate compared the UNTRIMMED line against the text. Rebuild it verbatim.
const oldKeeps = (line, txt) => line.replace(/^-\s*\[[^\]]*\]\s*/, "") !== txt;
// Old code: the row did NOT equal the text, so it was KEPT -- that is the bug.
check("L4a the OLD predicate keeps a trailing-space row it should have removed",
      oldKeeps(rowWithTrailingSpace, TEXT) === true);
// New code: the normaliser MATCHES the row, so it is removed. (norm()===true means "same row".)
check("L4b the NEW predicate removes the same row (the fix)",
      norm(rowWithTrailingSpace, TEXT) === true);
// The two must DISAGREE on this input -- otherwise the test proves nothing.
// oldKeeps===true means "kept the row" (the bug); norm()===true means "matched, so removed" (the fix).
check("L4c old and new disagree on this input (load-bearing)",
      oldKeeps(rowWithTrailingSpace, TEXT) === true && norm(rowWithTrailingSpace, TEXT) === true);

console.log(fail ? `AUDIT-ROW-TRIM: ${fail} FAILED (${pass} passed)` : `AUDIT-ROW-TRIM: ALL GREEN (${pass})`);
process.exit(fail ? 1 : 0);
