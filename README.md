# 星云白泽 · Nebula Baize
[![License: AGPL-3.0-only](https://img.shields.io/badge/License-AGPL--3.0--only-blue.svg)](LICENSE) [![Sponsor](https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-pink.svg)](https://github.com/sponsors/WSG1988) [![ledger-tag](https://github.com/WSG1988/NebulaBaize/actions/workflows/ledger-tag.yml/badge.svg)](https://github.com/WSG1988/NebulaBaize/actions/workflows/ledger-tag.yml) [![tag-named-date](https://github.com/WSG1988/NebulaBaize/actions/workflows/tag-named-date.yml/badge.svg)](https://github.com/WSG1988/NebulaBaize/actions/workflows/tag-named-date.yml) [![Release](https://img.shields.io/badge/release-v0.1.5.4-2ea44f.svg)](https://github.com/WSG1988/NebulaBaize/releases/tag/v0.1.5.4)
> 一个**真正记得你**的本地智能体——它跨会话记住你的偏好与约定、自己从任务里学习、
> 被打断能接着干，全程在你自己机器上跑、中文母语思考。
>
> 应用层（网关 / 运行时 / 技能 / 记忆 / Web 前端）由**时空象容**原创，底层 **powered by Strata** 推理引擎。

**作者：** 时空象容

> 语言 / Language：**简体中文**（本仓库默认语言，与软件默认语言一致） | [English](README.en.md)
>
> ℹ️ GitHub 仓库主页对所有访客都只渲染默认分支上的裸名 `README.md`，**不会**按浏览器语言自动切换；因此中文（zh-Hans）访客打开主页看到的就是本页中文默认版，需要英文请点上方 English。

---

## 文档索引

- **[docs/self-drive.md](docs/self-drive.md)** — 「自主推进」5 项开关详解（界面名 / 默认值 / 触发时机 / 保险丝）
- **[docs/MEMORY-GUIDE.md](docs/MEMORY-GUIDE.md)** — 记忆与经验如何随使用变得更懂你（三库生命周期与编排、含惜字炉（CREMATOR）可逆上下文折叠机制）
- **[docs/long-running-commands.md](docs/long-running-commands.md)** — 编译 / 超大下载等长任务：超时单一真源联动（调一处 mcp.timeout_s）+ 后台分离发射与日志轮询范式

## 它凭什么不一样

大多数智能体每次开新窗口就**失忆**。星云白泽把"记住你"做进了架构——这是它和同类最本质的区别：

- **跨会话记忆，且由你拥有。** 你的偏好、文件布局、构建命令、踩过的坑，沉淀进三个独立、可审计、
  你能一键撤销的库，下次对话自动生效——不在云端黑箱里，在你自己的硬盘上。
- **会自己学习。** 每完成一个任务，它从中提炼可复用的规则/知识/经验，主动提议沉淀，确认后就长期生效。
- **被打断能接着干。** 长任务有可视化计划进度，中断后能识别真实遗留、续上未完成的部分，而不是从头再来。
- **本地优先、中文母语。** 文件、命令、对话全留在本机，可自选任意模型；思考链是中文，对你、对中文用户都是真差异化。

> 一句话：**它不只是一个会答问题的窗口，而是一个越用越懂你、且完全属于你的本地助手。**

## 自主推进：把"一个长任务"交给它自己往前推

它不必每走一步都等你点一下。设置抽屉里有 5 个开关，可按需组合——它们**互相接力、互不打架**：

- **中断后自动续跑**（默认开）：思考或调用工具途中被切断（掉线 / 看门狗 / 轮次上限）时，自动一路续跑到任务自然结束，无需手动点「继续」；只有连续续跑达硬上限（默认 24 次，可调）才熔断交回，专防真死循环烧 token。
- **压缩后自动续跑**（默认开）：长对话接近上限自动摘要压缩后，接着跑完被打断的未完成任务（3 秒撤销窗内可取消）。
- **AI 自动续跑建议**（默认关）：每次回答后，自动挑它自己给出的「下一步建议」继续推进——绿=推荐、黄=一般会自动跑，蓝=等你确认、红=不推荐则绝不自动跑。
- **自动续跑决策卡**（默认关）：它列出多方案决策卡时，自动采纳其中标注的推荐项继续；关着则停在决策卡等你拍板。
- **全自动模式**（默认关）：在「自主推进」链式驱动熄灭后的**真空闲**里，自动评估工作区、设计方案并继续执行，直到它自评"没有待办了"才停。这是个**独立总开关**，不必同时打开上面几项；若都开着，则「AI 自动续跑建议」在链上优先执行、它熄灭后全自动才接管（接力，不冲突）。并配有轮数 / 时长两道保险丝（默认 500 轮、48 小时）兜底，可随时关闭或点「停止」强制终止。

> 默认组合即"稳"：被切断、被压缩都会自己接上；要不要让它更主动，再按需开启后三项。

> 📖 各项开关的界面名称、默认值、触发时机与保险丝详解，见 [docs/self-drive.md](docs/self-drive.md)。

## 架构

一张图说清楚"本仓库发布什么"与"它跑在什么之上"：

```
+--------------------------------------------------------+
|  星云白泽 / Nebula Baize   （本仓库）                  |   <- 原创应用层
|  网关 / 运行时 / 技能 / 调度 / 记忆 / 工具             |      (AGPL-3.0, © 2026 时空象容)
|  Web 前端 (serve/web)                                  |
+--------------------------------------------------------+
                            |
             --url （HTTP / OpenAI 兼容接口）
                            |
                            v
+--------------------------------------------------------+
|  Strata 推理引擎   （运行前置，不随包发布）            |   <- 运行依赖
|  原生后端：src / include / metal / sycl / third_party  |      （由其作者独立许可）
+--------------------------------------------------------+
```

箭头 `--url` 是两者之间**唯一**的连接。本仓库 = 只有上面那个框。

### 架构取舍：为什么是 MCP，而非 CLI/API 二选一

业界常说「CLI 比 MCP 省」。星云白泽的答案是：**三者并用，各取所长**——MCP 做标准化工具层，`shell` 工具本身就是一条完整的 CLI 通道（git / python / 管道直接跑），外部服务可直连 API。这正是 2026 年研报推荐的混合形态。

把 MCP 常被诟病的短板摊开，再看它在星云是否成立：

| 常见顾虑 | 星云实测 | 结论 |
|---|---|---|
| 工具 schema 吃 context（如某 MCP 93 工具≈55K tokens） | 发给模型的 40 个工具 schema ≈ **4.0K tokens**，仅占 131K 窗口 **~3.1%** | 省无可省，非瓶颈 |
| stdio 常驻进程有开销 | 改 MCP 工具经面板 reload 换子进程即生效，**不重启网关** | 换来的是热生效与进程隔离 |
| 多 server 工具膨胀致行为不可预测 | 308 项回归（jsdom 门禁 + Python）+ 打 tag 回滚点锁死工具面 | 稳定已被锁死，推翻改 CLI 是负收益 |

一句话：**纯 CLI 省的那点上下文，抵不过失去热重载、生态发现与审计可还原的代价。** 星云已经在最优的混合点上。

> **数据来源**：上表数字由可复跑的探针脚本 [`Nebula-agent/tools/tool_count_probe.py`](Nebula-agent/tools/tool_count_probe.py) 现场实测——它按网关同款 `Executor` 拉起全部 MCP server 再计数（43 = 42 个 MCP 工具 + 1 个合成工具 `recall_tool_log`），token 为混合编码估算值。**工具数会随注册表增减而浮动**，跑一次该脚本即可重取最新快照。
>
> **版本与回滚点的数据源**：当前发布点为 [`v0.1.5.4`](https://github.com/WSG1988/NebulaBaize/releases/tag/v0.1.5.4)——在上一个有完整 CHANGELOG 条目与全套复验记录的发布点 `v0.1.5.3`（CHANGELOG `[0.1.5.3] - 2026-12-20`，commit `b0c8258`）之上的版本号 patch（左上角版本号与前端兜底 `0.1.5.3`→`0.1.5.4`，并含 title 悬浮提示精修系列、image-e2e-sentinel 修复、orphan patrol 扫描器等累积改动）。变更明细见 [`CHANGELOG.md`](CHANGELOG.md) 的 `[0.1.5.4] - 2026-12-23` 段；最近一次带全套回归复验记录的发布点是 `v0.1.5.2`（`tools/run_tests.py --full` **418 PASS / 0 FAIL**，post-green 钩子 `VERDICT: TAG IS A WORKING ROLLBACK POINT (ALL GREEN)`）。它与回滚点账本 [`Nebula-agent/docs/baseline-tag-archive.md`](Nebula-agent/docs/baseline-tag-archive.md)（英文对照 `.en.md`）保持一致；release 点按惯例推远端，并另有 E·F 双盘 bundle 容灾。release 点与 baseline 点的区别（命名、是否推远端）在上述账本中逐条列明。

---

## 这是什么

星云白泽（Nebula Baize）是本项目的**原创应用层**：智能体网关、运行时、技能、调度、记忆子系统、
工具与 Web 前端。这部分代码是为星云白泽原创撰写，也正是本仓库所发布的内容。

它**不是**推理引擎。运行时它通过一个网络端点（`--url http://127.0.0.1:8080/v1`）接入一个独立安装的
**Strata** 引擎。Strata 引擎及其原生后端**不随本版本分发**——它们是运行前置，由你自备。

## 功能特点

一个完全在你自己机器上运行、且可自选模型的本地优先智能体：

- **本地优先的网关 + 智能体循环。** 一个 OpenAI 兼容的网关（`runtime/`）在本地跑完整的工具调用
  智能体循环。你的文件、命令与对话都留在本机。
- **适配任意模型。** 既可指向本地的 **Strata** 引擎（含视觉），也可在网页 UI 里添加任意
  OpenAI 兼容的云端端点（密钥只存本机、永不推远端，详见[模型密钥托管](#安全模型密钥不进远端)；
  即时生效无需重启）。只要云端模型支持 function-calling，
  它能调用同样的本地工具。
- **约 39 个本地工具（经 MCP）。** 文件、命令、浏览器、联网搜索、调度、记忆、技能注册表等——
  全部在本地执行，不在云端沙箱里。
- **惜字炉：可逆的上下文折叠。** 长会话里它边跑边把回传给模型的历史"焚字而留底"——三层各管一件事：
  同参数且结果字节全同的重复工具结果去重（**省墨**，默认门槛 384 B、可调 64–8192）；连续 ≥2 次零命中
  的搜索/召回折成一行封口（**哑火折**，保留首尾原文）；已被后续轮读过、对下一步无用的旧工具结果折成一行
  回执（**回春账**）。三层的原文都写进一本**可还原的折叠账本**（按编号 `ledger#id` 可取回原文，账本按 8 MB
  封顶轮转）。默认开启、零配置——重复自然发生时顺手省，绝不为省而制造重复；上下文占用面板里能看到累计净省。
- **无框架的 Web 界面。** 前端（`serve/web/`）是纯 HTML/JS，无外部网络依赖，直接由网关在
  `http://127.0.0.1:8099` 提供。
- **技能与可扩展的工具面。** 添加 MCP 服务器/技能，并让智能体提议新技能；一切都被登记、审计、可还原。
- **会累积的记忆。** 你越用，它越贴合你的工作流——见下方[越用越聪明](#越用越聪明)，
  机制细节见[完整记忆与经验指南](docs/MEMORY-GUIDE.md)。
- **自愈式启动器。** 双击即启动网关看门狗，持续保活 8099（崩溃自愈重启循环），且绝不强加一个
  你未必需要的推理引擎。
- **可复现、可审计。** 一整套回归（jsdom 门禁 + Python 测试）同时守护前端与后端；删除送系统回收站，
  且用滚动 git bundle 在打了 tag 的回滚点上备份整个仓库。

## 安全：模型密钥不进远端

外部云端模型（如 DeepSeek、OpenAI）需要 API 密钥。`models.json` 会被推送到远端仓库，所以**绝不在
里面写明文密钥**——它存的是一个指向被 Git 忽略文件的**路径**：

```jsonc
{
  "id": "deepseek-flash",
  "kind": "custom",
  "base_url": "https://api.deepseek.com",
  "model": "deepseek-flash",
  "api_key_file": "../.Nebula-secrets/deepseek-flash.key",   // 只存路径，密钥本体不在这里
  "context_window": 1024000
}
```

密钥本体单独放在被 `.gitignore` 屏蔽的 `Nebula-agent/.Nebula-secrets/deepseek-flash.key`（纯文本一行）。
后端 `serve/model_registry.py` 在 `load()` 时把该文件内容读进内存、填回 `api_key` 供网关转发使用；
前端只看到 `api_key_set: true`，永不回显明文。这样：

- **你的密钥永不进 git、永不推远端**，也不会被 `secret_scan` 门禁之外的途径泄露；
- **别人 clone 源码后**：该文件不存在 → 解析出空密钥 → 在网页 UI 的模型编辑框填入自己的 API 密钥即可
  （或在 `.Nebula-secrets/` 下自建同名文件），无需改动 `models.json`；
- 想加新模型的密钥：在编辑框填一次密钥并保存，或手写 `api_key_file` 指向你的 `.Nebula-secrets/<id>.key`。

> `tests/test_secret_scan.py` + `tools/secret_scan.py` 会在每次提交/CI 扫一遍**所有被 Git 跟踪的文件**，
> 一旦发现明文 token（`sk-…`、`ghp_…` 等真实凭据形态）立即判红——把「密钥不入库」固化成机器门禁。

## 开始使用

> **获取代码（推荐）：** 星云白泽无需编译即可运行，推荐直接下载仓库首页「Code ▾ → Download ZIP」的绿色源码包——它是最新版；Releases 页里的 zip 只是旧快照。

1. **克隆后先引导一次 venv**（新克隆没有 `.venv`，不跑这步启动脚本会直接失败）：Windows 用
   `setup.bat`，Linux/macOS 用 `bash setup.sh`。它会创建 `.venv`、安装固定依赖（pillow/psutil/PySocks）、
   重写配置，并校验全部 servers + gateway 可导入。
2. 先安装并运行一个 **Strata** 引擎（运行前置），提供 OpenAI 兼容端点，如 `http://127.0.0.1:8080/v1`。
   还没安装 Strata 的用户，推荐先去 [Strata 官方仓库](https://github.com/Niko1221/Strata) 下载安装 Strata 引擎，并准备好对应的模型（GGUF pack），再回来把它接上。
3. 通过 `--url` / 模型 / 端口把本应用层指向它：**Windows** 编辑 `run_standalone.bat`；
   **Linux/macOS 不改 `.bat`**，改用环境变量传参（无需改文件）——
   `UPSTREAM_URL=... MODEL=... PORT=... bash Nebula-agent/run_standalone.sh`。
4. 启动：Windows 双击 `星云白泽.bat` 会启动一个按需拉起网关的看门狗；或直接在 `Nebula-agent/` 下运行
   `run_standalone.bat` / `run_standalone.sh`。在浏览器打开本地前端（默认 http://127.0.0.1:8099）。

### 在 Linux / macOS 上启动

上面的步骤在 Linux 与 macOS 上同样适用——POSIX 启动器已在仓库内（`run_standalone.sh` /
`gw_watchdog.sh` / `星云白泽.sh`，与 Windows 的 `.bat` 一一对应）。把第 4 步换成下面任一方式即可：

- **一键守护（推荐，等价于 Windows 双击 `星云白泽.bat`）：** 在仓库根运行 `bash 星云白泽.sh`。
  它只拉起网关看门狗 `gw_watchdog.sh`，由后者在 8099 缺失时自动拉起 `run_standalone.sh`（内建崩溃
  自愈重启循环），本脚本随即退出、不占终端。
- **前台直跑：** `bash Nebula-agent/run_standalone.sh`。直接在前台跑网关，崩溃同样有自动重启循环；
  Ctrl-C，或在 `Nebula-agent/` 下创建 `.gw_stop.flag` 可软停该循环。
- **指向自定义上游：** 脚本读取环境变量，按需传入即可（与第 3 步一致）：
  `UPSTREAM_URL=http://127.0.0.1:8080/v1 MODEL=strata PORT=8099 bash Nebula-agent/run_standalone.sh`。
  接云端端点再补 `API_KEY=sk-...`；`AGENT_MODE=0` 可切成纯透传代理模式。

前提是先按第 1 步 `bash setup.sh` 建好 `.venv`（venv 解释器为 `.venv/bin/python`，启动器会自动找到它）。
启动后用浏览器打开 `http://127.0.0.1:8099` 即可。

### 前置条件

- **Python 3.14（建议装最新补丁版；最低 3.10）** — 必需。Windows 上 `setup.bat` 会先探测本机已有的
  可用 Python（`py -3` / `where python` / 安装目录扫描）；**检测到 ≥3.10 就不再下载、也不安装**——
  只有完全找不到可用 Python 时，它才会静默下载并安装一个 Python 3.14。Linux/macOS 请自备 Python 3.14。
- **Node.js** — *运行本应用层不需要*，它只在你要跑 JS 测试套件（jsdom 门禁 / Playwright e2e）时才需要。
  星云白泽运行时是纯 Python，无 Node 依赖。
- **图像生成** — 由一个**外部 `sd-cli` 可执行文件**完成（运行时经 `subprocess` 调用）。它**不是 Python
  包、也不在 `requirements.txt` 里**；要使用出图功能请自备一个 Stable-Diffusion CLI。
- **Python 依赖** — 见 `Nebula-agent/requirements.txt`：运行时硬依赖仅 `pillow / psutil / PySocks`
  （均为预编译 wheel，无需本机编译器）。`PyYAML / send2trash / strata_tokenizer` 属可选依赖，代码用
  `try` / `find_spec` 优雅降级，故有意不列入 requirements。
- **浏览器（访问前端用）** — 需要一款**完整支持现代 HTML / CSS / JS** 的浏览器：前端大量依赖 CSS 自定义属性、`fetch` + SSE 实时流式、`async/await`、可编辑富文本输入与 `:has()` 等新选择器。**首选最新版 Microsoft Edge 或 Google Chrome**（Chromium 内核）。安卓系国产浏览器（夸克、UC 等）本质也是 Chromium/Blink 套壳，理论上可用；但其内核版本常偏旧且多有魔改，可能因缺少较新版本（如需 Chromium 105+ 的 `:has()`）或拦截弹窗/全屏而导致部分功能受限，故**可以用但非首选**，如遇异常请切回 Edge/Chrome。

## 越用越聪明

星云白泽持有一份**由你拥有、可审计的记忆**——它不藏在模型的权重里。每次对话都可能把可复用的知识
沉淀进三个相互独立、由用户门控的库，并在后续轮次里被注入上下文，于是智能体会逐步学会你的文件布局、
构建命令、命名规则与已知易错点：

- **工作规则（Rules）**——你确认过的稳定操作约定（目录/文件布局、构建部署命令、审批模型、反复出现的坑）。
- **知识库（Knowledge）**——已确认的事实、接口怪癖、环境结论（工具链行为、版本）。
- **经验库（Experience）**——简短的任务复盘（"上下文 → 决策 → 结果 → 复盘"）。

**机制（与实现逐字一致）：**

- 一个记忆 MCP 服务器（`servers/memory_server.py`）暴露 `recall`（按关键词检索跨会话记忆）、
  `ingest` / `forget` / `sources` / `read_source`（学习并管理参考文档）。检索跑在一个**情节存储**
  （`data/episodic.jsonl`）与一个**语义存储**（`data/semantic.db`）之上，两者均为纯标准库实现。

### 它会自己变好：记忆的实时强化学习

上面解决“记住”，这一层解决“**记得准不准**”。它不是训练模型权重，而是把你的反馈变成奖励信号，去重排**下一轮哪些记忆进入上下文**——即在线 learning-to-rank，当场生效、无批处理。

三级奖励信号，权重递减且人类永远最大（常量均取自实现，可逐行核对）：

| 信号源 | 来源 | 权重 |
|---|---|---|
| **你的点赞 / 点踩** | 记忆页上直接操作 | ×(1±0.5)，点踩最低不低于 25% |
| **自动归因** | 任务后判定“这条真的帮到了” | ×(1±0.1/0.2)，比人工轻 5 倍 |
| **自评引用** | 本轮真引用了哪条（需置信度≥0.6 且有原文证据） | 最多 +30% 硬封顶 |

叠加在其上的是时间衰减的热度分：`0.5^(age/14天) × (1 + log1p(hits))`，只有超过阈值 1.0 的行才获得**全文注入**，其余只给摘要。所以**你给一条记忆点一次赞，下一次对话它就更容易被想起来**。

三道防御避免“学坏”：人工点踩直接置零自评加成（人类总是最高优先）；自评权重仅 0.04，永远压不过人工与自动信号；1.3 封顶防止单条记忆独占领上下文。长期零召回的行可开启**自动归档**（可浏览、可还原，不是删除）；记忆页同时显示每条的热度与命中次数，全程可见、可撤销。

完整机制、三库生命周期，以及如何做策展，见**[完整记忆与经验指南](docs/MEMORY-GUIDE.md)**。

### 让它跨工作区互相学习：跨区主动召回 + 自动归组 + 冲突仲裁

上面讲的是**单个工作区内**的记忆。这一层让它**在你所有工作区之间互相学习**——你在一个项目里踩过的坑，换到别的项目也能自动用上。2026-12-19「方案1」三阶段全部落地：

- **跨区主动召回（A）。** 在某个区发起任务时，它会主动去**其它工作区、全局、以及所属"组"**的经验库里检索，把命中的教训注入本轮上下文，并给每条打上**来源标记**——`[经验·本区]` / `[经验·来自：打砖块]` / `[经验·全局]`。于是模型清楚知道"这条坑来自另一个项目、但仍适用"，而不是把它当成凭空冒出的话。召回条数也从 3 条提到默认 5 条，并按内容 hash 去重，跨区捞回来的不会重复。
- **自动归组 + 一键确认（B）。** 新工作区**首次启动**时，它拿工作区名 + 首个任务关键词去语义库比对，命中某个"组"的经验超过阈值，就**发一条建议**"要不要归入组 X？"——默认是**建议 + 你一键确认**，它**绝不擅自写入**（确认后才写 `<工作区>/.Nebula-memory/group.txt`）。一旦归组，该组的经验就全文常驻这个区。
- **冲突按优先级仲裁（B）。** 同一条约定在「工作区 / 组 / 全局」三层里措辞打架时，注入顺序严格按 **工作区 > 组 > 全局**——最具体的那层胜出，被覆盖的下层会带一句"已被工作区规则覆盖"的提示，不会让泛化规则悄悄盖掉你在本项目里定的硬约束。
- **记忆体检（C）。** 记忆页一个**只读**扫描端点（`GET /api/mem-scan`）定期对三库做相似度扫描（difflib，对中文按字级匹配）：**疑似重复**列给你一键合并、**同 KEY 跨层冲突**则高亮并标注"生效的是哪一条"。它只读不改、随时可看，用来防止记忆库越攒越乱。

> 一句话：**记忆不再一座座孤岛。** 跨区召回让经验流动起来，归组与优先级让流动有规矩，体检让攒出来的库不乱套。


## 许可

- 本仓库的原创应用层代码以 **[AGPL-3.0 许可](LICENSE)** 发布，并配套**商业双轨授权**（详见
  `COMMERCIAL-LICENSE.md`），版权所有 2026 **时空象容**。
- 本软件另附一份「使用行为」免责声明（使用者用途/行为后果自负），详见 **[免责声明](DISCLAIMER.md)**。
- 随包的第三方运行时依赖及其宽松许可列于 **[THIRD-PARTY-NOTICES](THIRD-PARTY-NOTICES)**。
- **Strata** 引擎**不随包发布**，也**不**在本仓库许可覆盖范围内。它是作为运行依赖的独立许可项目；
  "Strata" 名称归其作者所有——本项目 *powered by* Strata，并非 Strata 官方产品。

## 备份恢复

- 备份是滚动的 git bundle（`--keep 14`），落在 E:（主盘）与 F:（镜像）的 `星云备份\星云白泽`，
  每个都含全部 commits + 基线 tag。

克隆最新的 bundle 即可在任意回滚点还原仓库（commits + tags）：

```bat
:: 取最新 bundle 克隆还原（含全部 tag 回滚点），再 checkout 目标 tag
for /f "delims=" %%F in ('dir /b /o-d "E:\星云备份\星云白泽\*.bundle" ^| more +0') do (
  git clone "E:\星云备份\星云白泽\%%F" restore_dir
  git -C restore_dir checkout v-baseline-2026-11-21-h
  goto :done
)
:done
```

当前最新样本：`strata-bundle-20261121-182344.bundle`（HEAD 48c7338，基线 tag v-baseline-2026-11-21-j）。

实测克隆演练（备查）
坐实于 2026-11-21：克隆 bundle `182344` → checkout `v-baseline-2026-11-21-j` → 还原 HEAD `48c7338`
（一个干净回滚点；账本清理块在还原树中可读），每一步 rc 均为 0：

```bat
git clone "E:\星云备份\星云白泽\strata-bundle-20261121-182344.bundle" restore_dir
git -C restore_dir checkout v-baseline-2026-11-21-j
git -C restore_dir rev-parse HEAD   :: 应得 48c7338935399a3bd4d7eef13a2524706d45802b
```

### 容灾复验：全套回归偶红时如何坐实回滚点

把打了 tag 的回滚点确认为“真能 checkout 复验”，靠的是 `run_tests.py --full` 跑完后自动触发的
post-green 钩子：它 `git checkout` 最新 tag、复跑核心套件，全绿才打印
`TAG IS A WORKING ROLLBACK POINT`。但个别带 LIVE 真进程操作的套件（如
`test_self_suicide_guard` 的 kill-祖先链探针）在整套高并发跑时会因 CPU 争用偶发假红——它单跑稳定 RC=0。

因此首轮 `--full` 偶红时不要立刻判回归，按下列三步坐实：

1. **单跑坐实 flaky**：单独重跑那个失败测试读真实退出码；单跑 RC=0 即证它是负载竞态假红、非本轮
   回归（cmd 下读退出码要用 Python `subprocess.run(...).returncode`，勿用 `%errorlevel%`/管道串联，会被吞或错位）。
2. **排争用复跑**：等机器空闲后复跑一次 `--full`；干净绿即证首轮红是瞬时争用。
3. **以复验为准落账**：复跑 RC=0、post-green 打印回退点 WORKING 才可宣布该 tag 是真回滚点。

现已把这层竞态做进调度：`run_tests.py` 内对已知 flaky 套件加了一条“首次红→隔离重试一次”
软闸（`FLAKY_RETRY` 白名单，重试结果判定，真回归两次都红仍判红绝不掩盖），由
`tests/test_flaky_retry_gate.py` 差分门禁锁死，故全套不再被这类瞬时假红挡下。
### 改动生效顺序：websearch 下载器 / 网关路由 / 前端

排障或部署时，不同类型的改动要按各自进程重启方式生效，搞混会白改或误判"改动没生效"：

- **改 servers/*.py（如 websearch 下载器的通道/续传/可观测摘要）** → 该 server 是网关 spawn 的
  **常驻 MCP 子进程**，源码改动需重 spawn 才对实时工具生效。无需重启整个 8099：在前端 MCP 面板
  点「重载子进程」（POST /api/servers/reload = 重读 mcp_servers.json 后 new.start_all 重新 spawn 全部
  子进程、stop_all 杀旧）。代价：它是全局换血，会顺带杀掉正驱动当前 agent 回合的 shell/filesystem 等
  句柄，本会话后续 MCP 工具会报 "server process not alive"，需会话/网关重启才自愈——尽量在非会话中途点。
- **改后端网关进程代码（runtime/*.py、serve/*.py 的新路由/新逻辑）** → 这些代码在网关进程启动时
  已 import 进内存，**必须重启 8099** 才生效，reload 子进程救不了它。重启 = 自杀型动作（agent 寄生在
  监听 worker 进程树下），走 tools/_restart_8099.ps1 经 Start-Process 分离发射真杀，完成后读
  C:\Users\sk\strata_snapshots\_restart_8099_report.txt 的 killed-listener + 新监听 PID 换血坐实。
- **改前端 serve/web/*（app.js/index.html/app.css/i18n.js）** → 静态文件每次请求读盘，**浏览器硬刷新
  （Ctrl+Shift+R）即生效**，不必重启 8099；但浏览器旧缓存是第一嫌疑，刷新无效就清缓存再看。

一句话查表：易变业务逻辑优先做成 servers/ 下的 MCP 工具（reload 即热生效、不碰网关）；不得不进网关进程的核心才接受重启 8099。

### 回滚点研判：tag 指向 feature 完成点、bundle 固化含账本的 HEAD

打 baseline 回滚 tag 通常要配套把该 tag 补登进账本（`docs/baseline-tag-archive.md` 中英两本），而补登本身是一个新的 docs commit，会让 HEAD 前进到 tag 目标的**子孙**。此时：

- **tag 保持指向 feature 完成的那个 commit**（账本速览里 `-i` 的 pointer 也如实记录这个 deref），  **不要为"让 tag 指向最新 HEAD"而把 tag 挪到新 commit**。账本的 deref 核对  （`test_ledger_tag_parity`）锁的是"速览记录 == tag 实际指向"，挪 tag 会让二者失配变红。
- **bundle 要固化含账本登记 commit 的最终权威 HEAD**（即账本那个 docs commit）。它是 tag 目标的  子孙，`--all` 一并带上 tag pointer；`git checkout <tag>` 仍得到干净可用的代码树，只是该 tag 处  账本尚未出现 `-i` 那行（登记在子 commit）——这是预期的，不代表回滚点损坏。
- 一句话：**tag 的 deref 与账本一致性优先于"让 tag 落在最终 HEAD"**；最终权威 HEAD 由 bundle 兜底。


## 迁移到新机器

把这套安装整体搬到另一台机器：双击 `记忆迁移.bat`（Windows）/ 运行 `记忆迁移.sh`（Linux/macOS），
它会把**不在 git 里的自治记忆**——`.Nebula-memory/`、密钥 `.Nebula-secrets/`、语义索引
`data/semantic.db` 及关键 data 文件，连同全部被跟踪源码/配置——打包成一个 zip 丢在仓库根旁。拷到
新机解压到任意路径（勿写死盘符），双击 `setup.bat` / `bash setup.sh` 自动重建 venv 并把所有绝对路径
重指到新位置。

- **默认带语义索引库**（`data/semantic.db`）：新机开箱即有完整语义检索，无需任何操作。
- **想让迁移包更小**：加 `--no-db`（`记忆迁移.bat --no-db` / `bash 记忆迁移.sh --no-db`）会剔除
  `data/semantic.db`（约 62MB，是 zip 体积大头）。它只是从文本派生的可重建索引——包内仍带
  `knowledge.md` / `experience.md` 与 `episodic.jsonl`，新机 setup 装好后**对我说一句「重建语义索引」**，
  我会据此在几秒内重建语义检索（近似恢复，非逐字）。
- **安全提醒**：迁移包内含私密库 `private.md` 的**明文**（恢复码/问答只存哈希，但库正文本身是明文）——这个 zip 拷到别处或落到新机时等同携带隐私明文，落地机器请当作**敏感介质**保管。

### 换机器后：手动补回本机 git 忽略规则

`.git/info/exclude` 不进 git、也不进 bundle 备份，是**本机专属**配置。跨机器 clone（或用迁移包重建）后它会回到 git 出厂默认（只剩注释），本仓库靠它保护的私有文件会**裸奔进 `git status`**。到新机器后，请在 `.git/info/exclude` 末尾手动补回以下商业授权保护规则：

```
# 商业授权填空模板（本地专属，永不远端）
COMMERCIAL-LICENSE-TEMPLATE.md
COMMERCIAL-LICENSE-*.md
```

> 这些规则**绝不能**固化进跟踪的 `.gitignore`——那会把「本项目维护商业双轨授权」的意图暴露到远端。保持 info/exclude 本机专属，换机器时手动补。


### 换机器后：若重新启用稀疏检出（sparse-checkout），勿漏 CHANGELOG.md

`.git/info/sparse-checkout` 与上面的 `.git/info/exclude` 一样，**不进 git、也不进 bundle 备份，是本机专属配置**——换机器后规则会一并丢失。本仓库现处 `core.sparseCheckout=false`（稀疏检出已关闭），所以这层是**防御性**的：历史上 CHANGELOG.md 曾被稀疏规则排除，导致它虽被 git 跟踪却在 `git status` 里显示、而工作树缺失（`i/lf w/missing`），每次编辑都得先 `git checkout-index -f --ignore-skip-worktree-bits -- CHANGELOG.md` 恢复才改得动。为免重启用稀疏时再踩这个坑，已在该规则文件末尾加了一条 `/CHANGELOG.md`（锚定仓库根的检出白名单）。**日后若重新 `git sparse-checkout init`，请保留这条规则，勿漏。**

## Strata 引擎升级后的性能调优保留

本仓库不自带 Strata 引擎。若你给 Strata 配了**会话缓存调优**（如 `--conversation-cache-slots 20 --conversation-cache-mib 32768`），升级 Strata（解压一个类似 `Strata-0.2.15` 的新版文件夹）时，这些 flag 会被新版 setup 生成的出厂 config 丢掉。把它们写进引擎 config 的 `user_args` 字段即可跨升级保留（该字段不在 setup 的重写键内、每次启动都被权威合并）；在 `args` 里也补一份，可让新版引擎下次启动立即生效。

---

*原创应用层 © 2026 时空象容 · AGPL-3.0（双许可）。Powered by Strata。*
