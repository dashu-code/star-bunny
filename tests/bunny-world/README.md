# 兔兔星球 · 月港切片试玩

基线 `codex/relay-burst-recovery` 的 `7a2a4ce`。先 `node tools/games.mjs check`，再打开 `dist/play/兔兔对战/星际兔兔快递.html` → 休闲 → 兔兔星球，或在 HTML 的地址末尾加 `#game/bunny-world`。不需要服务器或联网。专属海报组件 `bunnyWorldPoster(c,w,h)` 单独提供；未动共享大厅或旧自由种花。

1. [月港出发](evidence/01-plaza.jpg)：方向键或 WASD 漫步，点地面寻路，也可以直接点「花园」。
2. [花格](evidence/02-beds.jpg)：选色，划过下面的花格，或直接点近处的花圃。选择「移植」可把一枝花拿起再放到另一格；交换、换色都可撤销。
3. [抱花](evidence/03-bouquet.jpg)：点「抱起」，确认邮差手里与状态栏都显示花。走向右侧小屋或用「海边小屋」快速定位。
4. [插瓶 2D](evidence/04-home-2d.jpg) → [同一位置 3D](evidence/05-home-3d.jpg)：点「插进花瓶」，再切换右上角视角。拖动旋转，滚轮或侧边按钮缩放。花瓶可放三枝，满瓶交换最早一枝。可以取出带回花园。
5. [退出重进](evidence/06-return.jpg)：改变机位后重新打开同一浏览器、同一路径下的页面，确认花色、位置和镜头仍在。[3D 广场](evidence/07-plaza-3d.jpg)。仅本地存储 `starBunny.game.v1.bunny-world.home`，写入失败有提示。旧入口、战绩和联机协议不变。
6. 触控仿真：[划种五格](evidence/08-touch.jpg) · [竖屏插瓶](evidence/09-touch-3d.jpg) · [横屏](evidence/10-wide.jpg)。

## 复验

```powershell
node tools/games.mjs check
node --test tests/bunny-world/state.test.mjs
node tests/bunny-world/edge.mjs
node tests/hub.mjs
node tests/game.mjs
node tests/game.mjs --production
```

Edge 脚本在 Windows 下使用独立临时配置和软件 WebGL，只打开本机离线构建，会重写本目录十张截图。覆盖：建立作品、取花、插瓶、切换与重进、按键、触控划种和转镜、撤销、WebGL 上下文丢失回退、存储写入失败。不是实体手机或不同 GPU 的性能证明。首轮只交可玩切片，余下四区、全量家居及联动待试玩确认。不接云端、账号或网络。
