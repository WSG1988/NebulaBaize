# 星云白泽 v0.1.6 改动说明（待发布）

**整理日期**：2026-12-18　|　**预备版本**：`0.1.6`　|　**当前版本**：`0.1.5.1`　|　**tag**：未打

星云白泽是一个**真正记得你**的本地智能体：跨会话记住你的约定、自己从任务里学习、被打断能接着干，全程在你自己机器上跑、中文母语思考。它通过 OpenAI-compatible 端点接入你自备的 **Strata** 推理引擎。

> 本版本聚焦「惜字炉」（折叠账本）的**存储健康**：修掉一条一直在写重复数据的写链，把出厂轮转封顶从 8MB 提到 16MB，并一次性压缩了现有账本。全部改动见 [`CHANGELOG.md`](CHANGELOG.md) 的 `[Unreleased]` 段。

## 本版本带来什么

### 修复

- **折叠账本第三条写链（链 C / 浏览器侧）漏判重，56% 是重复行**。写 `recall-ledger.jsonl` 的有三条独立 append 链：链 A `cremator.park_folds`、链 B web 网关 fold 落盘、链 C 前端 `parkFoldLedger`→POST。链 A/B 已按 id 判重，唯独链 C 没传 dedup；而前端 `apiMessages()` 每次发送都会对整个 wire 副本重新折叠并重投，同一 body 于是每轮被重复 park 一次。实测活动账本 792 条里 577 条是 (id, body) 完全相同的重复。现新增 `_ledger_has_pair(path, id, body)` 并把 dedup 分支改为按 **(id, body) 对**判重：全同→跳过，同 id 变 body→仍追加（保住端点 tail-wins「重投更新 body」契约）。三条链判据自此一致。

- **折叠账本轮转出厂默认 8MB→16MB**。去重消除冗余后，把出厂轮转封顶提到 16MB，使磁盘可回查历史约翻倍。单一真源 `ledger_cap.CAP_MB_DEF`、cremator 兜底、前端 `MEM_FIELD_SPECS.ledgerCapMb.def`、`index.html` 兜底值与 i18n 中英说明全部同步；本机快照与 ui_state 亦置 16，无需手动点按钮即生效。

### 新增

- **回归锁 `tests/test_chainC_pair_dedup.py`**（10 项，含 DECOY）：锁住链 C 的 (id, body) 对判重语义——同 id 同 body 跳过、同 id 变 body 追加、不同 id 追加、GET 按 id 返回最新 body、盲 append 会累积重复的 DECOY。`test_chainB_concurrent_park` 的 S1 接线锁同步更新；`test_mem_field_specs_parity` 出厂默认断言 8→16。

- **一次性压缩现有账本，释放 938 条重复行**：活动账本 834→254 行、归档 578→220 行，唯一 id 零丢失；压缩前各留备份，确认无误后送回收站。

- **跨区召回改为「按相关度自动判定条数」+ 采样抽屉新增「召回条数上限」可调框**。跨工作区主动召回不再写死固定 5 条：以本轮检索的最高 bm25 分为基准、只保留 ≥ 最高分×0.5 的命中，自动砍掉弱相关尾部，注入条数随匹配质量自适应，零额外 LLM 调用；`top_k` 降级为上限护栏。采样抽屉「正文保底」旁新增「召回条数上限」框（默认 5），框值经 chat body 抵达后端、可调真生效。

## 回滚点

本轮改动的权威回滚点是 `v-baseline-2026-12-18-k`；更早的逐笔回滚点见 `docs/baseline-tag-archive.md`（中英对照）。

```bash
git checkout v-baseline-2026-12-18-k
```