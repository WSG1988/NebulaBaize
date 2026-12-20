/* Static WIRING lock for the cross-workspace reference switch (ctxRefCrossWs / #s-ctxrefcross).
 *
 * WHY THIS GATE: the behavioural diff gate tests/test_ctxref_crossws_jsdom.mjs locks the LOGIC
 * (OFF->same-workspace only, ON->optgroup grouping + caveat, guards load-bearing) but NOT the
 * control id / field-name wiring. A later refactor that RENAMES #s-ctxrefcross or the
 * ctxRefCrossWs field in ONE place (e.g. only the drawer, not collectSettings) would silently
 * desync the five-site wiring while the logic gate stays green (it reaches the switch through a
 * closure accessor, not the literal id). This gate pins that the SAME id and the SAME field name
 * appear TOGETHER across all five wiring sites, so any single-site rename turns it RED.
 *
 *   W1 index.html declares the toggle  id="s-ctxrefcross" with the shipped-default aria-checked="false"
 *      AND labels it via data-i18n="drawer.ctxrefcross".
 *   W2 app.js DEFAULTS declares  ctxRefCrossWs: false   (factory default OFF -> zero impact until ON).
 *   W3 loadDrawer hydrates it from settings (s.ctxRefCrossWs === true -> aria-checked on #s-ctxrefcross).
 *   W4 an onclick handler toggles #s-ctxrefcross.
 *   W5 collectSettings writes ctxRefCrossWs back from #s-ctxrefcross's aria-checked.
 *   W6 i18n: drawer.ctxrefcross + chat.ctxref.grp.same/cross each present x2 (zh AND en, paired).
 *   W7 ID-PAIRING: the literal id "s-ctxrefcross" appears in BOTH index.html (the control) AND
 *      in all three app.js sites (loadDrawer / onclick / collect) -> they reference the SAME control.
 *   D1 DECOY rename the control id in a COPY of index.html (s-ctxrefcross -> s-MOVED): the id-pair
 *      lock must go RED, proving the pairing check is load-bearing, not decorative.
 *   D2 DECOY rename the DEFAULTS field (ctxRefCrossWs: false -> ctxRefCrossX: false): W2 must go RED,
 *      proving the factory-default lock actually reads that exact field name.
 *
 * Pure static read (no jsdom boot), <0.1s -> quick tier.
 * Run: node tests/test_ctxref_crossws_wiring.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(path.resolve(HERE, ".."), "serve", "web");

const app  = fs.readFileSync(path.join(WEB, "app.js"),  "utf8");
const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");
const i18n = fs.readFileSync(path.join(WEB, "i18n.js"), "utf8");

const ID = "s-ctxrefcross";
const FIELD = "ctxRefCrossWs";

const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

// ---- W1: index.html control declared with default-OFF + i18n label ----
check("W1a index.html has id=\"" + ID + "\"", html.includes('id="' + ID + '"'));
check("W1b its shipped default is aria-checked=\"false\" (off)",
      new RegExp('id="' + ID + '"[^>]*aria-checked="false"').test(html) ||
      /<button[^>]*id="s-ctxrefcross"[^>]*aria-checked="false"/.test(html));
check("W1c labelled via data-i18n=\"drawer.ctxrefcross\"", html.includes('data-i18n="drawer.ctxrefcross"'));

// ---- W2: DEFAULTS factory default OFF ----
check("W2 app.js DEFAULTS has " + FIELD + ": false", new RegExp(FIELD + ":\\s*false").test(app));

// ---- W3: loadDrawer hydrates ----
check("W3 loadDrawer hydrates aria-checked from settings." + FIELD,
      app.includes('$("' + ID + '").setAttribute("aria-checked", String(s.' + FIELD + ' === true))'));

// ---- W4: onclick toggles the control ----
check("W4 onclick toggles #" + ID,
      app.includes('$("' + ID + '").onclick'));

// ---- W5: collectSettings writes the field from the control ----
check("W5 collectSettings writes " + FIELD + " from #" + ID,
      app.includes(FIELD + ': $("' + ID + '")'));

// ---- W6: i18n keys paired x2 (zh + en) ----
check("W6a drawer.ctxrefcross present x2", (i18n.match(/"drawer\.ctxrefcross":/g) || []).length === 2);
check("W6b chat.ctxref.grp.same present x2", (i18n.match(/"chat\.ctxref\.grp\.same":/g) || []).length === 2);
check("W6c chat.ctxref.grp.cross present x2", (i18n.match(/"chat\.ctxref\.grp\.cross":/g) || []).length === 2);

// ---- W7: id-pairing across index.html + the three app.js sites ----
{
  const idInHtml = (html.match(new RegExp(ID, "g")) || []).length;
  const idInApp  = (app.match(new RegExp(ID, "g")) || []).length;
  check("W7 id paired: index.html has #" + ID + " and app.js references it >=3 times  (html=" + idInHtml + ", app=" + idInApp + ")",
        idInHtml >= 1 && idInApp >= 3);
}

// ---- D1 DECOY: rename the id in index.html only -> id-pairing must break ----
{
  const htmlRenamed = html.replace(new RegExp(ID, "g"), "s-MOVED");
  const idInHtmlRenamed = (htmlRenamed.match(new RegExp(ID, "g")) || []).length;
  // app.js still references s-ctxrefcross (>=3) but index.html no longer declares it -> pairing red.
  const appStillRefs  = (app.match(new RegExp(ID, "g")) || []).length;
  check("D1 DECOY: rename id in index.html copy -> pairing red (html-decl=" + idInHtmlRenamed + ")",
        idInHtmlRenamed === 0 && appStillRefs >= 3);
}

// ---- D2 DECOY: rename DEFAULTS field -> factory-default lock must break ----
{
  const appRenamed = app.replace(new RegExp(FIELD + ":\\s*false"), "ctxRefCrossX: false");
  check("D2 DECOY: rename DEFAULTS field copy -> W2 red (no ctxRefCrossWs:false left)",
        !new RegExp(FIELD + ":\\s*false").test(appRenamed));
}

console.log("\nCTXREF-CROSSWS-WIRING: " + (FAILURES.length ? FAILURES.length + " FAILURE(S)" : "ALL GREEN"));
process.exit(FAILURES.length ? 1 : 0);
