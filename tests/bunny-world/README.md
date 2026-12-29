# 兔兔星球 · 月港三地实走（#25）

从 `bbebeb02c48b0c9ff3711c0915851c2015fe9f95` 增量返工，针对评审 `6542765390`。本切片只有三处，没有改共享大厅、休闲直达、返回、分数或联机协议。运行 `node tools/games.mjs check`，离线打开 `dist/play/兔兔对战/星际兔兔快递.html` → 休闲 → 兔兔星球。也可以在 HTML 地址末尾加 `#game/bunny-world`。

## 五分钟试玩

1. 从[大道](evidence/01-plaza.jpg)一直按 W 走进广场，柜台挑一张图和一个戳（各三种），[盖戳](evidence/life-stamp.jpg)后持信走到左侧[红邮筒](evidence/life-send.jpg)才可投递。走进海边小屋，门内右侧[取信并挂画](evidence/life-exhibit.jpg)。相册、待取队列各容纳九张；可以换画、取回重寄，满时不顶掉旧作品。只寄给本机，不产生网络消息。
2. [踏亮星灯](evidence/life-stars.jpg)：依次踩不同的灯连线，踩满七颗闭环，离开再踩会熄灭该点；可整组熄灭或撤销。过街导航从柜台进出时走中轴，地面自由走动则看实际落脚。没有打分、时限或必做顺序。
3. 选「花园」沿路走到踏石。默认漫步，点地面不种花。选颜色或「种花」再在泥土上点按、拖划，换色点花心，移植可拾取或交换，撤销一次退整笔。「排种」保留十五个旧花位。G/M 启动键盘画笔/移植，方向键定位，空格落笔，1–5 换色，Esc 漫步。点击「抱起」后走到小屋花桌，插满三枝会换回最早的一枝。[2D 花园](evidence/scene-2d.jpg) · [3D 花园](evidence/scene-3d.jpg) · [抱花](evidence/03-bouquet.jpg)。
4. 到小屋选择「布置」→「＋ 柑橘茶几」，点两侧空地[预览朝向](evidence/life-preview.jpg)，转向后[放下](evidence/life-table.jpg)。再走到茶几旁移动或收回。红色代表会堵路、叠家具或压到兔子，不可提交。沙发、床、灯也能摆放。[坐下](evidence/life-couch.jpg)后[原地切到 3D](evidence/life-couch-flip.jpg)，再去[睡觉](evidence/life-sleep.jpg)。按 F、点起身或直接移动结束休息。
5. 2D/3D 共用坐标和布置。点地面改点，按方向键接管，Esc/停步中断，「大道」沿原入口出来。3D 可拖动转镜、滚轮或按钮缩放。带花回家后离开页面再进，对照[离开前](evidence/life-home.jpg) → [重进](evidence/life-return.jpg) → [同位置换视角](evidence/life-return-flip.jpg)；[触控重进](evidence/touch-return.jpg) → [触控换视角](evidence/touch-return-flip.jpg)。

## 证据与测试边界

- [inside.json](evidence/inside.json)：**48 段**。2 视角 × 3 地点 × 进/出 × 4 组输入（1366×768 键盘、鼠标；390×844、844×390 触控仿真）。预备阶段用地点导航和「大道」走到对应路口；实测段仅发送真实浏览器键鼠或触摸事件。透视下看不见远处时分段点地，不用导航代走。每段校验固定画布、合法落脚点、方向、进入相应交互距离、非瞬移、出门/遮挡恢复。坐标实测来自普通时钟 RAF；`cameraX/Z`、`scale`、`roofAlpha`（1 为完整屋顶）和门槛 CSS 投影 `doorU/V` 由同版源码对实测坐标计算，不是视频像素测量。在另两区，门槛可在视口外。
- 从大道 `z=2` 持续 W 的实际停点（花园 / 广场 / 屋内）：2D `-3.4596 / -3.016 / -3.376`，3D `-3.4634 / -2.992 / -3.424`，再按 S 返回。另在 `x=5.69` 正面顶墙停于 `z=0.606`，门口中断于 `z=0.218` 后成功折返。
- 同一存档连续点地，四次在门槛两侧切换视角并比较除 `mode` 外的完整状态：[起点](evidence/door-00.jpg) → [靠近](evidence/door-01.jpg) → [门外](evidence/door-02.jpg) → [门内](evidence/door-03.jpg) → [地毯](evidence/door-04.jpg) → [花桌](evidence/door-05.jpg) → [转身](evidence/door-06.jpg) → [门内](evidence/door-07.jpg) → [门外](evidence/door-08.jpg) → [复原中](evidence/door-09.jpg) → [回大道](evidence/door-10.jpg)。这组是实际操作序列图，不冒充无剪辑录像。
- [life.json](evidence/life.json)：桌面、触控竖屏各一趟，按钮、F 与场景落点走完寄取、星图重画、坐睡、茶几拒绝堵门/转向/移动/收回/撤销、带花、切换视角和退出再进；另测重置取消、确认、撤销。`edge.mjs` 补测旧花格、重进、WebGL 丢失降级与本机写失败。
- [walk.json](evidence/walk.json)：12 条有向地点路线，含中断、反向改点、键盘接管和减弱动效，自动寻路也走到内场，不再停在大道。`samples` 为 `[毫秒,x,z]`；-1/0/1 是花园/广场/小屋。携花穿街：[2D ①](evidence/walk-2d-1.jpg) → [②](evidence/walk-2d-2.jpg) → [③](evidence/walk-2d-3.jpg)；[3D ①](evidence/walk-3d-1.jpg) → [②](evidence/walk-3d-2.jpg) → [③](evidence/walk-3d-3.jpg)。另有六组场景画笔，包括[竖 2D](evidence/touch-portrait-2d.jpg)、[竖 3D](evidence/touch-portrait-3d.jpg)、[横 2D](evidence/touch-wide-2d.jpg)、[横 3D](evidence/touch-wide-3d.jpg)。
- `state.test.mjs` 16 项。旧 24 组横向/区域边界投影，0.001 世界单位跨界的同灯最大位移 2D 0.071977、3D 0.085675 CSS px。三种视口六条纵向路径逐 0.001 取样，同点最大 0.11293 px、屋顶透明度最大变化 0.000824。另 206640 个位置/转角/缩放的脸部投影均在安全画幅内。这些是数值验证，与 48 次实际输入分开统计。
- 原 `starBunny.game.v1.bunny-world.home` 继续读旧花位、自由花、手中花、瓶中花；直接增补可选字段，未知作品不覆盖。32 步撤销只保留在当前页。花园清空、重置家园会分开确认。2D 静物与屋顶分层缓存；WebGL 常驻地形和遮挡，花、家具与人物各自按内容变化上传。

## 复验命令

```powershell
node tools/games.mjs check
node --test tests/bunny-world/state.test.mjs
node tests/bunny-world/inside.mjs
node tests/bunny-world/life.mjs
node tests/bunny-world/walk.mjs
node tests/bunny-world/edge.mjs
node tests/modules.mjs
node tests/module-store.mjs
node tests/hub.mjs
node tests/difficulty.mjs
node tests/game.mjs
node tests/game.mjs --production
node --test relay/test.mjs
node tools/build.mjs
```

使用 Node 24；中继需 `relay/package-lock.json` 对应依赖。四个 Edge 脚本在 Windows 使用临时浏览器配置、本地离线构建和 SwiftShader，默认输出临时目录，追加 `--evidence` 才更新对应证据。只旁观挂载闭包，不注入游戏坐标或替换时钟。截图与软件渲染影响耗时，不作帧率基准。未测实体手机、异机独显、长时压力、旧程序再回写新作品或真实线上环境。未覆盖在用副本，非发布或验收结论。
