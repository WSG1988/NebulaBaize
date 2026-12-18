# 星云白泽 v0.1.5.1 发布说明

**发布日期**：2026-12-18　|　**版本**：`0.1.5.1`　|　**tag**：`v0.1.5.1`

星云白泽是一个**真正记得你**的本地智能体：跨会话记住你的偏好与约定、自己从任务里学习、被打断能接着干，全程在你自己机器上跑、中文母语思考。它通过 OpenAI 兼容端点接入你自备的 **Strata** 推理引擎。

> 本版本是 `v0.1.5` 的**收尾补丁版**：v0.1.5 发布之后又产生了 6 个 commit（2 个真实修复 + 4 项文档），它们没有进入 v0.1.5 的快照，故以 `0.1.5.1` 独立成版。完整明细见 [`CHANGELOG.md`](CHANGELOG.md) 的 `[0.1.5.1] - 2026-12-18` 段。

## 本版本带来什么

### 修复

- **根治 `data/backup.log` 乱码**。备份相关脚本（`backup-bundle.py`、`backup_parity_check.py`、`backup_precheck.py`、`rotate_log.py`）打印中文盘符路径时未指定编码，Python 便按控制台代码页写出——GBK 控制台下写出的字节是 GBK，之后任何按 UTF-8 读的读者都看到 `鏄熶簯鐧芥辰`。现在四个脚本各钉死两行 `sys.stdout/stderr` 为 UTF-8。已用 A/B 实测坐实根因：未修的子进程写 GBK、已修的写 UTF-8，即使清空 `PYTHONIOENCODING` / `PYTHONUTF8` 亦然。
- **编码门禁补齐读侧检查**。除已修的写入侧外，还记录了乱码的第二层真因：PowerShell 5.1 的 `Get-Content` 默认用系统 ANSI 代码页解码，所以即便文件本身是好的 UTF-8，不加 `-Encoding UTF8` 读出来照样乱码。门禁现在同时断言 `data/backup.log` 本身必须是纯 UTF-8，某个写入方一回归就报错。

### 文档

- **README 中英两版补上「记忆的实时强化学习」介绍**。该功能早已落地在跑（`data/mem_feedback.json`、`mem_self_eval.json`、`mem_usage.json` 均有真实数据），但 README 对它零介绍，对外文档与变更记录严重脱节。现在公开三级奖励信号权重（人工 ±0.5 且点踩 floor 0.25 / 自动 ±0.1、0.2 / 自评 0.04 且置信度 ≥0.6 需原文证据、硬封顶 1.3）、时间衰减热度分 `0.5^(age/14天) × (1 + log1p(hits))`（过阈 1.0 才全文注入、其余仅摘要）、三道防「学坏」防线，以及可还原的自动归档说明。**所有数值均取自实现真身 `serve/web/app_utils.js`，非据记忆。**
- **新增 `RELEASE-NOTES-0.1.5.md` 与 `.en.md`**，并在 README 补上版本与回滚点的数据源段落——发布说明从「只在 CHANGELOG 里」升级为独立的对照文档，README 亦明确当前发布点及其 418 PASS / 0 FAIL 的复验依据。

## 快速开始

```bash
git clone https://github.com/WSG1988/NebulaBaize.git
cd NebulaBaize
git checkout v0.1.5.1
```

Windows：先双击 `setup.bat`，再双击 `星云白泽.bat`。
Linux / macOS：`bash setup.sh` 后 `bash 星云白泽.sh`。

前置要求：Python 3.10+，以及一个 OpenAI 兼容的推理端点（自备 Strata 即可）。

## 复验与容灾

- 回归门禁：`python Nebula-agent/tools/run_tests.py --full`
- 发布点按惯例推远端（`git push origin v0.1.5.1`），另有 **E/F 双盘滚动 git bundle**（`--keep 14`）作离线还原兜底。

---

简体中文 | [English](RELEASE-NOTES-0.1.5.1.en.md)
