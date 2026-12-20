# boot 链适配清单：『按语句判重』与『whole-file 判重』结果不同的文件（切 view 簇时需逐链定制）

由 `tools/boot_leg_patcher.py` 对真实 `tests/` 数据 dry 跑生成（纯函数、不写盘）。

**判据**：boot 链补腿有两种朴素算法——
- **按单条 eval 拼接语句边界判重**（boot_leg_patcher 现行算法）：每条链只看它自己那条 concat 表达式之前文，决定缺哪些已拆模块腿。
- **whole-file 前缀判重**（朴素对照）：每条 eval 都用『从头到该点』的全前缀判缺腿。

两者结果会不同的文件 = 切 view_sessions 簇时**不能一把 whole-file、必须逐链定制**的 boot 链。漂移分两个方向：
- **漏补**（whole-file 补腿数 < 语句判重）：同文件多条 realm 链时，前一条链补过的模块让 whole-file 误判『前文已具』，从而**漏补后续链**所需的腿（boot 缺声明）。
- **多补**（whole-file 补腿数 > 语句判重）：单链但 whole-file 把已在别处声明过的模块又补了一遍，引发**重复声明**（如 `TOOLCALL_TAG_RE already declared`）。

共 **20 个文件** 两种判重结果不同（漏补 19、多补 1）：

| 文件 | boot 链数 | 语句判重补腿 | whole-file 补腿 | 差(漏-/多+) | 方向 / 受影响模块 |
|---|---|---|---|---|---|
| `test_chunked_compact.mjs` | 4 | 16 | 8 | +8 | 漏补：`app_calc`, `app_core` |
| `test_backspace_delete_chip.mjs` | 2 | 7 | 6 | +1 | 漏补：`app_calc` |
| `test_chip_text_rescue.mjs` | 2 | 7 | 6 | +1 | 漏补：`app_calc` |
| `test_contention_backoff_jsdom.mjs` | 2 | 7 | 6 | +1 | 漏补：`app_calc` |
| `test_question_key_contenteditable.mjs` | 2 | 8 | 6 | +2 | 漏补：`app_core` |
| `test_sidebar_tree.mjs` | 2 | 3 | 2 | +1 | 漏补：`app_data` |
| `test_spark_favfilter_jsdom.mjs` | 2 | 6 | 4 | +2 | 漏补：`app_calc`, `app_core` |
| `test_spark_filter_categories_jsdom.mjs` | 2 | 6 | 4 | +2 | 漏补：`app_calc`, `app_core` |
| `test_switchback_paint.mjs` | 2 | 5 | 4 | +1 | 漏补：`app_core` |
| `test_uistate_migrate_jsdom.mjs` | 2 | 8 | 6 | +2 | 漏补：`app_calc` |
| `test_ws_persona_count.mjs` | 2 | 7 | 6 | +1 | 漏补：`app_calc` |
| `test_app_utils_jsdom.mjs` | 1 | 4 | 3 | +1 | 漏补：`app_core` |
| `test_auto_resume.mjs` | 1 | 4 | 2 | +2 | 漏补：`app_calc`, `app_core` |
| `test_compact_overflow_quiet.mjs` | 1 | 4 | 2 | +2 | 漏补：`app_calc`, `app_core` |
| `test_engine_waterline.mjs` | 1 | 4 | 3 | +1 | 漏补：`app_core` |
| `test_inject_positive_jsdom.mjs` | 1 | 3 | 2 | +1 | 漏补：`app_calc` |
| `test_model_dot_norm.mjs` | 1 | 3 | 4 | -1 | 多补：`app_calc` |
| `test_private_card_render_jsdom.mjs` | 1 | 4 | 2 | +2 | 漏补：`app_calc`, `app_data` |
| `test_private_gate_jsdom.mjs` | 1 | 4 | 3 | +1 | 漏补：`app_calc` |
| `test_spark_edit_nodrag.mjs` | 1 | 4 | 3 | +1 | 漏补：`app_calc` |

**结论**：切 view_sessions 簇时，上述文件必须按单条 eval 拼接语句边界判重补腿（即 boot_leg_patcher 现行算法）；whole-file 判重会在多链文件漏补后续 realm 腿（丢 `app_calc`/`app_core`/`app_data` 声明），或在单链文件多补引发重复声明——两个方向都需逐链定制，不能一把套用 whole-file。
