# Pixel Evidence Archive

[简体中文](README.md) | **English**

This directory archives *screenshot evidence* — for reviewing how certain frontend
changes look at the final pixel level in a real browser. The images are headless-browser
screenshots of faithful harness pages (see per-image notes), reproducing only the targeted
local structure rather than a full production page.

## Tuning-card related

| File | Note |
|------|------|
| `tune_shot_narrow.png` | Summary rows of the tuning card's two sub-sections under a narrow column (340px); first line ≤48 chars, ellipsis not triggered |
| `tune_shot_narrow2.png` | Same, but first line >48 chars triggers `slice(0,48)+…` truncation+ellipsis; clean wrap under narrow column, no horizontal overflow |
| `tune_expand_before.png` | Knowledge sub-section in **collapsed state**: only the summary row "共 3 条 · 条目 A：…" visible, vote list hidden, arrow ▸ |
| `tune_expand_after.png` | **After clicking the summary row**: vote list items A/B/C fully expanded, arrow becomes ▼, 👍/👎 counts render fine, no broken image/overflow |

Code locations: the standalone tuning card on the memory page (`serve/web/index.html`,
`data-mem="tuning"`); summary filling + click-to-expand/fold live in `serve/web/app.js`
(`renderStoreLines` optional `summaryEl` + delegated handler `closest(".mem-subhead, .mem-tune-sum")`).
Gates: `tests/test_mem_subsec_nofold.mjs`, `tests/test_mem_tune_summary.mjs`, `tests/test_mem_tuning_topcard.mjs`.

> These pngs are ignored by the repo-root `.gitignore` global `*.png` rule; when archived
> here they are force-tracked via `git add -f` so they ride along in the bundle backup and
> stay restorable (runtime assets are not committed, but **evidence** is an asset worth keeping).
