// 便签「排队中」撤销行为契约测试（grab-closure：eval 生产真身源码）
// 锁住本次新增的撤销排队语义：
//   unqueueSpark: queued -> pending（非 queued 不动、不存在的 id no-op）
//   unqueueAllSparks: 所有 queued -> pending（无 queued 时 no-op，返回前不调 setSparks）
//   配套 drain 竞态语义：撤销后条目 status 已非 "queued"，drain 的 filter(queued) 不再命中它
// 用真实 app.js 里这两个函数的源码 eval 进闭包，注入 getSparks/setSparks/renderSpark/toast 桩。
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import assert from "assert";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = path.join(__dirname, "..", "serve", "web", "app.js");
const src = fs.readFileSync(APP, "utf8").replace(/\r\n/g, "\n");

function grab(name) {
  const m = src.match(new RegExp("function " + name + "\\s*\\([^)]*\\)\\s*\\{", "m"));
  if (!m) throw new Error("not-found:" + name);
  let i = src.indexOf("{", m.index), depth = 0, j = i;
  for (; j < src.length; j++) {
    const ch = src[j];
    if (ch === "{") depth++;
    else if (ch === "}") { depth--; if (depth === 0) break; }
  }
  return src.slice(m.index, j + 1);
}

let pass = 0, fail = 0;
const ok = (label, cond) => { if (cond) { pass++; console.log("  OK   " + label); } else { fail++; console.log("  FAIL " + label); } };

// 真身源码 + 桩注入（闭包内），导出被测函数
function makeApi() {
  // 桩状态 store/calls 必须在 new Function 体内自声明（外层 JS 变量对 eval 体不可见）
  const body =
    "let store = [];\n" +
    "const calls = { set: 0, render: 0, toast: [] };\n" +
    "const getSparks = () => JSON.parse(JSON.stringify(store));\n" +
    "const setSparks = (a) => { store = JSON.parse(JSON.stringify(a)); calls.set++; };\n" +
    "const renderSpark = () => { calls.render++; };\n" +
    "const toast = (k, s) => { calls.toast.push(s); };\n" +
    grab("unqueueSpark") + "\n" + grab("unqueueAllSparks") + "\n" +
    "return { unqueueSpark, unqueueAllSparks, getSparks: () => store, _calls: calls, _set: (a) => { store = a; } };";
  // eslint-disable-next-line no-new-func
  return new Function("t", body)((k) => k);   // t：i18n 桩直接回 key
}

// T1：queued -> pending，且触发 setSparks + renderSpark + toast
{
  const api = makeApi();
  api._set([{ id: "a", status: "queued" }, { id: "b", status: "pending" }]);
  api.unqueueSpark("a");
  const after = api.getSparks();
  ok("T1 queued->pending", after.find((x) => x.id === "a").status === "pending");
  ok("T1 其它条目不受影响", after.find((x) => x.id === "b").status === "pending");
  ok("T1 触发 setSparks+render", api._calls.set === 1 && api._calls.render === 1);
  ok("T1 弹 toast", api._calls.toast.length === 1);
  // drain 竞态语义：撤销后该条已非 queued，drain 的 filter(queued) 命中不到它
  ok("T1 drain 不再命中(竞态守卫)", after.filter((x) => x.status === "queued").length === 0);
}
// T2：非 queued（sent/pending/done）撤销 no-op，不动 store、不触发 set
{
  const api = makeApi();
  api._set([{ id: "a", status: "sent" }, { id: "b", status: "done" }, { id: "c", status: "pending" }]);
  api.unqueueSpark("a"); api.unqueueSpark("b"); api.unqueueSpark("c");
  ok("T2 非 queued 不写盘(no setSparks)", api._calls.set === 0);
  ok("T2 状态保持原样", api.getSparks().map((x) => x.status).join(",") === "sent,done,pending");
}
// T3：不存在的 id no-op
{
  const api = makeApi();
  api._set([{ id: "a", status: "queued" }]);
  api.unqueueSpark("zzz");
  ok("T3 不存在 id no-op", api._calls.set === 0 && api.getSparks().find((x) => x.id === "a").status === "queued");
}
// T4：全部取消排队 -> 所有 queued 变 pending
{
  const api = makeApi();
  api._set([{ id: "a", status: "queued" }, { id: "b", status: "queued" }, { id: "c", status: "done" }]);
  api.unqueueAllSparks();
  const after = api.getSparks();
  ok("T4 全部 queued->pending", after.find((x) => x.id === "a").status === "pending" && after.find((x) => x.id === "b").status === "pending");
  ok("T4 done 不受影响", after.find((x) => x.id === "c").status === "done");
  ok("T4 无残留 queued", after.filter((x) => x.status === "queued").length === 0);
}
// T5：无 queued 时「全部取消」no-op（不写盘，防空操作扰动持久层）
{
  const api = makeApi();
  api._set([{ id: "a", status: "pending" }, { id: "b", status: "done" }]);
  api.unqueueAllSparks();
  ok("T5 无 queued 时不写盘", api._calls.set === 0);
}

// S1 静态锁：渲染分支与委托接线不得丢失（防重命名/删接线漂移）
{
  ok("S1 卡片渲染 spark-unqueue 按钮", src.includes('class="st-btn st-btn--small st-btn--secondary spark-unqueue"'));
  ok("S1 仅 queued 才渲染撤销按钮", src.includes('s.status === "queued" ? `<button type="button" class="st-btn st-btn--small st-btn--secondary spark-unqueue"'));
  ok("S1 队列顶部批量条 spark-unqueue-all", src.includes('spark-unqueue-all'));
  ok("S1 委托先判批量(无 data-id)再判单条", src.includes('closest(".spark-unqueue-all")') && src.includes('closest("button[data-id]")'));
  ok("S1 委托 spark-unqueue -> unqueueSpark", src.includes('contains("spark-unqueue")) unqueueSpark(id)'));
}

console.log("\nSPARK-UNQUEUE: TOTAL FAILS " + fail);
if (fail) process.exit(1);
console.log("SPARK-UNQUEUE: ALL GREEN (" + pass + " passed)");
