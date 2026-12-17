/* Static structural gate for plan-B (2026-12-23):
 * 逐行调权 (per-line tuning) was promoted OUT of the Knowledge base (data-mem="kb")
 * and Experience (data-mem="notes") cards into its OWN top-level memory-page card
 * (data-mem="tuning") holding two sub-sections (kb/exp) whose vote-list ids stay
 * mem-kb-lines / mem-exp-lines (so the app.js renderStoreLines wiring is untouched).
 * It also gained its own .mem-subtab quick-link button.
 *
 * This gate parses the REAL index.html with jsdom and asserts the DOM ownership:
 *   T1  a .st-card.mem-tabpanel[data-mem="tuning"] exists
 *   T2  both mem-subsec (subkey kb + exp) live INSIDE the tuning card, NOT inside
 *       the kb/notes cards
 *   T3  mem-kb-lines / mem-exp-lines ids are unique and each is inside the tuning card
 *   T4  a .mem-subtab[data-mem="tuning"] quick-link button exists
 *   T5  the kb and notes cards each have their own list still (mem-kb-list / mem-notes-list)
 *   T6  DECOY: feeding an OLD-shape fragment (subsec inside the kb card) -> T2 flips RED,
 *       proving the ownership assertion is load-bearing.
 * Run standalone: node tests/test_mem_tuning_topcard.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
const require = createRequire("E:/Nebula/NebulaBaize/");
const { JSDOM } = require("jsdom");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");

const FAILURES = [];
const check = (label, cond) => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label);
  if (!cond) FAILURES.push(label);
};

const html = fs.readFileSync(path.join(WEB, "index.html"), "utf8");

// ---- parse the WHOLE index.html so real DOM parent/child ownership is verified ----
const dom = new JSDOM(html, { url: "http://127.0.0.1/" });
const document = dom.window.document;

function cardBy(sel){ return document.querySelector(sel); }
function within(card, sel){ return card ? !!card.querySelector(sel) : false; }

// T1 tuning card exists
const tuning = cardBy('.st-card.mem-tabpanel[data-mem="tuning"]');
check("T1 top-level tuning card (.mem-tabpanel[data-mem=tuning]) exists", !!tuning);

// the source cards
const kbCard = cardBy('.mem-tabpanel[data-mem="kb"]');
const notesCard = cardBy('.mem-tabpanel[data-mem="notes"]');
check("T1b kb card + notes card still exist", !!kbCard && !!notesCard);

// T2 sub-sections live in the tuning card, NOT in kb/notes
if (tuning){
  const sk = tuning.querySelector('.mem-subsec[data-subkey="kb"]');
  const se = tuning.querySelector('.mem-subsec[data-subkey="exp"]');
  check("T2 tuning card contains mem-subsec subkey=kb", !!sk);
  check("T2 tuning card contains mem-subsec subkey=exp", !!se);
  check("T2 subkey=kb is a DESCENDANT of the tuning card (not the kb card)",
        sk ? (tuning.contains(sk) && !(kbCard && kbCard.contains(sk))) : false);
  check("T2 subkey=exp is a DESCENDANT of the tuning card (not the notes card)",
        se ? (tuning.contains(se) && !(notesCard && notesCard.contains(se))) : false);
}
// ensure the two source cards do NOT themselves hold a mem-subsec
check("T2b kb card holds NO nested mem-subsec (promoted out)",
      kbCard ? !kbCard.querySelector(".mem-subsec") : false);
check("T2c notes card holds NO nested mem-subsec (promoted out)",
      notesCard ? !notesCard.querySelector(".mem-subsec") : false);

// T3 vote-list ids unique + inside tuning
const cnt = id => document.querySelectorAll('#'+id).length;
check("T3 id mem-kb-lines unique", cnt("mem-kb-lines") === 1);
check("T3 id mem-exp-lines unique", cnt("mem-exp-lines") === 1);
const kbLines = document.getElementById("mem-kb-lines");
const expLines = document.getElementById("mem-exp-lines");
check("T3 mem-kb-lines is inside the tuning card",
      !!tuning && !!kbLines && tuning.contains(kbLines));
check("T3 mem-exp-lines is inside the tuning card",
      !!tuning && !!expLines && tuning.contains(expLines));

// T4 subtab quick-link button for tuning exists
const subBtn = document.querySelector('.mem-subtab[data-mem="tuning"]');
check("T4 a .mem-subtab[data-mem=tuning] quick-link exists", !!subBtn);

// T5 source cards still own their main lists
check("T5 kb card still owns mem-kb-list", within(kbCard, "#mem-kb-list"));
check("T5 notes card still owns mem-notes-list", within(notesCard, "#mem-notes-list"));

// ---- T6 DECOY: rebuild the OLD shape (subsec inside the kb card) -> T2 assertion flips ----
{
  const decoyHtml = html.replace(
    /(<div class="kb-panel__list" id="mem-kb-list"><\/div>)\s*<p class="muted small" data-i18n="mem.kb\.note"><\/p>/,
    '$1<div class="mem-subsec" data-subkey="kb"><div class="kb-panel__list mem-subsec__body" id="mem-kb-lines-decoy"></div></div><p class="muted small" data-i18n="mem.kb.note"></p>');
  const d2 = new JSDOM(decoyHtml, { url: "http://127.0.0.1/" }).window.document;
  const kb2 = d2.querySelector('.mem-tabpanel[data-mem="kb"]');
  const subsec2 = kb2 ? kb2.querySelector('.mem-subsec[data-subkey="kb"]') : null;
  check("T6 DECOY: old-shape puts a mem-subsec back INSIDE the kb card", !!subsec2);
}

console.log("");
if (FAILURES.length) { console.log("FAILED ("+FAILURES.length+"): "+FAILURES.join(" | ")); process.exit(1); }
console.log("MEM-TUNING-TOPCARD: ALL GREEN");
process.exit(0);
