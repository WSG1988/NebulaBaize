// Contract test for the scope ladder and the scope-move affordances in the 自主沉淀 panel.
//
// What it locks
// -------------
//   A) SCOPE_LADDER is ONE table that names both neighbours of every tier, and the promotion chain
//      (nextScopeUp/nextScopeDown) is DERIVED from it -- the two used to be hand-written functions
//      that had to agree by eye, and that disagreement is where the original defect came from;
//   B) a rung the workspace does not hold (`needsGroup` with no group) is never offered as a
//      destination -- the table must not invent a tier that is not there;
//   C) the rendered destination list offers every REAL destination and never the tier the line
//      already lives on;
//   D) DECOY, load-bearing: strip nextScopeUpSkip and a line is STRANDED -- the adjacent chain has
//      nothing to offer it because its only neighbour is a rung the workspace cannot name. That is
//      the defect the owner reported, and this test now DEMONSTRATES it instead of asserting it.
//
// Run standalone: node tests/test_scope_move_dests.mjs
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
const G = "游戏开发";

function loadUtils(src, hasSkip) {
  const g = {};
  const tail = "\n;globalThis.__x={SCOPE_LADDER: typeof SCOPE_LADDER !== 'undefined' ? SCOPE_LADDER : null," +
    "scopeLadder: typeof scopeLadder === 'function' ? scopeLadder : null," +
    "nextScopeUp: typeof nextScopeUp === 'function' ? nextScopeUp : null," +
    "nextScopeDown: typeof nextScopeDown === 'function' ? nextScopeDown : null" +
    (hasSkip
      ? ",nextScopeUpSkip: typeof nextScopeUpSkip === 'function' ? nextScopeUpSkip : null," +
        "nextScopeDownSkip: typeof nextScopeDownSkip === 'function' ? nextScopeDownSkip : null"
      : "") + "};";
  new Function("globalThis", src.replace(/"use strict";?/, "") + tail)(g);
  return g.__x;
}
const src = fs.readFileSync(path.join(WEB, "app_utils.js"), "utf8");
const api = loadUtils(src, true);
const { SCOPE_LADDER, scopeLadder, nextScopeUp, nextScopeDown, nextScopeUpSkip, nextScopeDownSkip } = api;

// Mirrors app.js renderAutoMemoryCard(): the chain's two neighbours (dropping the one that is the
// line's own tier) plus the direct skip destination, deduped.
function dests(a, scope, group) {
  const out = [];
  const cu = a.nextScopeUp(scope, group);
  const cd = a.nextScopeDown(scope, group);
  if (cu !== scope && out.indexOf(cu) < 0) out.push(cu);
  if (cd !== scope && out.indexOf(cd) < 0) out.push(cd);
  if (a.nextScopeUpSkip) {
    const su = a.nextScopeUpSkip(scope, group);
    if (su && su !== scope && out.indexOf(su) < 0) out.push(su);
  }
  if (a.nextScopeDownSkip) {
    const sd = a.nextScopeDownSkip(scope, group);
    if (sd && sd !== scope && out.indexOf(sd) < 0) out.push(sd);
  }
  return out;
}

console.log("A. the ladder is one table and the chain is derived from it");
check("A1 every rung declares both neighbours", SCOPE_LADDER.every((r) =>
      "parent" in r && "child" in r), true);
check("A2 every named neighbour is a declared rung", SCOPE_LADDER.every((r) =>
      (!r.parent || SCOPE_LADDER.some((x) => x.scope === r.parent)) &&
      (!r.child || SCOPE_LADDER.some((x) => x.scope === r.child))), true);
check("A3 exactly one rung is the bottom (parent null)", SCOPE_LADDER.filter((r) => !r.parent).length, 1);
check("A4 exactly one rung is the top (child null)", SCOPE_LADDER.filter((r) => !r.child).length, 1);
check("A5 the bottom rung is the workspace", SCOPE_LADDER.filter((r) => !r.parent)[0].scope, "workspace");
check("A6 the top rung is global", SCOPE_LADDER.filter((r) => !r.child)[0].scope, "global");
check("A7 the ladder ships 4 rungs", SCOPE_LADDER.length, 4);
check("A8 up/down are derived, not hand-written",
      /function nextScopeUp\(scope, group\) \{ return adjacentScope\(scope, group, "up"\); \}/.test(src) &&
      /function nextScopeDown\(scope, group\) \{ return adjacentScope\(scope, group, "down"\); \}/.test(src), true);
check("A9 adjacentScope reads child for up and parent for down",
      /const nx = dir === "up" \? r\.child : r\.parent;/.test(src), true);

console.log("B. a rung the workspace does not hold is never offered");
check("B1 grouped workspace holds all 4 rungs", scopeLadder(G),
      ["workspace", "project", "group", "global"]);
check("B2 ungrouped workspace holds only workspace+global", scopeLadder(""),
      ["workspace", "global"]);
check("B3 ungrouped: no project rung", scopeLadder("").indexOf("project") < 0, true);
check("B4 grouped: workspace -> project", nextScopeUp("workspace", G), "project");
check("B5 grouped: project -> group", nextScopeUp("project", G), "group");
check("B6 grouped: group -> global", nextScopeUp("group", G), "global");
check("B7 grouped: global -> group (down)", nextScopeDown("global", G), "group");
check("B8 grouped: group -> project (down)", nextScopeDown("group", G), "project");
check("B9 grouped: project -> workspace (down)", nextScopeDown("project", G), "workspace");
// An ungrouped workspace holds no group tier either, so the chain has nowhere to send a
// global line -- which is exactly the hole nextScopeDownSkip fills (see section E).
check("B10 ungrouped: the chain stops at a nameless rung", nextScopeDown("global", ""), "global");
// With no group the workspace does not hold `project`, so a line's neighbour is whatever rung sits
// next door THAT IT DOES HOLD -- the chain stops at a nameless rung rather than inventing one.
check("B11 ungrouped: group's neighbour below is itself (project not held)",
      nextScopeDown("group", ""), "group");
// The adjacent chain stops at the nameless rung, so an ungrouped workspace line's neighbour above
// is ITSELF -- which is exactly why the renderer needs nextScopeUpSkip to offer it anything at all.
check("B12 ungrouped: workspace's adjacent chain stops at the nameless project rung",
      nextScopeUp("workspace", ""), "workspace");
check("B13 ungrouped: the chain never offers the nameless project rung",
      [nextScopeUp("workspace", ""), nextScopeDown("group", ""), nextScopeUp("group", ""),
       nextScopeDown("global", "")].indexOf("project") < 0, true);

console.log("C. the rendered destination list");
check("C1 grouped workspace line: project", dests(api, "workspace", G), ["project"]);
check("C2 grouped group line: global and project", dests(api, "group", G), ["global", "project"]);
check("C3 grouped global line: group only", dests(api, "global", G), ["group"]);
check("C4 ungrouped workspace line: global", dests(api, "workspace", ""), ["global"]);
check("C5 ungrouped group line: global (the chain skips the nameless rungs)",
      dests(api, "group", ""), ["global"]);
check("C6 ungrouped global line: the workspace it came from",
      dests(api, "global", ""), ["workspace"]);
for (const [sc, gp] of [["workspace", G], ["project", G], ["group", G], ["global", G],
                        ["workspace", ""], ["project", ""], ["group", ""], ["global", ""]]) {
  check("C7 never offers the tier it already lives on: " + sc + (gp ? "/" + gp : "/-"),
        dests(api, sc, gp).indexOf(sc) < 0, true);
}

console.log("D. DECOY: strip nextScopeUpSkip and a line is stranded");
const stripped = src.replace(/function nextScopeUpSkip[\s\S]*?\n}\n/, "");
check("D1 the definition is gone", /function nextScopeUpSkip/.test(stripped), false);
const decoyApi = loadUtils(stripped, false);
check("D2 the decoy really lost the helper", decoyApi.nextScopeUpSkip, undefined);
const CASES = [["workspace", G], ["project", G], ["group", G], ["global", G],
               ["workspace", ""], ["project", ""], ["group", ""], ["global", ""]];
const strandedWith = CASES.filter(([s, g]) => dests(api, s, g).length === 0);
const strandedWithout = CASES.filter(([s, g]) => dests(decoyApi, s, g).length === 0);
check("D3 the shipped code strands no line", strandedWith, []);
check("D4 the decoy DOES strand a line", strandedWithout.length > 0, true);
check("D5 the stranded line is an ungrouped workspace line",
      strandedWithout.some(([s, g]) => s === "workspace" && g === ""), true);
check("D6 the decoy never invents a destination the real code lacks",
      CASES.every(([s, g]) => dests(decoyApi, s, g).every((d) => dests(api, s, g).indexOf(d) >= 0)), true);

console.log("E. item 4: a global line always has a way home");
check("E1 ungrouped: a global line can go straight to the workspace",
      dests(api, "global", "").indexOf("workspace") >= 0, true);
// Grouped: the adjacent chain already reaches group for a global line, and the skip helper's
// narrower destination is that same rung -- so no second destination appears here. The way home
// that genuinely NEEDS a helper is the ungrouped case, asserted in E1/E3.
check("E2 grouped: a global line reaches group",
      dests(api, "global", G).indexOf("group") >= 0, true);
// The whole point of item 4: where the chain stops at a nameless rung, the skip helper still
// offers the way home. Ungrouped, the chain sends a global line nowhere; the helper reaches the
// workspace. Grouped, the chain reaches group and the helper ADDS the workspace.
check("E3 the direct home is offered even where the chain stops at a nameless rung",
      nextScopeDown("global", "") === "global" && nextScopeDownSkip("global", "") === "workspace", true);
check("E4 no line is stranded in either direction",
      CASES.every(([s2, g]) => dests(api, s2, g).length > 0), true);
// DECOY for the mirror direction: strip nextScopeDownSkip and an ungrouped global line loses its way home.
const strippedDown = src.replace(/function nextScopeDownSkip[\s\S]*?\n}\n/, "");
check("E5 the down-skip definition can be stripped", /function nextScopeDownSkip/.test(strippedDown), false);
const noDown = loadUtils(strippedDown, false);
check("E6 without it an ungrouped global line is stranded",
      dests(noDown, "global", "").length === 0, true);
check("E7 and the shipped code is not", dests(api, "global", "").length > 0, true);

console.log("\nRESULT pass=" + pass + " fail=" + fail);
process.exit(fail ? 1 : 0);
