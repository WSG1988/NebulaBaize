/* 选项1 card-render gate (grab-closure, pure stdlib). proposeBlock/renderFenced/codeBlock are
   grabbed VERBATIM from app.js and driven with the free vars injected (esc/inline/t/icon/hl stubbed
   -- inline lives in app_utils.js with its own tests; here we only assert proposeBlock ROUTES each
   entry THROUGH inline, i.e. entries get formatted, not that inline itself is correct).

   Contracts proved:
     P1 a propose-* fence yields a .propose-card container (NOT a code-block <pre><code> body);
     P2 the card title is the i18n label t("propose.<kind>"), not the raw fence lang;
     P3 each `- entry` becomes one <li> with the leading dash stripped, and the entry text is run
        through inline() (stub formats `code`/`**bold**` -> <code>/<strong>, proving the routing);
     P4 the raw fence text (leading '- ' bullets intact) is preserved in a hidden <pre> so the
        existing [data-code-copy] handler (reads .st-code pre textContent) copies the untouched orig;
     P5 the three kinds map to three DISTINCT titles;
     P6 a non-propose lang still renders a code block (routing is propose-* ONLY, no over-capture).
   DECOY: renderFenced that always codeBlock -> no .propose-card (the routing is load-bearing).
   Run: node tests/test_propose_card.mjs (0=green). */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(__dirname, "..", "serve", "web", "app.js"), "utf8").replace(/\r\n/g, "\n");

const FAIL = [];
const ok = (c, m) => { if (c) console.log("  ok:", m); else { console.log("  FAIL:", m); FAIL.push(m); } };

function grab(name) {
  const di = src.indexOf("function " + name + "(");
  if (di < 0) return null;
  let bi = src.indexOf("{", di), d = 0, end = -1;
  for (let j = bi; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}") { d--; if (d === 0) { end = j; break; } } }
  return src.slice(di, end + 1);
}

const RF = grab("renderFenced"), PB = grab("proposeBlock"), CB = grab("codeBlock");
ok(!!RF && !!PB && !!CB, "grabbed renderFenced/proposeBlock/codeBlock");

const LABELS = { "propose.rules": "沉淀工作规则", "propose.knowledge": "沉淀知识库", "propose.experience": "沉淀经验", "ctx.copy.code": "copy" };
const STUBS = {
  esc: (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
  // stub inline: formats `code` and **bold** -- presence in the output proves proposeBlock routed the entry through inline()
  inline: (s) => String(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"),
  t: (k) => LABELS[k] || k,
  icon: () => "",
  hl: (c) => String(c),
};

// Build renderFenced with proposeBlock+codeBlock in the same closure, free vars injected.
function makeRenderer(decoy) {
  const body = decoy
    ? `${CB}\n${PB}\nfunction renderFenced(lang, code){ return codeBlock(String(lang||"").trim(), code); }`
    : `${CB}\n${PB}\n${RF}`;
  const f = new Function("esc", "inline", "t", "icon", "hl",
    `"use strict";\n${body}\nreturn renderFenced;`);
  return f(STUBS.esc, STUBS.inline, STUBS.t, STUBS.icon, STUBS.hl);
}

(async () => {
  const rf = makeRenderer(false);
  const html = rf("propose-rules", "- 条目甲：跨任务可复用的约定\n- 条目乙：含 `code` 与 **bold** 的条目");

  // P1 card container, not a code-block body
  ok(/class="st-code propose-card"/.test(html), "P1 propose-rules -> .propose-card container");
  ok(!/<pre><code>/.test(html), "P1 content NOT wrapped as a code-block <pre><code>");

  // P2 title = i18n label
  ok(/propose-card__title[^>]*>[^<]*沉淀工作规则/.test(html), "P2 title is the i18n label (not 'propose-rules')");

  // P3 two entries -> two li, dash stripped, entry routed through inline() (stub formatted)
  const liCount = (html.match(/<li class="propose-card__li">/g) || []).length;
  ok(liCount === 2, "P3 two entries render as two <li> (" + liCount + ")");
  ok(html.includes("条目甲：跨任务可复用的约定"), "P3 entry 甲 text inside an li");
  ok(!/<li class="propose-card__li">- /.test(html), "P3 leading bullet dash stripped");
  ok(/<code>code<\/code>/.test(html) && /<strong>bold<\/strong>/.test(html),
     "P3 entry routed through inline() -> `code`/**bold** formatted");

  // P4 raw fence text preserved (bullets intact) in a hidden pre for the copy handler
  const rawM = html.match(/<pre class="propose-card__raw" hidden>([\s\S]*?)<\/pre>/);
  ok(!!rawM, "P4 a hidden raw <pre> exists for copy");
  ok(rawM && rawM[1].includes("- 条目甲") && rawM[1].includes("- 条目乙"),
     "P4 raw <pre> preserves the original '- ' bullets (copy = untouched original)");

  // P5 three kinds -> three DISTINCT titles, all cards
  const titles = {};
  for (const k of ["rules", "knowledge", "experience"]) {
    const h = rf("propose-" + k, "- x");
    const tm = h.match(/propose-card__title[^>]*>([^<]*)</);
    titles[k] = tm ? tm[1] : "(none)";
    ok(/class="st-code propose-card"/.test(h), "P5 propose-" + k + " -> .propose-card");
  }
  ok(new Set(Object.values(titles)).size === 3, "P5 three kinds -> three DISTINCT titles: " + JSON.stringify(Object.values(titles)));

  // P6 a non-propose lang still renders a code block (no over-capture)
  const codeHtml = rf("python", "print(1)");
  ok(/<pre><code>/.test(codeHtml) && !/propose-card/.test(codeHtml), "P6 non-propose lang -> code block (not a card)");

  // DECOY: always-codeBlock -> no .propose-card (card routing load-bearing)
  const rfD = makeRenderer(true);
  const hD = rfD("propose-rules", "- 条目甲\n- 条目乙");
  ok(!/propose-card/.test(hD), "DECOY: always-codeBlock yields NO .propose-card (routing load-bearing)");
  ok(/<pre><code>/.test(hD), "DECOY: block fell back to a code block");

  console.log("\nPROPOSE-CARD:", FAIL.length ? "FAIL " + JSON.stringify(FAIL) : "ALL GREEN");
  process.exit(FAIL.length ? 1 : 0);
})();
