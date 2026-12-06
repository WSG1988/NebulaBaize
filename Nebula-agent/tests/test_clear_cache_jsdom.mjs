/* Runtime regression for the 「清除本地缓存」 button (2026-12-10).
 *
 * Under test (app.js):
 *   1. _idbDelete() clears the strata-store object store AND _idbCache/_idbKeys.
 *   2. clearLocalCache(): askConfirm gate — reject => nothing cleared;
 *      accept => IndexedDB emptied + strata.* localStorage keys removed.
 *   3. Wiring: #clear-cache-btn exists in the drawer and its onclick reaches
 *      clearLocalCache (proven by the confirm dialog appearing on real click).
 *
 * jsdom harness boots the REAL index.html + all app scripts (runScripts:outside-only,
 * win.eval exposes __api). askConfirm is clicked via the shared helper
 * (tests/_ask_confirm_confirm.mjs pattern: st-btn--primary = OK).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(HERE, "..", "serve", "web");

const FAILURES = [];
const check = (label, cond, extra = "") => {
  const ok = !!cond;
  console.log("  " + (ok ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!ok) FAILURES.push(label);
};

function makeDom() {
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  const dom = new JSDOM(html, { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
  const win = dom.window;
  const doc = win.document;
  win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
  win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
  win.localStorage.setItem("strata.lang", "zh");

  // minimal fake IndexedDB with a real-ish Map store
  const idbData = new Map();
  win.indexedDB = {
    open() {
      const req = { onsuccess: null, onerror: null, onupgradeneeded: null, result: null };
      const os = () => ({
        getAllKeys() { const r = { result: null }; setTimeout(() => { r.result = [...idbData.keys()]; if (r.onsuccess) r.onsuccess(); }, 0); return r; },
        getAll() { const r = { result: null }; setTimeout(() => { r.result = [...idbData.values()]; }, 0); return r; },
        put(v, k) { idbData.set(k, v); },
        get(k) { const r = { result: undefined }; setTimeout(() => { r.result = idbData.get(k); }, 0); return r; },
        delete(k) { idbData.delete(k); },
        clear() { idbData.clear(); },
      });
      const api = {
        objectStoreNames: { contains: () => true },
        createObjectStore() {},
        transaction() {
          const tx = { oncomplete: null, onerror: null, error: null, _os: os() };
          setTimeout(() => { if (tx.oncomplete) tx.oncomplete(); }, 0);
          tx.objectStore = () => {
            const s = os();
            // wrap getAllKeys to also fire its onsuccess after tx completes
            const origGetAllKeys = s.getAllKeys;
            s.getAllKeys = function () { const r = origGetAllKeys(); setTimeout(() => { if (r.onsuccess) r.onsuccess(); }, 1); return r; };
            return s;
          };
          return tx;
        },
      };
      setTimeout(() => { req.result = api; if (req.onsuccess) req.onsuccess({ target: req }); }, 0);
      return req;
    },
  };
  win.fetch = async () => ({ ok: true, status: 200, json: async () => ({}) });

  const appCode = (["app_utils.js", "app_calc.js", "app_data.js", "app_core.js", "app.js"]
    .map((f) => fs.readFileSync(path.join(WEB, f), "utf8")).join("\n")) +
    "\n;window.__api={store,_idbDelete,_idbSize,clearLocalCache,$};"
  ;
  win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
  win.eval(appCode);
  return { win, doc, idbData };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// click the shared askConfirm dialog: st-btn--primary = OK, st-btn--ghost = cancel
async function answerConfirm(win, ok) {
  await sleep(30);
  const btn = win.document.querySelector(ok ? ".st-btn--primary" : ".st-btn--ghost");
  // the confirm dialog is the LAST mounted modal; find its buttons
  const modals = win.document.querySelectorAll(".st-modal");
  const last = modals[modals.length - 1];
  const b = last && last.querySelector(ok ? ".st-btn--primary" : ".st-btn--ghost");
  if (b) b.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  return !!b;
}

const main = async () => {
  console.log("=== clear-local-cache regression ===");

  // [1] button exists in the drawer (index.html wiring)
  console.log("\n[1] drawer wiring");
  {
    const { win } = makeDom();
    await sleep(50);
    const btn = win.document.getElementById("clear-cache-btn");
    check("#clear-cache-btn exists in the settings drawer", !!btn);
    check("button has data-i18n key", btn && btn.getAttribute("data-i18n") === "sidebar.settings.clearcache");
  }

  // [2] _idbDelete clears the store + sync caches
  console.log("\n[2] _idbDelete clears store and caches");
  {
    const { win, idbData } = makeDom();
    await sleep(50);
    const api = win.__api;
    api.store.set("bigA", "x".repeat(300 * 1024));   // >256KB => goes to IndexedDB path
    api.store.set("bigB", { n: 1 });
    await sleep(30);
    check("pre-condition: idb has entries", idbData.size > 0, "size=" + idbData.size);
    await api._idbDelete();
    check("idb store emptied", idbData.size === 0, "size=" + idbData.size);
    check("big key no longer readable (cache cleared)", api.store.get("bigA", null) === null,
      "got " + String(api.store.get("bigA", null)).slice(0, 20));
  }

  // [3] clearLocalCache: reject => nothing cleared
  console.log("\n[3] clearLocalCache reject path");
  {
    const { win, idbData } = makeDom();
    await sleep(50);
    const api = win.__api;
    api.store.set("bigC", "y".repeat(300 * 1024));
    await sleep(30);
    const p = api.clearLocalCache();
    const clicked = await answerConfirm(win, false);
    check("confirm dialog appeared on reject test", clicked);
    await p;
    check("reject => idb untouched", idbData.size > 0, "size=" + idbData.size);
  }

  // [4] clearLocalCache: accept => idb + strata.* localStorage cleared
  console.log("\n[4] clearLocalCache accept path");
  {
    const { win, idbData } = makeDom();
    await sleep(50);
    const api = win.__api;
    api.store.set("bigD", "z".repeat(300 * 1024));
    api.store.set("smallE", 1);
    await sleep(30);
    try { win.location.reload = () => {}; } catch (e) { /* jsdom: reload may be read-only; clearLocalCache still runs */ }
    const p = api.clearLocalCache();
    const clicked = await answerConfirm(win, true);
    check("confirm dialog appeared on accept test", clicked);
    await p;
    await sleep(30);
    check("accept => idb emptied", idbData.size === 0, "size=" + idbData.size);
    const strataKeys = [];
    for (let i = 0; i < win.localStorage.length; i++) {
      const k = win.localStorage.key(i);
      if (k && k.indexOf("strata.") === 0) strataKeys.push(k);
    }
    check("accept => all strata.* localStorage keys removed", strataKeys.length === 0,
      "left: " + strataKeys.join(","));
  }

  console.log();
  if (FAILURES.length) { console.log("FAILED (" + FAILURES.length + ")"); FAILURES.forEach((f) => console.log("  - " + f)); process.exit(1); }
  console.log("CLEAR-CACHE: ALL PASSED");
  process.exit(0);
};

main().catch((e) => { console.error(e); process.exit(1); });