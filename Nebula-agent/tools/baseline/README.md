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
| `closeout_pixel_A/B/C.png` | `tests/test_closeout_pixel.py` | 续跑徽标 A/C 提醒可见、B 控制空白（差分像素真相） |
| `visual_http_*.png` | 相关 HTTP 视觉门禁 | 链接/行视觉对照 |

## 注意

- **别手动改这些 PNG**：改了也会在下次跑门禁时被覆盖。
- 本 `README.md` 本身是 `.md`，不被 `*.png` 忽略，故被 git 跟踪，作为本目录的说明常驻。
