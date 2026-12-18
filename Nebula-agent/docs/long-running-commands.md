**简体中文** | [English](long-running-commands.en.md)

# 长任务命令：编译 / 超大下载怎么办

> 适用：跑全套回归、`pip install` / `npm build` 等编译安装、数 GB 模型或素材下载。
> 这类命令常超过单次 shell 超时（默认上限 300 秒），硬等会把整轮 turn 预算耗光还拿不到输出。

## 先懂机制：超时是「单一真源」联动的

shell 工具单次 `timeout` 的上限（**上限**值）**不再写死**，而是从网关传输超时自动派生，只调一处即可：

| 优先级 | 来源 | 说明 |
|---|---|---|
| 1 | `STRATA_SHELL_MAX_TIMEOUT` | 手动钉死的绝对上限（留空=不启用；范围 30–3600） |
| 2 | `mcp.timeout_s − margin` | **默认生效**：派生自 `config/mcp_servers.json` 的 `mcp.timeout_s`，减 `margin`（默认 30 秒，可用 `STRATA_SHELL_TIMEOUT_MARGIN` 调） |
| 3 | `300` | 兜底：独立直跑该 server、无网关注入时的旧默认 |

- **要放宽，只改一处**：把 `config/mcp_servers.json` 里 `"mcp": { "timeout_s": … }` 调大（如 900），reload 子进程后 shell 上限自动跟到 `900 − 30 = 870`。不再需要「两处手动协调、漏一处就假超时」。
- 为什么留 `margin`：留一点传输余量去回收卡死的调用——否则网关会先于本 server 放弃，你就只看到一个没头没尾的「超时」而不知真实原因。
- 改完生效方式：改的是 `config/mcp_servers.json` 的 mcp 块 → 在 MCP 面板点「重载子进程」即可（不必重启网关）。

### 超时有两层：transport 钳制 + per-server 上限

上面派生出的 shell/browser 上限与网关自身的 `mcp.timeout_s` 是**两层不同语义**，排障时别混：

| 层 | 真源 | 出厂值 | 钳制范围 |
|---|---|---|---|
| transport（外层·网关 per-call 传输超时） | `config/mcp_servers.json` 的 `mcp.timeout_s` | 330 | executor 读入时钳到 **[10,3600]**（`MCP_TIMEOUT_MIN/MAX`）；越界在网关 stderr 打 clamp 警告，绝不静默吞 |
| per-server 上限（内层·shell/browser 派生） | server 内 `_MAX_TIMEOUT` 派生 | `transport − margin[默认30]` | server 侧钳到 **[30,3600]**（下限 30 保证本 server 永远比 transport 先收） |

- **两层上界都对齐 3600 是故意的**：`tests/test_mcp_timeout_clamp.py` 的 C13 做跨文件上界对齐差分——任一处改而另一处没跟上即红，防「两层天花板悄悄漂移」复发。
- **不要把两层数值设成一样**：`margin` 是 load-bearing。若 `transport == ceiling`（margin=0），网关会**先于**本 server 放弃，又退化成那个没头没尾的「神秘超时」。
- 排障口诀：看到「神秘超时」先确认 `mcp.timeout_s > per-server 上限`（即 margin 未被抹平）；填了离谱的 timeout 看网关 stderr 有没有 clamp 行。
- 生效方式：`mcp.timeout_s` 由网关读 → 改完在 MCP 面板点「重载子进程」让 transport 钳制在新 spawn 生效；executor 钳制逻辑本身属网关代码（runtime/executor.py），改动要重启 8099 才进实时工具。

## 选路：单次长 timeout 还是后台分离？

| 任务体量 | 建议 |
|---|---|
| 几分钟内、需看到完整输出（多数编译 / 安装 / 中等下载） | 单次 `timeout` 调大（受上面派生上限约束），**前台跑**直接拿结果 |
| 十几分钟到数小时（超大下载、训练、超大型构建） | 走下面「分离发射 + 轮询日志」，**不要**把单次 timeout 拉到天际——那会掩盖真·hang、占满整轮预算 |

## 后台分离发射 + 日志轮询（推荐范式）

把长任务脱离本轮会话在后台跑，输出重定向到日志文件，之后**另起调用**轮询日志。

### 发射（PowerShell 分离发射）

```powershell
# 用 Start-Process 分离发射：子进程不挂在本 shell 进程树下，本调用立即返回
$log = "E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log"
Start-Process -FilePath "cmd" -ArgumentList "/c", "你的长命令 > `"$log`" 2>&1" `
  -WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id
```

记下返回的 PID。`-WindowStyle Hidden` 免弹抢焦点控制台窗（无 UI 会话下尤其要紧）。

### 轮询日志（每次只看尾部，别 sleep 空等）

```powershell
# 每来一轮调用就跑一次：看尾部 + 判进程是否还在
$log = "E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log"
if (Test-Path $log) { Get-Content -LiteralPath $log -Tail 40 } else { "尚未产生日志" }
# 把 <PID> 换成发射时记下的进程号；输出为空即已结束
Get-Process -Id <PID> -ErrorAction SilentlyContinue | Select-Object Id, CPU, StartTime
```

要点：
- **不要在单条 shell 命令里用 `ping`/`timeout /t` 空转等待**——那既占满该次 timeout，又拿不到中途进展。正确做法是每次 agent 调用的开头轮询一次日志尾部。
- 进度类命令（如带进度条的下载/训练）把进度流**重定向到文件**而非管道，否则进度流填满 pipe buffer 会卡住被采样进程。
- 任务结束判据：日志文件写满预期终态（如下载完成行 / `BUILD SUCCESS`）或对应 PID 已不在进程表里。

### 收尾

任务跑完后，把日志文件按需送回收站（`Shell.Application` COM，勿物理删）：

```powershell
(New-Object -ComObject Shell.Application).Namespace(10).MoveHere("E:\Nebula\NebulaBaize\Nebula-agent\data\longjob.log", 0x110)
```

## 关联

- shell 工具超时联动契约：`tests/test_shell_timeout_linkage.py`（transport 900 → 870 为 load-bearing 差分）。
- 下载走流式 socket 超时（`websearch__download` 单独特批 660 秒），与上面的总时长上限是两条独立通道。
