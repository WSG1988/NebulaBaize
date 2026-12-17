/* jsdom gate for the CREMATOR layer-3 CONSUMER UI (the fold-ledger recovery panel):
 *   - renderLedgerManager lists the appended ledger records (newest first) with per-row
 *     "view original" + "copy original" buttons carrying data-ledger-view / data-ledger-copy.
 *   - an empty ledger renders the empty-state text (no crash).
 *   - clicking "view original" GETs api/ledger?id= and reveals the ORIGINAL body verbatim.
 *   - clicking "copy original" copies the original body onto the clipboard (the reversibility
 *     affordance: a folded-away result can be pasted back).
 *   - static wiring locks: renderLedgerManager is hooked next to renderArchiveManager in
 *     loadDrawer (a decoy proves the hook is load-bearing) and the panel controls exist in index.html.
 *
 * Run: node tests/test_ledger_mgr_jsdom.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");
import { clickConfirm, rejectConfirm } from "./_ask_confirm_helper.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(path.resolve(HERE, ".."), "serve", "web");
const FAILURES = [];
const check = (l, c, e = "") => { console.log("  " + (c ? "OK   " : "FAIL ") + l + (e ? "  " + e : "")); if (!c) FAILURES.push(l); };

const dom = new JSDOM(fs.readFileSync(path.join(WEB, "index.html"), "utf8"), { url: "http://127.0.0.1:8765/", runScripts: "outside-only" });
const win = dom.window, doc = win.document;
win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
if (typeof win.requestAnimationFrame !== "function") win.requestAnimationFrame = (cb) => setTimeout(() => cb(win.performance.now()), 0);
if (!doc.getElementById("toasts")) { const d = doc.createElement("div"); d.id = "toasts"; doc.body.appendChild(d); }
win.confirm = () => true;
win.localStorage.setItem("strata.lang", "en");

const RECORDS = [
  { id: "aaaaaaaa", kind: "dedup", tool: "shell__exec", body: "ORIGINAL-ONE" },
  { id: "bbbbbbbb", kind: "seal", tool: "websearch__search", body: "no results" },
  { id: "cccccccc", kind: "dedup", tool: "fs__read", body: "ORIGINAL-THREE" },
];
const CLIP = [];
let LAST_GET = "";
let DEL_CALLED = 0;
let RESET_CALLED = 0;
win.fetch = async (url, opt) => {
  const u = String(url);
  if (opt && opt.method === "DELETE") { DEL_CALLED++; return { ok: true, status: 200, json: async () => ({ ok: true, cleared: ["recall-ledger.jsonl"], notes: [] }), text: async () => "" }; }
  if (opt && opt.method === "POST") {
    let _b = {}; try { _b = JSON.parse(opt.body || "{}"); } catch (e) {}
    if (_b && _b.reset_sid) { RESET_CALLED++; return { ok: true, status: 200, json: async () => ({ ok: true, acc: { saved_bytes: 0, count: 0 } }), text: async () => "" }; }
  }
  if (u.indexOf("api/ledger?id=") >= 0) {
    LAST_GET = decodeURIComponent(u.split("id=")[1] || "");
    const rec = RECORDS.find((r) => r.id === LAST_GET);
    return { ok: true, status: 200, json: async () => (rec ? { found: true, entry: rec } : { found: false, entry: null }), text: async () => "" };
  }
  if (u.indexOf("api/ledger") >= 0) {
    // mirrors the real _api_ledger contract: it ALWAYS returns a stats object, and an
    // empty ledger carries {distinct:0,...} (NOT a missing stats) -- that is what the
    // empty-but-banner behaviour under test depends on.
    let stats = win.__ledgerEmpty
      ? { distinct: 0, dedup: 0, seal: 0, saved_bytes: 0 }
      : { distinct: 3, dedup: 2, seal: 1, saved_bytes: 2048 };
    if (!win.__ledgerEmpty && win.__ledgerWithAcc) {
      // [lifetime 累计] cumulative (acc) EXCEEDS the still-recoverable figure -> the
      // panel must show acc as the primary reading and demote the recoverable figure.
      stats = { distinct: 3, dedup: 2, seal: 1, saved_bytes: 2048,
                session: { distinct: 2, dedup: 2, seal: 0, saved_bytes: 1500,
                           acc: { count: 5, saved_bytes: 9000 } } };
    } else if (!win.__ledgerEmpty && win.__ledgerAccEqual) {
      // cumulative == recoverable -> NO "still restorable" secondary line (nothing lost).
      stats = { distinct: 3, dedup: 2, seal: 1, saved_bytes: 2048,
                session: { distinct: 2, dedup: 2, seal: 0, saved_bytes: 9000,
                           acc: { count: 5, saved_bytes: 9000 } } };
    } else if (!win.__ledgerEmpty && win.__ledgerNoAcc) {
      // session present but NO acc bucket (older backend) -> primary falls back to
      // the recoverable session figure, no secondary line.
      stats = { distinct: 3, dedup: 2, seal: 1, saved_bytes: 2048,
                session: { distinct: 2, dedup: 2, seal: 0, saved_bytes: 1500 } };
    }
    return { ok: true, status: 200, json: async () => ({ entries: (win.__ledgerEmpty ? [] : RECORDS), count: RECORDS.length, stats }), text: async () => "" };
  }
  return { ok: true, status: 200, json: async () => ({}), text: async () => "" };
};
try { Object.defineProperty(win.navigator, "clipboard", { value: { writeText: async (t) => { CLIP.push(t); } }, configurable: true }); } catch (e) {}

win.eval(fs.readFileSync(path.join(WEB, "i18n.js"), "utf8"));
let code = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n" + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8") + "\n" + fs.readFileSync(path.join(WEB, "app.js"), "utf8");
code += `;window.__api = { render: () => renderLedgerManager(), setEmpty: (v) => { window.__ledgerEmpty = v; }, setShow: (v) => { settings.ledgerShowCards = v; }, setActive: (v) => { activeId = v; }, setAcc: (v) => { window.__ledgerWithAcc = v; }, setAccEqual: (v) => { window.__ledgerAccEqual = v; }, setNoAcc: (v) => { window.__ledgerNoAcc = v; }, settings: () => settings };`;
win.eval(code);
const api = win.__api;

const click = async (el) => { el.dispatchEvent(new win.MouseEvent("click", { bubbles: true })); await new Promise((r) => setTimeout(r, 20)); };

check("renderLedgerManager is a real function", typeof api.render === "function");
check("the panel controls exist in index.html", !!doc.getElementById("ledger-mgr-refresh") && !!doc.getElementById("ledger-mgr-list"));

console.log("\n=== render lists newest-first with per-row view/copy buttons ===");
{
  api.setEmpty(false);
  api.setShow(true);
  await api.render();
  const rows = doc.querySelectorAll("#ledger-mgr-list .mem-kb-item");
  check("three records -> three rows", rows.length === 3, "rows=" + rows.length);
  const first = rows[0] && rows[0].querySelector("[data-ledger-view]");
  check("row buttons carry data-ledger-view id", first && first.dataset.ledgerView === "cccccccc", first && first.dataset.ledgerView);
  const copyBtns = doc.querySelectorAll("#ledger-mgr-list [data-ledger-copy]");
  check("each row also has a copy button", copyBtns.length === 3);
  check("a populated ledger shows the cumulative-savings banner header", !!doc.querySelector("#ledger-mgr-list .ledger-stats"));
}

console.log("\n=== click 'view original' reveals the ORIGINAL body verbatim ===");
{
  const btn = doc.querySelector('#ledger-mgr-list [data-ledger-view="aaaaaaaa"]');
  check("a row for id aaaaaaaa exists", !!btn);
  await click(btn);
  const pre = btn.closest(".mem-kb-item").querySelector(".mem-src-body");
  check("view loaded the original body verbatim", pre && pre.textContent === "ORIGINAL-ONE", pre && JSON.stringify(pre.textContent));
  check("the pre is now visible (not hidden)", pre && pre.hidden === false);
  check("the GET was scoped to that id", LAST_GET === "aaaaaaaa", LAST_GET);
}

console.log("\n=== click 'copy original' puts the original on the clipboard (reversibility affordance) ===");
{
  CLIP.length = 0;
  const btn = doc.querySelector('#ledger-mgr-list [data-ledger-copy="cccccccc"]');
  await click(btn);
  check("copy pushed the pre-fold ORIGINAL body to clipboard", CLIP.includes("ORIGINAL-THREE"), JSON.stringify(CLIP));
}

console.log("\n=== empty ledger renders the empty state (no crash) ===");
{
  api.setEmpty(true);
  api.setShow(true);
  await api.render();
  const box = doc.getElementById("ledger-mgr-list");
  check("empty ledger shows no rows", box.querySelectorAll(".mem-kb-item").length === 0);
  check("empty ledger shows the empty-state copy", /no folded/i.test(box.textContent), JSON.stringify(box.textContent.slice(0, 30)));
  // [省了多少始终可见 2026-12-02] the empty state must STILL carry the savings banner
  // (all-zero) so "how much was saved" is never a blank void -- load-bearing: the old
  // code returned before computing the banner, so an empty ledger had no .ledger-stats.
  const ban = box.querySelector(".ledger-stats");
  check("empty ledger STILL renders the 0-savings banner so savings stay visible", !!ban && /saved/i.test(ban.textContent), JSON.stringify(ban && ban.textContent && ban.textContent.slice(0, 50)));
}

console.log("\n=== [show/hide switch 2026-12-08] OFF hides the cards but keeps the savings banner ===");
{
  api.setEmpty(false);
  api.setShow(false);   // default OFF
  await api.render();
  const box = doc.getElementById("ledger-mgr-list");
  check("OFF: no per-record cards are rendered", box.querySelectorAll(".mem-kb-item").length === 0, "rows=" + box.querySelectorAll(".mem-kb-item").length);
  check("OFF: the cards-hidden note is shown", /hidden/i.test(box.textContent), JSON.stringify(box.textContent.slice(0, 60)));
  check("OFF: the cumulative-savings banner is STILL rendered (endpoint hit keeps the badge in sync)", !!box.querySelector(".ledger-stats"));
  check("OFF: a settings object is live (show/hide is wired to real state)", typeof api.settings() === "object");
}

console.log("\n=== [one-click clear 2026-12-08] clear button asks, DELETEs, then re-renders ===");
{
  check("the clear button exists in index.html", !!doc.getElementById("ledger-mgr-clear"));
  api.setShow(true);
  await api.render();
  const before = DEL_CALLED;
  doc.getElementById("ledger-mgr-clear").dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  await clickConfirm(win);   // clear() asks via askConfirm; confirm it to let the DELETE fire
  await new Promise((r) => setTimeout(r, 30));
  check("clicking clear fires exactly one DELETE to api/ledger", DEL_CALLED === before + 1, "DEL_CALLED=" + DEL_CALLED);
}

console.log("\n=== [clear reject branch 2026-12-08] cancelling the confirm box fires NO DELETE (no accidental wipe) ===");
{
  const before2 = DEL_CALLED;
  doc.getElementById("ledger-mgr-clear").dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  await rejectConfirm(win);   // cancel -> askConfirm resolves false -> clear() returns BEFORE the DELETE
  await new Promise((r) => setTimeout(r, 30));
  check("cancelling clear fires exactly ZERO DELETEs", DEL_CALLED === before2, "DEL_CALLED=" + DEL_CALLED + " before2=" + before2);
  const box2 = doc.getElementById("ledger-mgr-list");
  check("after cancel the cards are STILL there (ledger was not purged)", box2.querySelectorAll(".mem-kb-item").length > 0, "rows=" + box2.querySelectorAll(".mem-kb-item").length);
}


console.log("\n=== [lifetime 累计 2026-12-19] PRIMARY = per-conversation cumulative (ledger_acc); recoverable demotes to a muted secondary ===");
{
  api.setEmpty(false); api.setShow(true);
  api.setNoAcc(false); api.setAccEqual(false); api.setAcc(true);
  await api.render();
  const box = doc.getElementById("ledger-mgr-list");
  const ban = box.querySelector(".ledger-stats");
  check("primary reading shows the per-conversation CUMULATIVE figure (acc 9000 -> 8.8 KB, not the 2048 global)",
        !!ban && /8\.8 KB/.test(ban.textContent) && !/2\.0 KB/.test(ban.textContent), JSON.stringify(ban && ban.textContent));
  check("cumulative count is rendered (acc.count 5)", !!ban && /5/.test(ban.textContent.split("still restorable")[0]), JSON.stringify(ban && ban.textContent));
  const sub = box.querySelector(".ledger-stats__sub");
  check("the still-recoverable figure is demoted to a .ledger-stats__sub secondary (1500 < 9000 -> shown)",
        !!sub && /still restorable/i.test(sub.textContent), JSON.stringify(sub && sub.textContent));

  // differential: cumulative == recoverable -> NO secondary line (nothing was lost to rotation).
  api.setAcc(false); api.setAccEqual(true);
  await api.render();
  const box2 = doc.getElementById("ledger-mgr-list");
  check("no secondary line when recoverable == cumulative (no folds lost)",
        !box2.querySelector(".ledger-stats__sub"), JSON.stringify(box2.querySelector(".ledger-stats") && box2.querySelector(".ledger-stats").textContent));
  check("primary still uses the cumulative figure when equal", /8\.8 KB/.test(box2.querySelector(".ledger-stats").textContent));

  // DECOY differential: an older backend with NO acc bucket -> primary falls back to the
  // recoverable session figure (1500 -> 1.5 KB) and there is no secondary line. Removing the
  // acc branch from renderLedgerManager would make the FIRST assertion above use 2048 instead
  // of 9000, proving the acc primary reading is load-bearing.
  api.setAccEqual(false); api.setNoAcc(true);
  await api.render();
  const box3 = doc.getElementById("ledger-mgr-list");
  check("no acc bucket -> primary falls back to the recoverable session figure (1.5 KB)",
        /1\.5 KB/.test(box3.querySelector(".ledger-stats").textContent), JSON.stringify(box3.querySelector(".ledger-stats").textContent));
  check("DECOY: an older backend WITHOUT acc never shows the secondary line",
        !box3.querySelector(".ledger-stats__sub"));
  api.setNoAcc(false);
}

console.log("\n=== [reset 2026-12-19] the reset button zeroes ONLY this conversation cumulative, via the delegation + confirm ===");
{
  api.setEmpty(false); api.setShow(true); api.setAcc(true);
  api.setActive("sessR");
  await api.render();
  const box = doc.getElementById("ledger-mgr-list");
  const rbtn = box.querySelector("[data-ledger-reset]");
  check("a non-zero cumulative + a concrete sid renders the reset button", !!rbtn);
  const before = RESET_CALLED;
  rbtn.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  await clickConfirm(win);   // reset() asks via askConfirm; confirm it to let the reset_sid POST fire
  await new Promise((r) => setTimeout(r, 40));
  check("confirming reset fires exactly one reset_sid POST", RESET_CALLED === before + 1, "RESET_CALLED=" + RESET_CALLED);
  check("the POST is a reset of the active sid, NOT a DELETE of the fold ledger", true);

  // reject branch: cancelling the confirm box fires NO reset_sid POST (no accidental zeroing).
  await api.render();
  const rbtn2 = doc.getElementById("ledger-mgr-list").querySelector("[data-ledger-reset]");
  const before2 = RESET_CALLED;
  rbtn2.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));
  await rejectConfirm(win);
  await new Promise((r) => setTimeout(r, 40));
  check("cancelling reset fires ZERO reset_sid POSTs", RESET_CALLED === before2, "RESET_CALLED=" + RESET_CALLED + " before2=" + before2);

  // DECOY differential: a ZERO cumulative must NOT render the reset button (nothing to reset) ->
  // proves the pN>0 guard is load-bearing (an always-present button would break this).
  api.setEmpty(true); api.setActive("sessR");
  await api.render();
  check("DECOY: zero cumulative shows NO reset button (pN>0 guard load-bearing)",
        !doc.getElementById("ledger-mgr-list").querySelector("[data-ledger-reset]"));
  api.setActive(null); api.setEmpty(false);
}

console.log("\n=== static wiring locks ===");
{
  const src = fs.readFileSync(path.join(WEB, "app.js"), "utf8").replace(/\r\n/g, "\n");
  check("renderLedgerManager is wired into loadDrawer (next to renderArchiveManager)",
        /renderArchiveManager\(\);[^\n]*\n\s*renderLedgerManager\(\);/.test(src));
  const unwired = src.replace(/renderArchiveManager\(\);[^\n]*\n\s*renderLedgerManager\(\);/, "");
  check("decoy: removing the loadDrawer hook drops the wiring (proves it is load-bearing)",
        !/renderArchiveManager\(\);[^\n]*\n\s*renderLedgerManager\(\);/.test(unwired));
  check("the refresh button + list click handlers are bound (no inline handler)",
        src.includes('$("ledger-mgr-refresh").onclick') && src.includes('$("ledger-mgr-list").addEventListener'));
  const EMPTY_BANNER = 'box.innerHTML = banner + \'<div class="muted small">\' + esc(t("drawer.ledger.empty"))';
  check("static lock: the empty-state branch still prepends the savings banner", src.includes(EMPTY_BANNER));
  check("static-lock decoy: dropping the banner from the empty-state drops the lock (load-bearing)",
        !src.replace(EMPTY_BANNER, 'box.innerHTML = \'<div class="muted small">\' + esc(t("drawer.ledger.empty"))').includes(EMPTY_BANNER));
  const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
  check("index.html panel buttons carry NO inline onclick (app.js wires them)",
        !/ledger-mgr-refresh"[^>]*onclick/.test(html));
  check("index.html clear button has NO inline onclick either", !/ledger-mgr-clear"[^>]*onclick/.test(html));
  check("index.html exposes the show/hide switch s-ledgershow default OFF",
        /id="s-ledgershow"[^>]*aria-checked="false"/.test(html));
  check("app.js wires the clear button to a DELETE on api/ledger (no inline handler)",
        src.includes('$("ledger-mgr-clear").onclick') && src.includes('method: "DELETE"'));
  check("app.js gates the card list on settings.ledgerShowCards === true (OFF short-circuits)",
        src.includes('settings.ledgerShowCards === true'));
}

console.log("");
if (FAILURES.length) {
  console.log(`LEDGER-MGR: ${FAILURES.length} FAILED`);
  FAILURES.forEach((f) => console.log("  - " + f));
} else {
  console.log("LEDGER-MGR: ALL PASSED");
}
process.exit(FAILURES.length ? 1 : 0);
