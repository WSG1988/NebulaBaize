# app.js 模块化拆分计划（升级版）

> 升级日期：2026-12-09　决策依据：app.js 实测 13761 行 / 顶层 893 声明（633 函数 + 260 模块级共享状态）；
> index.html 四脚本皆为 classic script（无 type=module）→ 共享同一全局 realm，app_utils.js 已验证「纯函数摘到独立 classic script、调用点不改名」安全可行。

## 核心裁决：按「状态耦合度」分层拆，不按行数/视图硬切

「按视图拆」的直觉会撞上状态耦合最重的一批函数（视图函数读写 messages/settings/流式闭包，多对多）。
正确边界是按「是否依赖模块级共享状态」分三档，耦合越低越先拆。

| 档 | 内容 | 状态耦合 | 目标文件 | 风险 | 接线契约 |
|---|---|---|---|---|---|
| **A 纯叶子** | 压缩预算计算 / 惜字炉三段(省墨·哑火折·回春账)纯函数 / 模型纯判定 | ≈0（输入→输出） | `app_calc.js` | 低 | 复用 app_utils 模式：classic script 在 app.js 前加载、调用点不改名、配契约门禁 |
| **B 单 store 数据层** | spark / promptbook / seedbook / gallery 的 `*Load/*Save/*Toggle` | 只读写单一持久化对象 | `app_data.js` | 中 | store 句柄作参数注入，不裸引用全局 |
| **C 视图/面板/流式** | render(65) / stream / session / drawer / modal | 读写多状态、多对多 | app_chat / app_settings / app_gallery_view … | 高 | 须先把共享状态收进 `window.AppState` namespace + app_core 装配 + jsdom harness 改按序多文件 eval |

## 加载顺序（逐步演进，每阶段都是合法前端）

```
i18n.js → app_utils.js → [app_calc.js] → [app_data.js] → app.js
```

## 三阶段路线

- **阶段一（已完成 · A 强档）**：AST 扫描后坐实「真·零状态耦合（输入→输出）的可 byte-identical 搬的纯叶子仅 3 个」——`estMsgChars` / `modelCompareKey` / `modelSameWeights`，实测净减 app.js **~27 行**（非原估的 1200–1500；压缩预算组 + 惜字炉三函数依赖 `let maxCtx`/`settings` 可变全局，按计划纪律属 B 档留原处）。已搬到 `app_calc.js`，byte-identical 逐字节硬证 + 契约门禁 + 全套回归 ALL GREEN。注：原「不动任何 jsdom 测试的 boot 方式」经实测**证伪**——A 档一搬，boot `app.js` 的测试即 `ReferenceError`，必须给 7 个受影响测试加加载 `app_calc.js`（concat/inject/合并抽源三种 boot 模式）。
- **阶段二（B 档）**：单 store 数据层进 `app_data.js`，store 句柄参数化注入。
- **阶段三（C 档）**：立 AppState namespace + app_core 接线契约后才拆视图；jsdom 190 项 harness 一次性改多文件 boot。

## 阶段一执行结果（2026-12-05，commit 0e6649e / tag v-baseline-2026-12-05-a）

- **真·零状态耦合纯叶子 = 3 个**：`estMsgChars`（压缩预算的字符估算）、`modelCompareKey` + `modelSameWeights`（模型「同权重」判定对，互相引用故必须共址）。实测逐字节 byte-identical：659 / 213 / 303 字节与搬前备份完全相等。
- **被证伪的计划假设**：原「阶段一净减 1200–1500 行 + ≈0 耦合」偏乐观。AST 扫描（跳注释/字符串/模板/正则的花括号平衡定行区间 + 收集体内引用的 top-level 符号）显示：压缩预算组（`compactReqBudgetChars`/`compactChunkMaxTokens`/`computeTailBudgetChars`/`_compactInjectTok`/`autoCompactThreshold`）依赖 `let maxCtx`(L3644)/`let settings`(L1501) 可变全局，惜字炉三函数（`dedupeIdenticalToolResults`/`foldStaleToolResults`/`sealFruitlessSearches`）依赖 settings + 跨函数辅助——均非 byte-identical 可搬，归入 B 档（需参数注入模式）。
- **boot 接线修正（前几轮反复被打断的真因）**：搬走 boot 期被调的纯函数后，凡 inline 拼接 `app_utils.js + app.js` 或 inject index.html script-marker 来 boot 的测试若触到被搬函数即 `ReferenceError`。本轮接线 7 个：`test_model_dot_norm`(合并 app.js+app_calc.js 再抽)、`test_compact_resume_guard`/`test_compact_resume.js`(加 `inject("app_calc.js",...)`)、`test_precondense_loopcap`/`test_inject_positive_jsdom`/`test_compact_fallback_jsdom`/`test_stream_intel.mjs`(拼接串里 app_utils 与 app.js 之间插 app_calc)。
- **接线**：`index.html` 加载序 `i18n → app_utils → app_calc → app`（classic script 共享全局 realm，调用点不改名）。新契约门禁 `test_app_calc_contract.mjs`（加载序锁 + export set + app.js 不重定义 + 共址对 + 3 decoy 证 load-bearing）登记进 `tools/run_tests.py` SUITES。
- **收尾硬证**：全套回归 `REGRESSION: ALL GREEN`（RC=0，含 app_calc 契约门禁）；`node --check` 过；`git numstat == --ignore-cr-at-eol` 零行尾污染。本阶段的真正价值不是减行，而是建起 `app_calc.js` 这个合法、回归全绿、可回滚的 A 档起点。

## 阶段三（C 档）进度（2026-12-05→12-10，AppState 接缝 commit 48e35c3 + 四纯叶子 + 走接缝的 scopeBadge/renderTotals（五/六拆）+ linkifyUrls（七拆，commit da8e519）+ A 组三纯叶子（八至十拆，commit 153bbb2）+ CREMATOR 对（十一/十二拆，commit d67b49e）+ onTool（十三拆，commit b7423e5）+ splitForCompact/assistantMessages（十四/十五拆，commit 1db0a0e）+ 第二批 7 纯函数（commit 718b357）；C 档累计承载 22 枚真叶子 + 8 枚纯常量）

C 档前置闸门已建、真拆已开始，按「0 引用起步→逐个读研判→byte-identical 承载」纪律推进：

- **AppState 接缝（前置，已立）**：新建 `app_core.js` 立 `window.AppState` 装配命名空间（`register` 不覆盖既有槽位 / `get` / `set` / `has` / `keys`，IIFE + `__core__` 幂等守卫防 boot harness 二次 eval 重置）。`index.html` 加载序演进为 `i18n → app_utils → app_calc → app_data → app_core → app`（全 classic script 共享同一 realm）。契约门禁 `test_app_core_contract.mjs`（加载序锁 L1 + 命名空间/装配 API 锁 L2 + app.js 不重复声明 AppState L3 + 现 0 AppState 引用/无 col-0 装配初始化 L4 + classic script L5…，各配 decoy）。接缝 commit HEAD `48e35c3` = **tag `v-baseline-2026-12-05-c`**（仅本地）。
- **首个真拆视图叶子 `isCE`**（contenteditable 家族守卫谓词，记忆铁律「全局快捷键守卫必须认 isCE」的本体）：byte-identical 从 app.js 摘出承载于 app_core 顶层，app.js 6 调用点经共享 realm 解析。commit `06041e7` = **tag `v-baseline-2026-12-05-d`**（专项固化首拆实质点，仅本地）。门禁 +L5（byte-exact + RUN 行为 + 双 decoy）。
- **第二叶子 `renderEditAttachments`**（编辑弹窗附件盒渲染器）：同机制。commit `8c2972e`。门禁 +L6。
- **第三叶子 `makeDraggableCard`**（弹窗拖拽把手绑定器，**首个 DOM 交互/事件绑定型**视图叶子）：同机制，把「视图函数经 app_core 承载」先例从纯渲染器深化到事件绑定维度。commit `84d3e1e`。门禁 +L7（RUN 假 DOM 探针断言加 draggable 类 + 绑 mousedown/mousemove/mouseup）。
- **第四叶子 `revealNode`**（把元素滚入滚动容器可见带的纯几何函数，getBoundingClientRect + scrollTop 数学）：byte-identical 迁出、读 0 共享态、runtime-only。它是扫描器 v2 修好「模板字符串盲区」（v1 的 strip_code 吞掉 `${...}` 内的 icon/t/esc，把 thinkNode 误报成 ext=0）之后 DOM 交互家族的真叶子；thinkNode 依赖模块级 thinkHtml、sleep 绑 abort 信号属异步工具——二者均拒。commit `1a548ff`。门禁 +L8（RUN 探针：高元素溢出下沿向下滚 + 自限第二次调用不重滚 + 带内短元素不动）。
- **helper 引用接缝（C 档解锁目标，0 注册起步·刻意 inert）**：前四个叶子都读 0 共享态、靠 realm global 解析即可；而下一批 `scopeBadge`/`renderTotals` 要调 app.js 顶层的 `esc`/`fmt`/`scopeName`——但 esc/fmt 是 app.js 顶层 `const` 箭头函数、不 hoist 上 window，拆出的叶子只能靠同 realm 词法可见 + 脆弱加载序够到它们。接缝给出**显式装配点**：拆出的叶子调 `AppState.resolveHelper('esc')`，app.js（或后续装配器）被拆时用 `registerHelper` 把它接进接缝；helpers 住在自己的子命名空间，故永不与 `register()` 管的 state 槽冲突。立起时 0 注册（app.js 当时仍 0 AppState 引用，L3a 守住），先立「合法解锁目标」——回归全绿、可独立回滚，正如 AppState 脚手架当初为首拆所做。commit `b2d3129`。随即被下方 scopeBadge（第五）/renderTotals（第六）两叶 wired（接缝从 inert 转 working）。门禁 +L9（接缝 API 锁 + RUN 探针：空命名空间 inert、registerHelper 不覆盖、resolveHelper 优先注册项回退 window global）。
- **第五叶子 `scopeBadge`（C 档首个 READS-THROUGH-the-seam 工作化叶子，commit `cb4ca6a`）**：scopeBadge 渲染本地化作用域徽标，调 app.js 顶层的 `esc`+`scopeName`——但二者都够不到自由全局（`esc` 是 `const` 箭头不上 window、`scopeName` 读 i18n 模块级 `t`，移出只会把依赖换个地方而非消解）。故拆出的 body 不引用自由 `esc`/`scopeName`，改走 `AppState.resolveHelper("esc"/"scopeName")`，由 app.js 在 `scopeName` 之后的一段 **IIFE 守卫装配块** `registerHelper(esc/scopeName)` 供能。IIFE 非 col-0 `const|let|var` 开头 → 门禁 L3b 的 boot-reach 锁仍守住；`window.AppState` 守卫使「只 eval app.js 不带 app_core」的 harness 安全短路 no-op；app.js 在任何 render 调用 scopeBadge 之前加载，故 resolveHelper 在真实页面 wired。app.js AppState 引用从 0 变 wired → 门禁 **L3a 据 docstring 预授权**把数量锁 0-ref 正当升级为**形状锁**（refs 存在但全来自 runtime 行、绝不 col-0 初始化、且确实走 registerHelper），加「剥光 refs 即翻红」decoy 证 load-bearing。接线教训：`test_auto_memory` 的 `openWeeklyModal` 在 **boot 渲染时**调 scopeBadge（运行时 boot 路径、非静态 grep 可得），按 `test_edit_resend` 现成模式在单次 strict eval 拼接里 app_data 后、app.js 前拼入 app_core（scopeBadge 上 realm 全局、同程序内词法互见）。全套回归 `REGRESSION: ALL GREEN`。
- **第六叶子 `renderTotals`（C 档第二个 READS-THROUGH-the-seam 工作化叶子，commit `57049a4`）**：renderTotals 给监控面板拼一行 token/速度摘要（宿主 renderMonitor），唯一跨模块 helper 是 `fmt`（app.js 顶层 `const` 箭头不上 window），故拆出的 body 不引用自由 fmt，改走 `AppState.resolveHelper("fmt")` 守卫调用（未注册时降级为原始数字不抛）。其形参也叫 `t`（totals 对象）仅在函数内遮蔽 i18n 的 `t`，故迁移与 i18n 无关。fmt 本体留 app.js（另有 ~80 处引用），仅在既有 IIFE 守卫装配块追加 `registerHelper(fmt, fmt)`。接线面判定：grep renderMonitor/req-totals/renderTotals 三词零命中 + 全套回归双证 = 无 boot harness 触达（与 scopeBadge 的 openWeeklyModal 运行时 boot 路径不同，无需给测试拼 app_core）。门禁 +L10（按 L6/L7/L8 同形：a/b/c/d 迁移锁 + 3 decoy + RUN 探针；RUN 沙箱须 `window` 自引用 `sb.window=sb` 才能让 strict IIFE 里的 `window.AppState=` 落到 vm 全局、使 body 裸 `AppState` 解析——浏览器 window===global 同理）：RUN 证 fmt 未注册降级、注册后用之（两输出不同证 seam load-bearing 非装饰）。同步据实把 L9 叙述里 renderTotals 的「未拆」措辞改为已 wired。全套回归 `REGRESSION: ALL GREEN`。
- **第七叶子 `linkifyUrls`（C 档首个「渲染半区」纯字符串叶子，commit `da8e519`）**：把消息里裸 http(s)/mailto 链接转成彩色可点 `<a>` 的渲染函数，body 只读 String/replace/match/slice + 正则字面量、0 共享态、0 document，与 isCE 同机制（sloppy 顶层 hoist 到 realm global）byte-identical 迁出；它是「粘贴只留链接」机制的渲染半区（输入半区 `pasteLinkOnlyIfNeeded` 读剪贴板/DOM，留 app.js）。候选研判逐个读后淘汰 `mdEmbedOrLink`（读模块全局 mdKindOf/mdImageTag/t）、`codeBlock`（esc/t/icon/hl）、`hasValidImageHtml`（读 document）三个非纯叶子。门禁 +L11（LI_SRC 由被测文件实际内容生成防手写转义错、双 decoy、RUN 探针实测裸链变彩色锚点/空安全/换行转 br/尾随标点留链外）；搬出后 14 个只 boot app_utils+app.js 的测试补 app_core.js 接线（commit `6ceae32`），全套 ALL GREEN。
- **第八至十叶子 = A 组「记忆页文本工具」三纯叶子**（commit `153bbb2`，tag 见账本）：`parseMemoryScope`（记忆条目 [global]/[workspace] 前缀解析）、`sealFruitlessBody`（CREMATOR 零命中封口判定）、`parseAudit`（审计行解析）——三者纯字符串解析、零共享态、零 DOM，byte-identical 承载于 app_core，门禁 +L12；5 个 boot 缺 app_core 的测试（seal_fruitless/fold_ledger/autorules_dynamic/autorules_i18n_jsdom/memory_compact）boot 序一并接线。候选研判：`restoreMemExpand`/`memExpandAll` 等经 $ 读 DOM 的伪纯叶子不拆。
- **第十一/十二叶子 = CREMATOR 对**（commit `d67b49e`，门禁 +L13）：`ledgerKey`（FNV-1a 气泡 id 哈希）与 `normalizeForReconcile`（markdown/HTML→纯文本气泡归一化），纯字符串变换 byte-identical 迁出；3 个消费测试 boot 接线 app_core。**判留结论**：`splitForCompact` 其 body 调 `renderMsgForCompact`，而后者住在 `app_utils.js`（加载序晚于 app_core）——若把它搬进 app_core 会断所有 app_utils+app_core+app 三件套 boot 测试，故判留 app.js（core 注释 + L13d 锁死该决策），归属未来的 app_utils→core 整合。
- **第十三叶子 = `onTool`（B 档首拆，commit `b7423e5`，门禁 +L14）**：把 strata_mcp 流事件 limit/call/progress/result 折叠进气泡工具记录的纯参数折叠器（Math/Object/Array only），byte-identical 迁出。**判留结论**：B 档姊妹候选 `assistantMessages` 其 body 调 `toolResultText`（app_utils），同加载序陷阱，判留 app.js（L14d 锁死）。
- **C 档判留总账（截至十三拆）**：`splitForCompact` / `assistantMessages` 因跨脚本依赖（引用 app_utils 符号）判留；`mdEmbedOrLink`/`codeBlock`（读模块全局）、`hasValidImageHtml`（读 document）、`restoreMemExpand`/`memExpandAll`（经 $ 读 DOM）非纯不拆；C 档真叶子累计 = **13 枚**（四纯叶子 + 两走接缝 + linkifyUrls + A 组三叶子 + CREMATOR 对 + onTool）。
- **接线机制（实测坐实，C 档反复踩点的总结）**：四个叶子都是 `function` 声明，sloppy 顶层声明 **hoists 到 realm global、跨 eval 词法可见**，故凡 boot 触达它们的测试只需在 boot eval 前拼入 `app_core.js` 即可。唯一特例：app.js 顶层是 `"use strict"`——把 app_core 与 app.js 拼进同一次 eval 会使整段程序变 strict，strict eval 里顶层 function **不 hoist 到 window**；因此凡断言「`window.isCE` 存在」的测试（`test_question_key_contenteditable.mjs`）必须**分两步 eval**（先单独 sloppy eval app_core 让 isCE 上 window，再 eval app.js），并把其原 grep app.js 源文本的静态锁**正当改 grep app_core.js**（迁移推翻旧落点形态，锁「是真函数」事实）。`makeDraggableCard` 在测试树里 0 引用、handler 不在 boot 链，故第三拆 **0 接线**（全套实测坐实 RED=0）。
- **逐个读研判（load-bearing）**：数据驱动 ext=0 扫描（ext = body 内读的模块全局名，减参数减局部声明；不做 property-key 剥离以免漏报真依赖）出候选后**逐个读 body 核验**——扫描器 property-key-as-local 启发式会把引用模块级 `const fmt` 的 `renderTotals`、含 `typeof API_KEY`/`location` 灰区的 `buildRequestCurl` 误报 ext=0，二者实非纯叶子，留 app.js 待 AppState 承载其状态，不强搬。
- **第十四/十五叶子 = splitForCompact + assistantMessages（B 组收尾，2026-12-07，commit `1db0a0e`）**：两叶此前因调用 app_utils 符号（renderMsgForCompact/toolResultText）判留；先整合把两 helper 迁入 app_core（commit `a79d1b6`），再按 TDZ 前置铁律（调用点均在函数体内、外部依赖仅内置对象+已迁 helper）把两叶逐字节迁入 app_core，app.js 留 tombstone。**判留决策被正当推翻时L13d/L14d 同 commit 更新为锁新事实**（core 有定义 + app.js 无定义 + 调用点完好），并同步 app_core #11-#12/#13 两处陈旧注释。C 档真叶子累计 = **15 枚**。
- **第二批 7 纯函数 + 8 常量（C 档叶子第二批，2026-12-07，commit `718b357`）**：`fmtBytes` / `hlFamily` / `stripToolCallScaffolding` / `looksLikeNarration` / `normThink` / `thinkingBudget` / `attachNextPid` 七纯函数与 `TOOLCALL_TAG_RE` / `EARLY_DONE_RE` / `EARLY_NARRATE_RE` / `THINK_AUTO` / `THINK_ORDER` / `THINK_BUDGET` / `attachPidSeq` 八常量，byte-identical 迁出至 app_calc.js（调用点不改名）。TDZ 前置核查全绿（无 col-0 初始化器调用点）+ 升序索引删除 + 迁后断言 app.js 定义计数=0。测试腿同步：100 个测试文件 + 1 个 fixture 的 boot 链补 app_calc.js 腿；4 个真身抽取 harness（autoresume_lanes/early_done_lane/early_done_narration/owner_binding_jsdom）改从 app_calc.js 提取迁移段（brace-balanced 提取器）；**strict 模式新坑**——app.js "use strict" 使拆开的两次 win.eval 不共享函数声明，须合并为单次 eval 或对 calc 剥 strict。三方门禁基线刷新：_tri_party_baseline.json 82→114 文件，纯增腿零丢腿。C 档真叶子累计 = **22 枚**（15 函数叶子 + 本批 7 函数，另附 8 枚纯常量）。
- **第三批 = Batch-3A 八纯叶子 + MD_EXT 三常量迁 app_utils.js（2026-12-09，commit `160c327`）**：`debounce` / `sealSearchLikeName` / `estWireChars` / `fileBlock` / `reconcileRender` / `inline` / `mdEmbedOrLink` / `inlineMedia` 八纯函数与 `MD_EXT_IMG` / `MD_EXT_VIDEO` / `MD_EXT_DOC` 三常量，byte-identical 迁出至 `app_utils.js`（加载链第一位的纯函数共享库，调用点不改名），app.js 实测 13841 → 13757 行（净减 84 行）。**注意归属**：本批搬到 `app_utils.js`，是 A 档性质的纯函数扩充，**不计入**上方 C 档（app_core）累计的 22 枚；`mdEmbedOrLink` 此前作为 C 档判留候选（读模块全局 mdKindOf 等），本批连同其依赖一并搬进 app_utils 后该判留结论随之消解。契约门禁 `test_app_utils_contract.mjs` EXPORTS 登记 8 叶子（L2 双锁：app_utils 有定义 + app.js 不重定义）。**boot 接线真根因（修正下方「接线机制」）**：`app_utils.js` 顶部 `"use strict"` 指令使**间接** `win.eval(appUtils)` 的顶层函数声明只活在本次 eval 的私有作用域、不 hoist 到 realm global——故凡把 app_utils 与 app.js **分两次** win.eval（outside-only）的测试，须在读取 app_utils 源码后 `.replace(/"use strict";?/, "")` 转 sloppy 再 eval；同段 eval 里追加 EXPOSE 探针时看似函数上窗，实为同程序词法可见的假象（须独立 eval 读 `window.x` 才算证全局泄漏）。据此统一给 141 个 jsdom 测试补 sloppy 转换，并给 10 个「双 boot」文件（srcText 静态锁腿 + 运行时 jsdom 腿各自独立）的**第二 boot**补拼 app_utils 腿，给 `test_stale_tab`（calc+app 两腿）与 `tools/_pixel_backstop_fixture`（三腿分次 eval）补 utils 接线（后者合并为单次 realm 使 app.js 顶层 `const esc` 跨文件可见）。三方门禁基线刷新：`_tri_party_baseline.json` 114 → 124 文件，纯增腿零丢腿（ADD-only 重生成）。收尾硬证：quick + `--full`（含 post-green 回退复验）均 `REGRESSION: ALL GREEN`；`numstat == --ignore-cr-at-eol` 零行尾污染（i/-text 的 `test_schedule_contract.mjs` 被误归一后按 HEAD blob 还原字节级原样、仍绿）；commit + push 同步 0 0。
- **A 档续挖 = VRAM 两兄弟迁 app_calc.js（2026-12-20，主人拍板续做）**：`applyVramToArgs` / `vramFromArgs` 两枚真 ext=0 纯叶子（只读 args 数组、仅用 Array/parseInt/Number/String，零引用 app.js 模块级态、无 DOM，且共享 `--max-vram` flag 故共址），含上方 `[MAXVRAM-ADAPTIVE 2026-12-12]` 注释整段 byte-identical 从 app.js（原 L12970-L12991）搬出，app.js 实测 15159 → 15137 行（净减 22 行）；调用点（img-cfg-maxvram 读写）留 app.js 经共享 realm 解析不改名。**修正下方「A 档 ext=0=0 已采尽」绝对结论**——主人本轮拍板续挖，实测又挖出这 2 枚真纯叶子（旧扫描器把共享全局名/对象默认值算进 ext 致漏报，本轮逐 body 读全文核实确属纯计算）。契约门禁 `test_app_calc_contract.mjs` EXPORTS 登记 2 名（L2 双锁：app_calc 有定义 + app.js 不重定义）；既有 `test_maxvram_adaptive_jsdom.mjs` anti-drift grab-closure 源 app.js → app_calc.js（call-site 锁 W5/W6 仍钉 app.js）。收尾硬证：quick 全套 `REGRESSION: ALL GREEN`（金标准：搬入后跑全套，`undefined_names` 33 模块无 undefined globals，证两函数 boot 后仍全局可达）；numstat==--ignore-cr-at-eol 零行尾污染。
- **配套门禁（2026-12-07）**：`tests/test_tri_party_scripts.mjs` 三方对账——index.html script 清单（权威）vs 测试 concat boot 链（冻结基线 `tests/_tri_party_baseline.json`，只许增腿不许丢腿）vs 真页 e2e 复制清单（必含全部 app 脚本）。搬叶子后凡测试 boot 链获得新腿须重生成基线，否则 T3 红（该机制已实咬一次：app_utils_jsdom 加 app_core 腿后即时翻红）。
- **收尾硬证**：每拆一次全套回归 `REGRESSION: ALL GREEN`（含 APP_CORE_CONTRACT 全 L1–L11）；`git numstat == --ignore-cr-at-eol` 零行尾污染（含 i/-text 测试文件按 HEAD blob 字节重建）；commit + push origin/main 同步 0 0。C 档真正的价值是把「视图函数经 app_core 承载、调用点经共享 classic-script realm 解析」立成合法、回归全绿、可逐项回滚的先例——四叶子 + helper 接缝各有独立 commit 可单点回滚。

## 阶段性收尾（2026-12-07，A 档纯叶子已采尽 → C 档转入可选深拆期）

本轮据实标注拆分链当前进展（回滚点 = tag `v-baseline-2026-12-07-f`，本轮不拆新叶子）：

- **A 档（零模块级共享态耦合、可 byte-identical 裸搬的纯叶子）已采尽**：把本轮一次性 AST 候选扫描固化成可复用只读工具 `tools/scan_app_leaves.py`，实测 app.js 501 个 ≥5 行顶层函数中 **ext=0（body 不读任何模块级共享声明）= 0、ext=1（走接缝可拆）= 0、ext≥2（高耦合）= 501**。即所有「输入→输出零耦合」叶子都已摘入 app_calc / app_data / app_core / app_utils，app.js 剩下的全是引用 ≥2 个顶层声明的视图 / 流式 / 状态多对多函数。
- **C 档转入「可选深拆期」**：剩余每叶都要走 `AppState.resolveHelper` 接缝逐叶研判（DOM / 流式 / 状态读写多对多），工时与风险陡增、减行收益边际递减，故不再主动拆；是否继续深拆按需另拍板。日后想深拆时一键重扫 ext 三档分布：`python tools/scan_app_leaves.py`（粗筛非终审，每个 ext=0 候选仍须逐个读 body 核验对象默认值 / 模板 / property-key 启发式误差后再搬）。
- 本轮两项产出：① 本「阶段性收尾」标注（中英双版）；② 固化扫描器 `tools/scan_app_leaves.py`（py_compile + 真跑坐实 ext=0=0 后入库）。`app.js` 实测仍 13810 行，但已稳定、契约全绿、可单点回滚。

## AppState 收态大重构 · 日后路线图（2026-12-07 登记，主人已选定为「日后解耦视图层时启动」，本轮未开工）

> **进度（2026-12-08，主人拍板：第一步已启动）**：按施工图第一步「先 `AppState.register` 收 `settings` 单个 let、跑全套回归」小步试点已落地。
> 实测发现：`settings` 恰是核心 let 里**引用面最大**者（app.js 150 读点 + 3 处整体重新赋值，且 ~83 个 jsdom harness boot app.js 后词法读 `settings`），与原文「从小到大」相反——因主人点名 `settings` 优先，故先做它。
> 落地采用**渐进登记双写**（非读写点全改）：保留 `let settings` 词法绑定（harness 与 150 读点零改动、行为逐字节不变），在既有 runtime-guard wiring 内 `AppState.register("settings", settings)` 建立 seam 真相源引用，并在 2 处整体重新赋值点（localStorage 重同步 + s-apply）以 runtime-guard 的 `AppState.set("settings", settings)` 让 seam 跟随新对象。全套回归 ALL GREEN。
下一步可按同法续收 `messages`/`maxCtx`/`lastPromptTokens`（引用面较小者），或先让 seam 消费 settings 后再逐步把读写点迁移过去。
> **进度（2026-12-08，主人拍板：第二步 messages 已续收）**：按同法续收第二个核心 let `messages`（引用面仅次于 settings）。
> 关键差异：`messages` 是**数组**——原地 `push/splice/length=` 改写不改变数组引用，seam 持同一引用自动可见、**无需 set**；只有 **20 处整体重新赋值**（`messages = 新数组`）会丢弃旧引用，故须 set-sync seam。落地仍为渐进登记双写：保留 `let messages` 词法绑定（harness 与读/mutate 点零改动、行为逐字节不变），在同一 wiring IIFE 内 `AppState.register("messages", messages)` 建 seam 真相源引用，并在 20 处整体重新赋值点（按字节偏移定位结束分号后同行追加 runtime-guard）的 `AppState.set("messages", messages)` 让 seam 跟随新数组。
> **守卫稳健性教训**：初版用 `if (window.AppState && ...)`，被 `tests/test_precondense_guard.mjs`/`test_precondense_loopcap.mjs`（纯 Node makeScope eval app.js 函数源码、scope 无 `window`）真实执行到回滚路径 `messages = original;` 时抛 `ReferenceError: window is not defined`；统一改用 `if (typeof AppState !== "undefined" && AppState.set) AppState.set(...)`（`typeof` 对未声明标识符不抛 ReferenceError，makeScope/无 window/omit app_core 三 scope 均安全短路），并一并把 settings 的 2 处 set guard 加固为同型（健壮性兜底）。全套回归 REGRESSION: ALL GREEN。
下一步可按同法续收 `maxCtx`/`lastPromptTokens`（引用面较小者）。
> **进度（2026-12-08，主人拍板：第三步 maxCtx 已续收）**：续收第三个核心 let `maxCtx`（token 仅 ~47，引用面远小于 settings/messages，风险最低）。
> 关键差异：`maxCtx` 是**标量 number**（值类型）——与 settings（对象）/messages（数组）不同，`AppState.register` 登记的是登记那一刻的**数值快照**（非活引用），后续 `maxCtx = X` 不会改 seam 里的旧值。故**每个赋值点都必须 set 同步**（seam 真相源完全靠 set 跟随），register 仅登记 boot 期初值 0 占位。实测真实赋值点 2 处（L4190 的 `maxCtx=0` 是注释已排除）。落地仍为渐进登记双写：保留 `let maxCtx` 词法绑定（~21 harness + 读点零改动、行为逐字节不变），在同一 wiring IIFE 内 `AppState.register("maxCtx", maxCtx)` 占位，2 处赋值点（L845 引擎 status poll、L846 声明窗口覆盖）按字节偏移定位结束分号后同行追加 `AppState.set("maxCtx", maxCtx)`（沿用 typeof 守卫）。全套回归 REGRESSION: ALL GREEN。
下一步可按同法续收 `lastPromptTokens`（token ~25，标量）。
> **进度（2026-12-08，主人拍板：第四步 lastPromptTokens 已续收）**：续收第四个核心 let `lastPromptTokens`（token ~25，与 maxCtx 同为标量、风险最低）。
> 沿用标量收态法：number 值类型，`AppState.register("lastPromptTokens", lastPromptTokens)` 登记数值快照占位（boot 初值 0）；实测真实赋值点 5 处（均 semi；L3750 的 `= 0` 是 let 声明非赋值），故**每处赋值都必须 set-sync**——按字节偏移定位结束分号后同行追加 `AppState.set("lastPromptTokens", lastPromptTokens)`（typeof 守卫）。保留 `let lastPromptTokens` 词法绑定（~11 harness + 读点零改动、行为逐字节不变）。**关键 scope 约束**：`lastCacheTokens` 与 `lastPromptTokens` 同一 let 行声明（L3750 `let lastPromptTokens = 0, lastCacheTokens = 0;`），但主人本轮只点名 lastPromptTokens，故**严格只收 lastPromptTokens、不碰姊妹 lastCacheTokens**（同行双赋值处只命中 lastPromptTokens 的结束分号，guard 插其后成独立语句、零误伤）。全套回归 REGRESSION: ALL GREEN。
> 门禁：`tests/test_app_core_contract.mjs` 新增 L18a-e（锁 register + 5 处 set-sync + 保留 let 绑定 + **lastCacheTokens 本轮未被收** + 非 col-0 不 boot-reach），含 3 条 decoy 证 load-bearing。**核心 let 收态试点七步全部完成**（settings / messages / maxCtx / lastPromptTokens / activeId / lastCacheTokens / sessions，已覆盖对象 / 数组 / 标量三形态及全部声明情形）。
> **进度（2026-12-08，主人拍板：第七步 sessions 已续收——最后一个候选）**：续收第七个、也是最复杂的核心 let `sessions`（token 68，**数组**，镜像第二步 messages 数组法）。
> sessions 独占一行声明（无姊妹）。数组引用语义：`AppState.register("sessions", sessions)` 登记数组**引用**为 seam 真相源——**原地 push/splice/unshift 不改引用，故 seam 自动可见、不需 set**（实测 11 处 mutate 全免 set）；仅 **5 处整体重新赋值**（新引用）必须 set-sync：L359 `= store.get(...)`、L1978/L2109/L2171 `= sessions.filter(...)`、L2177 undo 回调内 `= backup`。guard 用 typeof 形态、字节偏移/精确唯一锚定位结束分号后同行追加。保留 `let sessions` 绑定（~26 harness + 读/mutate 点零改动、行为逐字节不变）。全套回归 REGRESSION: ALL GREEN。
> 门禁：`tests/test_app_core_contract.mjs` 新增 L21a-e（锁 register + 5 处整体换 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），并含**数组专属 load-bearing 锁 L21d**——原地 mutate（push/unshift/splice）行绝不得被 set-sync（证用的是数组法而非「每处都 set」的标量法），其 decoy 证该锁非装饰。
> **进度（2026-12-08，主人拍板：第六步 lastCacheTokens 已续收）**：续收第六个核心 let `lastCacheTokens`（token ~25，标量 number，同 maxCtx/lastPromptTokens 标量法）。
> 它与 `lastPromptTokens` **同 let 行声明**（`let lastPromptTokens = 0, lastCacheTokens = 0;`，姊妹），是值类型——`AppState.register("lastCacheTokens", lastCacheTokens)` 登记值快照占位（boot 初值），实测真实赋值点 **4 处**（L4147 `= ct`、跨行三元 L9650→L9651 `= cond ? A : (cond ? B : lastCacheTokens)`、两处 `= 0`，L3750 声明行非赋值），故每处赋值都必须 set-sync（字节偏移/精确唯一锚点定位**整条语句真正结束分号**后同行追加 `AppState.set("lastCacheTokens", lastCacheTokens)`，typeof 守卫——三元须插在整表达式结束分号后而非中途换行处）。保留共享 let 声明行不动。全套回归 REGRESSION: ALL GREEN。
> 门禁：`tests/test_app_core_contract.mjs` 原 L18d「lastCacheTokens 本轮不收」负向锁被本轮正当推翻（主人拍板收姊妹）改为正向，并新增 L20a-e（锁 register + 4 处 set-sync + 共享 let 声明行保留且未被 set-sync + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
> **进度（2026-12-08，主人拍板：第五步 activeId 已续收）**：续收第五个核心 let `activeId`（token ~46，值 = session id 字符串或 null，同 maxCtx/lastPromptTokens 标量法）。
> `activeId` 持 string/null——也是**值类型**，`AppState.register("activeId", activeId)` 登记值快照占位（boot 初值），实测真实赋值点 10 处（均 semi；L1676 的 `= store.get(...)` 是 let 声明非赋值），故**每处赋值都必须 set-sync**（字节偏移定位结束分号后同行追加 `AppState.set("activeId", activeId)`，typeof 守卫）。保留 `let activeId` 词法绑定（~28 harness + 读点零改动、行为逐字节不变）。`activeId` 独占一行声明（无同 let 行姊妹变量，不同于 lastPromptTokens/lastCacheTokens 配对），故无需负向锁的越界风险。全套回归 REGRESSION: ALL GREEN。
> 门禁：`tests/test_app_core_contract.mjs` 新增 L19a-d（锁 register + 10 处 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），含 3 条 decoy 证 load-bearing。





六轮扫描（ext / seam-clean / seam-friendly / runtime-only / zero-data-state / col-0 复核）已硬证：**app.js 单叶小拆已采尽**（ext=0=0 / ext=1=0 / 走接缝的 esc·fmt·scopeName 三 helper 批次 + 成对搬的 CREMATOR `toolResultText`+`renderMsgForCompact`+`splitForCompact`+`assistantMessages` 都已搬入）。`app.js` 剩余全是引用多个 `let` 闭包态（`settings`/`messages`/`maxCtx`/`lastPromptTokens`/流式态）多对多的重视图函数，单叶可搬候选 = 0。

因此「继续拆」的实质已不再是搬叶子，而是 **AppState 收态大重构**（seam 的 `register/get/set/keys` 已在 `app_core.js` 铺好、`onTool` 搬入后能读 app.js 顶层 `let settings=settings.toolRunOpen` 已实证经典脚本同 realm 词法共享 runtime 可读）。日后真要解耦视图层时，按以下分阶段路线启动（每阶段独立 commit + 独立 baseline tag，可单点回滚）：

1. **第一步＝收态不改行为（短期不减行，是必要铺垫）**：把 app.js 顶层核心 `let`（先 `settings`/`messages`/`maxCtx`/`lastPromptTokens` 等，按引用面从小到大）逐个 `AppState.register` 承载，app.js 全部读写点改走 `AppState.get/set`，**逐字节保持运行时行为不变**。这一步只立「单一状态真相源」，不减行。
2. **跑全套回归 + 改 jsdom harness**：现有 jsdom 门禁靠 boot app.js 后读 realm 顶层 `let`（如 `settings`/`m`/`messages`）做断言，收态后这些态不再住在 realm 顶层词法里，harness 要改读 `AppState.get(...)`。第一步收态一轮就要把受影响的 harness 同步改完并全套 GREEN。
3. **第二步起＝视图函数按接缝批量搬出**：状态真相源收进 AppState 后，视图/流式函数搬入 `app_core.js` 时不再依赖 app.js 的 realm 顶层 `let`，改走 `AppState.get/set` + 必要时 `resolveHelper` 取纯 helper，逐个 byte-identical（行为不变）搬、每搬一个跑全套回归。
4. **每阶段独立 commit + 打 baseline tag**：沿用既有纪律，收态阶段与搬迁阶段各自成可回滚点（baseline tag 命名 `v-baseline-<业务日>-<字母>`、annotated、message 只写实际验证过的事实）。

**风险点（启动前须知）**：① boot 链 TDZ——app_core 先于 app.js 执行，任何在 app.js col-0 顶层初始化器里调用的函数搬入 app_core 会撞未初始化的 let/const；② strict 加载序；③ 全套 jsdom harness 改动量大；④ 第一步短期不减行（易被误判「没进展」），它是搬迁的前置而非搬迁本身。本轮**仅登记此路线图，未收任何 app.js 态、未拆新叶子、未打 baseline tag**（回滚点仍是 `v-baseline-2026-12-07-f`）。
> 📌 **接管立项已独立成文**（2026-12-08）：本路线图的「收态 → 接管读点 → 退役 `let` 双写」下阶段已写成独立立项 [`docs/appstate-takeover-plan.md`](appstate-takeover-plan.md)（+ [English](appstate-takeover-plan.en.md)）——八节含七步收态总表、四阶段施工图、风险对策与验收判据；其中**阶段 0（lastCacheTokens 接管试水）已于 2026-12-08 试水完成**（实测适配面：生产 7 处 + harness 仅 1 处 + 门禁翻正 1 块；boot 链已含 `app_core.js` 故 seam 天然可达、阶段 1 适配成本近零）。

> 🚫 **数组型状态 `const` 局部遮蔽接管模型已证伪（2026-12-08，messages 试水实测）**：owner 拍板续做 `messages` 接管时，曾试「逐函数注入 `const messages = AppState.get("messages")`（局部遮蔽顶层 `let`）+ typeof 守卫 + 顶层活别名降级」。三轮证伪层层递进——① 38 处裸 `AppState.get` 令「不加载 app_core 的 harness」（test_thinking/test_nebula 等）抛 `AppState is not defined`（加 typeof 守卫修复）；② 含「整体重赋值 `messages = 新数组`」的函数里 `const` 不可写，抛 `Assignment to constant variable`（撤 7 个）；③ `async` 函数里 `const messages` 是**函数入口时刻的数组快照**，`await` 跨点后顶层 `let` 已被整体重赋值换新数组、局部 const 仍指旧数组，渲染时序错乱致空 bubble（撤 10 个）。最后**二分坐实**：half1(10)/half2(11)/别名各自单独注入都不崩、全 21 叠加才崩。根因定论：`messages` 被 stream/compact **异步渲染链**密集读写、await 跨点整体换引用，`const` 入口快照对这类高频异步数组**本质不适用**。故数组型状态接管必须用**读点现取**（每个读点写 `(typeof AppState!=="undefined"&&AppState.get&&AppState.get("messages"))||<降级>`、每次求值现读 seam 最新引用），**绝不可用 const 局部遮蔽**。`settings`（对象，整体重赋值仅 2 处已 set-sync、属性写全是 mutate 同引用）与标量（maxCtx/activeId 等）无此坑，读点现取成立；唯一铁律仍是「typeof 守卫 + 绝不 col-0 boot-reach」。详见 `docs/messages-readthrough-takeover.md`（+ `.en.md`）。


> ⚠️ **切视图簇（renderSessions + renderSpark 簇 20 叶）实测已触及 AppState 前置债、A2 止损（2026-12-21，主人拍板）**

> ✅ **sessions 读点接管批1 已落地、视图簇唯一剩余前置清零（2026-12-20，主人拍板，commit `e8d3fa2`）**：上方 A2 止损点明的四类前置债里，③『renderSessions 体内引 8 个 app.js 顶层可变 let 需先经 AppState seam 收态』这条已打通——`sessions` 本就在 boot 期 `AppState.register("sessions", sessions)`（数组按引用登记、原地 push/splice/length= 经 seam 自动可见、5 处整体重赋值早已 set-sync，**写侧收态已就位**）；本轮补齐**读侧**：app.js 顶层新增 `function __SESS()` 现取活访问器（镜像 `__SS`，`AppState.get("sessions")||sessions`，typeof 守卫、非 col-0 boot-reach），把 23 处函数体内**纯读** `sessions` 改走 `__SESS()`（findSession/saveSessions/工作区聚合/兄弟排序/批量选择删除/标题 find/`activeId[0]` 兜底等；声明·set-sync 写点·原地 mutate·注释不动）。harness 适配面镜像 settings 批1（`8b35dca`）：9 个 boot app.js 测试的 `setSessions`/`setSeed` 重赋值 let 时补 `AppState.set("sessions", …)` seam 写入。**实测坐实**：`node --check` 过；quick 全套 `REGRESSION: ALL GREEN`；`--full` 复验含 boot 链独立形态（`_pixel_backstop_fixture` 三腿分次 eval、tri_party、seam_writeset_drift、hardrefresh_sessions 等）零遗漏 FAIL，post-green checkout 复验回滚点 ALL GREEN。故 sessions 读点接管整体（写侧+读侧）闭环，**切『会话簇视图函数』唯一剩余前置正式打通**；剩余视图簇切换仍需处理其余 7 个顶层 let 收态 + boot 时序/realm 化（属后续另拍板深拆）。：尝试把 `renderSessions` 闭包整簇（含 renderSpark 共 20 个视图渲染叶）byte-identical 搬入新建 `view_sessions.js`（紧邻 app.js 之前同 realm 加载，模拟真实相邻 script）、并给 186 个异质 boot 链批量补腿后，全套金标准仍残 26 FAIL。实测定位四类固有连锁：① 提前加载改变 app.js 顶层副作用顺序致行为断言漂移（boot 不崩但 got low）；② boot+bootLean 同 window 各补 calc 致 TOOLCALL_TAG_RE 重复声明；③ renderSessions 体内引 8 个 app.js 顶层可变 let（sessions/workspaces/sparkFilter 等）跨 realm 需先经 AppState seam 收态才根治；④ index_verinject（锁恰好 7 个 ?v= 戳，第 8 个正当推翻）+ tri_party baseline 等跨文件门禁联动。结论：瘦 252 行不抵「改全局初始化时序 + AppState 收态 + 186 链 realm 化」这笔前置债，故 A2 止损回退到 52d259d 全绿；补腿器与 view_sessions 实验作为日后正式做 AppState 收态时的可复用基建经验沉淀。
## 每阶段统一纪律（沿用既有铁律）

1. 改 app.js 前先备份 `app.js.bak-<主题>`。
2. 候选必须经 AST 级扫描：大括号平衡定精确行区间 → 收集体内引用的模块全局名 → external-deps 为空或仅引用待搬集合内成员 才算安全叶子；DOM/运行时态依赖者留原处不强搬。
3. 搬出后与原文做 byte-identical 逐字比对作硬证（等价迁移）。
4. 调用点一律不改名。
5. 新模块加契约门禁（导出集合即真相源，仿 `test_app_utils_contract.mjs`）并登记进 `tools/run_tests.py` SUITES。
6. 收尾：node --check → 对应 jsdom 门禁 → run_tests.py 全套 ALL GREEN → git numstat==--ignore-cr-at-eol 零行尾污染 → commit -F。
7. app.js/app_calc.js 写回统一 CRLF。
8. **TDZ 前置铁律（2026-12-07 增补）**：摘任何叶子前，先扫其全部调用点是否落在 col-0 `const/let` 初始化器（boot 期即求值）里——若是，函数声明虽 hoist，初始化器求值时刻仍可能撞上 TDZ/未初始化引用，须先确认调用序或改注。判据脚本化：对 app.js 全文 grep `^(const|let|var)\s.*\b<fnName>\b`，零命中才可安全后移。splitForCompact/assistantMessages 两叶即按此判据（调用点均在函数体内）完成迁移。
9. **多段删除按索引升序（2026-12-07 增补）**：一次迁移多个函数块时，删除切片必须按索引升序处理（先删早段、后段索引自然保持有效）——若先删大索引段再回删小索引段，前段定义会残留在未删的旧索引里（实测 s1<s2 时先删 assistantMessages 会让 splitForCompact 定义留在前段，靠删除后「目标定义数=0」断言拦下）。配套保险：每次多段删除后必断言目标定义数为 0，此断言免费且已实咬一次。
10. **boot-reached 前置铁律（2026-12-08 增补，上轮实测证伪补录）**：第 8 条只挡「col-0 初始化器调用点」，不够。搬任何叶子进 `app_calc.js`/`app_data.js`/`app_core.js` 前，除 ext=0（零模块级共享态）+ 调用点非 col-0 初始化器外，**还须坐实「boot 顶层执行路径整体不可达该符号」**——大量 jsdom 门禁用 `i18n + app_utils [±app_calc/app_data/app_core] + app.js` 的 concat-boot 链 boot，链里若不含目标模块腿，则该符号只要被 boot 期渲染/初始化路径（哪怕藏在函数体内、经 boot 调用链间接触达）调用，搬出即 `ReferenceError` 级联崩几十个测试。上轮实测：搬 `sessionPerm`/`toolArgs`/`memCardKey`（ext=0、COL-0 调用点=0）进 app_calc + `promptbookLocalLoad`（ext=0）进 app_data，单跑目标模块契约门禁全绿，但全套回归崩约 90 测试（先 `sessionPerm is not defined`、回退后又 `promptbookLocalLoad is not defined`），根因即这批符号全 boot-reached 而 concat-boot 链缺腿。4 候选全部 `git checkout HEAD` 回退、全套复绿、未产新 commit。**教训定论**：①单跑目标模块静态契约门禁（只锁「定义在位 + app.js 不重定义」）不足以证搬动安全，必须跑全套 `run_tests.py` 坐实 concat-boot 链不缺腿；②既有安全叶子（estMsgChars/expandSetSave/bugBoxSave 等）真正安全，正因它们**仅被运行时 render/event handler 调用、boot 顶层路径不触达**；③A/B 档想续拆，应专筛「ext=0 且 boot 顶层路径不可达」者（典型=仅事件处理器/渲染后期调用的函数），而非这批 boot-reached 取值器。
## 阶段三（C 档）验收：APP_CORE_CONTRACT L1–L14 门禁清单

所有 C 档叶子由单一 jsdom 门禁 `tests/test_app_core_contract.mjs` 逐层锁死（每层 = 定义 byte-identical + app.js 定义移出 + 调用点在 + 可选判留/DECOY/RUN）：
- **L1–L3**：app_core 存在与 boot 契约（realm-global hoist 机制、window 解析兜底）。
- **L4/L5**：helper 接缝 `registerHelper`/`resolveHelper`（inert→wired 两态）。
- **L6**：`isCE`；**L7**：`renderEditAttachments`；**L8**：`makeDraggableCard`；**L9**：`revealNode`。
- **L10**：`scopeBadge`/`renderTotals`（READS-THROUGH-the-seam 工作化叶子）。
- **L11**：`linkifyUrls`；**L12**：A 组三纯叶子（parseMemoryScope/sealFruitlessBody/parseAudit，LI_SRC 由实际文件生成防转义错 + RUN 行为探针）。
- **L13**：CREMATOR 对（ledgerKey/normalizeForReconcile + splitForCompact 判留锁 L13d + FNV 确定性 RUN）；**L14**：`onTool`（assistantMessages 判留锁 L14d + 四态折叠 RUN，noteStreamPhase 以桩注入）。
验收口径：每拆一层即 `node tests/test_app_core_contract.mjs` 全绿 + 全套回归 `REGRESSION: ALL GREEN` 后才 commit；RUN 探针期望值一律从被测代码实跑生成，不凭函数名脑补契约（L13/L14 两次实测抓到脑补错：normalizeForReconcile 的 `[>*_~#]` 层先吃掉 `<b>` 的 `>` 号、onTool 的 m.tools 是数组且调 noteStreamPhase）。
