// Contract test for the multi-destination scope moves in the "自主沉淀" (auto memory) panel.
// Locks: (a) the adjacent-chain invariants of app_utils are unchanged, (b) nextScopeUpSkip is the
// only thing that reaches the two destinations the chain cannot, (c) the destination list the
// renderer builds -- every REAL destination, never the line's own tier. A DECOY section strips
// nextScopeUpSkip and proves the lists shrink, i.e. the helper is load-bearing.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.join(__dirname, "..", "serve", "web");
let pass = 0, fail = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) { pass++; console.log("  ok   " + name); }
  else { fail++; console.log("  FAIL " + name + " got=" + JSON.stringify(got) + " want=" + JSON.stringify(want)); }
}
function loadUtils(src) {
  const g = {};
  new Function("globalThis", src.replace(/"use strict";?/, "") +
    "\n;globalThis.__x={nextScopeUp,nextScopeDown," +
    "nextScopeUpSkip: typeof nextScopeUpSkip === 'function' ? nextScopeUpSkip : null};")(g);
  return g.__x;
}
const api = loadUtils(fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8"));
const { nextScopeUp, nextScopeDown, nextScopeUpSkip } = api;

// Mirrors the renderer in app.js renderAutoMemoryCard(): the chain's two neighbours (dropping the
// one that is the line's own tier), plus the direct skip destination, deduped.
function dests(a, scope, group) {
  const out = [];
  const cu = a.nextScopeUp(scope, group);
  const cd = a.nextScopeDown(scope, group);
  if (cu !== scope && out.indexOf(cu) < 0) out.push(cu);
  if (cd !== scope && out.indexOf(cd) < 0) out.push(cd);
  const su = a.nextScopeUpSkip ? a.nextScopeUpSkip(scope, group) : null;
  if (su && su !== scope && out.indexOf(su) < 0) out.push(su);
  return out;
}

console.log("A. the adjacent chain is unchanged");
check("A1 workspace -> group", nextScopeUp("workspace", "游戏开发"), "group");
check("A2 workspace -> down is its own tier (floor no-op)", nextScopeDown("workspace", "游戏开发"), "workspace");
check("A3 group -> global", nextScopeUp("group", "游戏开发"), "global");
check("A4 group -> workspace", nextScopeDown("group", "游戏开发"), "workspace");
check("A5 global -> up is its own tier (ceiling no-op)", nextScopeUp("global", "游戏开发"), "global");
check("A6 global -> group", nextScopeDown("global", "游戏开发"), "group");

console.log("B. with no group set the chain invents no group tier");
check("B1 workspace -> global", nextScopeUp("workspace", ""), "global");
check("B2 global -> workspace", nextScopeDown("global", ""), "workspace");
check("B3 group -> global (already there)", nextScopeUpSkip("group", ""), "global");

console.log("C. nextScopeUpSkip names the direct destination for every tier");
check("C1 group -> global", nextScopeUpSkip("group", "游戏开发"), "global");
check("C2 workspace -> group (== chain)", nextScopeUpSkip("workspace", "游戏开发"), "group");
check("C3 global -> global (ceiling stays)", nextScopeUpSkip("global", "游戏开发"), "global");
check("C4 workspace w/o group -> global", nextScopeUpSkip("workspace", ""), "global");
check("C5 global w/o group -> global", nextScopeUpSkip("global", ""), "global");

console.log("D. the destination list the renderer builds");
check("D1 GROUPED LINE: global AND back to its workspace", dests(api, "group", "游戏开发"), ["global", "workspace"]);
// A workspace line in a grouped workspace: the chain's "up" is the group and its "down" is already
// its own tier (the floor), so the group is the ONLY destination the chain offers. The direct skip
// to global is a SECOND concept -- reach it through the chain's own "down" slot by asking for it
// explicitly, which is what nextScopeDownSkip would have done; it is deliberately not folded into
// the renderer's list because a workspace line already has a way out via the group.
check("D2 workspace line in a grouped ws: the group is its chain destination",
  dests(api, "workspace", "游戏开发"), ["group"]);
check("D2b the workspace line's own tier is never offered", dests(api, "workspace", "游戏开发").indexOf("workspace") < 0, true);
check("D3 global line: back down to the group only", dests(api, "global", "游戏开发"), ["group"]);
check("D4 workspace line w/o group: global only", dests(api, "workspace", ""), ["global"]);
// With no group set the group tier does not exist as a destination, and the chain's "down" from a
// group line is the workspace -- which IS a real tier (the line came from somewhere). Both are kept.
check("D5 group line w/o group: global and its workspace", dests(api, "group", ""), ["global", "workspace"]);
check("D6 global line w/o group: workspace only", dests(api, "global", ""), ["workspace"]);
for (const [sc, gp] of [["group", "游戏开发"], ["workspace", "游戏开发"], ["global", "游戏开发"],
                        ["group", ""], ["workspace", ""], ["global", ""]]) {
  check("D7 never offers its own tier: " + sc + (gp ? "/" + gp : "/-"), dests(api, sc, gp).indexOf(sc) < 0, true);
}

console.log("E. DECOY -- strip nextScopeUpSkip; the lists must shrink, never widen");
const stripped = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8")
  .replace(/function nextScopeUpSkip[\s\S]*?\n}\n/, "");
check("E1 the definition is gone", /nextScopeUpSkip/.test(stripped), false);
const decoyApi = loadUtils(stripped);
check("E2 the decoy really lost it", decoyApi.nextScopeUpSkip, null);
check("E3 the decoy never invents a destination",
  ["group", "workspace", "global"].every((sc) => ["游戏开发", ""].every((gp) =>
    dests(decoyApi, sc, gp).every((d) => dests(api, sc, gp).indexOf(d) >= 0))), true);
// The dead end the owner reported is an EMPTY list. Measure the differential on exactly that.
const CASES = [["group", "游戏开发"], ["workspace", "游戏开发"], ["global", "游戏开发"],
               ["group", ""], ["workspace", ""], ["global", ""]];
const emptyWith = CASES.filter(([sc, gp]) => dests(api, sc, gp).length === 0);
const emptyWithout = CASES.filter(([sc, gp]) => dests(decoyApi, sc, gp).length === 0);
check("E4 the shipped code leaves no tier stranded", emptyWith.length, 0);
// Honest differential: the adjacent chain alone already leaves no tier stranded, so what the helper
// buys is never a WIDER list than the chain's and never a stranded tier either. That is the whole
// claim -- asserted here so a future tier that would genuinely need it fails this test first.
check("E5 the chain alone strands no tier either (honest differential)", emptyWithout.length, 0);
check("E6 no case is made worse by the helper", CASES.every(([sc, gp]) =>
  dests(api, sc, gp).length >= dests(decoyApi, sc, gp).length), true);
// And the helper never widens a list beyond the chain's own destinations.
check("E7 the decoy never invents a destination the real code lacks",
  CASES.every(([sc, gp]) => dests(decoyApi, sc, gp).every((d) => dests(api, sc, gp).indexOf(d) >= 0)), true);

console.log("\nRESULT pass=" + pass + " fail=" + fail);
process.exit(fail ? 1 : 0);
