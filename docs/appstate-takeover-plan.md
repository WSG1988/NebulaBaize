**简体中文** | [English](appstate-takeover-plan.en.md)

# AppState 接管读点 / 退役 let 双写 · 立项文档

> **一句话目标**：把 app.js 顶层核心 `let` 状态从「双写 seam」（`let` 词法绑定 + `AppState.set` 跟随）推进到「AppState 单一真相源」——读点改走 `AppState.get(...)`、退役冗余的 `let` 双写，让视图/流式函数能彻底解耦 app.js 的 realm 顶层词法、按接缝批量搬出。
>
> **立项状态**：✅ 前置（收态试点七步）已收官、账本完整可回滚（tag `v-baseline-2026-12-07-g` … `-m`，仅本地）；⏳ 本立项**尚未开工**，属比试点更大一档的重构，单独立项、按需启动。

---

## 1. 背景：收态试点七步已收官

`docs/app-module-split-plan.md` 把 app.js 单体拆成三档（A 纯叶子→`app_calc.js` / B 单 store 数据层→`app_data.js` / C 视图 AppState namespace）。C 档深拆的前置是把散落的顶层状态收进单一真相源。为此先立了 `app_core.js` 的 `window.AppState` 接缝（`register` / `get` / `set` / `has` / `keys`，IIFE + `__core__` 幂等守卫）。

随后主人拍板**逐步小步试点**，按引用面从小到大逐个把核心 `let` 收进 seam。截至 2026-12-08，**七步全部落地**，核心 `let` 池已清空：

| 步 | let | 语义形态 | seam 真相源 | set 点数 | 门禁 | baseline tag（仅本地） |
|---|---|---|---|---|---|---|
| 1 | `settings` | 对象（整体换） | 引用 | 2 | L15 | `v-baseline-2026-12-07-g` |
| 2 | `messages` | 数组（原地 mutate 免 set） | 引用 | 20 | L16 | `-h` |
| 3 | `maxCtx` | 标量 number | 值快照 | 2 | L17 | `-i` |
| 4 | `lastPromptTokens` | 标量·带同 let 行姊妹 | 值快照 | 5 | L18 | `-j` |
| 5 | `activeId` | 标量 string/null·独占行 | 值快照 | 10 | L19 | `-k` |
| 6 | `lastCacheTokens` | 标量·带姊妹·跨行三元 | 值快照 | 4 | L18d 翻正 + L20 | `-l` |
| 7 | `sessions` | 数组（原地 mutate 免 set） | 引用 | 5 | L21（含数组专属 L21d） | `-m` |

每步均**渐进登记双写**（见 §2）、全程零行为改动、独立 commit + 独立 baseline tag（可单点回滚），且每步 `tools/run_tests.py` 跑出 `REGRESSION: ALL GREEN`。最终权威 HEAD `eec27a9` 已固化进 E/F 双盘 bundle。

---

## 2. 什么是「收态」，它有什么用

**收态**＝把 app.js 顶层那些散落的全局 `let` 状态，逐个登记进 `window.AppState` 这个**单一真相源**（seam），让「系统当前的真实状态」有一个统一、可枚举、可被任意模块读取的归属地——而不是靠 app.js 这个 5 万行单体文件顶层的几个词法变量各自持有。

**它解决的根问题**：巨石文件里状态与视图**多对多耦合**——任何视图函数都隐式读顶层 `let`，于是想把某个视图函数搬出 app.js（拆成独立模块）几乎不可能：它一搬走就够不到那些 `const`/`let`（不 hoist 上 window）。这正是 split-plan 里 C 档「视图拆不动」的卡点。收态把状态归属从「app.js 词法作用域」改成「AppState 接缝」，状态就**不再属于 app.js**，视图函数才能解耦搬出。

**为什么分「试点」和「接管」两步（价值与代价的权衡）**：

- **试点期＝双写、零风险**：只 `register` 真相源 + 在「整体换引用」处 `set` 同步，**完全不动读点**。行为逐字节不变，所有既有 jsdom harness（它们 boot app.js 后直接读 realm 顶层 `let` 做断言）零改动仍全绿。这一步**不减行、不改行为**，但把「单一真相源」这条腿先站稳，是**必要铺垫**。
- **接管期＝改读点、有风险**：让读点也改走 `AppState.get(...)`、退役冗余的 `let` 双写。这一步才真正**解除视图函数对 app.js 词法的依赖**，收益大；但它**改读点语义**、要同步改所有依赖 realm 顶层 `let` 的 harness，属更大一档重构——故本立项把它单列，不与试点混做。

**已兑现的价值（当下就生效，无需等接管）**：

1. `AppState.keys()` 可枚举全部已收状态 → 跨模块/调试/面板可只读访问统一状态图。
2. 为 `resolveHelper` 之外的「状态跨模块流动」铺好合法接缝——下一批要读写共享态的 C 档叶子（如要调共享状态的视图函数）搬出时不再是「把依赖换个地方」，而是走已铺好的 seam。
3. 收态七步各配门禁（L15–L21）锁死「真相源登记 + set-sync 完整性 + 数组 mutate 免 set + 绝不 col-0 boot-reach」，是回归网里防状态漂移的长期护栏。

---

## 3. 现状：双写 seam 模式详解（本立项的起点）

试点落地后，每个已收状态处于「**双写**」态——同一份状态有两个写入面，真相源在 seam：

```text
// (a) 登记真相源（boot 期，wiring IIFE 内，typeof 守卫，绝不 col-0）
window.AppState.register("messages", messages);   // 对象/数组：登记引用初值；标量：登记值快照占位

// (b) 只在「整体换引用」处 set-sync，让 seam 跟随新值（typeof 守卫，结束分号后同行追加）
messages = newArray;   if (typeof AppState !== "undefined" && AppState.set) AppState.set("messages", messages);
```

**三形态的 set 规则（load-bearing，门禁据此锁）**：

| 形态 | `register` 登记什么 | 原地 mutate | 整体重新赋值 `= 新值` |
|---|---|---|---|
| 对象（`settings`） | 引用 | 属性改 → seam 自动可见、**免 set** | 丢引用 → **必须 set** |
| 数组（`messages`/`sessions`） | 引用 | `push/splice/sort` → 同引用、**免 set** | `= 新数组` → **必须 set** |
| 标量（number/string/null） | 值快照 | —（无 mutate） | 每处 `= X` → **每处必须 set**（seam 靠 set 跟随） |

**两条已沉淀的健壮性铁律（接管期同样必须守）**：

- **typeof 守卫**：guard 一律写 `if (typeof AppState !== "undefined" && AppState.set)`，绝不写 `if (window.AppState && ...)`。原因：`test_precondense_*` 用纯 Node `makeScope` eval 函数源码、scope 里没有 `window`，回滚路径真实执行到时 `window` 会抛 `ReferenceError`；`typeof` 对未声明标识符不抛，三 scope（makeScope / 无 window / omit app_core）均安全短路。
- **绝不 col-0 初始化**：所有 `register`/`set` 行必须缩进（藏在 runtime guard / 函数体内），绝不作顶层 `const|let|var` 初始化器——否则 boot 期就 boot-reach，会撞上 ~90 个「只 eval app.js 不带 app_core」的 harness。

---

## 4. 下阶段目标：接管读点 + 退役 let 双写

**目标态**：状态只经 AppState 流动，app.js 顶层不再持有这些 `let`（或仅保留过渡别名）。读点 `settings.x` → `AppState.get("settings").x`；写点统一走 `AppState.set(...)`；移除试点期为兼容 harness 而保留的 `let` 双写。

**这一步真正解锁的**：视图/流式函数搬出 app.js 时不再依赖 realm 顶层词法，可按 split-plan 施工图「第二步起」批量 byte-identical 搬出。

---

## 5. 施工图（每阶段独立 commit + 独立 baseline tag，可单点回滚）

> **Baseline tag 命名槽预登记（2026-12-08 拍板）**：本立项四阶段各预占一枚 `v-baseline-<业务日>-<字母>` tag 字母，落地时按当时账本速览最新业务日续用（若已过期/冲突则按既有「遇日期歧义直接续账本字母」惯例续新字母）。**四枚按阶段预留，防止后续多任务并发抢占字母致连续性断裂**。

| 阶段 | 预留 tag 字母（当前账本速览最新业务日 2026-12-07 续字） | 落地状态 |
|---|---|---|
| 阶段 0（lastCacheTokens 接管试水） | `v-baseline-2026-12-07-n` | ✅ **已落地（2026-12-08）**——见 §5.1 实测结论 |
| 阶段 1（harness 适配层先行） | 未单独打 tag（`6fe42f5` 功能 commit；最近 baseline `-o` 指向其前的收态规则落账 `aacb1b5`，非本接管本身） | 🟡 **已开工（2026-12-08）**——lastPromptTokens（lastCacheTokens 同 let 行姊妹）退役 let 双写；实测适配 11 个 harness（boot 真 app.js 4 + 假作用域 seam mock 7）。见 §5.2 |
| 阶段 2（按形态分批退役 let 双写） | `v-baseline-2026-12-07-p/-q/-r`（settings 接管三批，已真打，非预留） | 🟡 **进行中（2026-12-08）**——maxCtx 标量（`74ae702`，36 读走 seam + 2 写 set 新值 + register 0）**已退役**；`settings` 对象读点接管**三批已全部完成**（批1 `8b35dca` / tag `-p`：同步纯读 70 读点走 `__SS()` seam；批2 `5093b06` / tag `-q`：4 个 async 读函数读点走 seam；批3 `fc775b7` / tag `-r`：常规执行路径读点统一走 seam、退役 let 双写降级别名保留）。余 `sessions`/`activeId` 待接管（sessions 视图直读高读点，是切 view 簇的唯一剩余前置）。见 §5.3 |
| 阶段 3（视图函数按接缝批量搬出） | 无专属 tag（原预留的 `-q` 已被阶段 2 settings 接管批2 `5093b06` 占用，见 §5.3） | ⏳ **未开工**（视图函数 seam 批量搬出尚未启动；git log 实测：12-07 之后仅有 linkifyUrls 单叶子搬出的 boot 修复 `6ceae32` 与 boot 链适配清单 `b9f0732`，无阶段 3 批量搬出 commit。前置 = sessions 读点接管未完，见 §5.3/§5.4） |

> 若后续新增工作线插入字母（如别线先落 `-n`），本立项四枚字母整体后移，账本续字母即可；预占的语义是「这四阶段各会产一枚 tag」，不是硬绑死字母本身。

> 沿用既有铁律：含中文的前端文件用文件工具（UTF-8）读写；改 app.js 前先备份 `.bak-*`，逐处断言命中=1 的精确锚点替换；改完 `node --check` + 跑对应 jsdom 门禁 + `tools/run_tests.py` 全套 ALL GREEN；`git diff --numstat == --ignore-cr-at-eol` 零行尾污染才 commit。

1. **阶段 0 · 选一个最小状态试水接管（低风险探针）** ✅ **已试水完成（2026-12-08，tag 见下 §5.1）**：挑引用面最小的已收标量 `lastCacheTokens` 做「接管试点」：读点逐个改成 `AppState.get("lastCacheTokens")`、退役该 `let` 双写、跑全套回归。验证「退役 let 会不会破 harness 断言」这一最大不确定性，得到可控样本后再扩面。
§5.1 实测结论：适配面比预估更小——生产 7 处（声明摘姊妹半边 / register 初值改字面 `0` / 4 写点改直接 `AppState.set("lastCacheTokens", <新值>)`，含一处跨行三元改用局部块 `{ const __nxtCache = …: AppState.get(…); set(…, __nxtCache); }` / 2 读点改 `AppState.get`）+ harness 仅 1 处（`test_stream_intel.mjs` L87 闭包 `() => lastCacheTokens`→`() => AppState.get("lastCacheTokens")`，**boot 链已含 `app_core.js`，seam 天然可达、无需任何适配层**）+ 门禁翻正 1 块（`test_app_core_contract.mjs` L18c/L18d/L20 重写为锁「读写全走 seam + 词法标识符退役」，含接管专属 decoy：把任一处写回退试点旧形态则词法锁翻红）。**关键结论**：阶段 1「harness 适配层先行」对本状态近乎零成本——boot 已加载 app_core.js 的 harness 改一个闭包即可；最大不确定性（退役 let 破 harness 断言）已证可控。全套回归 `REGRESSION: ALL GREEN`（subprocess rc=0）、`test_stream_intel` 实测 `12345/6789` 读写经 seam 跑通。

### §5.2 lastPromptTokens 接管实测结论（2026-12-08，commit `6fe42f5`，未单独打 baseline tag）
lastPromptTokens 是 lastCacheTokens 的同 let 行姊妹，按 §5.1 同法退役词法绑定（声明注释化 / register 初值 0 / 5 写点直接 set(…,新值) / 12 读点走 AppState.get）。**关键新发现**：读点出现在 `!lastPromptTokens` 取反语境时，`!GET ? a : b` 会因三元优先级把 `!(guard)` 当条件、裸调 AppState.get 在无 AppState 的 realm 炸 ReferenceError——**GET 串必须加最外层括号**（lastCacheTokens 那次全是 `||0` 语境侥幸无此坑）。实测 harness 适配面 = **11 个**（boot 真 app.js 型 4 个读写器直改 seam；new Function/AsyncFunction 假作用域型 7 个注入 AppState seam mock 桥接各自 lpt 源；inject_guard_parity 因 grab 生产源码后需反接管——GET 串 split/join 全局回形参，body 含两处 GET）。门禁 test_app_core_contract L18 section 级翻正锁「register 0 + 5 写 + 12 读 + 词法退役」含接管专属 decoy。全套回归 ALL GREEN。

### §5.3 maxCtx 标量接管实测结论（2026-12-08，commit `74ae702`，未单独打 baseline tag）
maxCtx 是阶段 2「按形态分批退役」的首个**标量 number**。接管前为渐进登记双写（register 快照 + 每赋值 set-sync，词法 let 仍读写）；接管后声明注释化 / register 初值 0 / 2 写点直接 set(…,新值)（__mxEng/_declW）/ **36 读点走 AppState.get**（带最外层括号修 `!GET ?` 优先级；按出现次数计因部分行一行含 2 读点）。number 是值类型 → seam 不活引用跟随，故每写点必显式 set 新值（无 set-sync）。实测 harness 适配面 = **11 个**（7 boot 型补 app_core.js 链 + setMaxCtx 走 seam；4 假作用域型扩展现有 mock 加 maxCtx 分支）。给 boot harness 补 app_core 链使 compact_target/compact_fallback 成「新链」→ 同 commit 登记进 `_tri_party_baseline.json`（T3）。门禁 test_app_core_contract L17 翻正锁「register 0 + 2 写 + 36 读次数 + 词法退役」含接管专属 decoy。全套回归 ALL GREEN。**尚未退役**：settings（~150 读点，适配面最大）/ messages（数组 94 读 + 20 赋值 + 8 原地 mutate）/ activeId / sessions。

### §5.4 视图簇切换实测结论（2026-12-21，A2 止损；结论登记在 split-plan C 档 commit `53ed2b9`，本次实验未单独打 tag）
主人拍板试切 C 档视图簇（阶段 3 预演）：把 `renderSessions` 闭包整簇（含 `renderSpark` 共 20 视图渲染叶）byte-identical 搬入新建 `view_sessions.js`（紧邻 app.js 之前、同 realm 连续加载，模拟真实相邻 `<script>` 的全局词法可见），并给 186 个异质 boot 链批量补腿后，全套金标准仍残 26 FAIL。四类固有连锁实测定位：
- ① **提前加载改变 app.js 顶层副作用顺序** → 行为断言漂移（boot 不崩但取值 `got low`）。邻接同 realm 只能消 `renderSessions is not defined`，消不了时序漂移。
- ② **boot+bootLean 两条链 eval 进同一 window、各补一次 app_calc** → `TOOLCALL_TAG_RE already declared`（补腿器按「整个文件前缀」判重跨了不同 realm 的链，需改「按语句边界」判重，仍难一把区分同 window 多链）。
- ③ **`renderSessions` 体内引 8 个 app.js 顶层可变 `let`**（sessions / workspaces / sparkFilter / looseCollapsed / batchMode / sparkSortMode / sparkGroupsCollapsed / batchSel 等）跨 realm TDZ——**需先经 §4 接管期把读点改走 seam 才根治**。
- ④ index_verinject（锁恰好 7 个 `?v=` 戳，第 8 个正当推翻）+ tri_party baseline 等**跨文件门禁联动**。

**核心结论（固化本立项判据）**：本文 §1「收态试点七步已收官」是**双写**态（试点只 `register` + 写点 `set-sync`，**读点不收**、`let` 词法绑定仍在 app.js realm）。视图簇切出的真正前置是 **§4/§5 阶段 2「接管期」按形态把读点也改走 seam、退役冗余 `let`**——只有读点退役后，视图函数才不再够不到 app.js 顶层词法、才能跨 realm 搬出而不 TDZ。故「切视图簇」排在阶段 2 之后：必须先做完相关状态的读点接管（尤其 `sessions`/`settings` 这些视图直读的高读点状态），再切簇。瘦 252 行不抵「改全局初始化时序 + 读点接管 + 186 链 realm 化 + 多门禁联动」这笔前置债，故本次 **A2 止损**回退到 52d259d 全绿；补腿器（按语句边界判重的 batch2，已扶正为 `tools/` 可复用脚本 + 纯 stdlib 单测登记 run_tests）与 view_sessions 实验作为日后阶段 2 完成、正式做阶段 3 时可复用基建沉淀。与 `docs/app-module-split-plan.md` C 档进度节互为引用。


2. **阶段 1 · harness 适配层先行（关键前置）**：在退役任何 `let` 前，先建一个 realm 内的读点适配——要么把所有 jsdom harness 的断言从读 realm 顶层 `let`（`settings`/`messages`/…）改读 `AppState.get(...)`，要么在 harness boot 后注入别名 `let settings = AppState.get("settings")` 桥接。判据：现有 ~90+ harness 逐个跑 GREEN。**这一步是接管期的真正主成本**（收态期只登记、harness 零改动；接管期 harness 是要偿还的债）。

3. **阶段 2 · 按形态分批退役 let 双写**：
   - 标量最简（无 mutate、读点全是 `get`）：先批。
   - 数组/对象：mutate 点（`push`/属性改）需决定「经 seam 取引用后原地改」还是「改走 set 新值」，逐点研判（镜像收态期「mutate 免 set / 整体换 set」的形态差异，别一刀切）。
   - 每批一个 commit + 一个 tag，批间可回滚。

4. **阶段 3 · 视图函数按接缝批量搬出**：读点退役后，视图/流式函数搬入 `app_core.js`（或新模块）时走 `AppState.get/set` + 必要时 `resolveHelper` 取纯 helper，逐个 byte-identical、每搬一个跑全套回归。回到 split-plan C 档深拆主线。

---

## 6. 风险与对策

| 风险 | 后果 | 对策 |
|---|---|---|
| harness 依赖 realm 顶层 `let` 断言 | 退役 let 后 jsdom 门禁大面积 ReferenceError 假崩 | 阶段 1 适配层先行；先阶段 0 单状态试水量出适配面 |
| 数组 mutate 改走 set 新值致行为漂移 | 每拍重建引用 → 渲染闪烁/监听失效（参 `renderGallery` 闪烁教训） | 数组/对象 mutate 保持「经 seam 取同引用原地改」，不轻改 set 新值 |
| 跨行三元/多行表达式读点改写 | 替换拆断语句 | 沿用收态期「精确唯一锚点逐点 replace + 断言命中」法 |
| 读点数量巨大（`settings` ~150 读点） | 一次改全风险集中 | 按状态分阶段、每状态再按模块分批；优先低风险状态 |
| boot 链多文件 eval 顺序 | app_core 未先加载 → seam 未就绪 | 沿用 `index.html` 加载序锁 + IIFE `__core__` 幂等守卫 |

---

## 7. 验收判据

- 每阶段：`node --check` app.js 过 → 对应 jsdom 门禁 GREEN → `tools/run_tests.py` 全套 `REGRESSION: ALL GREEN`。
- 每个退役 `let` 的接管改动配 **decoy**（剥掉 seam 读点应翻红）证接缝 load-bearing、非装饰。
- 行尾：`git diff --numstat == --ignore-cr-at-eol` 相等（零 CRLF/LF 污染）。
- 每阶段 commit + push origin/main（先 0 0 再 push），并打**本地** baseline tag（`v-baseline-*` 按惯例不推 origin，由 E/F 双盘 bundle 兜底）。

---

## 8. 关联

- 拆分总计划：`docs/app-module-split-plan.md`（+ `.en.md`）——本文承接其 C 档「AppState 收态大重构·日后路线图」节（§4–§5），不重复其叶级进度账。
- 接缝契约门禁：`tests/test_app_core_contract.mjs`（L1–L21，含收态七步 L15–L21 与各自 decoy）。
- 回滚点账本：`Nebula-agent/docs/baseline-tag-archive.md`（+ `.en.md`），速览最新回滚点 = `v-baseline-2026-12-07-m`（commit `c706cda`）。
- 触发条件：主人决定真正解耦视图层 / 需要把读写共享状态的视图函数搬出 app.js 时启动本立项。
