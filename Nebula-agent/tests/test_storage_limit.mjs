/* Regression test for the storage-limit feature (方案③ 2026-12-10).
 *
 * Under test:
 *   1. UI: index.html has #storage-limit input + #storage-used readout in the sidebar modal.
 *   2. i18n: sidebar.settings.storagelimit{,.hint,.used} + toast.storage.cleared defined in BOTH languages.
 *   3. Logic: storageLimitCheck() cleans the oldest IndexedDB entries when usage exceeds the limit,
 *      keeps the newest, and toasts. With limit=0 it never cleans.
 *   4. saveStorageLimit() clamps to [0,10240], persists via store.set, and triggers a re-check.
 *   5. DEFAULTS.storageLimitMb === 200.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(HERE, "..", "serve", "web");

const FAILURES = [];
const check = (label, cond, extra = "") => {
  const ok = !!cond;
  console.log("  " + (ok ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!ok) FAILURES.push(label);
};

// ── fake IndexedDB with real key ordering (insertion order) ─────────────────────────
function makeIdb() {
  const data = new Map();   // insertion-ordered
  function makeStore() {
    function req(result) {
      const r = { result, onsuccess: null, onerror: null };
      setTimeout(() => { if (r.onsuccess) r.onsuccess(); }, 0);
      return r;
    }
    return {
      getAllKeys() { return req([...data.keys()]); },
      getAll() { return req([...data.values()]); },
      put(v, k) { data.set(k, v); },
      delete(k) { data.delete(k); },
      get(k) { return req(data.get(k)); },
    };
  }
  return {
    _data: data,
    open() {
      const req = { onsuccess: null, onerror: null, result: null };
      const api = {
        objectStoreNames: { contains: () => true },
        transaction(name, mode) {
          const tx = { oncomplete: null, onerror: null, error: null, objectStore: () => makeStore() };
          setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
          return tx;
        },
      };
      setTimeout(() => { req.result = api; if (req.onsuccess) req.onsuccess({}); }, 0);
      return req;
    },
  };
}

function boot(opts = {}) {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: () => false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!win.document.getElementById("toasts")) { const d = win.document.createElement("div"); d.id = "toasts"; win.document.body.appendChild(d); }
  win.localStorage.setItem("strata.lang", "zh");
  win.indexedDB = makeIdb();
  win.fetch = async (url, opt) => {
    const u = String(url);
    if (u.endsWith("model")) return { ok: true, status: 200, json: async () => ({ models: [], selected: "m" }) };
    if (u.endsWith("version")) return { ok: true, status: 200, json: async () => ({ version: "0.0.0" }) };
    return { ok: true, status: 200, json: async () => ({}) };
  };
  const toasts = [];
  const appCode = ["app_utils.js", "app_calc.js", "app_data.js", "app_core.js", "app.js"]
    .map((f) => fs.readFileSync(path.join(WEB, f), "utf8")).join("\n") +
    "\n;window.__api={store,storageLimitCheck,saveStorageLimit,_idbSize,_idbCleanup,DEFAULTS,fmtBytes};" +
    "\nwindow.__toastOrig=window.toast;window.toast=function(k,a,b,c){window.__toasts.push([k,a,b,c]);};window.__toasts=[];";
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(appCode);
  return { win, toasts: win.__toasts };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  console.log("=== storage-limit feature regression ===");

  // [1] UI presence
  console.log("\n[1] index.html has the storage-limit controls");
  {
    const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
    check("#storage-limit input present", /id="storage-limit"/.test(html));
    check("#storage-used readout present", /id="storage-used"/.test(html));
    check("input is type=number with step", /id="storage-limit"[^>]*type="number"/.test(html) || /type="number"[^>]*id="storage-limit"/.test(html));
  }

  // [2] i18n keys in both languages
  console.log("\n[2] i18n keys defined zh+en");
  {
    const src = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
    for (const key of ["sidebar.settings.storagelimit", "sidebar.settings.storagelimit.hint", "sidebar.settings.storagelimit.used", "toast.storage.cleared"]) {
      // count occurrences of the quoted key followed by a colon (zh+en dicts = 2)
      const needle = '"' + key + '":';
      let n = 0, idx = 0;
      while ((idx = src.indexOf(needle, idx)) !== -1) { n++; idx += needle.length; }
      check("key defined twice (zh+en): " + key, n >= 2, "found " + n);
    }
  }

  // [3] cleanup logic: over limit -> oldest removed, newest kept
  console.log("\n[3] over-limit cleanup removes oldest, keeps newest");
  {
    const { win } = boot();
    await sleep(60);
    const api = win.__api;
    // seed 5 entries directly into the fake idb via store.set (big values to force idb path)
    for (let i = 0; i < 5; i++) api.store.set("bigKey" + i, "x".repeat(300 * 1024));
    await sleep(30);
    const before = await api._idbSize();
    check("seeded 5 big keys into idb", before.keys.length === 5, "got " + before.keys.length);
    // set limit to a tiny value so 5*300KB > limit
    api.store.set("storageLimitMb", 1);
    await api.storageLimitCheck();
    await sleep(50);
    const after = await api._idbSize();
    check("over limit -> some keys removed", after.keys.length < before.keys.length,
      "before=" + before.keys.length + " after=" + after.keys.length);
    check("newest keys kept (bigKey4 still present)", after.keys.includes("bigKey4"),
      "kept=" + after.keys.join(","));
  }

  // [4] limit=0 -> never cleans
  console.log("\n[4] limit=0 disables cleanup");
  {
    const { win } = boot();
    await sleep(60);
    const api = win.__api;
    for (let i = 0; i < 3; i++) api.store.set("zKey" + i, "y".repeat(300 * 1024));
    await sleep(30);
    api.store.set("storageLimitMb", 0);
    await api.storageLimitCheck();
    await sleep(40);
    const after = await api._idbSize();
    check("limit=0 keeps all keys", after.keys.length === 3, "got " + after.keys.length);
  }

  // [5] saveStorageLimit clamps + persists
  console.log("\n[5] saveStorageLimit clamps and persists");
  {
    const { win } = boot();
    await sleep(60);
    const api = win.__api;
    api.saveStorageLimit(99999);   // clamp to 10240
    check("clamped high to 10240", api.store.get("storageLimitMb") === 10240, "got " + api.store.get("storageLimitMb"));
    api.saveStorageLimit(-5);      // clamp to 0
    check("clamped low to 0", api.store.get("storageLimitMb") === 0, "got " + api.store.get("storageLimitMb"));
    api.saveStorageLimit(500);
    check("normal value stored", api.store.get("storageLimitMb") === 500, "got " + api.store.get("storageLimitMb"));
  }

  // [6] DEFAULTS
  console.log("\n[6] DEFAULTS.storageLimitMb === 200");
  {
    const { win } = boot();
    await sleep(40);
    check("DEFAULTS.storageLimitMb is 200", win.__api.DEFAULTS.storageLimitMb === 200,
      "got " + win.__api.DEFAULTS.storageLimitMb);
  }

  console.log();
  if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + ")"); FAILURES.forEach((f) => console.log("  - " + f)); process.exit(1); }
  console.log("STORAGE-LIMIT: ALL PASSED");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });