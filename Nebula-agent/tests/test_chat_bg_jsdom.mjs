/* jsdom behaviour gate - NEW-TASK HERO banner (owner re-scoped 2026-12-23: this image now drives the
   first-screen banner on the New-task page, NOT a chat background). Locks: applyChatBackground feeds
   the chosen image onto #baize-hero-img.src and toggles .baize-hero--custom; an empty url falls back
   to DEFAULT_HERO_URL (the brand Baize art). Preset -> Baize portrait, clear -> fallback to default.
   The darkening overlay / dim switch and the chatBgCss helper were dropped (a banner never dims text).

   Run: node tests/test_chat_bg_jsdom.mjs
*/
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");
const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const i18nSrc = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");
let appCode = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8").replace(/"use strict";?/, "") + "\n"
  + fs.readFileSync(path.join(WEB, "app_calc.js"), "utf8").replace(/"use strict";?/, "") + "\n"
  + fs.readFileSync(path.join(WEB, "app.js"), "utf8");

// expose module-scope symbols (top-level let/const are not visible across evals -> ride __api).
appCode += `
;window.__api = {
  getChatBg: () => chatBg,
  setChatBg: (u, d) => { chatBg = { url: u, dim: d }; },
  applyChatBackground,
  DEFAULT_HERO_URL,
  renderChatBg,
  chatBgSave,
  chatBgOpenDir,
  chatBgBrowse,
  chatBgSetDefault,
  loadChatBgFromServer,
  getChatBgDefault: () => chatBgDefault,
  resetChatBgDefault: () => { chatBgDefault = { url: "", dim: true, name: "" }; },
  $,
};`;

const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://localhost:8099/", pretendToBeVisual: true });
const win = dom.window;
win.TextDecoder = TextDecoder; win.TextEncoder = TextEncoder; win.AbortController = AbortController;
win.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent() { return false; } });
win.IntersectionObserver = class { constructor(cb){this.cb=cb;} observe(){} unobserve(){} disconnect(){} takeRecords(){return [];} };
win.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 0);
win.cancelAnimationFrame = (id) => clearTimeout(id);
win.EventSource = class { constructor(){} close(){} addEventListener(){} };

// fetch stub: capture POST bodies, answer the boot GET with an empty background.
const POSTS = [];
const DIR_POSTS = []; const DIR_GETS = { n: 0 }; const PICKS = [];
let SERVER_NAME = null;   // when set, the chat-bg POST response echoes this name (tests the server-is-source overwrite)
let SERVER_POST = null;      // when set, the chat-bg POST response settings echo this object (set-default promote)
let SERVER_DEFAULT = null;   // when set, GET echoes this default object (boot folds it into chatBgDefault)
const FAKE_BG_DIR = "C:\\fakebg";
win.fetch = async (url, opts) => {
  const method = (opts && opts.method) || "GET";
  // chat-bg/dir must be matched BEFORE the generic "api/chat-bg" substring branch (it also contains it)
  if (String(url).includes("api/chat-bg/dir")) {
    if (method === "POST") DIR_POSTS.push(method); else DIR_GETS.n++;
    return { ok: true, status: 200, json: async () => ({ ok: true, dir: FAKE_BG_DIR, url_prefix: "/data/generated/images/bg/" }) };
  }
  if (String(url).includes("api/pick")) {
    PICKS.push(JSON.parse(opts.body || "{}"));
    return { ok: true, status: 200, json: async () => ({ status: "cancelled" }) };   // cancel -> browse returns early
  }
  if (String(url).includes("api/chat-bg")) {
    if (method === "POST") { POSTS.push(JSON.parse(opts.body)); }
    const postSettings = SERVER_POST || { url: "", dim: true };
    return { ok: true, status: 200, json: async () => ({ ok: true, settings: postSettings, name: SERVER_NAME, default: SERVER_DEFAULT }) };
  }
  return { ok: true, status: 200, json: async () => ({ shared: false }) };
};

win.eval(i18nSrc);
win.eval(appCode);   // real app boots: bindSidebarSettings wires the chat-bg onclicks live

const api = win.__api;
// settle the boot-time loadChatBgFromServer GET before the click tests so its empty server
// value cannot race and clobber a later synchronous click assignment (this is a test-order
// concern: in the real browser that GET has already resolved long before the user clicks).
await new Promise((r) => setTimeout(r, 5));
const $ = api.$;

console.log("\n=== A. DOM skeleton: the chat-background section + controls exist ===");
check("#chat-bg-section exists", !!$("chat-bg-section"));
["chat-bg-browse", "chat-bg-open-dir", "chat-bg-clear", "chat-bg-preview", "chat-bg-val"]
  .forEach((id) => check("control #" + id + " exists", !!$(id)));
check("first-screen hero #baize-hero-img exists", !!$("baize-hero-img"));
check("hero control list has NO dim switch (dim removed)", !$("chat-bg-dim"));

console.log("\n=== B. applyChatBackground feeds #baize-hero-img (custom url) + toggle class ===");
api.setChatBg("/data/generated/images/bg/mine.png", true);
api.applyChatBackground();
check("custom url -> #baize-hero-img.src is that url",
  ($("baize-hero-img").getAttribute("src") || "").includes("/data/generated/images/bg/mine.png"),
  JSON.stringify($("baize-hero-img").getAttribute("src")));
check("custom url -> .baize-hero--custom added (banner widens to 16:9)",
  $("baize-hero-img").classList.contains("baize-hero--custom"),
  "class=" + $("baize-hero-img").className);

console.log("\n=== C. empty url FALLS BACK to the default Baize art + drops the custom class (DECOY) ===");
api.setChatBg("", true);
api.applyChatBackground();
// DECOY: if applyChatBackground stopped falling back (left src empty), this reddens -> the brand
// banner would vanish from the New-task page, so the fallback is the load-bearing contract.
check("empty url -> src falls back to DEFAULT_HERO_URL (baize_hero.png)",
  ($("baize-hero-img").getAttribute("src") || "").includes("baize_hero.png"),
  JSON.stringify($("baize-hero-img").getAttribute("src")));
check("empty url -> .baize-hero--custom removed (stays the default 120px art)",
  !$("baize-hero-img").classList.contains("baize-hero--custom"),
  "class=" + $("baize-hero-img").className);

console.log("\n=== E. restore-default button falls back to the brand art (the owner-named action) ===");
POSTS.length = 0;
$("chat-bg-clear").onclick();
await new Promise((r) => setTimeout(r, 0));
check("restore-default -> chatBg.url is empty", api.getChatBg().url === "", "url=" + api.getChatBg().url);
check("restore-default -> POST api/chat-bg with empty url", POSTS.some((p) => p.url === ""), JSON.stringify(POSTS));
check("restore-default -> #baize-hero-img.src back to default baize_hero.png",
  ($("baize-hero-img").getAttribute("src") || "").includes("baize_hero.png"),
  JSON.stringify($("baize-hero-img").getAttribute("src")));

console.log("\n=== G. open-folder button + browse-opens-inside-bg (A enhancement wiring) ===");
check("#chat-bg-open-dir exists", !!$("chat-bg-open-dir"));
check("#chat-bg-open-dir is wired to a handler (onclick set at bind time)", typeof $("chat-bg-open-dir").onclick === "function");
// G-open: firing the button must POST api/chat-bg/dir (best-effort open in Explorer). Load-bearing: an
// unwired button (onclick null / wrong target) leaves DIR_POSTS empty -> reddens.
DIR_POSTS.length = 0;
await api.chatBgOpenDir();
check("chatBgOpenDir POSTs api/chat-bg/dir (load-bearing: unwired -> empty)", DIR_POSTS.length === 1, JSON.stringify(DIR_POSTS));
// G-browse: chatBgBrowse fetches the abs bg dir then opens the picker with start == that dir, so the user
// lands on the folder they just dropped images into. DECOY: if chatBgBrowse still hardcoded start:"" the
// captured pick body would carry start=="" not FAKE_BG_DIR -> this check reddens (proves the locate is load-bearing).
PICKS.length = 0; DIR_GETS.n = 0;
await api.chatBgBrowse();
check("chatBgBrowse first GETs api/chat-bg/dir for the start anchor", DIR_GETS.n === 1, JSON.stringify(DIR_GETS));
check("chatBgBrowse opens the picker INSIDE the server-returned dir (DECOY: start:'' reddens)",
  PICKS.length >= 1 && PICKS[0].start === FAKE_BG_DIR, "picks=" + JSON.stringify(PICKS));
check("chatBgBrowse picker is still image-filtered (.png,.jpg...)",
  PICKS.length >= 1 && (PICKS[0].ext || "").includes(".png"), "ext=" + (PICKS[0] && PICKS[0].ext));

console.log("\n=== H. show-real-name contract (owner item2: never show a raw bg_<hash> as the label) ===");
const $val = () => $("chat-bg-val").textContent;
// H1: chatBgSave with an explicit friendly name shows THAT name, not the path tail. DECOY: dropping
// the label = name || url preference in renderChatBg would show the /data/generated tail -> reddens.
SERVER_NAME = null;
await api.chatBgSave("/data/generated/images/bg/bg_deadbeefcafe.png", true, "\u6211\u7684\u718a\u732b.png");
check("H1 save with name -> #chat-bg-val shows the friendly name", $val() === "\u6211\u7684\u718a\u732b.png", "val=" + $val());
// H2: no name supplied -> basename(url) fallback so even a copied bg_ file shows its filename tail.
await api.chatBgSave("/data/generated/images/bg/cat.png", true);
check("H2 save without name -> shows basename(url)", $val() === "cat.png", "val=" + $val());
// H3: a server response carrying a fresher name OVERWRITES the local one (single source = server).
SERVER_NAME = "server-canonical.png";
await api.chatBgSave("/data/generated/images/bg/stale.png", true, "stale.png");
check("H3 server name overwrites the optimistic name (load-bearing single source)", $val() === "server-canonical.png", "val=" + $val());
SERVER_NAME = null;
// H4: clear -> name "" -> the localized empty label (never a leftover filename).
await api.chatBgSave("", true);
check("H4 clear -> #chat-bg-val falls back to a none label (no stray png)", !/png/i.test($val()), "val=" + $val());

console.log("\n=== I. set-as-default promotes the current hero into the default layer (plan-C) ===");
// I1: clicking the button must POST action:set-default carrying the current url. DECOY: an unwired or
// wrong-action button leaves POSTS without action:set-default -> reddens (the promote is the whole feature).
SERVER_POST = { url: "/data/generated/images/bg/mydefault.png", dim: false }; SERVER_DEFAULT = null;
api.setChatBg("/data/generated/images/bg/mydefault.png", false);
api.renderChatBg();
POSTS.length = 0;
$("chat-bg-set-default").onclick();
await new Promise((r) => setTimeout(r, 0));
check("I1 set-default POSTs action:set-default with the current url",
  POSTS.some((p) => p.action === "set-default" && p.url === "/data/generated/images/bg/mydefault.png"), JSON.stringify(POSTS));
check("I1b the set-default button is wired (onclick function present)", typeof $("chat-bg-set-default").onclick === "function");
// I2: the optimistic write promoted chatBgDefault to the current image.
check("I2 chatBgDefault promoted to the current url (optimistic)", api.getChatBgDefault().url === "/data/generated/images/bg/mydefault.png", "def=" + api.getChatBgDefault().url);
// I3: RESTORE-DEFAULT UPGRADE -- with a default set, clearing current must fall back to the DEFAULT, not brand art.
await api.chatBgSave("", false);
await new Promise((r) => setTimeout(r, 0));
check("I3 restore (clear current) -> #baize-hero-img falls back to the USER DEFAULT, not brand art",
  ($("baize-hero-img").getAttribute("src") || "").includes("mydefault.png"),
  JSON.stringify($("baize-hero-img").getAttribute("src")));
// I4: BACKWARD-COMPAT DECOY -- with NO default set, clearing current still falls back to the brand art.
api.resetChatBgDefault();
await api.chatBgSave("", false);
await new Promise((r) => setTimeout(r, 0));
check("I4 no default set -> clear current falls back to brand baize_hero.png (backward compat)",
  ($("baize-hero-img").getAttribute("src") || "").includes("baize_hero.png"),
  JSON.stringify($("baize-hero-img").getAttribute("src")));
// I5: the REAL boot loader folds the server default (single source = backend) into chatBgDefault.
// DECOY: dropping the d.default branch in loadChatBgFromServer leaves chatBgDefault empty -> reddens.
SERVER_DEFAULT = { url: "/data/generated/images/bg/srvdefault.png", dim: false, name: "srvdefault.png" };
api.resetChatBgDefault();
await api.loadChatBgFromServer();
check("I5 loadChatBgFromServer folds the server GET default (load-bearing single source)",
  api.getChatBgDefault().url === "/data/generated/images/bg/srvdefault.png", "def=" + api.getChatBgDefault().url);
SERVER_DEFAULT = null; SERVER_POST = null;

console.log("\nRESULT: " + (FAILURES.length === 0 ? "ALL PASS" : "FAILURES: " + FAILURES.join(", ")));
process.exit(FAILURES.length === 0 ? 0 : 1);
