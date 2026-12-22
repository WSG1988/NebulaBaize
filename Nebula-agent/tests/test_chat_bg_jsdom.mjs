/* jsdom behaviour gate - chat-background feature (owner adopted 2026-12-22 "A global unified").
   Locks: a pure chatBgCss(url,dim) maps a stored url+dim to the CSS painted on #chat; setting a
   background paints it (preset -> Baize, browse -> server-returned URL), clear empties it, and the
   dim switch toggles the darkening overlay. The pure helper is the load-bearing core, proven by a
   differential (url-empty -> no paint; url+dim -> gradient+url; url-only -> url but NO gradient).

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
  chatBgCss,
  renderChatBg,
  chatBgSave,
  chatBgPreset,
  chatBgOpenDir,
  chatBgBrowse,
  CHAT_BG_PRESET_URL,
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
    return { ok: true, status: 200, json: async () => ({ ok: true, settings: { url: "", dim: true } }) };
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
["chat-bg-browse", "chat-bg-open-dir", "chat-bg-preset", "chat-bg-clear", "chat-bg-preview", "chat-bg-val", "chat-bg-dim"]
  .forEach((id) => check("control #" + id + " exists", !!$(id)));

console.log("\n=== B. PURE chatBgCss differential (the load-bearing core) ===");
check("url empty -> no CSS (no background at all)", api.chatBgCss("", true) === "");
const dark = api.chatBgCss("/x/a.png", true);
check("url + dim -> contains BOTH the gradient overlay and the url()", /linear-gradient/.test(dark) && dark.includes('url("/x/a.png")'), dark);
const light = api.chatBgCss("/x/a.png", false);
check("url + NO dim -> url() but NOT the gradient (DECOY: dropping the dim branch reddens this)",
  light.includes('url("/x/a.png")') && !/linear-gradient/.test(light), light);

console.log("\n=== C. applyChatBackground paints the stored url onto #chat, clear removes it ===");
api.setChatBg("/data/generated/images/bg/baize-portrait.png", true);
api.applyChatBackground();
check("after setting a url, #chat.style.backgroundImage paints it",
  String($("chat").style.backgroundImage).includes("baize-portrait.png"),
  JSON.stringify($("chat").style.backgroundImage));
api.setChatBg("", true);
api.applyChatBackground();
check("after clearing, #chat background-image is empty",
  String($("chat").style.backgroundImage) === "", JSON.stringify($("chat").style.backgroundImage));

console.log("\n=== D. preset button sets the Baize url + POSTs it ===");
POSTS.length = 0;
$("chat-bg-preset").onclick();   // live onclick (async; fire-and-forget, POST captured synchronously-ish)
await new Promise((r) => setTimeout(r, 0));
check("preset -> chatBg.url becomes the Baize preset URL",
  api.getChatBg().url === api.CHAT_BG_PRESET_URL, "url=" + api.getChatBg().url);
check("preset -> POST api/chat-bg carries that url", POSTS.some((p) => p.url === api.CHAT_BG_PRESET_URL), JSON.stringify(POSTS));
check("preset -> #chat paints the Baize image", String($("chat").style.backgroundImage).includes("baize-portrait.png"));

console.log("\n=== E. clear button empties the background (the exact user-named action) ===");
POSTS.length = 0;
$("chat-bg-clear").onclick();
await new Promise((r) => setTimeout(r, 0));
check("clear -> chatBg.url is empty", api.getChatBg().url === "", "url=" + api.getChatBg().url);
check("clear -> POST api/chat-bg with empty url", POSTS.some((p) => p.url === ""), JSON.stringify(POSTS));
check("clear -> #chat background-image cleared", String($("chat").style.backgroundImage) === "");

console.log("\n=== F. dim SWITCH toggles the overlay (drives the real aria-checked source) ===");
// The dim toggle is driven by its own aria-checked (initialised at bind time from chatBg.dim),
// NOT by setChatBg - so we test the actual button, clicking twice to prove a real back-and-forth.
{
  // First, paint a known url with dim ON so the url is present in the style.
  api.setChatBg("/data/generated/images/bg/baize-portrait.png", true);
  api.applyChatBackground();
  const dim = $("chat-bg-dim");
  // Force the switch into its dimmed (true) state to make the start deterministic, independent of
  // whatever the boot flow left on it.
  if (dim.getAttribute("aria-checked") !== "true") dim.onclick();   // ensure aria-checked == true now
  await new Promise((r) => setTimeout(r, 0));
  check("dim switch starts aria-checked=true after normalising", dim.getAttribute("aria-checked") === "true", dim.getAttribute("aria-checked"));
  dim.onclick();   // -> turn dim OFF (aria-checked false)
  await new Promise((r) => setTimeout(r, 0));
  check("after 1 click -> chatBg.dim false (overlay removed)", api.getChatBg().dim === false, JSON.stringify(api.getChatBg()));
  check("after 1 click -> url still painted but NO gradient", String($("chat").style.backgroundImage).includes("baize-portrait.png") && !/linear-gradient/.test(String($("chat").style.backgroundImage)), String($("chat").style.backgroundImage));
  dim.onclick();   // -> back to dim ON
  await new Promise((r) => setTimeout(r, 0));
  check("after 2 clicks -> chatBg.dim true again (toggles back)", api.getChatBg().dim === true, JSON.stringify(api.getChatBg()));
  check("after 2 clicks -> url AND gradient both present again", String($("chat").style.backgroundImage).includes("baize-portrait.png") && /linear-gradient/.test(String($("chat").style.backgroundImage)), String($("chat").style.backgroundImage));
}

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

console.log("\nRESULT: " + (FAILURES.length === 0 ? "ALL PASS" : "FAILURES: " + FAILURES.join(", ")));
process.exit(FAILURES.length === 0 ? 0 : 1);
