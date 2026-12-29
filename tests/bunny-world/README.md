# 兔兔星球 · 月港切片第二轮试玩

针对 #25 `80524f1` 实玩退回，仅改月港三地连续移动、场景自由种花和专项复验。基线仍为 `7a2a4ce`。先运行 `node tools/games.mjs check`，离线打开 `dist/play/兔兔对战/星际兔兔快递.html` → 休闲 → 兔兔星球；亦可在 HTML 地址末尾加 `#game/bunny-world`。没有接入六区、休闲直达或共享返回；原 `free-garden`、成绩和联机协议未改。

## 建议试玩顺序

1. 从[广场](evidence/01-plaza.jpg)点「花园」，半途点小屋，反向再点花园。金框是目的地，薄荷色是实际所在区。WASD、方向键或点地面可接管。减弱动效时不跳跃，仍会走完路径。
2. [2D](evidence/scene-2d.jpg) / [3D](evidence/scene-3d.jpg)：在彩旗下面的泥土上划一条花带，换色再点花心。一次撤销退整笔。「排种」为原有十五个定位按钮，和泥土共用花朵，并不是另一张作品。点「漫步」可穿过花圃点地走路；3D 在圃外拖动转镜，或切「漫步」在圃内转镜，用滚轮或 ± 缩放。
3. 键盘：进入花园后按 G，方向键移动画笔，空格点种或按住并移动划种，1–5 换色，M 移植，Esc 收起画笔继续走路。按钮可用 Tab 和空格操作。触控仿真：[竖 2D](evidence/touch-portrait-2d.jpg) / [竖 3D](evidence/touch-portrait-3d.jpg) / [横 2D](evidence/touch-wide-2d.jpg) / [横 3D](evidence/touch-wide-3d.jpg)。
4. [排种](evidence/08-touch.jpg) → [布置](evidence/02-beds.jpg) → [抱花](evidence/03-bouquet.jpg)。用「移植」点一朵花，再点空地或另一朵花；「抱起」直接拿起所选花。清空花圃会确认，保留手中和瓶中花。重置家园才会清除三者。两者均能撤销，最多保留当前页面最近 32 笔。
5. 带花步行，小屋插花，三枝满瓶再插会换回最早的一枝。对照同机位 [2D](evidence/04-home-2d.jpg) / [3D](evidence/05-home-3d.jpg) → [旋转缩放后重进](evidence/06-return.jpg) → [3D 广场](evidence/07-plaza-3d.jpg)。触控 [竖屏](evidence/09-touch-3d.jpg) / [横屏](evidence/10-wide.jpg)。

## 连续性与证据

- 花园 → 广场 → 小屋沿途截图：[2D ①](evidence/walk-2d-1.jpg) → [②](evidence/walk-2d-2.jpg) → [③](evidence/walk-2d-3.jpg)；[3D ①](evidence/walk-3d-1.jpg) → [②](evidence/walk-3d-2.jpg) → [③](evidence/walk-3d-3.jpg)。分区面板预留空间，镜头只依赖连续坐标，和按实际位置判定的交互分开。
- [本次运行原始采样](evidence/walk.json)：`boundaries` 为 1178×468 默认镜头按源码投影同一可见路灯，在 x=±4.1、±9.9（z=2）和 z=3.7（x=±7）两侧各取 0.0005，双向双版共 24 组。最大位移 2D 0.071346、3D 0.079198 CSS px。是数值断言，不是假称对截图像素差分。
- `routes` 为桌面 1366×768 两视角各六条有向路线。-1 / 0 / 1 为花园 / 广场 / 小屋；`samples` 是沿途的 `[相对毫秒,x]`，`frames` 只计移动帧。`interrupt` 包括连续改向、点地、键盘接管。`walk.mjs` 通过临时测试页的 CDP 读取挂载闭包，旁观普通 RAF，既不改坐标，也不替换游戏时钟；每帧断言面板对应实际区域、画布矩形不变、步长 ≤ 5.6 × 0.06。另测减弱动效行走、途中转镜与缩放。截图采集与软件渲染会影响耗时，不能当帧率基准。
- `brush`：桌面鼠标、390×844 与 844×390 触控仿真，各两视角。对场景发送真实浏览器输入事件，不是直接调用布置函数。核对划种不触发转镜或走路、换色、整笔撤销、移植、取消清空、确认清空后撤销、带花切视角、刷新及跨区插瓶。另有键盘、WebGL 上下文丢失与失败写入回归。
- 旧 v1 家园槽仍用 `starBunny.game.v1.bunny-world.home`，兼容原花位，新增可选 `meadow` 最多 96 个 `[x,z,花色]`，未识别作品保护不覆盖。新花用世界坐标落点，采样补间防止划断。手势结束再入库。2D 岛屿和建筑静态层离屏缓存，保留花朵、角色与近景遮挡的层次。3D 地形不随涂画反复重建，花网格按色复用，人物只在手中花变化时重新上传。未测老版本程序打开再回写新版、长时压力、不同显卡或实体手机。

## 复验

```powershell
node tools/games.mjs check
node --test tests/bunny-world/state.test.mjs
node tests/bunny-world/edge.mjs
node tests/bunny-world/walk.mjs
node tests/hub.mjs
node tests/game.mjs
node tests/game.mjs --production
node tools/build.mjs
```

两套 Edge 脚本使用 Windows 上独立临时配置、离线构建、SwiftShader；默认把图片及记录写到临时目录，显式追加 `--evidence` 才更新本目录对应证据。只验证此切片，不代表维护端已验收或发布。
