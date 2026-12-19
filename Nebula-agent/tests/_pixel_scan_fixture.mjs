/* Pixel fixture for the 记忆体检 card (方案1 阶段 C, 2026-12-19).
   Mirrors tests/_pixel_backstop_fixture.mjs EXACTLY: jsdom runs the REAL renderMemScanCard
   (grab-closure, free vars injected), serialises the rendered DOM into a standalone HTML with the
   REAL tokens.css + app.css inlined into <head>, then bakes an immediate-execution
   computed-style probe into document.title. NO app.js boot, so the untrustworthy boot path is
   avoided and the 生效/被覆盖 colours are MEASURED in a real browser, not assumed.

   Scenes written: snap_FULL.html (c1 cluster + c2 conflict -> is-win/is-lose layers + 生效/被覆盖
   badges + a merge button) and snap_EMPTY.html (no c1/c2 -> empty-state text, no layers/badges).

   usage: node _pixel_scan_fixture.mjs <outdir>     -> prints SNAPSHOTS_WRITTEN (jsdom ...) */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(path.resolve(ROOT, "serve/web/index.html"));
let jsdom; try { jsdom = require("jsdom"); } catch (e) { jsdom = require(path.join("C:/Users/sk/.workbuddy/binaries/node/workspace", "node_modules/jsdom")); }
const { JSDOM } = jsdom;

const APPJS = path.join(ROOT, "serve", "web", "app.js");
const TOKENS = path.join(ROOT, "serve", "web", "tokens.css");
const APPCSS = path.join(ROOT, "serve", "web", "app.css");
const app = fs.readFileSync(APPJS, "utf8");
const css = fs.readFileSync(TOKENS, "utf8") + "\n" + fs.readFileSync(APPCSS, "utf8");

function grab(name) {
  const di = app.indexOf("async function " + name + "(");
  if (di < 0) return null;
  let i = app.indexOf("{", di), depth = 0, end = -1;
  for (; i < app.length; i++) { const ch = app[i]; if (ch === "{") depth++; else if (ch === "}") { depth--; if (depth === 0) { end = i; break; } } }
  return app.slice(di, end + 1);
}
const RC = grab("renderMemScanCard");
if (!RC) { console.log("FAIL: renderMemScanCard not found"); process.exit(1); }

// authoritative zh labels inline (values lifted verbatim from i18n.js:1382-1395) so the
// rendered pixels show the REAL Chinese strings. We do NOT slice i18n.js's dict var (its
// declaration shape is brittle); a key the stub lacks falls back to the key, which only ever
// changes label text, never the colour contract this gate locks.
const ZH = {
  "mem.scan.title": "记忆体检",
  "mem.scan.c1.title": "库内近重复（可合并）",
  "mem.scan.c2.title": "跨层同主题冲突（按优先级取最具体层生效）",
  "mem.scan.store.knowledge": "知识",
  "mem.scan.ratio": "相似度 {v}",
  "mem.scan.merge": "一键合并",
  "mem.scan.win": "生效",
  "mem.scan.loser": "被覆盖",
  "mem.scan.sum": "{n} 项待处理",
};
const t = (k, o) => { let s = ZH[k] || k; return s.replace(/\{(\w+)\}/g, (_, kk) => (o && o[kk] != null ? o[kk] : "")); };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const SCAN_FULL = {
  ok: true, ws: "/ws",
  c1: [{ store: "knowledge", count: 1, clusters: [
    { members: [[1, "baseline tag 命名一律用 git 系统真实日期"], [2, "baseline tag 命名一律用 git 命令运行时的系统真实日期"]], ratio: 0.9 }
  ] }],
  c2: { order: ["全局", "本工作区"], conflicts: [
    { key: "回收站删除策略", winner: "本工作区", loser_layers: ["全局"],
      lines: { "全局": [3, "回收站删除策略：默认送系统回收站"], "本工作区": [5, "回收站删除策略：一律走 /api/recycle"] } }
  ] }
};
const SCAN_EMPTY = { ok: true, ws: "/ws", c1: [], c2: { order: ["全局", "本工作区"], conflicts: [] } };

function buildBody(src) {
  return src
    .replace(/if \(!memScanData\) \{[\s\S]*?await loadMemScan\(base\);\s*\}/, "memScanData = fn_scan;")
    .replace(/async function renderMemScanCard\b[^{]*/, "async function _ms()");
}
async function renderDom(scan) {
  const dom = new JSDOM(`<!doctype html><body>
    <div class="mem-tabpanel" data-mem="scan">
      <div class="req-head"><span class="card-title">${esc(t("mem.scan.title"))}</span>
        <span class="muted small" id="mem-scan-sum"></span></div>
      <div class="kb-panel__list" id="mem-scan-lines"></div>
    </div></body>`);
  const doc = dom.window.document;
  const $ = (id) => doc.getElementById(id);
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  const body = buildBody(RC) + "\n; await _ms();";
  const f = new AsyncFn("$", "esc", "t", "activeSession", "memScanData", "fn_scan", body);
  await f($, esc, t, () => ({ workspace: "/ws" }), null, scan);
  return doc.getElementById("mem-scan-lines").innerHTML;
}

// computed-style probe: reads the REAL painted background/border of the win/lose layer + badge
// (real getComputedStyle, which jsdom does NOT compute) and bakes a JSON into document.title.
const PROBE_JS = `
<script>
(function(){
  function cs(sel, prop){ var e=document.querySelector(sel); if(!e) return null; return getComputedStyle(e)[prop]; }
  var probe = {
    win_exists:  !!document.querySelector(".mem-scan-layer.is-win"),
    lose_exists: !!document.querySelector(".mem-scan-layer.is-lose"),
    win_bg:  cs(".mem-scan-layer.is-win", "backgroundColor"),
    lose_bg: cs(".mem-scan-layer.is-lose", "backgroundColor"),
    winbadge_bg:     cs(".mem-scan-win", "backgroundColor"),
    losebadge_edge:  cs(".mem-scan-lose", "borderTopColor"),
    merge_exists: !!document.querySelector("[data-scan-merge]"),
    empty_visible: !!document.querySelector(".kb-panel__list .muted") && !document.querySelector(".mem-scan-layer")
  };
  document.title = "PROBE::" + JSON.stringify(probe);
})();
</script>`;

function snapHtml(inner) {
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>PROBE::unset</title>
<style>:root{color-scheme:light}
html,body{margin:0;background:#fff;color:#111;font-family:system-ui,sans-serif;padding:16px}
.st-card{max-width:860px}
.req-head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.card-title{font-weight:700}
.muted{color:var(--st-ink-muted)} .small{font-size:.82em}
${css}</style></head>
<body><div class="st-card mem-tabpanel" data-mem="scan"><div class="req-head"><span class="card-title">${esc(t("mem.scan.title"))}</span> <span class="muted small" id="mem-scan-sum"></span></div>
<div class="kb-panel__list" id="mem-scan-lines">${inner}</div></div>${PROBE_JS}</body></html>`;
}

(async () => {
  const outdir = process.argv[2];
  fs.mkdirSync(outdir, { recursive: true });
  if (!outdir) { console.log("FAIL: no outdir"); process.exit(1); }
  const innerFull = await renderDom(SCAN_FULL);
  const innerEmpty = await renderDom(SCAN_EMPTY);
  fs.writeFileSync(path.join(outdir, "snap_FULL.html"), snapHtml(innerFull));
  fs.writeFileSync(path.join(outdir, "snap_EMPTY.html"), snapHtml(innerEmpty));
  // sanity: the real Chinese labels + the win/lose classes really made it into the serialized DOM
  const fullHasWin = /class="mem-scan-layer is-win"/.test(innerFull);
  const fullHasLose = /class="mem-scan-layer is-lose"/.test(innerFull);
  const fullHasBadge = /mem-scan-win/.test(innerFull) && /生效/.test(innerFull) && /被覆盖/.test(innerFull);
  const fullHasMerge = /data-scan-merge="1"/.test(innerFull);
  console.log("  jsdom FULL: is-win=%s is-lose=%s 生效/被覆盖 badge=%s merge btn=%s",
    fullHasWin, fullHasLose, fullHasBadge, fullHasMerge);
  if (!(fullHasWin && fullHasLose && fullHasBadge && fullHasMerge)) {
    console.log("FAIL: jsdom FULL render missing win/lose/badge/merge markers"); process.exit(1);
  }
  const emptyHasNone = !/mem-scan-layer/.test(innerEmpty);
  console.log("  jsdom EMPTY: no scan-layer=%s", emptyHasNone);
  if (!emptyHasNone) { console.log("FAIL: jsdom EMPTY unexpectedly has scan layers"); process.exit(1); }
  console.log("SNAPSHOTS_WRITTEN " + outdir);
})().catch((e) => { console.log("ERR", (e && e.stack) || e); process.exit(1); });
