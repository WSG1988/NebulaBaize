**简体中文** | [English](settings-readthrough-takeover.en.md)

# settings 读点现取接管方案（与 messages 方案对称）

> **一句话目标**：把 `settings` 从「双写 seam（顶层 `let settings` + 整体重赋值处 set 跟随）」推进到「AppState 单一真相源」——读点改走 seam **现取**最新对象、退役冗余 `let` 双写。
>
> **与 messages 的关系**：本文与 [`docs/messages-readthrough-takeover.md`](messages-readthrough-takeover.md) 对称。messages 是「数组型状态、const 模型已被实测证伪」的案例；settings 是「对象型状态、读点现取成立、但有特定适配面」的案例。两者共同证明：**读点现取（fetch-fresh）是接管任意 AppState 状态的唯一安全不变式**，const 局部遮蔽只对不跨 await 换引用的状态碰巧成立。
>
> **状态**：🟡 阶段1 试点（同步纯读函数读点 70 处已改）已在 app.js 工作树落地，**全套适配未转绿、未 commit**；本方案含本轮实测坐实的「三类适配面 + 每类标准动作」，供续跑批直接复用。

---

## 1. 规模（实测坐实）

app.js 里 `settings` 词法引用（侦察脚本 `_qr.py`，上轮 + 本轮重取一致）：

| 类别 | 数量 | 说明 |
|---|---|---|
| 总引用 | ~95 | 散布在约 **31 个函数（27 同步 + 4 异步）+ 顶层** |
| 整体重赋值 `settings = {...}` | 2 | boot（L351 区）/ s-apply.onclick（L11375 区）；**两处均已自带 `AppState.set` 双写** |
| 属性写 `settings.X =` | 12+ | 全是 **mutate 同一对象引用**，收态期已确证 seam 自动可见、免 set |
| 守卫读点（`typeof settings` / `settings &&` / `&& settings`） | 13 | 接管时**保留不动**（其语义本就是「顶层 let 是否存在」的降级判断） |

**关键安全前提（本轮实测坐实，决定接管可行）**：
- settings 是**对象**、`AppState.register`（L6986 区）持同一引用；整体重赋值仅 2 处、且都 set 同步 seam。
- s-apply.onclick（async）里 `settings = {...}`（L11375）→ `AppState.set`（L11427）**之间无 await 夹读点**；boot 区 L351→L352 紧邻。故 seam 对象在任何 await 跨点前后都已被同步，读点现取读 seam 不会读旧对象——**不撞 messages 的 await 快照坑**。

---

## 2. 接管形态：顶层活访问器 `__SS()`（冻结选型，附实测对比）

**采用**：在顶层 `let settings` 声明后加一个函数声明：

```js
function __SS() { return (typeof AppState !== "undefined" && AppState.get && AppState.get("settings")) || settings; }
```

- 函数体内引用 `settings`/`AppState` 仅在调用时求值（boot-reach-safe、非 col-0，不撞契约锁 L3a/L3b）；函数声明 hoist。
- 每次调用现读 seam 最新对象（AppState 在时）、AppState 缺失（harness 无 app_core）时降级读顶层 `let settings`。
- 读点 `settings.X` → `__SS().X`。

**为何不用内联长表达式**（本轮实测两类各跑一遍对比，这是冻结决策的依据）：

| 适配面 | 内联现取表达式（每读点 ~100 字符） | 顶层活访问器 `__SS()` |
|---|---|---|
| 静态 needle / slice-marker 锁 | 把 marker 撑成 100 字符脆串（如 arc 的 `if (settings.archiveOn && …)` slice 起点），失配即假红、不可维护 ❌ | `settings.`→`__SS().` 短替换，needle 仍可读 ✓ |
| boot 行为 harness setSettings 补 seam | 必须（与形态无关） | 必须（与形态无关） |
| grab-closure / 假作用域 harness 运行时桥接 | 零改动（闭包内已有 `settings` 可降级）✓ | 注入 `__SS` 符号（new Function 形参 / 闭包注入 `__SS: () => settings`） |

内联牺牲「静态锁可维护性」（脆 needle 假红难查，风险高），`__SS()` 牺牲「机械清晰的运行时桥接」（一次性、低风险）。**冻结选 `__SS()`**。

---

## 3. 三类适配面 + 每类标准动作（本轮全部实测坐实）

把 `__SS()` 批1（70 同步读点）跑全套，quick 档 14 个门禁红，逐一定位根因分三类：

### 类型 A — BRIDGE：运行时缺 `__SS` 符号
**症状**：`ReferenceError: __SS is not defined`。
**真因**：grab-closure harness（`new Function` 抽取生产函数源码 eval 进自带闭包）或假作用域 harness 的闭包/形参里有 `settings` 但没 `__SS`。
**标准动作**：在 harness 注入符号处补 `__SS`——`new Function(...,"settings","__SS",...)` 形参加 `"__SS"` 且传 `() => settings`；grab-closure 闭包对象里加 `__SS: () => settings`。
**已知样本**：test_autoresume_lanes / test_contention_lane / test_autocompact_retry / test_early_done_lane / test_owner_binding_jsdom / test_precondense_loopcap / test_compact_link_fold。

### 类型 B — SEAM：harness setSettings 换引用未同步 seam
**症状**：OFF 场景行为不符（如「autoWriteOn 设 FALSE 但读成 true」）。
**真因**：boot harness 的 `setSettings` shim 写的是 `settings = Object.assign({}, settings, s)`——**换顶层 let 引用却不 set seam**；生产代码 s-apply 换引用必 `AppState.set` 双写，harness 模拟不完整。读点现取优先读 seam（register 时旧对象）→ 读成旧值。
**标准动作**：shim 补一行 seam 同步：`settings = Object.assign({}, settings, s); if (typeof AppState!=="undefined"&&AppState.set) AppState.set("settings", settings);`。
**已坐实**：给 test_auto_memory 的 setSettings 补此行后 rc=0 转绿（本轮实测）。
**已知样本**：test_auto_memory / test_stream_intel / test_autorules_dynamic / test_autoresume_floor（待逐个核实）。

### 类型 C — NEEDLE：静态锁锁生产源码原文
**症状**：断言锁「生产源码含某 `settings.X` 原文串/marker」失配（decoy 差分随之翻红）。
**真因**：门禁用 `src.includes("settings.precondenseMax")` 之类锁生产源码原文，接管后变 `__SS().precondenseMax`，旧串失配。
**标准动作**：把 needle 串里被接管的读点 `settings.`→`__SS().`；**decoy 差分须保持 load-bearing**（decoy 用的"坏值"仍应是"未接管/错误值"，不能因换写法而失效）。
**已知样本**：test_arc_content_system_mount（B1 slice marker）/ test_precondense_loopcap（getter defined）/ test_contention_lane（T4 decoy）/ test_output_ceiling / tools/_autorules_gate.py。

> **铁律**：适配只许「锁新事实」，不许为了让绿而删断言/放宽判定。三类动作都对齐 messages 文档 §5 的「契约锁更新锁行为不锁旧形态」精神。

### 边界 — 批3 不接管的两类读点（按锁定的 `settings.` 原文保留）

批3 接管「常规执行路径」上的读点后，有两类读点**必须保留 `settings.` 原文、不得接管为 `__SS()`**（否则 harness/门禁假红或生产崩），它们彼此与 A/B/C 三类适配面正交：

1. **sandbox 提取体**：被门禁用 `new Function("settings", …)` 之类抽成 settings-only 沙箱独立运行的纯体——沙箱只注入 `settings` 形参、没有 `__SS`。接管会让探针 `ReferenceError: __SS is not defined`。已知样本：`app_core.js` 的 `onTool`（`settings.toolRunOpen`，是 seam 装配器本体）、`test_defaults_version_migrate` 的 migration 提取体。
2. **static 锁原文**：门禁用 `src.includes("…settings.X…")` 直接锁生产源码原文串的断言（≠ C 类的「把 needle 改 `__SS()` 仍 load-bearing」——这类锁的语义本就是「该读点必须是 settings. 形态」，接管会改变被锁事实本身）。已知样本：`test_ledger_mgr_jsdom`（`settings.ledgerShowCards`）/ `test_compact_summary_budget_jsdom` S6.3（`JSON.stringify(settings)` s-setdefault）/ `test_sampling_snapshot_wiring`（`JSON.stringify(settings)` reportSampling body + 紧邻 `reportSampling()` 的 `store.set("sampling", settings)`）。

> **判据（决定某读点接管/保留）**：先问「这处读点是否被抽到无 `__SS` 的 settings-only 沙箱里独立求值，或被 static 锁当作『必须是 settings. 形态』的事实锁住？」——是则保留 `settings.` 原文，否则（常规执行路径、纯运行期读点）接管为 `__SS()`。退役顶层 `let settings` 后它仍是 seam 缺席时的**只读降级别名**（真相源单一=AppState seam，非双写读路径），故 sandbox 体/锁原文引用 `settings` 在生产走词法别名、在 harness 走 realm-local 绑定，两边都不悬空。

---

### seam 写点防漂移（接管之后的回归网）

接管完成后，seam 的真相源是 AppState，但「词法整体写」(X = 新值) 只改词法绑定、不改 seam 内的快照/引用，必须紧邻一条 `AppState.set("X", X)` 才不漂移。判定法：对每个已 `AppState.register` 的 key（activeId / sessions / maxCtx / lastPromptTokens / lastCacheTokens / messages / settings）扫其词法整体写，逐处核紧邻是否有匹配的 `AppState.set`；数组型 key 的**原地 mutate**（push/splice/pop/shift/length=[i]=）不改引用、seam 自动可见，**无需 set**（强制 set 反成冗余双写），漂移只发生在「整体重新赋值换新引用」。`let X=初值` 声明行是 register 前的初值占位，不算漂移。该判定已由 static 门禁固化：`tests/test_seam_writeset_drift.py`（已登记 run_tests SUITES）——S0 锁 register 在位、S1 锁整体写 set-sync、S2 报告数组原地 mutate、decoy 改名一处 set-sync 的 key 即翻红证 load-bearing。

## 4. 分批推进（按拍板：同步纯读 → async 读 → mutate）

- **批1（同步纯读函数读点）**：已完成 app.js 工作树 70 处 `settings.`→`__SS().`，node --check 绿。适配面 = 上 A/B/C 三类，逐个转绿后 commit（`8b35dca`）+ baseline tag `-p`（已入账本速览）。【已落】
- **批2（async 读函数读点）**：streamAssistant / unlockPrivate / maybeAutoLearn / s-apply.onclick 里的读点；读点现取天然规避 await 坑，适配面同 A/B/C。实测：streamAssistant/maybeAutoLearn 的同步纯读点已被批1 覆盖，批2 仅余 unlockPrivate 的 privateGateSha 守卫读点 + s-apply.onclick 的 archiveOn 读点接管；commit（`5093b06`）+ baseline tag `-q`（已入账本速览）。【已落】
- **批3（mutate 函数读点统一）**：函数体内读+mutate 混用的，mutate 走现取的同一引用 `__SS().x = v`（与原 `settings.x = v` 同对象等价），**绝不把属性写改成 set 新值**（参 renderGallery 闪烁教训：mutate 同引用 seam 自动可见）。
- **退役顶层 let**：全部读点接管后，`let settings`（L1609）退役为注释，`__SS()` 的 `|| settings` 降级源改指向 seam 自身或保留——按「词法标识符退役 + decoy 证 load-bearing」口径。

**每批纪律**（沿用 takeover-plan §7）：备份 `.bak-*` → 唯一锚点替换 + 断言命中 → `node --check` → 对应 jsdom 门禁绿 → `tools/run_tests.py` 全套 ALL GREEN → `git numstat == --ignore-cr-at-eol` → commit -F → baseline tag。

---

## 5. 与 messages 的本质区别（为何 settings 能继续、messages 须回退）

| | messages | settings |
|---|---|---|
| 形态 | 高频异步数组，stream 链 await 跨点**整体换引用** | 对象，整体重赋值仅 2 处已 set-sync、属性写全 mutate 同引用 |
| const 局部遮蔽 | **证伪**（await 后读旧快照、渲染崩） | 不适用此坑 |
| 读点现取 | 成立（唯一安全形态） | 成立（更可用活访问器简化） |
| 适配性质 | const 模型**本质不可行**→回退 | 读点现取**功能正确**、只是适配面大→分批推进 |

结论：settings 接管**功能正确**，适配面是「量」（A/B/C 三类、每类一个可复制动作）不是「不可行」，故按拍板分批 commit+tag 推进，不塞红主干。

---

## 6. 预登记 baseline tag 命名槽（本轮项3）

- 账本速览最新业务日=`v-baseline-2026-12-07-o`（速览「当前最新回滚点」指针，commit `aacb1b5`）。
- 按「速览业务日优先 + 同日续字母」铁律，settings 读点现取接管（批1 起每批 tag）的命名槽**预登记为 `v-baseline-2026-12-07-p`**（续 `-o`）。
- **批1 已实际打 tag `-p`、批2 已续字母打 tag `-q`，均已写入账本速览主体**（ledger-tag-parity 门禁校验速览登记的 tag 须在 git 真实存在——已满足，S8 真实仓库自举 ALL GREEN）。原预留口径「未打 tag 不写速览主体」在 tag 落地后据实更新。续惯例正式打 `-p` tag 并补登账本速览（中英对称）。

---

## 7. 关联

- 姊妹方案：`docs/messages-readthrough-takeover.md`（+ `.en.md`）——数组型状态、const 证伪。
- 总立项：`docs/appstate-takeover-plan.md`（+ `.en.md`）——settings 是其阶段2「按形态退役 let 双写」的对象之一。
- 路线图标注：`docs/app-module-split-plan.md`（+ `.en.md`）AppState 收态节。
- 接缝契约门禁：`tests/test_app_core_contract.mjs`（settings register + 写点 set-sync 锁）。
