# 基线 Tag 归档账本 · Baseline Tag Archive

> **简体中文** | [English](baseline-tag-archive.en.md)

本文件登记「已被后续基线覆盖、予以清理」的 `v-baseline-*` 附注 tag，记录其指向的 commit，
以便随时精确重建。判据：被删 tag 指向的 commit 全部是 HEAD（master）的祖先（`git merge-base
--is-ancestor` 逐一坐实），故删 tag **不丢任何 commit**——master 链已含它们；tag 仅是命名指针，
按下方命令即可重建。旧 bundle（E/F 盘各保留最新 14 份）亦含这些 tag，clone 旧 bundle 同样可恢复。

## 命名约定（现行 · 与 RULES.md 一致）

baseline tag 的名字一律用 git 命令**实际运行时的系统真实日期**命名（先取所指 commit 的真实 ci 日定日、再续当日字母）。旧「按本账本『当前回滚点』速览节的业务记账日续字母」法**已废止**（主人 2026-12-04 首拍、2026-12-09 再次踩坑坐实：曾误按业务日打 12-10-a/-c 超前系统日一天的虚假日期、后改名 12-09-d/-e）。下方各历史节标题里的「业务记账日」仅为当时记账标签，与实际 tag 名的系统日并存属合理遗留（非错误）。门禁 `tests/test_tag_named_date_is_ci.py` + CI `.github/workflows/tag-named-date.yml` 在远端 push 时自动拦截「最新回滚点 tag 名日期 ≠ deref commit 真实系统日」的虚假日期。

## 当前回滚点（速览 · 以本节为准）
> 当前发布点指针见下方独立节 `## v0.1.5.3（当前发布点）`：release 点 `v0.1.5.3`（commit `b0c8258c29fd663bd8fc71b1d692318b3cdb56bf` = `b0c8258`，源码版）；上一 release 点 `v0.1.5`（commit `a48a59e`，全套 --full 418 PASS / 0 FAIL，post-green 坐实 WORKING ROLLBACK POINT）。release 点 `v0.1.*` 按惯例已推远端。
> 说明（-g deref 之后未命名新回滚点的两笔门禁 commit）= 最新回滚点 `v-baseline-2026-12-19-g`（deref `421f59a`）之后，本轮新增两笔门禁 commit 均未命名新字母回滚点、但已 push origin/main（behind 0）：①`3ab129f` test(memory): mergeScanCluster 合并落点补 E2E——真网关 mcp/call filesystem write/read 受 fs_allowed_roots 白名单落盘 + 端点回读闭环，`test_mem_scan_merge_e2e.py` MERGE-E2E 10 checks ALL GREEN；②`f074deb` test(memory): 记忆体检 C1/C2 补真像素门禁——`test_mem_scan_pixel.py`（复用 test_closeout_pixel 分层范式，真 Edge dump-dom 读生效层 accent-tint rgb(236,253,245)/被覆盖层 warn-tint rgb(255,246,224)/生效徽标 accent/被覆盖徽标 warn 边 computed 配色 + PNG 精确计数两 tint 像素 load-bearing 差分锁 FULL≥300/EMPTY≤50），PIXEL GATE OK、登记 run_tests SUITES 全集 + SLOW_SUITES。两 commit 已在 421f59a 之后的链上（阶段C卡片 `5b69f08` → merge_e2e `3ab129f` → 本像素门禁 `f074deb`）。是否续 `v-baseline-2026-12-19-h`（deref 取含 merge_e2e + 像素门禁的最终权威 HEAD `f074deb`）待主人拍板。
> 当前最新回滚点 = `v-baseline-2026-12-23-f`（commit `160d3ea`，固化本轮 resume 续跑快照修复三件套：①`resumeSnapshot` owner 绑定（镜像 pendingCompactOwner C2，{leftItems, owner:activeId}）；②防陈旧残留——压缩 cap 兜底 lossy 裁剪后 / undo 取消续跑 / `send()` 真人发起新任务（human && !pendingCompact）三处清快照，且两处压缩入口的拍快照条件收紧为「owner 不符即按当前任务重拍」（precondense 重试路故意保留快照）；③新 jsdom 差分门禁 `test_resume_snapshot_owner_jsdom.mjs`（R1a control 旧谓词 reuse 陈旧 leftItems vs R1b/R1c owner-aware 重拍 null 坐实 load-bearing；R2c/R3b 驱动真实 send()/undo 清理；R5 静态锁 owner 守卫在两入口 count===2；R6 decoy 剥守卫翻红）+ 登记 run_tests SUITES。同 commit 含 README「开始使用」补「推荐 Download ZIP 源码包」中英对称提示 + RULES.md 别线漂移独立 chore 落账。已实测：`node --check` 绿；`run_tests --full` incl. post-green ALL GREEN（post-green checkout `v0.1.5.4`→`07725eb` 坐实 WORKING ROLLBACK POINT），本 fix 在 `8228059`/`160d3ea` 上全套绿；E/F 双盘 bundle 固化最终权威 HEAD=`160d3ea`。-e 退居次位。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-23-e`（commit `0135997`，固化本轮版本 bump：左上角版本号 0.1.5.3 -> 0.1.5.4，三方落点单一真源前两处界面落点（Nebula-agent/VERSION 权威源 + serve/web/index.html:121 brand-version 兜底；numstat==NOCR 零行尾污染）。本轮主人按默认未对外发布 release tag v0.1.5.4（CHANGELOG / README 徽章 / 账本 release 段均未改、仍停在 v0.1.5.3），故以源码 bump HEAD 本身坐实为回滚点（-d 退居次位）。post-green full 对本点的复验于主人下次需要时运行。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-23-d`（commit `b1bd8f2`，固化本轮及此前各轮已验证提交的最终权威 HEAD 链：df87f84 账本速览补登 12-23 a/b/c、1b3d967 MCP 折叠标题补 declarative 悬浮 title（新增键 mon.mcp.summary.tip）+ 精简 10 个侧栏开关共享 title 文案为短语、d5e2fe0 落账别线 title 精修 RULES 记忆、b1bd8f2 落账别线运行态三件（image_gallery/prompt_book/fs_allowed_roots）。账本自 -c@0c0f4b7 前进 4 个 commit 到此权威 HEAD（-c 退居次位）。各轮提交落地时各自回归均绿；post-green full 对本点的复验于主人下次需要时运行。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-23-c`（commit `0c0f4b7`，固化本轮：显示设置弹窗 10 个 data-sidevis 开关补共享悬浮 title + aria-label（全仓唯一旁无行内说明的 role=switch；新增共享键 sidebar.vis.toggle.tip，tab 名由兄弟 label 承载）+ 新门禁 test_sidevis_switch_title（V1-V5 + DECOY 差分 + 双向自测，V5 负向锁 hint-only 开关保持无 title 钉住按需精修范围）；jsdom 喂真实 markup 跑 applyI18n 实测 title 翻译生效、双语 parity；test_i18n zh/en=1786 成对；numstat==NOCR 零行尾污染；quick 435 套件 ALL GREEN。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-23-b`（commit `581f340`，固化本轮：新增「动态按钮 title 约定」门禁 test_dynamic_button_title_convention（app.js 模板按钮用运行时 esc(t()) 烤 title、declarative 仅放行已验证 applyI18n 续调用的 EXEMPT 集；S3 DECOY 翻红证 load-bearing；双向自测全过）+ 批次 A/B/C 图标按钮补 title；quick 全套 ALL GREEN、post-green 复验本点 VERDICT 绿。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-23-a`（commit `7a4b483`，固化本轮批次 A/B/C 危险/图标按钮补 title 的成果链。本地 tag、按惯例未推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-22-b`（commit `d390316`，固化本轮首屏图两项：①选图引用优先不复制——后端新增纯函数 chat_bg_serve_url_from_local，受服务根(generated/uploads/saved_images/previews/web)内命中则原地引用零复制省磁盘、白名单外(如桌面)才回退复制进 bg/；②设置行显示原文件名而非 bg_<哈希>——chat_bg.json 新增向后兼容 name 字段、GET/POST 响应回 name、前端 renderChatBg 显 name||basename(url)、hover title 仍留完整 url。已实测：重启 8099 后浏览器真实 GET 显示「美女.png」原名(name 字段=项2 新增、旧版无)；jsdom H1-H4(含 server 名单源覆盖 optimistic 的 load-bearing 差分)+ test_chat_bg_server src_path 引用差分全绿；quick 全套 REGRESSION ALL GREEN；app.js 未被 watch 回滚(worktree-vs-HEAD clean)。命名取 git 运行时系统真实日 2026-12-22(与所指 commit d390316 真实 ci 同日)，当日已有 -a(hero 首屏图线 2922300)，续位 -b。baseline tag 仅本地不推、E/F 双盘 bundle 兜底。退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-22-a`（commit `2922300`，固化本轮去掉「用默认白泽」预设按钮——hero 首屏图工作线。本轮补登此 tag：此前已打在 2922300 但两本账本速览均漏登，本次据实补齐以消除 12-21-b→12-22-b 间的速览滞后。baseline tag 仅本地不推、E/F 双盘 bundle 兜底。退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-21-b`（commit `b2ed147`，固化本轮方案C 跨工作区参考会话开关的「静态接线锁」——补差分门禁 test_ctxref_crossws_jsdom 只锁逻辑不锁控件 id 的盲区：后续单处重命名 #s-ctxrefcross 或 ctxRefCrossWs 字段会静默脱钩五处接线而逻辑门禁仍绿。新纯静态锁 tests/test_ctxref_crossws_wiring.mjs：W1 index.html 控件 id+兜底 aria-checked=false+data-i18n、W2 DEFAULTS ctxRefCrossWs:false、W3 loadDrawer hydrate、W4 onclick toggle、W5 collectSettings 回写、W6 i18n 三键各成对×2、W7 同一 id 跨 index.html+app.js 三处配对；D1 改 index.html id→配对翻红、D2 改 DEFAULTS 字段名→W2 翻红（改名 DECOY 差分证 load-bearing）。纯 stdlib <0.1s，已登记 run_tests SUITES 紧跟同族 ctxref 逻辑门禁，全套 --quick REGRESSION ALL GREEN。baseline tag 仅本地不推、E/F 双盘 bundle 兜底。退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-21-a`（commit `b7aeaeb`，固化本轮方案C 跨工作区参考会话开关 `ctxRefCrossWs`（默认 OFF）——采样抽屉新增布尔开关 s-ctxrefcross；参考会话下拉按工作区 <optgroup> 分「本工作区 / 其它工作区（跨区参考）」两组；注入摘要头部带跨区 caveat「来自另一工作区〈来源区〉…该工作区的路径/目录约定不适用当前区，仅作思路参考」；ctxRefForSession 跨区守卫仅在开关 ON 时放行。五处接线（DEFAULTS/守卫+ caveat/fillCtxRefSelect 分组/loadDrawer/onclick/collectSettings）+ i18n 4 新键（chat.ctxref.grp.same/cross + drawer.ctxrefcross/.hint，zh/en 成对 1783×2）。差分门禁 tests/test_ctxref_crossws_jsdom.mjs：A1 OFF 下拉不含其它区 option、A2 OFF 跨区 ref 返回""、A3 ON 其它区 option 出现、A4 ON 注入摘要带「另一工作区」caveat、A5 同区摘要 OFF==ON 零回归 + D1 剥 caveat 头差分证 caveat load-bearing + D2 同调用 OFF空→ON摘要证守卫 load-bearing；已登记 run_tests SUITES，全套 --quick REGRESSION ALL GREEN。baseline tag 仅本地不推、E/F 双盘 bundle 兜底。退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-k`（commit `f74ecea`，固化本轮惜字炉三处文档叙事——README 功能特点节惜字炉 bullet、README 文档索引经 MEMORY-GUIDE 条目指向惜字炉可达、docs/MEMORY-GUIDE §2 末新增 ### 上下文成本控制：惜字炉 机制子节（三层表格省墨/哑火折/回春账+ 可还原账本 ledger#id + 8MB 轮转 + 源码端点指路）；disclaimer_parity 中英章节对称 ALL GREEN、全套 --quick REGRESSION ALL GREEN。baseline tag 仅本地不推、E/F 双盘 bundle 兜底。退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-j`（commit `e8d3fa2`，固化本轮 sessions 读点接管批1——app.js 顶层新增 `function __SESS()` 现取活访问器（镜像 `__SS`、`AppState.get("sessions")||sessions`、typeof 守卫非 col-0 boot-reach），把 23 处函数体内纯读 `sessions` 改走 `__SESS()`（findSession/saveSessions/工作区聚合/兄弟排序/批量选择删除/标题 find/`activeId[0]` 兜底等；声明·set-sync 写点·原地 mutate·注释不动），harness 适配镜像 settings 批1（`8b35dca`）给 9 个 boot app.js 测试的 `setSessions`/`setSeed` 补 `AppState.set("sessions", …)`；sessions 读点接管整体（写+读）闭环、视图簇唯一剩余前置清零）。`-i`（`be012da`）退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-i`（commit `be012da`，固化本轮 B 档基建——把一次性补腿器 `_q_batch2.py` 扶正为可复用纯 stdlib 脚本 `tools/boot_leg_patcher.py`（按【单条 eval 拼接语句边界】判重的 app.js boot 链 eval 腿补丁器：每条链只看自己那条 concat 表达式决定缺哪些已拆模块腿；源码锁 readFileSync(app.js) 紧跟 . 的 grep 跳过永不补），配 `tests/test_boot_leg_patcher.py` 22 checks 全 PASS（含 T5b load-bearing DECOY：whole-file 前缀判重会让第二条 realm 链丢掉 app_calc 腿）并登记进 run_tests SUITES 主区；同轮把「切视图簇前置=AppState 读点接管」实测结论固化进 `docs/appstate-takeover-plan.md` §5.4 + `docs/app-module-split-plan.md` C 档 A2 止损节。tag 指向本轮最终权威功能 HEAD `be012da`。详见下方独立节）。`-h`（c7c70b8）退居次位
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-h`（commit `c7c70b8`，固化本轮 C 档续挖——纯 i18n 格式化叶 `projectionText`（monitor cvec 描述字符串构造）byte-identical 从 app.js 搬入 app_core.js；app.js 实测净减 9 行、app_core.js 实测净增 19 行；调用点 `projectionText(eng.cvec)` 在 renderAbout 留 app.js、经共享 classic-script realm 解析不改名。前置三连坐实：`c7c70b8` 已 push origin/main（`0 0`）、系统真实日=2026-12-20=其 ci 日（名字合 test_tag_named_date_is_ci）、当日已用 a/b/c/d/e/f/g 续 -h（FREE）。关键判据（本轮实测坐实的 C 档搬 app_core 否决闸）：搬 app_core 的叶必须「调用方 render 既非 app.js boot 顶层即时调用、又无任何测试/间接测试触达」。本轮回退四连败——IDB 簇(私有 const 被顶层 store+boot _idbWarm 即时消费)、timeAgo(经 renderSessions L2726 boot 即时调，搬后实测 img_gallery 等 10+ 不载 app_core harness 崩 timeAgo is not defined)、schedStatusSpan(经 loadSchedule L14386 boot 即时调)、ilog 两叶(经 loadInterruptLog→ilogRowHtml 被 test_interrupt_log 运行时触达)——均实测连锁 ReferenceError 已回退留 app.js。仅 projectionText 经 renderAbout(仅 About tab 切换、非 boot 即时、0 测试触达)= 真 SAFE。门禁：quick 全套 run_tests REGRESSION ALL GREEN（undefined_names 33 模块无 undefined globals，证搬后 renderAbout 仍全局可达）；两文件 numstat==--ignore-cr-at-eol 零行尾污染。本轮同轮补登中英速览保 parity/speedview 绿；baseline tag 仅本地不推、annotated。-g（`6ba4e22`）退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-g`（commit `6ba4e22`，固化本轮 A 档续挖——VRAM 两兄弟 `applyVramToArgs` / `vramFromArgs` 含 `[MAXVRAM-ADAPTIVE]` 注释段 byte-identical 从 app.js（原 L12970-L12991）搬入 app_calc.js，app.js 实测 15160→15137 行（净减 22）；调用点 img-cfg-maxvram 读写留 app.js 经共享 classic-script realm 解析不改名。前置三连坐实：`6ba4e22` 已 push origin/main（`0 0`）、系统真实日=2026-12-20=其 ci 日（名字合 test_tag_named_date_is_ci）、当日已用 a/b/c/d/e/f 续 -g（FREE）。门禁：test_app_calc_contract.mjs EXPORTS 登记 2 名 APP_CALC_CONTRACT ALL GREEN；test_maxvram_adaptive_jsdom.mjs grab-closure 源 app.js→app_calc.js 27 PASS（W5/W6 call-site 锁仍钉 app.js）；quick 全套 run_tests REGRESSION ALL GREEN（undefined_names 33 模块无 undefined globals，证两函数 boot 后仍全局可达）；六文件 numstat==--ignore-cr-at-eol 零行尾污染。本轮同轮补登中英速览保 parity/speedview 绿；baseline tag 仅本地不推、annotated。-f（`7ac25fb`）退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-f`（commit `7ac25fb`，双保险回滚点：在 -e（`695a962`）基础上前进一步，固化 quick 全套回归 REGRESSION ALL GREEN 复验通过的最终权威 HEAD `7ac25fb`（=登记 -e 的中英账本 chore commit）。前置三连坐实：`7ac25fb` 已 push origin/main（`0 0`）、系统真实日=2026-12-20=其 ci 日（名字合 test_tag_named_date_is_ci）、当日已用 a/b/c/d/e 续 -f（FREE）。`695a962` 是 `7ac25fb` 的严格父 commit（merge-base --is-ancestor），故 -f 是 -e 的双保险超集（回 -f ⇒ 含 -e 全部成果 + 其账本登记 + quick 复跑结论坐实点）。本轮同轮补登中英速览保 parity/speedview 绿；E/F 双盘 bundle 固化含 -f 登记 commit 的最终权威 HEAD；baseline tag 仅本地不推、annotated。-e（`695a962`）退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-e`（commit `695a962`，双保险回滚点：在 -d（混合体 `7352ec3`）基础上再前进一步落到最终权威 HEAD `695a962`（=登记 -d 的中英账本 chore commit），把"含 -d 账本登记的 HEAD"作双保险回滚点固化。前置三连坐实：`695a962` 已 push origin/main（`0 0`）、系统真实日=2026-12-20=其 ci 日（名字合 test_tag_named_date_is_ci）、当日已用 a/b/c/d 续 -e（FREE）。`7352ec3` 是 `695a962` 的严格父 commit（merge-base --is-ancestor 坐实），故 -e 是 -d 的双保险超集（回 -e ⇒ 含 -d 全部成果 + 其账本登记）。本轮同轮补登中英速览保 parity/speedview 绿；E/F 双盘 bundle 固化含 -e 登记 commit 的最终权威 HEAD；baseline tag 仅本地不推、annotated。-d（混合体 7352ec3）退居次位。
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-d`（commit `7352ec3`，固化本轮：决策卡混合体——proposalCardHtml 选项渲染从 4 列 table 改为 next-steps 式可展开芯片行（收起态像建议条 label+verdict 徽标+采用按钮，展开 details 露 pros/cons 论据双列）；保留全部 tier/adopt 语义（opt--rec/--avoid、verdict--rec/--avoid、data-prop-act=adopt）；修 class 粘连 bug（proposal__opt+rowCls 缺空格）；CSS table 段整段替换为芯片 flex 布局保留全部主题 token；门禁 test_proposal_tier/test_suggestion_tiers 更新容器选择器 tbody tr→.proposal__opt 锁新结构事实；新增 test_proposal_hybrid_jsdom.mjs 锁芯片行容器非 table + 展开区好处/坏处双列 + flat 退化 + 负向无旧 table；已登记 run_tests SUITES；quick 全套 REGRESSION ALL GREEN；五文件 numstat==--ignore-cr-at-eol 零行尾污染。已 push origin/main 快进 67e6476..7352ec3，origin/main 对账 0/0。）
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-c`（commit `6fc86f9`，固化 -b 之后的退避增强：delays 调保守 [2500,4000]→[3000,5000] 覆盖更慢冷启动机 + 退避期各加一次 info 轻提示（新增 i18n toast.learn.retry「沉淀重试中（网关重启）…」）让用户知沉淀在重试而非卡死；门禁 test_autolearn_retry_jsdom.mjs 已对 delays magic number 解耦——改时长只动 app.js 一处不假红。已验证：quick 全套 REGRESSION ALL GREEN；app.js/i18n.js numstat==--ignore-cr-at-eol 零行尾污染；线上 /app.js 字节 SHA256==磁盘源码坐实 [3000,5000]+info 已上线；VERSION 未碰；按惯例仅本地不推远端，bundle --all 兜底含本地 -a/-b/-c）
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-b`（commit `e7a62be`，固化本轮：杀 8099 换血撞上 task-end 自动沉淀的退避重试修复——maybeAutoLearn 把 fsWrite+ingest 两步包成 writeAndIngest 套退避循环（delays=[2500,4000]，两次退避共 3 次尝试），跨过网关 :loop ~3s 拉起 + 冷启动窗口，重试幂等安全（fsWrite 覆盖同路径、ingest content-hash UNIQUE 去重），仅末次仍失败才报“经验沉淀失败”，消除把网关重启正常现象误报成沉淀失败。门禁 test_autolearn_retry_jsdom.mjs grab-closure 差分 T1（瞬态 reject→重试 ok）/T2（永久 reject→3 次后报 fail）/T3-DECOY（delays=[]→翻回 fail，证退避循环 load-bearing）ALL GREEN；quick 全套 ALL GREEN；app.js numstat==--ignore-cr-at-eol 零行尾污染；换血 PASS 旧 19324→新 24508、线上 /app.js 字节 SHA256==磁盘源码坐实新码上线；VERSION 未碰；按惯例仅本地不推远端，E/F 双盘 bundle 兜底。注：-b 之后 main 上又有同功能增强（delays 调保守 [3000,5000] 覆盖更慢冷启动机 + 退避期加 info 轻提示 i18n toast.learn.retry，门禁已对 delays magic number 解耦），现已由 v-baseline-2026-12-20-c 单独固化）
> 当前最新回滚点（上一） = `v-baseline-2026-12-20-a`（commit `a30b5ba`，固化本轮：「按相关度自动判定召回条数」整链 + 版本号铁律修订。三 commit 链：`fd8403c` 跨区召回改按 bm25 分数相对最高分自动截断（砍弱相关尾、条数自适应、零额外 LLM）+ `top_k` 降级上限护栏 + 采样抽屉 s-recallmax 四接线（DEFAULTS/回填/保存/body 注入）；`ee065f4` 给 s-recallmax 补 jsdom 四接线回归锁（T1-T5 含 DECOY，防重构漏接线变摆设）；`3d68f8b` CHANGELOG+RELEASE-NOTES-0.1.6 补该功能条目；`a30b5ba` RULES.md 版本号铁律修订（baseline 日期 tag 解禁、只禁数字版本号）。端到端实测坐实框值经 strata_recall_max 抵达后端非摆设、注入条数随相关度+上限变。quick/full 全套含 post-green ALL GREEN；VERSION 未碰；按惯例仅本地不推远端，E/F 双盘 bundle 兜底）
> 上一最新回滚点 = `v-baseline-2026-12-19-j`（commit `b74e534`，固化本轮：seg_scroll Edge 不可用时自跳过（沙箱无 UI 两层 SKIP 判据——Edge 二进制缺/driver 没产出 SEG title->exit0 算绿；真回归 SEG 开头坏象限仍 exit1 红不被误掩盖；DECOY monkeypatch read_title 自证 load-bearing）+ 硬刷新缓存击穿方案B（http_server serve `index.html` 时动态注入 `?v=<VERSION>` 到 7 个 `web/*.js` `<script src>`，磁盘 `index.html` 保持无 query 故读磁盘的测试零改动，ETag 把 VERSION 编进防 bump 时 304 回旧 `?v=`，VERSION 单一真源 `ROOT/VERSION`）+ 新门禁 `test_index_verinject.py`（C1 恰 7 个 / C2 值==VERSION / C3 磁盘 0 个 / C4 加载序 app_calc<app_data<app）登记进网。quick 全套 REGRESSION: ALL GREEN（注入测试真跑到、seg_scroll 转 SKIP 绿、5 个 contract 回退后仍绿）；numstat==--ignore-cr-at-eol 零行尾污染；已 push origin/main（0 0）；本 HEAD 已固化进 E/F 双盘 bundle（星云白泽-bundle-20261219-203451，双盘 ls-remote 探针坐实 main=b74e534）。按惯例仅本地不推远端）
> 上一最新回滚点 = `v-baseline-2026-12-19-i`（commit `9f0b57b`，固化本轮：记忆面板「检索健康度」只读读数 + 固化月度冷归档复评探针 `tools/mem_recall_audit.py`（口径坑：`mem_usage.json` 的 key 带 `sem:`/`epi:` store 前缀，join `semantic.db` items.id 前须先去掉 `sem:` 前缀；命中率基线 15.6%、冷归档候选 0 条——整库龄 max 仅 63 天，跨不过最严 AND 判据 90 天线，故当前不补归档、待库龄过 90 天复评）+ 后端 `GET /api/mem-recall-health` 复用 `audit_health` 单一真源 + 新门禁 `test_mem_recall_health_jsdom.mjs`（T1 真 fetch 写回 / T2 离线保留旧值 / T3 摘要行渲染读数 / T4·T5 DECOY 证守卫 load-bearing）。quick 全套 REGRESSION: ALL GREEN（新门禁真跑到）；i18n 1774×2 一致；numstat==--ignore-cr-at-eol 零行尾污染；已 push origin/main（0 0）；本 HEAD 已固化进 E/F 双盘 bundle（星云白泽-bundle-20261219-194016，双盘 ls-remote 探针坐实 main=9f0b57b）。按惯例仅本地不推远端）
> 上一最新回滚点 = `v-baseline-2026-12-19-h`（commit `f074deb`，本轮代码链顶=续 `421f59a`/`-g` 之后命名两笔实质门禁为回退点：①`3ab129f` mergeScanCluster 合并落点补 E2E——真网关 mcp/call filesystem write/read 受 fs_allowed_roots 白名单落盘 + 端点回读闭环，`test_mem_scan_merge_e2e.py` MERGE-E2E 10 checks ALL GREEN；②`f074deb` 记忆体检 C1/C2 真像素门禁——`test_mem_scan_pixel.py`（复用 test_closeout_pixel 分层范式：jsdom 跑真实 renderMemScanCard + 内联真实 tokens/app.css + 不 boot app.js 避开无 token 降级，真 Edge dump-dom 读生效层 accent-tint rgb(236,253,245)/被覆盖层 warn-tint rgb(255,246,224)/生效徽标 accent/被覆盖徽标 warn 边 computed 配色 + PNG 精确计数两 tint 像素 load-bearing 差分锁 FULL≥300/EMPTY≤50），PIXEL GATE OK、登记 run_tests SUITES 全集 + SLOW_SUITES。本回退点 deref `f074deb` 锁定含 merge_e2e + 像素门禁的最终功能权威 HEAD，账本补登 commit `1a81fba` 紧随其后。命名日取所指 commit `f074deb` 真实 ci 日 2026-12-19（=系统日，过 test_tag_named_date_is_ci）。annotated、仅本地不推远端，E/F 双盘 bundle 兜底。`v-baseline-2026-12-19-g`（deref `421f59a`，扫描引擎叶子）退居次位：
> 上一最新回滚点 = `v-baseline-2026-12-19-g`（commit `421f59a`，本轮代码链顶=项1 websearch env 接缝门禁 + 项3 方案1 阶段 C 后端扫描引擎叶子：①项1 `test_websearch_env_dispatch.py` 锁上轮实跑但未固化的接缝——既有 test_websearch_proxy_retry stub 掉了 `_proxy_parts()`、从未锁「env STRATA_PROXY→真读出→`_fetch_bytes` 通道列表随之含它」；E1 设值原样读出 / E2 裸 host:port 补 socks5:// / E3 STRATA_PROXY 优先 HTTPS_PROXY / E4 全空 None / E5 直连失败切 proxy 时第二通道=env 新值(load-bearing) / E6 无 env 仅单通道，登记 run_tests QUICK 主区。②项3 `serve/mem_scan.py` = 方案1 阶段 C 后端扫描引擎纯叶子（C1 difflib 去重候选 + C2 同 KEY 跨层冲突标 winner，面板/HTTP 路由两处复用单一真相源、纯 stdlib 无副作用）：磁盘三库真实格式字节坐实为一行一条裸文本/CRLF/UTF-8 无 BOM（「- 」dash 是注入侧展示加的、非存储本体），故 parse_entries 按裸行读兼容带 dash；find_duplicates 归一化(NFKC+去标点)+difflib 贪心并查集成簇返回 {members,ratio}；find_conflicts 抽冒号前主题作 KEY、同 KEY 跨层措辞矛盾时 winner=order 中 index 最大的最具体层（与 B3 memPrecedenceNote 同向）、跨层全同不算冲突(交 C1)。含 SPDX AGPL-3.0-only + NB-APPLAYER 指纹成对。新门禁 `test_mem_scan_engine.py` T1-T7（含 DECOY 阈值/反转 order/改一字即冲突 + 真库 636 条集成），实测 ~32s 归 SLOW 档。已验证：quick 全套 `REGRESSION: ALL GREEN`（EXIT 0，env_dispatch PASS、fingerprint-scan ALL GREEN、code_hygiene swallow_files=16 未超基线）；两新门禁单跑均绿。待坐实：--full post-green checkout 本 tag 复验全绿（随本轮后续）。本点已 push origin/main（`c81d472..421f59a`，behind 0 纯快进，已坐实 0 0）。tag 按 git 运行时系统真实日 2026-12-19 命名（=421f59a ci 日，吻合 named-date==ci 门禁）、当日续 g（a/b/c/d/e/f 已用）；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-19-f`（commit `b70cc1a`，本轮代码链顶=B3 注入顺序固化 + audit 测试修：方案1 阶段 B 收尾项 B3——app.js 早按 global→group→workspace 顺序拼三套 rules（最具体最后注入），但缺显式冲突仲裁；本轮抽纯函数 `memPrecedenceNote(hasGlobal,hasGroup,hasWs,groupLabel)`：≥2 层 rules 共存才产「冲突一律以 winner（最具体层）为准、上层已被覆盖」声明，单层返回空（零冗余不污染常规单层 prompt）；winner 永远是最具体层（无 ws 时组也能覆盖全局，比设计文档更健壮）；调用点按三套 rules 真实存在性传 flags。新门禁 `tests/test_mem_precedence_b3.mjs`（grab-closure 抽纯函数零 free-var：P1 单层返回空关键差分 / P2 global+ws winner=工作区含覆盖措辞 / P3 三层完整链 / P4 无 ws 组覆盖全局 / P5 组带 label / P6 组无 label 兜底 / P7 winner 永远最具体绝不反向 + DECOY 删 tiers<2 守卫单层也注入翻红证零冗余 load-bearing + S1 调用点按真实 flags / S2 仅非空才拼一次）登记 run_tests QUICK 档。另修既有 `test_audit_row_trim.mjs`：抽 auditRowEq body 正则假设 app.js 是 LF，工作树现 w/crlf 致 ';\n' 不匹配、L2a 提取塌连带 L2b/c/L4b/c 5 条红——正则 ';\n'→';\r?\n' 兼容 CRLF（被测代码零改动），stash 对账坐实 HEAD 既有 red 非本轮引入，修后 ALL GREEN (13)。已验证：quick 全套 `REGRESSION: ALL GREEN`（EXIT 0，含 B3 门禁与修好的 audit_row_trim）；node --check app.js OK。待验证：网页归组弹窗/优先级声明实际注入（需重启 8099 后主人手验）。本点已 push origin/main（`8aa148d..b70cc1a` 等，behind 0 纯快进，已坐实 0 0）。tag 按 git 运行时系统真实日 2026-12-19 命名（=b70cc1a ci 日，吻合 named-date==ci 门禁）、当日续 f（a/b/c/d/e 已用）；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-19-e`（commit `ebdc64c`，本轮最终权威 HEAD=前端接线+chore 落账：项4 B1 归组建议前端一键确认接线——app.js 把 SSE 事件 `strata_group_suggest` 转成 `askConfirm`，仅「点确定」才经 `setGroupLabel`（唯一真相源 group.txt）写盘并刷新 loadMemoryState/卡片/toast，no/Escape **不写**；`_hasRealGroup` race 复防（已有真实组不再写）；`__none__` 哨兵口径与后端 `read_group_label` 一致（不算真实组仍可建议）。i18n +`mem.auto.group.suggest`/`.samples` 两键中英成对（test_i18n 1755×2 parity 绿）。chore 落账前线漂移 RULES.md（记忆条目精简合并+新条）+ fs_allowed_roots.txt（setup_env 运行态路径重排，集合不变）。新门禁 `tests/test_group_suggest_fe.mjs`（grab-closure 抽 onGroupSuggest/_hasRealGroup 源码原文段：A1 写盘 / A2 confirm=NO 绝不写=单变量关键差分 / A3 已有组复防 / A4 __none__ 不算真实组 / A5 无活动 ws / A6 缺 group / A7 文案带命中样本 / A8 依赖抛错被吞不冲垮流 + S1 SSE 钩子接线 + S1-DECOY 删钩子翻红 load-bearing + S2 经 setGroupLabel 非自造 + S3 i18n 双语成对）登记 run_tests QUICK 档。全套 `--full` + post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT`（-d=2122c2a 裸 checkout 复验真绿，工作树清理后才跑、链尾坐实）；code_hygiene `swallow_files=16` 未破（新 except 都带日志）。node --check app.js/i18n.js OK。待验证：项2 重启 8099 后的网页归组弹窗交互（重启会切断本会话，由主人手验）。本点已 push origin/main（`217a597..ebdc64c`，behind 0 纯快进，已坐实 0 0）。tag 按 git 运行时系统真实日 2026-12-19 命名（=ebdc64c ci 日，吻合 named-date==ci 门禁）、当日续 e（a/b/c/d 已用）；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-19-d`（commit `2122c2a`，固化跨区召回深化（方案1 阶段 B：A2′ + B1）：A2′ 在 `runtime/loop.py` 新增模块级纯函数 `extract_propose_items(final)`，把模型正文里 ```propose-rules/knowledge/experience``` 围栏下的每条短条目作为**独立 semantic 行**入库（meta.source=propose-item、剥 `[global]` 前缀、丢短/丢重），`_distill` 逐条 `semantic.add`——即便 final 不含 durable 标记（无 decision:/fact:）propose 条目仍必入库（A2′ 核心差分），使**具体坑**而非仅粗摘要可被跨区 FTS 召回；ephemeral 早停守卫仍在入口拦整轮不污染库。B1 在 `runtime/http_server.py` 8099 direct loop 加自动归组建议：纯判准 `compute_group_suggestion(hits,current_ws,groups_by_ws,min_hits=2)`（阈值默认 2、当前区自身命中自跳、`__none__` 退出哨兵不参评、多数投票、样本≤3）+ `read_group_label`/`collect_groups_map` 只读 `<区>/.Nebula-memory/group.txt` 首行（不写盘、不存在不抛）；当前区无 group.txt 时探一次，≥min_hits 即发 `sse({"strata_group_suggest":{group,count,sample}})` 事件给前端，一键确认走 app.js `setGroupLabel`——**绝不自动写盘**（符合主人「建议+一键确认」拍板）。新增两门禁登记 run_tests SUITES：`tests/test_propose_distill_a2p.py`（P1-P3 纯函数 + D1-D4 真 AgentLoop 假 semantic 差分：D1 不 durable 也入库=关键差分 load-bearing、D2 durable 向后兼容、D3 meta.workspace、D4 ephemeral 整体 skip + 静态锁 _distill 循环/propose-item meta/守卫先行）；`tests/test_group_suggest_b1.py`（J1-J7 判准阈值差分/自跳/未分组过滤/多数/sample≤3 + IO1-6 真读临时 group.txt 含 __none__ 与未配置 + E2-E4 用**真实 SemanticMemory 真库真 FTS** 种组坑→新区任务真发建议归组、E3 阈值单变量 DECOY、E4 已分组区不再骚扰 + 静态锁 direct loop 真调用/发事件/仅无 group.txt 时探/__none__ 服务端 honor）。全套回归 `REGRESSION: ALL GREEN`（EXIT 0，含 code_hygiene 不破——新 except 都带 stderr 日志），commit `2122c2a` `numstat==--ignore-cr-at-eol` 零行尾污染。本点已 push origin/main（`dc1135d..2122c2a`，behind 0 纯快进，已坐实 0 0）。8099 网页吃到 A2′+B1 需重启 8099。tag 按 git 运行时系统真实日 2026-12-19 命名（=2122c2a ci 日，吻合 named-date==ci 门禁）、当日续 d（a/b/c 已用）；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-19-c`（commit `998e66b`，固化跨区主动召回（方案1 阶段 A-core + A-wire）：4fd693e 新增纯函数 `loop.build_recall_lines`——跨区召回 top_k 3→5、给每条历史经验按出处打标签 [经验·本区]/[经验·来自:<区名>]/[经验·全局]、行级去重；`_auto_recall` 委派之；`AgentLoop` 新增 `workspace_name`，`_distill` 把 workspace 写进 meta 使未来会话在别区可辨经验出处。998e66b 把召回接进 8099 `http_server` direct loop：新增 `_cross_recall_stores()` 懒加载全局 `semantic.db`/`episodic.jsonl`（每进程一次，失败缓存 `(None,None)` 每回合降级不崩）+ `_last_user_text()` + `_inject_cross_recall()` 复用 `loop.build_recall_lines`（单一来源不 fork），把去重打标签的跨区经验作为一条 system 注入 direct loop（workspace hint 之后无条件注入，无区也召回全局）。实测根因：`semantic.db`/`episodic.jsonl` 是 `ROOT/data` 下全局单库、删任何工作区都不丢，`semantic.search` 不带工作区过滤，缺的只是主动把别的区经验捞进当前对话。新增门禁 `tests/test_cross_ws_recall.py`（行为 + 反向 DECOY 证 本区/来自 标签 load-bearing + 静态锁）与 `tests/test_cross_ws_recall_e2e.py`（真实 `SemanticMemory` 真库真 FTS5+bm25+CJK bigram 种 打砖块1 的坑、模拟 打砖块2 新任务真调 `_inject_cross_recall`；E1 换区不丢坑 / E2 删区重建同名区不丢坑 / E3-E4 边界 failure-safe / E5 DECOY 证真检索非硬编码 + 静态锁 direct loop 真调用、复用 `build_recall_lines`），二者登记 run_tests SUITES；全套 `REGRESSION: ALL GREEN`，commit `numstat==--ignore-cr-at-eol` 零行尾污染。本点已 push origin/main（`1216958..998e66b`，behind 0 纯快进，已坐实 0 0）。tag 按 git 运行时系统真实日 2026-12-19 命名（=998e66b ci 日，吻合 named-date==ci 门禁）、当日续 c；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-19-b`（commit `f6b50ac`，固化方案 A「transport 超时范围钳制」：主人拍板给 `config/mcp_servers.json` 的 `mcp.timeout_s` 加范围钳制——`runtime/executor.configure()` 读入时钳到 [10,3600]（`MCP_TIMEOUT_MIN=10/MAX=3600`），越界（0/负/99999）不再被裸 float() 静默接受，钳制时网关 stderr 打 clamp 警告；出厂 330 逐字节向后兼容不变。per-server 30 秒地板 + 30 秒 margin（shell/browser 侧派生）不动；两层上界都对齐 3600 故意防漂移。新增门禁 `tests/test_mcp_timeout_clamp.py`(13 检查含 C13 跨文件 3600 上界对齐差分)登记 run_tests SUITES，quick 全套 `ALL GREEN`；配套把 transport↔per-server 两层超时模型补进 `docs/long-running-commands.md`(+en) 排障视角。executor.py 属网关代码，主人本轮已重启 8099 使钳制进实时工具。tag 按 git 运行时系统真实日 2026-12-19 命名（=f6b50ac ci 日，吻合 named-date==ci 门禁）、当日续 b；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-19-a`（commit `3e3c837`，固化两轮「超时单一真源联动」：51aacf6 feat(shell) 让 executor._child_env 注入 `STRATA_TRANSPORT_TIMEOUT_S`、`servers/shell_server._MAX_TIMEOUT` 改三级派生（显式 `STRATA_SHELL_MAX_TIMEOUT` 钉 > `transport − margin[默认30，`STRATA_SHELL_TIMEOUT_MARGIN` 可调]` > 旧 300 兜底），schema/description/clamp-warn 全部反映派生真值（发货 transport 330→300 逐字节向后兼容），并加后台分离发射+日志轮询长任务文档 docs/long-running-commands.md(+.en)；3e3c837 feat(browser) 把同一模式移植到 browser/sim（`_SIM_MAX_TIMEOUT`→`_effective_sim_max_timeout()`，margin 用 `STRATA_SIM_TIMEOUT_MARGIN`），清掉旧「两处手动协调」话术。新增门禁 tests/test_shell_timeout_linkage.py(7 检查)+tests/test_browser_timeout_linkage.py(8 检查)，均登记 run_tests SUITES，隔离 env 行为差分 7/7+8/8 PASS，quick 全套 `REGRESSION: ALL GREEN`。tag 按 git 运行时系统真实日 2026-12-19 命名、当日无字母续 a；baseline tag 仅本地不推，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-l`（commit `3e94fa2`，固化本轮「折叠账本轮转封顶出厂默认改回 8MB」：主人拍板把出厂默认 `runtime/ledger_cap.CAP_MB_DEF` 由 16→8，前端单一真源 `MEM_FIELD_SPECS.ledgerCapMb.def` 随其同步，连带 `index.html` input value 与 i18n hint/range 中英文案「默认16MB」→「默认8MB」；测试 pin 按新事实更新（test_pure_modules 3 处 / test_ledger_endpoint L11a 2 处 / test_mem_field_specs_parity `def===16`→`===8`，DECOY value=777 仍≠8 保持有效）。另 chore 归位 RULES.md：还原被 tool-log 截断污染覆盖的 6 条真实规则并清掉残留垃圾行。运行态实测折叠账本 active=4.06MB / 轮转件 .1=3.54MB，8MB 封顶 headroom=3.94MB（不会立即轮转，需再累积约 3.94MB 才首次搬 .1）。全套回归 404 suites `REGRESSION: ALL GREEN`）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-k`（commit `d5e235c`，固化本轮三项：①**链 C 按 (id, body) 对判重**——`http_server._ledger_has_pair` 新增、`_ledger_append` 的 dedup 分支改按对判重，消掉前端 `parkFoldLedger` 每轮重投造成的 577 条重复（实测活动账本 56% 是冗余）；同 id 变 body 仍追加，保住 tail-wins 更新契约；②**折叠账本轮转出厂默认 8MB→16MB**——`ledger_cap.CAP_MB_DEF`/cremator 兜底/`app.js` MEM_FIELD_SPECS def/index.html value/i18n 中英同步，快照与 ui_state 一并改 16；③**存量账本压缩去重**——活动 834→254 行、归档 578→220 行，共释放 938 条重复，备份 `.precompress-20261218-205839.bak` 已送回收站。新增回归锁 `tests/test_chainC_pair_dedup.py`（P1–P5+U1–U4+DECOY 十项）并登记 SUITES；`test_chainB_concurrent_park` S1 接线锁同步更新；`test_mem_field_specs_parity` 出厂默认断言 8→16。全套 run_tests.py --full 实跑后仅余本速览指针登记一处待补，补后即 ALL GREEN。命名按 git 运行时系统真实日 2026-12-18，当日已用 a–j，续位 k。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-j`（commit `411a30d`，固化本轮两项：①ui_state 复活回填的**反向自测** `tests/test_ui_store_hook_isolation.py`（H8 非 OSError 也必须被吞 / H9 OSError 同样降级 / H10 DECOY 证保护承重；三态均驱动真实 GatewayHandler._api_store），②被 e2e 合成桶污染的两处既有门禁修复（empty_sid 不变量、速览指针滞后）。全套 --full RC=0、0 条 FAIL，post-green 已 checkout v-baseline-2026-12-18-i 复验为可用回滚点。）
> 当前最新回滚点 = `v-baseline-2026-12-18-i`（上一）（commit `2faf272`，固化本轮「会话从 ui_state 复活时自动回填孤儿账本桶」：ui_state 是 sid->workspace 的唯一真源且为前端快照，会话一旦离开即永久不可归属（实测 turn.jsonl / rounds.jsonl / recall-ledger.jsonl 三者均无该字段），故复活那次 POST 是唯一时机。新增 `ledger_acc.backfill_orphans` / `backfill_from_sessions` 与 `_api_store` best-effort 钩子（回填故障不得把已成功的保存降级成 500）。）
> 当前最新回滚点 = `v-baseline-2026-12-18-h`（上一）（commit `6736c9da1e9dff98519f80bc2acf66f6a6df9b8b` = `6736c9d`，固化本轮「惜字炉历史行改为『本工作区累计折叠』」：任务面板副行原显示全机累计（75.9MB）而不反映当前工作区。`ledger_acc.totals_for_workspace(sids)` 按会话 id 集合求和（单调只增、按 id 去重，语义与 `totals()` 一致）。`runtime/http_server.py` 新增 `_cremator_ws_sids()`，从 `ui_state.json` 的 `sessions[].workspace` 反查会话 id（账本桶只存裸会话 id、不带工作区字段，此处是唯一归属来源），stats 新增 `acc_workspace`。前端两处取数优先读新字段并依次回退 `acc_total`、旧口径，旧网关不报错。口径约束均经实测得出：空会话 id 桶占全机 46% 但属「折叠记录不带 sid」时代的历史残留（现活跃账本 313 条 `empty-sid=0`，已不再增长）故本口径排除它；现存桶仅 33% 能被 `ui_state` 归属，故这是「已知归属部分」的诚实口径而非精确切分。证据：`/api/ledger` 真返回 `acc_workspace={723283 B,150}` 对 `acc_total={78363217 B,870}`；`tests/test_ledger_acc.py` 20/20 PASS（含排除空键桶的 DECOY 差分）；全套 `run_tests.py` -> `REGRESSION: ALL GREEN`。）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-g`
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-f`（commit `7b1aa6498af4328261e5bf19712d04c9a189e1d1` = `7b1aa64`，固化本轮「作用域梯子改为单层数据表 + 全局条目直达工作区」。根因是三处各写各的判据：nextScopeUp/nextScopeDown 是两个手写函数靠肉眼保持一致，且与「工作区实际持有哪几层」的判据脱节。① app_utils.js 新增 SCOPE_LADDER 四层表（workspace→project→group→global），每层同时声明 parent（更窄）与 child（更宽），两个方向改为从同一张表推导，不可能再各说各话；② project 层的存在使 nextScopeUpSkip 从「非必需」变为真正 load-bearing——无分组工作区不持有 project，一条 group 层记忆的相邻层就是它，沿相邻链走不通，必须靠 skip 助手跨过去；③ 主人报的「全局条目只能降到分组」由此坐实：全局的相邻下一层是 project，无分组工作区不持有它，链上无路可走，故新增 nextScopeDownSkip 跨过无名称层直达工作区；promoteEntry/demoteEntry 同步改用 skip 助手（按钮承诺的落点必须等于实际落点）；storePath/auditPath 补 project 分支（工作区内 .Nebula-memory/projects/），否则升到 project 层的记忆会被静默写回工作区文件。验证：tests/test_scope_move_dests.mjs 重写为对照真实梯子共 49 项全绿，含 D 系列 DECOY（剥掉 nextScopeUpSkip 则无分组工作区记忆无处可去）与 E 系列 DECOY（剥掉 nextScopeDownSkip 则全局条目回不了家）；test_auto_memory.mjs / test_memo_tips_jsdom.mjs 的硬编码层名改为从梯子读回，日后增删层不会再让测试悄悄过期；tools\run_tests.py --full 跑出 REGRESSION (incl. post-green): ALL GREEN、VERDICT: TAG IS A WORKING ROLLBACK POINT；git diff --numstat 与 --ignore-cr-at-eol 两数相等（311/123）证零行尾污染。命名取 git 运行时系统真实日 2026-12-18，续位 f。**本地 tag、按惯例未推远端，E/F 双盘 bundle 兜底。**）
> 当前最新回滚点 = `v-baseline-2026-12-18-e`（上一）（commit `42a8ec4d5bd4e54282ffe09bf04b21280cd36144` = `42a8ec4`，固化本轮「README 中英两版补上记忆实时强化学习对外介绍」：该功能早已落地在跑（data/mem_feedback.json、mem_self_eval.json、mem_usage.json 均有真实数据），但 README 对它零介绍，对外文档与账本严重脱节。内容均取自实现真身 serve/web/app_utils.js：三级奖励信号权重（人工 ±0.5 且点踩 floor 0.25 / 自动 ±0.1、0.2 / 自评 0.04 且 conf≥0.6 需原文证据、硬封顶 1.3）、时间衰减热度分 0.5^(age/14天)×(1+log1p(hits))（过阈 1.0 才全文注入、其余仅摘要）、三道防「学坏」防线与自动归档可还原说明。验证：中英两节字节级读回六项标记全命中、--numstat 与 --ignore-cr-at-eol 相等证零行尾污染；全套回归 REGRESSION: ALL GREEN。命名取系统真实日 2026-12-18，续位 e。**本地 tag、按惯例未推远端，E/F 双盘 bundle 兜底。**
> 当前最新回滚点 = `v-baseline-2026-12-18-d`（上一）（commit `a92574d6f470a495d40ba154aa3198848741a0a5` = `a92574d`，固化本轮「出厂默认人设更新为新版：删「本体是白泽神兽」「战斗时实力完全爆发恢复成神兽形态」改「外在形象是个性感的大美女」，其余身份逐字保留；门禁 test_default_persona_lock.py TOKENS 同步移除「白泽」保留 8 身份 token」+「链B跨进程并发差分回归 test_chainB_concurrent_park.py（M 进程并发断言恰落 1 行，DECOY 无锁重复出现证锁 load-bearing）+ context-subtraction-cremator.md(.en) 补两条 fold 写入链共用锁去重条目」。验证：node --check 过 + persona 门禁 ALL GREEN + --quick ALL GREEN（含 chainB PASS 行）；f47b5aa 已单独 --full ALL GREEN。命名取 git 运行时系统真实日 2026-12-18，续位 d。**本地 tag、按惯例不推远端，E/F 双盘 bundle 兜底。**）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-c`（commit `0953ac050ed713ae4b3e057ce4ceba20a2fe726a` = `0953ac0`，固化本轮「链 B / 真生效路径：web 网关 `http_server._ledger_append` 按 id 去重 + 两链共用 `cremator` 锁/判据」——续做取证发现写同一 `recall-ledger.jsonl` 的有两条独立 append 链，链 A `loop.py->cremator.park_folds`（-b 已修）与链 B `http_server._ledger_append`（浏览器实际走的 8099 网关链，此前完全无去重、每轮盲 append），故仅修链 A 对生效路径无效（实测 -b 时代重启后仍新增重复 id）。治本：把「读已有 id 集合」抽成共用纯函数 `cremator._ledger_existing_ids(path)`、把跨平台 `.lock` 兄弟文件锁抽成 `cremator._lock_file(path)`，两链都在锁内读判据->跳重->append->rotate（单一真相源防漂移）；`_ledger_append` 还被面板 `POST /api/ledger` 共用，其契约是 tail-wins append-only，故去重 `dedup=False` 默认关、仅 web fold 调用点传 `dedup=True`，既修链 B 重复又不破面板契约。补 `tests/test_park_idempotency.py` T5-T8（驱动 cremator 真原语复刻修复体：同 id 5 次->1 行 + DECOY 旧盲 append 复现 5 行）。验证据实（未跑 --full 故不称 post-green）：`run_tests.py --quick` REGRESSION ALL GREEN；主动确认（新进程 import 重启后磁盘真实 http_server，驱动 `_ledger_append(dedup=True)` 真函数）同 id 5x->1 行 + 新 id 仍 append + DECOY 旧行为复现 2 行 + static 锁 web 调用点传 dedup=True + 面板靠默认 False 保 tail-wins，ALL PASS（被动 90s 快照 inconclusive 因网关空闲；主动确认坐实真函数真跑，强于读码）。改后端 http_server/cremator，04:32:37 已重启 8099 生效。链 B 确认无误后存量去重备份 `recall-ledger.jsonl.bak-pre-dedup-20261218`（8.04MB）已送回收站（可还原）。12-18-b 退居次位。命名取 git 运行时系统真实日 2026-12-18，续位 c。**本地 tag、按惯例不推远端，E/F 双盘 bundle 兜底。**）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-b`（commit `e2ef97aba37923d0228138399692832345202e46` = `e2ef97a`，固化本轮「惜字炉 acc 加进程文件锁修无锁 RMW 丢桶 + park_folds 跨轮按 id 去重修同一 dedup 条目重复 park 29 次」：①`runtime/ledger_acc.py` add/reset 加跨平台进程文件锁（锁独立 `.lock` 兄弟文件，修 load->mutate->os.replace 的丢更新窗口；os.replace 换 inode 故绝不锁数据文件本身），补 `tests/test_ledger_acc.py`（T3 加锁 multiprocessing 精确 count==N 确定性无过冲 + DECOY T4 无锁复刻丢更新 count<N 差分证 load-bearing）；②`runtime/cremator.py` park_folds 写前载入 ledger 已有 id 集合去重（根因：`dedupe_identical` 的 seen 是单次 fold_view 局部、`fold_ledger_key` 对同一 body 恒定 -> 同一 lid 每轮重 park，append 又不查重 -> 29 轮 29 条；且 append 记录不含 sid 故全落 "" 桶 = 历史 DRY-RUN「sid="" 条目 29 条」来源），补 `tests/test_park_idempotency.py`（T2 跨轮 re-park 同 id 仍 1 行 + T3 新 id 仍 append + T3b 单列表内重复折叠成 1 + DECOY T4 旧盲追加复现 2 行差分）；③hygiene：park_folds 两处 silent swallow 改真处理（记 [park-folds-warn] stderr，未 --bless）；test_ledger_acc DECOY 多进程 os.replace 撞 WinError32 加固（pid-unique tmp + 重试，不丢丢更新语义）。验证据实（方案B，不谎称 post-green）：`run_tests.py --quick` REGRESSION ALL GREEN，本轮 4 个新测试单跑各 ALL PASS；`--full` 整体 414 PASS/2 FAIL=RED，因 post-green 钩子条件(all_ok and full)未触发；那 2 个 FAIL（test_self_suicide_guard、image_e2e_sentinel）已四重差分坐实为环境态非本轮代码（self_suicide 单跑 rc=0×2、image_e2e 引擎空闲单跑 PASSED、本轮 diff 仅碰 cremator/run_tests/test_ledger_acc/test_park_idempotency）。改后端 runtime/，须重启 8099 网关进程才生效。12-18-a 退居次位。命名取 git 运行时系统真实日 2026-12-18，续位 b。**本地 tag、按惯例不推远端，E/F 双盘 bundle 兜底。**）
> 当前最新回滚点（上一） = `v-baseline-2026-12-18-a`（commit `9eb1769485bc07107e713cf8826f716128b44c11` = `9eb1769`，固化本轮「会话 sid 落盘补 3 处，修本会话累计折叠没建新会话却归零」：根因（读实）=`activeId` 仅在 `saveSessions()` 落盘 store `session.active`，而 ws-apply 新建会话(2453)/owner-binding 切换(9981)/boot 回退 sessions[0](368) 三处改 `activeId` 却没紧跟 saveSessions()，刷新后 `session.active` 旧/错位 -> boot findSession 未命中回退 sessions[0] -> 徽标查询读了与折叠写入不同的空桶 -> 主行显示 0/更小计数。修复：这三处 `activeId` 变化后补 `store.set("session.active", activeId)`（块注释避免吞同行 `messages=` 语句）。回归锁 test_store_wiring.mjs S15（`store.set("session.active", activeId)` 出现 >=4：saveSessions + 3 修复点）+ DECOY D4（剥掉 3 修复点即计数降到 1、S15 翻红，证每处修复 load-bearing）。实测：`run_tests.py --full`（除 flaky test_shell_timeout：单跑 rc=0、本轮仅碰前端文件四重坐实）`REGRESSION (incl. post-green): ALL GREEN`，post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT`；纯前端 app.js，浏览器硬刷新即生效。命名取 git 运行时系统真实日 2026-12-18（与所指 commit 9eb1769 真实 ci 同日），12-17-h 退居次位，续位 a。**本地 tag、按惯例不推远端，E/F 双盘 bundle 兜底。**）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-h`（commit `0620c1ec0a593bfe44fc548c6f12087085650e93` = `0620c1e`，固化本轮「折叠账本轮转封顶做成采样设置可调项（snapshot-driven，默认 8MB）」：新增单一真源 `runtime/ledger_cap.py`（读 `data/sampling_snapshot.json` 的 `ledgerCapMb`，缺失/越界/损坏回落 8MB，按 path+mtime+size 缓存）；`http_server._ledger_append` 与 `cremator.park_folds` 两条折叠写链现读该快照封顶（`LEDGER_MAX_BYTES` 改由 `CAP_BYTES_DEF` 派生）；前端 `ledgerCapMb` 四处接线（MEM_FIELD_SPECS 真源 + DEFAULTS + loadDrawer + collectSettings）+ index.html number 兜底 + i18n 中英各 4 键。回归锁：test_pure_modules（reader 契约 + park_folds 活读快照 1MB 轮转 / 1024MB decoy 不轮转）+ test_ledger_endpoint L11 + test_mem_field_specs_parity ledgerCapMb。全套 run_tests.py --quick ALL GREEN（含 code_hygiene）。命名按所指 commit 0620c1e 真实 ci 日 2026-12-17（23:57），17-g 退居次位，字母 h。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-g`（commit `9f2a7e8d5cf9183e5cc8f3ad5c124011ee794bcf` = `9f2a7e8`，固化别线 test_mem_fb_clear 坏门禁修复：D1c 选择器歧义（subtab 按钮与 tuning card 同带 data-mem=tuning，先命中前者致假红，锁到 `.st-card[data-mem="tuning"]` 消歧，属测试选择器修复非产品 bug）+ runClearAll 的 new Function body 含 await 触发 SyntaxError → 改 AsyncFunction 承载 per-subsec 循环。该门禁已在 run_tests.py:611 登记进回归网；独立跑 18 项 ALL GREEN；全套 run_tests.py --full ALL GREEN 含 post-green（PARITY rc=0，VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)）坐实 HEAD=9f2a7e8 可用；numstat==ignore-cr-at-eol 零行尾污染。命名按 git 运行时系统真实日 2026-12-17（同所指 commit 9f2a7e8 真实 ci 日 23:05），17-f 退居次位，字母 g。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-f`（commit `db4f1e24391a3ea41cde1666e2e875d5661307a7` = `db4f1e2`，固化本轮「常用便签浮层 A+ 重排：常用便签置顶 + 录入框折叠成「＋记新便签」+ 常用便签行改全宽」——点「便签」先见常用便签列表（主角前置、全宽与录入区对齐，去掉旧 560px 居中窄列的错位空白），其下「＋记新便签」点开才展开录入框；保存后只收起录入框、常用便签列表留在原地（不再收起整条 strip）。门禁正当推翻锁新事实非旧形态：`test_spark_fav_jsdom.mjs` C1/C2 改锁全宽（无 cap、无 auto 居中），C-DECOY 翻转为「加回 560px 居中即翻红」证 load-bearing，新增 C4 锁 A+ DOM 结构（fav 列表先于记新按钮、composer 默认 hidden）；`test_spark.mjs` 旧「保存后整条 strip 自动收起」断言正当推翻为「保存后 strip 留开、只收起 composer」并补「打开时 composer 默认折叠」。两门禁单跑 SPARK/SPARK FAV TESTS PASSED；全套 run_tests.py --full ALL GREEN 含 post-green 真 checkout 前一回退点 v-baseline-2026-12-17-e 复验 = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)；numstat==ignore-cr-at-eol 零行尾污染；别线 memfb 三文件已隔离不裹入本轮 commit。命名按 git 运行时系统真实日 2026-12-17（同所指 commit db4f1e2 真实 ci 日 22:40），17-e 退居次位，字母 f。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-e`（commit `1a1aa5ac5551623d105130acdaa13370e57e817a` = `1a1aa5a`，固化本轮「常用便签浮层补 C 系列契约门禁：居中封顶 + 拖拽独立 key」——给 `test_spark_fav_jsdom.mjs`（既有 14 项行为门禁）追加 C 系列契约锁，防后续重构漂移：① **C1/C2 居中锁**——读真实 app.css（归一 CRLF→LF 防假红）断言 `.spark-fav__list` 与 `.spark-fav__label` 各含 `max-width:560px` 且带 `margin ... auto` 居中；② **C-DECOY**——把 CSS 里所有 `max-width:560px` 换成 `max-width:999px` 后居中匹配器必翻红，证该锁 load-bearing 非装饰；③ **C3 隔离不变式**——jsdom 里触发一次浮层拖拽，断言写入了独立 key `spark.favOrder`（经 boot 暴露的 `window.__favStore` 回读，非裸 localStorage——store 是 app.js 顶层 const 跨 eval 不可见，故在同一 boot eval 里 `window.__favStore = store` 闭包暴露），且**绝不写**主列表排序 store key（隔离不变式）。该测试 i/lf 纯 LF，写回保 LF；numstat==ignore-cr-at-eol 39/2 零行尾污染；门禁单跑 C1/C2/C-DECOY/C3 全绿（SPARK FAV TESTS PASSED）；全套 run_tests.py --full ALL GREEN 含 post-green 真 checkout 前一回退点 v-baseline-2026-12-17-d 复验 = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)。命名按 git 运行时系统真实日 2026-12-17（同所指 commit 1a1aa5a 真实 ci 日 19:35），17-d 退居次位，字母 e。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-d`（commit `5cc4054414baf0fc981d9942a69bc93a69010e15` = `5cc4054`，固化本轮「空轮停止闸接入抽屉预算单一真源 + 跨请求 streak 进流清零（方案A）+ i18n spark.fav.section 中英成对 + emptyRoundMax 0/12 语义厘清」：根因（用户报「输出很短就停、停在第2轮」）——http_server 空轮硬闸 empty_rounds>=2 写死且 notice resumable=False，与抽屉字段 emptyRoundMax（默认12）完全脱钩；而 _empty_streak 按 session 跨请求在 600s 窗口累积、进流不清零，一旦上次请求以空轮收尾，新消息一进流首个空轮即命中 >=2 硬停。方案A三处：①进流读 body.empty_round_max 作停止阈值（单一真源，缺失/非法回退12，0->cap 1 对齐前端「绝不拖空轮」）；②进流 self.state.clear_empty_streak(session_id) 断掉跨请求累积；③notice resumable=True 让前端空轮 lane 按 emptyRoundMax 自动续跑；前端 streamAssistant 透传 body.empty_round_max。契约 test_empty_round.py 更新锁新事实（resumable True + 阈值读预算）+ 新增 scenario6 差分证「进流清跨请求 streak」load-bearing（去 clear 则 streak 带成 3 翻红）；补 i18n 别线半截态缺键 spark.fav.section（index.html:287 引用但 zh/en 两侧都缺）让 test_i18n 转绿（1676×2 键），并厘清 emptyRoundMax tip「默认12=最多自动续跑N个纯思考空轮；0=绝不自动拖空轮（首个空轮即停、需手动继续）」中英两侧。注 mem.fb.clearAll/confirm 系别线 fb-clear-all 工作线本体、本点不裹入。门禁 test_empty_round 27 项 / test_i18n 1676×2 全绿；全套 --full ALL GREEN 含 post-green 回滚验证 + backup-parity 双绿；numstat==ignore-cr-at-eol 零行尾污染。命名按 git 运行时系统真实日 2026-12-17（同所指 commit 5cc4054 真实 ci 日），17-c 退居次位，字母 d。baseline tag（已按主人拍板单推远端，origin 现含该 tag），并由 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-c`（commit `c443cbd3c65f0eaaa99773f6d9572b42c67829b2` = `c443cbd`，固化本轮「记忆页调权卡独立化收尾 + 像素证据归档」三件套：①独立调权卡的知识库/经验库两子节各加「共 N 条 · 首行预览」摘要行（renderStoreLines 加可选末参 summaryEl，调权两调用点传 #mem-tune-kb-sum/#mem-tune-exp-sum，rules/global 不传零改动）；②摘要行可点展开该子节（委托 closest 从 .mem-subhead 扩到 ".mem-subhead, .mem-tune-sum"，折叠态点摘要=展开投票列表）；③别线 RULES.md 未提交漂移独立 chore 落账 + 四张窄栏像素截图归档 evidence/（git add -f 纳入跟踪随 bundle 还原，中英 README）。门禁 test_mem_subsec_nofold（P4 摘要行点击展开 + P3 DECOY 仍 load-bearing）/ test_mem_tune_summary（S4 不传参不污染 DECOY）/ test_mem_tuning_topcard（DOM 归属锁）全绿；quick 全套 ALL GREEN；本轮 --full 含 post-green 真 checkout 前一回滚点 v-baseline-2026-12-17-b 复验 = VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)。命名按 git 运行时系统真实日 2026-12-17（同所指 commit c443cbd 真实 ci 日），17-b 退居次位，字母 c。本地 tag，按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点 （上一） = `v-baseline-2026-12-17-b`（commit `5354572a479798b9c2bcaa95e6ffabd603c3a7c8` = `5354572`，固化本轮「记忆自评归因默认 off→readonly（纯观测、零风险）」：DEFAULTS.memSelfEvalMode off→readonly + 同步 zh/en hint 与 index.html 兜底文本「默认关」→「默认只读记录」。readonly 由构造零风险——_seMap 仅 mode==vote 喂评分、淘汰 selectColdLines 只认人工 down，readonly 不进评分/淘汰；注入回放卡片（读 /api/mem-inject-log，每轮注入记忆+证据徽标 cited/copied/absent）已实现并渲染；无测试 pin 旧默认（契约被主人正当拍板推翻，无需改断言）。已实测：上轮全套 run_tests.py --full 含 post-green 钩子 ALL GREEN、VERDICT: TAG IS A WORKING ROLLBACK POINT（5354572 即被坐实的绿回滚点）；本轮 quick 全绿、i18n 1700×2 键对账、numstat==ignore-cr-at-eol 零行尾污染。命名取 git 运行时系统真实日 2026-12-17（与所指 commit 5354572 真实 ci 同日），17-a 退居次位，续位 b。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-17-a`（commit `355312df01d87ceb8eeae41e6e2cb26ba94dcc39` = `355312d`，固化本轮做法①′「发往上游剥离 ```propose-* 沉淀围栏，m.text 本体不动」：assistantMessages 新增纯函数 stripMemFences，仅在发往上游的切片 content 上剥沉淀围栏，m.text 一字不动→落盘/撤销(走 added 数组+审计 ent.text)/刷新重建卡片全不受影响；实测单轮净省 1113 字节(≈278-506 tokens)；门禁 test_upstream_fence_strip 8 检查全绿(含 DECOY 恒等剥离令上游含围栏翻红 load-bearing)；全套 quick ALL GREEN（test_turn_budget 经四重差分坐实为既有 flaky）。仅本地不推，由 E/F 双盘 bundle 兜底）。
> 当前最新回滚点（上一） = `v-baseline-2026-12-16-c`（commit `007f9c937ae19ade2f95d8b5d043b6a146725f06` = `007f9c9`，固化本轮「RL 缺口 B（agent 自评归因）完整实现：P1 只读归因账本 + P2 逐字证据提取（cited/copied/absent）+ P3 vote 折入注入提权（默认 off，五道反自我强化偏见防线 load-bearing，自评反对票结构上永不进淘汰）」最终权威 HEAD——22 断言门禁 test_mem_selfeval.mjs 全绿（含修一个 load-bearing bug：无票行自评标被 early-return 吞掉，修复后 fold 1.0000→1.0360）、16 个淘汰/反馈/注入既有门禁零改动仍全绿、/api/mem-selfeval 端点实测在线（200 空账本 {}）、numstat==ignore-cr-at-eol 零行尾污染）。
> 当前最新回滚点（上一） = `v-baseline-2026-12-16-b`（commit `6bce0f097c4c27295817113708affdbe24871e6e` = `6bce0f0`，固化本轮「记忆自动投票（除私密库全支持、默认开）」：auto 👍/👎 通道——人工 👎 永远压过全部 auto 👍（有人工 down 即归零该行 auto up）、auto 👍 权重 0.1<<人工 0.5 且单条封顶 5、auto 👎 floor 0.5>人工 0.25；私密记忆结构性永不自动投票（不经 _memInject 捕获门）；默认 autoVoteUp=开/autoVoteDown=关。run_tests 全套 ALL GREEN + 差分 harness 12 PASS（含 G1 DECOY 证归零门 load-bearing）+ 契约 A10-A12 + numstat==ignore-cr-at-eol 零行尾污染，均本轮实测）
> 当前最新回滚点（上一） = `v-baseline-2026-12-16-a`（commit `68f1b370a712b651bbebec0e7e4ca07220620c54` = `68f1b37`，固化本轮「记忆页实时强化学习 B-lite：显式 👍/👎 反馈回路（online learning-to-rank）」最终权威 HEAD——把主人对记忆行的显式点赞/点踩变成真正的奖励信号，实时回写并按下轮注入重排该行的 hot/cold（这是冷热打分此前缺失的「奖励→策略更新」闭环，此前只有被动召回计数）。后端新增 `MEM_FEEDBACK` 账本（data/mem_feedback.json，gitignored）+ GET/POST `/api/mem-feedback`（按 `_memLineHash` 行文本哈希 keying，四类 .md 无稳定语义 id；票切换/floor 不出现负数、单个 👎 永不删条目本身、非法票/空键 400、非法方法 405、原子写镜像 `_bump_usage`）；算法层 `_memLineHash`+`_memFbFactor`（单一真相源）折进 `memLineHeat`+`_memTier`+`_memTierStats` 三处共用注入打分器：👍 无上限升权、👎 带 `MEM_FB_DOWN_FLOOR=0.25` 硬地板（按主人拍板强度，不喜欢的条目仍保留 ≥25% 召回权重=降权非删除/淘汰；rules/private 淘汰安全仍在 selectColdLines 双拒）。UI（D-lite）每条记忆行挂 👍/👎，并给 knowledge.md/experience.md 补逐行视图（`mem-kb-lines`/`mem-exp-lines`）让票真正作用于被 `_memTier` 分层注入的正文行，顺带修好「此前只有工作规则卡有徽标」的覆盖缺口。验证：quick 全套 `REGRESSION: ALL GREEN`；`--full` 含 post-green `PARITY rc=0` + `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`（checkout 前一回退点 12-15-c 复验）；新门禁 `test_mem_feedback_contract.py`（A1-A9 fake-self 后端契约，STRATA_MEM_FEEDBACK temp 隔离）+ runtime R4 真反馈 load-bearing 断言（喂 👍→按钮出现+计数+on态+key正确）均登记 run_tests SUITES；i18n 1672×2；所有改动文件 numstat==--ignore-cr-at-eol 零行尾污染。命名取 git 运行时系统真实日 2026-12-16（与所指 commit 68f1b37 真实 ci 同日），12-15-c 退居次位，该日无字母故续 a。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-15-c`（commit `02a04b3c976b9b90fed79f2d2adff17bcc780714` = `02a04b3`，固化「propose 草稿与 proposal 决策卡统一为人话卡片观感」最终权威 HEAD：propose-rules/knowledge/experience 围栏由等宽代码块改为浅色内容卡片（renderFenced->proposeBlock：i18n 中文标题 + 正文条目列表自动折行，隐藏 raw <pre> 保 data-code-copy 复制原文）；proposal 决策卡纯 CSS 重皮对齐同一视觉 DNA（--st-surface 底 + --st-accent-text 标题 + --st-line 分隔线，顺带修正 var(--st-border)/var(--st-r-card) 在 tokens.css 无定义的遗留），不动 DOM 故 adopt 接线与门禁零影响；i18n propose.* 中英成对 1668x2；新增 test_propose_card.mjs（P1-P6+DECOY 路由 load-bearing）登记 SUITES；test_code_copy_flicker 防闪/身份契约全过（仅锁旧标签断言被卡片化正当推翻）；真实浏览器双主题截图定稿；quick 全套 REGRESSION ALL GREEN；仅本地 tag、按惯例未推、留 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-15-b`（commit `0d6ef69b5101e3e2b1b43ce4ac0fdfcd1ad7b31b` = `0d6ef69`，固化本轮「B 方案记忆页冷归档每组送回收站」：每个 store 分组标题加按钮把整个 `.cold.md` 文件送 Windows 系统回收站（文件级可还原，语义与「还原单行回活库」正交）；纯前端实现、复用现成 `/api/recycle action:"trash"`（无新后端端点，`.cold.md` 走 `_recycle_resolve` 的 R3 passthrough）；破坏性走 `askConfirm` 确认闸；门禁 `test_cold_trash_gate.mjs` 锁回收站路由（绝不用 fsWrite/fsDelete）+确认闸 load-bearing（decline→0 fetch）；quick 全套 REGRESSION ALL GREEN；仅本地 tag、按惯例未推、留双盘 bundle 兜底）
> 说明（bundle 已含账本+测试）= `v-baseline-2026-12-15-b`（deref `0d6ef69`）之后，本轮**测试加固 commit `ce20720`**（`test_mem_cold_frontend.mjs` 补 `[data-cold-trash]` 每 store 渲染接线锁 + store key + DECOY）与**账本补登 commit `ea980cf`** 两个 post-tag commit 已随 E/F 双盘最终权威 bundle `星云白泽-bundle-20261215-053554` 一并固化（该 bundle `refs/heads/main = ce20720`，并含 tag-b annotated 对象 `d7d60f8c`）——即回滚点到 `v-baseline-2026-12-15-b` 可干净取回含全部 per-store 测试加固的权威态
> 当前最新回滚点（上一） = `v-baseline-2026-12-15-a`（承接 12-14 系列链路，本点 commit `6432786651b45fe4f1ce05b62b90d161a525d6b5` = `6432786`，固化两条 A/B 链路行为门禁：A opt-in 淘汰链 gate 差分门禁 + 冷归档还原腿行为门禁。①test_mem_autoprune_gate.mjs 抽取 app.js 超预算压缩回退处整块作 AsyncFunction，逐 free-var 注入，单变量翻转 memAutoPrune 计 pruneColdStore 调用次数（OFF=0 整条淘汰链惰性不触发 / ON+knowledge=1 / ON+rules=0 调用点卫语句拒绝）；②test_cold_restore_jsdom.mjs 以闭包 factory 注入 free-var 后以 (store,text) 驱动别线还原腿 restoreColdEntry，证还原核心契约「行绝不两头皆空」——live 写回在前（含 dedupe），cold 清理是 best-effort try/catch，cold 写抛异常时行仍留在 live；DECOY 把 live 写挪到 try 内 cold fsWrite 之后即把行搁浅，证次序 load-bearing。两门禁单独 ALL GREEN（TRUE-RC 0），均登记 run_tests SUITES，staged numstat==--ignore-cr-at-eol 零行尾污染。命名取 git 运行时系统真实日 2026-12-15（与所指 commit 真实 ci 同日），续位 a，14-c 退居次位。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-14-c`（commit `a2e8f9f2d01033404d97d2c0769a2431014e6812` = `a2e8f9f`，固化「记忆页冷归档可浏览/可还原入口(B) 四件套 + 落账 RULES 漂移」最终权威 HEAD（run_tests --full 实跑 rc=0、REGRESSION (incl. post-green) ALL GREEN、post-green VERDICT: TAG IS A WORKING ROLLBACK POINT 坐实）。承接同系列 14-b 的 A 自动归档，补 B 常驻入口：后端只读端点 GET /api/mem-cold?ws（工作区经 _resolve_workspace 解析、非登记工作区/不存在一律回空防路径穿越，rules 永不归档故不读取）+ 前端记忆页 data-mem="cold" 卡片/subtab（三处同步）+ 每条带「还原」走 restoreColdEntry（先去重写回活库再从 .cold.md 移除，恢复行绝不两头落空）+ i18n 8 键中英。门禁 test_mem_cold_endpoint.py（12 项）+ test_mem_cold_frontend.mjs（jsdom grab-closure 含 DECOY + 还原顺序静态锁 + 三处同步）均登记 run_tests SUITES 并进 --full 回退点复验。命名取 git 运行时系统真实日 2026-12-14，14-b 退居次位，续位 c。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-14-b`（commit `a306f2d329dfb3b948e4bdcf8ef184fbfa51db02` = `a306f2d`，固化「可选冷记忆自动归档(A，opt-in 可还原) + 落账 RULES 漂移」最终权威 HEAD（run_tests --full REGRESSION: ALL GREEN + post-green PARITY rc=0 + VERDICT: TAG IS A WORKING ROLLBACK POINT 坐实）。承接 B 热度徽标 + 卡顿修复，进入 A：默认 OFF（opt-in 五处接线镜像 memCompactLLM）+ 归档而非物理删（复用现成 .cold.md 冷归档语义、可还原、留 prev 快照撤销）+ 判据取最严 AND（从未被召回 matched===false + 非热 + 无 [fixed]/[钉]/[固定] 标记）+ 工作规则 rules 在 pruneColdStore 与调用点双重拒绝。纯 selector selectColdLines + 批归档 pruneColdStore；门禁 test_mem_prune_selector.mjs（DECOY 证各守卫 load-bearing）；事项 2 B/A 补登 CHANGELOG；随后落账别线 RULES 漂移条目。命名取 git 运行时系统真实日 2026-12-14（14-a 退居次位），续位 b。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-14-a`（commit `4f8643f8a15a9548f7aaedc587c074af60006639` = `4f8643f`，固化「B 记忆页逐条热度徽标 + 记忆页卡顿修复」最终权威 HEAD（run_tests --full REGRESSION: ALL GREEN + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT 坐实）。命名取 git 运行时系统真实日 2026-12-14（13-b 退居次位），续位 a。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
>
> 当前最新回滚点（上一） = `v-baseline-2026-12-13-b`（commit `49e645855c8cf00438b9d427684d818342ff3b9e` = `49e6458`，固化「落账 5 处别线运行态漂移」最终权威 HEAD，位于本轮 Anthropic <invoke> 解析修复（-a）下游：chore commit 整批固化网关进程自写的别线漂移——models.json 新增本地模型 qwen3.8-flash-next-iq3_s-brilliance（base 127.0.0.1:8080、ctx 172032、tools/vision true、think off/low/medium/high、think_default auto）并把 selected 从 iq3_s 切过去；image_gallery/prompt_book 画廊与提示本运行期刷新；RULES.md 已沉淀规则追加；fs_allowed_roots 允许根运行态重排。落账前坐实为真实有意状态非抖动噪声、行尾 plain==--ignore-cr-at-eol 零 CRLF 污染，runtime/ 代码契约零改动。本回滚点指向含本落账的最终权威 HEAD 49e6458（跑 run_tests --full REGRESSION ALL GREEN + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT 坐实），账本登记本身是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。命名取 git 命令运行时系统真实日 2026-12-13（13-a 退居次位），续位 b。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-13-a`（commit `d1402da2812bb29e5715602841092b5ade0d715a` = `d1402da`，固化「星云交易系统工具调用文本化却反复复读」根治：根因（读实）= runtime/toolcall_parse.py 的解析器只认本项目 Qwen 风格 `<function=NAME>` + `<parameter=P>`，对 Claude/Anthropic 类上游原生吐的 attribute 风格 `<invoke name="TOOL"><parameter name="P">V</parameter></invoke>`（wrapped in `<function_calls>`）三重落空——既不执行、又不判幻觉、也不清理标签，那段 XML 原样留历史、每轮被复读，续跑判定 toolRan 因 tools 空恒 false 走 early lane 续跑 → 「说继续就复读」死循环（中断日志大量 stopped/reading/chars=0 同源印证）。修复：新增 _INVOKE_RE/_INVOKE_PARAM_RE（name= 单/双/裸引号宽容、与 Qwen 正则同 group 布局 group1=name/group2=body），抽共享 _recover 闭包让两风格复用同一套 known 容忍过滤 + JSON 参数解析（timeout=20 解析为 int、执行器类型安全），两路 finditer 按 span 起点排序使 calls 与 cleaned 文本都按文本时序；_ANY_CALL_MARKUP/_STRAY_CALL_TAG_RE/hallucinated_tool_call 同步纳入 Anthropic 标记。Qwen 路径逐字节不变（无回归）。门禁把 9 项 Anthropic 锁（含 DECOY：禁用 _INVOKE_RE 后 worked call 翻回 dropped 证 load-bearing）并入既有已登记 harness tests/test_toolcall_fuzz.py（15→27 checks），截图原始形态精确 rescued。本回滚点指向 feature 完成 commit d1402da（在 HEAD=d1402da 跑 run_tests --full REGRESSION ALL GREEN + post-green VERDICT: TAG IS A WORKING ROLLBACK POINT + PARITY single trunk 双绿坐实），账本登记本身是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。命名取 git 命令运行时系统真实日 2026-12-13（账本记账日 12-10 的 -d 退居次位），该日无字母故续 a。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-10-d`（commit `f9b70a991356c160a8125bb5774342aff8f1252c` = `f9b70a9`，固化本轮「生图页新增 --max-vram 自适应预算控件（默认 0=实时空闲显存自动适配）」：承接上轮把 --max-vram 写死 10→3 的 graph capacity 修复，升级为可视化可调、默认自适应——serve/web/index.html 新增 img-cfg-maxvram number 控件（默认 value=0）；serve/web/app.js 新增两纯函数 applyVramToArgs（剥旧 --max-vram <值> 对、追加唯一一段；0=自适应跟随实时 free，>0=固定 GiB，非法/负→0）+ vramFromArgs（读回填控件），loadImageSettings 回填、saveImageSettings 改写 carried-over args（控件即 --max-vram 段真源，后端 _gen_local 透传 cfg["args"] 故后端零改动、_load_image_settings 每次请求现读磁盘即生效不必重启 8099）；i18n img.cfg.maxvram+.hint 中英成对（zh/en own 各 1606 对齐）；config/image_settings.json 出厂默认 3→0=自适应；新增 tests/test_maxvram_adaptive_jsdom.mjs（grab-closure 真身差分 27 项 + 三接线 static 锁 + DECOY 删 save 调用翻红证 load-bearing）登记 run_tests SUITES。sd-cli --max-vram 0 实测经 txt2img(8.4s saved) 与 edit 带 --ref-image 触发 qwen3vl vision encoder(11.1s saved，即原 graph capacity 报错路径) 均成功出图、无 graph capacity error；全套 run_tests REGRESSION: ALL GREEN（含新测试 27/0）；numstat==--ignore-cr-at-eol 零行尾污染。仅本地不推）
> 当前最新回滚点（上一） = `v-baseline-2026-12-10-c`（commit `2fd6973`，固化本轮 tag-named-date 门禁 CI 结构性误红修复（端到端真 CI 坐实转绿）：真因（读 gh run view --log-failed 坐实，推翻上轮时区误判）= 账本「当前最新回滚点」是本地专属 baseline tag、按铁律从不推远端，GitHub checkout+fetch --tags 拿不到它 -> `git rev-list -n1` 返回空 -> 旧版判 `deref sha unknown`=FAIL，故只要账本最新点是未推 baseline tag 就 CI 结构性必然红（前 9 连红，根本没到 name==ci 比较那步）。两笔修复 commit 均已 push origin/main、origin/main...HEAD=0 0：`5734aae`（ci_of 由 %ci 改 %cI，runner-TZ-免疫加固，真实但非本红根因）+ `2fd6973`（把 deref 不到降级为优雅 SKIP 而非 FAIL——run_checks 现返回 (issues,notes)、deref 未知的 tag 记 notes 跳过、zh/en 名漂移检查保留、两端能 deref 时 name==ci 比对不变；main() 当 tag 在本机也 deref 不到时连带 SKIP decoy、不再误报 DECOY not caught；本机 tag 在时 name==ci+decoy 仍 load-bearing，故 name==ci 契约的真正守护在本地回归网、CI 退为展示通道）。配套 run_tests 登记注释写明新 SKIP 语义。实测坐实（非未验证态）：本机 test_tag_named_date_is_ci 仍 ALL GREEN(decoy-caught=True)；差分 _q_diff_ci 临时 rename 走本地 tag 模拟 CI 缺 tag 态 -> rc=0 + 无 ISSUE + SKIPPED + GREEN、还原后本机仍 GREEN/decoy True、deref 一致；全套 run_tests REGRESSION: ALL GREEN；真 GitHub CI run 48365956930(headSha=2fd6973) conclusion=success，--log 逐行坐实走 SKIP 路径而绿(deref-here False/name==ci SKIPPED)。numstat==--ignore-cr-at-eol(test 31/13、run_tests 1/1) 零行尾污染。本回滚点 tag 名日 2026-12-10 经 test_tag_named_date_is_ci 口径 == 所指 commit 2fd6973 真实 ci 日(%cI 2026-12-10T01:47:19+08:00)（非虚假日，12-10 当天已有 -a/-b 故续字母 c）。本地 tag、按 baseline 惯例未推远端（ls-remote 实查 origin 无此 tag），E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-10-b`（commit `0817b662d8606a3ffe3c67c4a159dca23fd258d1` = `0817b66`，固化本轮「git 对象库周期 gc 维护（防 loose 再积到 90MB+）」：新增 tools/maintain_git_objects.py，`plan_gc(count, loose_bytes)` 双阈门控（loose 数 >=min_loose=1500 OR loose 字节 >=min_mb=30 即 GO；字节臂专治 git 内置 count-only auto-gc（gc.auto=6700）漏掉的 heavy-but-few——本轮 4249 loose 对象字节已达 ~94MB 但数量仅 4249 仍 <6700 故从不自动触发）。达标才跑 `git gc --prune=2.weeks.ago`（保留 2 周 reflog/可达窗口护回滚点可还原，绝不 --prune=now），否则秒级 SKIP；仿 maintain_semantic_db.py 风格 + 审计 data/git_maintain.log（带 .1 轮转）。新增 `tests/test_git_gc_plan.py`（plan_gc/should_rotate 9 差分 G1-G9、已登记 run_tests SUITES QUICK 档；G9 DECOY 用 count-only 实现坐实「plan_gc 返 True 而 count-only 返 False」证字节臂 load-bearing）。配定时任务「git 对象库周期 gc」每日 04:00（脚本内部 loose 阈值闸把关、健康时秒级 SKIP、错开 03:00 备份/03:30 日志轮转/04:30 记忆 VACUUM 时段）。实测坐实：`run_tests`（quick 全套）跑出 `GIT-GC-PLAN: ALL GREEN` + `REGRESSION: ALL GREEN`、退出码 0（TEMP 快照 nbaize_quick3.txt 留档）；模拟跑维护命令坐实 loose=0 秒级 SKIP 可执行。本轮 feat 0817b66 已 push origin/main、origin/main...HEAD=0 0；回归以 quick 全套实测坐实（本轮改动为维护脚本+测试+任务，未单跑 --full post-green VERDICT 链，措辞据实）。tag 名日 2026-12-10 == 该 commit 真实 ci 日 2026-12-10 00:53（非虚假日，当天已有 -a 故续字母 b），符合 test_tag_named_date_is_ci 口径。本地 tag、按 baseline 惯例未推远端（ls-remote 实查 origin 无此 tag），E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-10-a`（commit `40a17074895c8a306c01e1555d4648ddc01f0249` = `40a1707`，固化本轮「生图 e2e sentinel RAM 耗尽降级 skip + gate（解除 post-green 永久阻断）」：image_e2e_sentinel.py 的 `_post_strict` 对网关 500 响应体命中 RAM/weight-commit 标记（_RAM_EXHAUSTION_MARKERS：graph capacity exceeded / available 0 bytes / pending device commit / failed during weight preparation）时改抛 RamShortageError，main() 捕获后 self-skip（exit 0，与既有「网关不可达→self-skip」同构）；--require 仍 FAIL 绝不静默跳过；ANY 其它非 2xx（真 handler bug / 4xx / 其它引擎错）仍硬 AssertionError 保持 RED。_rollback_verify.py 加注释指明 RAM 豁免机制唯一真相源在 sentinel 自身（本脚本无法干预子进程退出码——post-green 钩子经 run_full_suite 重跑全套会再次执行 sentinel，阻断真源是套件内 sentinel 返回非 0 致主套件 RED、钩子压根没跑到 VERDICT，故豁免落点只能在 sentinel 而非被点名的 rbv）。新增 `tests/test_image_sentinel_ram_skip.py`（R1–R6 差分全绿、已登记 run_tests SUITES QUICK 档、R6 DECOY 证 marker 判别而非 HTTP 码决定 skip-vs-fail）。实测坐实：`run_tests --full` 跑出 `REGRESSION: ALL GREEN` + post-green `VERDICT: TAG IS A WORKING ROLLBACK POINT`（VERIFY TAG 链真跑，TEMP 快照 nbaize_full2.txt 留档），sentinel gate 单跑 rc=0、修复了 eol.join 叠加 emit 造成的 \r\r\n 双重换行（塌缩后 numstat==--ignore-cr-at-eol=40/3 零行尾污染）。本轮 feat 40a1707 已 push origin/main、origin/main...HEAD=0 0；其后的 chore 7c39738 落账别线 RULES+fs 是下一代、未并入本 tag 所指快照。tag 名日 2026-12-10 经 test_tag_named_date_is_ci 口径 == 该 commit 真实 ci 日 2026-12-10 00:11（非虚假日，当天无既有 tag 故续字母 a）。本地 tag、按 baseline 惯例未推远端（ls-remote 实查 origin 无此 tag），E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-f`（commit `97d553173dceb0d43c7af31e77a3382484b7879f` = `97d5531`，固化本轮「tag 命名一律用系统真实日」RULES 重写 + 新增 tag 名==ci 门禁：新增 `tests/test_tag_named_date_is_ci.py`（锁「账本速览当前最新回滚点」tag 的名日期精确==其 deref commit 真实 ci 日、中英两本一致，范围只锁最新指针而非全量——审计坐实 29 个历史 tag 是合理双日遗留，blanket name==ci 会一片红；DECOY：同 tag 喷个被篡改 ci 必被标 FALSE-DATE 证 date==ci 负载荷重）并登记进 run_tests SUITES（QUICK 档，单跑 0.6s）。随后 commit 2ffdcb0 把该门禁接入 CI `.github/workflows/tag-named-date.yml`（仿 ledger-tag.yml，push main + pull_request 自动拦截虚假日期）并向两本账本顶部补「命名约定」声明（旧按业务记账日续字母法废止）。本回滚点指向主人点名的功能完成 commit 97d5531（RULES 重写 + 门禁落账、全套 QUICK ALL GREEN、已 push origin/main）；tag 名日 2026-12-09 经 test_tag_named_date_is_ci 坐实 == 该 commit 真实 ci 日 2026-12-09 23:34（非虚假日，日期铁律首次被自己的门禁闭环守护）。字母 f 续 12-09 当日（既有 a..e，f 空闲）。本地 tag、按 baseline 惯例未推远端（ls-remote 实查 origin 无此 tag），E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-e`（commit `a1ba12300357136557bd5613e4f8422d01e36e01` = `a1ba123`，固化「rotate_jsonl 归档 ANOMALY 命名漏洞源头堵漏」+「logs 四杂项清理」：根因据实更正——_list_hist 并非「不识别带尾词后缀」，而是**无 stamp 校验**——把任意 `base.<任意后缀>` 按字典序当 history 收进来，ANOMALY 文件（如 `rounds.jsonl.20261130-061358rounds`：14 位 stamp 粘尾词）字典序靠后落在 keep 槽内时，prune 用 `pop(0)` 只删最旧 canonical、ANOMALY 永不删 → 无限累积（即本轮手工清的 17MB+9.7MB 旧归档）。修复=`_split_hist` 按 stamp 分级：CANONICAL（精确生产 stamp `\d{8}-\d{6}` 或短字母测试 stamp，向后兼容 `h1`/`sN`）走 keep 配额；ANOMALY（stamp 粘尾词等异类）先于 canonical **无条件删除、绝不占 keep 槽**；`_list_hist` 返回 anomaly-first 平铺视图保 pop(0) 先删垃圾的既有语义；rotate() 两处 prune 分支均改为「先删全部 ANOMALY 再把 canonical trim 到 keep」。门禁 `tests/test_rotate_jsonl.py` 加 R7（识别分级）/R8（under-cap 仍删全部 anomaly）/R9（anomaly 不占 keep 槽：恰好 keep 个 canonical + 额外 anomaly 时仍全删 anomaly 且保留最新 keep 个 canonical）/R9b DECOY（anomaly stamp 数值靠后的真实 bug 形态下旧平铺字典序会误删最旧 canonical 致 anomaly 永存，证 anomaly-first load-bearing）；既有 R1–R6/RD 不破，全套 QUICK 回归 REGRESSION: ALL GREEN。配套清 logs/ 四杂项 `_commitmsg.txt`/`_lean_full.txt`/`_lean_full_err.txt`/`_rel_test`（untracked、被 `.gitignore:68 logs/` 忽略的别线一次性产物）送 Windows 回收站。本回滚点指向 feature 完成 commit a1ba123（代码 + 回归锁 + 差分全绿 + 已 push origin/main）；账本登记是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。原误按虚假日期打成 2026-12-10-c（超前系统真实日一天）已当场纠正：本 tag 所指 commit a1ba123 真实 ci=2026-12-09 23:00，按 git 运行时系统真实日归位为 v-baseline-2026-12-09-e（当日既有 -a/-b/-c/-d，本 commit 当日 ci 最新故续位 e），删旧建新保留原 annotated message、deref 不变，连续性判据只遍历 git 真实字母 a–e 故无断层，S8 自举坐实。本地 tag、按 baseline 惯例未推远端（ls-remote 实查 origin 无此 tag），E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-d`（commit `c000cfbca0c0d3730285f163344aaf12e1cf412f` = `c000cfb`，固化「post-green 发布前断言 E/F 双盘 bundle 集合一致」+「定时备份与两盘自检同原子任务闭环」：_rollback_verify.py 在 VERDICT 收尾前（POST-RESTORE STATUS 后、if ok: 前）插入 subprocess 调 backup_parity_check.py --quiet，rc!=0 即 ok=False → VERDICT 翻红（分叉镜像不再 silently pass，而是把回滚点判 NOT confirmed）；两路 NO-NEST/全跑都汇到此点故一处覆盖两路；probe 自身异常降级非致命 print 不并入 ok、绝不阻断 VERDICT 核心；F 未挂载 SKIP green 单盘 CI 不误红。回归锁挂同族 test_rollback_restore_branch G4（静态锁调 --quiet + 把 rc!=0 折叠进 ok）+ G5 DECOY（剥 ok=False 后 parity 变摆设、G4 翻红证 load-bearing）。配套定时「每日代码备份」task 末段串 backup_parity_check.py >> backup.log 2>&1，备份与自检同原子闭环。本轮 QUICK 全套 ALL GREEN；并 --full post-green 端到端坐实 checkout 本 tag c000cfb→真走 PARITY @ post-green rc=0→VERDICT WORKING ROLLBACK POINT。本回滚点指向 feature 完成 commit c000cfb（代码+回归锁+差分全绿）；账本登记是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。原误按虚假日期打成 2026-12-10-a（超前系统真实日一天）已当场纠正：本 tag 所指 commit c000cfb 真实 ci=2026-12-09 22:10，按 git 运行时系统真实日归位为 v-baseline-2026-12-09-d。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-c`（commit `742e199f3492e9be33a645643e10a4a69e6918f5` = `742e199`，固化「消除 auto-resume 总是被打断自我复读」修复（A+B）：根因=early-done lane 的 looksLikeNarration 只看回合结尾前瞻动词（先/现在/继续）而无视该回合是否真在干活，截图里 13/5 次工具调用的真干活回合因结尾过渡句被误判过早收尾反复续跑；且续跑 prompt chat.resume.cmd 本身含 继续/接着/先 三前瞻词、模型续跑后复述致无限自我复读。修复 B=app.js 早停判定加 toolRan 守卫（m.tools 有 done/error 条目即视为真推进、豁免早停，含 plan+narration 两子分支、running 不算证据）；修复 A2=i18n chat.resume.cmd 中英去全部前瞻动词、保留「核对计划清单/未勾项」核心。门禁 test_interrupt_selfrepeat_fix.mjs 抽真身 maybeAutoResume+真 looksLikeNarration+真 i18n 差分 12 项 ALL GREEN（B 有工具即豁免/无工具仍续/running 不算 + DECOY 剥 && !toolRan 后同回合翻回 carried 证 load-bearing；A2 两语零前瞻动词且保留 re-check）。既有 test_early_done_lane / test_resume_banner_lane 不破（消息均无 m.tools）。A2 改 en 续跑文案开头致 test_auto_resume 的 RESUME_EN 锁同步为「Finish the task…」（commit 742e199），该 feature 点全套才自洽转绿。本回滚点指向含代码（db339cb）+测试跟随（742e199）的自洽 feature 完成点 742e199（全套 run_tests --full REGRESSION ALL GREEN + post-green 复验 tag 为可工作回退点），账本登记本身是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。按 git 运行时系统真实日 2026-12-09 续位字母 c（当日既有 -a/-b）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-b`（commit `7221214129ac3445e211fa47cf4c9686f1b5cca1` = `7221214`，固化「auto-resume 横幅按 lane 选专属文案」修复：syncBanners 原对四种续跑熔断 lane 一律硬编码通用 resume.stopped 文案只填数字，用户调高某抽屉旋钮后仍见「已自动续跑 2 次仍被中断」无法分辨是哪条 lane 熔断；修复=四个熔断分支各打 m.resumeLane 标记、横幅据标记选已有 lane 专属 i18n key（.early/.empty/.contention），缺 resumeLane（重载/陈旧消息）回退通用，零新增键双语 parity 不破。门禁 test_resume_banner_lane 抽真身差分 16 项 ALL GREEN（L1 四 lane stamp 正确 / L2 横幅按 lane 选对 key / L3 decoy 仅替换 early 值串落回通用证 laneKey load-bearing / L4 运行时实测 early 横幅产出唯一 .msg-notice__fix 直达链接 + 点击调 openDrawer + 非 early lane 不产）。本回滚点指向 feature 完成 commit 7221214（全套 run_tests REGRESSION ALL GREEN），其后的提前收尾预算默认 2→3 与横幅加可点直达链接（commit 89dd5f9，HEAD）是下一代改动、未并入本 tag 所指快照。按 git 运行时系统真实日 2026-12-09 续位字母 b（当日既有 -a）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-09-a`（commit `a23ae9d4c48f318b98e05046f201388cfe15b0d7` = `a23ae9d`，固化本工作线：test_download_stream 加 D5——在真 socket server 上让 direct 通道 opener.open() 必抛异常（返回空 chunk→循环真推进到 proxy 通道 ci=1），proxy 通道用真 urllib opener 端到端收回完整 153600 字节（非 canned chunk），stats 记 channel=proxy switched=1；补 D5-decoy 把两通道都设 dead→必须 raise，证 proxy 腿 load-bearing 非装饰。补齐此前真跑只覆盖 direct+resumes=0、proxy/switched 分支仅纯 mock 的盲区。README 中英各新增「回滚点研判：tag 指 feature 完成点、bundle 固化含账本 HEAD」小节（紧跟「改动生效顺序」节）。本回滚点指向 feature 完成 commit a23ae9d（test+runbook），账本登记本身是其后的 docs commit、bundle 固化含账本的最终权威 HEAD。单跑 test_download_stream 3 次 best=0.647s 保持 QUICK 档。全套 run_tests REGRESSION ALL GREEN。按 git 运行时系统真实日 2026-12-09 续位字母 a（当日无既有 tag）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-i`（commit `8f95d01fd5331628997bae4a321b731251fc2ae2` = `8f95d01`，固化 websearch download 返回补 channel/resumes 可观测摘要（`_fetch_bytes` 加可选 `stats` 出参，默认 None 时返回逐字节不变=向后兼容，两处直接断言返回 bytes 的门禁不破；`_call_download` 传 stats 并在 saved 行尾拼 ASCII 摘要 `[channel=.., resumes=..[,switched-to-proxy]]`，排障无需 grep stderr 即知用了哪个通道、续传几次）+ README 中英各新增「改动生效顺序 / Change-activation order」容灾 runbook（servers/*.py→点 MCP 面板重载子进程、runtime/serve 网关代码→必须重启 8099、前端 serve/web/*→硬刷新即生效，一句话查表收口）。门禁 test_download_stream 加 D4：干净直连 resumes=0 / 掉线续传 resumes>=1（load-bearing）/ 静态锁摘要行 + decoy 证非装饰 / stats=None 兼容签名；NAMING 桩 lambda 加 stats=None 跟随新签名。全套 run_tests REGRESSION ALL GREEN。重启 8099 后真跑 download 实测返回 `[channel=direct, resumes=0]` 坐实新代码生效。本回滚点按 git 运行时系统真实日 2026-12-08 续字母 i（既有 -a 至 -h 同日）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-h`（commit `%s` = `7290902`，固化 shell `_child_env` 加 PYTHONUNBUFFERED=1 修复（根治被 timeout 杀死的子进程块缓冲末段 stdout 真丢=「输出被吞」中唯一落在 shell_server 本体的真实边界）；reload POST 返回 200 自触发全局换血（shell 子进程 PID 4488,28820→22148,27424，本会话 shell/filesystem 句柄曾双双 server not alive=换血运行时铁证）+ 重启 8099 重绑 executor 恢复（netstat 新 listener 29880 坐实）；reload 后新进程 import 磁盘真身 _child_env() 返 PYTHONUNBUFFERED=1 自证新代码生效；配套 tests/test_shell_child_unbuffered.py 3 项 ALL GREEN（S1 静态锁 / S2 运行时 exec 真身实测 / S3 decoy 剥行翻红 load-bearing），reload 前全套 run_tests ALL GREEN。本回滚点按 git 运行时系统真实日 2026-12-08 续字母 h（既有 -a 至 -g 同日）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-g`（commit `b56f1f784b53a93b22c5b6974e1e112996f6c716` = `b56f1f7`，固化三连修复全链：刷新不丢正在生成的流式轮（1a88d16）+ 流式落盘间隔做成可调项「流式落盘间隔」默认3s（6ab7e24）+ 修复该设置项导致的设置页丢失/排列错乱（fc6601a）+ streamSaveMs 双层基线接线锁 S4（a83a4b4，门禁扩到27项全绿）+ models.json 别线漂移落账（b56f1f7 chore）；门禁 test_streamsave_midanswer 27项全绿含多重 decoy，全套 run_tests ALL GREEN，主人浏览器硬刷新实测「流式落盘间隔」可见可调、各设置项排列恢复正常。本回滚点按 git 运行时系统真实日 2026-12-08 续字母 g（既有 -a/-b/-c/-d/-e/-f 同日）。本地 tag、按 baseline 惯例未推远端，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-f`（commit `fd6500a5f3137c30b94cd483b9664179f6e245b4` = `fd6500a`，固化 test_auto_resume harness seam 漂移修复 + README 顶部文档索引（EXPORT.fire 的 maxCtx = 1000 改 AppState.set("maxCtx", 1000)，全套 --full ALL GREEN 含 post-green；README 新建「文档索引」块登记 docs/self-drive 入口，中英对称）。commit fd6500a fix(test)，3 files (+11/-1)，零行尾污染，本地 tag 未推。
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-e`（commit `228266edeb4142ab02782095adf6623219402eec` = `228266e`，固化「自主推进」文档成果：README 「自主推进」一节（用中文界面名讲清全自动模式 / AI 自动续跑建议 / 自动续跑决策卡 / 压缩后自动续跑 / 中断后自动续跑 5 项能力的默认值与关系，中英对称，未触碰被 test_tool_count_lock 锁的工具数 43）+ docs/self-drive.md、docs/self-drive.en.md（5 项开关详解页，逐项讲界面名/默认值/触发时机/保险丝，中英对照）+ README 节末「详解见文档」导流链接（中英）。纯文档、零代码改动。含 3 笔 commit：ff24a21 docs(readme 自主推进节) + 081bde9 docs(self-drive 详解页) + 228266e docs(readme 导流链接)。本回滚点按 git 运行时系统真实日 2026-12-08 续字母 e（既有 -a/-b/-c/-d 同日）。本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-d`（commit `0279512b43911f5dcb5ca6f0911a9d1a5dbcaf45` = `0279512`，固化 seam 写点防漂移 static 门禁：新增 `tests/test_seam_writeset_drift.py` 锁定 7 个已 `AppState.register` 的 seam key（activeId/sessions/maxCtx/lastPromptTokens/lastCacheTokens/messages/settings）的每处词法整体写必紧邻一条 `AppState.set("<key>")`，防后续重命名/回滚把 set-sync 旁路写漏掉致 seam 静默发散；数组型 key 原地 mutate 因引用共享 seam 自动可见、无需 set。S0 锁 register 在位/S1 锁整体写 set-sync/S2 报告数组原地 mutate/decoy 改名一处 set-sync key 即翻红证 load-bearing；已登记 run_tests SUITES，全套回归 ALL GREEN。含 4 笔 commit：0e2276c test(seam) 门禁 + 7a64087 docs(takeover) §3 判定法中英 + 1dccd8a chore(models.json 漂移) + 0279512 docs(changelog) [Unreleased] 中英条目；本回滚点按 git 运行时系统真实日 2026-12-08 续字母 d（既有 -a/-b/-c 同日）。本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-c`（commit `b60daa8bf8d978f695081b8abbd2c10fae32588a` = `b60daa8`，固化「全自动模式修两 bug」：修B sticky autoFullAbort（finalize 里 maybeAutoDrive 抢先吞掉 autoDriveAbort 致 autoFullDrive 失守、点停止后仍重启，新增不被消费的 sticky autoFullAbort——stopAutoDrive 置 true、autoFullDrive 开头拦截、仅下次人类发言清 false）+ 修A 结构化 no-tasks 围栏（agent 说「无待办事项」却故意不发 next-steps 被误判真空闲致无限再评估，FULL_MODE_PROMPT 升级为输出空 ```no-tasks``` 围栏作唯一机器信号、autoFullDrive 在 eligible 判定前先检测命中即收手交回）；含 55+/7- 三文件（app.js + i18n autofull.noTasks 中英成对 + 门禁 test_fullauto_mode_jsdom.mjs 修A/修B load-bearing 差分 + 4 static 锁）；node --check + test_i18n 中英 1632×2 成对 + 全套 run_tests.py REGRESSION ALL GREEN。本回滚点按 git 运行时系统真实日 2026-12-08 续字母 c（既有 -a/-b 同日）。本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-08-b`（commit `99971c72759caedb2f890ffb24d9c20f37b3db61` = `99971c7`，自主推进「全自动模式」开关 s-autofull / settings.autoFullMode（默认关）：开启后在现有链式驱动熄灭的真空闲时注入评估元任务重新点火，复用 maybeAutoDrive 驱动 / Stop / 人类一轮复位 / AUTO_DRIVE_MAX 熔断（autoFullDrive 在 finalize 紧跟建议条驱动之后调用，同款 eligible 判定防双发）；双保险丝 fullModeMaxTurns(500) / fullModeMaxMinutes(2880,48h) 登记进 MEM_FIELD_SPECS 单一真源、抽屉可调；含 feat 0f5ef10 落地 + 99971c7 默认升 2880 与 CHANGELOG [Unreleased] 条目；配套 jsdom 门禁 test_fullauto_mode_jsdom.mjs 抽 autoFullDrive 真身差分证各守卫 load-bearing；实跑 node --check + test_i18n 中英 1631×2 成对 + 全套 REGRESSION ALL GREEN。本回滚点命名按 git 运行时系统真实日 2026-12-08，与上方多条「## 2026-12-08 系列」节标题所登业务记账日 tag(v-baseline-2026-12-01-*) 并存不冲突。本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底）

> 当前最新回滚点（上一） = `v-baseline-2026-12-07-r`（commit `fc775b7bc6f7c3b6be76766cf09ff04eab3cc083` = `fc775b7`，settings 接管**批3**：常规执行路径读点统一走 __SS() seam，顶层 let settings 降格为 seam 缺席时的只读降级别名（真相源单一=AppState seam）；sandbox 提取体 onTool/defaults-migrate 与 static 锁原文按锁定 settings. 保留；修复生产 8099 重启后 settings is not defined 空闲崩；全套 quick REGRESSION ALL GREEN）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-q`（commit `5093b064da047c9f85e2531bfbc932431c733841` = `5093b06`，settings 接管**批2**：4 个 async 读函数剩余读点走 __SS() seam（unlockPrivate 的 privateGateSha 守卫 + s-apply.onclick 的 archiveOn；streamAssistant/maybeAutoLearn 同步读点批1 已覆盖）；全套 quick REGRESSION ALL GREEN）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-p`（commit `8b35dcaacd2957484d41e10639ac5be17f55b6d6` = `8b35dca`，settings 接管**批1**：同步纯读 70 读点走 __SS() seam 现取 + 三类适配面(A 桥接/B set seam/C needle)全套转绿；async 读函数留批2；全套 quick REGRESSION ALL GREEN）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-o`（commit `aacb1b5b5cd5b95d900d986e110a8fbb8a557df1` = `aacb1b5`，AppState 接管**阶段1**：姊妹 lastPromptTokens（lastCacheTokens 的同 let 行姊妹）退役 let 双写、读写全走 AppState seam——app.js 声明退役/register 初值 0/5 写点直接 set(…,新值)/12 读点走 AppState.get，GET 表达式加最外层括号修 `!GET ?` 三元运算符优先级；阶段1「harness 适配层先行」实测适配 11 个 harness（boot 真 app.js 型 4 + new Function 假作用域 seam mock 型 7；inject_guard_parity 因 grab 生产源码后反接管 GET 串 split/join 全局回形参）；test_app_core_contract L18 section 级翻正锁「register 0 + 5 写 + 12 读 + 词法退役」含接管专属 decoy；并落账 2 条 AppState 数组/标量收态规则。全套回归 REGRESSION: ALL GREEN（subprocess rc=0）、numstat==--ignore-cr-at-eol 零行尾污染、8 项 readback 确认未被 watcher 回滚；本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-n`（commit `6fc9d38ad5ec8bed196d5b016ae9cf379c173e0a` = `6fc9d38`，AppState 接管**阶段0**：lastCacheTokens 退役 let 双写、读写全走 AppState seam（命名槽首枚 -n，固化已落地的接管试水功能 HEAD）；全套回归 ALL GREEN、test_stream_intel 实测 12345/6789 读写经 seam 跑通、词法标识符非注释非字符串引用清零；已在远端 `875e0e2`）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-m`（commit `c706cdacda0a9ee7bad55db2210ba83acf6f0a35` = `c706cda`，AppState 收态第七步：sessions 渐进登记（数组法·收态试点七步收官）；全套回归 ALL GREEN、L21 含数组专属锁全绿、已 push origin/main 快进 c074da0..c706cda）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-l`（commit `1e179700c44441b6514be292c7ca3d283060e0f9` = `1e17970`，AppState 收态第六步：lastCacheTokens 渐进登记双写（标量·跨行三元）；全套回归 ALL GREEN、L18d 翻正+L20 门禁全绿、已 push origin/main 快进 fe4c776..1e17970）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-k`（commit `116ba7eed91fbe82bc2da1a7ec2375bafc954671` = `116ba7e`，AppState 收态第五步：activeId 渐进登记双写（标量）；全套回归 ALL GREEN、L19 门禁全绿、已 push origin/main 快进 45d3739..116ba7e）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-j`（commit `43c19262ebd26e47b1666b201feabc002358f29f` = `43c1926`，AppState 收态第四步：lastPromptTokens 渐进登记双写（标量）；全套回归 ALL GREEN、L18 门禁全绿、已 push origin/main 快进 4804055..43c1926）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-i`（commit `4b033284a05dde813f4e7b82233066756c0b29e0` = `4b03328`，AppState 收态第三步：maxCtx 渐进登记双写（标量）；全套回归 ALL GREEN、L17 门禁全绿、已 push origin/main 快进 331a558..4b03328）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-h`（commit `744273080fbf6da19a1d5544639dee601bfccc44` = `7442730`，AppState 收态第二步：messages 渐进登记双写 + set guard 加固；全套回归 ALL GREEN、L16 门禁全绿、已 push origin/main 快进 c36867f..7442730）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-g`（commit `f246216765849aa6a1e2ee50b8032c3636993ab8` = `f246216`，AppState 收态第一步试点：settings 渐进登记双写；全套回归 ALL GREEN、L15 门禁全绿、已 push origin/main 快进 1e28f4b..f246216）
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-f`（commit `11b57299b8c4184c04efdba22198b5a4aa7bd5b1` = `11b5729`，把**已 push 的最终权威 HEAD 命名作回滚点**（本轮固化文档+工具成果，非拆新叶子）：① `docs/app-module-split-plan.md/.en.md` 中英双版追加「阶段性收尾」节——实测 app.js 501 个 ≥5 行顶层函数 ext=0=0 / ext=1=0 / ext≥2=501，坐实所有零模块级共享态耦合纯叶子已采尽（已摘入 app_calc/app_data/app_core/app_utils），app.js 剩余全是引用≥2 顶层声明的高耦合视图/流式/状态函数（C 档硬骨头），C 档转入可选深拆期、本轮不拆新叶子；② 把一次性 AST 候选扫描固化成可复用只读工具 `tools/scan_app_leaves.py`（日后深拆一键重扫 ext 三档）。验证：doc `numstat(8/0) == --ignore-cr-at-eol` 零行尾污染；`tools/scan_app_leaves.py` 已 py_compile + 真跑坐实 ext=0=0。本轮未拆新叶子、未跑 run_tests 全套（如实标注）。tag f 已单推 origin（ls-remote 实测 `8e10c1f`，deref→11b5729）。）  
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-e`（commit `c1b3e884ae00d7f9cbf9061aa097ee403482dc21` = `c1b3e88`，把**已 push 的最终权威功能 HEAD 命名作回滚点**（仿 -a/-b 那种指向功能 commit 的模式，区别于 -c/-d 的「账本登记 commit 本身命名作回滚点」）：本轮固化三项已落地改动——① 压缩摘要预算随「压缩保留·近期原文占比」联动（commit 2ab287e）② 惜字炉省墨层加「新鲜度保留轮数」freshRounds（commit 8d97884）③ 压缩保留·近期原文占比出厂默认 5%→3%（commit c1b3e88 即本 tag 所指）；全套 `run_tests --quick` ALL GREEN（含新增门禁 test_compact_link_fold 13/13、test_fresh_rounds 14/14 及两个 decoy 反向差分）；未跑 --full/post-green（如实标注）。tag e 已单推 origin（deref→c1b3e88）。本轮账本补登 chore commit 在 c1b3e88 之上另立、未单独 tag。）  
> 当前最新回滚点（上一） = `v-baseline-2026-12-07-d`（commit `4813b017bfe688b7ab2474984a1348cce7a56bc7` = `4813b01`，登记账本 commit 本身命名作回滚点（仿 -b/-c 惯例）：本条 Batch-3A 工作线最终权威 HEAD——tag d 指向账本补登 commit 4813b01，其祖先链含两笔独立 chore（RULES.md 3 条别线已生效未 commit 的有效记忆落账 / models.json 别线运行态漂移 selected 切换 + iq3-s 条目重排落账）+ 文档回填 9f7eec1 + Batch-3A 代码 commit 160c327（8 纯叶子 + MD_EXT 三常量迁 app_utils.js）；全套 run_tests --full 含 post-green 真 checkout 回退复验 VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)；tag d 已单推 origin、origin/main 同步 0/0、E/F 双盘 bundle 已固化最终 HEAD 31636b7）。  
> 当前最新回滚点（上一） = `v-baseline-2026-12-06-e`（commit `f0aa379491b9889afe114c8e0ccca2a9df0ab371` = `f0aa379`，固化工具运行实时展开开关 s-toolrunopen（默认关，onTool call/progress 展开受 settings.toolRunOpen 门控）+ 折叠态工具头部参数 chip（timeout/cwd 白名单 i18n）+ 反向差分门禁 test_toolrun_open.mjs / test_toolarg_chips.mjs；远端 main 已同步、E/F 双盘 bundle 已固化本 commit）。  
> 当前最新回滚点（上一） = `v-baseline-2026-12-06-d`（commit `135945a3d3df5477e7ee84e50e20d2d298ec6b51` = `135945a`，固化 C 档 phase-3 收官后的全链修复：8 个消费测试 boot 序补 app_core（22b0e71）+ 4 个测试补 app_calc 腿修 A 档拆分遗留红（018dc06）+ 真页 e2e 复制清单补 app_calc/app_data 修 harness 404（135945a）；--full 含 post-green ALL GREEN、E/F 双盘 bundle 已固化本 commit）。
> 当前最新回滚点（上一） = `v-baseline-2026-12-06-c`（commit `302bd2e1408713bc31a20fbfcde868cd71a09d57` = `302bd2e`，固化 C 档 phase-3 完整成果：累计 13 枚真叶子承载于 app_core——isCE/renderEditAttachments/makeDraggableCard/revealNode/scopeBadge/renderTotals/linkifyUrls/parseMemoryScope/sealFruitlessBody/parseAudit/ledgerKey/normalizeForReconcile/onTool，APP_CORE_CONTRACT L1-L14 全绿、全套回归 ALL GREEN、计划文档 C 档进度与 L1-L14 验收节中英对账完成）。
> 当前最新回滚点（上一） = `v-baseline-2026-12-06-b`（commit `a08b6f2e8e2e05debebb0608b7d586821b07bfa2` = `a08b6f2`，固化本轮「C 档 phase-3 七拆 linkifyUrls + 八至十拆 A 组三纯叶子」实质回滚点：linkifyUrls（裸链可点渲染）与 parseMemoryScope/sealFruitlessBody/parseAudit（记忆页文本工具）共四枚纯叶子 byte-identical 承载于 app_core.js，门禁 L11+L12 全绿、5+14 个测试 boot 接线 app_core.js、全套 ALL GREEN；另含计划文档 C 档进度对账 commit）。
> 当前最新回滚点（上一） = `v-baseline-2026-12-06-a`（commit `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31` = `1a548ff`，固化本轮「C 档 phase-3 第四真拆视图叶子 revealNode 实质回滚点」：revealNode（scroll-reveal 绑定器，getBoundingClientRect + scrollTop 纯数学）byte-identical 从 app.js 摘出承载于 app_core.js 顶层（sloppy→hoists 到 realm global），app.js 2 处调用点（缩进=4、COL-0 初始化读取=0，均 runtime）经共享 classic-script realm 解析；ext=0 扫描 v2（修复模板字符串盲区：v1 曾把 ${...} 内 icon/t/esc 吞掉致 stepsNode 误报 ext=0）后逐个读 body 研判选定，thinkNode（引模块级 thinkHtml）、sleep（绑 abort 事件属 async utility 非视图 handler）二者排除——DOM 交互视图叶子同族（makeDraggableCard 事件绑定 + revealNode scroll）至此采尽。契约门禁 test_app_core_contract.mjs +L8（byte-exact + RUN scrollTop 数学行为 + 双 decoy），revealNode 是首个有 RUN 接线依赖的叶子：test_bottom_anchor 直接调用、test_switch_busy_e2e/test_switchback_paint 的 boot 链 paint->scrollDown->revealNode 触发，故三测试 RUN eval 拼接补 app_core.js（switchback 的 static grep 只 grep paintLive 不涉 revealNode 故意不动）。全套回归 REGRESSION: ALL GREEN（含 APP_CORE_CONTRACT L1-L8）、6 文件 numstat ==--ignore-cr-at-eol 零行尾污染、远端 0 0。注：此为「四拆实质点」专项 tag，落 1a548ff 精确 sha；本轮经研判无第五内聚视图叶子故未再拆）
> 当前最新回滚点（上一） = `v-baseline-2026-12-05-d`（commit `06041e7478ca2058c8c34e574a6a605baec387de` = `06041e7`，固化本轮「C 档 phase-3 首个真拆视图叶子 isCE 实质回滚点」：byte-identical 从 app.js 摘出 isCE（contenteditable 家族守卫谓词，记忆铁律「全局快捷键守卫必须认 isCE」的本体）承载于 app_core.js 顶层（sloppy→hoists 到 realm global），app.js 6 处调用点经共享 classic-script realm 解析（galleryCategory 同机制）；数据驱动 ext=0 扫描 + 逐个读 body 研判后选定（姊妹 renderTotals 因引用模块级 fmt 被排除、扫描器 property-key 启发式漏判，证逐个读研判 load-bearing）。契约门禁 test_app_core_contract.mjs +L5（byte-exact + RUN 行为 + 双 decoy），6 boot 测试接线 app_core（isCE 移出致 boot eval 缺它），question_key L42 静态锁正当更新为 grep app_core.js。全套回归 ALL GREEN、numstat 零污染、远端 0 0。注：此为「首拆实质点」专项 tag，第二个叶子 renderEditAttachments 真拆在其后（8c2972e，已 push、由最新 bundle 兜底））
> 当前最新回滚点（上一） = `v-baseline-2026-12-05-c`（commit `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa` = `48e35c3`，固化本轮「C 档 phase-3 前置脚手架：新建 app_core.js 立 window.AppState 装配命名空间（register/get/set/has/keys，IIFE + __core__ 幂等守卫）+ index.html 加载序 app_data<app_core<app + 契约门禁 test_app_core_contract.mjs（静态锁加载序/命名空间+装配 API/0-ref+无 col-0 初始化/classic script，加 vm 真跑探针断言 register 幂等不覆盖·get/set 往返·keys 排除 __core__·二次 eval 幂等）登记 run_tests SUITES」：全套回归 ALL GREEN（rc=0，含新门禁 APP_CORE_CONTRACT: ALL GREEN）、fingerprint_scan ALL GREEN（自扫 marker 用非断行连字符断开防 S4）、numstat==--ignore-cr-at-eol 零行尾污染、远端 0 0；0 引用起步不迁任何 app.js 逻辑故回归天然不动、一键可回滚（删一个加载 tag + 删一个文件））
> 当前最新回滚点（上一） = `v-baseline-2026-12-05-b`（commit `c144398cd2ffb960095a3a6fa5fab9e8623ffb87` = `c144398`，固化本轮「B 档 app_data.js 安全起点：摘唯一运行时纯叶子 galleryCategory（boot-reached 的 expandSetLoad/Save + seedbookLoad/Save 实测留在 app.js）+ index.html 加载序 i18n<app_utils<app_calc<app_data<app + 新静态契约门禁 test_app_data_contract.mjs 登记 run_tests」：全套回归 ALL GREEN（rc=0）、byte-identical 204B 硬证、零行尾污染、远端 0 0）
> 当前最新回滚点（上一） = `v-baseline-2026-12-05-a`（commit `0e6649e93c08ad4fef9e25fe2b5d4df1ae18234f` = `0e6649e`，固化「A 档 app_calc.js 抽取」补登：该 tag 由上一会话按系统日 2026-12-05 打但当时漏登账本，本轮随 -b 一并补登以保 12-05 字母连续；deref 实测坐实）
> 当前最新回滚点（上一） = `v-baseline-2026-12-04-d`（commit `693923b8769e9c2b18725ebc6851af2e243b8231` = `693923b`，固化卡顿修复「perf(chat): 对话页执行任务卡顿——workspaceSystem 加引用一致性 memo」：已在 origin/main，本 tag 本地 tag、按惯例未推、留待拍板，E/F 双盘 bundle 兜底；真流式 longtask 10+ 个各 1.4s→仅 1 个 1.3s，全套回归 ALL GREEN）
> 当前最新回滚点（上一） = `v-baseline-2026-12-04-c`（commit `c0a83d3e16702a00ba06ea75615de269b05f5edb` = `c0a83d3`，固化本轮「续做被打断任务：AST 拆模块扫描脚手架清理 + app.js 模块化拆分中英计划文档落账 + push origin main + 持久化 git 凭据 helper + 重做 bundle 固化 c0a83d3」：把 gh 的 host 级 github.com 凭据 helper 写进当前账户 git config（`gh auth setup-git` 成功写入 `credential.https://github.com.helper = !'gh.exe' auth git-credential`，裸 git push origin main 不注入 helper 即报 Everything up-to-date rc=0，对比接管前同条件报 could not read Username 坐实 helper 持久化真生效）；给 setup_env.py 新增 step 3.7 免手动 prepend PATH 的 gh/git 凭据 helper 自动接管（discover_git_cmd_dir / gh_helper_already_set / build_setup_git_env 三纯函数 + main 装配，配套 tests/test_setup_backup_lock.py T4 全绿含 load-bearing 差分）；清理 serve/web 里用完的 AST 拆模块扫描脚手架（_q_dump_leaves.js/_q_leaves_src.txt/_q_scan_leaves.js/_q_scan_top.js，引用扫描零引用送回收站）；落账 docs/app-module-split-plan.md + .en.md（commit c0a83d3，13761 行/893 顶层声明模块化拆分升级计划中英对照）；push origin main 快进 6d8eb71..c0a83d3 后 refetch 坐实 ahead/behind=0 0；bundle --keep 14 双盘（E/F）各克隆演练四项全 OK + MD5 字节一致固化 c0a83d3。实测：test_setup_backup_lock ALL PASSED（T1-T4）、numstat==--ignore-cr-at-eol 零行尾污染、ledger S8 真实仓库自举 rc=0；baseline tag `-c` 按惯例仅本地不推，由 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-04-b`（commit `9b77d1f2c9d543a88c16fca644bc593eb8d90731` = `9b77d1f`，固化本轮「moveMemoryEntry 健壮双写加固 + 跨区/本区记忆路径取证」：moveMemoryEntry 改为先写目标成功→再删源→删源失败回滚目标（核心 store 移动绝不两头皆空/绝不重复），审计镜像降级为尽力而为、其失败不得回退已成功的 store 移动（外层 try/catch 只护核心契约）；新增 tests/test_move_entry_robust_jsdom.mjs（happy path / 删源失败回滚差分证 load-bearing / 幂等 / 审计失败容忍）已登记 run_tests，MOVE-ROBUST ALL PASSED，既有 test_a1_handline 仍 ALL PASSED；取证坐实 global scope 落点不含 base（storePath/auditPath @5302/5306）=各工作区升级全局合并进同一 GLOBAL_ROOT 共享文件（设计使然、不串区）、workspace scope 用 base 各区隔离、降级精确搬回本区；去重双防线（mergeMemoryInto 的 !lines.includes + moveMemoryEntry 写目标前的 !dstLines.includes）坐实同区重复升级不产重复行。含 97a9b38 健壮双写加固 + 9b77d1f chore 落账两笔 commit。实测：node --check 绿、test_move_entry_robust ALL PASSED、test_a1_handline ALL PASSED、numstat==--ignore-cr-at-eol 零行尾污染；全套 --full 中 self_suicide_guard/image_e2e_sentinel 为本轮无关高负载 flaky（单跑 rc=0 坐实）。打 tag 时 origin/main 已同步 0 0、工作树干净、最新 bundle 双盘全绿固化 9b77d1f。baseline tag 仅本地不推，由 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-04-a`（commit `3c3a558a944846e5fe13ab5b7bbed9bce57bb1ce` = `3c3a558`，固化这条「上下文面板配色/文案任务链」三笔 commit：3816886 徽标文案改名（zh「本对话已省」→「惜字炉已省」/ en「Saved in this conversation」→「CREMATOR saved」，key 不变只改 value，test_i18n 1601×2 PASSED，两个用真实 t() 的 jsdom 测试 test_cremator_badge_jsdom / test_ins_cremator_dual_jsdom 同步新文案后绿）；d809be2 config 启用 schedule / skillhub / registry / example-server（去 enabled:false 恢复默认启用）；3c3a558 上下文占用主读数 #ins-ctx-sub 与构成行 #ins-ctx-split 均改用同款 --st-info 蓝。实测：真实浏览器(_ctx_probe.html 忠实复刻 index.html 三份 link + data-theme=dark)读 getComputedStyle().color，两元素均 = rgb(58,169,255) == --st-info 真值 #3aa9ff；test_ctx_split_note_color 21 passed（含 D1/D4 各 DECOY）；全套 run_tests REGRESSION: ALL GREEN；打 tag 时 origin/main 已同步 0 0。baseline tag -a 仅本地不推，由 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-03-e`（commit `f4991c08d4db78eca2eb87545610d14c6032e6e6` = `f4991c0`，固化本轮「消陈第四层 foldStaleToolResults + s-stalebar 设置抽屉可视化阈值（f4991c0）」；登记时 origin/main 已同步 0 0，baseline 仅本地不推，由 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-03-d`（commit `d2197f6366e8b8851b531a8a82cd4ebec276605e` = `d2197f6`，固化本轮已完成并 push 的功能 HEAD `d2197f6`「perf(memory): 降上下文常驻注入 + 清理重复规则」（memTierWindow 出厂默认 12→20 实测净省 ~14.3K + difflib 去重合并 RULES 重复条目 L24/L28 + 落账别线一条记忆）。本轮在此 HEAD 上打 baseline tag `-t` 并 push origin/main 快进 `f1cc2e9..d2197f6` 后 refetch 坐实 ahead/behind=`0 0`；baseline tag `-t` 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-03-c`（commit `db38fadf35b0b6de737d78e429da5f8f027e326c` = `db38fad`，固化本轮两笔功能 commit「`6735868` 纯思考空轮独立预算出厂默认 2→12」+「`db38fad` 压缩保留滑条 `#s-targetpct` 下限 5%→1%（min/step 改 1）」。实测：两笔均已 commit、push origin/main 快进 `5920d23..db38fad` 后 refetch 坐实 ahead/behind=0 0；test_compact_target（锁 50/25/5 单调与零值回落 25，不受 min 影响）+ test_autoresume_floor 绿；全套 quick 除 test_shell_timeout（flaky，单跑 rc=0）外全绿。baseline tag -s 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-03-b`（commit `fb2ab6fa7356809ab94f3a79f5f0957ff7579097` = `fb2ab6f`，登记账本 commit 本身命名作回滚点（仿 -c/-g/-i/-o/-p 惯例）：本登记 commit 由「逐技能开关 read-path 规范化+透传 / 原子单字段写 + 诚实 not_found 三项功能 commit（5e228ed + fb2ab6f）」+ config 运行态落账 + RULES 记忆落账三段链组成，HEAD=fb2ab6f 已 push 与 origin/main 一致；实测：全套 quick 含 test_per_skill_toggle + jsdom decoy ALL GREEN，numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -r 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-03-a`（commit `a815733a00478c11909f418a52a2208a932f85b0` = `a815733`，固化本轮「DEFAULTS.persona 出厂默认升级为星云完整人格 + persona-lock 测试 token 更新」两笔功能 commit `804d016`→`a815733`；实测：node --check 语法绿、persona lock/height/migrate 三门禁绿、全套 quick 313 suites ALL GREEN；baseline tag -q 按主人拍板仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-r`（commit `14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab` = `14b2be7`，登记账本 commit `14b2be7` 本身命名作回滚点（仿 -c/-g/-i/-o 惯例）：含 README 安全提醒 `9f4bcab` + migrate DATA_KEEP 补 private_recovery.json `440d6ad` + 账本登记 `-o` `14b2be7`；实测：完整 migrate（含 semantic.db）端到端读回 private.md + private_recovery.json + README 安全提醒三件齐、全套 --full 含 post-green ALL GREEN 且 TAG IS A WORKING ROLLBACK POINT；baseline tag -p 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-q`（commit `776d320e7184ea2f5cb61d284be3dd991f87d0a1` = `776d320`，登记 commit `776d320` 本身命名作回滚点（仿 -c/-g/-i 惯例）：登记 `-n` 的那笔账本 commit 776d320 被命名为 `-o`；含 migrate_export DATA_KEEP 补 private_recovery.json（恢复码/问答哈希设置随私密库迁移）的 440d6ad 是其下一代；实测：migrate --no-db 端到端读回包内 private.md + private_recovery.json + README 安全提醒三件齐、全套 quick 含本门禁 ALL GREEN；baseline tag -o 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-p`（commit `e5997ad1c5de035e91aeb25e44aa8ba1951e437f` = `e5997ad`，固化本轮「前后端恢复码通用（方案A）端到端实测」：重启 8099 后真 POST verify-code 错误码 -> {ok:false}（load-bearing 比对 PASS，证 endpoint 在重启后真实网关进程活着）；认回腿 {ok:true} 由契约测试坐实（本机只存哈希、明文未实测，明文腿留主人）；常驻工具 _e2e_verify_restart.ps1 已升级为可传明文 env(E2E_RECOV_PLAIN) 跑全两条腿 + 错误码差分锁 + DryRun；baseline tag -n 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-o`（commit `c0714b05b343625d21861dc7c8012a532de12314` = `c0714b0`，固化本轮「前后端恢复码通用（方案A）+ 全 AND 组合闸」：后端新增 POST /api/private-recovery/verify-code 端点读 recovery_code_sha 用 strip+lower SHA-256 比对，前端 unlockPrivate 本地比对失败后 fetch 后端 fallback（WebCrypto 可用时本地直过 fast-path，混合大小写/空格的码本地比不中正靠后端认回），fetch 失败 fail-closed；现有 4 道问答迁移补 role（anchor×1 出生时间 + name×3 父/爷/奶），check 升级为全 AND 会话内累计凑齐才解锁、恢复码保留独立 OR 逃生。实测：test_private_recovery_bridge B1-B4（后端 ok->解锁 / not-ok->不解锁 decoy / 本地命中 fast-path / 网络失败 fail-closed）+ test_private_recovery T16-T20（组合 AND 累计）全绿。baseline tag -m 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-02-n`（commit `e6c1333afa85191017ec30d2adff4208aee3bc4e` = `e6c1333`，固化本轮「私密找回后端工具路径硬闸 + 持久解锁（单一真源）」：memory_server 新增单一真源解锁态（答对即持久写 data/private_recovery.json unlocked、重启不丢，clear 收回）；锁定态下 recall/read_source 过滤显式标私密的条目（meta.private 或 [sensitive] 前缀），普通条目照常返回纯增量不扰旧；前端浏览器口令锁保持独立（三条独立锁纵深防御）；实测：test_private_recovery 15 项全绿（含新增 T12-T15 行为门禁，解锁为唯一承重变量单变量差分）；全套回归 ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -l 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-m`（commit `f4c33804105830eb4881cc9bfee873213220a5d1` = `f4c3380`，固化「商业法务全闭环」：全局中英+门禁+README入口、CLA双语、speedview门禁落账、商业意图 gitignore 回退改本机专属 info/exclude 守护）
> 当前最新回滚点 = `v-baseline-2026-12-02-k`（commit `d86c5edc1b8edf99d2ba7054f16f4d42991531cc` = `d86c5ed`，固化本轮「远端只见法律、本地含商业意图」：CLA 填空签署条+CLA.en 纯英文版上远端、商业意图 gitignore 留本地，CLA=贡献者签给维护者，CLA.en CJK=0，全套 ALL GREEN）：本登记 commit 是 -i 的下一代、按主人指示仅本地不推、bundle 已兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-j`（commit `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` = `7d153f1`，固化本轮「GitHub 改名 SKRX1→WSG1988 全量同步（badge/前端链接/门禁锁值/cla_gate 白名单新旧并存/remote），数字 ID 58912948 未变；法律文本署名自然人姓名不随账号名变；全套本地回归 ALL GREEN）：本登记 commit 是 -h 的下一代、按惯例未命名、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-i`（commit `d1aad74b0ef6e837694ccfc812cc7ca770591148` = `d1aad74`，固化本轮「修 paint() RAF 回调读全局 busy 的 null 竞态（自动 bug Cannot read properties of null reading sessionId）：给 paint 的 scrollDown 判定补 busy && 守卫」：含代码+运行实测门禁 test_paint_busy_guard.mjs（grab-closure DECOY 证 load-bearing）+ 更新 test_switch_busy 静态锁；全套 --full ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -g 主人拍板单推已在远端、历史 baseline 仅本地 E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-h`（commit `55bf883f26d36cccfb960fb16cdd84f29db78a08` = `55bf883`，固化本轮「memTierWindow 做成设置抽屉可调项（默认 12，范围 6–24）」：本 `-f` 命名功能 HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08`（已 push、与 origin/main 一致）；全套 --full ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -f 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-02-g`（commit `9d17c61edeb605130fbf8f835e91ecdaedf2736b` = `9d17c61`，固化本轮「自主沉淀三库软压缩阈值放宽 SOFT_BUDGET （rules 60→100 / knowledge 150→350 / experience 240→350）+ 把依赖旧阈值的回归夹具改锁行为/确定性化」：详见下方独立节；全套 --full ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -e 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-01-p`（commit `41a07a338e26f035014b446e936bb2b10380f355` = `41a07a3`，固化「继续按钮放宽到末条非流式助手消息(方案A)+门禁」：该 tag 由上一会话打（deref=`41a07a3`、message 对应方案A成果）但当时漏登本账本，本轮据「续做先补齐未落账登记」一并补登（速览行 + 独立节，中英对称）；baseline tag -d 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-o`（commit `b588ea1ba2980250dade454f6950ae3938596465` = `b588ea1`，固化本轮「mem 按命中冷热分层注入知识/经验（惜字炉方案C 第2步）」：本轮权威 commit `b588ea1` 的 baseline tag `-c` 已在上一轮（被打断轮）靠 deref+message 核对识别并打好，本轮据此未重复打 tag、仅补登账本。baseline tag -c 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一） = `v-baseline-2026-12-01-n`（commit `4ae085b0751a18fe98882dd2c857ad9394e5c361` = `4ae085b`，固化本轮「回春账(折叠账本)默认隐藏卡片 + 一键删除 + reject 分支门禁」：逐行卡片默认设为隐藏（`settings.ledgerShowCards` 默认 OFF，开关 `s-ledgershow`），累计节省 banner 在 OFF 态/空账本仍恒可见（空=0 B≈0 tokens，徽标同步不丢），新增一键删除按钮走 `askConfirm`（仅点『确定』才发 DELETE，点『取消』绝不删以防误清）；实测：`tests/test_ledger_mgr_jsdom.mjs` 行为级 `LEDGER-MGR: ALL PASSED`（OFF 隐藏卡片/banner 仍显/点清理恰好一次 DELETE/点取消零 DELETE 且卡片未丢/s-ledgershow 默认 OFF 全部坐实）；baseline tag -b 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点（上一）= `v-baseline-2026-12-01-m`（commit `82511b30ca8adc8197cd728e249c315e73832940` = `82511b3`，固化本轮「停止按钮运行时改实心橙 --st-warn」：主人 2026-12-08 拍板，先实算候选 token 双主题 WCAG（字对比 + vs 底亮眼）后为「实心暖底上的深字」新增单一真源 token `--st-warn-ink`（两主题同值放 :root 即继承、零硬编码），用 id 特异性 `#stop-btn` 覆盖 `.st-btn--secondary` 而不建全局类，使停止按钮运行时呈醒目实心橙；实测：真实像素经 8099 坐实橙实心醒目 + 深字 AA 对比双主题一致；全套 `run_tests.py --quick` 跑出 `REGRESSION: ALL GREEN`（含 CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK）；numstat==--ignore-cr-at-eol（app.css 7/0、tokens.css 2/0）零行尾污染；baseline tag `v-baseline-2026-12-01-m` 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-02-f`（commit `bd364c335efc1358e43423048e90eb74476e9016` = `bd364c3`，固化本轮 CREMATOR 上下文面板常驻「惜字炉已省」徽标 + 折叠账本提一级：在常驻 inspector 加一行「🔥 惜字炉已省 X（≈Y tokens）」徽标（账本空时诚实显示 0、tone=muted、绝不隐藏，boot 一次 + poll 5s 只读轮询 api/ledger?n=1）+ 折叠账本块 s-ledgermgr-row 从设置抽屉深处提到抽屉顶部 st-drawer__body 顶部与徽标形成「入口+明细」两级 + i18n 新增 insp.cremator / insp.cremator.tip 中英成对(1516×2) + app.css 用主题 token 上色零硬编码 + 新增 test_cremator_badge_jsdom.mjs(T1-T5 含 neuters const cr 的 load-bearing 差分)登记 run_tests.py SUITES；baseline tag 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-02-e`（commit `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc` = `93d4c5f`，固化本轮 test_default_hint_parity 第三轮扩面至 67 断言（SPECS 追加 memCompactIdleSec/memActivityGraceSec/answerFloor + 补 autoresumeMax.hint/csbudget.range/ctxRefBudget.range 三漏锁边 + defNum 带引号数字分支）；其后的 RULES 别线 chore（2eadb02）与 CHANGELOG 补登（54c16db）按惯例不命名回滚点，是 `-e` 的后代；baseline tag 按惯例仅本地不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-02-d`（commit `edf714003009d8bff5fc9ea48ac7c6a9941da50d` = `edf7140`，固化本轮 dedupeBar 出厂默认降到 384 + 表驱动 12 字段「默认数字×说明文案」三边对账门禁 + docs 512→384 补修 + CHANGELOG 补登（功能 HEAD edf7140，含本轮全部 5 笔改动；baseline tag 按惯例仅本地不推、E/F 双盘 bundle 兜底））
> 当前最新回滚点 = `v-baseline-2026-12-02-c`（commit `6b99f4f76cd7c2bb475441f5790d6e401b320a50` = `6b99f4f`，「账本登记 commit 本身命名作回滚点」——即上一笔登记 `-b` 的账本 commit `6b99f4f`（docs(ledger): register v-baseline-2026-12-02-b as current rollback point）被命名为 `-c`（仿 `-h`/`-i`/12-01-c 惯例）；实测：全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`（HEAD `6b99f4f` 纯文档补登零破坏）、numstat==--ignore-cr-at-eol 零行尾污染、push 后 origin/main...HEAD 0 0、ledger S8 真实仓库自举 rc=0；本 `-c` 登记 commit（追加本节 + 上方速览 -c 行）自身是 `-c` 的下一代、按惯例未命名，留作下一 baseline 候选；baseline tag -c 按惯例本地保留不推、E/F 双盘 bundle 兜底（ls-remote 探针坐实 -c 在两盘 bundle 内））
> 当前最新回滚点 = `v-baseline-2026-12-02-b`（commit `60b3f900c2906b93e48f133cb5cad8480d34a071` = `60b3f90`，固化本轮 CREMATOR 三层上下文折叠落账：loop.py 后端在 wire COPY 上做可逆折叠（权威 history 逐字不动、缓存前缀字节稳定）+ 账本面板累计节省（http_server._api_ledger 按 id tail-wins 去重逐条累加省下字节）+ hygiene 真处理（本轮新增那条 swallow 补 [ledger-warn] stderr 日志消掉，基线诚实降回 http_server=30）；实测：全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`、numstat==--ignore-cr-at-eol 零行尾污染、push 后 origin/main...HEAD 0 0、ledger S8 真实仓库自举 rc=0；本 `-b` 登记 commit（追加本节 + 上方速览 -b 行）自身是 `-b` 的下一代、按惯例未命名，留作下一 baseline 候选；baseline tag -b 按惯例本地保留不推、E/F 双盘 bundle 兜底（ls-remote 探针坐实 -b 在两盘 bundle 内））
> 当前最新回滚点 = `v-baseline-2026-12-02-a`（commit `3cebed1dfc430b1a97dabe1915cffde942966358` = `3cebed1`，固化本轮 CREMATOR 风格上下文减法三层（去重重复工具结果 / 失败搜索封存 / 可逆折叠账本）+ 后端 /api/ledger 端点 + 折叠账本还原面板 + zh/en 设计文档；6 个 commit `3603bbb`..`3cebed1`。实测：全套 `run_tests.py --full` 跑出 `REGRESSION: ALL GREEN`（rc=0）且 post-green 钩子 checkout 最新 tag `-a` 复验 → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`；运行 8099 实测新路由 GET /api/ledger → HTTP 200（非 404）坐实重启生效；前端纯函数为 wire 组装层静态读盘即生效；numstat==--ignore-cr-at-eol 零行尾污染；origin/main...HEAD 0 0；本 `-a` 登记 commit（追加本节 + 上方速览 -a 行）自身是 `-a` 的下一代、按惯例未命名，留作下一 baseline 候选；baseline tag -a 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-j`（commit `8cbfa757a87d29f3007188a5040640e290dfcacf` = `8cbfa75`，固化本轮 README「开始使用」第3步消歧（Linux/macOS 用环境变量传参不改 `run_standalone.bat`）+ `docs/MEMORY-GUIDE` 第6节补记忆库 POSIX 路径说明（中英对称各改，纯文档）；实测：全套 `run_tests.py --full` 跑出 `REGRESSION: ALL GREEN` 且 post-green 钩子 checkout 最新 tag `-j` 复验 → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`、numstat==--ignore-cr-at-eol 零行尾污染、origin/main...HEAD 0 0；登记 `-j` 的这笔账本 commit（追加本节 + 上方速览 -j 行）自身是 `-j` 的下一代、按惯例未命名，留作下一个 baseline 候选；baseline tag -j 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-i`（commit `295298eae2a40c2c1f26604a8e34ec70d62b1052`，本账本登记点 commit 本身命名作回滚点（仿 -h/12-01-g/11-25-c 惯例）：登记 `-h` 的那笔账本 commit 295298e（docs(ledger): register v-baseline-2026-12-01-h + fix -g speedline commit placeholder）被命名为 `-i`。实测：全套 --full 回归 ALL GREEN（含 post-green checkout 最新 tag -i 复验 `VERDICT: TAG IS A WORKING ROLLBACK POINT`）、ledger S8 真实仓库自举 rc=0 ALL GREEN、numstat==--ignore-cr-at-eol 零行尾污染、origin/main...HEAD 0 0。本 `-i` 登记 commit（追加本节 + 上方速览 -i 行的这笔提交）自身是 `-i` 的下一代、按惯例未命名，留作下一个 baseline 候选；baseline tag -i 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-h`（commit `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8`，本账本登记点 commit 本身命名作回滚点（仿 -c/12-01-g 惯例）：登记 `-g` 的那笔账本 commit e4f471f（docs(ledger): register v-baseline-2026-12-01-g）被命名为 `-h`。本 `-h` 登记 commit 自身（即本行所在提交）是 `-h` 的下一代、按惯例未命名，留作下一 baseline 候选；baseline tag -h 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-g`（commit `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02`，模型编辑器上下文窗口 GPU 自动探测提示（local-self 条目 context 留空=运行时自动探测引擎真实 n_ctx、按显卡适配；custom 端点仍显示「由端点决定」decoy） + `model_registry.merge()` 与 api_key 同构保留 api_key_file 存量值修复 + CONTRIBUTING §3.6 + 别线 5 条 RULES 记忆条目 chore 落账（HEAD 2c675e5，父快照 40a9c99）；实测：浏览器真渲染（真实 i18n）PASS、quick 全套 ALL GREEN（含 test_model_switcher T13）、numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -g 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-f`（commit `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435`，固化「外部模型密钥托管闭环」：api_key_file 间接引用（load() 时从 gitignored 的 `.Nebula-secrets/<id>.key` hydrate 进内存 api_key、四处下游 http_server/gateway/scheduler/model_forward 零改动、public 只暴露 api_key_set）+ 修复 `model_registry.merge()` 不再被前端 UI 保存擦除 api_key_file（浏览器 public 视图不回传该字段，须与 api_key 同构保留存量值）+ deepseek-flash 真实 1M context_window=1024000（方案A：P1 收窄到仅 47831 base_url 的 custom 池、异源真实云端改由 P4 守）+ README 双语「模型密钥不进远端」章节。实测：真实 8099 路由 `/api/models/test` 与 `/models/test` 均 HTTP200 `ok:true connected; 2 model(s)`（key 经 api_key_file 解析后带 Bearer 转发成功）、secret_scan 全绿（无明文进 git）、models_ctx_window 全绿、全套回归 REGRESSION ALL GREEN；baseline tag -f 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-e`（commit `5290a1332df723b7244c95376be36f8928c98377`，README 架构取舍小节加「数据来源」脚注并校准工具面数字到探针值（纯文档）；baseline tag -e 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-d`（commit `cc3d8afc4f8197ed8771a096d8fc067f501d16e8`，账本补登 -c 当前回滚点节的纯文档提交（-e 的直接父）；ledger S8 门禁 + quick 全套 ALL GREEN；baseline tag -d 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-12-01-c`（commit `a90d8d17b47e185097f1037f9e3662e1e63d4325`，固化「状态语义裸 hex 抽 token、双主题单一真源」的文档补登：tokens.css 顶部总注释 + DESIGN.md §8 逐族登记 --st-avoid/--st-avoid-tint/--st-avoid-ink（建议条不推荐红档，浅底 #d42a10/暗底 #ff4326 随主题切换）、--st-wf-queue/think/gen/tool/tail（单轮耗时瀑布分段，两主题同值）、--st-proposal-warn（决策卡待拍板徽章，琥珀 #e0a23b 独立于橙 warn）三族语义 token 的取值与用途；本轮先跑全套 --full 回归（含真浏览器 e2e）ALL GREEN，post-green 复验 v-baseline-2026-11-30-m→cb9f2d0 为 WORKING ROLLBACK POINT，再按"先 push 后 bundle"固化最终权威 HEAD a90d8d1 进 E/F 双盘 bundle（含 tag -m，双盘 14 份集合一致）；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -c 按惯例本地保留不推、E/F 双盘 bundle 兜底（bundle 已含本 tag））
> 当前最新回滚点 = `v-baseline-2026-11-30-k`（commit `f71b1dacb113343546de084d9a3edb58fe10b4aa`，固化「看门狗重启 8099 时新建控制台窗口默认最小化」：gw_watchdog.py launch() 的 win32 分支原用 CREATE_NEW_CONSOLE 拉起 run_standalone.bat 会弹出抢焦点的正常显示命令行窗口，现配 STARTUPINFO.dwFlags=STARTF_USESHOWWINDOW + wShowWindow=SW_SHOWMINIMIZED(2) 让新控制台以最小化态启动、保留 CREATE_NEW_CONSOLE 使其独立于看门狗不被带倒；POSIX 分支本就走 start_new_session 后台无窗口无需改；实测 Popen 参数合法（进程正常起+退出码 0），看门狗跨平台派发门禁 W1-W5 + 全套 quick 回归 ALL GREEN，numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -k 按惯例本地保留不推、E/F 双盘 bundle 兜底（bundle 含本 tag）；它是 DAG 当前最新回滚点，章节按命名日期归 11-30 系列）
> 当前最新回滚点 = `v-baseline-2026-11-30-j`（commit `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9`，固化「共享显存池争用自动续跑改走压缩而非立即重发（方案A）」：maybeAutoResume 新增 context_contention 专用子道改走 compactConversation 而非默认立即 send()，压缩缩小本会话 prompt 挤过共享池后自动续跑，独立 contentionChain 熔断（暂复用空轮配额）反复卡池交回人工；全套 283 suites 回归 ALL GREEN。**当前最新回滚点**）
> 当前最新回滚点 = `v-baseline-2026-12-01-b`（commit `f8a4535e9a5e2709da964b44b60f013980048f14`，垃圾回收出厂默认值升级：保留期 72→1 小时前（index.html `<option value="1" selected>` + app.js populateRecycleControls/recycleRetentionH 两处兜底 72→1）+ 类别默认勾选 4→7 全勾（run_logs/dir_logs/tool_log 加 checked）+ 类别标题文案"默认4项/4 by default"→"默认7项/7 by default"（i18n recycle.category 中英各一处）；node --check 绿、i18n 1461×2 绿、run_tests --full 含 post-green checkout -b 复验 WORKING ROLLBACK POINT、numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -b 按惯例本地保留不推、E/F 双盘 bundle 兜底（bundle 已含本 tag）
> 当前最新回滚点 = `v-baseline-2026-12-01-a`（commit `2166d085d0fd0985799b50680bff133c4b068cd3`，弹窗右上角关闭按钮由 i-chevron（被 app.css rotate(-90deg) 显示成误导性的 >）统一改为 sprite 现成 i-close（X）：index.html 11 处关闭钮 i-chevron→i-close、收起类按钮（sidebar-collapse/inspector-collapse 等）保留 chevron 靠旋转表意；连带 test_group_card_jsdom.mjs a11y 锁语义正当更新为 #i-close（仍 load-bearing）；全套 --full ALL GREEN（含 post-green checkout -i 复验），numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -a 按惯例本地保留不推、E/F 双盘 bundle 兜底（bundle 已含本 tag），后续 HEAD 2e8f54f 落账 RULES.md 别线条目
> 当前最新回滚点 = `v-baseline-2026-11-30-i`（commit `96ece6a85293930ffe4b2db69f067ae748102963`，固化方案A修复「编辑弹窗打开/取消不再误杀正在生成的那一轮」：删除 openEditModal 过早 abortStream + 新增 jsdom 门禁 test_edit_open_no_abort.mjs（含差分 load-bearing）+ 登记 run_tests SUITES（96ece6a）+ HEAD a40e676 落账 2 条回归规则；ledger 门禁 S8 全绿、quick 全套回归 ALL GREEN；本轮 push main 同步远端，baseline tag -i 按惯例本地保留不推、E/F 双盘 bundle 兜底）。
> 当前最新回滚点 = `v-baseline-2026-11-30-h`（commit `cfb7fa431ced224688ff22d3563434c7b9b198d5`，固化完整回滚点：rules-only 落账 63b773d + tools 死脚手架清理 eb225b5 + 账本补登 -f/-g 节 cfb7fa4 三笔成果；ledger 门禁 S8 全绿、quick 全套回归 RETURN_CODE 0；本轮 push main 同步远端至 cfb7fa4，baseline tag -h 按惯例本地保留不推、E/F 双盘 bundle 兜底）。
> 当前最新回滚点 = `v-baseline-2026-11-30-g`（commit `63b773d698e527c7d37a83c22c82fb685cb45b8c`，schedule__list 双管核实配置生效规则落账（rules-only 单行记忆条目 63b773d）；quick 全套回归 ALL GREEN（RETURN_CODE 0）；本轮 push main 同步远端含清理 commit，baseline tag -g 按惯例本地保留不推、E/F 双盘 bundle 兜底）
> 当前最新回滚点 = `v-baseline-2026-11-30-e`> （commit `5fca9b021dc567386313b63737edac83944507d3`，11 项出厂默认更省心开箱值 24b6d5d + 同步 2 处控件说明旧默认数字 3a0263d + CHANGELOG [Unreleased] 补登 5fca9b0；i18n 双语 1461×2 绿、numstat==--ignore-cr-at-eol 零行尾污染、8099 在线下发 i18n.js 字节==磁盘坐实硬刷新即生效）
> （commit `4a5a5315598850836d42549c5c94e899b605c8ef`，schedShowLabel -c 之后的两笔 chore 落账：RULES.md 别线已沉淀记忆条目落账 ca8c8af + mcp_servers.json 日志体积轮转每日任务落账 4a5a531；全套 --full REGRESSION ALL GREEN，post-green 复验本 tag 为 WORKING ROLLBACK POINT）
> （commit `894ddfec15fdcb8dd5477f8dd7012e0ebd671883`，8080 引擎停放对话缓存升档 conversation-cache-slots 12→20（主人授权）：仓库外活配置 E:\Program Files\Strata-0.2.13\strata-iq3_s.json 的 args 里 --conversation-cache-slots 12→20（仅改 slots 一处、mib 仍 24576、max-context 131072 未误动、LF 不变；备份 .bak-cache-20261129181135），仓库内权威快照 docs/engine-cache-baseline.json 同步更新（slots=20 / previous_slots=12 / restore_flags 含 20）；经 _restart_8080.ps1 自愈拉起，netstat 坐实 listener 换血 15660→10676、/metrics 实测 slots=20 mib=24576；全套 run_tests --full ALL GREEN（含 post-green，120.5s）；本轮 push main 同步远端至 894ddfe，baseline tag -h 按惯例本地保留、E/F 双盘 bundle 兜底。另含别线 RULES.md 三条 chore 落账 b4d63ad）。
> 下方各章节标题里的「当前回滚点 / 当前最新回滚点」字样，是打该 tag 当时的历史快照（11-21-i、11-22-d、11-23-c、11-24-f、11-25-n/o/p/q/r/s/t/u、11-26-a/b/c/d/e/f/g、11-28-a…g、11-29-a/b/c/d/e/f/g/h/i/j/k、11-30-a/b/c/d/e/f/g/h … 各为其当时最新基线）；凡与本速览不一致，一律以本节（最新 = 11-30-e）为准。

## 2026-11-21 系列清理（保留 -h = v0.1.0 当前回滚点）

2026-11-21 当天密集打了 a~h 共 8 个全绿里程碑 tag，构成一条线性链；`-h`（HEAD 93e4727，
v0.1.0 角标定稿点）作为当天最新代表与当前回滚点保留，a~g 为被后续基线覆盖的旧点，予以清理。

| 已删 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-11-21-a | 99cdc009d03fd4043e29631b4243037dc8d4d2c5 | sidebar all-hidden 回归修复（decouple sidebarTabs from sampling） |
| v-baseline-2026-11-21-b | b7e338c43b00e9e0abbb31dea241e5af25e4063b | watchdog xplat register + content=None wire normalize |
| v-baseline-2026-11-21-c | bd12c55fac31e73079a95912a895d925898f90d9 | watchdog 8099 relaunch interval 10s->5s |
| v-baseline-2026-11-21-d | b0cd5b6e2822a3485028c7863b94351890b6e758 | CHECK_INTERVAL==5 pinned in watchdog gate |
| v-baseline-2026-11-21-e | 041a3e904ae2e2caecd631ce7b3a71107f08d55a | fs_allowed_roots 3 dirs landed from stale stash@1 |
| v-baseline-2026-11-21-f | 31ddbbd1335beb109d737a7f56832af2991dc21b | workspace tail-drop + reset-order |
| v-baseline-2026-11-21-g | 72d7ac21bf608d1f5a5e26567e4eabd7e2d4680b | review_semantic_log trend_n=30（term1 bundle 固化） |

## 重建命令（如需恢复某个被清理的 tag）

```bat
git tag -a v-baseline-2026-11-21-a 99cdc009d03fd4043e29631b4243037dc8d4d2c5 -m "baseline rollback point @99cdc00: sidebar all-hidden regression fix + gate G root-cause lock"
git tag -a v-baseline-2026-11-21-b b7e338c43b00e9e0abbb31dea241e5af25e4063b -m "baseline: watchdog xplat register + content=None wire normalize chain"
git tag -a v-baseline-2026-11-21-c bd12c55fac31e73079a95912a895d925898f90d9 -m "baseline: watchdog 8099 relaunch interval 10s->5s"
git tag -a v-baseline-2026-11-21-d b0cd5b6e2822a3485028c7863b94351890b6e758 -m "baseline: CHECK_INTERVAL==5 pinned in watchdog gate"
git tag -a v-baseline-2026-11-21-e 041a3e904ae2e2caecd631ce7b3a71107f08d55a -m "baseline: fs_allowed_roots 3 dirs landed from stale stash@1"
git tag -a v-baseline-2026-11-21-f 31ddbbd1335beb109d737a7f56832af2991dc21b -m "baseline: workspace tail-drop + reset-order"
git tag -a v-baseline-2026-11-21-g 72d7ac21bf608d1f5a5e26567e4eabd7e2d4680b -m "baseline rollback point: review_semantic_log trend_n=30 (term1 bundle)"
```

## 2026-11-21 批量清理：2026-10-22 ~ 2026-11-20 早期系列（保留 -i 与非祖先 11-02-f）

判据：被删 tag 指向的 commit 全部是 HEAD（master）的祖先（逐 tag `merge-base --is-ancestor` 坐实 anc=0），
删 tag 不丢任何 commit；保留最新回滚点 `v-baseline-2026-11-21-i` 与非祖先 `v-baseline-2026-11-02-f`（删它会丢 commit）。

### 保留（不删）

- `v-baseline-2026-11-21-i` -> 7634820...（当前回滚点，HEAD 链最新基线）
- `v-baseline-2026-11-02-f` -> fc8ffd5fafe4ec628779ce5476e06ec37314a5ec（**非 HEAD 祖先**，删会丢 commit，故保留）：docs(rules): land this-round two propose-rules after verification (no unicode_escape in path normalization; static guards must pass differential self-proof before SUITES, ratchet baseline for known hits) - pure-doc, off-anchor

### 已清理（97 个，重建命令见下）

```bat
git tag -a v-baseline-2026-10-22 ede2a36d5d8991d0b726f5bea117eefa81f215b8 -m "README: add scratch-hygiene clause to repo-convention section (root tools\ = pure scratch, per-file delete, never broad glob, never cross-dir)"
git tag -a v-baseline-2026-10-22-b 79861f7a968cea0163ca372fb0ef1c7f83c47522 -m "run_tests: post-green hook auto-runs _rollback_verify --no-nest on latest tag (recursion-guarded); _rollback_verify: parameterize --tag + --no-nest"
git tag -a v-baseline-2026-10-22-c 00bb0fd2d41f22561b9891356bd1d6acce5600d4 -m "config: runtime model selection drift committed separately (selected=swift-1.5-iq2_xs promoted, iq3-xxs kept as alternate; not part of the pagesim decision)"
git tag -a v-baseline-2026-10-23 e7dc6173105bba4cfc738d890dbb802098f67f05 -m "docs+rules: i18n two-state preview reuses existing keys (zero new = key-count gate holds); observation anchors referenced by README are promoted to tracked assets"
git tag -a v-baseline-2026-10-23-b 9267663152a75c393f2cafc6299f721bf6f483ff -m "ui: B1 two-state preview for the recommended-only autosteps checkbox (data-i18n phrases + data-state CSS, differential test)"
git tag -a v-baseline-2026-10-23-c 01ef8553f88318db8d97fdefb777478fb9c7a5b2 -m "feat(next-steps): 四档颜色即决定 + 退役勾选框"
git tag -a v-baseline-2026-10-23-d 21ccb8b5d01517708b98bea2ab1b0b4c01ee0abd -m "feat(prompt): next-steps 建议条数软约定放宽 2-4 -> 2-5"
git tag -a v-baseline-2026-10-23-e 18f1bef2a57284e45236705e39deb7294d423bd6 -m "rules+knowledge: land this session's memory entries (deploy_frontend.py /MIR semantics, mirror MD5 state, uncommitted-memory-entries follow-up)"
git tag -a v-baseline-2026-10-23-f b36dd700c4cba945211ca8ed99fb74f2cdb959ed -m "feat(gates): promote mirror-parity reconciliation to a permanent gate (tools/_mirror_parity_gate.py) and register it in run_tests SUITES -- locks the deploy rule that the parasite mirror must be byte-identical to serve/web (self-skips if the mirror folder is absent, no false red)"
git tag -a v-baseline-2026-10-23-g 11dd9bcd8154e1a06332e885c93baaea4e401cd1 -m "feat(frontend): decision card this turn = never auto-driven (human-pick guard, approved 2026-10-23); retired rule 'card turn ships no chips' -> card turn still ships all tiers, guard stops only the automatic run; aligned system-prompt wording; new differential contract test test_card_guard_no_autodrive registered in SUITES"
git tag -a v-baseline-2026-10-24 fe32948c4c49e7ada64768aef0019478e1a01dfa -m "feat(web): finish_reason=length feeds the auto-resume rail (Plan-A gap closed)"
git tag -a v-baseline-2026-10-24-b 7bbc4b7c2a8753b7d380471bf38f98bbd4c229ee -m "config: add local model entries swift-iq3_xxs and swift-iq3_s"
git tag -a v-baseline-2026-10-24-c a7e55faac3484faafcc0296b7b35e0539700ee92 -m "docs(README): advance gate anchors to v-baseline-2026-10-24-b + register this round (pure-doc, does not itself advance anchor)"
git tag -a v-baseline-2026-10-24-d e8b4244aeffd2a11eeee5291b4d150a12189284b -m "feat(rollback_verify): default-inject STRATA_MAX_OUTPUT_CEILING=32768 so the no-env false-red path is dodged (setdefault keeps explicit env authority)"
git tag -a v-baseline-2026-10-24-e 181b90c07d80703e372b325a8d6394c892a258c1 -m "feat(resident-retry): split a SHARED-pool 400 from a true window overflow - quiet one-resend then honest contention wording; differential gate registered (panel-53%% report)"
git tag -a v-baseline-2026-10-24-f 2223e46ae0b7cfe984c8780412e2120e31e2e483 -m "feat(rescue): map a bare server prefix back to its tool when that server exposes exactly one tool (no guessing); multi-tool servers stay prose; hallucinated_tool_call kept consistent via the same prefix map, differential fuzz test extended (15 checks)"
git tag -a v-baseline-2026-10-24-g 9a3ceefe5b122487c7f041343fe2d271b3803048 -m "feat: add undo toast to batchDelete (mirror new-btn pattern), reword delconfirm for undo"
git tag -a v-baseline-2026-10-25 94a42e2470bf0c57ddd8518f820c4a3bcb4514a5 -m "chore: track persistent restart-8099 ps1 so the tree is clean for the post-green gate"
git tag -a v-baseline-2026-10-25-b 71c4b8c611413109d808f016466fe99af56fe092 -m "feat: plan panel shows a complete-badge when fully ticked (symmetric to the close-out reminder); widen memory-card name to wrap (plan-A, gate flipped to lock the widening); + this-round rules landed"
git tag -a v-baseline-2026-10-25-c bed81ff4e44362a2641931290ae179cb5db81a47 -m "chore(css): land prior css anchor leftover (morebtn/opacity), already deployed and mirror-parity green"
git tag -a v-baseline-2026-10-25-d 1a0345d4a444308f2228f0ae50e062824abbcffb -m "test: replace dead mirror-parity gate with single-source gate after parasite retirement"
git tag -a v-baseline-2026-10-25-e 1070e8fb3724d0c4efd170dc8b7a0673030f2bec -m "feat(autosteps): recommended-only toggle drives the filter (default ON = green only, OFF = green+normal); wire loadDrawer/saveSettings/onclick+sub-checkbox, flip T6 differential"
git tag -a v-baseline-2026-10-25-f ff44bd4902b0065dbd7c9041f4abb69154ed18d9 -m "feat(sidebar): allow task ops while another task runs - batchDelete only blocks when the running task is in the selection, new-task-btn/newTaskInWorkspace allowed busy (reference handoff + composer send guard prevents running the new task until the current finishes); new-btn (clear current) stays blocked; i18n reused (no new keys); +T8 differential lock"
git tag -a v-baseline-2026-10-25-g b90402508597ccdd2c5d758fe80ab863f3401d14 -m "chore(config): land runtime model-select drift (iq3-s -> ixxs) so tree is clean for post-green; run-state not this rounds code change"
git tag -a v-baseline-2026-10-27-a e87a1d6ad34e64a2cb26b15a02027f5bebbbd842 -m "fix(mcp-base)+perf(run_tests): graceful exit on dead pipe (A); concurrent suite pool (B)"
git tag -a v-baseline-2026-10-27-b a9e43c6df6cdcca30b2b0238736ecfb9d27ea881 -m "fix(app.js)+test: tool-card title three-state (A+B) - running/progress neutral, ok===false red, ok===true result; new differential gate locks the live-progress-shown-as-error bug"
git tag -a v-baseline-2026-10-27-c 7949da1ef269a9e9a6d7a2f212a4910267d30a96 -m "test(gate): zombie-running finalize gate -- a card left running after turn end drops out of the tick scan (finalize drives 1->0, tick stops); registered in SUITES"
git tag -a v-baseline-2026-10-27-d 14af95683fcfec7b46987120a0828b18fd6bcfe1 -m "test(gate): cut-path finalize gate -- an external stream cut routed through catch must REACH finalize (no body early-return), zombie finalized, tick stops; registered in SUITES"
git tag -a v-baseline-2026-10-27-e 2cf71c2ccd91d349f9c3aa0d795bed694f5a51fb -m "feat(debug): promote debug page from drawer to full tab (memory-page paradigm) - sticky subtabs, card flow, bug box; flip stream_debug gate to new DOM; i18n pairs 1022x2"
git tag -a v-baseline-2026-10-27-f 9f118e8bdbf4001c3ca1a49727301a5c2cf9495f -m "fix(css): shared narrow flow container .about lacked justify-content, so short content got pushed to mid-screen and the sticky sub-tab bar floated (root cause of debug page looking wrong); make flex default explicit -> content+sticky hug the top; gate test_stream_debug ALL GREEN"
git tag -a v-baseline-2026-10-27-g 594507579cb1679d9e413064d6899aa93b89eaee -m "chore(models): runtime drift (daemon-selected model) committed to keep tree clean for post-green"
git tag -a v-baseline-2026-10-27-h 1321303c4596cba8249bb2baed18794ba0e431fd -m "chore(config): models.json runtime drift (selected field) reconciled for clean tree"
git tag -a v-baseline-2026-10-27-i c4fe6ae4123b9f018c7f4dc2bd62b580459b694c -m "perf(memory): A content-visibility light tier + B default recent-50 load-more for KB list"
git tag -a v-baseline-2026-10-28 0bbb90b4002537bf180edac7d5ca5a2c1661225d -m "chore: daemon runtime drift in models.json selected field"
git tag -a v-baseline-2026-10-28-b 50efcc89c35de2e70a51dc032f67feb3c1a9236f -m "fix(frontend): saveChat keeps base64 url when ref is empty (root cause of chat image loss on reload); add differential jsdom gate locking the real saveChat, registered in SUITES"
git tag -a v-baseline-2026-10-28-c 85adc4c407dc782e4ee7f1d05665c96b17d412d1 -m "test(spark): flip the IMG-stripped assertion to lock the new contract (IMG kept via allow-list, unsafe src stripped) - intended contract change from the spark image persistence feature"
git tag -a v-baseline-2026-10-28-d bcfdd0aeab054a668dfdce4349a00831fe52a43f -m "fix(spark/edit-modal): ref-only images survive reload in edit modal (filter+src+dblclick url||ref); spark add-box and list gained dblclick->openImageView delegation; differential jsdom gate 11/11 registered in SUITES"
git tag -a v-baseline-2026-10-28-e 65a5e327e01b5753fb878e75c0bc2556ebfc9875 -m "test: fix F1 static lock to a substring check (ESM strict-mode regex literals forbid brace escapes) + flip the edit-resend default-strategy lock soft->hard per the 2026-10-28 user decision (真删除 leftmost card is now the default)"
git tag -a v-baseline-2026-10-28-f b7c339c3b826c591b25ecff58f10b7531dff93cb -m "test: migrate stream_intel composer gates to contenteditable contract (value->textContent, att-thumb->chip--img)"
git tag -a v-baseline-2026-10-28-g 7ce35914e0a1ebb18e36a86457a0d622c7206eb8 -m "feat(ui): attachment chips show filename on hover title (icon-only, composer + edit modal); paste img keeps alt/title and sanitizeHtml lets IMG alt/title survive; lock via stream_intel icon-only gates"
git tag -a v-baseline-2026-10-28-h 6e7fa13dc37905f81691ffbda7289395b2418ae2 -m "chore: runtime drift - daemon rewrote models.json selected field"
git tag -a v-baseline-2026-10-28-i 9bd6a3ba59e2ab061ef764d350ffb72117555716 -m "feat(ui): image chips unified to a single inline thumbnail (composer + edit modal), name on hover title, hover-revealed delete; ceText rebuilds [img:N] from data-pid so storage/ordering survives; migrate chip--img gates to inline-thumbnail contract"
git tag -a v-baseline-2026-10-29 56178a3debe1aca31236135b7d09826617f9c352 -m "feat(css): shrink spark/composer/bubble-edit image thumbnails 44px to 32px"
git tag -a v-baseline-2026-10-29-a 8f6f25db1b32dfe9940fb7c3960a4cd4bf218ce7 -m "fix(composer): mixed text+image sends keep the typed text (paste path) - makeInlineThumb chips are now contenteditable=false (atomic, browser caret can no longer drop INSIDE the chip), pasteImageToRich moves the caret to AFTER the inserted chip (mirrors insertPlaceholder), and ceTextFromDom descends into a data-pid chip to COLLECT any user text node that landed inside it while still skipping the hover button/icon; differential locks P6 (the reported bug: text inside an atomic chip survives - RED on pre-fix code) + P7 (interleaved) + N3 (button label must not pollute)"
git tag -a v-baseline-2026-10-29-b 3a55667e5ad0defdf3aec1b32351918368a627f2 -m "chore: runtime drift - daemon rewrote models.json selected + bench_cnthink result"
git tag -a v-baseline-2026-10-29-c 8365d24d9ef3c7ef641084679911b67fa061e74e -m "chore(rules): empty-list = real delete intent (Array.isArray not .length)"
git tag -a v-baseline-2026-10-29-d 448b218452efc82ac2bb27450d9520e3ba5ae210 -m "feat(brand): AI display line -> Swift1.5-Qwen3.8Flash-Q3S (title + text, hardcoded HTML, no i18n key)"
git tag -a v-baseline-2026-10-29-e 2e810887b278f548bfec75ab3132d7f76e10c806 -m "feat(brand): tab-badge number text -> near-black #0a140f (was fallback white on green, both themes sub-AA)"
git tag -a v-baseline-2026-10-29-f 0daf65565fbd2a792716c203d263bcccec2c856f -m "feat(web): Backspace deletes an inline image chip (focused/adjacent/selection) with array+DOM splice together"
git tag -a v-baseline-2026-10-29-g ed2f6356be18fafdb8047bd3809533172103f0b4 -m "fix(web): reconcile composer/modal array to DOM before send + MutationObserver on chips (native-Backspace orphan was the source-of-truth gap)"
git tag -a v-baseline-2026-11-01-a d8c4373a9655a35e620fd6bce6ef10c237518123 -m "chore(rules): land leftover RULES line from previous session (README append four-step rule)"
git tag -a v-baseline-2026-11-01-b 757b3405451623519328921a78325ebaecacd211 -m "fix(sparks): preserve pasted images through the spark->chat push (sparkToPush extracts data-pid anchored imgs from s.html and rebuilds text with [img:N] anchors; sendUserMessage gains optional images param, 3 call sites routed through it)"
git tag -a v-baseline-2026-11-01-c 042696af17deb818c53f31cf7f5c2a03a95cda0c -m "feat(sparks): root-cause A migration + gates — migrateSparkDataPid() adds the missing data-pid anchor to a bare-img historical note so sparkToPush re-attaches the image (list shows, bubble drops); registers test_spark_datapid_anchor.mjs + test_spark_datapid_migrate.mjs into the gate list (differential PRE bare->images=[]/POST migrated->images=1 + IDEMPOTENT)"
git tag -a v-baseline-2026-11-02-a a9c505216892e8ef288fb523913ae0381dd10f75 -m "fix(sparks): spark inline thumbnail delete now WORKS -- bindInlineThumbDelete wires the three spark containers onto their own handler sparkThumbDelete(); stored-spark delete persists s.html via saveSparkEdit (chip dropped), add-box rides the shared editAttachments array, composer/modal stay on removeThumb. Gate test_spark_thumb_delete.mjs upgraded from root-cause lock to post-fix behavior lock: 5 static locks + 8 real-DOM-click differential pairs (stored-path delete/add-box array/composer control), 13/13 GREEN"
git tag -a v-baseline-2026-11-02-b ec5f82bccff4cfc7317624f237fa55298c037a13 -m "fix(sparks): delete-button icon no longer dies on SAVE -- sanitizeHtml USE-href whitelist broadened to ALSO accept the in-page sprite path web/sprite.svg# (icon() emits exactly that href); a paste-time chip was raw DOM so the icon showed, but SAVE ran sanitizeHtml which stripped the path-prefixed href -> empty <use> -> blank icon -> dead-shell delete button (the reported symptom). Off-site href STILL stripped (XSS net intact). Gate test_spark_thumb_icon.mjs upgraded to POST-FIX behavior lock (FIX survives + bare-# control + XSS-net), 5/5 GREEN; registered in SUITES"
git tag -a v-baseline-2026-11-02-d 9f229e7da3c7616656435ef2ea4a50080c4197e3 -m "fix(sparks): Shift+/ now types a question mark inside contenteditable inputs (edit-area / spark-add-input / spark-edit-ta) -- the global ? shortcut guard (app.js:8946) only exempted #input and TEXTAREA, so focused contenteditable DIVs fell through to preventDefault and popped the shortcut popover instead of typing; exemption now ALSO calls the existing isCE() helper. Root cause PINNED by reading the real focus-exemption. Gate test_question_key_contenteditable.mjs: static lock on the broadened exemption + runtime differential isCE true on the 3 shapes / false on a plain div (shortcut preserved), 9/9 GREEN; registered in SUITES"
git tag -a v-baseline-2026-11-02-e f806533d6c002ec4aaea3fe3a44b8fe887e19602 -m "feat(frontend): closing-out backstop (B mechanism) - renderNextSteps draws a minimal info-tone reminder when a closing-out turn (all-ticked plan OR a live decision card) has NO chips, so a missed fence is visible instead of purely model self-discipline; a plain empty-steps turn stays hidden so the existing hidden-on-empty gates stay green. New differential gate test_closeout_backstop (A/B/C/D + i18n pair) registered; i18n closeoutremind zh+en added; typo kun->wei fixed via read-back"
git tag -a v-baseline-2026-11-02-g 82117ac9ee52ea36ce4b86c9345b267f9ba718ed -m "perf(pixel-gate): parallelise the Edge capture segment with ThreadPoolExecutor (auto-scaled min(scenes,cpu,cap), per-scene profile) - differential contract A/C visible + B blank still locked after the change"
git tag -a v-baseline-2026-11-02-h 046aa722d30216116c567c643c54180bbeaa3d8b -m "fix(proposal-card): guard pros/cons type before .map in streaming render (real bug-log stack hit proposalCardHtml) - a quantized model sometimes writes pros/cons as a STRING, the old (o.pros||[]) guard returned that truthy string and .map threw EVERY streaming frame (8-shape direct-call probe all NO-THROW -> the crash is the decision-card render path, not markdown()); fix = Array.isArray gate (array renders, truthy string keeps content as one li, falsy empty); differential lock T7 added to test_proposal_card (string no-throw POS + array POS + absent NEG), differential-proof: red on the old code, green after"
git tag -a v-baseline-2026-11-02-i db9ce52d27e0dbd7ca1b15cbcac925e10c0b7111 -m "fix(compact-overflow): keep the generic red toast quiet on the compact-turn overflow error (the pendingCompact branch is its single owner: one accurate chunkfail notice + reroute through the chunked escape hatch); the catch used to DOUBLE-report this exact wording with a scary banner. Guard = skip the generic toast when pendingCompact AND the error matches this wording; a plain error still reports (differential control). New differential gate test_compact_overflow_quiet (TARGET quiet 0 / CONTROL reports 1, both proven to reach the stream), registered in SUITES; RULES anchor-chain rule landed."
git tag -a v-baseline-2026-11-02-j 4900fa0a77886aacc496e956dab2a9ff1d33d962 -m "feat(gate): orphan-chain gate -- post-green hook leaves HEAD detached, so a pure-doc register commit lands on it as an ORPHAN (master unmoved, branch --show-current empty, thrice reproduced). Live probe locks HEAD==master-tip AND on-branch; differential builds a REAL orphan in a temp repo and proves the predicate catches it (so the green is load-bearing, not vacuous). Registered in SUITES."
git tag -a v-baseline-2026-11-03-k 298b6e1e44f2ba21f9f95501b961244ccd7cc4d2 -m "feat(gates): A hidden-page compensating paint + B switch-back immediate paint, each with a differential gate. A: liveTimer paints the live session's body when document.hidden (rAF is paused by the browser on hidden pages); single-variable differential (only document.hidden differs, noop-rAF simulates the pause). B: renderChat tail paints immediately via paintLive() so switching back shows the newest chunk without waiting for the next rAF. Both gates registered in SUITES."
git tag -a v-baseline-2026-11-02-k 870369e298d33796a19bf227a0e4fcb99c479928 -m "feat(next-steps): live custom-text preview + IME/paste refresh on the composer (gate D)"
git tag -a v-baseline-2026-11-02-l 7307dd148b1c4a608a42c97dd86f5c00f8d2b1d8 -m "fix(spark-rerun): done-state button uses its own class spark-rerun (pending/error keep spark-exec) so the existing test_spark M1 contract (.spark-exec = pending only) holds unchanged, and click delegation also recognises spark-rerun so Re-run still works -- resolves the design collision without rewriting any test assertion"
git tag -a v-baseline-2026-11-03-m 1caac8f0ceeb301a98651eb0087f124ea70a0c20 -m "test: hr regex semantics baseline gate (ReDoS disproved, not autosize root cause); registered in SUITES"
git tag -a v-baseline-2026-11-03-n 972971d605dbe881319e60c0234569fd73c09def -m "feat(auto-resume): run to natural completion, fuse only on true loops; A main stop reads editable settings.autoresumeMax(24), B empty_round own separate budget(default 2), C i18n hint no longer hardcodes 3 (both langs); lane differential gate test_autoresume_lanes registered"
git tag -a v-baseline-2026-11-02-o 7b58ea771d26f466950dfc0d5d4de7e587ca0968 -m "feat(auto-resume): early-done lane (A+B) -- closing line while the model's OWN plan checklist still has UNCHECKED boxes = premature, not done; new fourth lane with its own counter+budget(2), never borrows main chain. B resume.cmd carries the plan self-check hard-constraint in BOTH langs (en restored to original sentence-open so the existing gate lock holds). differential gate test_early_done_lane registered (16/16 green, single-variable box-count load-bearing)"
git tag -a v-baseline-2026-11-03-a dfcfc0af1e9b110a5b9a73e9d877beb76d5283ee -m "fix(viewer): image-viewer CARD now hugs its content so a small original no longer sits in useless empty margins. Root cause: .img-viewer__card had a FIXED width:min(92vw,1100px) + flex-center body -> large blanks around a small picture (the img itself was never deformed; object-fit:contain + max-*, no !important). Fix = card width:fit-content with the upper bound retained as max-width:min(92vw,1100px) so LARGE images stay capped. New differential gate test_viewer_card_fit_content.mjs registered in SUITES."
git tag -a v-baseline-2026-11-03-b 78cdaadad010c14273e775aa74cdc4829e24e46b -m "fix(bugbox): double-click an inline thumbnail opens the viewer instead of folding the row (WIP-anchor)"
git tag -a v-baseline-2026-11-03-p 8e7e6badfc36a814821039e7fc5cc6f6b035841c -m "feat(footer): plan-A progressive reveal -- the streaming footer lights send-time-known data, above all the SEED (anchor-tip)"
git tag -a v-baseline-2026-11-03-q 5b3d46484d477615b91e62f09e9df84b3d67502a -m "feat(pagesim): scanScripts src resolve fallback mirrors _serve_static strip-first-segment"
git tag -a v-baseline-2026-11-03-r f5605c76611a20f9edb8d881949dab411675e039 -m "fix(paste): guard paste+upload on per-model modelAcceptsImages, not global health.images"
git tag -a v-baseline-2026-11-04-a c7991fdca89dbcbe475f41d0c8cd696c8af808bd -m "feat(pill): real tok/s on thinking/generating/tool states; kill first-frame Infinity"
git tag -a v-baseline-2026-11-04-b 0d37fe2727a0c16bdc76bba051257ac2c7a3b8c2 -m "feat(pill): idle copy uses its own key mon.pill.endpoint.idle (zh+en paired)"
git tag -a v-baseline-2026-11-04-c 710aa4d8f0a61ddcad1941ae560155dae6bcd5f6 -m "feat(models): expose context_window in model UI + make modal scrollable; declare 131k for swift-iq3_xxs"
git tag -a v-baseline-2026-11-05-a ba6ebcbf35b6c8456a975fcc2129abb517afb6d7 -m "monitor: raise decode byte/token estimate 3.5 -> 5.1 (backend+tooltip+test), RULES +5, model config drift"
git tag -a v-baseline-2026-11-05-b 6cd90d05b530a80d3a47e950158f372ee0392777 -m "fix(compact): cap chunked-compact re-entry + measure injection budget + slider"
git tag -a v-baseline-2026-11-05-c f999bed25be8deb8b27d208b42dd7c866fc6ac40 -m "chore(memory): record 8099 self-suicide restart rule (separate launch + report-evidence)"
git tag -a v-baseline-2026-11-05-d 0284de4b12efbc31b97639efd81a2c98cd963a18 -m "fix(rollback-verify): derive workspace root from __file__ (migration-proof)"
git tag -a v-baseline-2026-11-05-e a9b7170d628078271b64378b3c645ae52fb58eb7 -m "feat(nebula): raise orbit-spin clamp 40 -> 160 so animation can resolve fast vs slow"
git tag -a v-baseline-2026-11-05-f 150cf31f88dbdbb13f172fb4145408d5246fba1f -m "chore(memory): land leftover RULES entry (self-suicide guard, round ee1b35b)"
git tag -a v-baseline-2026-11-05-g 85ee4d8d010948e06c6f882b4f0408499d0d73ac -m "chore: runtime drift from daemon (mcp_servers.json + models.json)"
git tag -a v-baseline-2026-11-08-a 571fb50fde0edb1a74f32aaa4519d480ef8c435d -m "test(compact): static anchor locking the 3 custom 47831 models at context_window=131072 (not monitor default 32768) + sync continue-bends-send stub for the C2 activeId global + register the gate; chore: models.json runtime drift (selected=swift-iq3_s)"
git tag -a v-baseline-2026-11-08-b 00ab005b7a518edc0ccf572c2e2d24dfe263aa08 -m "chore: rules update, mcp path migration to current workspace, bat console width, utf-8-sig BOM tolerance in config_loader+gateway, encoding_canary ps-nobom downgraded to warn-only"
git tag -a v-baseline-2026-11-08-c 0020782515be5bc8f3363a261580060b1f2e6367 -m "fix(compact): chunk-budget SAFETY factor 0.92 in compactReqBudgetChars - CJK-heavy chunks run ~1 char/token vs the 1.8 perTok estimate, so a full chunk + inject + reply overflowed the real window -> engine 400 -> 'even when compacting' -> empty summary; gate test_safety_pad_gate.mjs (static lock + WITH/NO-PAD differential, registered in SUITES after test_chunkretry); chore: models.json runtime drift (selected=unsloth-ud-q4_k_xl)"
git tag -a v-baseline-2026-11-08-d b84b306766b6223242c1bc2d8525999d296a94e8 -m "feat(ctx): split fixed-overhead vs history in occupancy bar (scheme C) + archive low-freq rules to lazy knowledge.md (scheme A)"
git tag -a v-baseline-2026-11-09-a 895595c1584a59c4725eedf52c57e284d923d800 -m "docs(manifest): log real-machine acceptance of the continue-btn cut-truncation fix"
git tag -a v-baseline-2026-11-12 8fd71593d95a6aeeebfc01b94f64481f4f85b473 -m "feat(tests): make --quick the daily default tier, full explicit for release"
git tag -a v-baseline-2026-11-12-a 8fd71593d95a6aeeebfc01b94f64481f4f85b473 -m "feat(tests): make --quick the daily default tier, full explicit for release"
git tag -a v-baseline-2026-11-12-b 7673810438067fa1f41b0310b267b2ee83f0184f -m "fix(schedule): deliver payload carries workspace so scheduled sessions group correctly; drop stale (pending) label on session_stream"
git tag -a v-baseline-2026-11-12-c ecdb0f6a2943eee0c132dbe83361d807ccde38af -m "docs(readme): 登记 agent 工具改调度→侧栏自动刷新 A+B（feat 28d0e14，像素层 A 兜底肉眼复验通过）"
git tag -a v-baseline-2026-11-12-d 9429a71077055aa23dedbc13b40c8ffbdca9b4e9 -m "feat(brand): 空态白泽hero SVG+brand/pill星尘改五行命名(承接品牌改名功能线de523cc)"
git tag -a v-baseline-2026-11-12-e 20ce57dabafef878b44baa9562604cd1fa5d0d65 -m "feat(web)：压缩后自动续跑开关 settings.compactResume + 差分门禁"
git tag -a v-baseline-2026-11-12-f e80a5e2acacf8f2c7d9561b060cd22a7602fb233 -m "feat(websearch): pinyin brand-trap dictionary + in-tool guidance"
git tag -a v-baseline-2026-11-19-a bb06f16d380132ee820ecacc90f6a688b3958bee -m "fix(tools): selfcheck 日志目录自检注释统一为真实名 turn.jsonl"
git tag -a v-baseline-2026-11-20-a 47d1f0fb6ed1206677e7059dde57330e03cdee11 -m "feat(网关)：/api/version 路由补进 http_server 精确路由链（8099 重启后 tooltip 端到端生效）"
git tag -a v-baseline-2026-11-21-h 93e4727c6b2eb41b5a24de5735ecefce2427d334 -m "chore: 版本号 0.1.00 → 0.1.0（VERSION 源 + 前端静态兜底角标）"
```



## 2026-11-22 系列：当前回滚点（保留，post-green 已坐实 WORKING ROLLBACK POINT）

本轮为 backup-bundle 回归修复的 HEAD 打新基线 `v-baseline-2026-11-22-d`，作为**当前最新回滚点**保留。
`_rollback_verify.py` 的 `latest_tag()` 走 `git tag -l --sort=-creatordate` 取首条 = 本 tag，
post-green 回环已指向此不含回归的新锚点；本回合实测 `--no-nest` 复验 **VERIFY_EXIT=0 / VERDICT:
TAG IS A WORKING ROLLBACK POINT (ALL GREEN)**，并已纳入 E/F 盘 `--all` bundle（HEAD/commit/tag 三计数全对）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-22-d | 1621c6e673622d54cfefb66b419942d55ed22aed | fix(backup-bundle): rehearse 的 branch 改 keyword-only，修回归打破 _mirror_rehearse_gate |

> 当日更早的 a/b/c 为同线早期基线，已被 -d 取代为次新（c 含该回归、d 为修复后点）；如未来清理
> a/b/c，按判据 `git merge-base --is-ancestor <commit> HEAD` 逐一坐实 anc=0 后再删，不丢任何 commit。

### 重建命令（如需精确恢复当前回滚点 d）

```bat
git tag -a v-baseline-2026-11-22-d 1621c6e673622d54cfefb66b419942d55ed22aed -m "baseline: backup-bundle rehearse branch keyword-only fix, mirror_rehearse_gate green (post-green anchor without the regression)"
```


## 2026-11-22 系列（继）：当前最新回滚点升级为 e（保留）

本轮为「全套文档中文默认化定稿」的 HEAD 打新基线 `v-baseline-2026-11-22-e`，
作为**当前最新回滚点**保留；它取代上方 -d 成为最新基线（-d 退为次新）。
本轮为纯文档改动（README/CONTRIBUTING/MEMORY-GUIDE/部署说明 中文默认 + .en 对照，
README 顶栏语言切换规范）；已验证：链接可达、CRLF 统一、远端裸名 README.md 为中文默认、
全套代码回归未受文档改名影响 ALL GREEN。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-22-e | d9d6b1d1f51a8050d311738fe6f8fe2529d63d44 | docs(readme): 顶栏补语言切换规范提示（全套文档中文默认化定稿点） |

### 重建命令（如需精确恢复当前回滚点 e）

```bat
git tag -a v-baseline-2026-11-22-e d9d6b1d1f51a8050d311738fe6f8fe2529d63d44 -m "baseline: docs full Chinese-default restructure (README/CONTRIBUTING/MEMORY-GUIDE/部署说明 = zh default + .en counterparts), README topbar language-switch norm; verified: links reachable, CRLF uniform, remote README.md zh-default confirmed"
```


## 2026-11-23 系列：当前最新回滚点升级为 c（保留）

本轮为「setup 白名单自动重置能力」的 HEAD 打新基线 `v-baseline-2026-11-23-c`，
作为**当前最新回滚点**保留；它取代上方 11-22-e 成为最新基线（11-22 系列退为历史次新）。
本轮已实测：setup_env.py 新增 module 级纯函数 reset_fs_allowed_roots + 抽出 backup_once（一次性备份），
由 test_setup_backup_lock 锁定；全套回归 ALL GREEN；main 已同步 origin（ahead/behind 0 0），
并按铁律「先 main 后单 tag」把 -c 单独推上远端（远端仅新增此一个 tag）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-23-c | c64de97067f543e7ff6698090eb80727e99121de | setup: fs 白名单自动重置 + 一次性 backup_once（reset_fs_allowed_roots / --keep-roots，setup.bat 转发 %*、setup.sh 转发 "$@"），test_setup_backup_lock 锁定 |

### 重建命令（如需精确恢复当前回滚点 c）

```bat
git tag -a v-baseline-2026-11-23-c c64de97067f543e7ff6698090eb80727e99121de -m "baseline: setup fs-allowlist auto-reset + one-shot backup_once (reset_fs_allowed_roots / --keep-roots; setup.bat forwards %* / setup.sh forwards \"$@\"; test_setup_backup_lock), full suite ALL GREEN, main synced to origin"
```

## 2026-11-24 系列：当前最新回滚点升级为 e（保留）

本轮为「别线 RULES.md 未落账记忆独立 chore 落账」的 HEAD 打新基线 `v-baseline-2026-11-24-e`，
作为**当前最新回滚点**保留；它取代上方 11-23-c 成为最新基线（11-23 系列退为历史次新）。
本轮为纯文档落账（仅 RULES.md 追加 2 条记忆规则：harness 脚本 in-place 改写保 CRLF、
SUITES 登记前先单跑计时定档），工作树落账后转干净；已按铁律「先 main 后单 tag」把 main 推上
origin 坐实 0 0，再把 `-e` 单独推上远端（远端仅新增此一个 tag），并纳入 E/F 双盘 `--all` bundle
（HEAD=0dd37be、commit/tag 三计数全对、main 可达、clone 演练复现）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-24-e | 0dd37be4085fe4fb4d0de48dc99dd88460867f4d | chore(rules): land 2 pending memory rules from prior line (harness CRLF in-place rewrite; SUITES timing gate) |

### 重建命令（如需精确恢复当前回滚点 e）

```bat
git tag -a v-baseline-2026-11-24-e 0dd37be4085fe4fb4d0de48dc99dd88460867f4d -m "v-baseline 2026-11-24-e: chore(rules) land 2 pending memory rules from prior line. Clean working tree at HEAD 0dd37be; doc-only landing, no code change."
```

## 2026-11-24 系列（继）：当前最新回滚点升级为 f（保留）

本轮为「采样抽屉快照上报接线 + 别线 RULES.md 未落账记忆独立 chore 落账」的 HEAD 打新基线
`v-baseline-2026-11-24-f`，作为**当前最新回滚点**保留；它取代上方 11-24-e 成为最新基线（11-24-e 退为次新）。
本轮含代码改动（app.js 新增 `reportSampling()`，boot 期与 s-apply 提交后各上报一次采样配置快照；
http_server.py 新增 `SAMPLING_SNAPSHOT` 落盘路径 + `_api_sampling_snapshot` 处理器 + 路由分支）+ 新静态接线
门禁 `tests/test_sampling_snapshot_wiring.mjs`（13/13，含 2 条 decoy 差分证 load-bearing）登记 SUITES 主区；
并独立 chore 落账别线 RULES.md 2 条（PowerShell 写含中文 py 落 GBK、win32com `NameSpace(10)` 大写 S）。
已实测：新门禁单跑 13/13 PASS；全套回归（含 post-green）ALL GREEN，post-green `VERDICT: TAG IS A WORKING
ROLLBACK POINT (ALL GREEN)`；numstat==--ignore-cr-at-eol 零行尾污染；按铁律「先 main 后单 tag」先把 main
推上 origin 坐实 0 0，再把 `-f` 单独推上远端（`git ls-remote v-baseline-2026-11-24-f^{}=df7b012` 解引用坐实），
并纳入 E/F 双盘 `--all` bundle（最新 bundle 两盘逐字节一致 MD5 同、HEAD/commit/tag 三计数全对、main 可达、clone 演练复现）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-24-f | df7b012448792ef6debee1d1f562c69b8fdf25b1 | feat(sampling): 采样抽屉快照上报接线 + 后端 /api/sampling-snapshot 落盘点 + 别线 RULES.md 落账（全绿锚点） |

### 重建命令（如需精确恢复当前回滚点 f）

```bat
git tag -a v-baseline-2026-11-24-f df7b012448792ef6debee1d1f562c69b8fdf25b1 -m "baseline 2026-11-24-f: sampling drawer snapshot wiring (reportSampling + /api/sampling-snapshot) + prior-line RULES landing; full regression incl. post-green ALL GREEN (VERDICT=WORKING ROLLBACK POINT); main synced to origin; single tag pushed; E/F bundle byte-identical"
```

## 2026-11-24 系列（继2）：新增命名回滚点 g（账本登记 commit，保留）

本轮为「账本登记 commit `de62e1e`」补打命名回滚点 `v-baseline-2026-11-24-g`（此前已打的 `-f` 指向
其父 commit `df7b012`，`-g` 把"账本同步点"本身也纳入命名回滚点）。`de62e1e` 为纯文档登记 commit
（仅 baseline-tag-archive.md 追加 -f 当前回滚点节），无代码改动；已实测：它是上一轮 bundle
`strata-bundle-20261124-185904` 的权威 HEAD（HEAD/commits=825/tags=73/main 可达 四计数全对、clone
演练复现），`origin/main` 已同步至 `de62e1e`（`0 0`）。本轮把 `-g` 单推 origin（main 已就绪，仅新增
此一个 tag），再登记进本账本，并随后 push + bundle 滚动固化（让 `-g` 进新一轮 E/F 双盘 bundle）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-24-g | de62e1eeaaa322c05381c6da396fe9dd0c4bead3 | docs(ledger): register -f as current rollback point（账本登记点本身命名为回滚点；doc-only；已作 bundle 权威 HEAD 四计数全对+clone 演练复现） |

### 重建命令（如需精确恢复命名回滚点 g）

```bat
git tag -a v-baseline-2026-11-24-g de62e1eeaaa322c05381c6da396fe9dd0c4bead3 -m "baseline 2026-11-24-g: ledger-sync commit de62e1e (register v-baseline-2026-11-24-f as current rollback point). Doc-only; captured as authoritative HEAD of E/F bundle strata-bundle-20261124-185904 (four-counts OK + clone-rehearsal); origin/main synced to de62e1e."
```


## 2026-11-24 系列（继 3）：补登命名回滚点 h（消除账本 g→b 断层）

本轮补登此前已打但本账本当时未登记的命名回滚点 `v-baseline-2026-11-24-h`（其时账本停在 `-g`）。
`-h` 为纯代码功能锚点 `feat(auto-resume)`：early-done 续跑通道增「悬空 narration」子类，无 plan 块也能续跑被打断的承诺。
其 tag message 自述：同 anchor `78c5142` 曾有的 `v-baseline-2026-11-27-a` 已被删除并由 `-h` 取代（历史事实，如实记录）；
本轮据 `git merge-base --is-ancestor` 坐实 anc=0 在 HEAD 链上，补登仅为账本与 tag 历史对齐，不改动该 commit 本身。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-24-h | 78c5142387c55e2ccff522f6fe49ff9c6cfb6a87 | feat(auto-resume): early-done lane 增「悬空 narration」子类，无 plan 块也能续跑被打断的承诺 |

### 重建命令（如需精确恢复命名回滚点 h）

```bat
git tag -a v-baseline-2026-11-24-h 78c5142387c55e2ccff522f6fe49ff9c6cfb6a87 -m "baseline (real-date aligned): early-done narration sub-lane at 78c5142 (pushed to origin/main). Sole rollback anchor: SUPERSEDES and replaces the now-deleted v-baseline-2026-11-27-a (same anchor 78c5142). local only, not pushed, per repo convention."
```

## 2026-11-25 系列（前序）：补登命名回滚点 a（消除账本断层）

本轮补登此前已打但本账本当时未登记的命名回滚点 `v-baseline-2026-11-25-a`（其时账本停在 `-g`）。
`-a` 锚点 `fix(models)`：为选中本地模型 `qwen3.8-flash-next-iq3_s` 声明 context_window 131072（kind=local + 空 base_url
模型须在 config/models.json 声明 context_window，否则后端 ctx_window() 回退探测与前端分母不一致致低占用误判 overflow）。
本轮据 `git merge-base --is-ancestor` 坐实 anc=0 在 HEAD 链上；`-a` 已在 origin 远端。补登仅为账本与 tag 历史对齐。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-a | e73c3d5321e93d8cb9f59c2a7c04937e15a5f585 | fix(models): declare context_window 131072 for selected local model qwen3.8-flash-next-iq3_s（含 RULES 规则：local+空 base_url 模型必须声明 context_window） |

### 重建命令（如需精确恢复命名回滚点 a）

```bat
git tag -a v-baseline-2026-11-25-a e73c3d5321e93d8cb9f59c2a7c04937e15a5f585 -m "v-baseline 2026-11-25-a: fix(models) ctx_window 131072 for qwen3.8-flash-next-iq3_s"
```

## 2026-11-25 系列：当前回滚点（保留）

本轮为 `chore(config) models.json 运行态漂移落账` 的 HEAD `ab58007` 打新基线 `v-baseline-2026-11-25-b`，
作为**当前最新回滚点**保留（取代此前已打 tag 但本账本当时未登记的 `-h` / `-a`）。
本轮已实测：`git fsck --full` 对象库健康（仅 dangling，无 missing/broken/fatal）；E/F 双盘 bundle
`strata-bundle-20261125-002954` 共有 14 份逐名 MD5 全一致、无镜像分叉；`origin/main` 已快进同步至 `ab58007`
（`0 0`），`-b` 已单推 origin（`* [new tag]`，解引用 commit `ab58007`）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-b | ab580073b2a5fb2dfcf4f39697112fb4ab2f0153 | chore(config): models.json daemon 运行态漂移落账（模型列表重排 + 补全 ctx_in/context_window）；fsck 健康 + E/F bundle 字节一致 + origin/main 已同步 |

### 重建命令（如需精确恢复命名回滚点 b）

```bat
git tag -a v-baseline-2026-11-25-b ab580073b2a5fb2dfcf4f39697112fb4ab2f0153 -m "baseline 2026-11-25-b: chore(config) models.json drift landing at ab58007. Verified this round: git fsck --full clean (only dangling, no missing/broken/fatal); E/F bundle strata-bundle-20261125-002954 byte-identical both drives (14 common MD5 all OK); origin/main synced to ab58007 (0 0)."
```

## 2026-11-25 系列（继）：补登命名回滚点 c（账本登记 commit 本身作回滚点，对齐 a/b/c）

本轮补登命名回滚点 `v-baseline-2026-11-25-c`，指向上一登记 commit `ea2d93d` 本身，沿用 `-g`
「账本登记点本身命名作回滚点」惯例，让登记 commit 也成为命名回滚点。`ea2d93d` 为纯文档登记 commit
（仅本账本追加 `-b` 当前回滚点节），无代码改动。本轮补登使本「2026-11-25 系列」小节的 a/b/c 三 tag 完全对齐。
`-c` 为本地 tag（按仓库惯例未自动推 origin，远端同步留待主人另行拍板）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-c | ea2d93dbca09451fd6c41784198f01966cba47a3 | docs(ledger): register v-baseline-2026-11-25-b as current rollback point（账本登记 commit ea2d93d 本身命名作回滚点；doc-only；对齐 a/b/c 三 tag） |

### 重建命令（如需精确恢复命名回滚点 c）

```bat
git tag -a v-baseline-2026-11-25-c ea2d93dbca09451fd6c41784198f01966cba47a3 -m "baseline 2026-11-25-c: ledger-sync commit ea2d93d (register v-baseline-2026-11-25-b as current rollback point, models.json drift @ab58007). Doc-only; naming the ledger-registration commit itself as a rollback point, per the -g convention."
```
## 2026-11-25 系列（续）：当前回滚点 e（classifyTool 抽离 + realpage copy-list 锁，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-e`，指向 commit `c6568a9`（`refactor(web): extract classifyTool+TEST_RE+FILE_TOOL_BASE into app_utils.js`）：把工具结果分类主题组（classifyTool 及私有常量 TEST_RE / FILE_TOOL_BASE）从 app.js 整搬进 app_utils.js（连常量同搬、调用点 app.js 不变、靠 app_utils 先于 app.js 加载共享全局）。随抽离同步更新四个 harness（contract/jsdom 导出与实测、autoverify boot 拼接、realpage 复制清单补 app_utils.js）。本轮实测全套回归 ALL GREEN。

`-e` 为 annotated tag，按主人拍板 push origin main 后单独 `git push origin v-baseline-2026-11-25-e` 推到远端（已在远端）。后续 de4fe16（realpage copy-list 契约锁）已另 push 使 origin/main 前进，但 `-e` 仍锁 c6568a9 不变。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-e | c6568a9d72fb57a70dafdea85ca4a6608c97f820 | refactor(web): classifyTool+TEST_RE+FILE_TOOL_BASE extracted app.js→app_utils.js；连常量同搬、调用点不变；4 个 harness 同步；全套回归 ALL GREEN（已在远端） |

### 重建命令（如需精确恢复命名回滚点 e）

```bat
git tag -a v-baseline-2026-11-25-e c6568a9d72fb57a70dafdea85ca4a6608c97f820 -m "baseline: classifyTool+TEST_RE+FILE_TOOL_BASE extracted to app_utils.js; full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前回滚点 g（assembleStreamBubbles+computeWaterfall 抽离，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-g`，指向 commit `704c3d0b5`（`refactor(web): extract assembleStreamBubbles+computeWaterfall into app_utils.js`）：把「流式/会话记录纯变换」二件套（assembleStreamBubbles 按 session 分组折叠多块气泡；computeWaterfall 把 chunk_timeline 折叠成瀑布阶段段）从 app.js 整搬进 app_utils.js，连调用点不变、靠 app_utils 先于 app.js 加载共享全局；随抽离同步 contract 导出集 + test_session_stream / test_stream_debug 两 harness。chipForBackspace 经研判依赖真 DOM 未搬。本轮实测全套回归 ALL GREEN。

`-g` 为 annotated tag，按主人拍板 push origin main 后单独 `git push origin v-baseline-2026-11-25-g` 推到远端（已在远端）。并已 `git bundle --keep 14` 把含 -f/-g 的回滚点固化进 E/F 双盘（HEAD 704c3d0→82 tag 一致、clone 演练通过）。

| tag（保留） | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-e | c6568a9d72fb57a70dafdea85ca4a6608c97f820 | refactor(web): classifyTool 抽离 + realpage copy-list 锁 |
| v-baseline-2026-11-25-f | e458249170c1a382efde04d13ff393d9332be213 | refactor(web): think 流三件套 snapSent+toolSeq+noteStreamPhase 抽离 |
| v-baseline-2026-11-25-g | 704c3d0b5c8e506247c338860ea80e68cb621212 | refactor(web): 流式记录二件套 assembleStreamBubbles+computeWaterfall 抽离 |

续抽落账点 `df0bc32f5`（`refactor(web): extract nebTaskFromTool+inflightToolName into app_utils.js`）是 `-g` 的下一代 commit（工具/任务名纯解析二件套），暂未打 tag、未单独 bundle，已在 main+远端，留作下一个 baseline 候选。

### 重建命令（如需精确恢复命名回滚点 g）

```bat
git tag -a v-baseline-2026-11-25-g 704c3d0b5c8e506247c338860ea80e68cb621212 -m "baseline: stream-record duo extracted to app_utils.js; full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 k（后端模块化第一步：serve/tokenizer.py，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-k`，指向 commit `f4f7d4d75`（`refactor(serve): extract tokenizer
family out of server.py into serve/tokenizer.py`）：把 7,290 行单体 `serve/server.py` 里彼此零耦合的「增量解码
+ 停止串」一族（ByteTokenizer / Detokenizer / stop_strings + OPENAI_MAX_STOP / StopMatcher）整搬进新模块
`serve/tokenizer.py`，仅依赖 stdlib codecs、无 server 全局；调用点保持原名经 try/except import 兜回。随抽离
在 `test_pure_modules.py` 加第 12 个纯模块（3 个 load-bearing 测试）并在 CHANGELOG 补 Changed 条目（中英）。
本轮实测全套回归 ALL GREEN。这是抽离链自 app_utils（前端 app.js）转向**后端 server.py** 的第一个命名回滚点。
取代此前未及逐一登记的本日历史点（-h v0.1.0 角标、-i mdmedia+compact 链、-j spark 族）成为当前最新回滚点。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-k | `f4f7d4d753f6ba1be6aa9964c7fff5ca15b070eb` | refactor(serve): tokenizer 族抽离（后端模块化第一步；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-k，main 0 0 同步，
ls-remote 命中 tag -k；bundle `strata-bundle-20261125-135313` 已含 -k，E/F 双盘 clone 演练复现）。

### 重建命令（如需精确恢复命名回滚点 k）

```bat
git tag -a v-baseline-2026-11-25-k f4f7d4d753f6ba1be6aa9964c7fff5ca15b070eb -m "baseline: lock rollback point at f4f7d4d (first back-end extraction: serve/tokenizer.py family); full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 l（后端模块化第二步：serve/approval.py，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-l`，指向 commit `5f136f1a2`（`refactor(serve): extract approval
family out of server.py into serve/approval.py`）：把 serve/server.py 里彼此零耦合的「工具审批策略」一族
（_DESTRUCTIVE_SHELL / _DESTRUCTIVE_SYMBOLS / _APPROVAL_TOOLS / _needs_approval / _auto_deny / _approval_desc）
整搬进新模块 `serve/approval.py`，仅依赖 stdlib json + re、无 server 全局；`_PERM_TIERS` 留下，调用点保持原名
经 try/except import 兜回。随抽离把 tests/test_registry_server.py 的 approval.yaml↔frozenset 文本对账抓取源由
server.py 改到 approval.py（load-bearing），并在 test_pure_modules.py 加第 13 个纯模块（3 个 load-bearing 测试）。
本轮实测全套回归 ALL GREEN。这是抽离链后端 server.py 的第二个命名回滚点（继 -k tokenizer 之后）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-l | `5f136f1a2c24ea90725827726731ccb9e4115510` | refactor(serve): approval 族抽离（后端模块化第二步；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-l，main 0 0 同步，
ls-remote 命中 tag -l；bundle `strata-bundle-20261125-143554` 已含 -l，E/F 双盘 clone 演练复现）。

### 重建命令（如需精确恢复命名回滚点 l）

```bat
git tag -a v-baseline-2026-11-25-l 5f136f1a2c24ea90725827726731ccb9e4115510 -m "baseline: lock rollback point at 5f136f1 (second back-end extraction: serve/approval.py family); full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 m（后端模块化第三步：serve/conv_cache.py + bump 0.1.1-rc.1，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-m`，指向 commit `be31910`（`feat(serve): extract conv_cache family
into serve/conv_cache.py + bump 0.1.1-rc.1`）：把 serve/server.py 里彼此零耦合的「会话缓存日志读取」一族
（`ConvCacheLog` 引擎 stderr 日志读取器 + `conversation_cache_view` Monitor 卡片组装）整搬进新模块
`serve/conv_cache.py`，仅依赖 stdlib os/re/time、无 server 全局；调用点保持原名经 try/except import 兜回，
无文本正则抓取源牵连（引用仅 server.py 两处调用点）；test_pure_modules.py 加第 14 个纯模块（2 个
load-bearing 测试）。同轮把 [Unreleased] 已验证内容固化进 CHANGELOG 新段 [0.1.1-rc.1] - 2026-11-25，并同步
bump VERSION 0.1.0 -> 0.1.1-rc.1（后端 /api/version 单源读 VERSION）与 index.html 静态兜底角标。本轮实测
全套回归 ALL GREEN。这是抽离链后端 server.py 的第三个命名回滚点（继 -k tokenizer、-l approval 之后）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-m | `be319105105fb8ecdcdca802df8d41a9e16d5a76` | feat(serve): conv_cache 族抽离 + bump 0.1.1-rc.1（后端模块化第三步；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-m，main 0 0 同步，
ls-remote 命中 tag -m；bundle `strata-bundle-20261125-150412` 已含 -m，E/F 双盘 clone 演练复现）。

### 重建命令（如需精确恢复命名回滚点 m）

```bat
git tag -a v-baseline-2026-11-25-m be319105105fb8ecdcdca802df8d41a9e16d5a76 -m "baseline: lock rollback point at be31910 (3rd back-end extraction: serve/conv_cache.py; bump VERSION+CHANGELOG to 0.1.1-rc.1); full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 n（后端模块化第四步 serve/engine_diag.py + 模块化文档 + 固化正式发版 0.1.1，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-n`，指向 commit `29e1f10`（release 0.1.1）：本轮含两笔——
`23c1588` 把 serve/server.py 里彼此零耦合的「引擎退出状态/启动日志诊断」一族（`start_failure_hint` /
`engine_exit_words` / `engine_crashed` / `start_log_marks` 四纯函数 + `DRAFT_HEAD_FAIL` / `DRAFT_HEAD_HINT` /
`_WIN_CRASH` / `TRANSIENT_START_MARKS` 四常量连搬）整搬进新模块 `serve/engine_diag.py`（仅 stdlib os/signal，
无 server 全局；try/except import 兜回），test_pure_modules.py 加第 15 个纯模块，并新建中英对照文档
`docs/backend-modularization(.en).md` 登记抽离链全量进度；`29e1f10` 把经全套回归反复 ALL GREEN 验证稳定的
0.1.1-rc.1 去 -rc 后缀固化为正式发版 0.1.1（VERSION + index.html 角标 + CHANGELOG 段头三处同步）并打 v0.1.1
版本 tag 触发 build-release.yml CI。`cpu_isa_words` / `start_exit_note` / `START_RETRIES` / `transient_start_failure`
（启动重试与 CPU 指令集探测＝异质职责）留在 server.py。本轮实测全套回归 ALL GREEN。这是抽离链后端 server.py
的第四个命名回滚点（继 -k tokenizer、-l approval、-m conv_cache 之后），也是第一个正式发版点。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-n | `29e1f10b60d7ec9e44ca1d11d03eb5ef945a3882` | release 0.1.1（engine_diag 抽离 + 模块化文档 + 去 RC 固化正式发版；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v0.1.1 + push origin v-baseline-2026-11-25-n，
main 0 0 同步，ls-remote 命中 tag -n；bundle `strata-bundle-20261125-153044` 已含 -n，E/F 双盘 clone 演练复现）。

### 重建命令（如需精确恢复命名回滚点 n）

```bat
git tag -a v-baseline-2026-11-25-n 29e1f10b60d7ec9e44ca1d11d03eb5ef945a3882 -m "baseline: lock rollback point at 29e1f10 (4th back-end extraction serve/engine_diag.py + backend-modularization doc + cut release 0.1.1 de-RC from 0.1.1-rc.1); full regression ALL GREEN"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 o（后端模块化第五步 serve/exceptions.py 异常层级，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-o`，指向 commit `a6afc2a`（`feat(serve): extract exception hierarchy
into serve/exceptions.py`）：把 serve/server.py 里彼此零耦合的「引擎/会话异常层级」一族（`EngineDied` /
`EngineStarting` / `ClientGone` / `ModelBusy` / `EngineSilent`（继承 EngineDied）/ `EngineNonFinite` /
`SessionRefused`（带 kind→HTTP status 属性）/ `EngineStuck` / `GpuBusy`（带 retry_after）共 9 类）整搬进新模块
`serve/exceptions.py`。它们仅继承内置 RuntimeError/Exception/ValueError 或同族成员、零 import、零 server 全局；
9 类引用全在 server.py 内、无跨文件/无测试文本抓取源牵连，调用点经 try/except 双路径 import 兜回。AST out-deps=0
扫描坐实为当前最纯最内聚的零依赖族（真实差异 server.py 4 增/63 删）。test_pure_modules.py 加第 16 个纯模块
（一测试：fatal 继承链 + ValueError vs RuntimeError 三基类互不相同差分 + kind→status 映射 + retry_after 载荷），
docs/backend-modularization(.en).md 进度表加第 16 行，三处 16 模块对账一致。本轮实测全套回归 ALL GREEN。这是
抽离链后端 server.py 的第五个命名回滚点（继 -k/-l/-m/-n 之后）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-o | `a6afc2a6ee1e8ea07b5740d77814a4044d9411b6` | feat(serve): exceptions 异常层级抽离（后端模块化第五步；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-o，main 0 0 同步，
ls-remote 命中 tag -o；bundle `strata-bundle-20261125-160340` 已含 -o，E/F 双盘 clone 演练复现）。

### 重建命令（如需精确恢复命名回滚点 o）

```bat
git tag -a v-baseline-2026-11-25-o a6afc2a6ee1e8ea07b5740d77814a4044d9411b6 -m "baseline: lock rollback point at a6afc2a (5th back-end extraction: serve/exceptions.py engine/session exception hierarchy; full regression ALL GREEN)"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 p（前端续抽链新一轮 serve/web/app_utils.js splitPath + 后端收官文档，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-p`，指向 commit `58d0955`（`feat(web): extract splitPath into app_utils.js`）：
后端续抽链自然收尾后转前端 `app.js`（11,935 行单体）开新一轮，按同纪律扫出零依赖内聚纯叶子 `splitPath`（把绝对路径
拆成可点击面包屑段，Windows 风味 C:→C:\ 盘符根、前导 / → 根相对），与 app_utils.js 既有的 firstPath 同属「路径处理」
族，整搬进 `app_utils.js`。只引用参数 + String/Array/RegExp 内建、零 app.js 全局、零 DOM；全仓仅 app.js 两处引用、无
测试文本抓源，调用点保持原名。连带 test_app_utils_contract.mjs EXPORTS 加 splitPath、test_app_utils_jsdom.mjs 加行为门禁、
test_workspace_picker.mjs boot 链合并 app_utils.js+app.js 同作用域。同轮登记后端模块化收官小结（CHANGELOG）+ 账本顶栏
速览（o→p）。本轮实测全套回归 ALL GREEN。这是前端续抽链 spark 族停滞后新一轮的首个回滚点。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-p | `58d0955c379e8fc944b1b0372c91cb2294d21d09` | feat(web): splitPath 抽离进 app_utils.js（前端续抽链新一轮 + 后端收官文档；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-p，main 0 0 同步，
ls-remote 命中 tag -p；bundle `strata-bundle-20261125-164121` 已含 -p，E/F 双盘 clone 演练复现，keep-14 已裁剪）。

### 重建命令（如需精确恢复命名回滚点 p）

```bat
git tag -a v-baseline-2026-11-25-p 58d0955c379e8fc944b1b0372c91cb2294d21d09 -m "baseline: lock rollback point at 58d0955 (front-end chain new round: splitPath extracted into app_utils.js; back-end modularization wrap-up doc; full regression ALL GREEN)"
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 q（前端续抽链第二轮 serve/web/app_utils.js proposalMarkdown，全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-q`，指向 commit `5e5cb71`（`feat(web): extract proposalMarkdown into app_utils.js`）：
沿 splitPath 那轮，同纪律（零依赖 AST out-deps=0、零 app.js 全局、零 DOM、零 mutation）扫出零依赖内聚纯叶子 
`proposalMarkdown`（把建议决策卡对象序列化为人类可读 markdown：标题 + 验证状态 + 选项对照表 + 验证方式 + 下一步），与 
app_utils.js 既有的 mdKindOf/mdImageTag 同属「markdown 渲染」族，整搬进 `app_utils.js`。只引用参数字段 + Array/String/
模板内建；全仓仅 app.js 两处引用（saveProposalToFile 里 1 调用点 + 1 定义）、无测试正则抓源，调用点保持原名。连带 
test_app_utils_contract.mjs EXPORTS 加 proposalMarkdown、test_app_utils_jsdom.mjs 加 5 项行为门禁、test_proposal_card.mjs 
boot 清单 Object.assign 补 proposalMarkdown（outside-only 下 function 不跨 win.eval 作用域）。同轮 CHANGELOG 登记前端续抽
链第二轮条目 + 账本符号清单补 #35 proposalMarkdown（标题计数 34→35）+ 顶栏速览（p→q）。本轮实测全套回归 ALL GREEN。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-q | `5e5cb71fe9a73d95f38d9b9926063b9de3c78308` | feat(web): proposalMarkdown 抽离进 app_utils.js（前端续抽链第二轮 markdown 渲染族；全套回归 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-q，main 0 0 同步，
ls-remote 命中 tag -q；bundle `strata-bundle-20261125-171323` 已含 -q，E/F 双盘 clone 演练复现，keep-14 已裁剪）。

### 重建命令（如需精确恢复命名回滚点 q）

```bat
git tag -a v-baseline-2026-11-25-q 5e5cb71fe9a73d95f38d9b9926063b9de3c78308 -m "baseline: lock rollback point at 5e5cb71 (front-end chain round 2: proposalMarkdown extracted into app_utils.js markdown-render family; full regression ALL GREEN)"
```

### app_utils.js 抽离链全量符号清单（真相源 = tests/test_app_utils_contract.mjs 的 EXPORTS，共 42）

以下符号已由 app.js 整搬进 `serve/web/app_utils.js`，app.js 不再重复定义（contract 双向锁：app_utils 必定义 + app.js 必不重复定义）。
加载序铁律：index.html 必须先 `<script src="web/app_utils.js">` 再 `web/app.js`，靠 app_utils 先加载把下列符号暴露为全局供 app.js 调用点使用。

| # | 符号 | 主题组 |
|---|---|---|
| 1 | `timeStr` | misc 基础 |
| 2 | `fmtBytesSel` | misc 基础 |
| 3 | `parsePlanItems` | 计划/提案文本 |
| 4 | `extractNextSteps` | 计划/提案文本 |
| 5 | `extractProposalsFromText` | 计划/提案文本 |
| 6 | `detectLang` | misc 基础 |
| 7 | `firstPath` | 路径/作用域 |
| 8 | `nextScopeUp` | 路径/作用域 |
| 9 | `nextScopeDown` | 路径/作用域 |
| 10 | `clone` | misc 基础 |
| 11 | `classifyTool` | 工具结果分类 |
| 12 | `bugBoxSigKey` | bug-box 聚合 |
| 13 | `bugBoxStats` | bug-box 聚合 |
| 14 | `bugBoxGroups` | bug-box 聚合 |
| 15 | `thinkPeek` | think 文本纯变换 |
| 16 | `dedupeThink` | think 文本纯变换 |
| 17 | `configValue` | 无状态小工具 |
| 18 | `safeCut` | 无状态小工具 |
| 19 | `taskOrder` | 无状态小工具 |
| 20 | `pickSeed` | 无状态小工具 |
| 21 | `snapSent` | stream/think 路径 |
| 22 | `toolSeq` | stream/think 路径 |
| 23 | `noteStreamPhase` | stream/think 路径 |
| 24 | `assembleStreamBubbles` | 流式/会话记录 |
| 25 | `computeWaterfall` | 流式/会话记录 |
| 26 | `nebTaskFromTool` | 工具/任务名解析 |
| 27 | `inflightToolName` | 工具/任务名解析 |
| 28 | `mdKindOf` | markdown 渲染（按 url 判 kind） |
| 29 | `mdImageTag` | markdown 渲染（图片标签构造） |
| 30 | `buildCtxArr` | 上下文压缩（构造压缩输入数组） |
| 31 | `renderMsgForCompact` | 上下文压缩（逐消息渲染截断） |
| 32 | `sparkIsExecuted` | spark 执行判定（纯布尔） |
| 33 | `sparkTimeCompare` | spark 排序（纯比较器） |
| 34 | `splitPath` | 路径/作用域（本轮：app.js → app_utils.js） |
| 35 | `proposalMarkdown` | markdown 渲染（本轮：app.js → app_utils.js） |
| 36 | `designFileName` | 字符串/标识符规范化（本轮：app.js → app_utils.js） |
| 37 | `safeGroup` | 字符串/标识符规范化（本轮：app.js → app_utils.js） |
| 38 | `endpointKey` | 字符串/标识符规范化（本轮：app.js → app_utils.js） |
| 39 | `normalizeTags` | 字符串/标识符规范化（本轮：app.js → app_utils.js） |
| 40 | `toolResultText` | 字符串/标识符规范化（本轮：app.js → app_utils.js） |
| 41 | `_memEstTokens` | 记忆文本度量（本轮：app.js → app_utils.js） |
| 42 | `_memEntryCount` | 记忆文本度量（本轮：app.js → app_utils.js） |

## 2026-11-26 系列（续）：当前最新回滚点升级为 d（后端续抽链第 6 步 + flaky 修复 + app_utils 自述索引，全套绿）

主人拍板：push 本轮 1 个 commit 上 origin（behind=0 快进直推坐实 0 0），再给 HEAD 打命名回滚点 `-d`（annotated）。
`-d` 为 annotated tag，message 只写实跑验证过的事实（全套 --full ALL GREEN 含 post-green 钩子）。本轮 commit `505406e`：

| tag | commit | 内容 |
|---|---|---|
| v-baseline-2026-11-26-d | `505406e6741ce425202c43db7d32dcf4bbddac90` | refactor(serve): sampling 块抽入 req_args（byte-identical + 差分测试）+ 修 schedule-contract flaky + app_utils 自述索引（全套回归 ALL GREEN） |

**是否已在远端**：已在远端（本轮 push origin main 后单独 `git push origin v-baseline-2026-11-26-d` 推到远端，main 0 0 同步，ls-remote 命中 tag -d 解引用 == 505406e6741ce425202c43db7d32dcf4bbddac90）。

### 重建命令（如需精确恢复命名回滚点 d）

```bash
git tag -a v-baseline-2026-11-26-d 505406e6741ce425202c43db7d32dcf4bbddac90 -m "baseline: sampling block extracted to req_args (byte-identical, diff test), schedule-contract flaky fixed (bounded poll), app_utils 42-sym/14-family doc index. Full regression --full ALL GREEN (incl post-green hooks)."
```

## 2026-11-26 系列（续）：当前最新回滚点升级为 e（中英双账本对齐 + RULES 别线落账，纯文档）

主人拍板：push 本轮收尾 commit 上 origin（behind=0 快进直推坐实 0 0），再给最终 HEAD 打命名回滚点 `-e`（annotated）。因主人要求「en 账本与本轮收尾**一并**固化」，`-e` 打在项2+项3 完成后的最终 HEAD `b67480a6f693fd9781ea1117262ae4ffe743c358`（含双账本中英对齐 892619f + RULES 落账 b67480a），而非更早的 010a2ba。本轮两个独立 chore commit：

| tag | commit | 内容 |
|---|---|---|
| v-baseline-2026-11-26-e | `b67480a6f693fd9781ea1117262ae4ffe743c358` | docs(archive.en): en 账本补齐到 11-26 系列 + 补登 app_utils 42 符号清单节（中英完全对齐）+ chore(rules): 落账别线沉淀条目（纯文档，无代码改动） |

**是否已在远端**：已在远端（本轮 push origin main 后单独 `git push origin v-baseline-2026-11-26-e` 推到远端，main 0 0 同步，ls-remote 命中 tag -e 解引用 == b67480a6f693fd9781ea1117262ae4ffe743c358）。

### 重建命令（如需精确恢复命名回滚点 e）

```bash
git tag -a v-baseline-2026-11-26-e b67480a6f693fd9781ea1117262ae4ffe743c358 -m "baseline: en ledger fully aligned to zh (11-26 series backfill + app_utils 42-symbol inventory section) + RULES other-line drift landed. Doc-only; tag points at the double-ledger alignment + RULES landing commit b67480a."
```

## 2026-11-25 系列（续）：当前最新回滚点升级为 r（WorkBuddy 痕迹清理：137 测试锚点 + 展示文案 + 兜底路径，quick 全套绿）

本轮打命名回滚点 `v-baseline-2026-11-25-r`，指向 commit `835dad4`（`chore(workbuddy): purge stale WorkBuddy path traces from test harness + display + node fallback`）：清除项目迁移到 `E:\Nebula\NebulaBaize` 后残留的 WorkBuddy 时代路径。运行时早已干净（active mcp_servers.json 启动本地 .venv）；残留集中在测试网路径锚点与少量展示文案：

- **方案A**（load-bearing 测试锚点 + 展示文案）：137 个测试文件的 `createRequire("C:/Users/sk/.workbuddy/binaries/node/workspace/")` → `E:/Nebula/NebulaBaize/`（工作区根 node_modules 持真实 jsdom/playwright；旧 base 目录已不存在、原先仅靠 NODE_PATH 祖先回退命中）；i18n `mem.kb.path.ph` 占位符中英两处、`test_runtime_config_frontend.mjs` 桩路径、`setup.bat` 陈旧 python 候选行、`test_registry_server`/`test_skillhub` 文档示例 → 全部去 WorkBuddy。
- **方案B**（node/python 兜底 → 系统安装）：`run_tests.py`/`test_closeout_pixel.py` 的 node 兜底 → `E:\Program Files\nodejs\node.exe`；`browser_server._find_node()` 的 workbuddy node glob → `%ProgramFiles%\nodejs\*\node.exe`。
- **按改名铁律保留**：`audit.jsonl`/`logs`/`tool-log`/`config/.backups`/`*.bak-*`/「the old ROOT=E:\WorkBuddy bug」等历史叙事注释（「过去少量代码用 WorkBuddy」的真实化石，改动反而失真）。

本轮实测：`tools/run_tests.py --quick` 全套 **ALL GREEN**（含 i18n 1392 键×2 与全部 jsdom 网）；`--full` 仅 `test_shell_timeout`/`test_self_suicide_guard` 两 FAIL，二者均不引用改动锚点、单跑即 ALL GREEN（既有 flaky 经验坐实）。numstat==--ignore-cr-at-eol 零行尾污染；commit `835dad4` 已 push origin（fast-forward `b5dd74e..835dad4`，main 0 0 同步）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-r | `835dad49e1b1f52af17bb96cf8c840c32a4d948d` | chore(workbuddy): 清理 137 测试 createRequire 锚点 + 展示文案 + node/python 兜底（WorkBuddy 痕迹清理；quick 全套 ALL GREEN；已实测 ls-remote 在远端） |

**是否已在远端**：已在远端（本轮 push origin main + push origin v-baseline-2026-11-25-r，main 0 0 同步，ls-remote 命中 tag -r 解引用 commit `835dad4`）。

### 重建命令（如需精确恢复命名回滚点 r）

```bat
git tag -a v-baseline-2026-11-25-r 835dad49e1b1f52af17bb96cf8c840c32a4d948d -m "WorkBuddy trace purge: 137 test createRequire anchors + display strings + node fallback; quick regression ALL GREEN"
```

## 2026-11-26 超前标号清理（在 11-25 创建却标 11-26，与时间序不符 · 删除 5 个）

主人拍板删除 5 个超前标号 tag：它们实际创建于 **2026-11-25**（见 `git for-each-ref --sort=-creatordate`：-a 17:27 / -b 17:53 / -c 18:22 / -d 20:06 / -e 20:28，均在 11-25），却用了 11-26 标号，与本仓「tag 名按 git 真实日期」惯例不符、与时间序倒挂。判据：被删 5 个 tag 指向的 commit 全部是 HEAD（master）的祖先（逐 tag `git merge-base --is-ancestor` 坐实 anc=0），删 tag **不丢任何 commit**——master 链已含它们；tag 仅是命名指针，按下方命令即可重建。本地删 + `git push origin --delete` 删远端两步都做。

| 已删 tag | 指向 commit（40 位） | 原语义（账本既有登记摘要） |
|---|---|---|
| v-baseline-2026-11-26-a | `fcb8f9b6df5da01c0d18efc78f3068f441391748` | 11-26 系列早期基线点（超前标号，11-25 创建） |
| v-baseline-2026-11-26-b | `ca99cc274415a9bb7903acd20af8d203441df347` | 11-26 系列早期基线点（超前标号，11-25 创建） |
| v-baseline-2026-11-26-c | `9d4699eed6a4fac7ffc16a016e801e4af4b6146b` | 11-26 系列早期基线点（超前标号，11-25 创建） |
| v-baseline-2026-11-26-d | `505406e6741ce425202c43db7d32dcf4bbddac90` | 后端续抽链第 6 步 sampling 抽入 req_args + flaky 修复 + app_utils 自述索引（全套 --full 绿） |
| v-baseline-2026-11-26-e | `b67480a6f693fd9781ea1117262ae4ffe743c358` | 中英双账本对齐 + 补登 app_utils 42 符号清单 + RULES 别线落账（纯文档） |

### 重建命令（如需精确恢复某个被删的超前标号 tag）

```bat
git tag -a v-baseline-2026-11-26-a fcb8f9b6df5da01c0d18efc78f3068f441391748 -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-b ca99cc274415a9bb7903acd20af8d203441df347 -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-c 9d4699eed6a4fac7ffc16a016e801e4af4b6146b -m "superseded 11-26-series early baseline (created on 2026-11-25, date-order mismatch)"
git tag -a v-baseline-2026-11-26-d 505406e6741ce425202c43db7d32dcf4bbddac90 -m "baseline: sampling block extracted to req_args (byte-identical, diff test), schedule-contract flaky fixed, app_utils 42-sym/14-family doc index. Full regression --full ALL GREEN"
git tag -a v-baseline-2026-11-26-e b67480a6f693fd9781ea1117262ae4ffe743c358 -m "baseline: en ledger fully aligned to zh (11-26 series backfill + app_utils 42-symbol inventory section) + RULES other-line drift landed. Doc-only"
```

## 2026-11-25 系列（续）：当前最新回滚点升级到 s（账本补登 -r + 超前标号清理落账，纯文档）

本轮在 commit `b6a1777` 打命名回滚点 `v-baseline-2026-11-25-s`，锁定「中文账本补登 `-r` 当前回滚点节 + 登记 `2026-11-26` 超前标号清理」后的状态（纯文档：本账本补登 `-r` 速览升级与 11-26 清理节；无代码 / 回归范围变更）。quick 全套回归 ALL GREEN，commit `b6a1777` 已推 origin（main 0 0），ls-remote 坐实 `-s` deref == commit `b6a1777` 已在远端。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-s | `b6a177736e4c5cd510a4e6dec4df305eddce05da` | 账本补登 -r 当前回滚点节 + 登记 2026-11-26 超前标号清理（纯文档；quick 全套 ALL GREEN；ls-remote 坐实已在远端） |

**远端**：已在远端（本轮 push origin main + 单推 v-baseline-2026-11-25-s，main 0 0 同步，ls-remote 命中 tag -s deref == `b6a1777`）。

### 重建命令（如需恢复命名回滚点 s）

```bat
git tag -a v-baseline-2026-11-25-s b6a177736e4c5cd510a4e6dec4df305eddce05da -m "baseline: lock rollback point at b6a1777 (zh ledger backfill of -r + 2026-11-26 superseded-numbering cleanup; doc-only; quick regression ALL GREEN)"
```

## 2026-11-25 系列（续）：当前最新回滚点升级到 t（en 账本同步对齐中英，纯文档）

本轮在 commit `798a3d0` 打命名回滚点 `v-baseline-2026-11-25-t`，锁定「en 账本完全对齐中文」点：英文账本同步补登 `-r` 当前回滚点节（中英速览均升级→`-r`）+ `2026-11-26` 超前标号清理节，使中英账本完全对齐（纯文档；无代码 / 回归范围变更）。quick 全套回归 ALL GREEN，commit `798a3d0` 已推 origin（main 0 0），ls-remote 坐实 `-t` deref == commit `798a3d0` 已在远端。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-t | `798a3d0747b86e7fe23960c46f02fa8fe0bc2ae8` | en 账本同步补登 -r 节 + 2026-11-26 清理节使中英完全对齐（纯文档；quick 全套 ALL GREEN；ls-remote 坐实已在远端） |

**远端**：已在远端（本轮 push origin v-baseline-2026-11-25-t，ls-remote 命中 tag -t deref == `798a3d0`）。

### 重建命令（如需恢复命名回滚点 t）

```bat
git tag -a v-baseline-2026-11-25-t 798a3d0747b86e7fe23960c46f02fa8fe0bc2ae8 -m "baseline: lock rollback point at 798a3d0 (en ledger synced to zh: -r current-rollback-point + 2026-11-26 cleanup backfilled; doc-only; quick regression ALL GREEN)"
```
## 2026-11-25 系列（续）：当前最新回滚点升级到 u（README 门禁锚点列由 -g 整体推进到 -u，纯文档）

本轮在 commit `4c5ade2b98c3820d1c763680b5d27de908c7068d` 打命名回滚点 `v-baseline-2026-11-25-u`，锁定「README 门禁锚点列整体推进」点：把锚点表 13 行的「上次实跑绿（人工观测锚）」列由 `v-baseline-20261113-g`（2026-11-13，锚 d7ec6ef）统一推进到 `-u`（本点 4c5ade2），并将写死的 suites 数由过时的 172 修正为真实 292；旧 `-g` 系列语义注释（d7ec6ef / sparkMaxBars 差分锁）保留为 anchor-history，L323 历史流水登记正文按过去事实保留不改。纯文档；无代码 / 回归范围变更。

full 全套回归在 commit `4c5ade2`（即 `-u` deref）上实跑：292 套件中**仅** `tools/image_e2e_sentinel.py` 因 292 套件并发墙钟争用导致 fast-path 62.9s > 60s cap 而 flaky FAIL，单跑该套件 RC=0（FAST 12.1s、ratio 0.93x）坐实为高负载抖动而非本轮回归；其余 291 套件全绿。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-25-u | `4c5ade2b98c3820d1c763680b5d27de908c7068d` | README 门禁锚点列由 -g 整体推进到 -u + suites 数 172→292 修正（纯文档；full 全套 292 套件仅 image_e2e_sentinel 高负载 flaky·单跑 RC=0·其余全绿；ls-remote 坐实已在远端） |

**远端**：已在远端（ls-remote 命中 tag -u deref == `4c5ade2`；本轮单推 origin `-u` 应 up-to-date）。

### 重建命令（如需恢复命名回滚点 u）

```bat
git tag -a v-baseline-2026-11-25-u 4c5ade2b98c3820d1c763680b5d27de908c7068d -m "baseline: lock rollback point at 4c5ade2 (README gate-anchor column advanced -g to -u; suites 172 to 292; doc-only; full suite 292 green except image_e2e_sentinel high-load flaky single-run RC=0)"
```
## 2026-11-26 系列：当前最新回滚点升级到 a（文档推进回滚点 b673877，纯文档）

本轮在 commit `b673877e09ea7f846e658e45f4a8807ec51e700b` 打命名回滚点 `v-baseline-2026-11-26-a`，锁定「README 门禁锚点列 -g→-u 文档推进 + 中英账本 -u 节补登」的落地态（即上一轮 commit b673877 所固化的文档态）。
本轮 tag 在 2026-11-26 01:54 真实日期下创建，续位在先前已清理的 11-26 超前标号（旧 d/e）之后，是 11-26 系列现存第一个标号，无超前标号冲突。纯文档；无代码 / 回归范围变更；commit `b673877` 已推 origin（main 与 origin 0 0 同步）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-a | `b673877e09ea7f846e658e45f4a8807ec51e700b` | 文档推进回滚点：b673877（锚点列 -g→-u + 账本 -u 节补登已落地）；纯文档；ls-remote 单推本 tag 坐实已在远端 |

**远端**：本轮 push origin v-baseline-2026-11-26-a（new tag），ls-remote 命中 deref == `b673877`。

### 重建命令（如需恢复命名回滚点 a）

```bat
git tag -a v-baseline-2026-11-26-a b673877e09ea7f846e658e45f4a8807ec51e700b -m "baseline: lock doc-advance rollback point at b673877 (v-baseline-2026-11-25-u gate-anchor column -g to -u landed + ledger -u section backfilled; doc-only)"
```
## 2026-11-26 系列：当前最新回滚点升级到 b（CHANGELOG 文档提交 395b479，纯文档）

本轮在 commit `395b4798d0875851b9eb2e646ee0fdaf5d285416` 打命名回滚点 `v-baseline-2026-11-26-b`，锁定「CHANGELOG Unreleased 段补登 v-baseline-2026-11-26-a + image_e2e_sentinel cap 60s→75s 根治 flaky」这一文档态（即 commit 395b479 所固化）。
本轮 tag 在 2026-11-26 真实日期下创建，是 11-26 系列第 2 个现存标号（续 a 之后），无超前标号冲突；main 已 0 0 同步、单 push 本 tag。纯文档；无代码 / 回归范围变更。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-b | `395b4798d0875851b9eb2e646ee0fdaf5d285416` | CHANGELOG 文档提交回滚点：395b479（Unreleased 段补登 -a 里程碑 + sentinel cap 60→75s 落账）；纯文档；ls-remote 单推本 tag 坐实已在远端 |

**远端**：本轮 push origin v-baseline-2026-11-26-b（new tag），ls-remote 命中 deref == `395b479`。

### 重建命令（如需恢复命名回滚点 b）

```bat
git tag -a v-baseline-2026-11-26-b 395b4798d0875851b9eb2e646ee0fdaf5d285416 -m "baseline: lock CHANGELOG-doc commit 395b479 (changelog logs v-baseline-2026-11-26-a + image_e2e_sentinel cap 60s to 75s; doc-only)"
```
## 2026-11-26 系列：当前最新回滚点升级到 c（chore roots 重排落账 22c6ef4，全绿干净点）

本轮在 commit `22c6ef4e5c963de7af65af40465cbdedf5239ae0` 打命名回滚点 `v-baseline-2026-11-26-c`，锁定「账本补登 -b 文档提交（fb81124）+ 别线 fs_allowed_roots 白名单条目重排 chore 落账（22c6ef4）」这一全绿干净态（即 commit 22c6ef4 所固化）。
本轮 tag 在 2026-11-26 真实日期下创建，是 11-26 系列第 3 个现存标号（续 a/b 之后），无超前标号冲突；main 已 0 0 同步、本轮 push 单 tag。

**回归坐实**：tools/run_tests.py --full **268 套件 ALL GREEN**（含全部 live 套件）；post-green 回滚复验 checkout tag -b(395b479) 亦 ALL GREEN 后归位 main；工作区干净、main 已 0 0 同步。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-c | `22c6ef4e5c963de7af65af40465cbdedf5239ae0` | 全绿干净点：22c6ef4（账本补登 -b fb81124 + chore roots 白名单重排落账）；tools/run_tests.py --full 268 套件全绿（含 live）、post-green -b 复验绿；main 0 0；ls-remote 单推本 tag 坐实已在远端 |

**远端**：本轮 push origin v-baseline-2026-11-26-c（new tag），ls-remote peel == `22c6ef4`。

### 重建命令（如需恢复命名回滚点 c）

```bat
git tag -a v-baseline-2026-11-26-c 22c6ef4e5c963de7af65af40465cbdedf5239ae0 -m "baseline: lock clean all-green point at 22c6ef4 (chore roots reorder landed on top of fb81124 ledger backfill; tools/run_tests.py --full 268 suites ALL GREEN incl live; post-green -b rollback verify green; tree clean; main in 0 0 sync)"
```
## 2026-11-26 系列：当前最新回滚点升级到 d（账本补登 -c 文档提交 62db181，速览-c 一致点，纯文档）

本轮在 commit `62db181122091cc541a5f6e074187b1b0d54e517`（账本补登 -c 三要素一致的文档提交）打命名回滚点 `v-baseline-2026-11-26-d`，锁定「账本速览 header/body/list 三要素同步升级到 -c、各 -a/-b/-c 节表行 commit == git deref 真值」这一文档一致态（即 commit 62db181 所固化；纯文档）。
本轮 tag 在 2026-11-26 真实日期下创建，是 11-26 系列第 4 个现存标号（续 a/b/c 之后；此前被清理的旧 d/e 超前标号与本 tag 不同 commit，已不存在）；main 当时 0 0 同步、本轮 push 单 tag。

**说明**：`-d` 锚的是账本补登文档提交 62db181（非 HEAD、非全绿回归点 22c6ef4）；体现「账本每升一速览常配套打 tag 锚定一致点」的惯例。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-d | `62db181122091cc541a5f6e074187b1b0d54e517` | 账本速览-c 一致点：62db181（账本补登 -c 三要素同步、各节表行==deref 真值的文档提交）；纯文档；main 当时 0 0；ls-remote 单推本 tag peel==`62db181` 坐实已在远端 |

**远端**：本轮 push origin v-baseline-2026-11-26-d（new tag），ls-remote peel == `62db181`。

### 重建命令（如需恢复命名回滚点 d）

```bat
git tag -a v-baseline-2026-11-26-d 62db181122091cc541a5f6e074187b1b0d54e517 -m "baseline: lock ledger-speed-view -c parity at 62db181 (archive zh+en speed-view header/body/list all upgraded to -c; each -a/-b/-c section table-row commit == git deref truth; data-driven parity recheck PARITY OK; doc-only)"
```

## 2026-11-26 系列：补登命名回滚点 e（别线已打的 e4ae655：8080 /web/ 分支补 cache validators，全绿）

本轮据实补登账本缺失的 `v-baseline-2026-11-26-e` 节以消除速览 a→f 间 e 缺失的歧义。现存 tag `v-baseline-2026-11-26-e` 实际解引用到 `e4ae6551dc42f117ea922c763716c99b4d5a749d`（别线 commit：feat(engine) 给 8080 /web/ 分支补上与 8099 网关同款 cache validators ETag + Last-Modified + 304 revalidation，gate test_web_branch_cache.py 登记进 run_tests，全套回归绿，已 push origin/main），非速览此前误列的旧 e（超前标号清理删掉的 b67480a）。本 -e 节据实登记该现存 tag，恢复速览 a→f 链的时间序叙事一致。
说明：本 -e tag 为别线已打、非本轮产物；本轮仅在账本据实补登，不改 tag、不改代码。旧超前标号清理节里登记的 e=b67480a 是被删的历史快照，与现存 -e=e4ae655 不同 commit，各自如实保留。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-e | `e4ae6551dc42f117ea922c763716c99b4d5a749d` | 别线已打：feat(engine) 8080 /web/ 分支补 cache validators(ETag+Last-Modified+304) + test_web_branch_cache 登记 run_tests；--full 绿、已在远端 |

**是否已在远端**：已在远端（别线本轮 push origin main 后单独 push 本 tag；ls-remote 命中 tag object 97a491283347ebb3e428c6e0719d997ab70b50de，peel == `e4ae655`）。

### 重建命令（如需恢复命名回滚点 e）

```bat
git tag -a v-baseline-2026-11-26-e e4ae6551dc42f117ea922c763716c99b4d5a749d -m "baseline 2026-11-26-e: workspace engine /web/ branch cache validators (ETag + Last-Modified + 304 revalidation)"
```


## 2026-11-26 系列：当前最新回滚点升级到 f（焦点陷阱 + B5 无障碍门禁原子回滚点 c1680a0，全套绿）

本轮在 commit `c1680a0271c5ba8fe1a97c5d807d8185a0baa24f` 打命名回滚点 `v-baseline-2026-11-26-f`，锁定「原生 confirm 全量迁入 askConfirm + 焦点陷阱（记住 opener / Tab·Shift+Tab 锁框内 / 关闭还原焦点）+ B5 jsdom 无障碍门禁」的功能原子点；全套 --full 回归 ALL GREEN（RC=0 无 flaky）。功能代码与其回归测试 amend 在同一 commit，回滚点原子。
本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d 之后（账本现存登记最新到 d；本轮据实只补 -f 节，-e 的登记属别线未补范围）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-f | `c1680a0271c5ba8fe1a97c5d807d8185a0baa24f` | 焦点陷阱 + B5 无障碍门禁原子点：c1680a0（askConfirm 焦点陷阱 + test_ask_confirm_jsdom.mjs B5 Tab 锁框内/关闭还原 opener）；--full ALL GREEN |

**是否已在远端**：已在远端（本轮 push origin main 后单独 `git push origin v-baseline-2026-11-26-f` 推到远端，main 0 0 同步，ls-remote peel == `c1680a0`）。

### 重建命令（如需恢复命名回滚点 f）

```bat
git tag -a v-baseline-2026-11-26-f c1680a0271c5ba8fe1a97c5d807d8185a0baa24f -m "baseline: askConfirm focus-trap + B5 a11y gate (atomic, all-green)"
```
## 2026-11-26 系列：当前最新回滚点升级到 g（账本补登 -e 节的纯文档 chore 82f52e5，全套绿）

本轮在 commit `82f52e54084f4ddc8826c5f48212d12ab923d479` 打命名回滚点 `v-baseline-2026-11-26-g`，锁定「向中英双账本补登现存 tag `v-baseline-2026-11-26-e`(e4ae655) 节、恢复速览 a→f 时间序、消除 e 缺失歧义」这一账本-代码文档同步点；该 HEAD 的 --full 全套回归为 ALL GREEN（RC=0 无 flaky）。纯文档 chore，无代码 / 回归范围变更。
本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d/e/f 之后。本轮已 push origin main（账本已上 GitHub，main 0 0）后单独 push 本 tag（ls-remote peel == `82f52e5`），并用 backup-bundle 把含 -g 的 HEAD 固化进 E/F 双盘。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-g | `82f52e54084f4ddc8826c5f48212d12ab923d479` | 账本-代码文档同步点：82f52e5（中英账本补登 -e=e4ae655 节 + 速览升 -g）；--full ALL GREEN；已在远端 |

**是否已在远端**：已在远端（本轮 push origin main 后单独 `git push origin v-baseline-2026-11-26-g`；main 0 0 同步，ls-remote peel == `82f52e5`，tag object 7a4bfb72）。

### 重建命令（如需恢复命名回滚点 g）

```bat
git tag -a v-baseline-2026-11-26-g 82f52e54084f4ddc8826c5f48212d12ab923d479 -m "baseline 2026-11-26-g: ledger/code sync point 82f52e5 (pure-doc, full regression green)"
```

## 2026-11-25 系列（前序补登 a-j）：补齐早期已打但账本未登记的命名回滚点（消除账本内 a-j 断层）

本节一次性补登 2026-11-25 早期已打 tag 但账本（中英）当时未登记的命名回滚点 a/b/c/d/e/f/g/h/i/j，让中英账本的 11-25 登记字母从 k-u 连续扩展到 a-u。每条 sha 均为 `git rev-parse <tag>^{}` 实测解引用所得、且 `git merge-base --is-ancestor <commit> HEAD` 全部 anc=0（在 HEAD 链上、可审计）。本账本早期各节的 a/b/c/e/f/g 行 sha 未用反引号包裹（不被门禁 ROW_RE 收录），本节用规范带反引号格式重登，二者解引用 commit 一致。

| tag | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-25-a | `e73c3d5321e93d8cb9f59c2a7c04937e15a5f585` | fix(models): 为选中本地模型 qwen3.8-flash-next-iq3_s 声明 context_window 131072（kind=local base_url 空必声明 ctx_window，防低占用误判 overflow） |
| v-baseline-2026-11-25-b | `ab580073b2a5fb2dfcf4f39697112fb4ab2f0153` | chore(config): models.json daemon 运行态漂移落账（模型列表重排 + 补全 ctx_in/context_window） |
| v-baseline-2026-11-25-c | `ea2d93dbca09451fd6c41784198f01966cba47a3` | docs(ledger): 登记 v-baseline-2026-11-25-b（models.json drift @ab58007）账本登记 commit 本身作回滚点 |
| v-baseline-2026-11-25-d | `51182e9a6c11acd9fcbfb943e74a08d2410f2edf` | refactor(web): app_utils.js 续抽第三块纯叶子 firstPath/nextScope/clone + 补加载序契约测试 |
| v-baseline-2026-11-25-e | `c6568a9d72fb57a70dafdea85ca4a6608c97f820` | refactor(web): 抽离 classifyTool + TEST_RE + FILE_TOOL_BASE 进 app_utils.js |
| v-baseline-2026-11-25-f | `e458249170c1a382efde04d13ff393d9332be213` | refactor(web): 抽离 snapSent + toolSeq + noteStreamPhase 进 app_utils.js |
| v-baseline-2026-11-25-g | `704c3d0b5c8e506247c338860ea80e68cb621212` | refactor(web): 抽离 assembleStreamBubbles + computeWaterfall 进 app_utils.js |
| v-baseline-2026-11-25-h | `3827058eb209094a1d37f9f0af43798fb774a91e` | refactor(web): 抽离 mdKindOf + mdImageTag + MD_EXT_* 进 app_utils.js |
| v-baseline-2026-11-25-i | `416943d2a8970c73af9aa7c947b5f3f5427a309b` | refactor(web): 抽离 buildCtxArr + renderMsgForCompact 进 app_utils.js |
| v-baseline-2026-11-25-j | `8d8a27dd3852f053e810f710defa5ea34de185fe` | refactor(web): 抽离 sparkIsExecuted + sparkTimeCompare 进 app_utils.js |

### 重建命令（按需恢复 11-25 早期命名回滚点）

```bat
git tag -a v-baseline-2026-11-25-a e73c3d5321e93d8cb9f59c2a7c04937e15a5f585 "v-baseline-2026-11-25-a backfill"
git tag -a v-baseline-2026-11-25-b ab580073b2a5fb2dfcf4f39697112fb4ab2f0153 "v-baseline-2026-11-25-b backfill"
git tag -a v-baseline-2026-11-25-c ea2d93dbca09451fd6c41784198f01966cba47a3 "v-baseline-2026-11-25-c backfill"
git tag -a v-baseline-2026-11-25-d 51182e9a6c11acd9fcbfb943e74a08d2410f2edf "v-baseline-2026-11-25-d backfill"
git tag -a v-baseline-2026-11-25-e c6568a9d72fb57a70dafdea85ca4a6608c97f820 "v-baseline-2026-11-25-e backfill"
git tag -a v-baseline-2026-11-25-f e458249170c1a382efde04d13ff393d9332be213 "v-baseline-2026-11-25-f backfill"
git tag -a v-baseline-2026-11-25-g 704c3d0b5c8e506247c338860ea80e68cb621212 "v-baseline-2026-11-25-g backfill"
git tag -a v-baseline-2026-11-25-h 3827058eb209094a1d37f9f0af43798fb774a91e "v-baseline-2026-11-25-h backfill"
git tag -a v-baseline-2026-11-25-i 416943d2a8970c73af9aa7c947b5f3f5427a309b "v-baseline-2026-11-25-i backfill"
git tag -a v-baseline-2026-11-25-j 8d8a27dd3852f053e810f710defa5ea34de185fe "v-baseline-2026-11-25-j backfill"
```
## 2026-11-22 / 23 / 24 系列（前序补登 a-h / a-c / a-h）：补齐早期已打但账本未登记的命名回滚点（扩宽门禁连续性窗）

本节一次性补登 2026-11-22 / 23 / 24 早期已打 tag 但账本（中英）当时未用门禁可解析格式（带反引号表格行）登记的命名回滚点：11-22 系列 a/b/c/d/e/f/g/h、11-23 系列 a/b/c、11-24 系列 a/b/c/d/e/f/g/h。早期各节里出现的行 sha 未用反引号包裹（不被门禁 ROW_RE 收录），故这三个日期在门禁里登记字母为空、连续性窗 OFF（整日跳过、不误报）。本节以规范带反引号格式重登，让门禁把这三日的登记字母补齐为 a-h / a-c / a-h——三日的 git 真实 tag 恰好完整覆盖此区间（窗内无缺），补登后窗 [min..max] 内无缺口、转绿，扩宽了自动断层检测的时间覆盖。每条 sha 均为 `git rev-parse <tag>^{}` 实测解引用所得，且 `git merge-base --is-ancestor <commit> HEAD` 全部 anc=0（在 HEAD 链上、可审计、可重建）。

| tag | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-22-a | `bc9bc5357544811a3dad3e02b4e79deffd752108` | chore(master): 落账 license 工作线 stash（CONTRIBUTING 邮箱/画廊清理/RULES） |
| v-baseline-2026-11-22-b | `9041d3228088845b1763a227c3c226b88a598b62` | merge: license 线（master 717 commits）并入公开 main |
| v-baseline-2026-11-22-c | `1959dbc3a105cd24f18b743218daf59b35be9013` | fix(backup-bundle): 回滚演练改为动态解析当前分支，修 master 硬编码致 main 仓 RED |
| v-baseline-2026-11-22-d | `1621c6e673622d54cfefb66b419942d55ed22aed` | fix(backup-bundle): rehearse 的 branch 改 keyword-only，修回归打破 _mirror_rehearse_gate |
| v-baseline-2026-11-22-e | `d9d6b1d1f51a8050d311738fe6f8fe2529d63d44` | docs(readme): 顶栏补语言切换规范提示（全套文档中文默认化定稿点） |
| v-baseline-2026-11-22-f | `c5aa6e1c3395fecf9be9eb96d0dca6e64a89e7a4` | feat(web): 模型表单点卡片外不再静默丢弃，补"未保存"轻提示（不关闭） |
| v-baseline-2026-11-22-g | `a865bccfbcedf9d5fa01cbb32cfc2d7909d4cf35` | fix(web): ws-modal + bugbox-addmodal 去掉遮罩即关（会丢表单），补 Esc 与契约 |
| v-baseline-2026-11-22-h | `aebb281cea0f2fbcffefd3b536cda6696a351738` | fix(css): 竖向滚动容器统一钉死横向轴，杜绝 composer 上方冒出的多余横滚条 |
| v-baseline-2026-11-23-a | `48a0358e6f3ae6184b90511045795f16da2619e6` | fix(compact): 工具结果非字符串不再当 content 发给上游，修复分段压缩失败/丢上下文 |
| v-baseline-2026-11-23-b | `34cec8d9fd13eea072b9ac79c4a0ca7a54f1e402` | fix(web): 外部 sprite.svg 图标改为内联进 index.html，杜绝回答起始的图标闪烁 |
| v-baseline-2026-11-23-c | `c64de97067f543e7ff6698090eb80727e99121de` | setup: fs 白名单自动重置 + 一次性 backup_once（reset_fs_allowed_roots / --keep-roots） |
| v-baseline-2026-11-24-a | `195cd758d3afb48cedb5e5d96a719707dc800fae` | chore(rules): land the 10 pending cross-line memory entries |
| v-baseline-2026-11-24-b | `91719a511311e7716c0cb5c0f526f6ded9961914` | fix(web): 修复便签列表卡片正文误渲染注释文字 + 切换器键盘可达 + 时间模式可折叠分组 |
| v-baseline-2026-11-24-c | `ea118ad401978df68311ef915e0bebe59f167725` | chore(gallery): image_gallery.json 运行期数据刷新（导入条目 category 等） |
| v-baseline-2026-11-24-d | `54cea5da0344501d025bc6517956130c7b3506ea` | fix(regression): post-green 回滚校验恢复目标改为记录的真实分支，根除游离 HEAD |
| v-baseline-2026-11-24-e | `0dd37be4085fe4fb4d0de48dc99dd88460867f4d` | chore(rules): land 2 pending memory rules from prior line（harness CRLF in-place / SUITES timing gate） |
| v-baseline-2026-11-24-f | `df7b012448792ef6debee1d1f562c69b8fdf25b1` | feat(sampling): 采样抽屉快照上报接线 + 后端 /api/sampling-snapshot 落盘点（全绿锚点） |
| v-baseline-2026-11-24-g | `de62e1eeaaa322c05381c6da396fe9dd0c4bead3` | docs(ledger): register v-baseline-2026-11-24-f as current rollback point（账本登记点本身） |
| v-baseline-2026-11-24-h | `78c5142387c55e2ccff522f6fe49ff9c6cfb6a87` | feat(auto-resume): early-done lane 增"悬空 narration"子类，无 plan 块也能续跑被打断的承诺 |

### 重建命令（按需恢复 11-22/23/24 早期命名回滚点）

```bat
git tag -a v-baseline-2026-11-22-a bc9bc5357544811a3dad3e02b4e79deffd752108 -m "v-baseline-2026-11-22-a backfill"
git tag -a v-baseline-2026-11-22-b 9041d3228088845b1763a227c3c226b88a598b62 -m "v-baseline-2026-11-22-b backfill"
git tag -a v-baseline-2026-11-22-c 1959dbc3a105cd24f18b743218daf59b35be9013 -m "v-baseline-2026-11-22-c backfill"
git tag -a v-baseline-2026-11-22-d 1621c6e673622d54cfefb66b419942d55ed22aed -m "v-baseline-2026-11-22-d backfill"
git tag -a v-baseline-2026-11-22-e d9d6b1d1f51a8050d311738fe6f8fe2529d63d44 -m "v-baseline-2026-11-22-e backfill"
git tag -a v-baseline-2026-11-22-f c5aa6e1c3395fecf9be9eb96d0dca6e64a89e7a4 -m "v-baseline-2026-11-22-f backfill"
git tag -a v-baseline-2026-11-22-g a865bccfbcedf9d5fa01cbb32cfc2d7909d4cf35 -m "v-baseline-2026-11-22-g backfill"
git tag -a v-baseline-2026-11-22-h aebb281cea0f2fbcffefd3b536cda6696a351738 -m "v-baseline-2026-11-22-h backfill"
git tag -a v-baseline-2026-11-23-a 48a0358e6f3ae6184b90511045795f16da2619e6 -m "v-baseline-2026-11-23-a backfill"
git tag -a v-baseline-2026-11-23-b 34cec8d9fd13eea072b9ac79c4a0ca7a54f1e402 -m "v-baseline-2026-11-23-b backfill"
git tag -a v-baseline-2026-11-23-c c64de97067f543e7ff6698090eb80727e99121de -m "v-baseline-2026-11-23-c backfill"
git tag -a v-baseline-2026-11-24-a 195cd758d3afb48cedb5e5d96a719707dc800fae -m "v-baseline-2026-11-24-a backfill"
git tag -a v-baseline-2026-11-24-b 91719a511311e7716c0cb5c0f526f6ded9961914 -m "v-baseline-2026-11-24-b backfill"
git tag -a v-baseline-2026-11-24-c ea118ad401978df68311ef915e0bebe59f167725 -m "v-baseline-2026-11-24-c backfill"
git tag -a v-baseline-2026-11-24-d 54cea5da0344501d025bc6517956130c7b3506ea -m "v-baseline-2026-11-24-d backfill"
git tag -a v-baseline-2026-11-24-e 0dd37be4085fe4fb4d0de48dc99dd88460867f4d -m "v-baseline-2026-11-24-e backfill"
git tag -a v-baseline-2026-11-24-f df7b012448792ef6debee1d1f562c69b8fdf25b1 -m "v-baseline-2026-11-24-f backfill"
git tag -a v-baseline-2026-11-24-g de62e1eeaaa322c05381c6da396fe9dd0c4bead3 -m "v-baseline-2026-11-24-g backfill"
git tag -a v-baseline-2026-11-24-h 78c5142387c55e2ccff522f6fe49ff9c6cfb6a87 -m "v-baseline-2026-11-24-h backfill"
```

## 2026-11-26 系列：当前最新回滚点升级到 h（账本↔tag deref 一致性门禁三件套落地点 d170ed1，全套绿）

本轮在 commit `d170ed16cdbfea8965c20944d03ccfb637c7bff1` 打命名回滚点 `v-baseline-2026-11-26-h`，锁定「账本↔tag deref 一致性门禁三件套」落地这一回滚点：新增 `tools/ledger_tag_parity.py`（把「git 已有某 baseline tag 但中英账本未登记该 tag 行」这类 -e 类滞后断层从人工核对固化为自动门禁，三道判据=deref 一致 / 中英集合一致 / 已登记日内字母连续）+ 8 用例差分锁 `tests/test_ledger_tag_parity.py`（登记进 run_tests SUITES·QUICK）+ `.github/workflows/ledger-tag.yml`（push main / PR / 手动三触发，与本地共用同一真相源）。本轮含向中英双账本补登 11-22(a-h)/11-23(a-c)/11-24(a-h) 早期 tag 以扩宽连续性窗（每条 sha 均 rev-parse ^{} 实测、anc=0）。`v-baseline-2026-11-26-h` 续 a/b/c/d/e/f/g 之后，tag 在 2026-11-26 真实日期下打。
已实测：`ledger_tag_parity` 门禁 ALL GREEN；差分锁 8 用例全绿（含 S8 真仓自举）；`run_tests --quick` 250 suites ALL GREEN；本 tag 的 push 触发 ledger-tag.yml 对 headSha `d170ed1` 自动跑 completed/success（CI 绿）；账本与速览、tag 历史三者账实一致。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-h | `d170ed16cdbfea8965c20944d03ccfb637c7bff1` | 账本↔tag deref 一致性门禁三件套落地点：ledger_tag_parity.py + tests/test_ledger_tag_parity.py(8 用例差分·登记 SUITES) + .github/workflows/ledger-tag.yml；附 11-22/23/24 早期 tag 补登扩宽连续性窗；quick 全套 250 ALL GREEN；CI 已实跑 success |

**是否已在远端**：已在远端（本轮先 push origin main 使 HEAD 前进到账本补登 commit 坐实 0 0，再单独 `git push origin v-baseline-2026-11-26-h`；远端 tag object `cc582616`、peel == `d170ed16cdbfea8965c20944d03ccfb637c7bff1`，与账本声明一致）。

### 重建命令（如需恢复命名回滚点 h）

```bat
git tag -a v-baseline-2026-11-26-h d170ed16cdbfea8965c20944d03ccfb637c7bff1 -m "baseline 2026-11-26-h: ledger<->tag deref parity gate landing point d170ed1"
```

## 2026-11-21 系列（分段登记 POC：j-k）：仅登记现存真实连续段，验证门禁窗只锁该子区间不造假缺

本节点名做「分段登记」POC：11-21 早期的 a-i 已在 11-21 批量清理节删除（git 不存在），现存真实 tag 仅连续的 j/k 两个。本节只把现存真实连续段 j-k 用规范带反引号格式登记，使门禁该日登记字母从空（窗 OFF）变为 {j,k}（窗 [j..k]）。窗只锁 j..k 这段真实连续区间，被删的 a-i 不在 git 故不参与 deref/连续性、不会误报；登记段也不含任何 git 不存在的字母，故窗内无假缺。每条 sha 均为 `git rev-parse <tag>^{}` 实测解引用、`git merge-base --is-ancestor` anc=0。此节是低风险 POC 示范，证明「分段登记」可安全扩窗而无需补齐全部历史字母。

| tag | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-11-21-j | `48c7338935399a3bd4d7eef13a2524706d45802b` | docs(archive): 批量归档清理 10-22~11-20 早期 baseline tag（现存连续段 j 起点） |
| v-baseline-2026-11-21-k | `10f05b731470ca9ad3777f79d25594008bff5e98` | docs(rules): 沉淀「删 tag 持久化须本地删+push删远端两步」判据 |

### 重建命令（如需恢复 11-21 现存连续段 j-k）

```bat
git tag -a v-baseline-2026-11-21-j 48c7338935399a3bd4d7eef13a2524706d45802b -m "v-baseline-2026-11-21-j segmented-POC"
git tag -a v-baseline-2026-11-21-k 10f05b731470ca9ad3777f79d25594008bff5e98 -m "v-baseline-2026-11-21-k segmented-POC"
```

## 2026-11-26 系列：当前最新回滚点升级到 i（11-21 分段登记 POC 落地点 de5b1ac，全套绿）

本轮在 commit `de5b1ac876441b764a44fbc34f5edfa4218a153a` 打命名回滚点 `v-baseline-2026-11-26-i`，锁定「11-21 现存真实连续段 j-k 分段登记 POC」这一账本落地回滚点：向中英双账本各 append「2026-11-21 系列（分段登记 POC：j-k）」节，仅登记现存真实连续段 j/k（a-i 已在 11-21 清理节删除、git 不存在），门禁该日登记字母从空（窗 OFF）变为 {j,k}（窗 [j..k]）。用门禁自身 run_checks 纯函数离线跑四差分 POC 坐实「分段登记只锁真实子区间、不造假缺，且比全窗更安全」（POC-A 登记段 0 缺 / POC-B 窗外字母不入判缺 / POC-C 全窗漏现存字母必红 / POC-D 单字母窗更窄）。纯文档；该 HEAD 的 --quick 全套回归 ALL GREEN（250 suites，含差分 S8 真仓自举）。本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d/e/f/g/h 之后。
已实测：`ledger_tag_parity` 门禁 ALL GREEN（11-21 窗由 OFF 转 [j..k] 无假缺）；quick 全套 250 ALL GREEN；账本逐 tag 登记史与速览、tag 历史三者账实一致。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-i | `de5b1ac876441b764a44fbc34f5edfa4218a153a` | 11-21 分段登记 POC 落地点：中英账本 append「11-21（分段登记 POC：j-k）」节，仅登记现存连续段 j-k，门禁该日窗 OFF -> [j..k] 无假缺；离线差分 POC 证分段登记安全且优于全窗；quick 全套 250 ALL GREEN；本地 tag、按惯例待推 |

**是否已在远端**：本轮先 push origin main 使 HEAD 前进到本 POC 落地 commit 坐实 0 0，再单独 `git push origin v-baseline-2026-11-26-i`（见下）；远端 peel == `de5b1ac876441b764a44fbc34f5edfa4218a153a` 与账本声明一致。

### 重建命令（如需恢复命名回滚点 i）

```bat
git tag -a v-baseline-2026-11-26-i de5b1ac876441b764a44fbc34f5edfa4218a153a -m "baseline 2026-11-26-i: 11-21 segmented-registration POC landing point de5b1ac"
```

## 2026-10-30 系列（分段登记 POC：a-q）：登记现存真实连续段 a-q，10-30 是三老日期里唯一结构适用日

本节点名做「分段登记」POC 的第二个样本（承 11-21 j-k）。三老日期画像实测：10-30 在 git 里真实存在单字母 tag a-q（连续完整、无多字母后缀、无乱序），是三老日期（10-30/10-31/11-02）里唯一结构适用连续性窗的日期——10-31 含多字母 ctx 且乱序（窗不适用）、11-02 仅单字母 f（窗退化一点）。故本轮只把 10-30 的现存真实连续段 a-q 用规范带反引号格式登记，使门禁该日登记字母从空（窗 OFF）变为 {a..q}（窗 [a..q]）。窗只锁 a..q 这段真实连续区间；a-q 全部在 git 真实存在（逐条 `git rev-list -n1` 实测、`git merge-base --is-ancestor` anc=0），exist 全覆盖窗内，故窗内无假缺。此节证明「分段登记」可对结构适用的老日期安全扩窗。

| tag | 指向 commit（40 位） | 当日语义 |
|---|---|---|
| v-baseline-2026-10-30-a | `216d745505a9e3e3897ddb87fa0172e07abc91ef` | fix(chip): paste chip carries contenteditable=false (atomic-attribute fix) |
| v-baseline-2026-10-30-b | `c403c68b370728597cf5821c2e96a6151b7b06b6` | fix(css): .ce-input border repointed to real token --st-line |
| v-baseline-2026-10-30-c | `cc5571ece2ce0fe3a49fd7162fad739714db5814` | fix(modal+css): edit-modal autosize runs after un-hide; drop focus green-border |
| v-baseline-2026-10-30-d | `de4f5217ad5010f1844cd95ad4da62f02807653c` | revert(css): restore shared .ce-input focus green-border (covers composer + edit-area) |
| v-baseline-2026-10-30-e | `406abfb56871843bf29ebc54666135c9d7d00832` | feat(modal): edit-modal no mask-close + draggable title-bar handle + viewer z-index 80 |
| v-baseline-2026-10-30-f | `bb7ffb8dd159996a28d9a62430d0956d9f35bf32` | docs(readme): advance gate anchor -d to -e (pins real-green commit 406abfb) |
| v-baseline-2026-10-30-g | `836e59b80740831d06cb025741c85a9eebf92681` | polish(modal): edit-modal drag bar tuned (head bar 16px / min-height 28px) |
| v-baseline-2026-10-30-h | `51fa971961635e769551e768939553eae75fbc73` | chore(gitignore): ignore recycle one-shot tools + .strata-recycle runtime dir |
| v-baseline-2026-10-30-i | `e3ac0cfe6242fcf2ab60ec0e4eea5e6232f8d949` | chore(debug-tab): show sidebar on debug tab too |
| v-baseline-2026-10-30-j | `2a4ba37ff84ef6684b6c04002fd8947f99e94fb7` | perf(recycle): batched PowerShell trash (batch 10 x 4 procs sweet spot) |
| v-baseline-2026-10-30-k | `019722ad6abbc820e9619760aeb579ad8bb8a15e` | feat(recycle): select-all count line shows summed size; three-state selall |
| v-baseline-2026-10-30-l | `046ba3d34d6d92457dcd2cc7a1274467a0e9ef7e` | feat(memory+debug): persist item-level expand/collapse across refresh/restart |
| v-baseline-2026-10-30-m | `4591c4ee176a1d8ca87d132aa4ee4b039d948fb8` | test: e2e gate for expand persistence (real boot -> localStorage -> restore) |
| v-baseline-2026-10-30-n | `66d3bb267d1b2b25147d3697ab9ce69d32fb6078` | test: nav-tabs-level static+jsdom gate (8 tabs + 8 panels aria pairing bijection) |
| v-baseline-2026-10-30-o | `c3496c5147416796a6c91319c00d5292c2aea074` | chore(rules): nav-tabs-level gate jsdom-parse rule |
| v-baseline-2026-10-30-p | `be58852f2fa9f90442a97ccd43ac38ff71a39520` | feat(hallucination): A+B fence-hallucination guard, both chains covered |
| v-baseline-2026-10-30-q | `889e457f3830b98a417dc752fd88688d67491650` | chore(config): record websearch STRATA_PROXY env runtime drift (socks5 fallback) |

### 重建命令（如需恢复 10-30 连续段 a-q 的命名回滚点）

```bat
git tag -a v-baseline-2026-10-30-a 216d745505a9e3e3897ddb87fa0172e07abc91ef -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-b c403c68b370728597cf5821c2e96a6151b7b06b6 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-c cc5571ece2ce0fe3a49fd7162fad739714db5814 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-d de4f5217ad5010f1844cd95ad4da62f02807653c -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-e 406abfb56871843bf29ebc54666135c9d7d00832 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-f bb7ffb8dd159996a28d9a62430d0956d9f35bf32 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-g 836e59b80740831d06cb025741c85a9eebf92681 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-h 51fa971961635e769551e768939553eae75fbc73 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-i e3ac0cfe6242fcf2ab60ec0e4eea5e6232f8d949 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-j 2a4ba37ff84ef6684b6c04002fd8947f99e94fb7 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-k 019722ad6abbc820e9619760aeb579ad8bb8a15e -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-l 046ba3d34d6d92457dcd2cc7a1274467a0e9ef7e -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-m 4591c4ee176a1d8ca87d132aa4ee4b039d948fb8 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-n 66d3bb267d1b2b25147d3697ab9ce69d32fb6078 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-o c3496c5147416796a6c91319c00d5292c2aea074 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-p be58852f2fa9f90442a97ccd43ac38ff71a39520 -m "10-30 segmented-registration POC a-q"
git tag -a v-baseline-2026-10-30-q 889e457f3830b98a417dc752fd88688d67491650 -m "10-30 segmented-registration POC a-q"
```


## 2026-11-26 系列：当前最新回滚点升级到 j（10-30 a-q 分段登记落地点 d499c19，全套绿）

本轮在 commit `d499c196a74e238f1d4639051ff7bc4ed10e90d8` 打命名回滚点 `v-baseline-2026-11-26-j`，锁定「10-30 现存真实连续段 a-q 分段登记落地」这一账本回滚点：向中英双账本各 append「2026-10-30 系列（分段登记 POC：a-q）」节，登记 10-30 现存真实连续段 a-q 共 17 行（每条 sha 均 `git rev-list -n1` 实测、`git merge-base --is-ancestor` anc=0），门禁该日登记字母从空（窗 OFF）变为 {a..q}（窗 [a..q]）。a-q 全部在 git 真实存在，exist 全覆盖窗内，故窗内无假缺。三老日期画像实测：10-30 是唯一结构适用连续性窗的日期（a-q 完整连续无多字母无乱序）；10-31 含多字母 ctx 且乱序、11-02 仅单字母 f——均结构不适用窗，据实保持窗 OFF。CHANGELOG [Unreleased] 段中英对照补记 POC 三连（11-21 j-k / 10-30 a-q + -i 续位 + 三老画像结论）。纯文档；该 HEAD 上 quick 全套 250 ALL GREEN，权威 HEAD 上 full 全套 incl. post-green ALL GREEN（post-green checkout -j=d499c19 复验 VERDICT: TAG IS A WORKING ROLLBACK POINT）。本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d/e/f/g/h/i 之后。
已实测：`ledger_tag_parity` 门禁 ALL GREEN（10-30 窗由 OFF 转 [a..q] 无假缺）；full 全套 incl. post-green ALL GREEN（post-green 真 checkout -j 复验仍绿）；账本逐 tag 登记史与速览、tag 历史三者账实一致。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-j | `d499c196a74e238f1d4639051ff7bc4ed10e90d8` | 10-30 a-q 分段登记落地点：中英账本 append「10-30（分段登记 POC：a-q）」节登记现存真实连续段 a-q，门禁该日窗 OFF -> [a..q] 无假缺；CHANGELOG 中英补记 POC 三连；full incl. post-green ALL GREEN（post-green checkout -j 复验 VERDICT: WORKING ROLLBACK POINT）；本地 tag、按惯例待推 |

**是否已在远端**：本轮先 push origin main 使 HEAD 前进到本登记 commit 坐实 0 0，再单独 `git push origin v-baseline-2026-11-26-j`（见下）；远端 peel == `d499c196a74e238f1d4639051ff7bc4ed10e90d8` 与账本声明一致。

### 重建命令（如需恢复命名回滚点 j）

```bat
git tag -a v-baseline-2026-11-26-j d499c196a74e238f1d4639051ff7bc4ed10e90d8 -m "baseline 2026-11-26-j: 10-30 a-q segmented-registration landing point d499c19"
```

## 2026-11-26 系列：当前最新回滚点升级到 k（分段登记工作线结案 commit 135f3f2，全套绿）

本轮在 commit `135f3f2e797c80d7944d04ae259d5b4d698c2594` 打命名回滚点 `v-baseline-2026-11-26-k`，锁定「分段登记工作线结案」这一账本回滚点：该 commit 在 CHANGELOG [Unreleased] Changed 段顶补登中英配对条目，数据驱动扫描坐实 git 全量 9 个 baseline tag 日期中未登记的仅 `2026-10-31`（非 a 起点、含多字母 `ctx` 乱序）与 `2026-11-02`（仅孤字母 `f`），二者均结构不适用连续性窗（适用判据：a 起点 + 无多字母 + 整段相邻连续 + run>=2 四条件全满足），故 7 个已登记日（`2026-10-30` / `2026-11-21~26`）即「窗 OFF 且结构适用」候选的终态，分段登记线饱和结案、无后续可补登项。纯文档（CHANGELOG + 本账本）；该 HEAD 上 full 全套 incl. post-green ALL GREEN（post-green checkout 最新 tag 复验 VERDICT: WORKING ROLLBACK POINT）。本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d/e/f/g/h/i/j 之后。
已实测：`ledger_tag_parity` 门禁 ALL GREEN；full 全套 incl. post-green ALL GREEN；账本逐 tag 登记史、速览与 tag 历史三者账实一致。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-k | `135f3f2e797c80d7944d04ae259d5b4d698c2594` | 分段登记工作线结案 commit：CHANGELOG [Unreleased] 中英配对留痕「窗 OFF 且结构适用老日期已饱和」（10-31 非 a 起含 ctx 多字母、11-02 仅孤 f 均不适用）；纯文档；full incl. post-green ALL GREEN；本地 tag、按惯例待推 |

**是否已在远端**：本轮先 push origin main 使 HEAD 前进到本结案 commit 坐实 0 0，再单独 `git push origin v-baseline-2026-11-26-k`（见下）；远端 peel == `135f3f2e797c80d7944d04ae259d5b4d698c2594` 与账本声明一致。

### 重建命令（如需恢复命名回滚点 k）

```bat
git tag -a v-baseline-2026-11-26-k 135f3f2e797c80d7944d04ae259d5b4d698c2594 -m "baseline 2026-11-26-k: segmented-registration line closure commit 135f3f2"
```

## 2026-11-26 系列：当前最新回滚点升级到 l（跨线记忆条目落账 commit 1522579，全套绿）

本轮在 commit `15225792ec3504a6cfaabd1661d1df1062e6362a` 打命名回滚点 `v-baseline-2026-11-26-l`，锁定「跨线记忆条目落账」这一账本回滚点：该 commit 是 chore(rules)，把 2 条早已沉淀生效但漏 commit 的 RULES.md 条目落账——（1）新增纯 stdlib 门禁脚本时拆成可单测的纯 run_checks（接收已加载数据）+ 仅做 IO 装配的 main，CI 工作流 / 回归测试 / 本地三处复用同一真相源，镜像既有 secret_scan.py + secret-scan.yml + test_secret_scan.py 三件套结构；（2）CI 门禁工作流若判据需要全部 tag/commit，actions/checkout 默认不带全部 tag，必须显式 fetch-depth: 0 + git fetch --tags --force，否则 deref/连续性核对会因 tag 缺失失明。纯文档（记忆规则）；该 HEAD 上 full 全套 incl. post-green ALL GREEN（post-green checkout -l 复验 VERDICT: WORKING ROLLBACK POINT）。本轮 tag 在 2026-11-26 真实日期下打，续 a/b/c/d/e/f/g/h/i/j/k 之后。
已实测：`ledger_tag_parity` 门禁 ALL GREEN；full 全套 incl. post-green ALL GREEN；账本逐 tag 登记史、速览与 tag 历史三者账实一致。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-26-l | `15225792ec3504a6cfaabd1661d1df1062e6362a` | 跨线记忆条目落账 commit（chore rules）：RULES.md +2 条（纯 stdlib 门禁拆 run_checks+main 三件套复用 secret_scan 模式 / CI 门禁需全 tag 时 actions/checkout fetch-depth:0 + git fetch --tags --force）；纯文档；full incl. post-green ALL GREEN；本地 tag、按惯例待推 |

**是否已在远端**：本轮先 push origin main 使 HEAD 前进到本落账 commit 坐实 0 0，再单独 `git push origin v-baseline-2026-11-26-l`（见下）；远端 peel == `15225792ec3504a6cfaabd1661d1df1062e6362a` 与账本声明一致。

### 重建命令（如需恢复命名回滚点 l）

```bat
git tag -a v-baseline-2026-11-26-l 15225792ec3504a6cfaabd1661d1df1062e6362a -m "baseline 2026-11-26-l: cross-line memory-rules landing commit 1522579"
```


## 2026-11-27 系列：当前最新回滚点升级到 b（运维生效方式文档化 843f8ce，纯文档）

本轮在 commit `843f8ce9c74c880c918513fbb063ada86326e2f4` 打命名回滚点 `v-baseline-2026-11-27-b`，锁定「运维生效方式文档化」这一账本回滚点：该 commit 把主人已拍板的 plan A 贡献取向固化进文档——（1）`CONTRIBUTING.md` + `CONTRIBUTING.en.md` 各加 `### 3.5 改动生效方式`，按进程给出三档矩阵：前端 `serve/web/*` 硬刷新即可 / MCP 子进程 `servers/*.py` 或 mcp json 的 env-args 点「重载子进程」(`_reload_executor`) 免重启 / 后端网关进程 `runtime/*.py`+`serve/*.py` 新路由新逻辑必须重启 8099；（2）`backend-modularization.md` + `.en.md` 各加「进程边界」节，坐实 `runtime/http_server.py` 的 `_reload_executor` 只重读 mcp json + 重新 spawn 全部 `servers/` 子进程、`stop_all` 杀旧，**不碰网关自身已 import 的 `runtime/` 与 `serve/` 代码**，并交叉引用前端门禁 `tests/test_mcp_reload_jsdom.mjs`（jsdom 真 boot app.js 坐实 reload 只 POST `api/servers/reload`、成功后不整页导航）互为佐证。纯文档；4 文件 48 行纯插入，numstat == --ignore-cr-at-eol（零行尾污染）。本轮 tag 在 2026-11-27 真实日期下打，续当天 a 之后。
已实测：改动后 `node --check`/文档门禁即时验；numstat 与 --ignore-cr-at-eol 逐文件相等坐实零行尾污染；tag deref == `843f8ce`。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-27-b | `843f8ce9c74c880c918513fbb063ada86326e2f4` | 运维生效方式文档化 commit（docs ops）：CONTRIBUTING §3.5 中英三进程矩阵 + backend-modularization 中英「进程边界」节（_reload_executor 只换 servers/ 子进程、不碰网关自身 runtime/serve）+ 交叉引用前端门禁 test_mcp_reload_jsdom.mjs 互佐证；纯文档；numstat == --ignore-cr-at-eol 零行尾污染；本地 tag、随本轮 push origin main 后单推该 tag |

**是否已在远端**：本轮先 push origin main 使 HEAD 前进到本账本补登 commit（含 843f8ce）坐实 0 0，再单独 `git push origin v-baseline-2026-11-27-b`；远端 peel == `843f8ce9c74c880c918513fbb063ada86326e2f4` 与账本声明一致。

### 重建命令（如需恢复命名回滚点 b）

```bat
git tag -a v-baseline-2026-11-27-b 843f8ce9c74c880c918513fbb063ada86326e2f4 -m "baseline 2026-11-27-b: reload gate + proxy boot-check + docs (CONTRIBUTING 3.5 / backend process boundary)"
```


## 2026-11-28 系列：当前最新回滚点升级到 b（img2img 修复 -a + 采样持久默认/布局重排 -b）

本轮在 2026-11-28 真实日期下连续登记两个命名回滚点（a→b 同日线性连续，满足 parity 门禁日内连续锁）：

- `-a` 在 commit `374cf9de9bd3de0fdcf31228b8389f843f2f006c` 打，锁定「img2img Flux scheduler 复原 + 实时预览闪烁修复 + IEND 完整性闸」；
- `-b` 在 commit `dbc36d9865f3c541c68dff1eef26bb87cad25dc1` 打，锁定「采样方法/调度器可设为持久默认 + 采样区布局重排」——（1）`runtime/http_server.py` 新增 GET/POST `/api/sampling-defaults`，落盘 `data/sampling_defaults.json`（运行时态、被 gitignore），`load_sampling_defaults` 缺失返回 None；（2）前端 `opt-*-default` 默认项文案改运行时按已存默认动态填（`paintSamplingDefaultLabel`）不再硬编码，「设为默认」独立成带 i-pin 图标操作行（修复原塞进调度器 label 致三列不等高 + flex-wrap 错位）；（3）`i18n.js` 新增 `img.setAsDefault.hint` 中英成对；（4）新增 `tests/test_sampling_default_wiring.mjs` + `tests/test_sampling_defaults_endpoint.py` 并登记进 `run_tests.py` SUITES（quick 档）。quick 全套 92/93（唯一 FAIL=`_single_source_gate` 既有 sparse-checkout 归档环境态、非本轮引入）。

已实测：tag deref a == `374cf9de9bd3`、b == `dbc36d9865f3`；numstat == --ignore-cr-at-eol 零行尾污染；补登后 `test_ledger_tag_parity.py` S8 自举坐实 11-28 日连续 a→b 全绿。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-a | `374cf9de9bd3de0fdcf31228b8389f843f2f006c` | img2img Flux scheduler 复原 + 实时预览闪烁修复 + IEND 完整性闸（commit 374cf9d）；本地 tag、按 baseline 惯例未推远端（ls-remote 坐实远端无该 tag） |
| v-baseline-2026-11-28-b | `dbc36d9865f3c541c68dff1eef26bb87cad25dc1` | 采样方法/调度器可设为持久默认 + 采样区布局重排（commit dbc36d9）：/api/sampling-defaults + 前端动态默认项文案 + i-pin 操作行 + 两个新测试登记；quick 92/93；本轮先 push origin main（374cf9d..dbc36d9 0 0）再单独 push 该 tag，远端 peel == dbc36d9865f3c541c68dff1eef26bb87cad25dc1 |

**是否已在远端**：`-b` 已随本轮 push origin main 后单推该 tag，远端 peel 坐实 == `dbc36d9865f3c541c68dff1eef26bb87cad25dc1` 与账本声明一致；`-a`（374cf9d）本地 tag、按 baseline 惯例未推、留待拍板。

### 重建命令（如需恢复命名回滚点 a / b）

```bat
git tag -a v-baseline-2026-11-28-a 374cf9de9bd3de0fdcf31228b8389f843f2f006c -m "baseline rollback point at 374cf9d - img2img Flux scheduler restored, live-preview flicker fixed, IEND completeness gate"
git tag -a v-baseline-2026-11-28-b dbc36d9865f3c541c68dff1eef26bb87cad25dc1 -m "baseline: 采样方法/调度器可设为持久默认 + 采样区布局重排 (commit dbc36d9)"
```



## 2026-11-28 系列：当前最新回滚点升级到 c（编辑弹窗输入区不可滚动修复 4c4306c）

本轮在 commit `4c4306c9e724966ee37f1f378b693e2c0b3b58db` 打命名回滚点 `v-baseline-2026-11-28-c`，锁定「编辑弹窗 #edit-area 超长文本不可滚动」这一前端缺陷的修复：根因（静态实证）=#edit-area 的 class 是 `st-textarea ce-input`（app.js:8704 动态生成），autosize 把它的内联 height 钉到 `innerHeight*0.4`；而唯一给 `.ce-input` overflow 窗口的规则被 `.st-composer ` 前缀限定，只命中 composer 的 `#input`、漏掉弹窗体 `#edit-area`（它不在 `.st-composer` 内）。钉高后内容超出时默认 `overflow:visible` 把文本画到卡片框外且无法滚动 = 「编辑后看不到全文」。

修复（app.css）：新增独立 `.ce-input { max-height:40vh; overflow-y:auto; overflow-x:hidden }`，特异性 (0,1,0) 低于 `.st-composer .ce-input`(0,2,0)——composer 经更高特异性规则保持原行为不变，仅覆盖不在 `.st-composer` 内的 `.ce-input`（如 `#edit-area` 及未来同类）。固化：新建纯静态锁 `tests/test_ce_input_overflow_lock.py`（jsdom/sim 不算 CSS 布局，故纯静态读 app.css；C1 断言某 exact `.ce-input` 块带 overflow-y:auto+overflow-x、C2 确认 composer 规则仍在、C3 剥 overflow-x 令 C1 翻红证 load-bearing），登记进 run_tests SUITES。刻意不复用 test_css_scroll_x_lock.py 的 REQUIRED（其 find_block 只取首条 exact 匹配会绑到无 overflow 的基础块假红）。

已实测：用无头真实 Chromium（非 jsdom 桩）加载含真实 app.css 的 harness、复刻 edit-modal 结构 + 注入 120 行超长文本，读 `#edit-area` computed style = `overflowY:auto`、`overflowX:hidden`、`maxHeight:176.4px`(=40vh)，`scrollHeight 2359 ≫ clientHeight 174`、设 `scrollTop=scrollHeight` 后 `scrolledToEnd:true` —— 「出现竖向滚动条可滚到底」在真实浏览器成立。补登后 quick 全套 `REGRESSION: ALL GREEN`（含本测试 ALL GREEN）；tag deref == `4c4306c9e724966ee37f1f378b693e2c0b3b58db`；numstat == --ignore-cr-at-eol 零行尾污染。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-c | `4c4306c9e724966ee37f1f378b693e2c0b3b58db` | 编辑弹窗输入区不可滚动修复（commit 4c4306c）：#edit-area(class st-textarea ce-input) 漏 .ce-input overflow 兜底→补独立 `.ce-input{max-height:40vh;overflow-y:auto;overflow-x:hidden}` + 纯静态锁 test_ce_input_overflow_lock.py；无头 Chromium 实测可滚到底 |

**是否已在远端**：`-c` 已随本轮 push origin main 后单推该 tag，远端 peel 坐实 == `4c4306c9e724966ee37f1f378b693e2c0b3b58db` 与账本声明一致；本补登 commit 随后 push origin main 使 HEAD 前进坐实 0 0。

### 重建命令（如需恢复命名回滚点 c）

```bat
git tag -a v-baseline-2026-11-28-c 4c4306c9e724966ee37f1f378b693e2c0b3b58db -m "baseline 2026-11-28-c: edit-modal scroll fix (4c4306c); headless-Chromium verified #edit-area overflowY:auto + scrolls-to-end; lock test_ce_input_overflow_lock.py ALL GREEN"
```



## 2026-11-28 系列（继）：当前最新回滚点升级到 d（原生浏览对话框复用到 MCP + /api/pick GET 别名 ee14581）

本轮在 commit `ee14581a7a8bde3362f9344d6982c4167fc288eb` 打命名回滚点 `v-baseline-2026-11-28-d`，锁定「原生文件夹·文件对话框复用到 agent（MCP 工具）+ /api/pick GET 别名」：（1）`servers/fs_server.py` 新增 `pick_native` 工具（`kind=folder|file`，可选 `title/start/ext`），**惰性 import** `runtime/native_picker`（runtime 是 servers 兄弟目录，调用时才加入 sys.path 再 import），与前端 Browse 按钮共用同一弹框实现，agent 也能弹系统原生框取本机绝对路径；模块加载期不依赖 runtime，无桌面/无 runtime 的宿主仍能加载 fs_server，仅该工具降级 `unavailable`。（2）`runtime/http_server.py` 的 `do_GET` **前置** `/api/pick` 分支（须先于通用 `path.startswith("/api/")` 代理，否则被 `_api("GET")` 当上游 API 转发掉），`_api_pick` 改 **query 优先**读 `kind/title/start/ext`、无 query 才读 POST body，浏览器可直接导航触发原生框。

已实测：fs_server 工具列表含 `pick_native`（agent 调用真弹框返 `cancelled`）、GET 别名实测框真弹（`DIALOG_SHOWN=True`）、全套回归 ALL GREEN；tag deref == `ee14581a7a8bde3362f9344d6982c4167fc288eb`；numstat == --ignore-cr-at-eol 零行尾污染。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-d | `ee14581a7a8bde3362f9344d6982c4167fc288eb` | 原生浏览对话框复用到 MCP（fs_server `pick_native` 惰性 import 共用弹框）+ `/api/pick` GET 别名（do_GET 前置分支、_api_pick query 优先）（commit ee14581）；agent 实弹框返 cancelled、GET 框真弹；本地 tag、按 baseline 惯例未推远端（ls-remote 坐实远端无该 tag） |

**是否已在远端**：`-d` 为**本地 tag**，本轮 `git ls-remote --tags origin` 坐实远端**无** `v-baseline-2026-11-28-d`，按 baseline 惯例未推、留待主人另行拍板。

### 重建命令（如需恢复命名回滚点 d）

```bat
git tag -a v-baseline-2026-11-28-d ee14581a7a8bde3362f9344d6982c4167fc288eb -m "baseline 2026-11-28-d: native_picker reused for MCP (fs_server pick_native, lazy import) + /api/pick GET alias (do_GET prepend, _api_pick query-first); agent dialog + GET alias both verified live; full regression ALL GREEN"
```

## 2026-11-28 系列（继）：当前最新回滚点升级到 e（原生浏览对话框跟随系统深色主题 1d18031）

本轮在 commit `1d18031f8c7beb78f174ce598f72222b98798729` 打命名回滚点 `v-baseline-2026-11-28-e`（**当前最新回滚点**），锁定「原生浏览对话框跟随系统深色主题」修复：根因（读实）= `HKCU\…\Themes\Personalize AppsUseLightTheme=0`（系统深色）而 `native_picker.py` 零深色声明 → 原生对话框默认走亮色、与系统不符。修复（集中在 `_enable_dark_mode` 一处，GET/POST/fs_server 三路径全受益）：（1）**进程级** `uxtheme.dll!SetPreferredAppMode(0=AllowDark)` 让通用控件/对话框跟随系统主题（深则深、亮则亮，不强钉）——不在导出名表，按名+序号 135（Win10 1809+ & Win11）/49（旧）防御性解析，uxtheme 用 `ctypes.WinDLL`（stdcall）加载带 try 兜底；（2）**窗口级** `DwmSetWindowAttribute(DWMWA_USE_IMMERSIVE_DARK_MODE=20，1809 降级 19)` 把标题栏/边框也染深色——folder 用 `BROWSEINFO.lpfn` 在 `BFFM_INITIALIZED(=1)` 拿 hwnd、file 用 `OPENFILENAME.lpfnHook`（需 `OFN_ENABLEHOOK 0x20`）拿 hdlg。本轮另有同线前置 commit `e03f217`（前台锁：弹框前注入合成 Alt key-up/down 解锁 + `AttachThreadInput` 挂到前台窗并把 `hwndOwner` 设为该窗，修框被 flash 到任务栏需手点），属 picker 三连修复的前台一环，已含在本 tag 锚点链上。

已实测：`DwmGetWindowAttribute rc=0 attr=1`（标题栏确为深色）、`_dark_applied=True`、lpfn 回调不崩取消返 `cancelled`、SetPreferredAppMode 解析成功；全套回归 ALL GREEN；tag deref == `1d18031f8c7beb78f174ce598f72222b98798729`；numstat == --ignore-cr-at-eol 零行尾污染。详见 docs/native-picker-dialog-fixes.md（中英对照速查）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-e | `1d18031f8c7beb78f174ce598f72222b98798729` | 原生浏览对话框跟随系统深色主题（commit 1d18031）：进程级 uxtheme SetPreferredAppMode(AllowDark)+ 窗口级 DwmSetWindowAttribute(immersive dark=20/降级19)，folder 经 BROWSEINFO.lpfn / file 经 OFN hook 取窗句；实测标题栏 DWM 深色属性读回=1；picker 三连修复之深色一环（前台锁 e03f217 已含同链）；本地 tag、按 baseline 惯例未推远端 |

**是否已在远端**：`-e` 为**本地 tag**，本轮 `git ls-remote --tags origin` 坐实远端**无** `v-baseline-2026-11-28-e`，按 baseline 惯例未推、留待主人另行拍板（HEAD 1d18031 已与 origin/main 同步 0 0）。

### 重建命令（如需恢复命名回滚点 e）

```bat
git tag -a v-baseline-2026-11-28-e 1d18031f8c7beb78f174ce598f72222b98798729 -m "baseline 2026-11-28-e: native folder/file dialog follows system dark theme (process-level uxtheme SetPreferredAppMode AllowDark + window-level DwmSetWindowAttribute immersive-dark 20/19 via BROWSEINFO.lpfn / OFN hook); DwmGetWindowAttribute titlebar attr=1 verified; part of the picker triple-fix (foreground-unlock e03f217 on the same chain); full regression ALL GREEN"
```



## 2026-11-28 系列（继）：当前最新回滚点升级到 f（账本补登 d/e + picker 三连修复速查文档 395a625）

本轮在 commit `395a6253f9aeb5ceb03d7c5f816271e25d9f5520` 打命名回滚点 `v-baseline-2026-11-28-f`（**当前最新回滚点**），锁定「picker 三连修复账本补登 + 中英速查文档」这一纯文档落地点。本轮 commit 为 doc-only（仅账本补登 d/e 节 + 新增 native-picker-dialog-fixes 中英对照），无代码改动：

- `baseline-tag-archive(.en).md`：补登 11-28 `-d`（`ee14581`，`native_picker` 复用到 MCP `pick_native` 惰性 import 共用弹框 + `/api/pick` GET 别名 do_GET 前置分支）与 `-e`（`1d18031`，原生对话框跟随系统深色主题：进程级 uxtheme `SetPreferredAppMode(AllowDark)` + 窗口级 `DwmSetWindowAttribute(immersive-dark 20/降级19)`，folder 经 BROWSEINFO.lpfn、file 经 OFN hook 取窗句），并把「当前最新回滚点」速览从 `-c` 升级到 `-e`（含前台解锁 `e03f217` 为三连之一环）。
- 新增 `docs/native-picker-dialog-fixes.md` + `.en.md`：沉淀原生文件夹·文件对话框三连修复（前台锁 / 深色 / GET 别名）的根因 + 双招（`SetPreferredAppMode` + `DwmSetWindowAttribute` / `AttachThreadInput` + `hwndOwner` / `do_GET` 前置分支）。

已实测：补登后 `ledger_tag_parity.py` 门禁 + `test_ledger_tag_parity.py` 差分 S8 自举均 **ALL GREEN**（11-28 日区间 [a..e] 连续、deref 全符、中英集合一致）；quick 全套 `REGRESSION ALL GREEN`；两账本 CRLF 纯、`bareLF=0` 零行尾污染；tag deref == `395a6253f9aeb5ceb03d7c5f816271e25d9f5520`；numstat == --ignore-cr-at-eol 零行尾污染。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-f | `395a6253f9aeb5ceb03d7c5f816271e25d9f5520` | 账本补登 11-28 d/e 中英两本 + 速览升级 e + 新增 picker 三连修复速查文档（commit 395a625，doc-only）：d=GET 别名+MCP 复用、e=深色主题、e03f217=前台解锁，速查见 docs/native-picker-dialog-fixes(.en).md；已实测 ledger_tag_parity 门禁 + 差分 S8 + quick 全套全绿、零行尾污染 |

**是否已在远端**：`-f` 为 annotated tag，本轮随补登 doc commit 落账后 push origin main 使 origin/main 快进到含 `-f` 锚点的最新 HEAD，再**单独 push 该 tag**（仅推这一个、不裹全量），远端 peel 坐实 == `395a6253f9aeb5ceb03d7c5f816271e25d9f5520` 与本账本声明一致。

### 重建命令（如需恢复命名回滚点 f）

```bat
git tag -a v-baseline-2026-11-28-f 395a6253f9aeb5ceb03d7c5f816271e25d9f5520 -m "baseline 2026-11-28-f: ledger backfill of 11-28 d/e into both zh+en ledgers + overview upgrade to e + new native-picker-dialog-fixes cheatsheet (doc-only, 395a625). d=GET alias + MCP pick_native reuse, e=dark theme, e03f217=foreground unlock; ledger_tag_parity gate + differential S8 + quick regression ALL GREEN, zero line-ending churn."
```



## 2026-11-28 系列（继）：当前最新回滚点升级到 g（native_picker py3.14 GetOpenFileNameW lpstrFile cast 修复 + 两框取证 395a625 之后 5 commit）

本轮在 commit `b3e6899f39d830e2c26c7712c05944b15cd64c21` 打命名回滚点 `v-baseline-2026-11-28-g`（**当前最新回滚点**），锁定「native_picker py3.14 文件框 cast 隐患修复 + 两框取证坐实 + 补 docs 小节」。

- `runtime/native_picker.py`：py3.14 把 ctypes `wintypes.LPWSTR` 收紧为 `c_wchar_p`（不再是 `POINTER(c_wchar)`），原 `ofn.lpstrFile = cast(buf, POINTER(c_wchar))` 产出的 `LP_c_wchar` 与字段类型不兼容，原生文件框创建报 `TypeError('incompatible types, LP_c_wchar instance instead of c_wchar_p instance')`、被 except 吞掉后回退 `_pick_tk`（视觉不变但多绕一层 + stderr 噪音）。改为 `cast(buf, c_wchar_p)`；round-trip 坐实 cast 后字段指针 == `addressof(buf)`、模拟原生写入后 `buf.value` 正确读回（缓冲区可写性不变）。实测修复后真弹文件框 `class=#32770 / title=` 传入值（真走原生非 tk 回退）、`NATIVE_FAILED_LINE=False`（failed 噪音消除）。
- 两框取证坐实（PIL 真桌面抓屏 + EnumWindows 读窗口类，落 `data/uploads/search/` 属 gitignore 不进账本）：folder 保留旧版 `SHBrowseForFolderW`（`#32770`「浏览文件夹」）、file 修复前后均 `#32770`，两框同属 Win32 通用对话框家族，视觉协调成立。
- `docs/native-picker-dialog-fixes.md` + `.en.md`：追加补取证小节（folder 旧版 + file cast 修复前后均 #32770 视觉协调坐实）。

`-g` 较 `-f`（`395a625`）领先 5 个 commit：`98f1b5f`（docs 账本补登 -f）、`1e3a3ec`（fix app.js galleryMultiSel 顶层 TDZ）、`8c6a77e`（fix servers shell/page-sim 超时天花板可配）、`ebda411`（chore memory RULES 落账）、`b3e6899`（fix native_picker）。

已实测：quick 全套 `REGRESSION ALL GREEN`（returncode 0）；三文件 `numstat == --ignore-cr-at-eol` 零行尾污染；tag deref == `b3e6899f39d830e2c26c7712c05944b15cd64c21`；中英账本登记日 11-28 区间 [a..g] 连续、`test_ledger_tag_parity.py` 差分 S8 自举 ALL GREEN。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-28-g | `b3e6899f39d830e2c26c7712c05944b15cd64c21` | native_picker py3.14 GetOpenFileNameW lpstrFile cast 修复（LPWSTR 收紧为 c_wchar_p，改 cast(buf, c_wchar_p)，round-trip 坐实写入可读回；文件框真走原生 #32770、failed 噪音消除）+ 两框取证坐实视觉协调 + 补 docs/native-picker-dialog-fixes(.en).md 取证小节（commit b3e6899）；quick 全套全绿、零行尾污染 |

**是否已在远端**：`-g` 为 annotated tag，本轮 push origin main 使 origin/main 快进到含 `-g` 锚点的最新 HEAD（b3e6899），再**单独 push 该 tag**（仅推这一个、不裹全量），远端 peel 坐实 == `b3e6899f39d830e2c26c7712c05944b15cd64c21` 与本账本声明一致（与 `-f` 同惯例：baseline tag 打完单推该 tag）。

### 重建命令（如需恢复命名回滚点 g）

```bat
git tag -a v-baseline-2026-11-28-g b3e6899f39d830e2c26c7712c05944b15cd64c21 -m "baseline 2026-11-28-g: native_picker py3.14 GetOpenFileNameW lpstrFile cast fix (LPWSTR tightened to c_wchar_p; cast(buf, c_wchar_p), round-trip verified writable) + both-dialog #32770 forensic consistency + picker cheatsheet backfill; quick regression ALL GREEN, zero line-ending churn."
```


## 2026-11-29 系列：当前最新回滚点升级到 a（方案A 跨任务上下文只读注入 + 方案B/C 共享显存池争用退避与池满软提醒）

本轮在 commit `ce64f4020fb35ec51feac56e99ea0c649d7ba498` 打命名回滚点 `v-baseline-2026-11-29-a`（**当前最新回滚点**），锁定「方案A 跨任务上下文只读注入（同工作区选定会话历史摘要）+ 方案B 共享显存池争用退避 + 方案C 池满软提醒」。较 `-g`（b3e6899）领先 2 个 commit：`1b18b9c`（feat contest 共享显存池争用退避+池满软提醒）、`ce64f40`（feat ctxref 方案A 跨任务上下文只读注入）。

已实测：全套 quick 回归 `REGRESSION ALL GREEN`（returncode 0）；tag deref == `ce64f4020fb35ec51feac56e99ea0c649d7ba498`；远端 main 已含 ce64f40、远端 tag -a 已存在（ls-remote 命中）。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-29-a | `ce64f4020fb35ec51feac56e99ea0c649d7ba498` | 方案A 跨任务上下文只读注入 + 方案B/C 共享显存池争用退避与池满软提醒（quick 全套 ALL GREEN） |

**是否已在远端**：`-a` 为 annotated tag，已在远端（ls-remote 命中 refs/tags/v-baseline-2026-11-29-a，远端 main 已含 ce64f40）。

### 重建命令（如需恢复命名回滚点 a）

```bat
git tag -a v-baseline-2026-11-29-a ce64f4020fb35ec51feac56e99ea0c649d7ba498 -m "baseline 2026-11-29-a: Plan A cross-task read-only context injection + shared-VRAM-pool contention backoff + pool-full soft reminder"
```

## 2026-11-29 系列：当前最新回滚点升级到 b（参考会话/压缩摘要预算可调 + drawer 即时反馈 + ≈字数单一来源 + RULES 别线沉淀落账）

本轮在 commit `fb9f14b3443befab9fb34862a334b45a2db6cb0e` 打命名回滚点 `v-baseline-2026-11-29-b`（**当前最新回滚点**），锁定「参考会话摘要预算 CTX_REF_BUDGET 接入采样抽屉可调（默认 6000）+ 压缩后摘要预算 settings.compactSummaryBudget 可调 + s-csbudget/s-ctxrefbudget 即时反馈 + ≈字数换算系数收敛为单一来源常量 TOKEN_CHARS_PER_TOKEN + 双层默认基线锁定 + RULES.md 别线沉淀经验条目 chore 落账 + temp 脚手架清理」。较 `-a`（ce64f40）领先 8 个 commit。

已实测：全套 quick 回归 `REGRESSION ALL GREEN`（returncode 0）；tag deref == `fb9f14b3443befab9fb34862a334b45a2db6cb0e`。`-b` 为 annotated tag。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-29-b | `fb9f14b3443befab9fb34862a334b45a2db6cb0e` | 参考会话/压缩摘要预算可调 + drawer 即时反馈 + ≈字数单一来源 + RULES 别线沉淀落账（quick 全套 ALL GREEN） |

**是否已在远端**：本地 tag、按惯例未推、留待拍板（ls-remote 为空 refs/tags/v-baseline-2026-11-29-b）。

### 重建命令（如需恢复命名回滚点 b）

```bat
git tag -a v-baseline-2026-11-29-b fb9f14b3443befab9fb34862a334b45a2db6cb0e -F <msg-file>
```

## 2026-11-29 系列：当前最新回滚点升级到 c（启动加速两处 perf：MCP 子进程并行 boot + 探活降超时）

本轮在 commit `6cc48caea59e38226686b0feaf3c031ef0a5dad3` 打命名回滚点 `v-baseline-2026-11-29-c`（**当前最新回滚点**），锁定「启动加速两处 perf：① executor.start_all 串行改并行 boot MCP stdio 子进程（9 个 server 冷启动串行 0.422s→并行 0.097s 约 4.3x，消除串行 handshake 串行累加）；② selfcheck 的 check_upstream/check_proxy_config TCP 探活 timeout 3s→0.5s（端口未就绪时不再各卡满 3 秒，环回连接正常 <1ms 完成，仅缩短死等上限、端口在听时行为不变）」。较 `-b`（fb9f14b）领先 3 个 commit：`1fc66f7`（docs 补登 -b 到账本）、`d422ac4`（perf executor 并行 boot）、`6cc48ca`（perf selfcheck 探活降超时）。

已实测：已用 tools\_restart_8099.ps1 分离重启 8099 加载新码（报告 listener=17716→killed→new-listener=10500 VERDICT PASS，当前 netstat 实测由全新 PID 10500 监听）；全套 quick 回归 `REGRESSION ALL GREEN`（returncode 0）；selfcheck smoke 仍 `0 hard 0 warn`；tag deref == `6cc48caea59e38226686b0feaf3c031ef0a5dad3`。`-c` 为 annotated tag。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-29-c | `6cc48caea59e38226686b0feaf3c031ef0a5dad3` | 启动加速两处 perf：MCP 子进程并行 boot（~4.3x）+ 探活降超时（quick 全套 ALL GREEN） |

**是否已在远端**：本地 tag、按惯例未推、留待拍板（ls-remote 为空 refs/tags/v-baseline-2026-11-29-c）。

### 重建命令（如需恢复命名回滚点 c）

```bat
git tag -a v-baseline-2026-11-29-c 6cc48caea59e38226686b0feaf3c031ef0a5dad3 -F <msg-file>
```

## 2026-11-29 系列：当前最新回滚点升级到 d（修打开 8099 慢：ping 延时换端口就绪探针）

本轮在 commit `dddda7c6e52c3b8fdd1d87bd33379289642ced0a` 打命名回滚点 `v-baseline-2026-11-29-d`（**当前最新回滚点**），锁定「修打开 8099 慢的根因修复」。真根因不在网关，而在 run_standalone.bat 第72行用 `ping -n 4 127.0.0.1` 当「等网关就绪」延时再弹浏览器——实测本机回环 ping 4 次耗时 18.81s（Windows 回环 ping 巨大固定开销），而网关进程拉起→bind 8099 实测仅 0.36s 即就绪，浏览器被 ping 白等约 18 秒。修复=把 ping 计时换成端口就绪探针 tools\open_when_up.ps1（PowerShell TcpClient 连 %PORT%，端口一 accept 立即弹浏览器，最坏 12s 兜底不挂死；探针端口由 bat 用 %PORT% 变量作位置参数传入，差分实测传 8099=0.08s / 传 59999=明显更长，证明非硬编码）。本轮另含 selfcheck 探活 0.5s→0.2s（cf2d424）。较 `-c`（6cc48caea59e38226686b0feaf3c031ef0a5dad3）领先 3 个 commit：`20b7737`（docs 补登 -c）、`cf2d424`（perf selfcheck 0.2s）、`dddda7c`（fix 打开慢修复）。

已实测：open_when_up.ps1 整链路含 powershell 冷启动 + 端口探针 + 开标签页仅 0.08s（旧 ping 18.81s）；网关后端全程 ms 级（冷启动 bind 0.36s、首屏 GET / 39ms、app.js 2ms、各 API 1-2ms）；全套 quick 回归 `REGRESSION ALL GREEN`（returncode 0）；tag deref == `dddda7c6e52c3b8fdd1d87bd33379289642ced0a`。`-d` 为 annotated tag。

| tag | commit | 性质 |
|---|---|---|
| v-baseline-2026-11-29-d | `dddda7c6e52c3b8fdd1d87bd33379289642ced0a` | 修打开 8099 慢：ping 延时换端口就绪探针（实测 18.8s→0.08s）（quick 全套 ALL GREEN） |

**是否已在远端**：已在远端（本轮主人授权对 origin 单推该 tag；ls-remote refs/tags/v-baseline-2026-11-29-d^{} peel = dddda7c，annotated tag 对象 2eba962）。

### 重建命令（如需恢复命名回滚点 d）

```bat
git tag -a v-baseline-2026-11-29-d dddda7c6e52c3b8fdd1d87bd33379289642ced0a -F <msg-file>
```

## 2026-11-29 当日补充说明（非 baseline：run_standalone.sh 对等启动脚本同步打开慢修复）

本节记录一个**非 baseline 回滚点**的当日改动。账本正式章节仅登记 baseline 命名 tag；此处按主人许可作**可选补充说明**——本轮 .sh 对称修复**不打 baseline tag、不改速览"最新回滚点"语义**（最新 baseline 仍为 `v-baseline-2026-11-29-d`）。

- commit `40c6ee8`（fix(sh)）：POSIX 对等启动脚本 run_standalone.sh 首启弹浏览器的固定 `sleep 3` 盲等，换成新增 tools\open_when_up.py（open_when_up.ps1 的 POSIX 对等版：socket 连 $PORT，端口一 accept 即弹；浏览器三级回退 xdg-open→open→webbrowser；最坏 12s 兜底、exit 0 永不挂死）。
- 与 .bat 旧病差异据实区分：.bat 旧版是 `ping -n 4` 实测 18.81s（病态盲等）；.sh 旧版 `sleep 3` 不病态（3s 已覆盖常规冷启动 bind），但属盲等——慢盘/首次冷启动若 bind 晚于 3s 会弹空/拒连页且不重试。本移植真正价值是**鲁棒性（防慢机弹空页）**，非单纯提速。
- 实测（Win11 用 .venv python 验跨平台 socket 逻辑）：活端口 8099 = 0.11s 立即弹 exit 0（旧固定 3s 盲等）；死端口 59999 = 0.72s 烧完 timeout 后兜底开浏览器 exit 0 不挂死。全套 quick 回归 ALL GREEN（RC=0）；.sh 行尾保 LF（crlf=0）。
- bash -n 本机无 bash 未跑（.sh 在 Linux/macOS 运行，语法检查到真 POSIX 环境再补）。

## 2026-11-29 当日补充说明（非 baseline：schedule list 去 task[:80] 展示层截断）

本节记录第二个**非 baseline 回滚点**的当日改动（同日于 .sh 修复之后的运维面板修复）。账本正式章节仅登记 baseline 命名 tag；此处按主人许可作**可选补充说明**——本改动**不打 baseline tag、不改速览"最新回滚点"语义**（最新 baseline 仍为 `v-baseline-2026-11-29-d`）。

- commit `7e439b4`（fix(schedule)）：servers\schedule_server.py 的 list 工具去掉对 task 的展示层截断 `"task": (e.get("task") or "")[:80]` → 返回完整 task。
- 现象与根因据实区分：主人报"定时任务编辑弹窗任务内容显示不全"。读实 config\mcp_servers.json 存储里三条 task 本就完整（每日代码备份 364 / 记忆库体积守护 VACUUM 82 / 记忆库周复盘摘要 132，皆 >80），"不全"源于 list 工具把 task 截到 80 字符，前端 openSchedModal 用截断值回填、保存又原样写回 → 曾在弹窗点保存即把完整 task 永久截成 80（真·往返数据损坏）。修复后读写往返无损。
- 实测：去 [:80] 后 py_compile OK、bare_lf 0（零 CRLF 污染）、numstat==--ignore-cr-at-eol==1/1（纯单行替换）；契约测试 task 用短串不受影响；全套 quick 回归 ALL GREEN（RC=0）；分离重启 8099 加载新码生效，实测 list 返回完整 task、弹窗回填完整。

## 2026-11-29 当日补充说明（非 baseline：bundle 文件名前缀 strata-bundle -> 星云白泽-bundle）

本节记录第三个**非 baseline 回滚点**的当日改动（命名统一运维改动）。账本正式章节仅登记 baseline 命名 tag；此处按主人许可作**可选补充说明**——本改动**不打 baseline tag、不改速览"最新回滚点"语义**（最新 baseline 仍为 `v-baseline-2026-11-29-d`）。

- commit `04046e5`（chore(backup)）：tools\backup-bundle.py 生成 bundle 文件名前缀由 `strata-bundle-` 改为 `星云白泽-bundle-`，与备份目录 `星云白泽备份` 命名彻底统一；docstring 顶部 "the Strata repo" 同步改为 "the 星云白泽 (Nebula Baize) repo"，文档与实现一致。
- 改前缀关键隐患据实封堵：prune_old 的 glob 若只匹配新前缀，E/F 两盘现存各 14 个旧 `strata-bundle-*` 会永久漏出 keep-14 窗口致目录膨胀。故 prune 合并匹配旧 `strata-bundle-*.bundle` 与新 `星云白泽-bundle-*.bundle` 两 glob 后合并排序，旧残留纳入裁剪逐步滚掉（临时目录前缀 `strata_restore_` 不在备份目录、用户不可见，未在拍板范围故未动）。
- 实测：端到端真跑一次 backup-bundle.py --keep 14 ALL GREEN——新前缀 `星云白泽-bundle-20261129-144037.bundle` 落 E+F 双盘、HEAD e012761/1008 commit/125 tag/main 可达四计数全对、镜像 MD5 一致；prune 合并 glob 坐实生效（成功裁掉 1 个旧 `strata-bundle-20261129-111747`）。全套 quick 回归 ALL GREEN（RC=0/REALFAIL=0）；py_compile OK、bare_lf 0 零 CRLF 污染；无任何测试引用旧 bundle 前缀（改前缀不破门禁）。

## 2026-11-29 当日补充说明（非 baseline：混排气泡有序列表序号保真 注入 <li value=N>）

本节记录第四个**非 baseline 回滚点**的当日改动（前端渲染修复）。账本正式章节仅登记 baseline 命名 tag；此处按主人许可作**可选补充说明**——本改动**不打 baseline tag、不改速览"最新回滚点"语义**（最新 baseline 仍为 `v-baseline-2026-11-29-d`）。

- commit `64d8e16`（fix(chat)）：serve\web\app.js 的 blocks() 给有序列表项注入 `<li value="N">`，让浏览器显示用户写下的原序号。
- 现象与根因据实区分：主人报"编辑弹窗图文混排输入 1. 2. 两行，发到气泡后显示 1. 1."。读实 serve\web\app.js:2422 气泡混排循环对每个文字段各自调 markdown(sg.text,true)，而 blocks()(1119-1123) 匹配列表项时丢弃用户写的数字 m[1]、只 push 内容 m[2]，靠 HTML `<ol>` 自动从 1 编号。mixedSegments 在 [img:N] 锚点处把文字切成两段 -> 两段各自成为独立 `<ol>` -> 第二个 ol 又从 1 计 -> "2." 显示成 "1."。
- 修法：blocks() 列表匹配捕获的 \d+（m[1]）连同内容存成 {c,n}，flushList 注入 `<li value="N">`（无编号的 ul 不注入）。顺带让非混排跳号列表(3./5.)也保真。临时未碰 mixedSegments（拆段本身合理）。
- 实测：浏览器沙箱 markdown('1. A\n[img:1]\n2. B',true) 产 `<ol><li value="1">A</li></ol>[img:1]<ol><li value="2">B</li></ol>`（两段各带 1/2、olCount=2）；真实浏览器渲染该产物截图像素坐实序号显示 1、2；无序 ul 不含 value=；普通 1.2.3. 含 value=1/3。全套 quick 回归 269 套件 ALL GREEN（含 test_inline_flow/test_paste_contract/test_md_media 全 PASS）；bare_lf 0 零 CRLF 污染。前端 app.js 刷新即生效、无需重启网关。

## 2026-11-29 当日补充说明（非 baseline：删除确认弹窗勾选框补回文字标签 askConfirm 误 append box）

第五个**非 baseline 回滚点**当日改动（前端渲染修复）。账本正式章节仅登记 baseline 命名 tag；按主人许可作**可选补充说明**——**不打 baseline tag、不改速览"最新回滚点"语义**（最新 baseline 仍 `v-baseline-2026-11-29-d`）。

- commit `fdbf4d1`（fix(gallery)）：serve\web\app.js 的 askConfirm + serve\web\i18n.js 文案。
- 现象据实：主人报"图片页多选/单选删除的确认弹窗里，勾选框左边应显示字段（这个框就是：勾了同时删所在文件夹的图片、不勾只删索引）"，但框左边一直没文字。读实 askConfirm 勾选框分支：L11807-11814 把文字 textNode 与 box 一并 append 进 lab(<label class=ask-confirm__check>)，L11829 实际入卡却是 card.appendChild(box) -- appendChild 把 box 从 lab 移到 card，lab 连同文字沦为游离节点永不渲染（截图只剩孤立勾选框）。i18n key img.gallery.batch.alsoFile 值非空（不是缺译）。
- 修法：把 let box=null 扩成 let box=null,lab=null、const lab 改 lab=（提到外层作用域），L11829 改 if(lab) card.appendChild(lab)（box 仍在 lab 内、仍在 DOM 树，emit 读 box.checked、box.focus、Tab 环 unshift(box) 均照常有效）。顺带改文案更贴主人语义：zh '同时删除文件夹内的图片文件（送回收站）'、en 'Also delete the image file from its folder (to the Recycle Bin)'。
- 实测：浏览器沙箱 askConfirm(...{checkbox:{label:删除磁盘中的图片}}) 探针 {labCount:1, labText:删除磁盘中的图片, hasCheckbox:true, checked:true, boxTag:INPUT} 坐实文字真进 DOM；真实浏览器截图像素坐实勾选框左侧显示该文字（左框右文字）；无任何测试锁死旧文案字符串（grep tests 仅锁 checked:true/类名/结构）。全套 quick ALL GREEN（i18n 1439 keys ×2、test_ask_confirm/test_batch_delete/test_img_gallery 全 PASS）；两文件 bare_lf 0。前端刷新即生效、无需重启网关。

## 2026-11-29 系列（继）：当前最新回滚点升级为 e（保留）

本轮在 commit `952c871e6bf15a994a822fe8e65fdad860dc2c82` 打命名回滚点 `v-baseline-2026-11-29-e`（**当前最新回滚点**），锁定「升档停放对话缓存：把 git 仓库外的引擎 config 从 slots 4->12 / conversation-cache-mib 8192->24576(24GB)，长会话停放不再被反复 evict 抖动」。因升档真正改的文件 `E:\Program Files\Strata-0.2.13\strata-iq3_s.json` 在本 git 仓库之外（tag 锁不住其参数值本身），本轮新增仓库内快照 `Nebula-agent/docs/engine-cache-baseline.json`（含参数值、备份名、restore_flags、实测证据）使 baseline tag 真正固化配置。另 `_restart_8080.ps1` 补轮询自愈+metrics 读回验证。实测坐实：6 会话 x 6 轮 round-robin 来回切换压测 parks=53 restores=31 reused=46、evictions 全程 0、peak 11279MiB < budget 24576MiB。较 `-d`（dddda7c）领先 1 个 commit：`952c871`（feat 升档固化 ps1+json）。

| v-baseline-2026-11-29-e | `952c871e6bf15a994a822fe8e65fdad860dc2c82` | 升档停放对话缓存 slots 4->12/mib 8192->24576(24GB) + 仓库内配置快照（压测 evictions 全程 0） |

**是否已在远端**：本地 tag、按惯例未推、留待拍板（ls-remote 为空 refs/tags/v-baseline-2026-11-29-e）。

### 重建命令（如需精确恢复当前回滚点 e）

```bat
git tag -a v-baseline-2026-11-29-e 952c871e6bf15a994a822fe8e65fdad860dc2c82 -F <msg-file>
```

## 2026-11-29 系列（继）：当前最新回滚点升级为 f（保留）

本轮在 commit `13de01d554a93a608b162e870012fe548353264f` 打命名回滚点 `v-baseline-2026-11-29-f`（**当前最新回滚点**），锁定「分段压缩测试断言对齐 app.js 方案A 出厂摘要预算 8192（`test_chunked_compact.mjs` 两处 adaptive max_tokens 上限 `<=4096`→`<=16384`，容纳 `compactChunkMaxTokens` 出厂默认 `COMPACT_SUMMARY_BUDGET_DEF=8192`，`--full` 该测试 FAIL 转 PASS），并新增跨工作区统一入口 `tools/_dual_backup.py` 薄封装（透明转发 argv+退出码到 git 跟踪的 `backup-bundle.py`，不改本体）+ 其转发契约测试 `tests/test_dual_backup_forward.py`（锁 argv 逐字透传 / 子进程退出码逐字透传 / 缺目标返 2，附 decoy 差分证退出码透传行 load-bearing）并登记 `run_tests.py` QUICK backup 簇」

本轮 push `origin/main` 快进同步至 `13de01d`（push 前 fetch 坐实 behind=0，纯快进；refetch 坐实 `0 0` 完全一致，远端仅前进 main）。较 `-e`（952c871）领先 3 个 commit：`8992c39`（docs 补登 -e）、`2af9338`（fix compact 断言对齐）、`13de01d`（test _dual_backup 转发契约测试+登记）。本轮经 `_dual_backup.py --keep 14` 重做 E/F 双盘 bundle，list-heads 坐实最新 bundle 含 main=13de01d + tag `-f`。

| v-baseline-2026-11-29-f | `13de01d554a93a608b162e870012fe548353264f` | 分段压缩测试断言对齐 app.js 方案A 预算 8192（FAIL转PASS）+ _dual_backup.py 跨工作区薄封装 + 转发契约测试登记 run_tests |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-29-f）；远端仅 origin/main 已同步至 13de01d。

### 重建命令（如需精确恢复当前回滚点 f）

```bat
git tag -a v-baseline-2026-11-29-f 13de01d554a93a608b162e870012fe548353264f -F <msg-file>
```

## 2026-11-29 系列（继）：当前最新回滚点升级为 g（保留）

本轮在 commit `0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f` 打命名回滚点 `v-baseline-2026-11-29-g`（**当前最新回滚点**），锁定「给 backup-bundle.py 本体补退出码路径测试 `tests/test_backup_bundle_paths.py`（双轨差分：importable 纯函数 `rehearse_from_bundle` 在 throwaway bundle 上锁 head/count/tag 任一不符→red>0、bundle 不可 clone→clone-fail red>=1；importlib 加载 `main()` 用 fake sh() 锁 bundle-create-fail/verify-fail→rc1、`--no-mirror` 跳过镜像 shutil.copy 未被调 + 差分证去 --no-mirror 时镜像分支确进入）并登记 run_tests.py SUITES backup 簇（--quick PASS、全套 ALL GREEN）」+ 账本补登 -f（a785fbd，test_ledger_tag_parity 自举全绿）。

较 `-f`（13de01d）领先 2 个 commit：`a785fbd`（docs 补登 -f）、`0aa2b3b`（test backup-bundle 本体测试）。本轮 push `origin/main` 快进同步至 `0aa2b3b`（push 前 fetch behind=0，push 后 refetch `0 0`）。随后经 `_dual_backup.py --keep 14` 重做 E/F 双盘 bundle（固化含本登记 commit 的最终 HEAD + tag `-g`），并跑 `git fsck --full` 体检对象库完整性。

| v-baseline-2026-11-29-g | `0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f` | 给 backup-bundle.py 本体补双轨差分退出码测试（mismatch/create/verify fail→rc1 + --no-mirror switch）登记 run_tests + 账本补登 -f |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-29-g）；远端 origin/main 已同步至 0aa2b3b。

### 重建命令（如需精确恢复当前回滚点 g）

```bat
git tag -a v-baseline-2026-11-29-g 0aa2b3b8bbd68999da8e315a2df6a05f29d9f30f -F <msg-file>
```


## 2026-11-29 系列（继）：当前最新回滚点升级为 h（保留）

本轮在 commit `894ddfec15fdcb8dd5477f8dd7012e0ebd671883` 打命名回滚点 `v-baseline-2026-11-29-h`（**当前最新回滚点**），锁定「8080 引擎停放对话缓存升档 conversation-cache-slots 12→20（主人授权）：仓库外活配置 E:\Program Files\Strata-0.2.13\strata-iq3_s.json 的 args 里 --conversation-cache-slots 12→20（仅改 slots 一处、mib 仍 24576、max-context 131072 未误动、LF 行尾不变；备份 `.bak-cache-20261129181135`），仓库内权威快照 `docs/engine-cache-baseline.json` 同步更新（slots=20 / previous_slots=12 / restore_flags 含 20）」——经 `_restart_8080.ps1` 自愈拉起，netstat 坐实 listener 换血 `15660→10676`、`/metrics` 实测 `slots=20 mib=24576`（新 config 真加载，推翻重启脚本报告里 new-listener 空的滞后空行）；全套 `run_tests.py --full` **REGRESSION ALL GREEN（含 post-green，120.5s）**。

较 `-g`（0aa2b3b）领先 3 个 commit：`b4d63ad`（chore 别线 RULES.md 三条落账）、`894ddfe`（feat 引擎 slots 12→20 + 快照同步）。本轮 push `origin/main` 快进同步至 `894ddfe`（push 前 behind=0、push 后 refetch `0 0`）。baseline tag -h 按近几天惯例**本地保留、不推 origin**，由 E/F 双盘 bundle 兜底（最新 bundle `星云白泽-bundle-20261129-182653.bundle`，E/F 字节一致 md5 前缀 372652de，clone 预演复现 OK，固化最终权威 HEAD `c8f63aa`）。

| v-baseline-2026-11-29-h | `894ddfec15fdcb8dd5477f8dd7012e0ebd671883` | 8080 引擎 conversation-cache-slots 升档 12→20（netstat+metrics 实测 slots=20）+ 仓库内快照同步 + 全套 --full ALL GREEN + 别线 RULES.md chore 落账 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-29-h）；远端 origin/main 已同步至 894ddfe。

### 重建命令（如需精确恢复当前回滚点 h）

```bat
git tag -a v-baseline-2026-11-29-h 894ddfec15fdcb8dd5477f8dd7012e0ebd671883 -F <msg-file>

本轮在 commit `ecedc7f0f5abd6c16a061a76557ac09f65848260` 打命名回滚点 `v-baseline-2026-11-29-i`（**当时最新回滚点**，非本轮所打，系别线 POSIX 启动器哨兵镜像改动），锁定「弹页哨兵镜像到 POSIX(.sh) 三处 + 扩展 `_gwtab_gate` 锁 .sh 三行」：`run_standalone.sh` 加 guard、`open_when_up.py` write、`start-shipangbaize.sh` clear；`_gwtab_gate` 16 项检查 ALL GREEN（含 POSIX 锁 E1/E2/F1/G1/G2 + diff 变异 H1-H4）；quick 回归 EXIT 0 全绿。较 `-h`（894ddfe）领先 7 个 commit。
| v-baseline-2026-11-29-i | `ecedc7f0f5abd6c16a061a76557ac09f65848260` | 弹页哨兵镜像到 POSIX(.sh) 三处 + 扩展 _gwtab_gate 锁 .sh 三行（_gwtab_gate 16 检查含 POSIX 锁 ALL GREEN） |
**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-29-i）；远端 origin/main 已同步至 ecedc7f。
git tag -a v-baseline-2026-11-29-i ecedc7f0f5abd6c16a061a76557ac09f65848260 -F <msg-file>

本轮在 commit `fa16b6a08e007724ef52689ae5c8af040773f6dd` 打命名回滚点 `v-baseline-2026-11-29-j`（**当前最新回滚点**），锁定「RULES.md 输入框粘贴链接统一机制规范 + 别线 3 条 RULES 沉淀 chore 落账（commit fa16b6a）」：新增一条输入框规范——「粘贴单条网页链接只留 URL 且彩色可点」统一机制（输入侧复用 app.js 的 pasteLinkOnlyIfNeeded(e,editable)：composer/bugbox-am-desc/sched-task 三框挂 paste 监听；渲染侧裸链可点走 linkifyUrls(raw)，esc 一次后包 <a target=_blank>），连同别线已生效未 commit 的 3 条（CSS bytes 中文注释替换 / 前端 CSS 截图定稿-WCAG 前置 / commit 前 numstat vs ignore-cr-at-eol 对账）做独立 chore commit 落账，numstat 4/0 == --ignore-cr-at-eol 4/0 零行尾污染。本轮 push origin/main 同步至 fa16b6a（先核 behind=0 纯快进、`0 0` 坐实）；全套 `run_tests.py --full` **REGRESSION ALL GREEN（297 suites，含 post-green rollback verify，-i 即被验为可用回滚点，145.9s）**。较 `-i`（ecedc7f）领先 8 个 commit。baseline tag -j 按惯例本地保留、E/F 双盘 bundle 兜底。
| v-baseline-2026-11-29-j | `fa16b6a08e007724ef52689ae5c8af040773f6dd` | RULES.md 输入框粘贴链接统一机制规范 + 别线 3 条 chore 落账（push origin/main 0/0 + 全套 --full ALL GREEN 含 post-green） |
**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-29-j）；远端 origin/main 已同步至 fa16b6a。
git tag -a v-baseline-2026-11-29-j fa16b6a08e007724ef52689ae5c8af040773f6dd -F <msg-file>


本轮在 commit `2888aacf060a92522a801b81ae10796c021b6b3d` 打命名回滚点 `v-baseline-2026-11-29-k`（**当前最新回滚点**），锁定「Store UI 状态后端权威副本（方案A 双写）」：把前端 UI 状态（工作区/会话/任务/采样设置/便签…）从仅存浏览器 localStorage 升级为后端 data/ui_state.json 权威副本——app.js 的 store（localStorage 抽象）每次 store.set 经 _uiEnqueue debounce 1.5s 增量 POST /api/store、boot 经 uiStateBoot GET 回填、null=删除；写侧带 sessions 上报裁剪（最近 50 条保完整 messages、更老只留摘要）。动机：重装系统清 profile 后只要工作区还在，双击启动器打开 8099 即回填。已实测：重启 8099 加载新后端路由（netstat 监听 PID 换血 14276→22024、_restart_8099.ps1 报告 VERDICT PASS）；运行时探活 GET /api/store→HTTP 200、decoy 不存在路由→HTTP 404（证分发器活跃）；UI 增删改查实跑闭环（POST {v:1}→读回 {"v":1}、POST {v:2} 增量 merge→读回 {"v":2}、POST null 删除→读回 {} 落盘无残留）；真实浏览器加载 8099 boot 零 JS 错误（console 仅良性 a11y 提示）。push origin/main 同步至 2888aac（先核 behind=0 纯快进、`0 0` 坐实）并单推 tag -k；ls-remote peel ^{} == 2888aac 已在远端。较 `-j`（fa16b6a）领先 1 个 commit（Store commit）。
| v-baseline-2026-11-29-k | `2888aacf060a92522a801b81ae10796c021b6b3d` | Store UI 状态后端权威副本（方案A 双写）：store.set debounce POST /api/store + uiStateBoot GET 回填 + null 删除；重启 8099 换血 + curl 增删改查 + 真实浏览器 boot 零错（已在远端） |
**是否已在远端**：已在远端（ls-remote 坐实 refs/tags/v-baseline-2026-11-29-k peel ^{} == 2888aac）；远端 origin/main 已同步至 2888aac。
git tag -a v-baseline-2026-11-29-k 2888aacf060a92522a801b81ae10796c021b6b3d -F <msg-file>
```

## 2026-11-30 系列：当前最新回滚点升级到 b（Store UI 状态后端权威副本栈，全套绿；补记 -a sched-modal autosize）

本轮在 commit `f84be58bc34a54a0c3b27e11c2e670180b7e2139` 打命名回滚点 `v-baseline-2026-11-30-b`（**当前最新回滚点**）。
较前序 `v-baseline-2026-11-30-a`（a564a78，sched-modal 任务框 autosize textarea）领先 5 个 commit（Store UI 状态后端权威副本栈：2888aac 后端权威副本、b6ff172 账本 -k、bce60ac 首次全量迁移、0eb1aa0 原生浏览切路径、6505511 hygiene suppress、f84be58 store_wiring S11）。
本轮亦补登早已打但账本未登记的 `v-baseline-2026-11-30-a`（sched-modal 任务框 autosize，消除 11-30 内 a 的账本断层）。

| v-baseline-2026-11-30-a | `a564a78c444cd87bece58e7e1437670b4e218a9c` | sched-modal 任务框改 autosize textarea（test_sched_task_autosize 3 装载差分，quick 全绿） |
| v-baseline-2026-11-30-b | `f84be58bc34a54a0c3b27e11c2e670180b7e2139` | Store UI 状态后端权威副本栈（方案A 双写）+ hygiene + store_wiring S11，全套 --full 全绿（含 post-green） |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-b）；远端 origin/main 已同步至 f84be58。

### 重建命令（如需恢复命名回滚点 a / b）

```bat
git tag -a v-baseline-2026-11-30-a a564a78c444cd87bece58e7e1437670b4e218a9c -F <msg-file>
git tag -a v-baseline-2026-11-30-b f84be58bc34a54a0c3b27e11c2e670180b7e2139 -F <msg-file>
```

## 2026-11-30 系列：当前最新回滚点升级到 c（sched 定时任务显示层 token 本地化三轮修复，quick 全套绿）

本轮在 commit `0e336786488c4885bb05d323ca1ef9bfa9b2da91`（HEAD）打命名回滚点 `v-baseline-2026-11-30-c`（**当前最新回滚点**），固化定时任务列表 trigger/next 显示层本地化的三次修复：`b299c9a` 新增 schedShowLabel（按 UI 语言渲染 token，仅 zh 转中文、en 原样返回 raw、未知回退 raw）；`f7aad21` 修 next=`today/tmr` 复合串→今天/明天；`2d72dc4` 修 next 列 weekly/monthly/yearly 裸空格前缀；`0e33678` 修 next 列 every N min/h。至此 6 类触发器的 trigger+next 双列 token 本地化全覆盖。

| 当前回滚点 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-11-30-c | `0e336786488c4885bb05d323ca1ef9bfa9b2da91` | sched 定时任务显示层 token 本地化三轮修复（schedShowLabel：trigger/next 全 6 类中英双语）|

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-c）；远端 origin/main 随本轮补登 commit 一并前进（含全部 sched 修复）。

重建命令：

```
git tag -a v-baseline-2026-11-30-c 0e336786488c4885bb05d323ca1ef9bfa9b2da91 -F <msg-file>
```

## 2026-11-30 系列：当前最新回滚点升级到 d（sched chore 落账：RULES 别线条目 + mcp 日志轮转任务，全套 full 绿）

本轮在 commit `4a5a5315598850836d42549c5c94e899b605c8ef`（HEAD）打命名回滚点 `v-baseline-2026-11-30-d`（**当前最新回滚点**），固化 schedShowLabel `-c`（0e33678）之后的两笔 chore 落账：`ca8c8af` 落账别线 RULES.md 中 4 条早已写入磁盘、每轮注入生效但一直未 commit 的有效记忆条目（numstat==--ignore-cr-at-eol 零行尾污染）；`4a5a531` 落账 mcp_servers.json 中配套已 commit 功能 b210b61（feat(logs) rotate_logs）但当时被当 config 漂移漏掉的「日志体积轮转」每日任务（daily 03:30）。

全套 `tools\run_tests.py --full` 坐实 `ca8c8af..4a5a531` 两笔 chore **零回归**（REGRESSION ALL GREEN；post-green 钩子 checkout 本 tag `-d` 复验 = WORKING ROLLBACK POINT ALL GREEN）。首轮 full 唯一 FAIL 的 `test_recycle_job_model` 经 4 次单跑全 rc=0 坐实为 Windows 回收站 COM 时序 flaky（本轮 diff 仅碰 mcp_servers.json + RULES.md，零代码改动，与回收站模块无关联），非本轮回归。

| 当前回滚点 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-11-30-d | `4a5a5315598850836d42549c5c94e899b605c8ef` | sched chore 落账（RULES 别线 4 条记忆条目 + mcp 日志体积轮转每日任务）；全套 full 绿、post-green 复验通过 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-d）；远端 origin/main 已同步至 ca8c8af，本轮账本补登 commit 一并推进。

重建命令：

```
git tag -a v-baseline-2026-11-30-d 4a5a5315598850836d42549c5c94e899b605c8ef -F <msg-file>
```


## 2026-11-30 系列：当前最新回滚点升级到 e（前端 11 项出厂默认更省心 + 说明文案同步 + CHANGELOG 补登）

本轮在 commit `5fca9b021dc567386313b63737edac83944507d3`（HEAD）打命名回滚点 `v-baseline-2026-11-30-e`（**当前最新回滚点**），固化星云白泽前端本会话三笔改动：`24b6d5d` 把采样/记忆/压缩抽屉 11 个字段出厂默认调为更省心开箱值（compactPct 0→80、compactTarget 25→5、sparkFreezeN 10→30、sparkMaxBars 24→30、speedDropPct 50→80、archiveOn 默认开→关、cnThink 默认关→开、autoMemory 默认关→开、memCompactIdleSec 12→30、memActivityGraceSec 6→30；precondenseMax 出厂已=2 未改），并正当更新被新默认推翻的旧契约锁（test_mem_field_specs_parity / test_auto_memory / test_autorules_* / test_stream_intel / _archive_gate / test_ctxspark_bars / test_memory_compact / test_precondense_loopcap）；`3a0263d` 同步 drawer.sparkmax.hint「默认 24→30」与 drawer.sparkfreeze.hint「默认 10→30」两处 zh+en 旧默认说明；`5fca9b0` 把上述两笔补登进 CHANGELOG 新建的 [Unreleased] 段（中英对照）。

i18n 双语门禁 1461×2 绿；numstat==--ignore-cr-at-eol 坐实零行尾污染；8099 在线下发 i18n.js 字节==磁盘（硬刷新即生效）。全套 `tools\run_tests.py --full` 收尾复验见账本收尾流水（既有 test_shell_timeout 高负载并发 flaky 四重差分已坐实为既有非回归）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-11-30-e | `5fca9b021dc567386313b63737edac83944507d3` | 前端 11 项出厂默认更省心开箱值 + 说明文案同步 + CHANGELOG 补登；i18n 双语绿、零行尾污染 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-e）；远端 origin/main 已同步至 3a0263d，本轮 CHANGELOG/账本补登 commit 一并推进。

重建命令：

```
git tag -a v-baseline-2026-11-30-e 5fca9b021dc567386313b63737edac83944507d3 -F <msg-file>
```
## 2026-11-30 系列：当前最新回滚点升级到 f（捐助页文案/主题微调系列 + 人设框默认5行/拖拽修复 + 三笔 chore 落账）

本轮在 commit `d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10`（HEAD）打命名回滚点 `v-baseline-2026-11-30-f`（**当前最新回滚点**），固化 `v-baseline-2026-11-30-e`（5fca9b0）之后领先 15 个 commit 的一批改动：捐助页 donate.hero/story/thanks/cta 文案与拟人化（「它→他」「星星之火可以燎原」愿景段、开发阵容补全）系列 + 移除方案A深色皮肤回归主题 token 跟随暗/亮 + 强调色恢复；`c160bf8` 默认人设框默认显示 5 行并修复手动拖拽高度不被保存；三笔 chore 落账 `8bf40ca` 沉淀 3 条规则、`61a2527` 每日备份 deliver 改回默认、`d0ecb6b` gitignore 忽略运行时哨兵 .gw_opened.flag。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-f | `d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10` | 捐助页文案/主题微调系列 + 人设框默认 5 行/拖拽修复 + rules/schedule/gitignore 三笔 chore 落账 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-f）；远端 origin/main 已随本轮同步至该链。

### 重建命令（如需精确恢复当前回滚点 f）

```bash
git tag -a v-baseline-2026-11-30-f d0ecb6bfdc1a2ce7913e0879b34fee61cf373b10 -F <msg-file>
```

## 2026-11-30 系列：当前最新回滚点升级到 g（schedule__list 双管核实规则落账 + tools 死脚手架清理）

本轮在 commit `63b773d698e527c7d37a83c22c82fb685cb45b8c`（HEAD）打命名回滚点 `v-baseline-2026-11-30-g`（**当前最新回滚点**），固化 `v-baseline-2026-11-30-f`（d0ecb6b）之后的两笔纯落账/清理：`63b773d` 落账 1 条已沉淀规则（schedule__list 工具反映守护进程运行态，核实配置生效须读磁盘 json + 读 schedule__list 运行态双管，二者一致即真实生效可落账）；紧随其后 `eb225b5` 清理 tools/ 7 个零引用历史死脚手架（_autorules_gate_register / _repro_build / _repro_run / _knowledge_sched_route / _obs_anchor(.py/.txt) / _zip_web_snapshot，引用扫描已排除历史流水、零外部引用、送 Windows 回收站可还原，350 行删除）。本账本补登同时补齐此前遗漏的 `-f` 节以维持 11-30 登记日 a→g 字母连续。无前端/后端代码改动，quick 全套回归 ALL GREEN（RETURN_CODE 0）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-g | `63b773d698e527c7d37a83c22c82fb685cb45b8c` | schedule__list 双管核实规则落账（+ tools 死脚手架清理 eb225b5）；quick 全套 ALL GREEN |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-g）；远端 origin/main 已随本轮同步至该链。

### 重建命令（如需精确恢复当前回滚点 g）

```bash
git tag -a v-baseline-2026-11-30-g 63b773d698e527c7d37a83c22c82fb685cb45b8c -F <msg-file>
```
## 2026-11-30 系列：当前最新回滚点升级到 h（完整回滚点：rules 落账 + tools 死脚手架清理 + 账本补登 -f/-g 三笔成果）

本轮在 commit `cfb7fa431ced224688ff22d3563434c7b9b198d5`（HEAD）打命名回滚点 `v-baseline-2026-11-30-h`（**当前最新回滚点**），固化一个**完整回滚点**：`63b773d` 落账 schedule__list 双管核实配置生效规则（rules-only 单行记忆条目）+ `eb225b5` 清理 tools/ 7 个零引用历史死脚手架（送 Windows 回收站可还原、350 行删除）+ `cfb7fa4` 中英账本补登 `-f`/`-g` 当前回滚点节并升级两本速览 `-e -> -g`（纯文档、维持 11-30 登记日字母连续）。`-h` 较此前仅指向 rules-only 的 `v-baseline-2026-11-30-g`（63b773d）多出清理与账本补登两笔成果，是更完整的回滚点。无前端/后端代码改动；ledger 门禁 S8 全绿、quick 全套回归 ALL GREEN（RETURN_CODE 0）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-h | `cfb7fa431ced224688ff22d3563434c7b9b198d5` | 完整回滚点：rules 落账 63b773d + tools 死脚手架清理 eb225b5 + 账本补登 -f/-g 节 cfb7fa4；ledger S8 绿、quick RETURN_CODE 0 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-h）；远端 origin/main 已同步至 cfb7fa4（本登记 commit 之后，含全部上述成果）。

### 重建命令（如需精确恢复当前回滚点 h）

```bash
git tag -a v-baseline-2026-11-30-h cfb7fa431ced224688ff22d3563434c7b9b198d5 -F <msg-file>
```


## 2026-11-30 系列：当前最新回滚点升级到 i（前端编辑弹窗不再误杀生成流 + jsdom 门禁 + 回归规则落账）

本轮在 commit `96ece6a85293930ffe4b2db69f067ae748102963`（fix 本体）打命名回滚点 `v-baseline-2026-11-30-i`（**当前最新回滚点**），固化按方案A修复「编辑弹窗打开/取消不再打断正在生成的那一轮」：`96ece6a` 删除 openEditModal 中过早的 `abortStream()`（仅在确认重发 confirmEdit→editResend 时才停旧流，editResend 自身行内已 abortStream 后才截断+重生成）+ 新增 jsdom 门禁 `tests/test_edit_open_no_abort.mjs`（OPEN/CLOSE 保持 `signal.aborted=false` 且 busy 不动，仅 editResend 置 `aborted=true` 且 completion payload 以 EDITED 提示结尾、旧回复被丢弃；S1/S2 去注释后静态锁；含差分 load-bearing）+ 登记进 `tools/run_tests.py` SUITES（quick 档）；`a40e676`（HEAD）落账上轮沉淀的 2 条回归规则（toString() 源码静态锁须先按行剥离注释再匹配；判 editResend 丢弃重生成用上游 completion payload 末位 EDITED 判据、勿用 messages.length 净变化）。`-i` 较 `-h`（cfb7fa4）多出前端修复 + 门禁 + 规则落账，是当前最新回滚点。验证：jsdom 门禁 test_edit_open_no_abort 全 PASSED + 无头浏览器 harness（open/close 保持 signal.aborted=false & busy 集合；regenerate 中止且 completion payload 以 EDITED 提示结尾旧回复丢弃）+ quick 全套回归 ALL GREEN。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-i | `96ece6a85293930ffe4b2db69f067ae748102963` | 编辑弹窗打开/取消不再误杀生成流（方案A）：删 openEditModal 过早 abortStream + 新增 jsdom 门禁 test_edit_open_no_abort.mjs + 登记 run_tests（96ece6a）+ HEAD a40e676 落账 2 条回归规则；ledger S8 绿、quick ALL GREEN |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-11-30-i）；远端 origin/main 已同步至 a40e676（本登记 commit 之后，含 fix 96ece6a 与规则落账 a40e676 全部成果）。

### 重建命令（如需精确恢复当前回滚点 i）

```bash
git tag -a v-baseline-2026-11-30-i 96ece6a85293930ffe4b2db69f067ae748102963 -F <msg-file>
```


## 2026-11-30 系列（续）：v-baseline-2026-11-30-j（争用自动续跑走压缩 + 独立熔断配额字段，全套绿）

本节登记 `v-baseline-2026-11-30-j`。它在 commit `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9`（fix 本体 `feat 争用改走压缩`）上打命名回滚点，固化「方案A：context_contention 自动续跑从立即 send 改为 compactConversation」（注：争用熔断配额拆为独立抽屉字段 contentionMax 是其后续 commit 014fce9，未单列 baseline tag）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-j | `5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9` | 争用自动续跑走压缩：maybeAutoResume 加 context_contention 子道（compact 非 send）+ contentionChain 熔断 + test_contention_lane.mjs 差分门禁 |

**是否已在远端**：本地 tag、按惯例未推（`ls-remote` 为空 refs/tags/v-baseline-2026-11-30-j）。

**注意时序**：本 tag 命名日期为 2026-11-30，但其 commit/DAG 时序晚于下方「2026-12-01 系列」（它是 f8a4535=12-01-b 的后代），故按账本「章节按 tag 命名日期归组」的惯例登记于本节（11-30 系列），但**它是当前最新回滚点**（见上方速览首行）。

### 重建命令（如需精确恢复当前回滚点 j）

```bash
git tag -a v-baseline-2026-11-30-j 5abb1aaf128da878a8ecbe33b50a6b75d2fcabd9 -F <msg-file>
```


## 2026-11-30 系列（续）：当前最新回滚点升级到 k（看门狗重启 8099 新控制台默认最小化，全套绿）

本节登记 `v-baseline-2026-11-30-k`。它在 commit `f71b1dacb113343546de084d9a3edb58fe10b4aa`（fix 本体 `feat 看门狗重启 8099 时新控制台窗口默认最小化`）上打命名回滚点，固化「看门狗 win32 重启 8099 弹出的新命令行窗口默认最小化、不再抢焦点」：gw_watchdog.py 的 launch() win32 分支配 STARTUPINFO.STARTF_USESHOWWINDOW + wShowWindow=SW_SHOWMINIMIZED(2)，保留 CREATE_NEW_CONSOLE 使网关独立于看门狗不被带倒。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-11-30-k | `f71b1dacb113343546de084d9a3edb58fe10b4aa` | 看门狗重启 8099 新控制台最小化：launch() win32 配 STARTUPINFO STARTF_USESHOWWINDOW + SW_SHOWMINIMIZED(2)；运行时实测 Popen 参数合法（进程正常起 rc=0）；W1-W5 + quick 全套 ALL GREEN；.sh 经读实确认 POSIX 走 start_new_session 无窗口无需改 |

**是否已在远端**：本地 tag、按惯例未推（`ls-remote` 为空 refs/tags/v-baseline-2026-11-30-k）。

**注意时序**：本 tag 命名日期为 2026-11-30，但其 commit/DAG 时序晚于「2026-12-01 系列」（它是 5abb1aa=11-30-j、f8a4535=12-01-b 的后代，即本轮 HEAD），故按「章节按 tag 命名日期归组」登记于本节（11-30 系列），但**它是当前最新回滚点**（见上方速览首行）。

### 重建命令（如需精确恢复当前回滚点 k）

```bash
git tag -a v-baseline-2026-11-30-k f71b1dacb113343546de084d9a3edb58fe10b4aa -F <msg-file>
```


## 2026-12-01 系列：当前最新回滚点升级到 a（弹窗关闭按钮 > 统一改 X + a11y 锁更新）

本轮在 commit `2166d085d0fd0985799b50680bff133c4b068cd3`（fix 本体）打命名回滚点 `v-baseline-2026-12-01-a`（**当前最新回滚点**），固化「11 处弹窗右上角关闭按钮由 i-chevron 统一改为 sprite 现成 i-close（X）」：index.html 11 关闭钮 i-chevron→i-close；收起类按钮（sidebar-collapse/inspector-collapse 等）保留 chevron 靠旋转表意；连带 test_group_card_jsdom.mjs a11y 锁语义由「关闭钮必须 #i-chevron」正当更新为「必须 #i-close」（仍 load-bearing，防缺失 id / 防回退成 chevron）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-a | `2166d085d0fd0985799b50680bff133c4b068cd3` | 弹窗关闭按钮统一 X：index.html 11 处 i-chevron→i-close + test_group_card a11y 锁正当更新为 #i-close；全套 --full ALL GREEN（含 post-green checkout -i 复验）；baseline tag -a 仅本地不推、E/F 双盘 bundle 兜底（bundle 含本 tag）；后续 HEAD 2e8f54f 落账 RULES.md 别线条目（弹窗 i-close 铁律） |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-12-01-a）；origin/main 已同步至 2e8f54f（含 fix 2166d08 与 RULES 落账 2e8f54f）。

### 重建命令（如需精确恢复当前回滚点 a）

```bash
git tag -a v-baseline-2026-12-01-a 2166d085d0fd0985799b50680bff133c4b068cd3 -F <msg-file>
```


## 2026-12-01 系列（续）：当前最新回滚点升级到 b（垃圾回收出厂默认值升级：保留期 72→1 小时前 + 类别默认 4→7 全勾）

本轮在 commit `f8a4535e9a5e2709da964b44b60f013980048f14`（feat 本体）打命名回滚点 `v-baseline-2026-12-01-b`（**当前最新回滚点**），固化「垃圾回收（debug 页 recycle 卡）出厂默认值升级」：保留期 72→1 小时前（index.html `<option value="1" selected>` + app.js populateRecycleControls/recycleRetentionH 两处兜底 72→1）；类别默认勾选 4→7 全勾（index.html 给 run_logs/dir_logs/tool_log 加 checked）；类别标题文案"默认4项/4 by default"→"默认7项/7 by default"（i18n recycle.category 中英各一处）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-b | `f8a4535e9a5e2709da964b44b60f013980048f14` | 垃圾回收出厂默认升级：保留期 72→1 小时 + 类别 4→7 全勾 + i18n 文案同步（中英各一处）；node --check 绿、i18n 1461×2 绿、--full 含 post-green checkout -b 复验 WORKING ROLLBACK POINT；baseline tag -b 仅本地不推、E/F 双盘 bundle 兜底（bundle 含本 tag） |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 为空 refs/tags/v-baseline-2026-12-01-b）；origin/main 已同步至本轮账本登记 commit（含 fix f8a4535 与本账本补登）。

### 重建命令（如需精确恢复当前回滚点 b）

```bash
git tag -a v-baseline-2026-12-01-b f8a4535e9a5e2709da964b44b60f013980048f14 -F <msg-file>
```



## 2026-12-01 系列（续）：当前最新回滚点升级到 c（状态语义 token 文档补登：tokens.css 顶部注释 + DESIGN §8，全套 --full 含真浏览器 e2e 绿）

本轮在 commit `a90d8d17b47e185097f1037f9e3662e1e63d4325`（纯文档补登，commit a90d8d1）打命名回滚点 `v-baseline-2026-12-01-c`（**当前最新回滚点**），固化「状态语义裸 hex 抽 token、双主题单一真源」的文档补登：为 commit cb9f2d0（tag v-baseline-2026-11-30-m）引入的三族语义状态 token 补齐说明——tokens.css 顶部总注释逐族登记语义、DESIGN.md 新增 §8 记录「状态语义色从裸 hex 抽 token、双主题单一真源」的背景/决策/实测/锁/代价。三族 = --st-avoid/--st-avoid-tint/--st-avoid-ink（next-step 建议条「不推荐」红档：浅底 #d42a10 深红 / 暗底 #ff4326 亮红，随主题自动切换，ink=实心 chip 上的白字）、--st-wf-queue/-think/-gen/-tool/-tail（单轮耗时瀑布图分段色，两主题同值、中等饱和度两底皆可读）、--st-proposal-warn（决策卡「待拍板」警示徽章，琥珀 #e0a23b 独立于橙 --st-warn）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-c | `a90d8d17b47e185097f1037f9e3662e1e63d4325` | 状态语义 token 文档补登：tokens.css 顶部注释逐族登记 + DESIGN §8；本轮全套 --full 回归（含真浏览器 e2e）ALL GREEN、post-green 复验 -m→cb9f2d0 WORKING ROLLBACK POINT、bundle 固化最终 HEAD a90d8d1 进 E/F 双盘（含 tag -m，双盘 14 份集合一致）；numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -c 仅本地不推、E/F 双盘 bundle 兜底（bundle 含本 tag） |

**是否已在远端**：本地 tag、按惯例未推（ls-remote 实测为空 refs/tags/v-baseline-2026-12-01-c）；origin/main 已同步至本轮账本登记 commit（含 fix cb9f2d0 + doc a90d8d1 + 本账本补登）。

### 重建命令（如需精确恢复命名回滚点 c）

```bash
git tag -a v-baseline-2026-12-01-c a90d8d17b47e185097f1037f9e3662e1e63d4325 -F <msg-file>
```

## 2026-12-01 系列（续）：当前最新回滚点升级到 d（账本补登 -c 的文档提交 cc3d8af，纯文档）

本轮在 commit `cc3d8afc4f8197ed8771a096d8fc067f501d16e8`（纯文档：仅向中英账本追加 `-c` 当前回滚点节并同步两本速览，无代码改动）打命名回滚点 `v-baseline-2026-12-01-d`（**当时最新回滚点**），固化「状态语义 token 文档补登的账本登记提交」这一一致点，作为其后 `-e` 的直接父提交回滚锚。纯文档；`ledger_tag_parity` S8 门禁 ALL GREEN、quick 全套回归 ALL GREEN（RETURN_CODE 0）；numstat==--ignore-cr-at-eol 零行尾污染。`-d` 按 baseline 惯例本地保留不推、E/F 双盘 bundle 兜底。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-d | `cc3d8afc4f8197ed8771a096d8fc067f501d16e8` | 账本补登 -c 当前回滚点节的纯文档提交（cc3d8af，-e 的直接父）；ledger S8 门禁 + quick 全套 ALL GREEN；baseline tag -d 仅本地不推、E/F 双盘 bundle 兜底（bundle 含本 tag） |

**是否已在远端**：本地 tag、按惯例未推（baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 重建命令（如需精确恢复命名回滚点 d）

```bash
git tag -a v-baseline-2026-12-01-d cc3d8afc4f8197ed8771a096d8fc067f501d16e8 -F <msg-file>
```

## 2026-12-01 系列（续）：当前最新回滚点升级到 e（README 架构取舍小节加「数据来源」脚注并校准工具面数字到探针值，纯文档）

本轮在 commit `5290a1332df723b7244c95376be36f8928c98377`（HEAD，纯文档）打命名回滚点 `v-baseline-2026-12-01-e`（**当前最新回滚点**），固化「README 架构取舍小节补「数据来源」脚注 + 把工具面数字校准到探针实测值」：README 在架构取舍处新增脚注标注工具/数字来源，并将文中描述的工具数量对齐到探针脚本实测的工具面数字（探针脚本落 tools/ 下、跑一次输出当前注册工具总数）。纯文档；无代码 / 回归范围变更。`-e` 按 baseline 惯例本地保留不推、E/F 双盘 bundle 兜底。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-e | `5290a1332df723b7244c95376be36f8928c98377` | README 架构取舍小节「数据来源」脚注 + 工具面数字校准到探针值（纯文档，本轮 HEAD）；baseline tag -e 仅本地不推、E/F 双盘 bundle 兜底（bundle 含本 tag） |

**是否已在远端**：本地 tag、按惯例未推（baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 重建命令（如需精确恢复命名回滚点 e）

```bash
git tag -a v-baseline-2026-12-01-e 5290a1332df723b7244c95376be36f8928c98377 -F <msg-file>
```

## 2026-12-01 系列（续）：当前最新回滚点升级到 f（外部模型密钥托管闭环：api_key_file 间接引用 + merge 保 key 不被 UI 擦除 + deepseek 真实 1M）

本轮在 commit `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435`（HEAD，fix(models): merge() must preserve api_key_file; restore it + e2e verify key chain）打命名回滚点 `v-baseline-2026-12-01-f`（**当前最新回滚点**），固化「外部模型 API 密钥永不进 git/远端」这套托管机制端到端可用：

- `serve/model_registry.py`：`api_key_file` 间接引用——`load()` 时按该字段从 gitignored 的 `Nebula-agent/.Nebula-secrets/deepseek-flash.key` 读密钥进内存、回填 `api_key`，四处下游零改动；`normalize/save` 只认路径、明文只活在内存不落盘；`public()` 仍只暴露 `api_key_set`。`merge()` 修复：浏览器 UI 保存时不回传 api_key_file/api_key，须与 api_key 同构地保留 existing 存量值，否则任意一次网页编辑即静默丢 key（上轮 commit 后该字段即被网关的一次 UI save 擦除，本缺陷的 load-bearing 修复）。
- `config/models.json`：deepseek-flash 明文 sk- → `api_key_file` 路径；密钥本体落 gitignored 目录、永不进 git（secret_scan 全绿）。保留主人手填真实 `context_window=1024000`（DeepSeek 官方 1M）。
- `tests/test_models_ctx_window.mjs`：P1 收窄到仅 47831 base_url 的 custom 池（方案A，主人拍板），真实异源云端模型不被硬锁 131072、改由 P4 守（声明 context_window 即可）；含 load-bearing 差分。
- `README(.en).md`：新增「模型密钥不进远端」双语安全章节 + 把密钥特性句指向它。

实测：真实 8099 路由 `/api/models/test` 与 `/models/test` 均 HTTP200 `ok:true connected; 2 model(s)`（即网页 UI「测试连接」按钮背后的同一 `probe()`）；secret_scan 全绿；models_ctx_window 全绿；全套回归 ALL GREEN。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-f | `35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435` | 外部模型密钥托管闭环：api_key_file 间接引用 + merge 保 key 不被 UI 擦除 + deepseek 真实 1M（方案A）+ README 双语章节；baseline tag -f 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 重建命令（如需精确恢复命名回滚点 f）

```bash
git tag -a v-baseline-2026-12-01-f 35f0e7cbb4c20e1eb5c57f0240bc64e9ff971435 -F <msg-file>
```

## 2026-12-01 系列（续）：当前最新回滚点升级到 g（模型编辑器上下文窗口 GPU 自动探测提示 + api_key_file 对称 merge + CONTRIBUTING §3.6 + RULES 落账）

本轮在 commit `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02`（HEAD，chore(rules): land 5 cross-workline RULES entries；打 tag 时下指令快照 HEAD 为 40a9c99，本 tag 落 2c675e5 使回滚点含 RULES 落账为最新）打命名回滚点 `v-baseline-2026-12-01-g`（**当前最新回滚点**），固化「模型编辑器上下文窗口按显卡自动探测」这套提示端到端可用：

- 模型编辑器 context 提示：`kind=local` 且 base_url 为空的本地自连条目，context 留空时 `#mf-ctx-hint` 显示「本地引擎的上下文窗口留空即可：网关会在运行时自动探测引擎的真实 n_ctx、按你的显卡适配」，placeholder 同步「留空 = 自动探测引擎真实 n_ctx（跟随你的显卡），显存更大可手填更大值」；custom/external 端点仍显示「由端点决定」（decoy 反向证 load-bearing）。新增 i18n 键 `ctx.local.tip`、`key.file.tip` 中英各就位。
- `serve/model_registry.py`：`merge()` 与 api_key 同构保留 api_key_file 存量值——浏览器 public 视图不回传该字段，须同 api_key 一样从 existing 存量回填，否则任意一次网页保存即静默丢 key（http_server 调 merge 时 existing 必传整 doc 含 models 列表，而非单 entry）。
- `CONTRIBUTING.md` §3.6 + 别线 5 条已沉淀未 commit 的有效 RULES 记忆条目整批独立 chore 落账（test-runner wrapper 约定、api_key_file 间接引用、ctx-window 门禁分工、merge 对称、门禁分工）。

实测：浏览器真渲染（真实 i18n 文案、逐字复刻 syncModelKind 分支）PASS——local-self 未报态 hint 真显示自动探测文案、custom 端点显示「由端点决定」、新键 dictOK=true；quick 全套回归 ALL GREEN（含新增 test_model_switcher T13）；提交前 numstat==--ignore-cr-at-eol 零行尾污染逐一坐实。依赖编排：先 RULES chore 落账使 HEAD 前进 → push 含新 HEAD（origin/main 0 0）→ 浏览器实测取证 → tag 落最新 HEAD（让 tag message 据实写「已实测」）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-g | `2c675e5fa5a178a77d4e7a05c0ffea84a7003f02` | 模型编辑器 context GPU 自动探测提示 + merge 对称保 api_key_file + CONTRIBUTING §3.6 + 5 条 RULES 落账；baseline tag -g 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 重建命令（如需精确恢复命名回滚点 g）

```bash
git tag -a v-baseline-2026-12-01-g 2c675e5fa5a178a77d4e7a05c0ffea84a7003f02 -F <msg-file>
```

## 2026-12-01 系列（续）：账本登记点本身命名作回滚点 h（指向登记 -g 的 commit e4f471f；仿 -c 惯例）

本轮给「账本登记点 commit 本身」补打命名回滚点 `v-baseline-2026-12-01-h`，指向 commit `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8`——即上一笔登记 `-g` 的账本 commit `e4f471f`（`docs(ledger): register v-baseline-2026-12-01-g as current rollback point`）。沿用 11-25 `-c`「登记 -b 的 commit ea2d93d 本身命名作 -c」与 11-24 `-g`「账本登记点本身命名作回滚点」惯例，让账本登记点本身也成为命名回滚点。本 `-h` 登记 commit（追加本节 + 上方速览 -h 行的这笔提交）自身是 `-h` 的下一代、按惯例未命名，留作下一个 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-h | `e4f471f7b4dd5c64c39ce3f079f45828f0d986a8` | 账本登记 `-g` 的 commit e4f471f 本身命名作回滚点（仿 11-25 -c / 11-24 -g 惯例）；baseline tag -h 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮补登连锁的完整编排（固化进重建说明，供日后复刻）

本轮（及同类「账本登记点本身命名作回滚点」补登）的完整编排链路如下，复刻时照此顺序：

1. **账本 commit 让 HEAD 前进**：先写账本（速览升级为最新 tag + 追加独立节含 deref + 重建命令），精确 `git add` 两本账本，核对 `git diff --cached --numstat == git diff --cached --ignore-cr-at-eol --numstat`（零行尾污染）后 `git commit -F <UTF-8 msg>`。此 commit 令 HEAD 前进一笔（纯文档登记）。
2. **push main**：先 `git fetch` 坐实 `origin/main...HEAD = 0 1`（behind 0 纯快进），`git push origin main`，再 `0 0` 对齐。账本登记 commit 进远端 main。
3. **重 bundle 固化含账本 commit 的最终权威 HEAD**：跑 `python Nebula-agent\tools\backup_precheck.py`（fetch + 0 0 无分叉）→ `python tools\backup-bundle.py --keep 14`。`--all` 天然含命名回滚点 tag pointer，bundle 的权威 HEAD = 含账本 commit 的新 HEAD（**不是**停在补登前），E/F 双盘 clone 演练复现 + 逐文件 keep-14 修剪。
4. **ledger S8 转绿坐实**：补登后单跑 `python -X utf8 tests\test_ledger_tag_parity.py`，其 S8「真实仓库自举」须 `rc=0 ALL GREEN`（锁已登记日内连续、deref 全符、中英集合一致）。
5. **回滚点 tag 落最新 HEAD 之前**：因 `-h` 指向的是已 push 的 `e4f471f`（HEAD 当时即 e4f471f，无需先于账本 commit 前进），直接 `git tag -a v-baseline-2026-12-01-h e4f471f7b4dd5c64c39ce3f079f45828f0d986a8 -F <msg-file>`（-F 传 UTF-8 文件，中文 message 勿内联转义）。tag 仅本地不推，由 E/F 双盘 bundle 兜底。
6. **收尾对账**：脚手架送 Windows 回收站（`Shell.Application.Namespace(10).MoveHere`），`git status` 转 clean、`origin/main...HEAD = 0 0`。

### 重建命令（如需精确恢复命名回滚点 h）

```bash
git tag -a v-baseline-2026-12-01-h e4f471f7b4dd5c64c39ce3f079f45828f0d986a8 -F <msg-file>
```

## 2026-12-01 系列（续）：账本登记点本身命名作回滚点 i（指向登记 -h 的 commit 295298e；仿 -h 惯例）

本轮给「账本登记点 commit 本身」补打命名回滚点 `v-baseline-2026-12-01-i`，指向 commit `295298eae2a40c2c1f26604a8e34ec70d62b1052`——即上一笔登记 `-h` 的账本 commit `295298e`（`docs(ledger): register v-baseline-2026-12-01-h + fix -g speedline commit placeholder`）。沿用本轮 `-h`「登记 `-g` 的 commit e4f471f 本身命名作 -h」与 11-25 `-c`、11-24 `-g` 惯例，让账本登记点本身也成为命名回滚点。本 `-i` 登记 commit（追加本节 + 上方速览 -i 行的这笔提交）自身是 `-i` 的下一代、按惯例未命名，留作下一个 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-i | `295298eae2a40c2c1f26604a8e34ec70d62b1052` | 账本登记 `-h` 的 commit 295298e 本身命名作回滚点（仿 -h / 11-25 -c / 11-24 -g 惯例）；baseline tag -i 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实（纯文档登记，不改码）

`-i` 于上一轮已打在 `295298e`，本轮仅将其补登进本账本（速览 + 独立节）。实测证据：全套 `run_tests.py --full` 跑出 `REGRESSION: ALL GREEN` 且 post-green 钩子 checkout 最新 tag `-i` 复验 → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`（坐实 `-i` 是真回滚点、账本纯文档改动零破坏）；ledger S8 真实仓库自举 rc=0；tag 链 `v-baseline-2026-12-01-a..i` 九个连续无断层。

### 重建命令（如需精确恢复命名回滚点 i）

```bash
git tag -a v-baseline-2026-12-01-i 295298eae2a40c2c1f26604a8e34ec70d62b1052 -F <msg-file>
```

## 2026-12-01 系列（续）：固化本轮 README+MEMORY-GUIDE 跨平台文档改动，命名回滚点 j（指向功能 commit 8cbfa75）

本轮给功能 HEAD `8cbfa75`（`docs(readme+memory-guide): 第3步消歧 .bat vs 环境变量 + 记忆库 POSIX 路径说明`）补打命名回滚点 `v-baseline-2026-12-01-j`。这是本轮三项拍板里「跑 full 坐实纯文档零破坏 + 打 baseline tag 固化本轮 README 改动」的落地点：本轮两项纯文档改动（README 开始使用第3步明确 Linux/macOS 不改 .bat 改用环境变量、MEMORY-GUIDE 第6节补记忆库 POSIX 路径说明）中英对称各改。本 `-j` 登记 commit（追加本节 + 上方速览 -j 行的这笔提交）自身是 `-j` 的下一代、按惯例未命名，留作下一个 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-j | `8cbfa757a87d29f3007188a5040640e290dfcacf` | 固化本轮 README 第3步消歧 + MEMORY-GUIDE 记忆库 POSIX 路径说明（中英对称、纯文档）；baseline tag -j 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实（纯文档登记，不改码）

`-j` 于上一轮已打在 `8cbfa75`，本轮仅将其补登进本账本（速览 + 独立节）。实测证据：全套 `run_tests.py --full` 跑出 `REGRESSION: ALL GREEN` 且 post-green 钩子 checkout 最新 tag `-j` 复验 → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`（坐实 `-j` 是真回滚点、账本纯文档改动零破坏）；ledger S8 真实仓库自举 rc=0；tag 链 `v-baseline-2026-12-01-a..j` 十个连续无断层。本轮另含 E/F 双盘 bundle 补跑固化含 `-j` 的最终权威 HEAD，并 ls-remote 探针坐实 `-j` 在两盘 bundle 内。

### 重建命令（如需精确恢复命名回滚点 j）

```bash
git tag -a v-baseline-2026-12-01-j 8cbfa757a87d29f3007188a5040640e290dfcacf -F <msg-file>
```

## 2026-12-01 系列（续）：账本滞后补齐——登记已存在的回滚点 k（test(cremator) 折叠账本面板+e2e还原串联门禁，指向 commit d9c2bed）

本轮给 git 上**早已存在、但账本此前滞后未登记**的回滚点 `v-baseline-2026-12-01-k` 补登入账本。`-k` 指向功能 commit `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b`（`test(cremator): 固化「折叠账本面板+e2e还原」为串联门禁`，ci 2026-12-01 11:35），是固化 CREMATOR 折叠账本面板与 e2e 还原为串联门禁的回滚点。补登它纯属补齐账本对 git 现存 tag 的滞后（账本此前停在 `-j`、git 已造出 `-k`），**未新造 tag**。之所以本轮必须补登：下一节登记的 `-l` 把登记字母区间推到 `[a,l]`，若 `-k` 仍缺登记，git 真实存在的 `-k` 会落进该区间却未登记，触发 ledger S8 断层——补登 `-k` 是让 12-01 日登记链 `a..l` 连续的技术必需。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-k | `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b` | 补齐账本滞后：登记 git 已存在的回滚点 `-k`（test(cremator) 折叠账本面板+e2e还原串联门禁，指向 d9c2bed）；baseline tag -k 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实（纯文档登记，不改码）

`-k` 早已打在 `d9c2bed`（test(cremator) 串联门禁 commit），本轮仅补登进本账本（独立节，含表格行）。实测证据：`git rev-list -n1 v-baseline-2026-12-01-k` = `d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b` 坐实 deref；补登后 ledger S8 真实仓库自举 rc=0、12-01 日登记链 `a..l` 连续无断层。

### 重建命令（如需精确恢复命名回滚点 k）

```bash
git tag -a v-baseline-2026-12-01-k d9c2beda96e20bfb636cbdec5bbf05ebd3091b4b -F <msg-file>
```

## 2026-12-01 系列（续）：固化本轮 --no-db 迁移弹窗提示 + README 双语迁移节，命名回滚点 l（指向功能 commit 224e385）

本轮给功能 HEAD `224e38549c343a0672d007566d7098dce992616d`（`feat(migrate): surface the --no-db rebuild hint in the completion popup + README`，即 `224e385`）补打命名回滚点 `v-baseline-2026-12-01-l`。这是本轮三项拍板里「打 baseline tag 固化本轮权威 HEAD + E/F 双盘 bundle」的落地点：本轮改动为「修 migrate_export.py 完成弹窗里 `--no-db` 重建话术的死代码 bug（改用 `_notify_done` 真参数 `no_db` 承载、body 末尾追加中文『重建语义索引』话术）+ README/README.en.md 中英对称新增『迁移到新机器』章节文档化 `--no-db` 用法与重建话术」。运行时差分实测：`no_db=True` 弹窗含「重建语义索引/未含语义索引库」、`no_db=False` 不含、基础 body 两态完好（load-bearing）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-l | `224e38549c343a0672d007566d7098dce992616d` | 固化本轮 --no-db 完成弹窗中文重建话术（修死代码 bug）+ README 双语「迁移到新机器」章节；baseline tag -l 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实

`-l` 打在本轮功能 HEAD `224e385`（已 push 的权威 commit、与 origin/main 一致）。实测证据：`git rev-list -n1 v-baseline-2026-12-01-l` = `224e38549c343a0672d007566d7098dce992616d` 坐实 deref；E/F 双盘 bundle `星云白泽-bundle-20261201-231955` 各 clone 演练 tag-count 167（含 `-l`）+ ls-remote 探针坐实 `-l` 在两盘 bundle 内（tag 对象 sha `a3a61d59`）；migrate_export.py 弹窗话术运行时差分实测 ALL GREEN；README 双语章节纯 LF 零行尾污染。

### 重建命令（如需精确恢复命名回滚点 l）

```bash
git tag -a v-baseline-2026-12-01-l 224e38549c343a0672d007566d7098dce992616d -F <msg-file>
```

## 2026-12-02 系列：当前最新回滚点升级到 a（CREMATOR 风格上下文减法三层 + /api/ledger + 消费者面板）

本轮给功能 HEAD `3cebed1`（含 6 个 commit `3603bbb`..`3cebed1`：工具结果减法开关+阈值 / 失败搜索封存 / 可逆折叠账本后端端点 / 前端 producer / 前端 consumer 面板 / 中英设计文档）补打命名回滚点 `v-baseline-2026-12-02-a`。这是本轮三项拍板里「打本地 baseline tag 固化回滚点」的落地点；本 `-a` 登记 commit（追加本节 + 上方速览 -a 行）自身是 `-a` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-a | `3cebed1dfc430b1a97dabe1915cffde942966358` | CREMATOR 风格上下文减法三层（去重/封存/可逆账本）+ 后端 /api/ledger + 消费者还原面板 + 中英设计文档；baseline tag -a 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实

`-a` 于上一轮已打在 `3cebed1`，本轮仅将其补登进本账本（速览 + 独立节）。实测证据：全套 `run_tests.py --full` 跑出 `REGRESSION: ALL GREEN`（rc=0，含本轮 5 个新登记门禁 seal/dedupe/fold_ledger/ledger_mgr/ledger_endpoint 的 PASS 行均现身）且 post-green 钩子 checkout 最新 tag `-a` 复验 → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`；运行 8099 实测 `GET /api/ledger?n=3` → HTTP 200 `{"entries":[],"count":0}`（非 404）坐实重启后新路由已加载；前端纯函数（dedupe/seal/renderLedgerManager）为 wire 组装层静态读盘即生效；本轮另含 E/F 双盘 bundle 固化含 `-a` 的最终权威 HEAD，并 ls-remote 探针坐实 `-a` 在两盘 bundle 内；tag 链 `v-baseline-2026-12-02-a` 单 tag（覆盖窗 [a..a]）无断层。

### 重建命令（如需精确恢复命名回滚点 a）

```bash
git tag -a v-baseline-2026-12-02-a 3cebed1dfc430b1a97dabe1915cffde942966358 -F <msg-file>
```

## 2026-12-02 系列（续）：当前最新回滚点升级到 b（CREMATOR 三层上下文折叠落账：后端折叠镜像 + 账本累计节省 + hygiene 真处理，全套绿）

本轮把功能 HEAD `60b3f90`（一笔 commit 固化 CREMATOR 后端镜像/账本累计节省面板/卫生真处理三处成果）命名为命名回滚点 `v-baseline-2026-12-02-b`（仿 `-a` 指向功能 HEAD 的模式）。这是本轮三项拍板里「打本地 baseline tag + 双盘 bundle 固化」的落地点；本 `-b` 登记 commit（追加本节 + 上方速览 -b 行）自身是 `-b` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-b | `60b3f900c2906b93e48f133cb5cad8480d34a071` | CREMATOR 三层上下文折叠落账：loop.py 后端 wire-copy 可逆折叠镜像 + http_server._api_ledger 按 id tail-wins 去重累计节省面板 + hygiene 真处理消 swallow（基线 http_server 诚实降回 30）；baseline tag -b 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮坐实事实（纯文档登记，不改码）

`-b` 于上一轮已打在 `60b3f90`，本轮仅将其补登进本账本（速览 + 独立节）。实测证据：push origin main 快进 `be8ff25`→`60b3f90` 后 refetch 坐实 `origin/main...HEAD = 0 0`；全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`（含本轮 hygiene 真处理后 test_code_hygiene 转 `stub_files=1 swallow_files=15`）；ledger S8 真实仓库自举 rc=0 ALL GREEN；E/F 双盘 bundle `星云白泽-bundle-20261201-133837.bundle` 各自 SHA/1136 commits/158 tags/main 可达全 OK，`git ls-remote <bundle> refs/tags/v-baseline-2026-12-02-b` 两盘均返 `bfab7ff…` 坐实 `-b` 确在两盘 bundle 内；numstat==--ignore-cr-at-eol 零行尾污染；tag 链 `v-baseline-2026-12-02-a..b` 两字母连续无断层。

### 重建命令（如需精确恢复命名回滚点 b）

```bash
git tag -a v-baseline-2026-12-02-b 60b3f900c2906b93e48f133cb5cad8480d34a071 -F <msg-file>
```

## 2026-12-02 系列（续）：当前最新回滚点升级到 c（「账本登记 -b 的 commit 本身」命名作回滚点，仿 -h/-i/12-01-c）

本轮给「账本登记 commit 本身」补打命名回滚点 `v-baseline-2026-12-02-c`，指向 commit `6b99f4f76cd7c2bb475441f5790d6e401b320a50`——即上一笔登记 `-b` 的账本 commit（`docs(ledger): register v-baseline-2026-12-02-b as current rollback point`）本身（仿 `-h`/`-i`/12-01-c 惯例：把登记上一个 tag 的那笔账本 commit 命名作回滚点）。本 `-c` 登记 commit（追加本节 + 上方速览 -c 行）自身是 `-c` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-c | `6b99f4f76cd7c2bb475441f5790d6e401b320a50` | 「账本登记 -b 的 commit 本身」命名作回滚点（6b99f4f = 登记 -b 的账本 commit，仿 -h/-i/12-01-c）；baseline tag -c 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实（doc-only registration, no code change）

`-c` 于上一轮已打在 `6b99f4f`（即登记 `-b` 的账本 commit），本轮仅将其补登进本账本（速览 + 独立节）。实测证据：全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`（HEAD `6b99f4f` 纯文档补登零破坏、test_code_hygiene `stub_files=1 swallow_files=15` 在基线内）；ledger S8 真实仓库自举 rc=0 ALL GREEN（坐实 a..c 登记范围连续、deref 全符、中英集合一致）；E/F 双盘 bundle `星云白泽-bundle-20261201-135606.bundle` 各自 SHA/1137 commits/159 tags/main 可达全 OK，`git ls-remote <bundle> refs/tags/v-baseline-2026-12-02-c` 两盘均返 `aa1d09e…` 坐实 `-c` 确在两盘 bundle 内；numstat==--ignore-cr-at-eol 零行尾污染；tag 链 `v-baseline-2026-12-02-a..b..c` 三字母连续无断层。

### 重建命令（如需精确恢复命名回滚点 c）

```bash
git tag -a v-baseline-2026-12-02-c 6b99f4f76cd7c2bb475441f5790d6e401b320a50 -F <msg-file>
```

## 2026-12-02 系列（续）：当前最新回滚点升级到 d（dedupeBar 出厂默认 384 + 表驱动 12 字段三边对账门禁）

本轮给功能 HEAD `edf714003009d8bff5fc9ea48ac7c6a9941da50d`（`edf7140`，含本轮全部 5 笔改动：dedupeBar 折叠阈值出厂默认 512→**384** 五处同步改 + defaultsVersion 1→2 migrate 升级 + sparkFreeze/sparkMax 的 index.html 无-JS 兜底残留旧值 10/24→30 修正 + 新增表驱动只读门禁 `tests/test_default_hint_parity.mjs`（12 字段逐边对账、DECOY 证 load-bearing）+ `docs/context-subtraction-cremator.md(.en.md)` 各 2 处 dedupeBar 512→384 补修 + CHANGELOG 补登）打命名回滚点 `v-baseline-2026-12-02-d`，固化本轮三项拍板里「打 baseline tag 固化回滚点」的落地点。本 `-d` 登记 commit（追加本节 + 上方速览 -d 行）自身是 `-d` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-d | `edf714003009d8bff5fc9ea48ac7c6a9941da50d` | dedupeBar 出厂默认降到性价比甜点 384（主人评测甜点值）+ 表驱动 12 字段「默认数字×说明文案」三边对账门禁（DEFAULTS==i18n「默认N/defaultN」==index 无-JS兜底==input value= 逐边一致，DECOY 篡改证 load-bearing）+ spark 兜底对齐 + docs 512→384 补修 + CHANGELOG 补登；全套 --quick ALL GREEN（含新门禁 50 pass 0 fail）、numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -d 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-d` 打在本轮功能 HEAD `edf714003009d8bff5fc9ea48ac7c6a9941da50d`。实测证据：全套 `run_tests.py --quick` 跑出 `REGRESSION: ALL GREEN`（含新登记 `tests/test_default_hint_parity.mjs` 50 pass 0 fail、0.055s 归 QUICK 主区）；ledger S8 真实仓库自举 rc=0 ALL GREEN（坐实 12-02 登记范围 a..d 连续、deref 全符、中英集合一致）；numstat==--ignore-cr-at-eol 零行尾污染；push 后 `origin/main...HEAD = 0 0`；E/F 双盘 bundle 兜底含 `-d`。

### 重建命令（如需精确恢复命名回滚点 d）

```bash
git tag -a v-baseline-2026-12-02-d edf714003009d8bff5fc9ea48ac7c6a9941da50d -F <msg-file>
```

## 2026-12-02 系列（续）：当前最新回滚点升级到 e（test_default_hint_parity 第三轮扩面至 67 断言）

本轮给功能 HEAD `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc`（`93d4c5f`，`test(drawer): 扩 test_default_hint_parity 至 67 断言`）打命名回滚点 `v-baseline-2026-12-02-e`（仿 12-02-a→3cebed1「功能 commit 命名作回滚点」：固化三边对账门禁第三轮扩面——表驱动 SPECS 追加 memCompactIdleSec/memActivityGraceSec（MEM_FIELD_SPECS def:30、写死数字在 drawer.memidle/memidle2.range、input value=30）与 answerFloor（DEFAULTS 字符串默认 "16384"）+ 补 autoresumeMax.hint/csbudget.range/ctxRefBudget.range 三条此前漏锁边 + defNum 新增带引号字符串数字分支解 answerFloor:"16384"；主人例举的 browserMaxBytes 经侦察在本仓不存在故据实未纳入）。本 `-e` 登记 commit（追加本节 + 上方速览 -e 行）自身是 `-e` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-e | `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc` | test_default_hint_parity 三边对账门禁第三轮扩面至 67 断言（SPECS 追加 memCompactIdleSec/memActivityGraceSec/answerFloor + 补 autoresumeMax.hint/csbudget.range/ctxRefBudget.range 三漏锁边 + defNum 带引号数字分支）；全套 --quick ALL GREEN（门禁 67 pass 0 fail）、numstat==--ignore-cr-at-eol 零行尾污染；baseline tag -e 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-e` 打在本轮功能 HEAD `93d4c5f10152cca6f09a21d03b1dfe906e67ffdc`。实测证据：门禁 `tests/test_default_hint_parity.mjs` 跑出 `67 passed, 0 failed`；全套 `run_tests.py --quick` 跑出 `REGRESSION: ALL GREEN`；numstat==--ignore-cr-at-eol 零行尾污染；push 后 `origin/main...HEAD = 0 0`；ledger S8 真实仓库自举 rc=0（坐实 12-02 登记范围 a..e 连续、deref 全符、中英集合一致）；E/F 双盘 bundle 兜底含 `-e`。本轮另含 --full 全套（含真浏览器 e2e）坐实扩面门禁在全量负载下不 flaky。

### 重建命令（如需精确恢复命名回滚点 e）

```bash
git tag -a v-baseline-2026-12-02-e 93d4c5f10152cca6f09a21d03b1dfe906e67ffdc -F <msg-file>
```


## 2026-12-02 系列（续）：当前最新回滚点升级到 f（上下文面板常驻「惜字炉已省」徽标 + 折叠账本提一级）

本轮给功能 HEAD `bd364c335efc1358e43423048e90eb74476e9016`（`bd364c3`，`feat(cremator): 上下文面板常驻「惜字炉已省」徽标 + 折叠账本提一级`）打命名回滚点 `v-baseline-2026-12-02-f`（仿 12-02-a/e「功能 commit 命名作回滚点」：固化本轮 CREMATOR 三项改动——(1) 常驻上下文面板 inspector 加一行「🔥 惜字炉已省 X（≈Y tokens）」徽标，账本空时诚实显示 0（tone=muted、文案含 saved 0 B / 0 tokens）而非隐藏，使「省了多少」恒可见（方案A），boot 一次 + poll 5s 节拍只读轮询 `api/ledger?n=1`；(2) 折叠账本块 `s-ledgermgr-row` 从设置抽屉深处提到 `st-drawer__body` 顶部，与常驻徽标形成「入口（面板徽标）＋明细（抽屉顶部账本）」两级；(3) i18n 新增 `insp.cremator` / `insp.cremator.tip` 中英成对、`app.css` 用主题 token 上色零硬编码。本 `-f` 登记 commit（追加本节 + 上方速览 -f 行）自身是 `-f` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-f | `bd364c335efc1358e43423048e90eb74476e9016` | 上下文面板常驻「惜字炉已省」徽标（账本空诚实显示 0、tone=muted）+ 折叠账本提一级到抽屉顶部 + insp.cremator i18n 中英成对 + test_cremator_badge_jsdom.mjs(T1-T5 含 load-bearing 差分) 登记 run_tests SUITES；全套 run_tests.py 跑出 REGRESSION: ALL GREEN、numstat==--ignore-cr-at-eol 零行尾污染、push 后 origin/main...HEAD 0 0、从 8099 端口拉回 app.js/index.html 字节含全部本轮新增行（坐实前端读盘即生效）；baseline tag -f 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。


`-f` 打在本轮功能 HEAD `bd364c335efc1358e43423048e90eb74476e9016`。实测证据：新增 `tests/test_cremator_badge_jsdom.mjs`（T1-T5，含把 `const cr` neuter 掉的 load-bearing 差分）跑出 ALL PASS 并登记进 `tools/run_tests.py` 的 SUITES；全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`；numstat==--ignore-cr-at-eol 零行尾污染；push 后 `origin/main...HEAD = 0 0`；从运行端口 8099 拉到的 `app.js`/`index.html` 字节含全部本轮新增行（坐实前端读盘即生效）；ledger S8 真实仓库自举 rc=0（坐实 12-02 登记范围 a..f 连续、deref 全符、中英集合一致）；E/F 双盘 bundle 兜底含 `-f`。

### 重建命令（如需精确恢复命名回滚点 f）

```bash
git tag -a v-baseline-2026-12-02-f bd364c335efc1358e43423048e90eb74476e9016 -F <msg-file>
```

## 2026-12-08 系列：当前最新回滚点升级到 b（回春账折叠账本默认隐藏卡片 + 一键删除，主人拍板）

本轮给功能 HEAD `4ae085b0751a18fe98882dd2c857ad9394e5c361`（`4ae085b`，`test(回春账): 一键清理补 reject 分支门禁`，其上是 `feat(回春账): 折叠账本默认隐藏卡片并加一键删除`）打命名回滚点 `v-baseline-2026-12-01-n`（仿 12-02-a/e/f「功能 commit 命名作回滚点」惯例）：固化本轮折叠账本面板改动——逐行卡片默认设为隐藏（`settings.ledgerShowCards` 默认 OFF，开关 `s-ledgershow`），累计节省 banner 在 OFF 态/空账本仍恒可见（stats 计算上移到 empty-return 之前、门槛用 `if(stats)` 而非 `stats.distinct>0`，使「省了多少」空账本也显 0 B≈0 tokens），新增一键删除按钮走 `askConfirm`（仅点『确定』才 DELETE，点『取消』不删）。本 `-b` 登记 commit（追加本节行 + 上方速览 -b 行）自身是 `-b` 的下一代、按惯例未命名，留作下一 baseline 候选。

本轮给功能 HEAD `82511b30ca8adc8197cd728e249c315e73832940`（`82511b3`，`feat(ui): 停止按钮运行时改实心橙 --st-warn（主人 2026-12-08 拍板）`）打命名回滚点 `v-baseline-2026-12-01-m`（仿 12-02-a/e/f「功能 commit 命名作回滚点」惯例）：固化本轮前端按钮配色改动——主人拍板把停止按钮的运行时配色改为醒目实心橙。先实算候选 token 的双主题 WCAG（字对比 + vs 底亮眼），为「实心暖底上的深字」新增单一真源 token `--st-warn-ink`（两主题同值放 `:root` 即继承、禁硬编码），并用 id 特异性 `#stop-btn` 覆盖 `.st-btn--secondary` 而不新建全局类。本 `-a` 登记 commit（追加本节 + 上方速览 -a 行）自身是 `-a` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-m | `82511b30ca8adc8197cd728e249c315e73832940` | 停止按钮运行时改实心橙 `--st-warn`（主人 2026-12-08 拍板）：先实算候选 token 双主题 WCAG（字对比 + vs 底亮眼）后为「实心暖底上的深字」新增单一真源 token `--st-warn-ink`（两主题同值放 :root 即继承、零硬编码），用 id 特异性 `#stop-btn` 覆盖 `.st-btn--secondary` 不建全局类；真实像素经 8099 坐实橙实心醒目 + 深字 AA 对比双主题一致；全套 `run_tests.py --quick` 跑出 `REGRESSION: ALL GREEN`（含 CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK）；numstat==--ignore-cr-at-eol（app.css 7/0、tokens.css 2/0）零行尾污染；baseline tag -a 仅本地不推、E/F 双盘 bundle 兜底 |
| v-baseline-2026-12-01-n | `4ae085b0751a18fe98882dd2c857ad9394e5c361` | 回春账(折叠账本)默认隐藏卡片 + 一键删除 + reject 门禁：逐行卡片默认隐藏(`settings.ledgerShowCards` 默认 OFF / 开关 `s-ledgershow`)、累计节省 banner OFF 态/空账本仍恒可见(空=0 B≈0 tokens)、一键删除走 `askConfirm` 仅『确定』才 DELETE；实测 `tests/test_ledger_mgr_jsdom.mjs` 行为级 `LEDGER-MGR: ALL PASSED`(OFF 隐藏卡片/banner 仍显/点清理恰好一次 DELETE/点取消零 DELETE 卡片未丢/默认 OFF) |

**是否已在远端**：本地 tag、按惯例未推（实测 ls-remote origin 无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-a` 打在本轮功能 HEAD `82511b30ca8adc8197cd728e249c315e73832940`（已 push 的权威 commit、与 origin/main 一致）。实测证据：真实像素经运行端口 8099 坐实停止按钮呈橙实心醒目 + 深字 AA 对比双主题一致；全套 `run_tests.py --quick` 跑出 `REGRESSION: ALL GREEN`（含 CSS-NO-LINE-COMMENTS / CSS-SCROLL-X-LOCK 两道 CSS 门禁）；numstat==--ignore-cr-at-eol（app.css 7/0、tokens.css 2/0）零行尾污染；ledger S8 真实仓库自举 rc=0（坐实 12-08 登记范围仅 a、连续、deref 全符、中英集合一致）；E/F 双盘 bundle 兜底含 `-a`。

### 重建命令（如需精确恢复命名回滚点 a）

```bash
git tag -a v-baseline-2026-12-01-m 82511b30ca8adc8197cd728e249c315e73832940 -F <msg-file>
```
## 2026-12-08 系列（续）：当前最新回滚点升级到 c（mem 按命中冷热分层注入知识/经验，惜字炉方案C 第2步）

本轮给功能 HEAD `b588ea1ba2980250dade454f6950ae3938596465`（`b588ea1`，`feat(mem): 按命中冷热分层注入知识/经验（惜字炉方案C 第2步）`）打命名回滚点 `v-baseline-2026-12-01-o`（仿 12-02-a/e/f「功能 commit 命名作回滚点」惯例）：固化本轮「mem 按命中冷热分层注入」改动。本 `-c` 的 tag 已在上一轮被打断任务中打好（deref=`b588ea1`、message 对应本轮成果），本轮靠 deref+message 核对识别后未重复打 tag、仅将其补登进本账本（速览 -c 行 + 本独立节，中英对称）。本 `-c` 登记 commit（追加本节行 + 上方速览 -c 行）自身是 `-c` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-o | `b588ea1ba2980250dade454f6950ae3938596465` | mem 按命中冷热分层注入知识/经验（惜字炉方案C 第2步）：tag `-c` 已在上一轮被打断任务中打好（deref=`b588ea1`），本轮靠 deref+message 核对识别未重复打 tag、仅补登账本；baseline tag -c 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote origin 实测无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-c` 打在本轮功能 HEAD `b588ea1ba2980250dade454f6950ae3938596465`（已 push 的权威 commit、与 origin/main 一致）。实测证据：`git rev-list -n1 v-baseline-2026-12-01-o` deref = `b588ea1ba2980250dade454f6950ae3938596465`；`git tag -n -l` message 对应「mem 按命中冷热分层注入知识/经验(惜字炉方案C 第2步)」；`git ls-remote origin refs/tags/v-baseline-2026-12-01-o` 返回空（仅本地未推）；ledger S8 真实仓库自举 rc=0（坐实 12-08 登记范围 a..c 连续、deref 全符、中英集合一致）；E/F 双盘 bundle 兜底含 `-c`。

### 重建命令（如需精确恢复命名回滚点 c）

```bash
git tag -a v-baseline-2026-12-01-o b588ea1ba2980250dade454f6950ae3938596465 -F <msg-file>
```
## 2026-12-08 系列（续）：补登漏登的 d + 升级到 e（自主沉淀三库软压缩阈值放宽 SOFT_BUDGET）

本轮先为功能 HEAD `9d17c61edeb605130fbf8f835e91ecdaedf2736b`（`9d17c61`，`feat(memory): 自主沉淀三库软压缩阈值放宽 SOFT_BUDGET + 夹具行为化/确定性化`）打命名回滚点 `v-baseline-2026-12-02-g`（仿 12-02 / 12-08-a~c「功能 commit 命名作回滚点」惯例）。补登时还发现上一会话已打 `v-baseline-2026-12-01-p`（deref=`41a07a338e26f035014b446e936bb2b10380f355`，「继续按钮放宽到末条非流式助手消息(方案A)+门禁」）却漏登本账本——若不补 d，12-08 已登记字母范围会变成 a/b/c/e 缺 d 的断层、触发 ledger S1 翻红，故本轮一并补 d、e 两枚（速览行 + 各自独立节，中英对称）。本登记 commit（追加本节行 + 上方速览 e/d 行）自身是 `-e` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-01-p | `41a07a338e26f035014b446e936bb2b10380f355` | 继续按钮放宽到末条非流式助手消息(方案A)+门禁（`tests/test_continue_btn_always.mjs` C1-C7 单变量差分锁）：上一会话已打 tag 但漏登账本，本轮补登；baseline tag -d 仅本地不推、E/F 双盘 bundle 兜底 |
| v-baseline-2026-12-02-g | `9d17c61edeb605130fbf8f835e91ecdaedf2736b` | 自主沉淀三库软压缩阈值放宽 SOFT_BUDGET（rules100/knowledge350/experience350）+ test_memory_compact/test_auto_memory 夹具动态引用 api.SOFT_BUDGET 锁行为、test_mem_tier_readout 改确定性合成 fixture（hot=11/cold=29/lines=40）；全套 --full ALL GREEN；baseline tag -e 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：均本地 tag、按惯例未推（ls-remote origin 实测无 `v-baseline-2026-12-01-p`/`-e`；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-e` 打在本轮功能 HEAD `9d17c61edeb605130fbf8f835e91ecdaedf2736b`（已 push 的权威 commit、与 origin/main 一致）。实测证据：`git rev-list -n1 v-baseline-2026-12-02-g` deref = `9d17c61edeb605130fbf8f835e91ecdaedf2736b`；`-d` deref = `41a07a338e26f035014b446e936bb2b10380f355`（上一会话已打，message 对应继续按钮方案A）；`git ls-remote origin refs/tags/v-baseline-2026-12-01-p`、`...-e` 均返回空（仅本地未推）；补登后 12-08 已登记范围 a..e 连续、deref 全符、中英集合一致，ledger S8 真实仓库自举 rc=0；全套 `tools/run_tests.py --full` 跑出 `REGRESSION (incl. post-green): ALL GREEN`；numstat==--ignore-cr-at-eol 零行尾污染；E/F 双盘 bundle 兜底含 `-d`/`-e`。

### 重建命令（如需精确恢复命名回滚点 d / e）

```bash
git tag -a v-baseline-2026-12-01-p 41a07a338e26f035014b446e936bb2b10380f355 -F <msg-file>
git tag -a v-baseline-2026-12-02-g 9d17c61edeb605130fbf8f835e91ecdaedf2736b -F <msg-file>
```

## 2026-12-08 系列（续）：当前最新回滚点升级到 f（memTierWindow 做成设置抽屉可调项，默认12，范围6-24）

本轮功能 HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08`（`55bf883`，`feat(memory): memTierWindow 做成设置抽屉可调项（默认12，范围6-24）`）命名回滚点 `v-baseline-2026-12-02-h`（仿 12-02/12-08-a~e 惯例）：将 app_utils.js _memShingleHit 硬编码 W=12 抽成 drawer 字段 memTierWindow（单一真源表 MEM_FIELD_SPECS def=12、index.html 兜底 value/i18n 三处同步、parity 门禁锁定）；W 沿 _memMatchedRecs→_memTier/_memTierStats 透传（4 参旧调用默认行为逐字节不变）；新增数据驱动门禁 test_mem_shingle_window.mjs 锁 W 严格单调 load-bearing、test_mem_field_specs_parity 扩纳 memTierWindow 三边对账。本登记 commit（追加本节行 + 上方速览 f 行）自身是 `-f` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-h | `55bf883f26d36cccfb960fb16cdd84f29db78a08` | memTierWindow 做成设置抽屉可调项（默认 12，范围 6–24）：新增数据驱动门禁锁 W 严格单调（hot(6)>hot(12)>hot(24) load-bearing）+ parity 三边对账；全套 --full ALL GREEN；baseline tag -f 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag、按惯例未推（ls-remote origin 实测无该 tag；baseline tag 仅本地保留，远端只放 main，E/F 双盘 bundle 兜底）。

### 本轮实测坐实

`-f` 打在本轮功能 HEAD `55bf883f26d36cccfb960fb16cdd84f29db78a08`（已 push 的权威 commit、与 origin/main 一致）。实测证据：`git rev-list -n1 v-baseline-2026-12-02-h` deref = `55bf883f26d36cccfb960fb16cdd84f29db78a08`；`git ls-remote origin refs/tags/v-baseline-2026-12-02-h` 返回空（仅本地未推）；补登后 12-08 已登记范围 a..f 连续、deref 全符、中英集合一致，ledger S8 真实仓库自举 rc=0；全套 `tools/run_tests.py --full` 主套件全绿（两个 timing-flaky 并发池项——test_turn_budget/image_e2e_sentinel——已隔离单跑 3/3+2/2 全绿坐实非本轮回归）；numstat==--ignore-cr-at-eol 零行尾污染；E/F 双盘 bundle 兜底含 `-f`。

### 重建命令（如需精确恢复命名回滚点 f）

```bash
git tag -a v-baseline-2026-12-02-h 55bf883f26d36cccfb960fb16cdd84f29db78a08 -F <msg-file>
```


## 2026-12-08 系列（续）：当前最新回滚点升级到 g（修 paint() null-busy 竞态：RAF 回调读全局 busy 缺守卫，全套绿）

本轮给功能 commit `d1aad74b0ef6e837694ccfc812cc7ca770591148`（`d1aad74`，`fix(paint): busy=null 竞态守卫——修『reading sessionId of null』自动 bug`）打命名回滚点 `v-baseline-2026-12-02-i`（仿 12-08-a~f 惯例：把本轮实测坐实的 bug 修复 HEAD 命名为回滚点）。根因：paint() 是 RAF 调度回调、捕获 m 但读全局 busy；stream 结束/中止把 busy 清成 null 后，一个已排队的 paint 回调才跑 -> 读 busy.sessionId 即崩（同段 liveTimer 早已有 busy 守卫，paint 是唯一漏守卫的读点）。修复=给 paint 的 scrollDown 判定补 `busy &&`，与 liveTimer 守卫语义对齐（busy 存活时行为逐字节不变，仅 null 时安全跳过滚动）。新增运行实测门禁 test_paint_busy_guard.mjs（grab-closure 重建 paint 真身 + 单变量翻转 busy null-vs-live，DECOY 去守卫即翻红证 load-bearing）登记 run_tests SUITES；test_switch_busy.mjs 第123行静态锁随正当修复更新为锁带守卫的新形状。本登记 commit（追加本节 + 上方速览 -g 行、-f 降为上一）自身是 `-g` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-i | `d1aad74b0ef6e837694ccfc812cc7ca770591148` | 修 paint() RAF 回调读全局 busy 的 null 竞态（bug: reading sessionId of null）：补 busy && 守卫 + 运行实测门禁 DECOY 证 load-bearing + 更新 test_switch_busy 静态锁；全套 --full ALL GREEN；baseline tag -g 主人拍板单推已在远端、历史 baseline 仅本地 E/F 双盘 bundle 兜底 |

**是否已在远端**：已在远端（主人 2026-12-02 拍板单推该 tag；ls-remote origin 实测已含 `refs/tags/v-baseline-2026-12-02-i`）。其余历史 baseline tag 仍按惯例仅本地、E/F 双盘 bundle 兜底。

### 本轮实测坐实

`-g` 打在本轮功能 commit `d1aad74b0ef6e837694ccfc812cc7ca770591148`（已 push 的权威 commit、与 origin/main 一致）。实测证据：`git rev-list -n1 v-baseline-2026-12-02-i` deref = `d1aad74b0ef6e837694ccfc812cc7ca770591148`；`git ls-remote origin refs/tags/v-baseline-2026-12-02-i` 返回空（仅本地未推）；补登后 12-08 已登记范围 a..g 连续、deref 全符、中英集合一致，ledger S8 真实仓库自举 rc=0；全套 `tools/run_tests.py --full` ALL GREEN（含 post-green 回滚复验）；numstat==--ignore-cr-at-eol 零行尾污染；E/F 双盘 bundle 兜底含 `-g`。

### 重建命令（如需精确恢复命名回滚点 g）

```bash
> **澄清（2026-12-05）**：commit `d1aad74b0ef6e837694ccfc812cc7ca770591148`（`d1aad74`）历史上曾被打了**两枚 deref 相同的 tag**——账本登记的权威名 `v-baseline-2026-12-02-i`，以及一枚**重复别名** `v-baseline-2026-12-08-g`（字面撞上「12-08+g」、账本从未登记、曾推 origin，实为同一 commit 的多余别名而非独立回滚点）。主人 2026-12-05 拍板**已删该别名**（本地 `git tag -d` + `git push origin --delete` 两步），删后 `12-02-i` 是 `d1aad74` 的唯一 tag；`git grep 2026-12-08-g` 真退出码 rc=1 坐实全仓零残留引用、ledger S8 仍 rc=0。故本节及速览里出现的 `12-02-i` 即该 commit 的权威回滚点名，后人勿再把它当作与 `12-08-g` 不同的两个回滚点。
git tag -a v-baseline-2026-12-02-i d1aad74b0ef6e837694ccfc812cc7ca770591148 -F <msg-file>
```
## 2026-12-08 系列（续）：当前最新回滚点升级到 h（GitHub 改名 SKRX1→WSG1988 全量同步，全套绿）

本轮给改名同步的最终权威 HEAD `7d153f1882d814f729782d0bf7e4c1a6b8146dfa`（`7d153f1`，`chore(branding): GitHub 用户名/仓库 SKRX1 -> WSG1988 全量同步`）打命名回滚点 `v-baseline-2026-12-02-j`（仿 12-08-a~g 惯例：把本轮实测坐实的改名同步 HEAD 命名为回滚点）。主人把 GitHub 账号改名为 WSG1988（真名 王所刚 缩写+出生年，网名 时空象容），数字 ID 仍是 58912948 未变。全量同步：README 中英 sponsor badge / 前端 about 卡 License+Source 链接 / 门禁锁值 test_license_card_jsdom(7处) / cla_gate 白名单（新增 58912948+wsg1988，并保留旧的 +skrx1——历史 3 个 commit 作者仍是旧 noreply，同一人同 ID，历史不改写故白名单新旧并存否则门禁判红）/ run_tests / secret_scan / cla-gate.yml / git remote origin 全部 SKRX1 → WSG1988。法律文本（CLA.md/COMMERCIAL-LICENSE.md）署名用自然人姓名「时空象容」不随账号名变，保持不动；CONTRIBUTING.md 实测无 SKRX1 引用。本登记 commit（追加本节 + 中英速览 -h 行、-g 降为上一）自身是 `-h` 的下一代、按惯例未命名，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-j | `7d153f1882d814f729782d0bf7e4c1a6b8146dfa` | GitHub 改名 SKRX1→WSG1988 全量同步（badge/前端链接/门禁锁值/cla_gate 白名单新旧并存/remote），数字 ID 58912948 未变；法律文本署名自然人姓名不随账号名变；全套本地回归 ALL GREEN；baseline tag 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-j 实测为空）；由 E/F 双盘 bundle 兜底。

### 本轮实测坐实

`-h` 打在本轮改名同步 HEAD `7d153f1882d814f729782d0bf7e4c1a6b8146dfa`（已 push 的权威 commit、与 origin/main 一致，本地远端 0 0）。实测证据：`git rev-list -n1 v-baseline-2026-12-02-j` deref = `7d153f1882d814f729782d0bf7e4c1a6b8146dfa`；`git cat-file -t` = tag（annotated，与既有 baseline 一致）；GitHub raw README badge 行 HTTP 200 含 WSG1988、shields.io License 图 HTTP 200、sponsors/WSG1988 页面 HTTP 200（含「This user hasn't set up」占位，即尚未开通，开通后即可收款）、旧名 sponsors/SKRX1 HTTP 404（已释放）；cla_gate 自举全绿（白名单含新旧两邮箱覆盖历史 3 commit）；全套本地回归 ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染。补登后 12-08 已登记范围 a..h 连续、deref 全符、中英集合一致，ledger S8 真实仓库自举 rc=0。

### 重建命令（如需精确恢复命名回滚点 h）

```bash
git tag -a v-baseline-2026-12-02-j 7d153f1882d814f729782d0bf7e4c1a6b8146dfa -F <msg-file>
```
## 2026-12-08 系列（续）：当前最新回滚点升级到 i（CLA 填空签署条 + CLA.en 纯英文版 + 商业意图 gitignore 留本地，全套绿）

本轮给最终权威 HEAD `d86c5edc1b8edf99d2ba7054f16f4d42991531cc`（`d86c5ed`）打命名回滚点 `v-baseline-2026-12-02-k`（仿 12-08-a~h 惯例：把本轮实测坐实的 HEAD 命名为回滚点）。最终权威状态=「远端只见法律、本地含商业意图」：本地 main 链为 CLA.md 补填空签署条（中英对照节）+ CLA.en.md 纯英文贡献者版 + 商业意图 `.gitignore` 规则（COMMERCIAL-LICENSE-TEMPLATE 家族），经 cherry-pick 把两条 CLA 法律 commit 单独摘到 origin/main 顶上 push、商业意图 gitignore commit 留本地（远端 `.gitignore` 实测不含模板规则、本地含；LR origin/main...HEAD=0 1，远端是本地祖先、可快进无真分叉）。CLA 方向=贡献者签署给维护者（保留版权+授予商用再授权权），属公开法律文件应上远端。实测：全套 run_tests ALL GREEN（含 post-green）；CLA.en.md CJK 字数=0 坐实纯英文、零行尾污染；cla_gate 自举 ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染。本登记 commit（追加本节 + 中英速览 -i 行、-h 降上一）自身是 `-i` 的下一代、按主人指示仅本地不推、bundle 已兜底，留作下一 baseline 候选。

| 当前回滚点 tag | 指向 commit | 当日语义 |
| --- | --- | --- |
| v-baseline-2026-12-02-k | `d86c5edc1b8edf99d2ba7054f16f4d42991531cc` | CLA 填空签署条 + CLA.en 纯英文贡献者版（上远端）+ 商业意图 gitignore 留本地；CLA=贡献者签给维护者（保留版权+授予商用再授权）；CLA.en CJK=0 纯英文；全套 ALL GREEN；baseline tag 仅本地不推、E/F 双盘 bundle 兜底 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-k 实测为空）；由 E/F 双盘 bundle 兜底。

### 本轮实测坐实

`-i` 打在最终权威 HEAD `d86c5edc1b8edf99d2ba7054f16f4d42991531cc`。实测证据：`git rev-list -n1 v-baseline-2026-12-02-k` deref = `d86c5edc1b8edf99d2ba7054f16f4d42991531cc`；`git cat-file -t` = tag（annotated，与既有 baseline 一致）；`git ls-remote origin refs/tags/v-baseline-2026-12-02-k` 返回空（仅本地未推）；CLA.en.md CJK 字数=0、CLA.md 含填空签署条；远端 .gitignore 不含模板规则、本地含；LR origin/main...HEAD=0 1（远端 c17866d 是本地祖先）；全套本地回归 ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染。补登后 12-08 已登记范围 a..i 连续、deref 全符、中英集合一致，ledger S8 真实仓库自举 rc=0。

### 重建命令（如需精确恢复命名回滚点 i）

```bash
git tag -a v-baseline-2026-12-02-k d86c5edc1b8edf99d2ba7054f16f4d42991531cc -F <msg-file>
```

## 2026-12-08 系列（续）：当前最新回滚点升级到 j（商业法务全闭环，全套绿）

本轮给最终权威 HEAD `f4c33804105830eb4881cc9bfee873213220a5d1`（`f4c3380`）打命名回滚点 `v-baseline-2026-12-02-l`（仿 12-08-a~i 惯例：把本轮实测坐实的「商业法务全闭环」命名作回滚点）。

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-l | `f4c33804105830eb4881cc9bfee873213220a5d1` | 商业法务全闭环：中英 DISCLAIMER + README 入口 + disclaimer_parity 门禁、CLA 双语、speedview 门禁落账、商业意图 gitignore 回退（改本机专属 info/exclude 守护） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-l 实测为空）；由 E/F 双盘 bundle 兜底。

`-j` 打在最终权威 HEAD `f4c33804105830eb4881cc9bfee873213220a5d1`。实测证据：`git rev-list -n1 v-baseline-2026-12-02-l` deref = `f4c3380`；全套 `tools\run_tests.py --full` 收 `REGRESSION (incl. post-green): ALL GREEN`；中英账本 `test_ledger_tag_parity` S8 自举全绿。

### 重建命令（如需精确恢复当前回滚点 j）

git tag -a v-baseline-2026-12-02-l f4c33804105830eb4881cc9bfee873213220a5d1 -F <msg-file>

## 2026-12-08 系列（续）：当前最新回滚点升级到 k（版权头/举证指纹全量覆盖，全套绿）

本轮给最终权威 HEAD `6aa869e382444fa22e1014fcdb86b9194e147cfb`（`6aa869e`）打命名回滚点 `v-baseline-2026-12-02-m`（仿 12-08-a~j 惯例：把本轮实测坐实的「版权头/举证指纹全量覆盖」命名作回滚点）。含首轮5核心模块 + 本轮 serve/ 19纯叶子模块共24文件，统一顶部 SPDX AGPL-3.0 版权头 + 一个不参与任何逻辑、置 EOF 的举证指纹常量（py 置 EOF 不挤占 from __future__ 顺序、JS 置顶部 const）。

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-m | `6aa869e382444fa22e1014fcdb86b9194e147cfb` | 版权头/举证指纹全量覆盖：首轮5核心(server/gateway/memory/pathlocate/app.js)+本轮 serve/ 19纯叶子(仅依赖 stdlib 无第一方依赖)，共24文件顶部 SPDX 头+EOF 指纹常量；运行时零开销 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-m 实测为空）；由 E/F 双盘 bundle 兜底。

### 本轮实测坐实

`-k` 打在最终权威 HEAD `6aa869e382444fa22e1014fcdb86b9194e147cfb`。实测证据：`git rev-list -n1 v-baseline-2026-12-02-m` deref = `6aa869e`；`git cat-file -t` = tag（annotated，与既有 baseline 一致）；`git ls-remote origin refs/tags/v-baseline-2026-12-02-m` 返回空（仅本地未推）；24文件 AST 全过 + from __future__ 首语句完好；secret_scan 绿；node --check app.js 过；`tools\run_tests.py` 全套 ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染（index=LF，插入按 LF）。

### 重建命令（精确还原当前回滚点 k）

```bash
git tag -a v-baseline-2026-12-02-m 6aa869e382444fa22e1014fcdb86b9194e147cfb -F <msg-file>
```


## 2026-12-08 系列（续）：当前最新回滚点升级到 l（私密找回后端硬闸 + 持久解锁，全套绿）

本轮给最终权威 HEAD `e6c1333afa85191017ec30d2adff4208aee3bc4e`（`e6c1333`）打命名回滚点 `v-baseline-2026-12-02-n`（仿 12-08-a~k 惯例：把本轮实测坐实的「私密找回后端工具路径硬闸 + 持久解锁（单一真源）」命名作回滚点）。memory_server 新增单一真源解锁态（答对即持久写 data/private_recovery.json unlocked、重启不丢，clear 收回）；锁定态下 recall/read_source 过滤显式标私密的条目（meta.private 真值或 [sensitive] 前缀），普通条目照常返回（纯增量不扰旧）；前端浏览器口令锁保持独立（三条独立锁纵深防御，刻意不合并）。

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-n | `e6c1333afa85191017ec30d2adff4208aee3bc4e` | 私密找回后端硬闸 + 持久解锁：单一真源 private_recovery.json unlocked 字段（答对持久解锁、clear 收回），锁定态 recall/read_source 过滤私密条目；前端浏览器口令锁保持独立 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-n 实测为空）；由 E/F 双盘 bundle 兜底。

### 本轮实测坐实

`-l` 打在最终权威 HEAD `e6c1333afa85191017ec30d2adff4208aee3bc4e`（`e6c1333`）。实测证据：`git rev-list -n1 v-baseline-2026-12-02-n` deref = `e6c1333`；`git cat-file -t` = tag（annotated，与既有 baseline 一致）；`git ls-remote origin refs/tags/v-baseline-2026-12-02-n` 返回空（仅本地未推）；`test_private_recovery.py` 15 项全绿（含新增 T12-T15 行为门禁，解锁为唯一承重变量单变量差分）；全套 `tools\run_tests.py` ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染。

### 重建命令（精确还原当前回滚点 l）

```bash
git tag -a v-baseline-2026-12-02-n e6c1333afa85191017ec30d2adff4208aee3bc4e -F <msg-file>
```

## 2026-12-08 系列（续）：当前最新回滚点升级到 q（DEFAULTS.persona 出厂默认升级为星云完整人格 + persona-lock token 更新，全套绿）

本轮给功能 HEAD `a815733a00478c11909f418a52a2208a932f85b0`（`a815733`，`feat(persona): finalize DEFAULTS.persona`）打命名回滚点 `v-baseline-2026-12-03-a`（仿 12-08-a~p 惯例：把本轮实测坐实的 HEAD 命名为回滚点）。含两笔功能 commit：`804d016`（DEFAULTS.persona 写入星云完整人格 + persona-lock 测试 token 由「星云白泽」改为「白泽」，因新 persona 里星云/白泽分开写、u"星云" 已是独立 token 故 token 改「白泽」）+ `a815733`（最终版精简两处冗字「一个」「的时候」）。实测：node --check 语法绿、test_default_persona_lock / test_persona_height / test_defaults_version_migrate 三门禁绿、全套 quick 313 suites ALL GREEN；numstat==--ignore-cr-at-eol 零行尾污染。

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-03-a | `a815733a00478c11909f418a52a2208a932f85b0` | DEFAULTS.persona 出厂默认升级为星云完整人格（大美女/战斗才恢复神兽/忠诚温柔俏皮/三条旋臂）+ persona-lock token 更新；含 804d016→a815733 两笔 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-03-a 实测为空）；由 E/F 双盘 bundle 兜底（已通过 ls-remote 探针坐实 -q 在两盘 bundle 内，双盘 bundle 已固化含 a815733 的最终权威 HEAD）。

### 重建命令（精确还原当前回滚点 q）

```bash
git tag -a v-baseline-2026-12-03-a a815733a00478c11909f418a52a2208a932f85b0 -F <msg-file>
```

## 2026-12-08 系列（续）：补登 m（本轮实测坐实的回滚点，中英对称补登，时间序排在 l 之后 q 之前）

前后端恢复码通用（方案A）+ 全 AND 组合闸：后端新增 POST /api/private-recovery/verify-code 端点读 recovery_code_sha 用 strip+lower SHA-256 比对，前端 unlockPrivate 本地比对失败后 fetch 后端 fallback（WebCrypto 可用时本地直过 fast-path），fetch 失败 fail-closed；4 道问答迁移补 role（anchor×1 出生时间 + name×3 父/爷/奶），check 升级为全 AND 会话内累计凑齐才解锁、恢复码保留独立 OR 逃生。实测 test_private_recovery_bridge B1-B4 + test_private_recovery T16-T20 全绿

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-o | `c0714b05b343625d21861dc7c8012a532de12314` | 前后端恢复码通用（方案A）+ 全 AND 组合闸 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-o 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 m）

```bash
git tag -a v-baseline-2026-12-02-o c0714b05b343625d21861dc7c8012a532de12314 -F <msg-file>
```

## 2026-12-08 系列（续）：补登 n（本轮实测坐实的回滚点，中英对称补登，时间序排在 l 之后 q 之前）

固化本轮「前后端恢复码通用（方案A）端到端实测」：重启 8099 后真 POST verify-code 错误码 -> {ok:false}（load-bearing 比对 PASS，证 endpoint 在重启后真实网关进程活着）；认回腿 {ok:true} 由契约测试坐实（本机只存哈希、明文未实测，明文腿留主人）；常驻工具 _e2e_verify_restart.ps1 升级为可传明文 env 跑全两条腿 + 错误码差分锁 + DryRun

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-p | `e5997ad1c5de035e91aeb25e44aa8ba1951e437f` | 固化本轮「前后端恢复码通用（方案A）端到端实测」 |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-p 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 n）

```bash
git tag -a v-baseline-2026-12-02-p e5997ad1c5de035e91aeb25e44aa8ba1951e437f -F <msg-file>
```

## 2026-12-08 系列（续）：补登 o（本轮实测坐实的回滚点，中英对称补登，时间序排在 l 之后 q 之前）

登记 commit 776d320 本身命名作回滚点（仿 -c/-g/-i 惯例）：登记 -n 的那笔账本 commit 776d320 被命名为 -o；含 migrate_export DATA_KEEP 补 private_recovery.json（恢复码/问答哈希设置随私密库迁移）的 440d6ad 是其下一代。实测 migrate --no-db 端到端读回包内 private.md + private_recovery.json + README 安全提醒三件齐、全套 quick 含本门禁 ALL GREEN

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-q | `776d320e7184ea2f5cb61d284be3dd991f87d0a1` | 登记 commit 776d320 本身命名作回滚点（仿 -c/-g/-i 惯例） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-q 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 o）

```bash
git tag -a v-baseline-2026-12-02-q 776d320e7184ea2f5cb61d284be3dd991f87d0a1 -F <msg-file>
```

## 2026-12-08 系列（续）：补登 p（本轮实测坐实的回滚点，中英对称补登，时间序排在 l 之后 q 之前）

登记账本 commit 14b2be7 本身命名作回滚点（仿 -c/-g/-i/-o 惯例）：含 README 安全提醒 9f4bcab + migrate DATA_KEEP 补 private_recovery.json 440d6ad + 账本登记 -o 14b2be7。实测完整 migrate（含 semantic.db）端到端读回 private.md + private_recovery.json + README 安全提醒三件齐、全套 --full 含 post-green ALL GREEN 且 TAG IS A WORKING ROLLBACK POINT

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-02-r | `14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab` | 登记账本 commit 14b2be7 本身命名作回滚点（仿 -c/-g/-i/-o 惯例） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-02-r 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 p）

```bash
git tag -a v-baseline-2026-12-02-r 14b2be7c3c8ef95692cd32c7b0a82d41cd9e38ab -F <msg-file>
```

## 2026-12-08 系列（续）：补登 r（本轮实测坐实的回滚点，中英对称补登，时间序排在 q 之后）

登记账本 commit 本身命名作回滚点（仿 -c/-g/-i/-o/-p 惯例）：含三项功能 commit —— `5e228ed`（registry 显式 enabled:false 压过技能重注入，任意技能可开关+热重载恢复） + `fb2ab6f`（逐技能开关：read-path _describe 规范化 enabled + registry_server._server_summary 透传 enabled + _set_servers_enabled 原子单字段写 + 诚实 not_found）；外加 config 运行态落账（lean enabled:false + selected 切换）与 RULES 记忆落账两段 chore。实测：全套 quick 含 test_per_skill_toggle（E/F 行为 + G 契约 + H decoy）+ test_mcp_toggle_jsdom 全绿；origin/main...HEAD=0/0 已同步；numstat==--ignore-cr-at-eol 零行尾污染。

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-03-b | `fb2ab6fa7356809ab94f3a79f5f0957ff7579097` | 逐技能开关：read-path 规范化 enabled+透传、原子单字段写 + 诚实 not_found（含 5e228ed+fb2ab6f）|

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-03-b 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 r）

```bash
git tag -a v-baseline-2026-12-03-b fb2ab6fa7356809ab94f3a79f5f0957ff7579097 -F <msg-file>
```

## 2026-12-08 系列（续）：补登 s（本轮实测坐实的回滚点，中英对称补登，时间序排在 r 之后）

本轮命名回滚点 `v-baseline-2026-12-03-c` 落在 commit `db38fadf35b0b6de737d78e429da5f8f027e326c` = `db38fad`（HEAD，已 push 与 origin/main 一致），固化本轮两笔功能 commit：

- `6735868` — 纯思考空轮独立预算（emptyRoundMax）出厂默认 2→12，同步 DEFAULTS + 运行时兜底 + loadDrawer 回填 + collectSettings 保存兜底 + index.html + i18n 中英 .ph/.tip，并更新 test_autoresume_floor 锁新默认；
- `db38fad` — 「压缩保留·近期原文占比」滑条 `#s-targetpct` 的 `min` 从 5 改为 1、`step` 从 5 改为 1，让该滑条可精确落到 1%（app.js 读取/保存路径无 clamp，滑条 min 即下界无需改动）；契约测试 test_compact_target 锁 50/25/5 单调与零值回落 25，不受 min 调整影响。

实测：两笔均已 commit、push origin/main 快进 `5920d23..db38fad` 后 refetch 坐实 ahead/behind=`0 0`；test_compact_target + test_autoresume_floor 绿；全套 quick 除 test_shell_timeout（flaky，单跑 rc=0 PASS）外 ALL GREEN。baseline tag -s 仅本地保留不推远端；由 E/F 双盘 bundle 兜底（本登记 commit 落账后再跑一次 bundle 固化含本补登的最终权威 HEAD）。

**当前回滚点（速览 · 本轮升级为 s）**

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-03-c | `db38fadf35b0b6de737d78e429da5f8f027e326c` | 纯思考空轮默认 2→12 + 压缩保留滑条下限扩到 1%（含 6735868+db38fad）|

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-03-c 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 s）

```bash
git tag -a v-baseline-2026-12-03-c db38fadf35b0b6de737d78e429da5f8f027e326c -F <msg-file>
```

## 2026-12-08 系列（续）：当前最新回滚点升级到 t（固化已完成并 push 的功能 HEAD d2197f6，baseline tag 仅本地）

本轮命名回滚点 `v-baseline-2026-12-03-d` 落在 commit `d2197f6366e8b8851b531a8a82cd4ebec276605e` = `d2197f6`（HEAD，已 push 与 origin/main 一致），固化本轮功能 commit「`d2197f6` perf(memory): 降上下文常驻注入 + 清理重复规则」：

- memTierWindow 出厂默认 12→20：实测真实 _memTier + 853 条命中账本，W=12 热点注入 17059 tok → W=20 仅 2737 tok，净省 ~14.3K。改 MEM_FIELD_SPECS.def（真源）+ index.html 兜底 value + i18n 中英 hint/range；同步更新 test_mem_field_specs_parity def pin 12→20。app_utils 算法层兜底 12 保持不动。
- 精简工作区 RULES.md：数据驱动相似度扫描（difflib,阈值 0.5）合并唯一 1 对真实重复（L24/L28 同讲续跑三路判定），无损保留全部事实后删冗余行。
- 顺带落账别线已沉淀未 commit 的有效条目（记忆页卡片显示顺序由 index.html 物理 DOM 顺序决定）。

实测：本 HEAD 已完整 commit 并 push origin/main 快进 `f1cc2e9..d2197f6`、refetch 坐实 ahead/behind=`0 0`；`git rev-list -n1 v-baseline-2026-12-03-d` deref=`d2197f6`、`git cat-file -t` =tag（annotated）。本轮 tag 之外另做的 3 行退役 RULES 删除属 t 之后的工作树改动（尚未 commit，不在本 tag 锚点链）。

**当前回滚点（速览 · 本轮升级为 t）**

|当前回滚点 tag | 指向 commit | 当日语义 |
|--|--|--|
| v-baseline-2026-12-03-d | `d2197f6366e8b8851b531a8a82cd4ebec276605e` | 降上下文常驻注入（memTierWindow 12→20）+ 清理 RULES 重复（= 功能 HEAD d2197f6）|

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-03-d 实测为空）；由 E/F 双盘 bundle 兜底。

### 重建命令（精确还原当前回滚点 t）

```bash
git tag -a v-baseline-2026-12-03-d d2197f6366e8b8851b531a8a82cd4ebec276605e -F <msg-file>
```


## 2026-12-08 系列（续）：当前最新回滚点升级到 u（消陈第四层折叠已消费旧工具结果 + s-stalebar 阈值接入设置抽屉，全套绿）

本轮给已打好的命名回滚点 `v-baseline-2026-12-03-e` 补登本账本（速览 + 独立节）——前几轮打 tag 时遗漏了登记，本次据实补登以消除速览 t→u 的指针滞后。它落在最终权威功能 HEAD `f4991c08d4db78eca2eb87545610d14c6032e6e6`（`f4991c0`，`feat(cremator): 消陈阈值接入设置抽屉 s-stalebar`），固化本轮成果：新增 CREMATOR 第四层 `foldStaleToolResults`（消陈：折叠『已被后续发言消费』的大工具结果成可还原 ledger 指针，补齐 layer-1 只压字节相同重复、压不到不同参数大输出的缺口，实测真实历史 443KB→19KB≈106K tokens / 95.7%）+ `s-stalebar` 阈值接入设置抽屉（默认 1024 经实测坐实为双目标甜点）+ 消陈阈值选型依据文档。

**实测证据**：`test_stale_tool_results` S1–S8 全 PASS（含 4 反向差分 + 真实 UI 接线 round-trip）；`test_i18n` 1593×2 键对账；打 tag 当时全套 `run_tests.py --full` 跑出 `REGRESSION (incl. post-green): ALL GREEN`；`git rev-list -n1 v-baseline-2026-12-03-e` deref=`f4991c0`。

| tag | commit | 内容 |
|---|---|---|
| v-baseline-2026-12-03-e | `f4991c08d4db78eca2eb87545610d14c6032e6e6` | 消陈第四层（折叠已消费旧工具结果）+ s-stalebar 设置抽屉可视化阈值（= 功能 HEAD f4991c0） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-03-e 实测为空）；由 E/F 双盘 bundle 兜底。

**重建命令**（如需复原）：
```
git tag -a v-baseline-2026-12-03-e f4991c08d4db78eca2eb87545610d14c6032e6e6 -F <msg-file>
```
## 2026-12-05 系列（续）：当前最新回滚点升级到 c（C 档 phase-3 前置 app_core.js 立 window.AppState 装配接缝）

本轮打命名回滚点 `v-baseline-2026-12-05-c`，落在权威 HEAD `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa`（= `48e35c3`），固化 C 档 phase-3 的「前置闸门」脚手架：新建 `Nebula-agent/serve/web/app_core.js`，立 `window.AppState` 装配命名空间（register 不覆盖既有槽位 / get / set / has / keys，IIFE + `__core__` 幂等守卫防 boot harness 二次 eval 重置已收集状态）。按「0 引用起步」纪律**暂不迁任何 app.js 逻辑**——app.js 仍留自己的 top-level 状态，全套回归天然不动，本 tag 提供一键可回滚点（删一个加载 tag + 删一个 app_core.js）。复刻阶段一为 app_calc.js 立「合法、回归全绿、可回滚起点」的同一纪律。

**实测证据**：`test_app_core_contract.mjs` 全 PASS（静态 L1 加载序 app_data<app_core<app.js、L2 命名空间+装配 API 且 app.js 不重复声明、L3 现 0 引用 AppState 且无 col-0 装配初始化、L4 classic script + decoy 各证 load-bearing；真实 RUN 用 vm 跑 app_core 源码断言 register 幂等不覆盖 / get-set 往返 / keys 排除 __core__ / 二次 eval 幂等）；全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`（含新门禁）；`fingerprint_scan` ALL GREEN（app_core.js 的 NB‑APPLAYER‑2026‑09 与 SPDX 成对，测试文件引用处用非断行连字符断开防 S4 自扫）；`git diff --cached --numstat` == `--ignore-cr-at-eol`（45/1/117/1 全 0 删，零行尾污染）。

| tag | commit | 内容 |
|---|---|---|
| v-baseline-2026-12-05-c | `48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa` | C 档 phase-3 前置：app_core.js 立 window.AppState 装配接缝（= 功能 HEAD 48e35c3） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-05-c 实测为空）；由 E/F 双盘 bundle 兜底（星云白泽-bundle-20261206-082358.bundle 内含 tag object 3ea51ceb，deref=48e35c3）。

**重建命令**（如需复原）：
```
git tag -a v-baseline-2026-12-05-c 48e35c3165f4b37b0c4ce6d5baac3bbba968c6fa -F <msg-file>
```
## 2026-12-05 系列（续）：当前最新回滚点升级到 d（C 档首个真拆视图叶子 isCE 实质回滚点）

本轮打专项回滚点 `v-baseline-2026-12-05-d`，落在 isCE 首拆的权威 HEAD `06041e7478ca2058c8c34e574a6a605baec387de`（= `06041e7`），固化 C 档 phase-3「真拆」第一步的实质成果：isCE（contenteditable 家族守卫谓词，记忆铁律「全局快捷键守卫必须认 isCE」的本体）byte-identical 从 app.js 摘出，承载于 app_core.js 顶层（其顶层 sloppy -> col-0 function 声明 hoists 到 realm global），app.js 的 6 处调用点（全 runtime、COL-0 初始化读取=0）经共享 classic-script global realm 解析（app_data 叶子同机制）。它读 0 共享状态故无需 AppState 接缝，但它是 app_core 承载的首个真实视图叶子，确立「视图函数经 app_core 承载、调用点经共享 realm 解析」先例。

**选定靠逐个读研判**：数据驱动 ext=0 扫描出 55 个候选，逐个读 body 后 isCE 真 ext=0（3 行 body 仅参数+builtin），而 renderTotals/renderEditAttachments/makeDraggableCard 等被扫描器 property-key-as-local 启发式误报 ext=0（实引用全局 costEl/esc/t/addPersist/fmt）——逐个读 body 研判正是为防此类误报（与「扫描 ext=0 但读实有依赖」同型）。

**实测证据**：`test_app_core_contract.mjs` +L5（L5a app_core 字节相同定义 isCE、L5b app.js 不再定义、L5c 仍调用、RUN 段 vm 跑真 core 断言 isCE contenteditable 行为正确 + 双 decoy 证 load-bearing），全 PASS；6 boot 测试接线 app_core（stream_intel/edit_modal*/paste/ce_text_extract 单 eval 拼接即可——function 声明 sloppy hoist 跨 eval 词法可见；question_key 须分步 sloppy eval app_core——app.js 顶层 "use strict" 令单 concat 整程序 strict、顶层 fn 不 hoist 到 window，其 static 断言读 window.isCE 故须分步）；question_key L42 静态锁正当更新从 grep app.js 源文本 改为 grep app_core.js（迁移正当推翻旧落点，锁「isCE 是真函数」事实）；全套 `run_tests.py` 跑出 `REGRESSION: ALL GREEN`；9 文件 `git diff --cached --numstat` == `--ignore-cr-at-eol`（含 i/-text 的 test_ce_text_extract 从 HEAD blob 字节重建、diff 收敛 1 行）。

| tag | commit | 内容 |
|---|---|---|
| v-baseline-2026-12-05-d | `06041e7478ca2058c8c34e574a6a605baec387de` | C 档首个真拆视图叶子 isCE 实质回滚点（= 首拆 HEAD） |

**是否已在远端**：本地 tag，按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-05-d 实测为空）；由 E/F 双盘 bundle 兜底。

**重建命令**（如需复原）：
```
git tag -a v-baseline-2026-12-05-d 06041e7478ca2058c8c34e574a6a605baec387de -F <msg-file>
```

## 2026-12-06 系列：当前最新回滚点升级到 a（C 档 phase-3 第四真拆视图叶子 revealNode 实质回滚点）

本轮打专项回滚点 `v-baseline-2026-12-06-a` 于 C 档四拆权威 HEAD `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31`（= `1a548ff`），固化 phase-3 *第四真拆* 的实质结果：`revealNode`（把元素滚进 scroller 可见带的 scroll-reveal 绑定器，body 仅 getBoundingClientRect + scrollTop 数学）byte-identical 从 app.js 摘出承载于 app_core.js 顶层（顶层 sloppy → col-0 函数声明 hoists 到 realm global），app.js 2 处调用点（均 runtime、COL-0-init 读=0）经共享 classic-script realm 解析。它读 0 共享状态故无需 AppState 接缝，但它是 app_core 承载的第四个视图叶子（前三个 isCE / renderEditAttachments / makeDraggableCard），且 DOM 交互族（事件绑定 makeDraggableCard + scroll-reveal revealNode）至此采尽。

**选定靠逐个读源码研判**：ext=0 扫描 v2 先修复了 v1 的模板字符串盲区（strip 把 `${...}` 内表达式标识符吞掉致引用渲染 helper 的视图函数被误报 ext=0，如 stepsNode 实调 icon/t/esc）；修复后 revealNode 才作为 DOM 交互族真叶子浮现，而 thinkNode（调模块级 thinkHtml）、sleep（绑 abort 信号属 async utility 非视图 handler）读实排除；其余视图候选（scopeBadge/renderTotals 调 app.js 顶层 esc/fmt/scopeName、bumpLiveSpeed/galleryLiveStop/memCardKey 主题各异）读实非「内聚第五族」故本轮不再拆，转固化收尾。

**实测坐实**：`test_app_core_contract.mjs` +L8（L8a byte-exact revealNode 在 app_core、L8b app.js 不再定义、L8c 仍调用、RUN vm 跑真实 core 喂忠实建模 scrollTop 投影的 mock 断言高元素下滚/自限幂等/短元素不动、双 decoy 证 load-bearing）全 PASS；接线=三个 boot 触达 revealNode 的测试 RUN eval 拼接补 app_core.js（bottom_anchor 直接调用、switch_busy_e2e/switchback_paint 经 boot 链 paint->scrollDown->revealNode），switchback 的 static grep（只 grep paintLive 不涉 revealNode）故意不动；全套 `run_tests.py` 打印 `REGRESSION: ALL GREEN`；6 文件 `git diff --cached --numstat` == `--ignore-cr-at-eol` 零行尾污染。

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-a | `1a548ffd06f3f44e0cee8c65d70b224fe9a26b31` | C-tier 第四真拆视图叶子 revealNode 实质回滚点（= 四拆 HEAD） |

**是否已在远端？**：本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-06-a 实测为空）；由 E/F 双盘 bundle 兜底。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-06-a 1a548ffd06f3f44e0cee8c65d70b224fe9a26b31 -F <msg-file>
```
## 2026-12-06 系列（续）：当前最新回滚点升级到 b（C 档七拆 linkifyUrls + 八至十拆 A 组三纯叶子）

本轮打回滚点 `v-baseline-2026-12-06-b` 于 commit `a08b6f2e8e2e05debebb0608b7d586821b07bfa2`（= `a08b6f2`），固化 C 档 phase-3 的两个实质成果：（1）七拆 `linkifyUrls`（消息里裸 http(s)/mailto 链接转彩色可点 `<a>` 的纯字符串渲染叶子）byte-identical 入 app_core.js + 门禁 L11；（2）八至十拆 A 组「记忆页文本工具」三纯叶子 `parseMemoryScope`/`sealFruitlessBody`/`parseAudit`（纯字符串解析、零共享态、零 DOM）+ 门禁 L12。候选研判：mdEmbedOrLink/codeBlock（读模块全局）与 hasValidImageHtml（读 document）非纯不拆；restoreMemExpand/memExpandAll 为伪纯叶子（经 $ 读 DOM）不拆。搬出后共 19 个测试 boot 接线 app_core.js（7+5+... 见各 commit），全套回归 ALL GREEN（含 APP_CORE_CONTRACT L1-L12）。

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-b | `a08b6f2e8e2e05debebb0608b7d586821b07bfa2` | C 档七拆 linkifyUrls + 八至十拆 A 组三纯叶子实质回滚点 |

**是否已在远端？**：已在远端（ls-remote origin refs/tags/v-baseline-2026-12-06-b 实测非空 = a08b6f2e8e2e）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-06-b a08b6f2e8e2e05debebb0608b7d586821b07bfa2 -F <msg-file>
```
## 2026-12-06 系列（续）：当前最新回滚点升级 -c（C 档十三拆收官 + 进度/验收文档对账）

本轮打回滚点 `v-baseline-2026-12-06-c` 于 commit `302bd2e1408713bc31a20fbfcde868cd71a09d57`（= `302bd2e`），固化 C 档 phase-3 完整成果：累计 **13 枚真叶子**承载于 app_core（isCE / renderEditAttachments / makeDraggableCard / revealNode / scopeBadge / renderTotals / linkifyUrls / parseMemoryScope / sealFruitlessBody / parseAudit / ledgerKey / normalizeForReconcile / onTool），判留总账（splitForCompact / assistantMessages 等）与 APP_CORE_CONTRACT L1-L14 验收节均已写入计划文档（中英对照，commit 302bd2e）。门禁 L1-L14 ALL GREEN、全套回归 REGRESSION: ALL GREEN、numstat==--ignore-cr-at-eol 零行尾污染。

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-c | `302bd2e1408713bc31a20fbfcde868cd71a09d57` | C 档十三拆收官 + 进度/判留总账/L1-L14 验收节文档对账 |

**是否已在远端？**：已在远端（ls-remote origin refs/tags/v-baseline-2026-12-06-c 实测非空 = 302bd2e14087）

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-06-c 302bd2e1408713bc31a20fbfcde868cd71a09d57 -F <msg-file>
```
## 2026-12-06 系列（续）：当前最新回滚点升级 -d（C 档 phase-3 收官后的全链测试修复）

本轮打回滚点 `v-baseline-2026-12-06-d` 于 commit `135945a3d3df5477e7ee84e50e20d2d298ec6b51`（= `135945a`），固化 C 档十三拆收官后暴露并修完的三批测试欠账：（1）8 个消费测试 boot 序补 app_core.js（22b0e71，七笔迁移的最后一批）；（2）4 个测试补 app_calc.js 腿，修 A 档拆分（modelSameWeights/estMsgChars 入 app_calc）遗留的 4 红（018dc06）；（3）真页 e2e 的手抄 web/ 资源复制清单补 app_calc.js/app_data.js，修 harness 页 404 致 app.js boot 死的 7 项假红（135945a）。--full 含 post-green 钩子 ALL GREEN；E/F 双盘 bundle（14 份滚动）已固化本 commit，clone 演练复现。

| tag | commit | content |
|---|---|---|
| v-baseline-2026-12-06-d | `135945a3d3df5477e7ee84e50e20d2d298ec6b51` | C 档 phase-3 收官后全链测试修复（boot 序/app_calc 腿/真页复制清单） |

**是否已在远端？**: 是（push origin main 后 HEAD=135945a；tag 单独 git push origin 推送）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-06-d 135945a3d3df5477e7ee84e50e20d2d298ec6b51 -m "C-tier phase-3 post-completion full-chain test fixes"
```

## 2026-12-07 系列：当前最新回滚点升级到 a（toolResultText/renderMsgForCompact 迁 app_core + 三方脚本对账门禁，全套绿）

**tag**: `v-baseline-2026-12-07-a` -> `74118149fc281c70845eb6228d6252c8b30dafd0`

本轮两拍板落地：（1）C 档判留符号 toolResultText/renderMsgForCompact 逐字节迁入 app_core.js（commit a79d1b6）——两者纯叶子、调用点均在函数体内无 TDZ，为 splitForCompact/assistantMessages 解锁随迁路径；（2）新增三方脚本对账门禁 tests/test_tri_party_scripts.mjs（commit ab90e33）——index.html script 清单（权威）vs 测试 concat boot 链（冻结基线 _tri_party_baseline.json 82 文件，只许增腿不许丢腿）vs 真页 e2e 复制清单完整性，decoy 剥腿翻红实证 load-bearing；同步更新 5 处迁移波及测试锁。全套 --full REGRESSION ALL GREEN（incl. post-green）；numstat==--ignore-cr-at-eol 零行尾污染。E/F 双盘 bundle 星云白泽-bundle-20261207-001540.bundle 已含本 tag（ls-remote 探针坐实）。

**是否已在远端？**: 本地 tag、按惯例未推、留待拍板。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-a 74118149fc281c70845eb6228d6252c8b30dafd0 -m "toolResultText/renderMsgForCompact migrate to app_core + tri-party script gate; full-suite green"
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -b（C 档 B 组收官：splitForCompact/assistantMessages 迁 app_core）

**tag**: `v-baseline-2026-12-07-b` -> `04d2fc3985fd2aedd3836a87fd5fb12bb4b8b1bd`

本轮把 C 档判留符号 splitForCompact/assistantMessages 逐字节迁入 app_core.js（commit 1db0a0e），并在拆分计划登记 TDZ 前置判据 + phase-3 进度（commit 04d2fc3，即本 tag 所指）。全套 ALL GREEN、8099 在线探针绿、ledger-tag parity 绿。

**是否已在远端？**: 本地 tag、按惯例未推、留待拍板。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-b 04d2fc3985fd2aedd3836a87fd5fb12bb4b8b1bd -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -c（Batch-3A 八纯叶子 + MD_EXT 三常量迁 app_utils.js + 拆分计划中英回填）

**tag**: `v-baseline-2026-12-07-c` -> `9f7eec141ea603db6ca772334b8ec70a7e396fb3`

本条工作线（Batch-3A）回滚点，落文档回填 commit `9f7eec1`，其祖先 commit `160c327` 把 `debounce`/`sealSearchLikeName`/`estWireChars`/`fileBlock`/`reconcileRender`/`inline`/`mdEmbedOrLink`/`inlineMedia` 八纯函数 + `MD_EXT_IMG`/`MD_EXT_VIDEO`/`MD_EXT_DOC` 三常量逐字节迁入 app_utils.js（A 档纯函数库扩充，不计入 C 档 22 枚；app.js 实测净减 84 行）。代码 commit 当时 --full 含 post-green 回退复验 ALL GREEN；两 commit 均已 push origin/main（实跑 0/0 坐实）。boot 接线真根因：app_utils.js 顶部 "use strict" 使间接 win.eval 的顶层函数声明只活在本次 eval 私有作用域、不 hoist 到 realm global，分两次 win.eval 的测试须先剥 strict。三方门禁基线 _tri_party_baseline.json 114->124（ADD-only 重生成）。

**是否已在远端？**: 本地 tag、按惯例未推、留待拍板。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-c 9f7eec141ea603db6ca772334b8ec70a7e396fb3 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -e（固化已 push 的最终权威功能 HEAD c1b3e88）

**tag**: `v-baseline-2026-12-07-e` -> `c1b3e884ae00d7f9cbf9061aa097ee403482dc21`

本 tag 把**已 push 的最终权威功能 HEAD** 命名作回滚点（仿 -a/-b：指向功能 commit，非账本登记 commit 本身）。它固化本轮三项已落地改动——
① 压缩摘要预算随「压缩保留·近期原文占比」联动（`compactSummaryMaxTokens` 按 tail 预算派生 clamp、默认占比档逐字节不变）+ tail 内巨型 `tool_calls[].result` 折成回春账本指针（`foldToolResultsInTail`），commit `2ab287e`；
② 惜字炉省墨层加「新鲜度保留轮数」`freshRounds`（默认 3，豁免最近 N 轮 assistant 的 tool result，防误折本轮还要用的输出），commit `8d97884`；
③ 压缩保留·近期原文占比出厂默认 5%→3%（真源 DEFAULTS.compactTarget + index.html 兜底 + 同族静态锁 test_precondense_loopcap 三处同步），commit `c1b3e88`（即本 tag 所指）。
本轮账本补登 chore commit 在 `c1b3e88` 之上另立、未单独 tag（区别于 -c/-d 把登记 commit 本身命名作回滚点）。

**本轮实测坐实**：全套 `run_tests --quick` ALL GREEN（含新增门禁 test_compact_link_fold.mjs 13/13、test_fresh_rounds.mjs 14/14 及 N=2/N=1 两个 decoy 反向差分证 load-bearing）；`git diff --numstat == --ignore-cr-at-eol` 零行尾污染；commit 前仅精确暂存本轮文件。**未跑 --full/post-green**（如实标注，不谎称）。

**是否已在远端？**: 已在远端（`git ls-remote origin refs/tags/v-baseline-2026-12-07-e` = `fa08bb5`，deref→c1b3e88）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-e c1b3e884ae00d7f9cbf9061aa097ee403482dc21 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -d（账本补登 + 两 chore 落账后的最终权威 HEAD）

**tag**: `v-baseline-2026-12-07-d` -> `4813b017bfe688b7ab2474984a1348cce7a56bc7`

本条工作线的**最终权威 HEAD**，落账本补登 commit `4813b01`（即本 tag 所指）。其祖先链上含两笔独立 chore——`6728d0c`（RULES.md 3 条别线已生效但一直未 commit 的有效记忆落账：boot 链回归铁律 / MoveHere 送回收站静默失败改用 ParseName+InvokeVerb 轮询 / git 代理 7897 偶发 schannel 握手失败改用直连）与 `0279945`（models.json selected 运行态漂移落账：qwen4-35b → qwen3.8-flash-next-iq3_s）；再上是文档回填 `9f7eec1` 与 Batch-3A 代码 commit `160c327`。全链均已 push origin/main（实跑 0/0 坐实），并经全套 `run_tests --full` 含 post-green 真 checkout 回退复验：VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)。annotated tag 镜像当天 -a/-b/-c。

**是否已在远端？**: 本地 tag、按惯例未推、留待拍板。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-d 4813b017bfe688b7ab2474984a1348cce7a56bc7 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -f（阶段性收尾：A 档纯叶子采尽 + 固化 ext 扫描器，本轮不拆新叶子）

**tag**: `v-baseline-2026-12-07-f` -> `11b57299b8c4184c04efdba22198b5a4aa7bd5b1`

本 tag 把**已 push 的最终权威 HEAD** 命名作回滚点（本轮固化文档+工具成果，**未拆新叶子**）。它固化本轮两项已落地改动——
① `docs/app-module-split-plan.md/.en.md` 中英双版追加「阶段性收尾」节：据实标注 A 档纯叶子已采尽（AST 实测 app.js 501 个 ≥5 行顶层函数中 ext=0=0 / ext=1=0 / ext≥2=501，所有零模块级共享态耦合叶子已摘入 app_calc/app_data/app_core/app_utils），C 档转入可选深拆期；
② 把一次性 AST 候选扫描固化成可复用只读工具 `tools/scan_app_leaves.py`（按 col-0 顶层 function + body≥5 行 + ext=引用的模块级共享声明名数分三档：ext=0 可裸搬 / ext=1 走接缝 / ext≥2 C 档硬骨头；日后深拆一键重扫）。

**本轮实测坐实**：doc `git diff --numstat == --ignore-cr-at-eol` 各 8/0 零行尾污染；`tools/scan_app_leaves.py` 经 `python -m py_compile` + 真跑坐实 ext=0=0 / ext=1=0 / ext≥2=501。**本轮未拆新叶子、未跑 run_tests 全套**（如实标注，不谎称 CI green）。

**是否已在远端？**: 已在远端（`git ls-remote origin refs/tags/v-baseline-2026-12-07-f` = `8e10c1f`，deref→11b5729）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-f 11b57299b8c4184c04efdba22198b5a4aa7bd5b1 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -g（AppState 收态第一步试点：settings 渐进登记双写）

**tag**: `v-baseline-2026-12-07-g` -> `f246216765849aa6a1e2ee50b8032c3636993ab8`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第一步的小步试点回滚点。它固化已落地改动：
① `serve/web/app.js`：把顶层 `let settings` 经 `AppState.register("settings", settings)` 登记为 seam 真相源引用，
   并在 2 处整体重新赋值点（localStorage 重同步 L351 + s-apply L11353）加 runtime-guard `AppState.set("settings", settings)`
   让 seam 跟随新对象；保留 `let settings` 词法绑定（~83 harness + 150 读点零改动、行为逐字节不变）。实测 settings 恰是核心 let
   里引用面最大者（150 读点 + 3 处整体重新赋值），与施工图「从小到大」相反，因主人点名 settings 优先故先做。
② `tests/test_app_core_contract.mjs` 新增 L15a-d（锁 register + 两处 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），
   含 3 条 decoy 证 load-bearing，本地实测全绿。
③ `docs/app-module-split-plan.md/.en.md` 中英双版回填「settings 试点已启动」进度节。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 5/32/6/6 零行尾污染；全套 `tools/run_tests.py` 跑出
`REGRESSION: ALL GREEN`；`node --check app.js` 过；commit `f246216765849aa6a1e2ee50b8032c3636993ab8` 已 push origin/main（快进 1e28f4b..f246216，refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-g 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-g f246216765849aa6a1e2ee50b8032c3636993ab8 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -h（AppState 收态第二步：messages 渐进登记双写 + set guard 加固）

**tag**: `v-baseline-2026-12-07-h` -> `744273080fbf6da19a1d5544639dee601bfccc44`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第二步（续收第二个核心 let `messages`）的小步试点回滚点。它固化已落地改动：
① `serve/web/app.js`：把顶层 `let messages` 经 `AppState.register("messages", messages)` 登记为 seam 真相源引用。`messages` 是**数组**——
   原地 `push/splice/length=` 改写不改数组引用，seam 持同一引用自动可见、无需 set；仅 20 处**整体重新赋值**（`messages = 新数组`）丢旧引用，
   须 set-sync seam：在 20 处（按字节偏移定位结束分号后同行追加 runtime-guard）`AppState.set("messages", messages)`。保留 `let messages` 词法
   绑定（~83 harness + 读/mutate 点零改动、行为逐字节不变）。实测 messages 是核心 let 里引用面第二大者（仅次于 settings）。
② **set guard 加固**：初版 `if (window.AppState && ...)` 被 `test_precondense_guard/loopcap`（纯 Node makeScope eval app.js 函数源码、scope 无
   `window`）真实执行到回滚路径 `messages = original;` 时抛 `ReferenceError: window is not defined`；统一改 `if (typeof AppState !== "undefined"
   && AppState.set)`（typeof 对未声明标识符不抛，makeScope/无 window/omit app_core 三 scope 均安全短路），settings 2 处一并加固同型。
③ `tests/test_app_core_contract.mjs` 新增 L16a-d（锁 register + 20 处 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
④ `docs/app-module-split-plan.md/.en.md` 中英双版回填「messages 试点已启动」进度节。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 25/22/33/6/6 零行尾污染；全套 `tools/run_tests.py` 经 subprocess rc=0 实测
`REGRESSION: ALL GREEN`；`node --check app.js` 过；commit `744273080fbf6da19a1d5544639dee601bfccc44` 已 push origin/main（快进 c36867f..7442730，refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-h 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-h 744273080fbf6da19a1d5544639dee601bfccc44 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -i（AppState 收态第三步：maxCtx 渐进登记双写·标量）

**tag**: `v-baseline-2026-12-07-i` -> `4b033284a05dde813f4e7b82233066756c0b29e0`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第三步（续收第三个核心 let `maxCtx`，token ~47 引用面最小的标量）的小步试点回滚点。它固化已落地改动：
① `serve/web/app.js`：把顶层 `let maxCtx` 经 `AppState.register("maxCtx", maxCtx)` 登记为 seam 真相源。`maxCtx` 是**标量 number**（值类型）——与
   settings（对象）/messages（数组）不同，`register` 登记的是登记那一刻的**数值快照**（非活引用），后续 `maxCtx = X` 不改 seam 旧值，故**每个赋值点都
   必须 set-sync**（seam 真相源完全靠 set 跟随），`register` 仅登记 boot 期初值 0 占位。实测真实赋值点 2 处（L845 引擎 status poll、L846 声明窗口覆盖；
   L4190 的 `maxCtx=0` 是注释已排除）：按字节偏移定位结束分号后同行追加 `AppState.set("maxCtx", maxCtx)`（沿用 typeof 守卫）。保留 `let maxCtx` 词法
   绑定（~21 harness + 读点零改动、行为逐字节不变）。
② `tests/test_app_core_contract.mjs` 新增 L17a-d（锁 register + 2 处 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
③ `docs/app-module-split-plan.md/.en.md` 中英双版回填「maxCtx 试点已启动」进度节。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 5/2/32/5/1 零行尾污染；全套 `tools/run_tests.py` 经 subprocess rc=0 实测
`REGRESSION: ALL GREEN`；`node --check app.js` 过；commit `4b03328` 已 push origin/main（快进 331a558..4b03328，refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-i 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-i 4b033284a05dde813f4e7b82233066756c0b29e0 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -j（AppState 收态第四步：lastPromptTokens 渐进登记双写·标量）

**tag**: `v-baseline-2026-12-07-j` -> `43c19262ebd26e47b1666b201feabc002358f29f`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第四步（续收第四个核心 let `lastPromptTokens`，token ~25 标量、与 maxCtx 同型）的回滚点。它固化已落地改动：
① `serve/web/app.js`：把顶层 `let lastPromptTokens` 经 `AppState.register("lastPromptTokens", lastPromptTokens)` 登记为 seam 真相源（标量数值快照占位）。
   实测真实赋值点 5 处（均 semi；L3750 的 `= 0` 是 let 声明非赋值），标量非活引用，故**每处赋值都必须 set-sync**（字节偏移定位结束分号后同行追加
   `AppState.set("lastPromptTokens", lastPromptTokens)`，沿用 typeof 守卫）。保留 `let lastPromptTokens` 词法绑定（~11 harness + 读点零改动、行为逐字节不变）。
② **关键 scope 约束**：`lastCacheTokens` 与 `lastPromptTokens` 同一 let 行声明（L3750 `let lastPromptTokens = 0, lastCacheTokens = 0;`），但主人本轮
   只点名 lastPromptTokens，故严格只收 lastPromptTokens、不碰姊妹 lastCacheTokens（同行双赋值处只命中 lastPromptTokens 的结束分号，guard 插其后成独立语句、零误伤）。
③ `tests/test_app_core_contract.mjs` 新增 L18a-e（锁 register + 5 处 set-sync + 保留 let 绑定 + **lastCacheTokens 本轮未被收** + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
④ `docs/app-module-split-plan.md/.en.md` 中英双版回填「lastPromptTokens 试点已启动」进度节。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 8/5/36/5/1 零行尾污染；全套 `tools/run_tests.py` 经 subprocess rc=0 实测
`REGRESSION: ALL GREEN`；`node --check app.js` 过；commit `43c1926` 已 push origin/main（快进 4804055..43c1926，refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-j 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-j 43c19262ebd26e47b1666b201feabc002358f29f -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -k（AppState 收态第五步：activeId 渐进登记双写·标量）

**tag**: `v-baseline-2026-12-07-k` -> `116ba7eed91fbe82bc2da1a7ec2375bafc954671`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第五步（续收第五个核心 let `activeId`，token ~46 标量、值=session id 字符串或 null）的回滚点。它固化已落地改动：
① `serve/web/app.js`：把顶层 `let activeId` 经 `AppState.register("activeId", activeId)` 登记为 seam 真相源（值类型值快照占位）。string/null 也是
   值类型，register 登记的是值快照（非活引用），实测真实赋值点 10 处（均 semi；L1676 的 `= store.get(...)` 是 let 声明非赋值），故**每处赋值都必须
   set-sync**（字节偏移定位结束分号后同行追加 `AppState.set("activeId", activeId)`，沿用 typeof 守卫）。保留 `let activeId` 词法绑定（~28 harness +
   读点零改动、行为逐字节不变）。
② `activeId` **独占一行声明**（无同 let 行姊妹变量，不同于 lastPromptTokens/lastCacheTokens 配对），故无越界收姊妹的风险、不需负向锁。
③ `tests/test_app_core_contract.mjs` 新增 L19a-d（锁 register + 10 处 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
④ `docs/app-module-split-plan.md/.en.md` 中英双版回填「activeId 试点已启动」进度节（待续列表移除 activeId）。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 13/10/32/4/1 零行尾污染；全套 `tools/run_tests.py` 经 subprocess rc=0 实测
`REGRESSION: ALL GREEN`；`node --check app.js` 过；precondense guard/loopcap RC=0 无 ReferenceError；commit `116ba7e` 已 push origin/main（快进 45d3739..116ba7e，
refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-k 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-k 116ba7eed91fbe82bc2da1a7ec2375bafc954671 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -l（AppState 收态第六步：lastCacheTokens 渐进登记双写·标量·跨行三元）

**tag**: `v-baseline-2026-12-07-l` -> `1e179700c44441b6514be292c7ca3d283060e0f9`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第六步（续收第六个核心 let `lastCacheTokens`，token ~25 标量 number）的回滚点。它固化已落地改动：
① `serve/web/app.js`：把与 lastPromptTokens **同 let 行声明**（姊妹，`let lastPromptTokens = 0, lastCacheTokens = 0;`）的 `lastCacheTokens` 经
   `AppState.register("lastCacheTokens", lastCacheTokens)` 登记为 seam 真相源（number 值类型登记值快照占位）。每处赋值非活引用故实测真实赋值点 **4 处**
   （L4147 `= ct`、**跨行三元 L9650->L9651**、两处 `= 0`，L3750 声明行非赋值）各 `AppState.set` 同步（精确唯一锚点定位整条语句真正结束分号后同行追加，
   typeof 守卫）。保留共享 let 声明行不动（harness + 读点零改动、行为逐字节不变）。
② 本轮特殊结构：首个带「跨行三元赋值」的核心 let——通用结束符扫描会在三元中途换行处误停拆断语句，故改用精确唯一锚点逐点 replace + 断言命中
   （`=0` 处用带前文锚 `AppState.set(...lastPromptTokens...); lastCacheTokens = 0;` 避开声明行逗号前缀）。
③ `tests/test_app_core_contract.mjs`：原 L18d「lastCacheTokens 本轮不收」负向锁被本轮主人正当拍板推翻（收姊妹）翻正；新增 L20a-e（锁 register + 4 处
   set-sync + 共享 let 声明行保留且未被 set-sync + 非 col-0 不 boot-reach），含 3 decoy 证 load-bearing。
④ `docs/app-module-split-plan.md/.en.md` 中英双版回填「lastCacheTokens 试点已启动」进度节（待续列表仅剩 sessions 数组）。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 7/4/41/3/4/1 零行尾污染（test 文件 index=i/lf 已归一纯 LF）；全套 `tools/run_tests.py`
经 subprocess rc=0 实测 `REGRESSION: ALL GREEN`；`node --check app.js` + stream harness RC=0 无 ReferenceError；commit `1e17970` 已 push origin/main（快进 fe4c776..1e17970，
refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-l 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-l 1e179700c44441b6514be292c7ca3d283060e0f9 -F <msg-file>
```

## 2026-12-07 系列（续）：当前最新回滚点升级 -m（AppState 收态第七步：sessions 渐进登记·数组法·收态试点收官）

**tag**: `v-baseline-2026-12-07-m` -> `c706cdacda0a9ee7bad55db2210ba83acf6f0a35`

本 tag 把本轮**已 push 的权威 HEAD** 命名作收态大重构第七步（续收第七个、也是最复杂的核心 let `sessions`，token ~68 数组）的回滚点——**至此核心 let 收态试点七步全部完成**。
它固化已落地改动：
① `serve/web/app.js`：把 `sessions`（数组，独占一行声明、无姊妹）经 `AppState.register("sessions", sessions)` 登记数组**引用**为 seam 真相源。
   **数组引用语义**：原地 push/splice/unshift 不改引用故 seam 自动可见、不需 set（实测 11 处 mutate 全免 set）；仅 **5 处整体重新赋值**（新引用）必须
   set-sync（L359 `= store.get(...)`、L1978/L2109/L2171 `= sessions.filter(...)`、L2177 undo 回调内 `= backup`，精确唯一锚定位结束分号后同行追加，typeof 守卫）。
   保留 `let sessions` 词法绑定（~26 harness + 读/mutate 点零改动、行为逐字节不变）。
② 收态试点七步全景（覆盖对象/数组/标量三形态及全部声明情形）：settings(-g) / messages(-h) / maxCtx(-i) / lastPromptTokens(-j) / activeId(-k) /
   lastCacheTokens(-l) / sessions(-m)。
③ `tests/test_app_core_contract.mjs` 新增 L21a-e（register + 5 处整体换 set-sync + 保留 let 绑定 + 非 col-0 不 boot-reach），含**数组专属 load-bearing 锁
   L21d**（原地 mutate push/unshift/splice 行绝不得被 set-sync，证用数组法而非「每处都 set」标量法）及其 decoy，共 4 decoy 证 load-bearing。
④ `docs/app-module-split-plan.md/.en.md` 中英双版回填 sessions 进度节（宣布七步收态试点收官、核心 let 池清空）。

**本轮实测坐实**：`git diff --numstat == --ignore-cr-at-eol` 各 8/5/44/4/1 零行尾污染（test 文件 index=i/lf 保持纯 LF）；全套 `tools/run_tests.py` 经
subprocess rc=0 实测 `REGRESSION: ALL GREEN`；batch/sidebar/session-stream/store harness 单独 RC=0（jsdom 缺 EventSource 被测试自身 try/catch 捕获、与本改无关）；
`node --check app.js` 过；commit `c706cda` 已 push origin/main（快进 c074da0..c706cda，refetch 坐实 ahead/behind=0 0）。

**是否已在远端？**: 本地 tag、按 baseline 惯例未推（ls-remote origin refs/tags/v-baseline-2026-12-07-m 实测为空）。

**重建命令**（如需精确复原）：
```
git tag -a v-baseline-2026-12-07-m c706cdacda0a9ee7bad55db2210ba83acf6f0a35 -F <msg-file>
```

## 2026-12-08 系列（续）：补登 a + 升级到 b（登记日为 git 运行时系统真实日，与其余「2026-12-08 系列」节标题所指业务记账日 2026-12-01 不同）

| tag | sha | 性质 |
|---|---|---|
| v-baseline-2026-12-08-a | `752b18e9da0d01477af28e65af4503b245a5ee9b` | 自主推进「自动续跑决策卡」开关 s-autoresprop / settings.autoResumeProposal（默认关=卡内停等人工拍板，开=自动采纳推荐项续跑，独立于 autosteps）；feat 752b18e，门禁 test_autores_proposal_jsdom.mjs，本地 tag、按惯例未推 |
| v-baseline-2026-12-08-b | `99971c72759caedb2f890ffb24d9c20f37b3db61` | 自主推进「全自动模式」开关 s-autofull / settings.autoFullMode（默认关）：真空闲时注入评估元任务重新点火复用 maybeAutoDrive 驱动/Stop/人类复位/AUTO_DRIVE_MAX；双保险丝 fullModeMaxTurns(500)/fullModeMaxMinutes(2880,48h) 登记 MEM_FIELD_SPECS 真源；feat 0f5ef10 + 99971c7（默认升 2880 + CHANGELOG），门禁 test_fullauto_mode_jsdom.mjs，全套 REGRESSION ALL GREEN，本地 tag、按惯例未推 |

> 说明：这两枚 tag 名按 git 运行时系统真实日期 2026-12-08 命名（仓库 baseline 命名铁律=取系统真实日，不按业务记账日续字母），与上方多条「## 2026-12-08 系列」节标题登记的实际 tag（`v-baseline-2026-12-01-*`，业务记账日）并存、互不冲突。
## 2026-12-08 系列（续）：补登 c–f（历史漏登）+ 升级到 g（三连修复回滚点，登记日为 git 运行时系统真实日）

| tag | sha | 性质 |
|---|---|---|
| v-baseline-2026-12-08-c | `b60daa8bf8d978f695081b8abbd2c10fae32588a` | 固化「全自动模式修两 bug（修A no-tasks 围栏收手 + 修B sticky autoFullAbort）」 |
| v-baseline-2026-12-08-d | `0279512b43911f5dcb5ca6f0911a9d1a5dbcaf45` | 固化 seam 写点防漂移 static 门禁 + 文档/账本闭环 |
| v-baseline-2026-12-08-e | `228266edeb4142ab02782095adf6623219402eec` | 固化自主推进文档成果 |
| v-baseline-2026-12-08-f | `fd6500a5f3137c30b94cd483b9664179f6e245b4` | 固化 test_auto_resume seam 修复 + README 文档索引 |
| v-baseline-2026-12-08-g | `b56f1f784b53a93b22c5b6974e1e112996f6c716` | 固化本次三连修复（刷新丢流式轮 1a88d16 / 落盘间隔可调 6ab7e24 / 设置项嵌套错乱 fc6601a）+ streamSaveMs 双层基线接线锁 a83a4b4 + models.json 别线漂移落账 b56f1f7（HEAD=b56f1f7） |
| v-baseline-2026-12-08-h | `7290902ee05eff11be081b7c8b0e8df8f07cf29a` | 固化 shell `_child_env` 加 PYTHONUNBUFFERED=1（根治被 timeout 杀死的子进程块缓冲末段 stdout 真丢，即「输出被吞」中唯一落在 shell_server 本体的真实边界）；reload 自触发全局换血（shell 子进程 PID 4488,28820→22148,27424）+ 重启 8099 重绑句柄恢复（新 listener 29880）实测坐实；新进程 import 真身 _child_env() 返 PYTHONUNBUFFERED=1 自证；tests/test_shell_child_unbuffered.py 3 项全绿（运行时 exec 真身+decoy），reload 前全套 ALL GREEN（HEAD=7290902） |

> 说明：本节五枚 tag 名均按 git 运行时系统真实日期 2026-12-08 命名（仓库 baseline 命名铁律=取系统真实日），与上方多条「## 2026-12-08 系列」节标题登记的实际 tag（`v-baseline-2026-12-01-*`，业务记账日）并存、互不冲突。其中 c/d/e/f 为此前已打但漏登的历史回滚点（本轮据 git 真实存在补登以闭合 12-08 字母连续性），g 为本次三连修复权威绿点回滚点。
> 补登连锁（命名门禁机理，供日后复刻）：ledger_tag_parity 的 check_gaps 只锁「账本已登记字母的 [min..max] 区间」内的 git 真实 tag 全覆盖。本账本 12-08 这日原仅登记 a、b（区间 [a..b]），补登 g 会把区间扩张到 [a..g]，迫使 git 真实存在却落在新区间内的 c/d/e/f 一并补登（否则它们被判账本内断层、S8 翻红）。故凡「向某日续登更靠后的字母」前，须先用门禁真身 parse_rows + git_letters_by_date 跑出该日「git 真实 vs 账本登记」差集，把区间内漏登字母一次连补，勿只补刚打的那枚。

## 2026-12-14 系列

> `v-baseline-2026-12-14-a` → commit `4f8643f8a15a9548f7aaedc587c074af60006639` = `4f8643f`
>
> **固化**：B（记忆页四类卡逐条热度徽标·只读展示）+ 记忆页卡顿修复（memLineHeat 每行重 flatten 整个 mem_usage 账本致 O(rows×ledger) 冻结，改 _memLedgerRecsCached 按 usage 引用只 flatten 一次）。
>
> **验证**：三套 B 门禁 + perf 门禁登记 run_tests；全套 --full REGRESSION: ALL GREEN；post-green VERDICT: TAG IS A WORKING ROLLBACK POINT；perf 实测 cached 892ms vs CONTROL 3486ms（3.9x，喂真实 2425 账本）。
>
> **本地 tag、不推远端，E/F 双盘 bundle 兜底。**

### v-baseline-2026-12-14-b（commit `a306f2d`）：可选冷记忆自动归档(A，opt-in 可还原) + 落账 RULES 漂移

> 承接同系列 14-a 的 B 热度徽标 + 卡顿修复，进入 A（带保护的自动淘汰）。因它真改长期记忆库故极保守：默认 OFF（opt-in 五处接线镜像 memCompactLLM）+ 归档而非物理删（复用现成 `.cold.md` 冷归档语义、可还原、留 prev 快照撤销）+ 判据取最严 AND（从未被语义召回 `matched===false` + 非热 + 无 `[fixed]`/`[钉]`/`[固定]` 标记）+ 工作规则 rules 在 `pruneColdStore` 顶部与调用点 rules 判据双重拒绝、永不自动归档。纯 selector `selectColdLines` + 批归档 `pruneColdStore`，调用兜底点在超预算压缩路径、gate 在 `__SS().memAutoPrune`。事项 2：B/A 补登 CHANGELOG。随后独立 chore commit 落账别线 RULES 漂移条目（账本速览降级行 marker 须含「上一」/previous）。

> **固化**：A 冷记忆自动归档（opt-in、归档非删、rules 双拒）+ B/A CHANGELOG + 别线 RULES 漂移落账。

> **验证**：门禁 `test_mem_prune_selector.mjs`（证只选 untracked、保护 `[fixed]`/`[钉]`、保留 hot+recalled、cap 截断、拒绝 rules、无 fsDelete、留 prev 快照；DECOY 翻 eligiblity 证各守卫 load-bearing）登记 run_tests SUITES；quick 全套含三个 B 门禁 + perf + 新 selector 门禁均绿；--full 跑出 REGRESSION: ALL GREEN + post-green PARITY rc=0 + VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)；i18n 1652×2 对账绿；四代码文件 numstat==--ignore-cr-at-eol 零行尾污染。

> 命名取 git 运行时系统真实日 2026-12-14（与所指 commit a306f2d 真实 ci 同日），14-a 退居次位，续位 b。**本地 tag、不推远端，E/F 双盘 bundle 兜底。**

### v-baseline-2026-12-14-c（commit `a2e8f9f`）：记忆页冷归档可浏览/可还原入口(B) 四件套 + 落账 RULES 漂移

> 承接同系列 14-b 的可选冷记忆自动归档(A)。A 触发时只给一条带撤销的即时 toast，跨会话不可查；B 补常驻入口让人能浏览/还原冷存档。

> **固化**：后端只读端点 `GET /api/mem-cold?ws=<工作区>`（镜像 `_api_mem_usage`，读各 store 的 `<audit>.cold.md`，按 store 分组解析 `- [时间] 文本` 为 {store,count,entries}；工作区经 `_resolve_workspace` 解析，非登记工作区/不存在的目录一律回空防路径穿越；rules 永不归档故不读取；GET-only）+ 前端记忆页 `data-mem="cold"` 卡片 + subtab（三处同步：subtab 按钮 + 卡片 + 无需改 applyMemSubTab）+ 每条带「还原」走 `restoreColdEntry`（先把条目去重写回活库，再从 .cold.md 移除该行；顺序先活库后冷存，恢复行绝不两头落空；冷存重写尽力而为失败不回退已成功的活库写）+ i18n 冷归档 8 键中英各补。

> **验证**：门禁 `test_mem_cold_endpoint.py`（12 项 fake-self 直调 `_api_mem_cold`：读回分组/空 ws 回空/不存在目录回空/畸形行跳过/非 GET 405，落盘用 temp 隔离不碰真实 .cold.md）+ `test_mem_cold_frontend.mjs`（jsdom grab-closure 喂真实 DOM 渲染出 3 条目 + 3 个 `[data-cold-restore]` 按钮 + 摘要；DECOY 剥 data-cold-restore 即归零证 load-bearing；restoreColdEntry「先活库后冷存」顺序静态锁；index.html 三处同步）。两门禁登记 run_tests SUITES。

> **回退点复验**：`python tools\run_tests.py --full` 实跑 rc=0，REGRESSION (incl. post-green) ALL GREEN，post-green 钩子 `VERDICT: TAG IS A WORKING ROLLBACK POINT`（checkout 最新 tag 复验回退点可工作）。B 四条门禁（selector/gate/endpoint/frontend）均 PASS 进全套回退点复验。

> 命名取 git 运行时系统真实日 2026-12-14（与所指 commit a2e8f9f 真实 ci 同日），14-b 退居次位，续位 c。下指令时快照为 edd5a31，B 工作已将其 HEAD 前进；按 baseline tag 落最新权威 HEAD 铁律，tag 落 a2e8f9f（edd5a31 是其祖先）。**本地 tag、不推远端，E/F 双盘 bundle 兜底。**

## 2026-12-15 系列

### v-baseline-2026-12-15-a（commit `6432786`）：A 淘汰链 gate 差分门禁 + 冷归档还原腿行为门禁

> 固化两条 A/B 链路行为门禁（承接 12-14 系列的 A 实现）。①`test_mem_autoprune_gate.mjs`：抽取 app.js 超预算压缩回退处整块作 AsyncFunction，逐 free-var 注入，单变量翻转 memAutoPrune 计 `pruneColdStore` 被调次数——OFF=0（整条淘汰链惰性不触发）/ ON+knowledge=1 / ON+rules=0（调用点 `store!=="rules"` 卫语句拒绝）。②`test_cold_restore_jsdom.mjs`：以闭包 factory 注入 free-var 后以 (store,text) 驱动别线还原腿 `restoreColdEntry`，证还原核心契约「行绝不两头皆空」——live 写回在前（含 dedupe），cold 文件清理在 try/catch best-effort，cold 写抛异常时行仍留在 live；DECOY（手写等价函数把 live 写挪到 try 内 cold fsWrite 之后）在同一次 cold-write 抛异常下把行搁浅 → 证「live 先写」次序 load-bearing。含 happy/dedupe/CONTRACT/DECOY/no-op 全分支。

> **验证**：两门禁单独 node 跑 TRUE-RC 0 全绿；均登记 run_tests SUITES（autoprune_gate 紧跟 selector，cold_restore 紧跟 mem_cold_frontend）；两文件 staged numstat==--ignore-cr-at-eol 零行尾污染。

> 命名取 git 运行时系统真实日 2026-12-15（所指 commit ci 同日），续位 a。**本地 tag、不推远端，E/F 双盘 bundle 兜底。**

## v-baseline-2026-12-16-c（`007f9c9`）

- 固化本轮「RL 缺口 B（agent 自评归因）完整实现」最终权威 HEAD：P1 只读归因账本 + P2 逐字证据提取 + P3 vote（默认 off）。
- 门禁 test_mem_selfeval.mjs（22 断言）全绿；修一个 load-bearing bug（无票行自评标被 early-return 吞掉）；16 个相关门禁零改动仍全绿；/api/mem-selfeval 端点实测在线。
- 按惯例仅本地保留、未推 origin（远端 refs/tags 查无），E/F 双盘 bundle 兜底。
## v0.1.5（当前发布点）

- 固化本轮发布 **Nebula 白泽 0.1.5** 的最终权威 HEAD `a48a59e`：`CHANGELOG.md` 的 `## [Unreleased]` 固定为 `## [0.1.5] - 2026-12-18`（段内变更说明原样保留）+ `Nebula-agent/VERSION` `0.1.4`→`0.1.5`（权威源，`/api/version` 实时读）+ `Nebula-agent/serve/web/index.html` 的 `#brand-version` 兜底文本 `v0.1.4`→`v0.1.5`。
- 本发行点覆盖 0.1.4 之后累积的 **312 个 commit**（记忆强化学习 / 常用便签 / 惜字炉 / 自主推进 / app.js 模块化拆分 / E·F 双盘容灾等，详见 CHANGELOG `[0.1.5]` 段）。
- **实测坐实**：`tools/run_tests.py --full` **418 PASS / 0 FAIL**（`REGRESSION: ALL GREEN`）；post-green 钩子 `VERIFY TAG = v0.1.5` → `TAG v0.1.5 -> commit a48a59e` → `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`，复验后工作树已恢复且 clean；`/api/version` 实测返回 `{"version": "0.1.5"}`；`node --check app.js` 通过；staged `git diff --numstat` == `--ignore-cr-at-eol`（1/1/1，零行尾污染）。
- 与往常 baseline 不同，**release 点 `v0.1.*` 按惯例推远端**：已 `git push origin main`（`8f786de..a48a59e`）后单独 `git push origin v0.1.5`，`git ls-remote` 坐实远端 `refs/tags/v0.1.5 = 74bd196…`；E/F 双盘 bundle 另作容灾。
- 上一回滚点 `v-baseline-2026-12-18-d`（commit `a92574d`）退居次位，仍在 master 链上可达，未删。

### 重建命令（如需精确还原当前发布点 v0.1.5）

```bash
git fetch --tags origin          # 远端已含该 tag
git checkout -b restore-v0.1.5 v0.1.5
# 或只看不切：git show v0.1.5 --stat
```


## v0.1.5.3（上一发布点）

- 固化本轮发布 **NebulaBaize 0.1.5.3（源码版 / source-only）** 的最终权威 HEAD `b0c8258`：左上角版本号 `Nebula-agent/VERSION` 与前端 `serve/web/index.html` brand-version 兜底 `0.1.5.2`→`0.1.5.3`；`CHANGELOG.md` 新建 `## [0.1.5.3] - 2026-12-20` 段（Added：sessions 读点接管批1 + 跨区召回按相关度自动判条数；Changed：版本号 bump），中英 README 发布点叙事直引该段。
- 本发布点为 `v0.1.5.2` 之上的版本号 patch；主要改动 sessions 读点接管批1（app.js `__SESS()` 访问器 + 23 处视图纯读改走 AppState seam + 9 harness 适配，视图簇唯一剩余前置清零）+ 跨区召回按相关度自动判条数 + 采样抽屉召回上限可调框，详见 CHANGELOG `[0.1.5.3]` 段。
- **实测坐实**：版本号 bump + 文档叙事落账后 `tools/run_tests.py --quick` 全套 `REGRESSION: ALL GREEN`；README 中英一致性门禁 `test_disclaimer_parity` rc=0。（最近一次带全套 `--full` 418 PASS / 0 FAIL 复验记录的发布点是 `v0.1.5.2`。）
- 与往常 baseline 不同，**release 点 `v0.1.*` 按惯例推远端**：`git push origin main`（`96de67d..b0c8258`）后 `git push -f origin v0.1.5.3`（**移指**：原 deref 在 `96de67d`，移到含完整 CHANGELOG `[0.1.5.3]` 条目的 `b0c8258` 使 tag 快照自洽；已推 annotated tag 的强制移动属破坏性操作、主人拍板）；`git ls-remote` 坐实远端 `refs/tags/v0.1.5.3^{}` = `b0c8258`。GitHub Release `v0.1.5.3` 已建（源码归档、GitHub 自动提供 Source code zip/tarball）。
- 上一 release 点 `v0.1.5.2`（commit `21fb32e`，CHANGELOG `[0.1.5.2] - 2026-12-19`）退居历史；其上还有 `v0.1.5.1`、`v0.1.5`（账本另见 `## v0.1.5（当前发布点）` 节）。

### 重建命令（如需精确还原当前发布点 v0.1.5.3）

```bash
git fetch --tags origin          # 远端已含该 tag
git checkout -b restore-v0.1.5.3 v0.1.5.3
# 或只看不切：git show v0.1.5.3 --stat
```

## v0.1.5.4（当前发布点）

- 固化本轮发布 **NebulaBaize 0.1.5.4（源码版 / source-only）**：左上角版本号 `Nebula-agent/VERSION` 与前端 `serve/web/index.html:121` brand-version 兜底 `0.1.5.3` -> `0.1.5.4`（三方落点单一真源的前两界面落点；`/api/version` 每次请求实时读 VERSION 即生效、无需重启，资源 `?v=` 随 VERSION 自动反映）。
- 本发布点为 `v0.1.5.3`（commit `b0c8258`，CHANGELOG `[0.1.5.3] - 2026-12-20`）之上的版本号 patch；累积改动含 title 悬浮提示精修系列（MCP 折叠标题 + 10 侧栏开关共享 title 精简文案）、image-e2e-sentinel 修复、orphan patrol 扫描器等；变更明细见 CHANGELOG `[0.1.5.4] - 2026-12-23` 段。
- release tag `v0.1.5.4`（annotated）指向含版本号 bump 与账本速览 `-e` 升级的权威 HEAD `6bc092e`（版本 bump commit `0135997` 之上再叠账本 commit）；GitHub 自动提供 Source code zip/tarball。按惯例 release 点推远端（`git push origin v0.1.5.4`）。
- **实测坐实**（agent 管道）：已在运行的 8099 网关 `/api/version` 实时返 `{"version":"0.1.5.4","tag":"v-baseline-2026-12-23-e"}`；`test_index_verinject` ALL PASSED、每个 `?v=` 值 == ROOT/VERSION 内容 `0.1.5.4`。最近一次带全套 `--full` 复验记录的发布点仍是 `v0.1.5.2`（`418 PASS / 0 FAIL`）；本点 0.1.5.4 未额外跑 full（源码版、仅版本号字符串 bump）。
- 对应 baseline 回滚点 `v-baseline-2026-12-23-e`（commit `0135997`，版本 bump 点，账本速览最新指针已同步到 -e）。上一 release 点 `v0.1.5.3`（commit `b0c8258`）退居历史。

## 已知不可归属孤儿桶（2026-12-18 实测穷尽三源 · 后续勿重查）

`ledger_acc.json` 中有 9 个桶只有 `saved_bytes`/`count` 而无 `ws`。已实测穷尽全部
可能的归属来源，**三个源均无法救回**，故这批桶永久标记为「不可归属」，无需重查：

| # | sid（截断） | saved_bytes | count | 备注 |
|---|---|---|---|---|
| 1 | `(空字符串)` | 79121630 | 397 | 占全机字节 83.9%，**按构造不可拆**：折叠明细早于去重已丢失，无任何键可分 |
| 2 | `21276275-03d6-…` | 3313118 | 12 | |
| 3 | `d2990115-c012-…` | 2683690 | 272 | |
| 4 | `0bdff3c5-d0aa-…` | 2080218 | 22 | |
| 5 | `ec0f03c0-968f-…` | 541806 | 17 | |
| 6 | `2a2ebe6b-ee5e-…` | 315132 | 10 | |
| 7 | `d7f68800-75c6-…` | 168210 | 5 | |
| 8 | `convB` | 6790 | 1 | 合成哨兵，非真实会话 |
| 9 | `convA` | 5790 | 1 | 合成哨兵，非真实会话 |

**已穷尽的三个源（结论：全部无效，勿再重查）**

1. `data/ui_state.json` —— 现存 11 个会话与这 9 个 sid **零交集**。
   注意诊断陷阱：用子串 `in raw_text` 判存在会得到「9 个全部 present」的**假信号**，
   因为它们只作为刚跑完的诊断输出文本出现在会话 tool result 里；须按「值精确等于」匹配。
2. `data/audit.jsonl` —— MCP 管理审计，字段仅 `ts`/`type`/`server`/`backup`，无 sid/workspace。
3. 四份历史备份 `ledger_acc.json.prerecompute` / `.preclean.bak` / `.before-recompute` /
   `.prededup.bak` —— 全部 `with_ws=0`，它们都早于 `ws` 字段的引入。

**根因（设计层面，不是遗漏）**：`ui_state.json` 是 `sid->workspace` 的唯一真源，而它是
前端快照；会话一旦离开它，归属即永久不可恢复。`turn.jsonl` / `rounds.jsonl` /
`recall-ledger.jsonl` 三者经实测**均不带 workspace 字段**。因此唯一时机就是会话在
`ui_state` 中重新出现的那一次保存 —— 已由 `ledger_acc.backfill_orphans()` 与
`_api_store` 钩子接管（见 commit 2faf272）；此后新产生的折叠不会再成为孤儿。

**含义**：per-workspace 统计的分母里，这 88,236,384 字节（占全账本 93,028,601 的 94.8%）
永远归不到具体工作区。看 per-workspace 数字时要记得这个已知缺口，它不是 bug。

## 2026-12-20 系列（续）：当前最新回滚点升级到 i（B 档基建：补腿器扶正 boot_leg_patcher.py + 单测登记 + appstate/split-plan 视图簇结论固化，全套绿）

本轮给最终权威功能 HEAD `be012da`（`feat(b-tier-infra): 补腿器扶正为可复用脚本 boot_leg_patcher.py + 纯 stdlib 单测登记 run_tests`，其上是 `3657c77` appstate 立项 §5.4 视图簇切换实测结论中英补登、`53ed2b9` split-plan C 档 A2 止损实测结论中英补登）打命名回滚点 `v-baseline-2026-12-20-i`（**当前最新回滚点**），固化 B 档视图分层这套可复用基建 + 视图簇切分前置债结论落账。

| 当前回滚点 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-12-20-i | `be012da` | B 档基建：一次性补腿器 `_q_batch2.py` 扶正为可复用纯 stdlib 脚本 `tools/boot_leg_patcher.py`（按单条 eval 拼接语句边界判重的 boot 链 eval 腿补丁器）+ `tests/test_boot_leg_patcher.py` 22 checks 全 PASS（T1 源码锁跳过/T2-T3 按链判重不重复补/T4 幂等/T5b whole-file DECOY 证 load-bearing/T6 多链隔离/T7 self-run）登记 run_tests SUITES 主区；appstate §5.4 + split-plan C 档 A2 止损结论中英双版补登 |

**实测证据**：本轮新门禁 `test_boot_leg_patcher.py` 在 run_tests 全套中 PASS（22 checks 0 fails，含 T5b load-bearing DECOY：whole-file 前缀判重会让第二条 realm 链丢掉 app_calc 腿、按语句边界判重严格正确）；全套 --full 仅 2 个既有 flaky（`test_shell_timeout` PING 16s 高负载时序、`image_e2e_sentinel` 87s>75s 生图引擎 RAM 负载态），单跑均 rc=0 转绿坐实与本轮代码改动无关；boot_leg_patcher.py/run_tests.py numstat==--ignore-cr-at-eol 零行尾污染。

**命名日**：tag 名日 2026-12-20 = deref commit `be012da` 真实 ci 日 2026-12-20（合 `test_tag_named_date_is_ci`）。

### 重建命令（如需精确恢复当前回滚点 i）

```
git tag -a v-baseline-2026-12-20-i be012da -m "baseline 2026-12-20-i: B 档基建——补腿器扶正 boot_leg_patcher.py + 22 项纯 stdlib 单测登记 run_tests；视图簇切分实测结论固化进 appstate/split-plan 双文档（A2 止损，切视图簇前置=AppState 读点接管）。指向本轮最终权威功能 HEAD be012da。仅本地不推，E/F 双盘 bundle 兜底。"
```


## 2026-12-20 系列（续）：当前最新回滚点升级到 j（sessions 读点接管批1：__SESS 访问器 + 23 纯读改走 seam + 9 harness 适配，视图簇唯一剩余前置清零，全套绿）

本轮给 sessions 读点接管 feature HEAD `e8d3fa2`（`feat(seam): sessions 读点接管批1 — __SESS() 访问器 + 23 处视图读点改走 seam`）打命名回滚点 `v-baseline-2026-12-20-j`（**当前最新回滚点**）；其上是账本登记点 commit `3ce0760`（`docs(app-split): 回填 sessions 读点接管批1 完成态`，本账本即固化于此 HEAD）。

| 当前回滚点 tag | 指向 commit | 当日语义 |
|---|---|---|
| v-baseline-2026-12-20-j | `e8d3fa2` | sessions 读点接管批1：app.js 顶层新增 `function __SESS()` 现取活访问器（`AppState.get("sessions")||sessions`，typeof 守卫、非 col-0 boot-reach），23 处函数体内纯读 `sessions`→`__SESS()`；sessions 数组 boot 期已 register、5 处整体重赋值早已 set-sync（写侧已就位），本轮补齐读侧即读点接管整体闭环。harness 适配镜像 settings 批1 `8b35dca`：9 个 boot app.js 测试 `setSessions`/`setSeed` 重赋值 let 时补 `AppState.set("sessions", …)` seam 写入 |

**实测证据**：`node --check` app.js 过；`run_tests.py --quick` 全套 `REGRESSION: ALL GREEN`（9 个 boot app.js jsdom 运行时实测全过，sessions 读点行为等价无回归）；`run_tests.py --full` 复验含 boot 链独立形态（`_pixel_backstop_fixture` 三腿分次 eval、`test_tri_party_scripts`、`test_seam_writeset_drift`、`test_hardrefresh_sessions_load` 等）零遗漏 FAIL，post-green checkout 复验回滚点 ALL GREEN；`git numstat==--ignore-cr-at-eol` 零行尾污染。

**命名日**：tag 名日 2026-12-20 = deref commit `e8d3fa2` 真实 ci 日 2026-12-20（合 `test_tag_named_date_is_ci`）。

### 重建命令（如需精确恢复当前回滚点 j）

```
git tag -a v-baseline-2026-12-20-j e8d3fa2 -m "baseline 2026-12-20-j: sessions 读点接管批1（__SESS 访问器+23 纯读改走 seam+9 harness 适配），node --check 过/quick 全绿/--full 含 boot 链独立形态零遗漏/post-green 复验绿；视图簇唯一剩余前置清零"
```
