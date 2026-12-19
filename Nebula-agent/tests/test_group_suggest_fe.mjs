// 项4 B1 归组建议前端接线契约门禁（grab-closure，2026-12-19）。
// 后端 B1 只发 sse(strata_group_suggest) 且绝不自动写 group.txt；前端把它转成 askConfirm 一键
// 确认，仅「点确定」时才经 setGroupLabel 写 group.txt（单一真相源）。本门禁抽 app.js 里
// onGroupSuggest + _hasRealGroup 源码原文段（top-level function 声明，逐字搬），注入 free-var 桩
// 跑成 AsyncFunction，锁「写 vs 不写」关键差分 + SSE 钩子接线 + i18n 双语成对，并用 DECOY 证 load-bearing。
//
// 关键差分（单变量翻转即翻红，证决策非装饰）：
//   A1 confirm=YES + 新区无组   -> setGroupLabel(base, group) 被调、loadMemoryState/toast 被调
//   A2 confirm=NO(Esc/取消)     -> setGroupLabel 绝不写（suggest+一键确认：no 不写盘）
//   A3 已有真实组               -> _hasRealGroup=true -> 即便 confirm=YES 也不写（race 复防）
//   A4 __none__ 哨兵            -> 视作无真实组（与后端 read_group_label 口径一致）
//   A5 无 activeSession         -> 不写
//   A6 缺 x.group               -> 不写
//   A7 askConfirm 文案带命中的样本（用户能看到「为什么建议」）
//   A8 抛异常被吞（绝不冲垮正在跑的 SSE 流）
//   S1 static：SSE 循环真有 j.strata_group_suggest -> onGroupSuggest 钩子
//   S2 static：onGroupSuggest 经 setGroupLabel 写盘（唯一真相源），非自造写文件
//   S3 static：i18n 两键中英成对（test_i18n parity 已总锁，这里再点它存在）
//   DECOY ：删 SSE 钩子那段 / 把 setGroupLabel 写成别的 -> 对应 static 锁翻红
//
// 跑：node tests/test_group_suggest_fe.mjs （exit 0 = 绿）
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APP = readFileSync(path.join(ROOT, "serve/web/app.js"), "utf-8");
const I18N = readFileSync(path.join(ROOT, "serve/web/i18n.js"), "utf-8");

const FAILS = [];
function ok(c, m) { console.log((c ? "  ok: " : "  FAIL: ") + m); if (!c) FAILS.push(m); }

// ── 从 app.js 原文抽 onGroupSuggest + _hasRealGroup（brace-match，逐字不重写） ──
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
const GROUP_SRC = extractFn(APP, "async function onGroupSuggest(x)");
const HAS_SRC = extractFn(APP, "async function _hasRealGroup(base)");
ok(GROUP_SRC.includes("await setGroupLabel(base, x.group)"), "抽出的 onGroupSuggest 经 setGroupLabel 写盘");

// ── grab-closure：把两函数源码 + 注入桩包成一个工厂，返回 onGroupSuggest 句柄 + 调用记录 ──
function makeLoop({ groupTxt, confirmAnswer, ws }) {
  const calls = { setGroupLabel: [], loadMemoryState: [], toast: [], fsRead: 0, fillCtx: 0, cards: 0 };
  const factory = new Function(
    "activeSession", "t", "askConfirm", "setGroupLabel", "loadMemoryState",
    "renderAutoMemoryCard", "renderGroupCard", "fillCtxRefSelect", "toast", "fsRead",
    HAS_SRC + "\n return " + GROUP_SRC + ";"
  );
  const fn = factory(
    () => (ws === null ? null : { workspace: ws }),                    // activeSession
    (k, o) => "[" + k + (o && o.g ? " g=" + o.g : "") + (o && o.n != null ? " n=" + o.n : "") + "]",  // t
    async (msg) => { fn.__lastMsg = msg; return confirmAnswer; },       // askConfirm
    async (base, g) => { calls.setGroupLabel.push([base, g]); },        // setGroupLabel
    async (ws_) => { calls.loadMemoryState.push(ws_); },                // loadMemoryState
    async () => { calls.cards++; },                                     // renderAutoMemoryCard
    async () => { calls.cards++; },                                     // renderGroupCard
    () => { calls.fillCtx++; },                                         // fillCtxRefSelect
    (...a) => { calls.toast.push(a); },                                 // toast
    async () => { calls.fsRead++; return groupTxt; }                    // fsRead (returns group.txt 内容)
  );
  fn.__calls = calls;
  return fn;
}

const BASE = "D:\\work\\打砖块2";
const SAMPLE = ["出生点被墙要BFS兜底", "碰撞用AABB"];
const X = { group: "游戏开发", count: 2, sample: SAMPLE };

// ── A1 confirm=YES + 新区无组 -> 写盘、刷新、toast ──
{
  const fn = makeLoop({ groupTxt: "", confirmAnswer: true, ws: BASE });
  await fn(X);
  const c = fn.__calls;
  ok(c.setGroupLabel.length === 1 && c.setGroupLabel[0][0] === BASE && c.setGroupLabel[0][1] === "游戏开发",
     "A1 confirm=YES 写 group.txt=游戏开发（setGroupLabel 真被调，单一真相源）got " + JSON.stringify(c.setGroupLabel));
  ok(c.loadMemoryState.length === 1 && c.loadMemoryState[0] === BASE, "A1 确认后刷新 loadMemoryState");
  ok(c.toast.length === 1, "A1 确认后给 toast 反馈");
  ok(c.fillCtx === 1 && c.cards >= 1, "A1 刷新卡片/上下文下拉");
}

// ── A2 confirm=NO -> 绝不写（关键差分：suggest 的 no 不写盘） ──
{
  const fn = makeLoop({ groupTxt: "", confirmAnswer: false, ws: BASE });
  await fn(X);
  ok(fn.__calls.setGroupLabel.length === 0, "A2 confirm=NO(Esc/取消) 绝不写 group.txt（no-op 差分）");
  ok(fn.__calls.loadMemoryState.length === 0, "A2 取消不刷新");
}

// ── A3 已有真实组 -> 即便 confirm=YES 也不写（race 复防） ──
{
  const fn = makeLoop({ groupTxt: "游戏开发\n", confirmAnswer: true, ws: BASE });
  await fn(X);
  ok(fn.__calls.setGroupLabel.length === 0, "A3 已有真实组时 onGroupSuggest 复防不写（_hasRealGroup 挡）");
}

// ── A4 __none__ 哨兵 -> 视作无真实组（与后端口径一致），仍走确认 ──
{
  const fn = makeLoop({ groupTxt: "__none__\n", confirmAnswer: true, ws: BASE });
  await fn(X);
  ok(fn.__calls.setGroupLabel.length === 1, "A4 __none__ 哨兵不算真实组（与 read_group_label 一致），仍可建议");
}

// ── A5 无活动工作区 -> 不写 ──
{
  const fn = makeLoop({ groupTxt: "", confirmAnswer: true, ws: null });
  await fn(X);
  ok(fn.__calls.setGroupLabel.length === 0, "A5 无 activeSession 不写");
}

// ── A6 缺 group -> no-op ──
{
  const fn = makeLoop({ groupTxt: "", confirmAnswer: true, ws: BASE });
  await fn({ count: 2, sample: SAMPLE });   // 无 group
  ok(fn.__calls.setGroupLabel.length === 0, "A6 缺 x.group 不写");
}

// ── A7 askConfirm 文案带命中样本（让用户看到「为什么建议」） ──
{
  const fn = makeLoop({ groupTxt: "", confirmAnswer: false, ws: BASE });
  await fn(X);
  const msg = fn.__lastMsg || "";
  ok(msg.includes("[" ) && msg.includes("g=游戏开发") && msg.includes("n=2"), "A7 文案含组名+命中数（t() 插值）");
  ok(SAMPLE.every((s) => msg.includes(s)), "A7 文案列出匹配的经验样本");
}

// ── A8 内部抛错被吞（绝不冲垮正在跑的 SSE 流） ──
{
  const factory = new Function("activeSession", "t", "askConfirm", "setGroupLabel", "loadMemoryState",
    "renderAutoMemoryCard", "renderGroupCard", "fillCtxRefSelect", "toast", "fsRead",
    HAS_SRC + "\n return " + GROUP_SRC + ";");
  const boom = async () => { throw new Error("boom"); };
  const fn = factory(() => ({ workspace: BASE }), (k) => k, async () => true, boom, boom,
    async () => { throw new Error("c"); }, async () => { throw new Error("c"); }, () => {}, () => {}, async () => "");
  let threw = false;
  try { await fn(X); } catch (e) { threw = true; }
  ok(threw === false, "A8 任一依赖抛错都被 onGroupSuggest 内 try 吞掉（不冲垮 SSE 流）");
}

// ── S1 static：SSE 循环真有 j.strata_group_suggest -> onGroupSuggest 钩子 ──
const noComments = APP.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
ok(/if \(j\.strata_group_suggest\)[^{]*\{[^}]*onGroupSuggest\(j\.strata_group_suggest\)/.test(noComments),
   "S1 流处理里有 j.strata_group_suggest -> onGroupSuggest 接线");
// DECOY：删掉这行钩子，S1 必翻红（证钩子 load-bearing，非装饰）
ok(!noComments.replace(/if \(j\.strata_group_suggest\)[^\n]*\n/, "").includes("onGroupSuggest(j.strata_group_suggest)"),
   "S1-DECOY 移除钩子行后 onGroupSuggest(...) 不再出现（钩子确为 load-bearing）");

// ── S2 static：经 setGroupLabel（唯一真相源），非自造写文件 ──
ok(/await setGroupLabel\(base, x\.group\)/.test(noComments),
   "S2 确认路径经 setGroupLabel（真相源 group.txt），不另起写盘逻辑");

// ── S3 static：i18n 两键中英成对 ──
const cnt = (s, k) => s.split(k).length - 1;
ok(cnt(I18N, '"mem.auto.group.suggest"') === 2, "S3 mem.auto.group.suggest 中英成对");
ok(cnt(I18N, '"mem.auto.group.suggest.samples"') === 2, "S3 .samples 中英成对");

console.log("\nGROUP-SUGGEST-FE:", FAILS.length ? "FAILURES: " + JSON.stringify(FAILS) : "ALL GREEN");
process.exit(FAILS.length ? 1 : 0);
