/* B-plan cold-archive TRASH gate. coldArchiveToRecycle(store) (app.js) sends a WHOLE store's
   <audit>.cold.md FILE to the Windows Recycle Bin via /api/recycle action:"trash" (COM, never a
   physical delete), gated by askConfirm. Core contracts proved here:
     (1) on confirm it POSTs action:"trash" with the absolute workspace <cold>.cold.md path;
     (2) it NEVER calls fsWrite/fsDelete (recycle, not physical-delete — the load-bearing contrast
         against the Restore leg which DOES fsWrite);
     (3) askConfirm gates it: decline -> no fetch at all;
     (4) an empty/failed trashed result -> error toast, no success toast.
   DECOY: a mutated copy that swaps the /api/recycle trash leg for a fsWrite(cold,"") physical
   wipe flips contract (2). Run: node tests/test_cold_trash_gate.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APPJS = path.join(__dirname, "..", "serve", "web", "app.js");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const src = fs.readFileSync(APPJS, "utf8");
const defIdx = src.indexOf("async function coldArchiveToRecycle(");
ok(defIdx > 0, "coldArchiveToRecycle found");
let bi = src.indexOf("{", defIdx), depth = 0, end = -1;
for (let j = bi; j < src.length; j++) {
  if (src[j] === "{") depth++;
  else if (src[j] === "}") { depth--; if (depth === 0) { end = j; break; } }
}
const FN = src.slice(defIdx, end + 1);
// static contract: the function references /api/recycle trash and does NOT call fsWrite/fsDelete
ok(/api\/recycle/.test(FN), "static: hits /api/recycle");
ok(/action:\s*"trash"/.test(FN), "static: action:\"trash\"");
ok(!/fsWrite|fsDelete|fsUnlink|fsRemove/.test(FN), "static: NO physical-delete primitive (recycle, not fsWrite)");
ok(/askConfirm\(/.test(FN), "static: gated by askConfirm");

// closure-bound factory injecting every free var; returns the (store) function.
function build(fnSrc) {
  return new Function(
    "activeSession", "auditPath", "currentGroup", "askConfirm", "fetch", "headers",
    "toast", "t", "loadMemoryState", "renderMemory", "esc",
    `"use strict"; return (${fnSrc});`
  );
}

async function run(fnSrc, store, confirmResult, respShape) {
  const calls = { fetch: 0, body: null, toasts: [], fsWrites: 0, render: 0 };
  const t = (k) => "T:" + k;
  const fetchStub = async (url, opts) => {
    calls.fetch++; calls.url = url; calls.body = JSON.parse(opts.body);
    return { json: async () => respShape };
  };
  const factory = build(fnSrc);
  const fn = factory(
    () => ({ workspace: "E:\\WS\\proj\\" }),
    (store_, scope, base, grp) => base + "/.Nebula-memory/auto-" + store_ + ".md",
    "",
    async () => confirmResult,
    fetchStub,
    () => ({}),
    (kind, a, b) => { calls.toasts.push([kind, a, b]); },
    t,
    async () => {},
    () => { calls.render++; },
    (s) => s
  );
  await fn(store);
  return calls;
}

(async () => {
  // ---- happy: confirm -> one /api/recycle trash POST with the absolute cold path + render ----
  {
    const c = await run(FN, "knowledge", true, { trashed: ["E:\\WS\\proj\\/.Nebula-memory/auto-knowledge.md.cold.md"] });
    ok(c.fetch === 1, "confirm: exactly one fetch to /api/recycle");
    ok(c.body && c.body.action === "trash", "confirm: body.action === trash");
    ok(Array.isArray(c.body.paths) && /auto-knowledge\.md\.cold\.md$/.test(c.body.paths[0]),
       "confirm: paths[] carries the absolute <cold>.cold.md path");
    ok(c.render === 1, "confirm: re-renders memory after trashing");
    ok(c.toasts.some((x) => x[0] === "ok"), "confirm: success toast shown");
  }

  // ---- DECLINE: askConfirm false -> NO fetch at all (the confirm gate is load-bearing) ----
  {
    const c = await run(FN, "knowledge", false, { trashed: ["x"] });
    ok(c.fetch === 0, "decline: zero fetch calls (askConfirm gate load-bearing)");
    ok(!c.toasts.some((x) => x[0] === "ok"), "decline: no success toast");
  }

  // ---- empty trashed -> error toast, NOT a success toast ----
  {
    const c = await run(FN, "knowledge", true, { trashed: [] });
    ok(c.fetch === 1, "empty: still fired the trash request");
    ok(c.toasts.some((x) => x[0] === "error") && !c.toasts.some((x) => x[0] === "ok"),
       "empty trashed: error toast, no success toast");
  }

  // ---- no activeSession -> no-op (no fetch) ----
  {
    let f = 0;
    const factory = build(FN);
    const fn = factory(() => null, () => "L", "", async () => true,
      async () => { f++; return { json: async () => ({}) }; }, () => ({}), () => {}, (k) => "T",
      async () => {}, () => {}, (s) => s);
    await fn("knowledge");
    ok(f === 0, "no activeSession: no-op (0 fetch)");
  }

  // ---- DECOY: swap the recycle trash leg for a physical fsWrite(cold,"") wipe -> the static
  //      "no fsWrite" contract flips (proves the real impl routes through Recycle Bin, not a wipe) ----
  const decoy = FN.replace(
    /const r = await fetch\("api\/recycle"[\s\S]*?body: JSON\.stringify\(\{ action: "trash", workspace: base, paths: \[cold\] \}\) \}\);/,
    'await fsWrite(cold, ""); const j = { trashed: [cold] }; void fetch;'
  );
  ok(decoy !== FN, "DECOY applied (recycle trash leg replaced by fsWrite wipe)");
  ok(/fsWrite/.test(decoy) && !/action:\s*"trash"/.test(decoy),
     "DECOY: now uses fsWrite and drops the trash POST -> the real impl's recycle routing is load-bearing");

  console.log("\nCOLD-TRASH-GATE:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})();
