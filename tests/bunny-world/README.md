# 首入花园专项（8304044654）

在 `e80e380` 上复现并对比。只收敛门口工作量，不改原 passages 脚本、时钟、碰撞、地图、内容或存档。维护端 AMD 的 833 / 750 / 950 ms 并非我方实测；本机 Iris Xe / D3D11 复现的是首入慢帧，不能据此保证 AMD 已通过。

- 从大道去花园，旧版斜穿邮局旁时错误地先建邮局再建花园。现在按终点和门口共同判定；键盘仍看位置和方向。3D 只在玩家已实际走近时构建两翼的静态缓冲，不提前画。所有过门仍从真实进入开始，按 S 立即后退。
- 1366 的 2D 第一张近景 `drawImage` 调用在原版三次为 49 / 47 / 40.4 ms，第二趟 0.2 / 0.4 / 0.1。新版让动态画布与近景采用一致的 2D 栅格提示，不强制浏览器关闭加速；同样 2592×2106 的近景首张为 14.4 / 13.9 / 14.3，第二趟 11.8 / 12.2 / 12。代价是重复绘制不再接近零，故同时核对其余站点、两次进出和长帧。测的是 API 调用墙钟，不等于 GPU 完成时间。保留画面内全部物件，剔除完全在外的动态装饰；花色色块用描边和星标标选中，保留焦点环。
- 计时与诊断分开。[记录](evidence/first-garden/) 中 `iris/soft` 为原 passages，`door-` 为另开进程、只给测试临时 HTML 插入成对计时标记的同门往返。`before` 是旧版双尺寸 2D；`a` 为试过的加速近景方案（软件 1366 首进一次 784 ms、帧隙 436 ms，未采用）；`b` 为本次提交。无录屏、预走、跳帧、改时钟或预等空白页。新旧各配置均独立跑 3 次，DPR 1、新进程、新配置。

|原 passages|首次点击到首次位移 ms|三站进出 ms|分段最高 P95 ms|过门最长帧隙 ms|
|---|---:|---:|---:|---:|
|旧 Iris 844 2D|231–272|465–469|50.3|73.1|
|旧 Iris 1366 2D|11–200|466–469|72.9|92.2|
|新 Iris 844 2D|174–203|465–468|18.4|37.6|
|新 Iris 1366 2D|11–111|465–471|32.7|39.4|
|新 Iris 844 3D|48–56|465–467|37.5|30.6|
|新 Iris 1366 3D|12–20|466–468|18.3|32.8|

旧硬件 6/54 段 P95 >50，新硬件 0/108，72 次进出均在 390–730、门内无 >200。并非全程零卡顿：1366 3D 走到门前仍有 292.1 ms 孤帧。SwiftShader 仅验证原过门时间（72/72，427–635 ms），门内最大间隔 243.3 ms、首移最慢 1840 ms，不能算硬件达标。`door-` 另列点击、首移、建图（含地点、尺寸、调用和整帧）、首次混合、步行、入门、回街、再入；Iris 24 次进出最大帧隙 39.6 ms。`turn.json` 和 `gate-*.jpg` 为另开的双视角、双尺寸实按，在首进半途退至大道后再次走入。未测 AMD 实机、真实手机、多机。

```powershell
node tools/build.mjs
$t = 'tests/bunny-world'
node "$t/passages.mjs" current hardware.json 3 844-2,844-3,1366-2,1366-3 --native
node "$t/passages.mjs" current software.json 3
node "$t/garden-entry.mjs" current both.json 3 844-2,1366-2 --native
node "$t/garden-entry.mjs" current both-soft.json 3
node "$t/garden-turn.mjs" . --native
node --test --test-concurrency=1 (Get-ChildItem "$t/*.test.mjs").FullName
```

对照只将 `current` 换成相应旧版独立构建 HTML 路径。单独复跑 AMD 用原 `passages.mjs current amd.json 3 1366-2 --native`。快照断言只核对随附数据，不代替浏览器复跑。

# 首次过门返工（8279393818）

`a31ab20` 对本次提交，同一台机器 Windows、Edge、DPR 1，无录制/截图/预走/时钟替换。每一档单独起 3 个新进程和临时配置，打开原试玩页，依次点花园→大道→小屋→大道→广场→大道。桌面鼠标、横屏触控模拟；3D 在首次呈现后点「3D」，不跳过默认 2D 首次建图。每一列是 12 次冷启动，共 72 段过门。原始记录：[软件旧](evidence/passages/soft-base.json) / [新](evidence/passages/soft-new.json) · [硬件旧](evidence/passages/iris-base.json) / [新](evidence/passages/iris-new.json)。

|渲染与画面|旧进出 ms|新进出 ms|390–730 以外的次数 旧→新|新行走 / 过门分段最差 P95 ms|新过门最长帧 ms|
|---|---:|---:|---:|---:|---:|
|SwiftShader 844 2D|464–1369|461–541|5→0|564.4 / 236|236|
|SwiftShader 844 3D|459–624|461–564|0→0|145.3 / 187.1|187.1|
|SwiftShader 1366 2D|457–1768|468–563|8→0|1439.7 / 223.5|223.5|
|SwiftShader 1366 3D|479–687|461–652|0→0|216.4 / 287.5|287.5|
|Iris Xe 844 2D|465–469|465–468|0→0|25.1 / 43.8|71.7|
|Iris Xe 844 3D|465–468|465–468|0→0|17.5 / 33.5|60.5|
|Iris Xe 1366 2D|465–468|465–468|0→0|34.1 / 38.4|57.7|
|Iris Xe 1366 3D|465–468|466–468|0→0|17.6 / 26.9|54.3|

- 独立从首个页面 RAF 记 `firstFrame` 与 `startup`（首批最多 120 个采样，含启动，和实走有交叠），`click` 是发指令前的页面时刻，`firstMove` 是过点击时刻后首次观测到坐标变化的间隔。`walk` 从观察开始/前次结束到本次进入镜头移动前，含第一段冷入；`enter/exit` 从进度首次离开 0/1 的**前一帧**到另一端点，`all` 保留整趟。P95 取分段排序上分位；不是将平均 FPS 或视频采样反推成耗时。
- 2D 离屏岛面、屋顶、局部高分图和静态天空走独立软件栅格，主画布与 3D 默认加速不变。尺寸不变时不清空三层画布；只在确实朝门靠近时备下一张近景，原地重进和尺寸切换仍可同步重建。镜头时钟、缩放分辨率、互动和旧档均不变。栈道遮挡按岛内 / 涨潮 / 退潮最多三份缓存，按家具几何失效；路径返回副本。旧新 690 条路径坐标一致，海岸寻路中位 3.885 → 0.360 ms（单独脚本，不是整帧）。
- **限制**：改的是过门时长，不是消灭所有首次启动抖动。软件首趟整段仍有最长 2190.3 ms、首次移动最长 1581 ms，过门也有 287.5 ms 长帧。切换空白页和独立跟踪曾观察到合成器停止、等待栅格与驱动呈现的开销，不能将整个间隔断言为建图开销。实际 Edge 默认 WebGL 回报 Intel Iris Xe / D3D11，整趟 1366 3D 有一帧 234.8 ms 在过门前；硬件旧版也达到过门门槛，不能宣称所有设备都更快。未测真机、维护端组合版、外放或持久压力。
- 原门槛 `lens.mjs` 两尺寸双视角、`lap.mjs` 三尺寸双视角六区、40 项模块单测及 4 项证据校验；games check、hub、modules、module-store、difficulty、game、game --production 和 build。下方为历次证据，旧采集数字不与本批混用。

```powershell
node tools/build.mjs
# 新树内运行。把另一个干净 a31ab20 构建的绝对 HTML 路径放在 $old 变量，不用预先打开页面。
node tests/bunny-world/passages.mjs $old soft-base.json 3
node tests/bunny-world/passages.mjs current soft-new.json 3
node tests/bunny-world/passages.mjs $old iris-base.json 3 '844-2,844-3,1366-2,1366-3' --native
node tests/bunny-world/passages.mjs current iris-new.json 3 '844-2,844-3,1366-2,1366-3' --native
node --test tests/bunny-world/performance.test.mjs tests/bunny-world/walk-graph.test.mjs
```

---
# 六区连走 · 复验索引

构建后执行 `node tests/bunny-world/lap.mjs`（Windows、Edge，触控为仿真）。用屏幕上实际可点的按钮，单局依次走 **花园 → 水族馆 → 画坊 → 小屋 → 大道 → 音乐台 → 焰火架 → 广场**。屋内先沿大道退出，不加常驻的传送按钮。检查各站实际坐标、交互可用、同一视角、页面不滚动、末站家园保存。作品回放、换视角、无损重进、错误存储和连续视频另见下列四节及各专项。本次只增加验证，不改 e8246c6 的玩法。

[六条实走记录](evidence/festival/lap.json) 是同机强制 SwiftShader、DPR=1、未录屏的完整路线 RAF 间隔，包含开地图、站定与浏览器调度，**不是 GPU 或单帧 JS 用时，也不等于实体机帧率**。每组新开临时浏览器，整圈各一次。

|视口|2D 平均回调/s、P95、最大间隔 ms|3D 平均回调/s、P95、最大间隔 ms|
|---|---:|---:|
|844×390|24.5 / 66.7 / 1533.2|31.1 / 50 / 133.3|
|1366×768|11.8 / 150 / 1916.6|13.4 / 116.6 / 966.6|
|390×844|18.1 / 133.3 / 1383.2|26.6 / 50.1 / 200|

**性能风险未关闭**：软件渲染桌面及部分 2D 路段有明显长帧，不能据此保证游戏顺滑，建议硬件加速同路线分对照，区分转场首次栅格化与稳定行走。不能把切图或降分辨率当优化。正式版、维护端最新页头合版、低端真机、扬声器均未测。

---

# 望潮音乐台与烟花码头 · #25 试玩增量

从 `5b4d682` 继续。运行 `node tools/build.mjs`，打开 `dist/play/兔兔对战/星际兔兔快递.html#game/bunny-world`。地图点舞台或音乐台，兔兔沿木栈道走进场；左侧琴台，右侧烟花架。两处都能直接点器材或到近处按 F，导航不会替人创作。编完曲可以一边逛花园、一边看烟花，随时按「停止演出」。不计分、不设每日任务。

| 844×390 横屏，原画面 | 2D | 3D |
| --- | --- | --- |
| 走到舞台，编曲、换音色、静音和恢复、烟花、切视角、散步、单轮、清轨和撤销 | [约 67 秒连续录像](evidence/festival/stage-844-2-trip.webm) | [约 56 秒连续录像](evidence/festival/stage-844-3-trip.webm) |
| 同一片海面，两处实体设备 | [舞台](evidence/festival/stage-844-2-piano.jpg) | [舞台](evidence/festival/stage-844-3-piano.jpg) |
| 编曲与烟花布置 | [音乐台](evidence/festival/stage-844-2-score.jpg) / [焰火架](evidence/festival/stage-844-2-fire.jpg) | [音乐台](evidence/festival/stage-844-3-score.jpg) / [焰火架](evidence/festival/stage-844-3-fire.jpg) |
| 同拍合放、跨区继续 | [码头](evidence/festival/stage-844-2-launch.jpg) / [花园](evidence/festival/stage-844-2-garden.jpg) | [码头](evidence/festival/stage-844-3-launch.jpg) / [花园](evidence/festival/stage-844-3-garden.jpg) |

- **音乐台**：八拍 × 四行 × 玻璃琴 / 木低音 / 鼓点，可在同一拍叠音，底部小点标识其它音轨。没有预装旋律。键盘方向键定位，空格点格，F 启停；窄屏分前后四拍，矮屏分上下两组。72 / 88 / 104 / 120 / 138 BPM，单轮与循环。烟花四种花型各五色，可留白。用户主动试听才创建 Web Audio，94 ms 前瞻，画面和声音按同一时钟触发，不因系统恢复集中补播。静音直接切断主增益；系统关闭音频则降级为无声预览。减少动态模式不用拉长轨迹。
- **边界**：沿用本机家园 `works`，只在创作后出现可选 `set`（固定八个 12 位音格掩码、八个花型色号、速度索引）。非法值不覆盖旧档，播放进度、上下文与动画不写档。确认后才清当前台面，整组可撤销。重开仅恢复作品，不自动出声。
- **验证**：`node --test tests/bunny-world/*.test.mjs` 36 项。`node tests/bunny-world/festival.mjs --one 844-2 844-3 --film` 的 [双版日志](evidence/festival/festival.json)，[另八条路线](evidence/festival/others.json) 包括 568×320、667×375、390×844 触控模拟及 1366×768 键鼠，均检查按钮真实命中、无滚页、作品重进、主增益 0 / 恢复、单轮停播、模拟隐藏后旧音频上下文 closed、实点返回时 pagehide 清理。曾在桌面和矮屏碰到增益渐变未归零，已改主增益直切；竖持长简介挤出花园底栏，已精简。录像为独立 Edge 配置的 CDP 原时戳静音抽帧（最大帧隙 817 / 633 ms），不是音频听感、实体手机或正式版结论。
- **既有玩法复验**：`coast-save / tide / coast / shores / shell-fit / garden-fit / inside / walk / life / lens`，各用 `node tests/bunny-world/文件名.mjs`。在并发负载下曾出现视口已变但 resize 尚未到、568×320 旋转后实际场景高为 138 的采样。改为先注册监听，等目标尺寸 resize 和两帧，不放宽原高度、命中及无滚页条件。再测 24 项横屏/全屏/往返和 48 次连续进出均通过。另过 `node tools/games.mjs check`、`node tests/hub.mjs`、`node tests/game.mjs` 和 `node tests/game.mjs --production`。

---

# 月港潮汐 · 海螺水族馆 / 星云画坊

接 8241575124，父提交 `583cf37`。本批为可玩增量，不是合版或发布。`node tools/build.mjs` 后离线打开 `dist/play/兔兔对战/星际兔兔快递.html#game/bunny-world`。手机横屏优先；点击地图上的水族馆或画坊，兔兔沿可走路线到岸。也能用 WASD 或方向键从码头出发。沿花溪、露台外侧的深色木桥随时可走；浅金色石道受潮位影响。点「停步」或按 Esc 随时中断行走，地图只导航不代操作。

| 844×390 实测 | 2D | 3D |
| --- | --- | --- |
| 从大道到两条支路再回家（同局、未加速） | [36 秒连续实录](evidence/bays/shores-844-2-trip.webm) | [37 秒连续实录](evidence/bays/shores-844-3-trip.webm) |
| 潜水，鱼群追逐投食、绕过礁石，海草和珊瑚可换、可收 | [水下](evidence/bays/shores-844-2-reef.jpg) | [立体鱼群](evidence/bays/shores-844-3-reef.jpg) |
| 换色和换笔触，沿笔迹回放伴飞 | [画坊](evidence/bays/shores-844-2-flight.jpg) | [画坊](evidence/bays/shores-844-3-flight.jpg) |
| 在画坊点「挂小屋」，走到家中花桌 | [挂画](evidence/bays/shores-844-2-wall.jpg) | [挂画](evidence/bays/shores-844-3-wall.jpg) |
| 停在浅滩上等潮、登岛后从木桥绕行 | [低潮](evidence/bays/sea-2-crossing.jpg) / [护航](evidence/bays/sea-2-standing.jpg) / [高水位](evidence/bays/sea-2-high.jpg) | [低潮](evidence/bays/sea-3-crossing.jpg) / [护航](evidence/bays/sea-3-standing.jpg) / [高水位](evidence/bays/sea-3-high.jpg) |

- **潮位不是现实时间任务**。循环 24 秒，14 秒可通行、10 秒涨潮，不计分。已经在石道上时保留通行直到上岸，不把人推走。途中涨水会重算前往岸边的路线；等一轮也能再次抄近路。地图和近岸显示下一次换潮。木桥和潮路均有实体碰撞，手动移动与点按共用。
- **到场才交互**。按 F 或点水面、画板，方向键和空格也可操作。潜水时直接拖食，点「布景」再点一次切换种类。画坊提供星沙、彗尾、双轨；每次抬手存一笔，最多 12 笔，长笔在 48 个控制点内压缩，回放按笔迹距离。画可摘下，原邮片仍在相册。横屏挂画后花桌镜头给后墙留空间。编辑器收起后站在原处。撤销按整笔、整件进行，清纸和重置要确认。
- **存档**。仅本模块 home 的可选 `works.v=1`，最多 12 个布景，用整数点记录。没有该字段按旧家园恢复；损坏、超长或未知作品会进入本次不覆盖状态。旧版程序无法保留未识别的新字段，勿用旧版本回写新作品。潮位、食物、鱼群、回放、镜头不持久化。未读或提交任何真实存档。
- **面积**。以原 `db7c71b` 为对照；[同原点旧图](evidence/bays/map-before.jpg) → [本批低潮图](evidence/bays/map-after.jpg)，纵向画幅扩到 928，坐标尺度不变。`node tests/bunny-world/coast-area.mjs` 扩展同尺度测绘南界，保留原断言，扣除水面、家具、不可达、台面及装饰后，步长 0.025 的高水位 239.333 / 138.391 = 1.7294 倍，低水位 245.644 / 138.391 = 1.775 倍。[原始表](evidence/bays/area.json)。
- **开销**。静态网格按 112 个三角形分块，上传时一次求包围盒，逐帧仅粗筛整个块并合并连续绘制范围。移除球极退化面和细小波纹的不可见侧面，降低非作品花的花瓣面数。花园近景 40900 → 19098 个三角形；不降低画布分辨率。`node tests/bunny-world/coast-bench.mjs <583cf37 构建 HTML>` 同机 844×390 Edge SwiftShader，无录屏四段花园↔小屋。[行走 RAF 帧间隔](evidence/bays/bench.json) 3D P50/P95：37.8/62.2 → 34.5/46.5 ms，超过 50ms 的帧从 36/351 减至 9/389。2D 旧版本轮先跑 93.4/132，明显异常，新版 33.3/48.8；不把这一次的 2D 差距视为稳定收益，不等同实体手机帧率。
- **复测**。`node --test tests/bunny-world/*.test.mjs` 30 项；`node tests/bunny-world/tide.mjs` [自然等潮、绕路、再走近路](evidence/bays/tide.json)；`node tests/bunny-world/shores.mjs --one 844-2 844-3 --film` [两条完整路线](evidence/bays/shores.json)，另测 [568×320、667×375、390×844 和桌面键鼠](evidence/bays/others.json)。只用浏览器真实输入，核对十组控件无遮挡、整笔、切换、归家、重进；录像为 CDP 合成静音抽帧，最大帧隙约 2.07/0.45 秒，非性能依据。另测 `coast-save`、`shell-fit`、`coast --one 844-2 844-3`，项目 `node tools/games.mjs check`、`node tests/hub.mjs`、`node tests/game.mjs`、`node tests/game.mjs --production`。未测真手机、跨设备、上线版或维护端最终外壳。

---

# 兔兔星球 · 三地进出镜头（#25 增量）

接 #7 回执 `8241575124`、`8241687205`，父提交 `a30c3ea`。**本批交三地入内与原路返回，不代表潮位、两条探索支路或全单已经验收。** 使用 `node tools/build.mjs`，离线打开 `dist/play/兔兔对战/星际兔兔快递.html#game/bunny-world`。从大道走入花园、月港或小屋，不按放大、不切场景，点地或按 WASD 可随时掉头。去花田拖种、在柜台盖章或点沙发坐下，点大道原路返回。视角切换不搬家，减少动态偏好下直接取景。

| 844×390，列内链接为原始画面 | 2D | 3D |
| --- | --- | --- |
| 花园 | [连续走入、种花、出门](evidence/near/enter-844-2-garden.webm) · [内景](evidence/near/enter-844-2-garden-in.jpg) | [连续实录](evidence/near/enter-844-3-garden.webm) · [内景](evidence/near/enter-844-3-garden-in.jpg) |
| 月港 | [连续走入、盖章、出门](evidence/near/enter-844-2-square.webm) · [内景](evidence/near/enter-844-2-square-in.jpg) | [连续实录](evidence/near/enter-844-3-square.webm) · [内景](evidence/near/enter-844-3-square-in.jpg) |
| 小屋 | [连续走入、坐下、出门](evidence/near/enter-844-2-cabin.webm) · [原街口](evidence/near/enter-844-2-cabin-street.jpg) · [过门](evidence/near/enter-844-2-cabin-door.jpg) | [连续实录](evidence/near/enter-844-3-cabin.webm) · [原街口](evidence/near/enter-844-3-cabin-street.jpg) · [过门](evidence/near/enter-844-3-cabin-door.jpg) |
| 同机同位置 `(7,−2.82)` | [原视野](evidence/near/before-2.jpg) → [近景](evidence/near/enter-844-2-cabin-in.jpg) | [原视野](evidence/near/before-3.jpg) → [近景](evidence/near/enter-844-3-cabin-in.jpg) |

- 进门与退出两道触发线；跟随状态只在挂载期间存在，0.46 秒缓入缓出，可在途中反推。按下帧锁定轻点投影，移动镜头不改变落点。2D 按近景像素重绘独立底板；3D 仅提交当前地点的近景网格，分片水面，独立角色深度；原坐标、家具、星灯和碰撞仍共用。没有改共享页面或存档结构。
- `node --test tests/bunny-world/*.test.mjs` 24 项。以下脚本命令统一为 `node tests/bunny-world/<脚本>.mjs`。`lens --film`、`lens --width=568`：同一 Edge 普通时钟，CDP 触控输入，三地进出、实际互动、反向、按住跨过转场再松、切视角、横竖切换和重进。见 [844](evidence/near/enter-844.json) / [568](evidence/near/enter-568.json)。六段 WebM 按合成时间戳记录，未加速，软件录屏会丢帧，不能用其估计设备帧率。
- `inside` 48 条键鼠及横竖触控进出（内景看不到整条大道，因此逐段点可见地面），`walk`、`life`、`coast --one 844-2 844-3` 通过。最后修转屏残留的竖持页头高度，随后复验 `garden-fit` [24 组全屏/退出/旋转](evidence/near/garden-fit.json)、`shell-fit` [10 组模拟页头](evidence/near/shell-fit.json)。横屏可用画布分别为 258、243、188 CSS px，不修改合版外壳。`node tools/games.mjs check`、`node tests/game.mjs` 及 `--production` 通过。
- `coast-bench <a30c3ea 构建的 HTML 路径>` 同机 844×390，四趟花园↔小屋，不录屏，Edge 软件 WebGL。[复测](evidence/near/walk-bench.json) 行走帧间隔 P50/P95 毫秒：2D 40.6/121.6 → 32.3/45.7（旧版前两段有明显卡顿），3D 37.6/44.4 → 40.3/65.4。[并行回归时的另一次](evidence/near/walk-bench-busy.json) 3D P95 53.1 → 110.9。不能据此声称提速，尤其 3D 转场仍有开销，需继续优化。以上为同机浏览器模拟，不等同手机真机、维护端合版、CI 或发布。

---

# 兔兔星球 · 潮花环线试玩（#25）

这是从 `db7c71bdb10737bd481b768075c32ece816a016d` 增量做的**第一批可玩样本**，对应 #7 回执 `8227037702`。先验小屋减按钮、同图环路、跨三地的作品和横屏手感，不是六区整单。**尚待手感确认**：两处探索支路、潮位开路及完整三地扩展留到下一批；目前的两种帆色和灯芯取决于踏星顺序，不是两套潮汐路线。

## 先横屏玩一圈

运行 `node tools/games.mjs check`，离线打开 `dist/play/兔兔对战/星际兔兔快递.html`，选择「休闲 → 兔兔星球」，或在地址后加 `#game/bunny-world`。原开发基线与维护端的直达入口有别，本次没有改共享入口、返回或旧自由种花。横屏不自动请求全屏；手指点地，3D 空地拖动转镜，电脑也可 WASD、F。

1. [地图](evidence/tide/844-2d-chart.jpg)点「花溪」会走过去，不传送。也可以从花园沿木桥往下走。到[花摊](evidence/tide/844-2d-flower.jpg)点两个花盆换色，育出一朵花，会引来蝶、蜂或蛾。也能在原花园自由种花（[横屏 2D](evidence/tide/844-2d-garden.jpg) / [3D](evidence/tide/844-3d-garden.jpg)），抱一枝过去用。
2. 向右穿过小桥，踏亮三颗不同的航星，试试左→上→右和反向。到航盘下缘找[兔船长](evidence/tide/844-2d-harbour.jpg)拿星芯或月芯。可以重新连星，不必等现实时间。没有倒计时和得分。
3. 继续右行到[露台](evidence/tide/844-2d-terrace.jpg)，在工作台用花和灯芯扎花灯，再走到南侧铜杆旁悬挂。能取下、换位和对换，来回切换 [2D](evidence/tide/844-2d-terrace.jpg) / [3D](evidence/tide/844-3d-terrace.jpg) 看同一件作品。顺着[亮起的小桥](evidence/tide/844-3d-back.jpg)回到小屋。也能直接沿大道在三个入口间移动。
4. [进屋](evidence/tide/844-3d-house.jpg)直接点实物靠近，走到床、沙发、信箱、花瓶旁才显示相关操作。未读信看翻旗，布置模式保留家具列表。坐下、起身、走出大门沿街回到原来的花园路口，再重进核对花灯。

[横屏原速连续录屏（WebM）](evidence/tide/coast-loop.webm) · [3D 花溪](evidence/tide/844-3d-flower.jpg) · [3D 引船](evidence/tide/844-3d-harbour.jpg) · [桌面 2D](evidence/tide/1366-2d-terrace.jpg) / [3D](evidence/tide/1366-3d-harbour.jpg) · 竖持回退 [2D](evidence/tide/390-2d-flower.jpg) / [3D](evidence/tide/390-3d-terrace.jpg)。

## 同尺度与实际输入

| 起始状态测绘 | 同一世界原点 (682,355)，横向 44、纵深 28.16 像素 / 单位 |
| --- | --- |
| [原版](evidence/tide/map-before.jpg) | ![原版月港](evidence/tide/map-before.jpg) |
| [样本](evidence/tide/map-after.jpg) | ![潮花环线](evidence/tide/map-after.jpg) |

- 测绘单独调用新旧源码各自的 `drawFlat`，统一 1364×792 和投影，补回 `.view` 背景；不是游戏内强行缩小镜头的截图。面积不从图片像素推算。[面积原始读数](evidence/tide/area.json)：新旧 `openFloor` 各用默认家具，从 `(0,2)` 所在格做四邻域连通搜索，排除海面、房墙、物件碰撞体和孤立的 1.05 平方单位。0.025 网格原始 139.030625 → 220.665；保守另扣旧灯杆、树根、栅栏及花溪水纹、花边和桥桩后 **138.390625 → 210.433125（1.5206 倍）**。换 0.05 网格为 1.5212 倍。面积是采样估算，不等于任务完成率。
- [实走数据](evidence/tide/coast-runs.json)：桌面 1366×768 键鼠、横屏 844×390 与竖屏 390×844 触控仿真分别从 2D、3D 出发，六趟。准备阶段用地点键和「大道」走到 `(-7,2)`，实测经花溪、码头、露台、实物沙发，出屋沿大道走回 `(-7,2)`，再重载切视角。CDP 只读观察位置与作品，输入通过浏览器派发。每一步验证脚底合法、视口稳定、非瞬移；`track` 各列为 [毫秒,x,z,模式]，`steps` 是各停点作品。录屏从出发到闭环，恢复另用断言；采集合成画面，按实际时间编码，静止时不强行补帧，不作性能数据。
- 仍使用专属 `home` 的 v1 槽，读写由 `store` 完成，新增可选 `tide` 保存花盆、访客、航星、灯芯和花灯。若 `store.read` 返回缺省值，只检测**自身槽名**是否存在，区分首次与损坏 JSON；损坏、陌生版本或无法确认时提示并禁止覆盖。测试使用临时 Edge 配置和合成旧数据，不读玩家家园。没有修改共享存储实现。

## 复验

```powershell
node tools/games.mjs check
node --test tests/bunny-world/state.test.mjs tests/bunny-world/coast.test.mjs
node tests/bunny-world/coast-area.mjs
node tests/bunny-world/coast-map.mjs
node tests/bunny-world/coast-save.mjs
node tests/bunny-world/coast.mjs --film
# 分组也可在 --one 后列出 844-2 844-3 1366-2 1366-3 390-2 390-3
# 在 db7c71b 独立副本执行 node tools/build.mjs，然后传入其生成的 HTML：
node tests/bunny-world/coast-bench.mjs "../旧副本/dist/play/兔兔对战/星际兔兔快递.html"
```

`coast-area` 和 `coast-map` 需要本地有 `db7c71b` 的 Git 对象；`--film` 仅录横屏 2D 出发的一圈，需 Edge 的 WebCodecs。原四项浏览器实走、模块和生产构建命令见下方历史章节。当前批使用 Node 24、本机 Windows Edge 临时配置与软件 WebGL。未测实体手机、不同显卡、高刷、长时压力、旧程序反向回写新作品或线上环境。

## 本轮验证结果

- 21/21 状态专项（含原 16 项）；全部 16 个落点两两寻路，每段采 141 个脚点，旧花移栽、25 对花色、3 类访客、10 种花灯、材料不重复领取与撤销通过。临时配置中损坏 JSON、null、更高版本、重复航星四个异常档操作后仍保持原串，合成旧家园可迁移。
- [48 段进出](evidence/tide/inside.json)及顶墙、停步、折返和遮挡；[12 条路线与 6 组种植](evidence/tide/walk.json)；[两趟生活互动](evidence/tide/life.json)；旧花位、重进、模拟 WebGL 丢失和写入失败均通过。新环线 6/6，每趟约 64.84 世界单位，最大相邻采样位移 0.336。改进的小屋用直接点沙发和床取代已删除的远程键，并额外检查靠近及按钮不存在，不删原状态断言。
- 游戏装配、模块、存储、hub、难度、game、game --production、中继 22/22、离线构建与 Preview 8 文件校验通过。最终 HTML SHA-256 见下方性能 JSON。横屏实录为 844×390、66.508 秒、413 帧，合成采集最大帧间隔 384 ms，有跳帧；已核对时长、首中尾帧以及播放到末尾。用独立启动页直达，在 3D 花园切换 844×390、812×375、932×430、390×844、844×390 检查可见按钮中心、帮助栏与全屏状态，未切进全屏。

### 性能成本

同一台电脑同一 Edge 软件渲染，844×390、DPR 1，在花园与海边小屋之间各走四段，采移动中相邻 RAF 回调的实际间隔（ms，低为好），不含录屏。两版画布高度不同，包含整个 UI 与浏览器开销。单机测量受系统负载和软件光栅化影响；不等同每帧 JS 用时，也不能推算实体手机帧率。

| [首测](evidence/tide/bench.json) / [复测](evidence/tide/bench-repeat.json) | 中位数 旧 → 新 | P95 旧 → 新 | 样本 旧 / 新 |
| --- | ---: | ---: | ---: |
| 首测 · 2D | 89.5 → 104.4 | 131.1 → 115.7 | 229 / 230 |
| 首测 · 3D | 84.2 → 96.5 | 105.3 → 133.4 | 230 / 229 |
| 复测 · 2D | 96.8 → 106.7 | 143 → 150.9 | 231 / 253 |
| 复测 · 3D | 112.7 → 121.3 | 157.8 → 131.8 | 231 / 230 |

首测两版均慢，尤其 3D 的 P95 有回退，不能据此声称流畅度改善。新海湾和船体与人物、房间分层复用，静止时只刷新轻量动效，海边仍有额外绘制成本。扩区前应在实体设备上复核掉帧，优先做视野外地块剔除和水面合批。

---

## 历史：db7c71b 的月港三地实走（非本次证据）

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
