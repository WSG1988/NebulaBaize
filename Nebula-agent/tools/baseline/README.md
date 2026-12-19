# tools/baseline/ —— 门禁视觉锚（再生型，不进 git）

本目录存放**真像素/视觉回归门禁**跑成功后写下的基线截图，作为「门禁跑对了」的一次性可视凭证。
它们是**再生型产物**：每次对应门禁跑到 PASS 都会整体重写覆盖，不是手工维护的资产。

## 为什么不进 git

- 根 `.gitignore:19 *.png` 把这里所有 PNG 全部忽略，属运行时资源。
- 判定已聚合进门禁 stdout（exit 0 = 绿），截图只是失败排查时回看「当时渲染长啥样」的辅助，
  不参与 CI 判定，也不作为版本化对照物。
- 要恢复某张锚图：跑对应门禁即可重新生成（无需从 git 取）。

## 现有锚图与生成它的门禁

| 文件 | 由哪个门禁生成 | 含义 |
|---|---|---|
| `mem_scan_pixel_FULL.png` | `tests/test_mem_scan_pixel.py`（PIXEL GATE OK） | 记忆体检 C1 簇 + C2 冲突：生效层绿 tint `rgb(236,253,245)` / 被覆盖层琥珀 tint `rgb(255,246,224)` + 两徽标，配色高亮肉眼可见 |
| `mem_scan_pixel_EMPTY.png` | 同上（差分控制态） | 无 C1/C2 的空态：无 scan 层、两 tint 像素 ≈ 0 |
| `closeout_pixel_A/B/C.png` | `tests/test_closeout_pixel.py` | 续跑徽标**可见性差分**（单变量=提醒是否渲染）：A/C=提醒**已渲染可见**（截图非白像素 >> 阈值），B=隐藏控制态**近空白**（远低于阈值）；证徽标 DOM 真进可见子树、「代码里有」不等于「像素上画得出」 |
| `visual_http_{good,bad,noline}.png` | `tests/test_visual_http_render.py` | **目录差分**（单变量=页面所在目录，两 fixture 字节全同）：`good`=页面放 doc-root、相对 CSS 正常解析 → 完整渲染（非白像素高）；`bad`=同页放 `web/` 下、相对 CSS 变 `web/web/` → 404 样式塌陷近黑；`noline`=额外剥离页面里的 `<link href=…/tokens.css>` 样式表标签作对照 |
| `visual_http_real_{good,bad,nolink}.png` | 同上（真页面变体） | 真实 index.html 版的同三态：`good`/`bad` 同为目录差分（`_real_bad` 放 `web/` 下 404 塌陷）；`_nolink`=剥掉 `<link href=…/tokens.css>` 后非白像素 156000→10101 骤降，证该 stylesheet link 是 **load-bearing**（承载全部样式） |

## 注意

- **别手动改这些 PNG**：改了也会在下次跑门禁时被覆盖。
- 本 `README.md` 本身是 `.md`，不被 `*.png` 忽略，故被 git 跟踪，作为本目录的说明常驻。
