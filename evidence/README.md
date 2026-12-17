# 像素证据归档（Pixel Evidence）

**简体中文** | [English](README.en.md)

本目录归档「实测截图证据」——供回看某些前端改动在真实浏览器下的最终像素表现。
图由无头浏览器对忠实 harness 页截图产生（见每张说明），非生产页面整页，仅复现目标局部结构。

## 逐行调权卡（tuning card）相关

| 文件 | 说明 |
|------|------|
| `tune_shot_narrow.png` | 调权卡两子节摘要行在窄栏（340px）下的换行表现（首行 ≤48 字符，未触发省略号） |
| `tune_shot_narrow2.png` | 同上，但首行 >48 字符触发 `slice(0,48)+…` 截断省略号；窄栏干净换行、无横向溢出 |
| `tune_expand_before.png` | 知识库子节处于**折叠态**：仅摘要行「共 3 条 · 条目 A：…」可见，投票列表隐藏，箭头 ▸ |
| `tune_expand_after.png` | **点击摘要行展开后**：投票列表条目 A/B/C 全部展开，箭头变 ▼，👍/👎 计数正常，无破图无溢出 |

对应代码落点：记忆页独立调权卡（`serve/web/index.html` 的 `data-mem="tuning"`），
摘要行填充与点击展开折叠在 `serve/web/app.js`（`renderStoreLines` 可选 `summaryEl` +
委托处理器 `closest(".mem-subhead, .mem-tune-sum")`）。门禁：`tests/test_mem_subsec_nofold.mjs`、
`tests/test_mem_tune_summary.mjs`、`tests/test_mem_tuning_topcard.mjs`。

> 这些 png 因仓库根 `.gitignore` 的 `*.png` 全局规则被忽略，归档到本目录时以 `git add -f`
> 强制纳入跟踪，使其随 bundle 备份可还原（运行时资源不入库，但**证据**属需留存的资产）。
