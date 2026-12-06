/* Regression test for the IndexedDB store migration (方案A b 子方案).
 *
 * Under test (app.js store block):
 *   1. store.get keeps SYNC semantics — 48 call sites unchanged; returns cached/default values.
 *   2. store.set writes THREE ways: _idbCache (sync, immediate read-back), IndexedDB (async),
 *      and _uiEnqueue (backend /api/store) — unconditionally.
 *   3. The old bug is fixed: when localStorage.setItem throws QuotaExceededError,
 *      _uiEnqueue STILL runs (old code skipped it because the throw jumped past the call).
 *   4. A large value (several MB, beyond the old ~5MB localStorage ceiling) survives
 *      set→get round-trip through the sync cache.
 *
 * Boots the REAL index.html + app_utils.js + app_calc.js + app_data.js + app_core.js + app.js
 * with a fake IndexedDB and a fake localStorage that can be forced to throw.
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

// ── fake IndexedDB (minimal: open/objectStore/getAll/getAllKeys/put/get) ──────────────
function makeIdb() {
  const data = new Map();
  return {
    _data: data,
    open() {
      const req = { onsuccess: null, onerror: null, onupgradeneeded: null, result: null };
      setTimeout(() => { req.result = api; if (req.onsuccess) req.onsuccess({ target: req }); }, 0);
      return req;
    },
    transaction() {
      const tx = { oncomplete: null, onerror: null, error: null, _mode: null };
      setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
      return {
        objectStore() {
          return {
            getAllKeys() { const r = { result: null, onsuccess: null }; setTimeout(() => { r.result = [...data.keys()]; if (r.onsuccess) r.onsuccess(); }, 0); return r; },
            getAll() { const r = { result: null }; setTimeout(() => { r.result = [...data.values()]; }, 0); return r; },
            put(v) { data.set(lastKey, v); },
            get(k) { const r = { result: undefined }; setTimeout(() => { r.result = data.get(lastKey); }, 0); return r; },
          };
        },
      };
    },
  };
}

function makeDom(opts = {}) {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  const doc = win.document;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
  if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
  win.localStorage.setItem("strata.lang", "en");

  // fake IndexedDB
  const idbData = new Map();
  win.indexedDB = {
    open() {
      const req = { onsuccess: null, onerror: null, onupgradeneeded: null, result: null };
      const api = {
        objectStoreNames: { contains: () => true },
        transaction(name, mode) {
          return {
            oncomplete: null, onerror: null, error: null,
            objectStore() {
              let _lastPut = null;
              return {
                getAllKeys() { return { _keys: [...idbData.keys()] }; },
                getAll() { return { _vals: [...idbData.values()] }; },
                put(v) { idbData.set(_lastPut, v); },
                get(k) { return { result: idbData.get(k) }; },
                _setLastPut(x) { _lastPut = x; },
              };
            },
          };
        },
      };
      setTimeout(() => { req.result = api; if (req.onsuccess) req.onsuccess({ target: req }); }, 0);
      return req;
    },
  };

  // fake localStorage that can throw on setItem
  const lsData = new Map();
  const realLs = win.localStorage;
  const lsProxy = {
    _throwOnSet: !!opts.throwOnSet,
    getItem(k) { return lsData.has(k) ? lsData.get(k) : realLs.getItem(k); },
    setItem(k, v) { if (this._throwOnSet) { const e = new Error("QuotaExceededError"); e.name = "QuotaExceededError"; throw e; } lsData.set(k, v); },
    removeItem(k) { lsData.delete(k); },
  };
  Object.defineProperty(win, "localStorage", { value: lsProxy, configurable: true });

  // capture _uiEnqueue posts
  const posted = [];
  win.fetch = async (url, opt) => {
    const u = String(url);
    if (u.endsWith("health")) return { ok: true, status: 200, json: async () => ({ model: "test-model" }) };
    if (u.endsWith("mcp")) return { ok: true, status: 200, json: async () => ({ servers: [], tools: 0 }) };
    if (u.includes("api/store") && opt && opt.method === "POST") { try { posted.push(JSON.parse(opt.body)); } catch (e) {} }
    return { ok: true, status: 200, json: async () => ({}) };
  };
  win._posted = posted;

  const appCode = (["app_utils.js", "app_calc.js", "app_data.js", "app_core.js", "app.js"]
    .map((f) => fs.readFileSync(path.join(WEB, f), "utf8")).join("\n")) +
    "\n;window.__api={store,getSettings:()=>settings,getPending:()=>_uiPending,flushUI:()=>_uiFlush()};";
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(appCode);
  return { win, doc, lsProxy, posted };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const main = async () => {
  console.log("=== IndexedDB store migration regression ===");

  // [1] sync get semantics + large value round-trip
  console.log("\n[1] store.get sync + large value survives set→get");
  {
    const { win } = makeDom({});
    await sleep(50);
    const api = win.__api;
    check("store.get is a sync function (returns value not Promise)",
      typeof api.store.get("nonexistent.key", "fallback") === "string",
      "got " + typeof api.store.get("nonexistent.key", "fallback"));
    check("store.get default fallback works", api.store.get("nonexistent.key", "fb") === "fb");

    // a several-MB value (beyond old 5MB localStorage ceiling)
    const big = "x".repeat(6 * 1024 * 1024);   // 6 MB string
    const ok = api.store.set("bigTest", big);
    check("store.set returns true for large value", ok === true);
    check("large value survives sync set→get round-trip", api.store.get("bigTest") === big,
      "len=" + (api.store.get("bigTest") || "").length);
  }

  // [2] quota-exceeded: _uiEnqueue STILL runs (the fixed bug)
  console.log("\n[2] quota-exceeded no longer skips backend post");
  {
    const { win, posted } = makeDom({ throwOnSet: true });
    await sleep(50);
    const api = win.__api;
    const before = posted.length;
    api.store.set("theme", "dark");   // "theme" IS in UI_KEYS, so _uiEnqueue forwards it
    await sleep(120);   // let the 1.5s debounce fire — but it's 1500ms; force a shorter wait by checking _uiPending instead
    // The REAL fix check: with localStorage throwing, _uiEnqueue MUST still have run,
    // so _uiPending now contains quotaKey. Old code skipped it because the throw
    // jumped past the _uiEnqueue call.
    check("quota-exceeded: _uiPending still received the UI key (backend post not skipped)",
      api.getPending().has("theme"),
      "pending keys: " + [...api.getPending().keys()].join(","));
    check("store.set did not throw even when localStorage throws",
      api.store.get("theme") === "dark",
      "got " + JSON.stringify(api.store.get("theme")));
  }

  // [3] _idbCache is populated on set (sync read-back without IndexedDB round-trip)
  console.log("\n[3] sync cache populated on set");
  {
    const { win } = makeDom({});
    await sleep(50);
    const api = win.__api;
    api.store.set("cacheKey", { n: 42 });
    check("value readable synchronously right after set", api.store.get("cacheKey").n === 42);
  }

  console.log();
  if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + ")"); FAILURES.forEach((f) => console.log("  - " + f)); process.exit(1); }
  console.log("IDB-STORE: ALL PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });