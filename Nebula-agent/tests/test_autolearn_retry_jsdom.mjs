/* maybeAutoLearn 退避重试门禁（2026-12-18）——杀 8099 换血时 task-end 自动沉淀被瞬态 reject，
 * 退避重试跨过网关重启窗口，仅在末次仍失败才报"经验沉淀失败"。
 *
 * 锁真实代码（实测坐实）：app.js maybeAutoLearn 的 writeAndIngest + delays=[2500,4000] 退避循环。
 * 观测法（grab-closure）：从 app.js 原文抽 maybeAutoLearn 函数体，用 AsyncFunction 重建并注入
 *   全部 free var（activeSession/__SS/mcpInfo/messages/fsWrite/mcpCall/toast/t/userText）。
 *   假 setTimeout 记录退避 delay 并立即 resolve；fsWrite 计数模拟"首次 reject、重试成功"。
 * load-bearing 差分：
 *   T1 杀进程时序（fsWrite 首次 throw、次次成功）→ 最终报 ok、不报 fail、退避发生。
 *   T2 真失败（fsWrite 永远 throw）→ 最终报 fail，且尝试 3 次（退避 2500+4000 两次 sleep）。
 *   T3 DECOY：把重试次数压成单次（delays=[]）→ T1 场景翻成报 fail（证明退避循环 load-bearing）。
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

// 抽 maybeAutoLearn 函数体原文段（从声明行到下一个顶格 function 声明/赋值边界）
const startTok = "async function maybeAutoLearn(m) {";
const sIdx = appSrc.indexOf(startTok);
check("S1 maybeAutoLearn 存在", sIdx >= 0);
const tail = appSrc.slice(sIdx);
const endIdx = tail.indexOf('\n$("inspector-toggle")');  // 下一个顶层语句即函数尾
const funcSrc = endIdx > 0 ? tail.slice(0, endIdx) : tail.slice(0, tail.indexOf("\n}", tail.indexOf("toast(\"warn\"")));
check("S2 退避常量 delays=[2500,4000] 存在", /const delays = \[2500,\s*4000\];/.test(funcSrc));
check("S3 退避循环存在", /for \(let attempt = 0; attempt <= delays\.length; attempt\+\+\)/.test(funcSrc));
check("S4 writeAndIngest 包裹两步写库", /const writeAndIngest = async \(\) => \{[\s\S]*fsWrite[\s\S]*mcpCall\("memory", "ingest"/.test(funcSrc));
check("S5 旧版单次裸 await 已成功 toast 仅在重试成功后", /writeAndIngest\(\);\s*\n\s*toast\("ok"/.test(funcSrc));

// grab-closure 重建：注入全部 free var；delaysOverride 可改写退避阶梯（DECOY 用）
function build({ fsWriteImpl, mcpCallImpl, delaysOverride }) {
  const calls = { ok: 0, fail: 0, delays: [] };
  const sleep = (ms) => new Promise((res) => { calls.delays.push(ms); res(); });
  // 抽出 body：去掉函数头/尾，重建为 AsyncFunction，delays 改为注入参数
  let body = funcSrc;
  body = body.replace("async function maybeAutoLearn(m) {", "");
  body = body.replace(/const delays = \[2500,\s*4000\];/, `const delays = __delays;`);
  body = body.replace("new Promise((r) => setTimeout(r, delays[attempt]))", "sleep(delays[attempt])");
  const tailClose = body.lastIndexOf("}");  // 去掉最外层闭合 }
  body = body.slice(0, tailClose);
  const factory = Object.getPrototypeOf(async function () {}).constructor;
  const fn = factory(
    "m", "activeSession", "__SS", "mcpInfo", "messages", "fsWrite", "mcpCall", "toast", "t", "userText", "__delays", "sleep",
    body
  );
  const run = () => fn(
    { text: "x".repeat(60), tools: [{ name: "shell__exec", arguments: { command: "ls" } }], plan: [] },
    () => ({ workspace: "/ws" }),
    () => ({ autolearn: true }),
    { tools: [{ name: "x" }] },
    [{ role: "user", text: "task" }, { role: "assistant", text: "done" }],
    fsWriteImpl,
    mcpCallImpl,
    (kind) => { if (kind === "ok") calls.ok++; if (kind === "warn") calls.fail++; },
    (k) => k,
    (m) => (m && m.text) || "",
    delaysOverride || [2500, 4000],
    sleep
  );
  return { run, calls };
}

(async () => {
  console.log("\n=== T1. 杀进程时序：fsWrite 首次 reject、重试成功 → 报 ok 不报 fail、退避发生 ===");
  {
    let n = 0;
    const fsWrite = async () => { n++; if (n === 1) throw new Error("Failed to fetch"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall });
    await run();
    check("T1 fsWrite 共尝试 2 次（首次 reject + 重试 1 次）", n === 2, "n=" + n);
    check("T1 退避了一次 2500ms（跨过网关重启窗口）", calls.delays.join(",") === "2500", "delays=" + JSON.stringify(calls.delays));
    check("T1 最终报 ok（不报 fail）", calls.ok === 1 && calls.fail === 0, "ok=" + calls.ok + " fail=" + calls.fail);
  }

  console.log("\n=== T2. 真失败：fsWrite 永远 reject → 仍报 fail，共 3 次尝试（退避 2500+4000）===");
  {
    let n = 0;
    const fsWrite = async () => { n++; throw new Error("boom"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall });
    await run();
    check("T2 fsWrite 共尝试 3 次（初次 + 两次重试）", n === 3, "n=" + n);
    check("T2 退避了 2500 与 4000 两段", calls.delays.join(",") === "2500,4000", "delays=" + JSON.stringify(calls.delays));
    check("T2 最终报 fail（仍如实告知，不假装成功）", calls.ok === 0 && calls.fail === 1, "ok=" + calls.ok + " fail=" + calls.fail);
  }

  console.log("\n=== T3. DECOY：把 delays 压成单次（[]）→ T1 场景翻成报 fail（证明退避循环 load-bearing）===");
  {
    let n = 0;
    const fsWrite = async () => { n++; if (n === 1) throw new Error("Failed to fetch"); };
    const mcpCall = async () => { };
    const { run, calls } = build({ fsWriteImpl: fsWrite, mcpCallImpl: mcpCall, delaysOverride: [] });
    await run();
    check("T3 无退避时只尝试 1 次即放弃", n === 1, "n=" + n);
    check("T3 同一杀进程场景被误报为 fail（与 T1 单变量差分）", calls.ok === 0 && calls.fail === 1, "ok=" + calls.ok + " fail=" + calls.fail);
  }

  console.log("\n" + (FAILURES.length ? "AUTOLEARN-RETRY: " + FAILURES.length + " FAILED -> " + FAILURES.join(" | ") : "AUTOLEARN-RETRY: ALL GREEN"));
  process.exit(FAILURES.length ? 1 : 0);
})();
