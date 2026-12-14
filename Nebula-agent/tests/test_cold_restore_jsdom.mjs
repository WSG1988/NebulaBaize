/* Cold-restore core-contract gate. restoreColdEntry (app.js) pulls one archived line back
   into the live store and best-effort removes it from <audit>.cold.md. The CORE CONTRACT is
   "the restored line is never absent from BOTH places": the live-store write happens FIRST
   (and dedupes), while the cold-file cleanup is wrapped in try/catch so a cold-write failure
   can NEVER strand the line out of both stores. We extract the function verbatim and drive it
   with every free variable injected (a closure-bound factory). DECOY: a hand-written equivalent
   that moves the live-write INSIDE the try AFTER the cold fsWrite (a plausible refactor); on a
   cold-write throw it strands the line -> proves the real order is load-bearing.
   Run: node tests/test_cold_restore_jsdom.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APPJS = path.join(__dirname, "..", "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const src = fs.readFileSync(APPJS, "utf8");
const defIdx = src.indexOf("async function restoreColdEntry(");
ok(defIdx > 0, "restoreColdEntry found");
let bi = src.indexOf("{", defIdx), depth = 0, end = -1;
for (let j = bi; j < src.length; j++) {
  if (src[j] === "{") depth++;
  else if (src[j] === "}") { depth--; if (depth === 0) { end = j; break; } }
}
const FN = src.slice(defIdx, end + 1);
ok(/if \(!liveLines\.includes\(text\)\) await fsWrite\(live,/.test(FN),
   "static: live-write present");
ok(/}\s*catch\s*\([\s\S]*?console\.warn/.test(FN), "static: cold-cleanup failure caught + logged (best-effort)");
// static order: the live fsWrite appears BEFORE the catch that guards the cold fsWrite
ok(FN.indexOf("await fsWrite(live") < FN.indexOf("catch ("),
   "static: live fsWrite precedes the cold-cleanup catch (line written FIRST)");

// A closure-bound factory: inject every free var, return the (store,text) function itself.
function build(fnSrc) {
  return new Function(
    "activeSession", "storePath", "auditPath", "currentGroup",
    "fsRead", "fsWrite", "setMemoryVar", "console",
    `"use strict"; return (${fnSrc});`
  );
}

function makeCtx(initial, failColdWrite) {
  const files = Object.assign({}, initial);
  const writes = [];
  const fsRead = async (p) => files[p];
  const fsWrite = async (p, v) => {
    writes.push(p);
    if (failColdWrite && p.endsWith(".cold.md")) throw new Error("cold write boom");
    files[p] = v;
  };
  return {
    files, writes, fsRead, fsWrite,
    setMemoryVar: () => {},
    activeSession: () => ({ workspace: "WS/" }),
    storePath: (store) => "LIVE_" + store,
    auditPath: (store) => "AUD_" + store,
    currentGroup: "GRP",
  };
}

// invoke the production-style function under given fs behaviour
async function run(fnSrc, store, text, initial, failColdWrite) {
  const factory = build(fnSrc);
  const ctx = makeCtx(initial, failColdWrite);
  const fn = factory(ctx.activeSession, ctx.storePath, ctx.auditPath, ctx.currentGroup,
    ctx.fsRead, ctx.fsWrite, ctx.setMemoryVar, console);
  await fn(store, text);
  return ctx;
}

// Hand-written decoy: same body but the live-write sits INSIDE the try AFTER the cold fsWrite.
const DECOY = `async function restoreColdEntry(store, text) {
  const s = activeSession(); if (!s || !s.workspace) return;
  const base = s.workspace.replace(/\\/$/, "");
  const live = storePath(store, "workspace", base, currentGroup);
  const cold = auditPath(store, "workspace", base, currentGroup) + ".cold.md";
  const liveTxt = (await fsRead(live)) || "";
  const liveLines = liveTxt.split("\\n").map((l) => l.trim()).filter(Boolean);
  try {
    const coldTxt = (await fsRead(cold)) || "";
    const kept = coldTxt.split("\\n").filter((l) => l.replace(/^\\s*-\\s*\\[[^\\]]*\\]\\s*/, "").trim() !== text);
    await fsWrite(cold, kept.length ? kept.join("\\n") + "\\n" : "");
    if (!liveLines.includes(text)) await fsWrite(live, liveLines.concat(text).join("\\n") + "\\n");
  } catch (e) { console.warn("restoreColdEntry cold-file cleanup failed", e); }
  setMemoryVar(store, "workspace", (await fsRead(live)).trim());
}`;

(async () => {
  const TEXT = "这条记忆被还原回工作库QQzz";
  const coldLine = "- [2026-12-15] " + TEXT;

  // happy: live gains the line, cold loses ONLY that line, other cold lines kept
  {
    const ctx = await run(FN, "knowledge", TEXT,
      { "LIVE_knowledge": "保留行A\n保留行B\n", "AUD_knowledge.cold.md": coldLine + "\n- [x] 别的归档行\n" }, false);
    ok((ctx.files["LIVE_knowledge"] || "").includes(TEXT), "happy: restored line back in LIVE");
    ok(!(ctx.files["AUD_knowledge.cold.md"] || "").includes(TEXT), "happy: line removed from COLD");
    ok((ctx.files["AUD_knowledge.cold.md"] || "").includes("别的归档行"), "happy: unrelated cold lines preserved");
    ok((ctx.files["LIVE_knowledge"] || "").includes("保留行A"), "happy: existing live lines preserved");
  }

  // dedupe: live already has the text -> not duplicated; cold still cleaned
  {
    const ctx = await run(FN, "knowledge", TEXT,
      { "LIVE_knowledge": TEXT + "\n保留行\n", "AUD_knowledge.cold.md": coldLine + "\n" }, false);
    const hits = (ctx.files["LIVE_knowledge"].match(new RegExp(TEXT, "g")) || []).length;
    ok(hits === 1, "dedupe: live has the text exactly once");
    ok(!(ctx.files["AUD_knowledge.cold.md"] || "").includes(TEXT), "dedupe: cold line still removed");
  }

  // CONTRACT: cold-write FAILS -> line MUST still be in LIVE (never absent from both)
  {
    const ctx = await run(FN, "knowledge", TEXT,
      { "LIVE_knowledge": "保留行A\n", "AUD_knowledge.cold.md": coldLine + "\n" }, true);
    ok((ctx.files["LIVE_knowledge"] || "").includes(TEXT),
       "CONTRACT: cold-write throw still leaves the line in LIVE (never absent from both)");
  }

  // DECOY differential: with live-write AFTER the cold fsWrite inside the try, a cold-write
  // throw STRANDS the line (live never gets it) -> the real order is load-bearing.
  {
    const ctx = await run(DECOY, "knowledge", TEXT,
      { "LIVE_knowledge": "保留行A\n", "AUD_knowledge.cold.md": coldLine + "\n" }, true);
    ok(!(ctx.files["LIVE_knowledge"] || "").includes(TEXT),
       "DECOY: live-write-after-cold strands the line on a cold-write throw (real order matters)");
  }

  // no activeSession -> no-op, 0 writes
  {
    const factory = build(FN);
    const writes = [];
    const fn = factory(() => null, () => "L", () => "A", "GRP", async () => "",
      async () => { writes.push(1); }, () => {}, console);
    await fn("knowledge", TEXT);
    ok(writes.length === 0, "no activeSession: restore is a no-op (0 writes)");
  }

  console.log("\nCOLD-RESTORE-GATE:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})();
