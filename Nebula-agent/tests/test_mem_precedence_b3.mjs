// B3 注入顺序固化（工作区 > 组 > 全局）契约门禁（grab-closure，2026-12-19）。
// _computeWorkspaceSystem 已按 global->group->workspace 顺序拼接三套 rules（最具体最后注入）。
// B3 要的是「显式」冲突仲裁：≥2 层 rules 共存时产一句声明「冲突以 winner(最具体层) 为准、上层已被覆盖」，
// 单层无冲突则返回 ""（零冗余）。memPrecedenceNote 是纯函数（零 free-var），grab-closure 直接 new Function 跑。
//
// 关键差分（单变量翻转即翻红，证决策非装饰）：
//   P1 仅 1 层（只 ws）          -> ""（单层不注入；零冗余 load-bearing）
//   P2 global+ws                 -> 有声明、winner=本工作区、含「已被…规则覆盖」
//   P3 global+group+ws           -> winner=本工作区、losers 含全局与组
//   P4 global+group(无 ws)       -> winner=组·X（无工作区时组覆盖全局，最具体仍胜出）
//   P5 组带 label                -> 文案含「组·游戏开发」
//   P6 组无 label                -> 文案兜底含「组」（不误判成无组）
//   P7 优先级方向：winner 永远是最具体层，绝不反向（ws 在场 ws 赢、无 ws 组赢、都无只剩全局则不注入）
//   DECOY：删掉 tiers.length<2 守卫行 -> 单层也注入 -> P1 翻红（证「单层零冗余」是 load-bearing 决策）
//   S1 static：调用点确实把当前实际存在的三套 rules 的 has-flags 传进去（按真实状态产声明）
//   S2 static：仅 _prec 非空时才 txt +=（空声明不污染 prompt）
//
// 跑：node tests/test_mem_precedence_b3.mjs （exit 0 = 绿）
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APP = readFileSync(path.join(ROOT, "serve/web/app.js"), "utf-8");

const FAILS = [];
function ok(c, m) { console.log((c ? "  ok: " : "  FAIL: ") + m); if (!c) FAILS.push(m); }

// ── 从 app.js 原文抽 memPrecedenceNote（brace-match，逐字不重写；纯函数零 free-var） ──
function extractFn(src, header) {
  const s = src.indexOf(header);
  if (s < 0) throw new Error("fn not found: " + header);
  let i = src.indexOf("{", s), depth = 0, j = i;
  for (; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") { depth--; if (depth === 0) break; }
  }
  return src.slice(s, j + 1);
}
const PREC_SRC = extractFn(APP, "function memPrecedenceNote(hasGlobal, hasGroup, hasWs, groupLabel)");
const note = new Function("return " + PREC_SRC)();   // 纯函数：无需注入任何桩

// ── P1 仅 1 层（只 ws）-> ""（零冗余关键差分） ──
ok(note(false, false, true, "游戏开发") === "", "P1 单层（只工作区）返回空（无冲突不注入冗余）");
ok(note(true, false, false) === "", "P1b 单层（只全局）返回空");
ok(note(false, true, false, "前端") === "", "P1c 单层（只组）返回空");

// ── P2 global+ws -> 声明、winner=本工作区、含覆盖措辞 ──
{
  const s = note(true, false, true);
  ok(s.includes("【记忆优先级仲裁"), "P2 两层(global+ws) 产仲裁标题");
  ok(s.includes("以「本工作区」为准"), "P2 winner=本工作区（最具体胜出）");
  ok(s.includes("已被「本工作区」规则覆盖"), "P2 声明上层已被工作区规则覆盖");
  ok(s.includes("全局 > 本工作区"), "P2 链列出 全局 > 本工作区");
}

// ── P3 global+group+ws -> winner=本工作区、losers 含全局与组 ──
{
  const s = note(true, true, true, "游戏开发");
  ok(s.includes("以「本工作区」为准"), "P3 三层 winner=本工作区");
  ok(s.includes("全局 > 组·游戏开发 > 本工作区"), "P3 完整链 全局 > 组·游戏开发 > 本工作区");
}

// ── P4 global+group(无 ws) -> winner=组·X（无工作区时组覆盖全局） ──
{
  const s = note(true, true, false, "前端");
  ok(s.includes("以「组·前端」为准"), "P4 无工作区时 winner=组（组覆盖全局，最具体仍胜出）");
  ok(s.includes("已被「组·前端」规则覆盖"), "P4 全局被组覆盖措辞");
}

// ── P5/P6 组 label 处理 ──
ok(note(false, true, true, "游戏开发").includes("组·游戏开发"), "P5 组带 label 文案含组名");
ok(note(false, true, true, "").includes("组"), "P6 组无 label 兜底含「组」（不误判无组）");
ok(note(false, true, true, "").includes("以「本工作区」为准"), "P6b 即使组无名，ws 仍在场时 ws 仍是 winner");

// ── P7 优先级方向 load-bearing：winner 永远最具体，绝不反向 ──
{
  const s3 = note(true, true, true, "游戏开发");
  const s2 = note(true, true, false, "游戏开发");
  // 三链里「本工作区」必须出现在最后（最具体），全局不能是 winner
  ok(s3.lastIndexOf("本工作区") > s3.indexOf("全局"), "P7 工作区在全局之后（更具体、胜出）");
  ok(!s3.includes("以「全局」为准"), "P7 全局永不是 winner（除非只剩它=已不注入）");
  // 无 ws 时组才是 winner，不能反过来让全局冒充 winner
  ok(s2.includes("以「组·游戏开发」为准") && !s2.includes("以「全局」为准"),
     "P7b 无工作区时组是 winner、全局不是");
}

// ── DECOY：删掉 tiers.length<2 守卫行 -> 单层也会注入 -> P1 翻红（证零冗余决策 load-bearing） ──
{
  const decoySrc = PREC_SRC.replace(
    /if \(tiers\.length < 2\) return "";/, "/* decoy: guard removed */");
  if (decoySrc === PREC_SRC) { ok(false, "DECOY setup：找不到守卫行（锚点失效）"); }
  else {
    const decoy = new Function("return " + decoySrc)();
    // 守卫被删后，单层也会产声明 -> 证「单层返回空」确由那行守卫 load-bearing 决定
    ok(decoy(false, false, true, "x") !== "",
       "DECOY 删守卫后单层不再返回空（证「单层零冗余」=守卫行 load-bearing，非默认装饰）");
  }
}

// ── S1 static：调用点把当前实际存在的三套 rules has-flags 传进去（按真实状态产声明） ──
const noComments = APP.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
ok(/const _prec = memPrecedenceNote\(\s*!!\(globalRules && globalRules\.trim\(\)\),\s*!!\(grp && groupRules && groupRules\.trim\(\)\),\s*!!\(workspaceRules && workspaceRules\.trim\(\)\), grp\)/.test(noComments),
   "S1 调用点按三套 rules 的真实存在性传 flags（含 grp 组名）");

// ── S2 static：仅 _prec 非空时才拼进 prompt（空声明不污染） ──
ok(/if \(_prec\) txt \+= _prec;/.test(noComments), "S2 仅 _prec 非空才 txt +=（单层空声明不污染 prompt）");

// ── 双前缀/重复声明自检：调用点只在拼 globalRules 之前注入一次 ──
ok((noComments.match(/txt \+= _prec;/g) || []).length === 1, "S2b 仲裁声明只拼一次（不重复注入）");

console.log("\nMEM-PRECEDENCE-B3:", FAILS.length ? "FAILURES: " + JSON.stringify(FAILS) : "ALL GREEN");
process.exit(FAILS.length ? 1 : 0);
