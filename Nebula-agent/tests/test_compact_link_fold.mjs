// 契约锁：方案① 摘要预算随 compactTarget(1%) 联动 + 方案② tail 内巨型 tool result 折成指针
// grab-closure：抓 app.js 真实函数源码体注入最小假环境求值，配反向差分证 load-bearing。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(__dirname, "../serve/web/app.js");
const src = fs.readFileSync(APP, "utf8");

let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; process.stdout.write("PASS " + name + "\n"); } else { fail++; process.stdout.write("FAIL " + name + "\n"); } }

function grabFn(name) {
  const start = src.indexOf("function " + name + "(");
  if (start < 0) throw new Error("no fn " + name);
  let i = src.indexOf("{", start), depth = 0;
  for (let j = i; j < src.length; j++) {
    if (src[j] === "{") depth++;
    else if (src[j] === "}") { depth--; if (depth === 0) return src.slice(start, j + 1); }
  }
  throw new Error("unbalanced " + name);
}

const SUMM = grabFn("compactSummaryMaxTokens");
const FOLD = grabFn("foldToolResultsInTail");

// ---- ① 环境：注入常量 + settings + computeTailBudgetChars(真实首行口径) ----
function buildSumm(pct, maxCtx, budget, linkOn) {
  const body = linkOn ? SUMM
    : SUMM.replace(/const derived = Math\.floor\(computeTailBudgetChars\(\) \/ TOKEN_CHARS_PER_TOKEN\);/, "const derived = Infinity;");
  return new Function("settings", "computeTailBudgetChars",
    "function __SS(){return settings;}\nconst COMPACT_SUMMARY_BUDGET_DEF=8192, COMPACT_SUMMARY_BUDGET_MIN=1024, COMPACT_SUMMARY_BUDGET_MAX=16384, TOKEN_CHARS_PER_TOKEN=2;\n"
    + body + "\nreturn compactSummaryMaxTokens();")
    (settingsWith(budget), () => maxCtx * 3 * (pct / 100));
}
function settingsWith(budget) { return { compactSummaryBudget: budget }; }

const cap25 = buildSumm(25, 131072, 8192, true);
const cap1  = buildSumm(1,  131072, 8192, true);
const cap01 = buildSumm(0.1,131072, 8192, true);
const capNodec = buildSumm(1, 131072, 8192, false); // decoy: 去掉联动

// A1 默认 25% 逐字节不变 = 8192
ok("A1_default25_is_8192", cap25 === 8192);
// A2 pct=1 显著收紧（load-bearing 差分核心）
ok("A2_pct1_tighter_than_default", cap1 < cap25);
ok("A2_pct1_value", cap1 === Math.floor(131072 * 3 * 0.01 / 2)); // 1966
// A3 极小占比被 MIN 兜底，不丢到 1024 以下
ok("A3_clamp_min_1024", cap01 === 1024);
// A4 单调递减 pct25 > pct1 > pct0.1(兜底后)
ok("A4_monotonic", cap25 > cap1 && cap1 >= cap01);
// A5 DECOY：去掉联动行则 pct=1 也回 8192（证联动 load-bearing）
ok("A5_decoy_no_link_stays_8192", capNodec === 8192);

// ---- ② 环境：注入 dedupeEnabled/staleBarBytes/ledgerKey/parkFoldLedger ----
function buildFold(linkOn) {
  const body = linkOn ? FOLD
    : FOLD.replace(/if \(body\.length < bar \|\| body\.startsWith/, "if (false || body.startsWith");
  return new Function("tail", "dedupeEnabled", "staleBarBytes", "ledgerKey", "parkFoldLedger",
    body + "\nreturn foldToolResultsInTail(tail);");
}
function mkTail(bar) {
  const parked = [];
  const env = {
    parked,
    dedupeEnabled: () => true,
    staleBarBytes: () => bar,
    ledgerKey: (b) => "k" + b.length,
    parkFoldLedger: (f) => parked.push(...f),
  };
  const fn = buildFold(true);
  return { fn, env };
}

const big = "x".repeat(200);   // > bar=100 -> fold
const small = "y".repeat(50);  // < bar -> keep
const tail = [
  { role: "assistant", content: "hi", tool_calls: [{ name: "read", id: "c1", result: big }] },
  { role: "assistant", content: "yo", tool_calls: [{ name: "grep", id: "c2", result: small }] },
  { role: "assistant", content: "z", tool_calls: [{ name: "run", id: "c3", result: "[stale] already" }] },
  { role: "user", content: "plain no tools" },
];

const { fn, env } = mkTail(100);
const out = fn(tail, env.dedupeEnabled, env.staleBarBytes, env.ledgerKey, env.parkFoldLedger);

// B1 巨型 result 折成 [stale] 指针
ok("B1_big_folded_to_pointer", String(out[0].tool_calls[0].result).startsWith("[stale]") && String(out[0].tool_calls[0].result).includes("ledger#k200"));
// B2 小 result 保留原文
ok("B2_small_kept", out[1].tool_calls[0].result === small);
// B3 已是 [stale] 的不重复折（幂等守卫）
ok("B3_already_stale_untouched", out[2].tool_calls[0].result === "[stale] already");
// B4 无 tool_calls 的消息原样透传（同引用）
ok("B4_no_tools_passthrough_same_ref", out[3] === tail[3]);
// B5 原对象未被 mutate（返回新对象）
ok("B5_original_not_mutated", tail[0].tool_calls[0].result === big);
// B6 parkFoldLedger 收到折叠正文（可还原账本）
ok("B6_parked_ledger_has_body", env.parked.length === 1 && env.parked[0].body === big && env.parked[0].id === "k200");
// B7 DECOY：去掉 length<bar 守卫则小 result 也被折
const fnD = buildFold(false);
const outD = fnD([{ role: "assistant", tool_calls: [{ id: "s", result: "y".repeat(50) }] }],
  () => true, () => 100, (b) => "k" + b.length, () => {});
ok("B7_decoy_no_barguard_folds_small", String(outD[0].tool_calls[0].result).startsWith("[stale]"));

process.stdout.write("\nRESULT pass=" + pass + " fail=" + fail + "\n");
process.exit(fail === 0 ? 0 : 1);
