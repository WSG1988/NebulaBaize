// 契约锁: 方案A 新鲜度保留轮数 freshRoundsN —— foldStaleToolResults 必须豁免"最近 N 轮 assistant"的 tool result。
// grab-closure: 抓 app.js 真实 foldStaleToolResults 函数体注入最小假环境, 含 freshAge 边界 decoy 差分证 N load-bearing。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(__dirname, "../serve/web/app.js");
const src = fs.readFileSync(APP, "utf8");
let pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; process.stdout.write("PASS " + n + "\n"); } else { fail++; process.stdout.write("FAIL " + n + "\n"); } }
function grabFn(name) {
  const s = src.indexOf("function " + name + "(");
  if (s < 0) throw new Error("no fn " + name);
  let i = src.indexOf("{", s), d = 0;
  for (let j = i; j < src.length; j++) { if (src[j] === "{") d++; else if (src[j] === "}") { d--; if (d === 0) return src.slice(s, j + 1); } }
  throw new Error("unbalanced " + name);
}
const FOLD = grabFn("foldStaleToolResults");
ok("T0_fn_grabbed", FOLD.includes("foldStaleToolResults") && FOLD.includes("freshAge"));

// 注入假环境：freshN 可调；bar=100；ledgerKey 确定性
function build(freshN) {
  return new Function("out", "sink", "dedupeEnabled", "staleBarBytes", "ledgerKey", "freshRoundsN",
    FOLD + "\nreturn foldStaleToolResults(out, sink);")
    ;
}
function run(out, freshN, bar) {
  const sink = [];
  const fn = build(freshN);
  fn(out, sink, () => true, () => (bar || 100), (b) => "k" + b.length, () => freshN);
  return out;
}
const BIG = "z".repeat(200);   // >= bar -> foldable
function pair(id, body) {
  return [
    { role: "assistant", tool_calls: [{ id: id, name: "read" }] },
    { role: "tool", tool_call_id: id, content: body },
  ];
}
// 6 个 assistant 轮，每轮一个大 tool result
function seq6() {
  let a = [];
  for (let n = 1; n <= 6; n++) a = a.concat(pair("c" + n, BIG));
  return a;
}
const isFolded = (m) => typeof m.content === "string" && m.content.startsWith("[stale]");

// R1-R3: N=3 时最新 3 个 assistant 轮(A6,A5,A4)的 result 保留
{
  const out = run(seq6(), 3, 100);
  // tool result 索引: A@0 T@1, A@2 T@3, A@4 T@5, A@6 T@7, A@8 T@9, A@10 T@11
  ok("R1_newest_kept", !isFolded(out[11]));           // A6
  ok("R2_second_newest_kept", !isFolded(out[9]));     // A5
  ok("R3_third_newest_kept_boundary", !isFolded(out[7])); // A4 == freshAge (>= -> kept)
  // R4: A3(T@5) 倒数第4 < freshAge -> 折
  ok("R4_oldest_folded", isFolded(out[5]));
  ok("R5_fold_pointer_has_ledger", String(out[5].content).includes("ledger#k200"));
}
// R6 decoy 边界差分: N=2 时 A4(倒数第3) 应被折(证 freshAge 随 N 移动 = load-bearing)
{
  const out = run(seq6(), 2, 100);
  ok("R6_decoy_N2_folds_A4", isFolded(out[7]));   // N=2 -> freshAge=A5 -> A4<T -> 折
  ok("R6b_N2_keeps_A5_A6", !isFolded(out[9]) && !isFolded(out[11]));
}
// R7: freshRoundsN=1 退化成旧行为(只豁免最新1轮) -> A5(T@9)被折
{
  const out = run(seq6(), 1, 100);
  ok("R7_N1_only_latest_kept", isFolded(out[9]) && !isFolded(out[11]));
}
// R8: 小于 bar 的不折
{
  let a = [];
  for (let n = 1; n <= 5; n++) a = a.concat(pair("c" + n, "small"));
  const out = run(a, 1, 100);   // bar=100, "small"=5 -> 永不折
  ok("R8_below_bar_never_folded", !isFolded(out[1]) && !isFolded(out[9]));
}
// R9: 已是 [stale]/[dedup]/[sealed] 开头的不重复折
{
  let a = [];
  a = a.concat(pair("c1", "[dedup] prior elision"));
  a = a.concat(pair("c2", "x")); a = a.concat(pair("c3", "y")); a = a.concat(pair("c4", "w"));
  const out = run(a, 1, 3);   // bar=3 让 c1 够长也进 fold 分支, 但 [dedup] 前缀守卫应跳过
  ok("R9_prior_pointer_skipped", out[1].content === "[dedup] prior elision");
}
// R10: 无 assistant(纯 user) -> 原样返回
{
  const out = run([{ role: "user", content: "hi" }, { role: "user", content: "yo" }], 3, 100);
  ok("R10_no_assistant_untouched", out.length === 2 && out[0].content === "hi");
}
// R11: 总数<N 时全保护 (2 个 assistant, N=3 -> freshAge=0 -> 全保留)
{
  const out = run(pair("c1", BIG).concat(pair("c2", BIG)), 3, 100);
  ok("R11_fewer_than_N_all_protected", !isFolded(out[1]) && !isFolded(out[3]));
}
// R12: 少于3条直接原样返回 (out.length<3 早退)
{
  const out = run(pair("c1", BIG), 3, 100);
  ok("R12_short_array_untouched", !isFolded(out[1]));
}
process.stdout.write("\nRESULT pass=" + pass + " fail=" + fail + "\n");
process.exit(fail === 0 ? 0 : 1);
