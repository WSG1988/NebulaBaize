/* maybeAutoLearn 退避重试门禁（2026-12-18, 2026-12-20 加固）——杀 8099 换血时 task-end 自动沉淀被
 * 瞬态 reject，退避重试跨过网关重启窗口，仅在末次仍失败才报"经验沉淀失败"；退避期间给一次 info 轻提示。
 *
 * 锁真实代码（实测坐实）：app.js maybeAutoLearn 的 writeAndIngest + 按 delays 数组逐项退避的重试循环。
 *   门禁刻意对 delays 的具体数值（当前 [3000,5000]，可调）解耦——锁的是「重试循环行为」而非 magic number，
 *   故调 delays 时长不会假红（遵循「破坏锚禁硬编码可变业务值」）。delays 仍须是数组字面量（结构锁）。
 * 观测法（grab-closure）：从 app.js 原文抽 maybeAutoLearn 函数体，用 AsyncFunction 重建并注入全部 free var
 *   （activeSession/__SS/mcpInfo/messages/fsWrite/mcpCall/toast/t/userText）。把 delays 字面量替换成注入参数，
 *   用测试自选的已知 delaysOverride=[10,20] 断言退避阶梯反映注入值（与真实 magic number 无关）。
 * load-bearing 差分：
 *   T1 杀进程时序（fsWrite 首次 throw、次次成功）→ 最终报 ok、不报 fail、按 delays[0] 退避一次、info 提示出现一次。
 *   T2 真失败（fsWrite 永远 throw）→ 最终报 fail，尝试 3 次（按 [10,20] 退避两段）、info 提示两次。
 *   T3 DECOY：delaysOverride=[] 压成单次 → T1 场景翻成报 fail（证明退避循环 load-bearing）。
 *   T4 结构锁：真实代码 delays 必须是非空数组字面量（可调数值、但不可退化成无重试）。
 * Run: node tests/test_autolearn_retry_jsdom.mjs
 */
import fs from "fs";
import path from "path";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const ROOT = path.resolve(HERE, "..");
const WEB = path.join(ROOT, "serve", "web");
const FAILURES = [];
const check = (label, cond, extra = "") => {
  console.log("  " + (cond ? "OK   " : "FAIL ") + label + (extra ? "  " + extra : ""));
  if (!cond) FAILURES.push(label);
};

const appSrc = fs.readFileSync(path.join(WEB, "app.js"), "utf8");

// 抽 maybeAutoLearn 函数体原文段（从声明行到下一个顶层语句即函数尾）
const startTok = "async function maybeAutoLearn(m) {";
const sIdx = appSrc.indexOf(startTok);
check("S1 maybeAutoLearn 存在", sIdx >= 0);
const tail = appSrc.slice(sIdx);
const endIdx = tail.indexOf('\n$("inspector-toggle")');
const funcSrc = endIdx > 0 ? tail.slice(0, endIdx) : tail.slice(0, tail.indexOf("\n}", tail.indexOf("toast(\"warn\"")));
// 结构锁（非 magic number）：delays 必须是含至少一个数字的数组字面量；退避循环逐项 sleep
check("S2 delays 是非空数组字面量（数值可调、但必须存在）", /const delays = \[[\s]*\d[\d,\s]*\];/.test(funcSrc));
check("S3 退避循环逐项 sleep(delays[attempt])", /for \(let attempt = 0; attempt <= delays\.length; attempt\+\+\)/.test(funcSrc) && /setTimeout\(r,\s*delays\[attempt\]\)/.test(funcSrc));
check("S4 writeAndIngest 包裹两步写库", /const writeAndIngest = async \(\) => \{[\s\S]*fsWrite[\s\S]*mcpCall\("memory", "ingest"/.test(funcSrc));
check("S5 成功 toast 仅在重试成功后（裸 await 已并入循环）", /writeAndIngest\(\);\s*\n\s*toast\("ok"/.test(funcSrc));
check("S6 退避期间有 info 轻提示（toast.info learn.retry）", /toast\("info",\s*t\("toast\.learn\.retry"\)/.test(funcSrc));

// grab-closure 重建：注入全部 free var；delaysOverride 改写退避阶梯（解耦真实 magic number）
function build({ fsWriteImpl, mcpCallImpl, delaysOverride }) {
  const calls = { ok: 0, fail: 0, info: 0, delays: [] };
  const sleep = (ms) => new Promise((res) => { calls.delays.push(ms); res(); });
  let body = funcSrc;
  body = body.replace("async function maybeAutoLearn(m) {", "");
  // 把任意 delays 字面量（当前 [3000,5000]）替换成注入参数 __delays → 数值改动免疫
  body = body.replace(/const delays = \[[^\]]*\];/, "const delays = __delays;");
  body = body.replace("new Promise((r) => setTimeout(r, delays[attempt]))", "sleep(delays[attempt])");
  const tailClose = body.lastIndexOf("}");
  body = body.slice(0, tailClose);
  const factory = Object.getPrototypeOf(async function () {}).constructor;
  const fn = factory(
    "m", "activeSession", "__SS", "mcpInfo", "messages", "fsWrite", "mcpCall", "toast", "t", "userText", "__delays", "sleep",
    body
  );
  const TEST_DELAYS = delaysOverride || [10, 20];  // 测试自选已知值，断言退避阶梯反映注入值
  const run = () => fn(
    { text: "x".repeat(60), tools: [{ name: "shell__exec", arguments: { command: "ls" } }], plan: [] },
    () => ({ workspace: "/ws" }),
    () => ({ autolearn: true }),
    { tools: [{ name: "x" }] },
    [{ role: "user", text: "task" }, { role: "assistant", text: "done" }],
    fsWriteImpl,
    mcpCallImpl,
    (kind) => { if (kind === "ok") calls.ok++; if (kind === "warn") calls.fail++; if (kind === "info") calls.info++; },
    (k) => k,
    (m) => (m && m.text) || "",
    TEST_DELAYS,
    sleep
  );
  return { run, calls };
}

(async () => {
  console.log("\n=== T1. 杀进程时序：fsWrite 首次 reject、重试成功 → 报 ok 不报 fail、退避发生、info 轻提示一次 ===");
  {
    let n = 0;
    const fsWrite = async () => { n++; if (n === 1) throw new Error("Failed to fetch"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall });
    await run();
    check("T1 fsWrite 共尝试 2 次（首次 reject + 重试 1 次）", n === 2, "n=" + n);
    check("T1 退避反映注入 delays[0]=10（与真实 magic number 解耦）", calls.delays.join(",") === "10", "delays=" + JSON.stringify(calls.delays));
    check("T1 最终报 ok（不报 fail）", calls.ok === 1 && calls.fail === 0, "ok=" + calls.ok + " fail=" + calls.fail);
    check("T1 退避时给了一次 info 轻提示", calls.info === 1, "info=" + calls.info);
  }

  console.log("\n=== T2. 真失败：fsWrite 永远 reject → 仍报 fail，共 3 次尝试、info 提示两次 ===");
  {
    let n = 0;
    const fsWrite = async () => { n++; throw new Error("boom"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall });
    await run();
    check("T2 fsWrite 共尝试 3 次（初次 + 两次重试）", n === 3, "n=" + n);
    check("T2 退避反映注入 [10,20] 两段", calls.delays.join(",") === "10,20", "delays=" + JSON.stringify(calls.delays));
    check("T2 最终报 fail（仍如实告知，不假装成功）", calls.ok === 0 && calls.fail === 1, "ok=" + calls.ok + " fail=" + calls.fail);
    check("T2 每次退避前都有 info 轻提示（共 2 次）", calls.info === 2, "info=" + calls.info);
  }

  console.log("\n=== T3. DECOY：delaysOverride=[] 压成单次 → T1 场景翻成报 fail（证明退避循环 load-bearing）===");
  {
    let n = 0;
    const fsWrite = async () => { n++; if (n === 1) throw new Error("Failed to fetch"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall, delaysOverride: [] });
    await run();
    check("T3 无退避时只尝试 1 次即放弃", n === 1, "n=" + n);
    check("T3 同一杀进程场景被误报为 fail（与 T1 单变量差分）", calls.ok === 0 && calls.fail === 1, "ok=" + calls.ok + " fail=" + calls.fail);
    check("T3 无退避则无 info 轻提示（退避分支未进）", calls.info === 0, "info=" + calls.info);
  }

  console.log("\n" + (FAILURES.length ? "AUTOLEARN-RETRY: " + FAILURES.length + " FAILED -> " + FAILURES.join(" | ") : "AUTOLEARN-RETRY: ALL GREEN"));
  process.exit(FAILURES.length ? 1 : 0);
})();
