**简体中文** | [English](messages-readthrough-takeover.en.md)

# messages 读点现取接管方案（含 const 局部遮蔽模型证伪）

> **一句话目标**：把 `messages` 这个数组型核心状态从「双写 seam（`let messages` 词法绑定 + 整体换引用处 set 跟随）」推进到「AppState 单一真相源」——读点改走 `AppState.get("messages")` **现取**，退役冗余 `let` 双写。
>
> **本文档的核心价值**：记录 2026-12-08 一次**真实证伪**——「逐函数 `const messages = AppState.get(...)` 局部遮蔽」这个看似简洁的接管法**对 messages 根本不成立**。后人接手 messages（或任何高频异步数组状态）接管时，**直接采用本文的「读点现取」法，别再重踩 const 遮蔽坑**。
>
> **状态**：⏳ 接管**尚未开工**（本轮只完成侦察 + const 模型证伪 + 方案定案）。承接 [`docs/appstate-takeover-plan.md`](appstate-takeover-plan.md) 阶段 2「按形态分批退役 let 双写」里 messages 这一项。

---

## 1. 规模（实测坐实，非估算）

app.js 里 `messages` 的词法引用分布：

| 类别 | 数量 | 说明 |
|---|---|---|
| 总引用 | 122 处 | 散布在 **49 个函数** |
| 整体重赋值 `messages = 新数组` | 20 处 | 丢弃旧引用，收态期已逐处 `AppState.set` 双写 |
| 原地 mutate `push/splice/pop/shift/unshift/length=` | 8 处 | **保同一数组引用**，收态期已确证免 set |
| harness 侧 `new Function` 注入 messages 形参 | **0 个** | 关键：messages 引用全在 boot 真 app.js 侧（35 个 boot harness 含引用） |

收态试点七步（见 takeover-plan §1）已完成 messages 的 `register` + 20 处 set-sync 双写，`let messages`（L1635）绑定仍在、读写行为逐字节不变。本文要推进的是「接管读点、退役 let」。

---

## 2. const 局部遮蔽模型——三轮证伪 + 二分坐实（本轮实跑）

**被试的方案**：在每个含 messages 引用的函数顶部注入 `const messages = AppState.get("messages");`，用局部 `const` 遮蔽顶层 `let`，使函数体内原有所有 `messages.xxx` 读写自动指向 seam。设想是「boot harness 因 realm 内有 AppState（register 同一数组引用）自动兼容、零适配」。

**三轮证伪（逐轮实测，非推演）**：

1. **裸 `AppState.get` 崩缺 app_core 的 harness**。38 处注入后 node --check 虽绿，但 `test_thinking.mjs`/`test_nebula.mjs` 等**只拼接 `i18n + app_utils + app_calc + app.js`、不加载 `app_core.js`** 的 harness（共两类，61 个加载 app_core / 少数不加载）在 eval 阶段抛 `ReferenceError: AppState is not defined`。
   - *修复*：注入行加既有 130 处 seam 同款守卫 `(typeof AppState !== "undefined" && AppState.get) ? AppState.get("messages") : <降级>`，并新增顶层活别名 `var __msgBox = { get value(){ return messages; } };`（getter 捕获顶层 let，重赋值自动跟随）作 AppState 缺失时的降级源。**契约锁 L3a/L3b 另发现**：顶层别名行的注释里写 "AppState" 字样会撞「col-0 不得有 const/let/var + AppState 的 boot-reach 行」，须去掉该字样。

2. **`const` 撞整体重赋值**。含 `messages = 新数组` 的函数里，注入的 `const messages` 让原有「整体重赋值」变成「对 const 赋值」，运行时抛 `TypeError: Assignment to constant variable`（test_edit_resend 真实触发）。
   - *修复*：撤销所有「体内含整体重赋值」函数的注入（撤 7 个）。它们「读顶层 let + set seam 双写」本就能自洽工作。

3. **async 函数的 const 入口快照失效**。`async function streamAssistant` 等注入 `const messages = AppState.get(...)` 后，`await` 跨点后顶层 `let messages` 已被别处整体重赋值换新数组，但 const 局部仍指**旧数组**——渲染链 `updateAssistant→paintBubble` 拿到错位的消息、bubble 无子元素，抛 `TypeError: Cannot read properties of null (reading 'firstElementChild')`。
   - *修复*：撤销所有「体内含 await」函数的注入（撤 10 个）。

**二分坐实（决定性证据）**：撤销 await/整体赋值注入后剩 21 个「纯同步读」函数，仍崩。二分验证：

| 注入子集 | 单独注入是否崩 stream_done |
|---|---|
| half1（10 注入） | 否 |
| half2（11 注入） | 否 |
| 仅 `__msgBox` 别名（0 注入） | 否 |
| 干净 HEAD 基线 | 否 |
| **全部 21 注入叠加** | **是** |

**根因定论**：`messages` 被 stream/compact **异步渲染链**密集读写、跨 `await` 整体换引用。`const messages = AppState.get()` 是「函数入口时刻的数组快照」，await 跨点后顶层 let 已换新数组，const 局部仍指旧数组 → 渲染时序错乱。**const 局部遮蔽对「高频异步数组」本质不适用**，无论函数本身是否含 await——只要它处在异步渲染回调链里就会中招。故据全局操作约定「停止沿用失败结论、回到真实证据」，本轮把 messages 接管**安全回退到干净 HEAD**（不把一个会让 90+ harness + 真实渲染链都崩的设计塞进主干），全套回归 0 FAIL 坐实无损。

---

## 3. 正确方案：读点现取（read-through）

**原则**：每个 messages **读点**就地把标识符 `messages` 替换为一个**每次求值都现读 seam 最新引用**的表达式，**不做任何函数级 const 局部遮蔽**。这样 await 跨点、嵌套回调、异步渲染都始终拿当前权威数组。

**单个读点的标准替换形态**（沿用收态期 typeof 守卫铁律）：

```js
// 旧（读顶层 let）
const last = messages[messages.length - 1];

// 新（读点现取 seam 最新引用；AppState 缺失的 harness 降级读顶层 let 别名）
const __ms = (typeof AppState !== "undefined" && AppState.get && AppState.get("messages")) || __msgBox.value;
const last = __ms[__ms.length - 1];
```

- **必须最外层加括号**（takeover-plan §5.2 实测坑：`!GET ? a : b` 会因三元优先级把裸 `AppState.get` 在无 AppState 的 realm 炸 ReferenceError）。
- **降级源 `__msgBox.value`**：顶层一个 `var __msgBox = { get value(){ return messages; } };`（getter 活别名，捕获顶层 let、重赋值跟随），仅供「不加载 app_core 的 harness」降级用；真实页面 AppState 恒在、不走降级。
- **`|| __msgBox.value` 而非三元**：覆盖「AppState 已定义但 messages 尚未 register」的 boot 窗口（get 返回 undefined 也降级）。空数组 `[]` 是 truthy、不降级——正确。

**写点不动**（沿用收态法）：20 处整体重赋值已自带 `AppState.set` 双写；8 处原地 mutate 保同一引用、seam 自动可见。接管只改**读点**。

**逐函数策略**（按 §1 侦察的 49 函数分布分批）：

- **同步纯读函数**（最多、最低风险）先批——读点全在同步代码里，逐个把 `messages` 读点换成现取表达式。
- **async 读函数**（streamAssistant 等）次批——现取表达式天然规避 await 快照坑（每次都现读），是 read-through 相对 const 的核心优势。
- **mutate 函数**：`messages.push(...)` 等若要保持「seam 引用即真相」，读点现取的 `__ms.push(...)` 与原 `messages.push(...)` 等价（同一数组）；若函数体内混有读+mutate，用现取的 `__ms` 统一即可，**绝不把 mutate 改走 set 新值**（参 renderGallery 闪烁教训）。

**退役顶层 let**：49 函数读点全接管后，`let messages`（L1635）退役为注释、`__msgBox` getter 的 `return messages` 改 `return AppState.get("messages")` 或保留作降级——按 takeover-plan「词法标识符退役 + decoy 证 load-bearing」口径处理。

---

## 4. 与 settings / 标量的形态差异（为何它们能用更简形态）

| 状态 | 形态 | await 跨点换引用风险 | 接管可用形态 |
|---|---|---|---|
| `messages` / `sessions` | 高频异步数组（stream 链 await 跨点整体换引用） | **高** | 仅 read-through 现取；**禁 const 遮蔽** |
| `settings` | 对象，整体重赋值仅 2 处（boot/s-apply）、属性写全是 mutate 同引用 | 低 | read-through 成立，且可用模块级访问器 `_S()` 简化（每次现读 seam 对象、await 也拿最新） |
| 标量 `maxCtx`/`activeId`/`lastPromptTokens`/`lastCacheTokens` | number/string/null 值快照 | — | read-through 成立（takeover-plan §5.1/§5.2/§5.3 已实测三例全 GREEN） |

**关键**：const 遮蔽只对「不跨 await 换引用的低频状态」碰巧成立（标量、settings 因整体换引用极少），对 messages 这类高频异步数组**必崩**。统一用 read-through 现取可覆盖全部形态，是唯一安全不变式。

---

## 5. 落地纪律与验收（沿用 takeover-plan §7）

- 改 app.js 前备份 `.bak-*`；逐处**精确唯一锚点**替换读点 + 断言命中数；按真实行尾（app.js = CRLF）写回。
- 每批（同步纯读 / async 读 / mutate）一个 commit + 一个 baseline tag（本地不推，E/F 双盘 bundle 兜底），批间可单点回滚。
- 每批：`node --check` → 对应 jsdom 门禁 GREEN → `tools/run_tests.py` 全套 `REGRESSION: ALL GREEN` → `git diff --numstat == --ignore-cr-at-eol` 零行尾污染 → commit -F（UTF-8 文件）。
- 门禁：`tests/test_app_core_contract.mjs` messages 接管 section 锁「register 保留 + 20 写 set-sync 完整 + 读点走 seam 现取 + 词法标识符退役 + 绝不 col-0 boot-reach」，含 **decoy**（把任一读点写回 const 遮蔽或裸 let 应翻红）证接缝 load-bearing。
- **适配面预期**：messages 的 harness 引用全在 boot 真 app.js 侧（`new Function` 注入型 0 个），read-through 后 boot harness 因 realm 内 AppState register 同一数组引用**自动兼容**，适配成本应远小于 maxCtx 的 11 个（详 takeover-plan §5.3）。

---

## 6. 关联

- 总立项：`docs/appstate-takeover-plan.md`（+ `.en.md`）——本文是其阶段 2 里 messages 项的**专项方案 + 证伪记录**。
- 路线图标注：`docs/app-module-split-plan.md`（+ `.en.md`）AppState 收态节已补「const 局部遮蔽证伪」引文块。
- 接缝契约门禁：`tests/test_app_core_contract.mjs`（messages register/set-sync 锁现属收态 L16，接管后升级）。
- 回滚点账本：`Nebula-agent/docs/baseline-tag-archive.md`（+ `.en.md`）。
