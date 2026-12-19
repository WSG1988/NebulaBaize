/* 记忆体检 FRONTEND gate (jsdom + grab-closure, 方案1 阶段 C 2026-12-19).
   renderMemScanCard + mergeScanCluster are top-level async fns in app.js. We extract their real
   source (brace-depth), rebuild as AsyncFunction with free vars injected over a real jsdom DOM.

   Locks (load-bearing):
   T1 renderMemScanCard renders c1 near-dup clusters with ONE [data-scan-merge] button per cluster
      carrying store + members(JSON), and c2 conflicts marking the winner layer .is-win / losers
      .is-lose with 生效/被覆盖 badges + BOTH layers' text visible.
   T2 mergeScanCluster happy path: keeps the LONGEST line, writes dropped lines to the cold archive,
      and the live rewrite KEEPS winner + non-cluster lines while dropping only the redundant ones.
   T3 (load-bearing order) mergeScanCluster: the no-op early-exit runs BEFORE the cold append, which
      runs BEFORE the live write -> a no-op never pollutes the cold archive, and a removed line is
      archived (not silently lost).
   T4 DECOY stripping data-scan-merge -> merge buttons vanish.
   T5 index.html three-place sync (subtab + card both carry data-mem="scan").
   Run under run_tests (jsdom). exit 0. */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const APPJS = path.join(ROOT, "serve", "web", "app.js");
const IDX = path.join(ROOT, "serve", "web", "index.html");
const require = createRequire(path.resolve(ROOT, "serve/web/index.html"));
let jsdom; try { jsdom = require("jsdom"); } catch (e) { jsdom = require(path.join("C:/Users/sk/.workbuddy/binaries/node/workspace", "node_modules/jsdom")); }
const { JSDOM } = jsdom;

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

const app = fs.readFileSync(APPJS, "utf8");
function grab(name) {
  const di = app.indexOf("async function " + name + "(");
  if (di < 0) return null;
  let i = app.indexOf("{", di), depth = 0, end = -1;
  for (; i < app.length; i++) { const ch = app[i]; if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } } }
  return app.slice(di, end + 1);
}
const RC = grab("renderMemScanCard");
const MC = grab("mergeScanCluster");
ok(!!RC, "renderMemScanCard extracted");
ok(!!MC, "mergeScanCluster extracted");
if (!RC || !MC) { console.log("\nMEM-SCAN-FRONTEND: FAIL (extract)"); process.exit(1); }

// ── static load-bearing ORDER lock on mergeScanCluster: early-exit < cold-append < live-write ──
const early = MC.indexOf("kept.length === liveLines.length");
const coldWrite = MC.search(/await fsWrite\(\s*cold\b/);
const liveWrite = MC.search(/await fsWrite\(\s*live\b/);
ok(early >= 0 && coldWrite >= 0 && liveWrite >= 0 && early < coldWrite && coldWrite < liveWrite,
   "mergeScanCluster order: no-op early-exit BEFORE cold-append BEFORE live-write (a no-op never pollutes cold; never archived-then-lost)");
ok(/scanStoreKey/.test(MC) && /=== "rules"/.test(grab("scanStoreKey") || app),
   "mergeScanCluster routes RULES store to the workspace rules key (scanStoreKey maps RULES->rules)");

// jsdom DOM for render
const dom = new JSDOM(`<!doctype html><body>
  <div class="mem-tabpanel" data-mem="scan">
    <span id="mem-scan-sum"></span>
    <div id="mem-scan-lines"></div>
  </div></body>`);
const doc = dom.window.document;
const $ = (id) => doc.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = (k, o) => (k + (o && o.n != null ? "[" + o.n + "]" : "")).replace(/\{(\w+)\}/g, (_, key) => (o && o[key] != null ? o[key] : ""));
const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;

const SCAN = {
  ok: true, ws: "/ws",
  c1: [{ store: "knowledge", count: 1, clusters: [
    { members: [[1, "baseline tag 命名一律用 git 系统真实日期"], [2, "baseline tag 命名一律用 git 命令运行时真实日期"]], ratio: 0.9 }
  ] }],
  c2: { order: ["全局", "本工作区"], conflicts: [
    { key: "回收站删除策略", winner: "本工作区", loser_layers: ["全局"],
      lines: { "全局": [3, "回收站删除策略：默认送系统回收站"], "本工作区": [5, "回收站删除策略：一律走 /api/recycle"] } }
  ] }
};

// replace the lazy load block with a direct fn_scan assignment
function buildBody(rcSrc) {
  return rcSrc
    .replace(/if \(!memScanData\) \{[\s\S]*?await loadMemScan\(base\);\s*\}/, "memScanData = fn_scan;")
    .replace(/async function renderMemScanCard\b[^{]*/, "async function _ms()");
}
async function execRC(src) {
  $("mem-scan-lines").innerHTML = ""; $("mem-scan-sum").textContent = "";
  const body = buildBody(src) + "\n; await _ms();";
  const f = new AsyncFn("$", "esc", "t", "activeSession", "memScanData", "fn_scan", body);
  await f($, esc, t, () => ({ workspace: ROOT + "/" }), null, SCAN);
}

(async () => {
  await execRC(RC);
  const root = $("mem-scan-lines");

  // T1a: one merge button per c1 cluster, carrying store + members JSON
  const mbtns = root.querySelectorAll("[data-scan-merge]");
  ok(mbtns.length === 1, "T1 one [data-scan-merge] per c1 cluster (got " + mbtns.length + ")");
  ok(mbtns[0] && mbtns[0].dataset.scanStore === "knowledge", "T1 merge button carries store=knowledge");
  let parsed = null; try { parsed = JSON.parse(mbtns[0].dataset.scanMembers); } catch (e) {}
  ok(Array.isArray(parsed) && parsed.length === 2, "T1 merge button carries 2-member JSON");

  // T1b: c2 winner layer marked .is-win (生效), loser .is-lose (被覆盖); BOTH texts visible
  const win = root.querySelectorAll(".mem-scan-layer.is-win");
  const lose = root.querySelectorAll(".mem-scan-layer.is-lose");
  ok(win.length === 1, "T1 c2 one .is-win layer (got " + win.length + ")");
  ok(lose.length === 1, "T1 c2 one .is-lose layer (got " + lose.length + ")");
  const allTxt = root.textContent || "";
  ok(/回收站删除策略：一律走/.test(allTxt) && /回收站删除策略：默认送/.test(allTxt),
     "T1 both conflicting layers' text visible (高亮对照)");
  ok(/mem.scan.win/.test(win[0] ? win[0].textContent : ""), "T1 winner layer carries 生效 badge");
  ok(/mem.scan.loser/.test(lose[0] ? lose[0].textContent : ""), "T1 loser layer carries 被覆盖 badge");

  // sum reflects total (c1 1 + c2 1 = 2)
  ok(/2/.test($("mem-scan-sum").textContent || ""), "T1 sum shows 2 to review (" + $("mem-scan-sum").textContent + ")");

  // T4 DECOY: strip data-scan-merge -> merge buttons vanish (load-bearing)
  await execRC(RC.replace(/data-scan-merge="1"/g, 'data-xmerge="1"'));
  ok($("mem-scan-lines").querySelectorAll("[data-scan-merge]").length === 0,
     "T4 DECOY stripping data-scan-merge removes all merge buttons");
  await execRC(RC); // restore

  // ── T2 mergeScanCluster happy path ──
  const livePath = "/ws/RULES.md";
  const coldPath = "/ws/.Nebula-memory/auto-rules.md.cold.md";
  const storePath = () => livePath;
  const auditPath = () => "/ws/.Nebula-memory/auto-rules.md";
  const liveInitial = "甲无关行\nbaseline tag 命名一律用 git 系统真实日期\nbaseline tag 命名一律用 git 命令运行时真实日期\n乙无关行\n";
  const writes = [];   // {path, content}
  const reads = {};    // path -> text
  reads[livePath] = liveInitial;
  reads[coldPath] = "";
  const fsRead = async (p) => (p in reads ? reads[p] : "");
  const fsWrite = async (p, content) => { reads[p] = content; writes.push({ path: p, content }); };
  const askConfirm = async () => true;
  const toast = () => {};
  const setMemoryVar = () => {};
  const consoleShim = { warn: () => {}, log: () => {} };
  const scanStoreKey = (s) => (s === "RULES" ? "rules" : s);

  const mcBody = MC
    .replace(/async function mergeScanCluster\b[^{]*/, "async function _mc(store, members)")
    + "\n; await _mc(\"knowledge\", fn_members);";
  const fmc = new AsyncFn(
    "activeSession", "currentGroup", "storePath", "auditPath", "t", "askConfirm",
    "fsRead", "fsWrite", "toast", "setMemoryVar", "console", "scanStoreKey",
    "loadMemScan", "renderMemScanCard", "fn_members", mcBody);
  await fmc(
    () => ({ workspace: "/ws" }), "", storePath, auditPath, t, askConfirm,
    fsRead, fsWrite, toast, setMemoryVar, consoleShim, scanStoreKey,
    async () => {}, async () => {},
    [[1, "baseline tag 命名一律用 git 系统真实日期"], [2, "baseline tag 命名一律用 git 命令运行时真实日期"]]);

  const coldWriteRec = writes.find((w) => w.path === coldPath);
  const liveWriteRec = writes.find((w) => w.path === livePath);
  ok(!!coldWriteRec && !!liveWriteRec, "T2 merge wrote both cold archive and live store");
  // winner = LONGEST of the two; drop the other
  const winnerLine = "baseline tag 命名一律用 git 命令运行时真实日期"; // longer
  const droppedLine = "baseline tag 命名一律用 git 系统真实日期";      // shorter
  ok(coldWriteRec.content.includes(droppedLine), "T2 dropped (shorter) line archived to cold");
  ok(!coldWriteRec.content.includes(winnerLine), "T2 winner NOT archived (stays live)");
  ok(liveWriteRec.content.includes(winnerLine), "T2 live rewrite KEEPS the winner (longest)");
  ok(!liveWriteRec.content.includes(droppedLine), "T2 live rewrite DROPS the redundant line");
  ok(liveWriteRec.content.includes("甲无关行") && liveWriteRec.content.includes("乙无关行"),
     "T2 live rewrite preserves non-cluster lines");

  // T3 behavioral order: cold write happens BEFORE live write (archive-then-remove, never lost)
  const ci = writes.findIndex((w) => w.path === coldPath);
  const li = writes.findIndex((w) => w.path === livePath);
  ok(ci >= 0 && li >= 0 && ci < li, "T3 cold append BEFORE live removal (never archived-then-lost)");

  // T3b no-op: live lines don't match the cluster -> early-exit, NO cold write, NO live write
  writes.length = 0;
  reads[livePath] = "完全不相干的唯一行\n另一行\n";  // neither cluster text present
  reads[coldPath] = "";
  await fmc(
    () => ({ workspace: "/ws" }), "", storePath, auditPath, t, askConfirm,
    fsRead, fsWrite, toast, setMemoryVar, consoleShim, scanStoreKey,
    async () => {}, async () => {},
    [[1, "不存在A"], [2, "不存在B不存在C"]]);
  ok(writes.length === 0, "T3b no-op merge does NOT touch cold or live (no pollution) — writes=" + writes.length);

  // T5 index.html three-place sync
  const idx = fs.readFileSync(IDX, "utf8");
  ok(/class="mem-subtab"[^>]*data-mem="scan"/.test(idx), "T5 index.html has the scan subtab button");
  ok(/class="st-card mem-tabpanel" data-mem="scan"/.test(idx), "T5 index.html has the scan card");

  console.log("\nMEM-SCAN-FRONTEND:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})().catch((e) => { console.log("ERR", (e && e.stack) || e); process.exit(1); });
