# 月港视觉对照 · 7a2a4ce

三个独立切片。不改联机、存档或出题。第一项经典和第二项独立 AI 直接使用离线构建；第三项受旧 PR 占用，仅交付组件与隔离验收脚本。

| 入口 | 原版 → 本版 | 触屏仿真 |
| --- | --- | --- |
| 经典单人 | [前](evidence/before-classic-1366.jpg) → [后](evidence/after-classic-1366.jpg) · [1920 前](evidence/before-classic-1920.jpg) → [后](evidence/after-classic-1920.jpg) | [竖前](evidence/before-classic-390.jpg) → [后](evidence/after-classic-390.jpg) · [横前](evidence/before-classic-844.jpg) → [后](evidence/after-classic-844.jpg) |
| 极夜疾驰 AI → 星核争夺 | [前](evidence/before-stars-1366.jpg) → [后](evidence/after-stars-1366.jpg) · [切移动据点](evidence/after-return-1.jpg) · [再进星核](evidence/after-return-0.jpg) | [竖前](evidence/before-stars-390.jpg) → [后](evidence/after-stars-390.jpg) · [横前](evidence/before-stars-844.jpg) → [后](evidence/after-stars-844.jpg) |
| 益智街机 · 临时副本 | [前](evidence/before-arcade-1366.jpg) → [后](evidence/after-arcade-1366.jpg) | [竖前](evidence/before-arcade-390.jpg) → [后](evidence/after-arcade-390.jpg) · [横前](evidence/before-arcade-844.jpg) → [后](evidence/after-arcade-844.jpg) |

经典有效画布 CSS 像素（同尺寸，不含边饰）：1366×768 从 351×528 到 1167×624，1920×1080 从 495×743 到 1642×936，均约占视口宽 85.5%。扣去角色两端活动边距，中心可移动跨度约 1108 / 1553，仍超 80%。390×844 从 360×541 到 366×712；844×390 从 177×267 到 753×268。按宽度重算轨道、坠落范围和横向速度，保留订单时长、得分、三档危险物速度与旧纪录键。宽屏路径更长，横向微操手感仍需真人试玩。

## 复测

仓库根目录 Node 24、Edge；可用 `EDGE_PATH` 指定浏览器。每个脚本用独立临时配置，不复用用户存档。截图默认写到本目录 `evidence/`，不希望更新证据可设 `VISUAL_OUT` 指向其他目录；设 `VISUAL_BASE` 为原基线构建目录时只采前图。

```powershell
node tools/games.mjs check
node tests/star-bunny-visual/lanes.mjs
node tests/star-bunny-visual/classic.mjs
node tests/star-bunny-visual/ai.mjs
node tests/star-bunny-visual/arcade.mjs
```

- `lanes` 隔离执行真实 resize、触控映射、掉落与碰撞。经典专项包括转屏、暂停、恢复及回大厅。AI 专项包括键鼠、触屏冲刺、暂停、切换据点再进，不改物理。触控系桌面 Edge 仿真。
- **单列未修**：`node tests/star-bunny-visual/ai.mjs --release` 在 844 横屏拖动战场松开后报 `ReferenceError: input is not defined`。用同样操作在 7a2a4ce 也复现。来自 `src/games/ai/menu.js` 的 `onlostpointercapture/onpointercancel`，不在视觉单范围。已请维护端单独协调。未测真机手感和异机联机。
- `arcade` 在临时副本挂到原菜单；每个尺寸按真实按钮逐题进出、切换难度、同日两次三连首题、关闭再开，另查重复装饰、焦点与新 ID 回退，不是三连全通。可把 `ARCADE_PREVIEW` 设为一个新的临时 HTML 路径，用生成的文件加 `#arcade` 试玩（不要指向 dist）。普通构建不含该接线。
- 维护端解锁后：在大厅脚本清单 `ui/arcade` 前装配 `ui/arcade-art`，在大厅样式后装入 `src/ui/styles/arcade-art.css`；`src/ui/arcade.js` 的 `menu()` 每次完成题库按钮追加后调用 `decorateArcadeLibrary(list, radioGames)`。不重建按钮，不拼接外部数据，现有 11 款用目录 id，每日按 `#arcDaily`，未来题目使用通用封面。未修改任何受占用共享文件。
