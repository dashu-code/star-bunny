# 月港邮航 · 第一组可玩样板

基线 `codex/mobile-duel-stage` / `8a41e5f8`，仅做大厅主图、双人区三幅图、星际球赛。不是全量换皮，不改测试服。**请用隔离副本**，直接构建原树不会接入图版。

```powershell
$dir = node tests/art-direction/assemble.mjs
Push-Location $dir
node tools/games.mjs check
node tests/game.mjs
node tests/game.mjs --production
Pop-Location
```

在输出目录 `dist/play/兔兔对战` 双击 `星际兔兔快递.html`，选双人对抗 → 星际球赛 → 开始陪练。或从同目录 `双击开房.cmd` 启动，房主选球赛、另一端用邀请地址、双方准备。独立 AI 入口点切换玩法，选星际球赛。试一下带球后换方向、松手急停、冲刺扑救、在禁区射门；横屏拖动选角，带球时点左侧「射门」。完整比赛结束从左上回大厅。不要混用维护端在用版和这个临时包。

## 图与动作

[原件缩览](../tests/art-direction/evidence/proof.jpg) · [六个 WebP 原件](../src/ui/art-direction/plates) · [绘制母版](../src/ui/art-direction/illustrations.mjs)。独立离线绘制并烘焙，不引用外部游戏资产、模型或付费服务。暖色照舷窗和橙色织带，正面受光、背光面压到深青；亮色只留给动作、持球和比分。岩台压住后卫身形，前卫弓步用鞋底短影压地，敌爪只在近侧盾缘接触；残环与信标退到雾后。不在循环里跑原画绘制或生成纹理。

- harbor：陌生星体的断层海，后卫架枪，前卫架盾硬接岩甲兽。仍用深空远征原入口，无新增弹层。844 横屏第一屏保留全部五个分区。
- ball / race / zone：追球扑网、内弯超车、分岔前的扳手与两席。沿原目录 slot 6/3/1 挂图，九项原序不变；这单不含据点玩法分支。
- pitch / squad：舷窗、机坪、草皮磨痕、球门、绕场看台；两行各四种姿态，球在第一行末列。门旗与头标同时用三角/菱形区分席位。门线 x=43/1157、门内 y=232…448 不动。姿态由实际速度、转向、冲刺/盾驱动；碰壁读前后速度，进球读比分变化，用上一帧球向外推入网高度，网兜阻尼回弹，不参与命中。先画角色再画球；低频快照下入网高度是估计，可能漏掉两帧间的碰壁。减少动态时取消弹网、摆动和撞壁碎点。
- 第一轮完整录像发现开赛提示沿用「空格」、赛后嘲讽隐藏整个 footer 连同返回入口、异步图像可能先藏旧图。已按粗指针本地化球赛提示，球赛结算把**原链接**借给顶部、再战归位，好友大厅托管不动；本轮改为创建图片即分栏，原海报仅解码失败时回退。非球赛返回仍归共享接入处理。

## 共享接点（只在 tests/art-direction/assemble.mjs 生成的临时副本）

1. `entry/hub.list` 临时引入 plates、port；`entry/duel.list`、`entry/ai.list` 在 shared 前引入 kit、football。plates/kit 由 WebP 转内联常量，不是运行时下载。主网页共六张，独立 AI 仅两张。
2. `ui/hub.js` 的 cover、tile 在原链接补图，`ui/styles/hub.css` 末尾追加 port.css。加载失败保留原入口和原海报。
3. `modes/side-games.js` 场地/球绘制前分支、触控状态和瞄准提示；`ui/duel.js` 的 courier 与开场提示、`games/ai/view.js` 的 ship。原绘制在解码前和金星加时回退。球赛规则、角色位置、瞄准线、设备按键、网络和存档不写入。
4. `ui/duel-menu.js` renderMenu 调用 postResultExit，`ui/styles/duel.css` 添加仅命中球赛结果页所借链接的样式。维护端合入统一入口时请二选一，勿放第二个返回键。

## 检查材料

[同机位截图与数据](../tests/art-direction/evidence)：`before/after-宽度-home/versus/pitch.jpg`。桌面 1366×768、横屏 844×390、竖屏 390×844；横屏另检查 568×320、667×375。双端同场站位两兔 (264,348)、(936,348)，球 (600,340)。[遮字](../tests/art-direction/evidence/without-labels.jpg) / [关光晕与场内文字](../tests/art-direction/evidence/no-glow.jpg) / [横屏瞄准](../tests/art-direction/evidence/room-aim-1.jpg) / [进球](../tests/art-direction/evidence/room-goal-0.jpg) / [独立 AI](../tests/art-direction/evidence/solo-aim-0.jpg)。是否一眼读懂由实玩者判断，脚本只查边界和输入。

```powershell
# Windows，Node 24、Edge（可用 EDGE_PATH 指定），不使用日常浏览器配置。建议顺序跑。
node tools/games.mjs check
node tests/game.mjs
node tests/game.mjs --production
node tests/art-direction/bake.mjs  # 可选；默认新建临时目录，指定输出必须为空
node tests/art-direction/render.mjs
node tests/art-direction/exit.mjs
node tests/art-direction/skins.mjs
node tests/art-direction/goals.mjs
node tests/art-direction/study.mjs
node tests/art-direction/visual.mjs
node tests/art-direction/play.mjs --film
node tests/art-direction/timing.mjs
node tests/art-direction/proof.mjs tests/art-direction/evidence
```

原树和无探针装配各三项基础检查通过。`render` 两种动态偏好、加载失败回退、四姿态、撞壁、网兜、换局与只读校验；`exit` 为定位结果页的模拟夹具，五尺寸首屏命中、再战归位。`visual` 检查原链接顺序、旋转、同机位和控件中心。`play` 为原输入实战，浏览器只增加观测口，原界面选择赛制，不设置球、比分或时间。`proof` 关闭径向发光和文字并回读视频三处时间点。`VISUAL_OUT` 可指定证据目录。实测为同机 Edge 两个独立配置、原 room.cs 回环、CDP 键鼠和触控仿真；未测实体手机、真人手感、跨校园网、好友大厅托管、维护端最新合版或正式部署。

## 本版结果

[房主从大厅到返回的连续实录](../tests/art-direction/evidence/postal-match.webm) · [同场横屏触控端](../tests/art-direction/evidence/touch-match.webm) · [结果页返回键](../tests/art-direction/evidence/room-result-1.jpg)。原时长 WebM，浏览器直接录合成画面、采样约 12 帧/秒，非拼图或性能测试；房主 58.937 秒、597 帧，客端从准备开始 53.040 秒、580 帧。最大采样间隔 1252/450 ms，包含静态停留与页面切换。主客端均点击原返回键，回到各自的大厅。双方进球 4:2、计分 300:100，横屏拖动和第二指射门、护盾生效，两端一致。独立 AI 另跑约 11.5 秒的原界面开局，进球 1:0；非整场。实战观察到了四种姿势。详见同目录 room/solo.json。

[无探针体积与加载](../tests/art-direction/evidence/timing.json)：主网页 524881 → 1929650 B，独立 AI 250836 → 751033 B。844×390、同一临时配置交替各 5 次，load 中位 42 → 55 ms，等待图像解码后的首次动画回调中位 43 → 106 ms；第一对仍有 341 → 867 ms 的冷入峰。前后各两次实战移动窗口（每次约 3.4 秒、未录屏），回调/s、P95、最大间隔 ms：旧 60 / 16.9 / 17.4；60 / 16.8 / 17.1；新 60 / 17.1 / 17.3；60 / 17 / 17.3。另 [三机位双端静态对照](../tests/art-direction/evidence/views.json) 1366、844、390 的 P95 旧 16.8 / 16.8 / 16.8，新 16.8 / 16.8 / 16.9 ms。此处每尺寸新开进程，加载易受启动负载影响，FCP 无返回记 null。回调不是 GPU 实测，不代表手机一定满帧。图片内联有体积和解码成本，未确认方向前不建议铺到全目录。

## 后续方向（仅提案，未铺开）

- 远征：有检修通道与机械手的装卸舱，靠遮挡和破损边缘辨掩体；危险预告不要与装饰灯同色同亮。
- 休闲星球：低饱和日照、岸线和室内木料，近景作品用更细的笔触，保留可走纵深。
- 多人轨道：用车体、航标与交汇结构解释转线，四个乘员用不同轮廓和纹章，先保证交会时可认人。
- 益智：纸板压印、搪瓷棋子、邮戳纹理，只把高对比留给落点、规则反馈与当前操作。

## 退修对照 8278273655 / 8279017211

|同机位|基线|上版 3a020c8|本轮 #33|
|---|---|---|---|
|横屏 844|[旧](../tests/art-direction/evidence/before-844-home.jpg)|[装货](../tests/art-direction/evidence/prev-844-home.jpg)|[断层海](../tests/art-direction/evidence/after-844-home.jpg)|
|桌面 1366|[旧](../tests/art-direction/evidence/before-1366-home.jpg)|[装货](../tests/art-direction/evidence/prev-1366-home.jpg)|[断层海](../tests/art-direction/evidence/after-1366-home.jpg)|
|竖屏 390|[旧](../tests/art-direction/evidence/before-390-home.jpg)|[装货](../tests/art-direction/evidence/prev-390-home.jpg)|[断层海](../tests/art-direction/evidence/after-390-home.jpg)|

- [原件 100% 局部及缩略](../tests/art-direction/evidence/details.jpg) / [去字](../tests/art-direction/evidence/no-title.jpg)。拆去旧货舱、坡道、车、吊箱与支脚，主图不画飞机。后兔炮口越过前兔后掠双耳，枪托落在手臂，手套托住枪体，脚下是石台；前兔手抵盾内把、后脚蹬地，扑击点与盾缘重合。逆光边、护罩玻璃、金属和近景蕨叶区分材质。球场看台与扑救小图保留飞行器的地方改为封舱、收轮、尾喷向后。下四区由 art-direction-rollout-v1 独立装配，合看材料放该单，不在此处复制四卡。
- [无探针八款双入口](../tests/art-direction/evidence/skins.jpg) / [112 对实测](../tests/art-direction/evidence/skins.json)：原车库选本人 0–7 和对手 7–0，倒计时两侧各裁 80×80（左上 224,308 / 896,308），每席只比较同队色的画面。断言核心区 46×51 像素，排除名牌、尾焰，固定草皮须相同，复选同款一致。两款像素 RGB 差绝对值之和超过 36 的最小像素数：独立 AI 两席 525、508；双人入口 66、62。AI 由原 ship 调 hull 恢复八机体，双人按四姿态重定位头饰。这里两席是离线本人及对手，不冒充联机验证；上方 room 实战另测回环双端。
- [触控左门](../tests/art-direction/evidence/touch-left.jpg) / [右门](../tests/art-direction/evidence/touch-right.jpg)，减少动态 [左](../tests/art-direction/evidence/touch-left-quiet.jpg) / [右](../tests/art-direction/evidence/touch-right-quiet.jpg)。[AI 左](../tests/art-direction/evidence/ai-left.jpg) / [右](../tests/art-direction/evidence/ai-right.jpg)，减少动态 [左](../tests/art-direction/evidence/ai-left-quiet.jpg) / [右](../tests/art-direction/evidence/ai-right-quiet.jpg)。定位夹具射门起点在门前，原规则处理入网/重开，6 帧取球场 1:1 区域。[逐帧调用记录](../tests/art-direction/evidence/goals.json) 为时刻、实球画次、顶部进球字、场内回声、球坐标；8×49 帧每帧仅 1 球。`postGround` 只压网和画短折角，减少动态下固定折角。两个入口在 `if(p.txt)` 前仅过滤球赛射门与进球浮字，保留原顶部比分提示，击球判定和时序未改。
- 触控只改场内瞄准、开场和持球状态提示；#28 原选关/准备页仍有空格文案，触控 844 横版画布约 515×283，通用底栏键帽、触控和外层放大由手机 / 维护端接线，未跨单改动。未测实体设备、跨网、真人盲评和维护端合版。

## 稳定性复核 · 8304515172

只动测试与本文，不改变 `3be5fac` 的游戏、图集和接线。[连续三轮日志](../tests/art-direction/evidence/stability/three.json) · [改前本机一次](../tests/art-direction/evidence/stability/old.json) · [同款连续读数](../tests/art-direction/evidence/stability/phase.json)。原始异常来自维护端同条意见：两次同款差 1、两次 `visual` 退出 13；未持有对方原机日志，不把我方旧脚本通过的一轮当作反证。

- 实证：`phase.mjs` 固定一局 AI 左 0 右 7，观察 106 个实际倒数帧。和第一张相比 50 帧过原差值线。第 5 帧尾焰半径 35.886，第 15 帧 30.601，左席裁片 `(1,35)` RGB 差之和为 37，原判定 >36，恰差一个像素。动态尾焰根部仍在 46×51 **以内**。所以保留原固定延时读数，但断言改按真实倒数 2 的首个同姿态：双人两张静止帧、原坐标和面向，AI 双机各四道同半径渐变且 r ≥ 35.98。拍照时不参考像素，错过即失败。保留原画幅、同款 0、异款 >14、背景一致与全部 112 对。`poses-*.json` 列第一帧、原时刻、对齐帧和两个比较结果，`skins.json` 为全部差值。
- 原 CDP 发送后只剩 unref 的超时，若 WebSocket 先断，请求无人结束。现在回包、发送异常、断开、超时统一结清挂起表并清计时器；只有已发送的 `Browser.close` 可以先断开，还必须等该独立进程正常退出。未复现原机 13，不据此断言唯一原因。`edge.test.mjs` 三组反例含超时、断连、异常退出、信号。`*.jsonl` 逐个记录三轮 45 个进程，实测全为回包在先、正常退出，最慢退出 2591 ms；没有把失败自动重试成通过。
- `skins`/`visual` 三轮皆退出 0；同款各席 0；AI 最小 525/508，双人 66/62。每轮独立装配、五档大厅、三档球场和双端回环。独立样板未预热，首帧草皮+球各轮只有 0、0、2 / 18。预热遵守分工仅在 #35 的准备页接线；使用其第 04 组候选（前三组 `f017f90`、星球 `3a1e15f`）再独立开两入口，实测 [18/18 首帧有草皮和单球](../tests/art-direction/evidence/stability/integration.json)，复选与同位断言也通过。勿将未预热树当作合看版测试。

```powershell
node --test tests/art-direction/edge.test.mjs
node tests/art-direction/phase.mjs
node tests/art-direction/stability.mjs # 新空目录，不重试；也可显式给新输出目录和轮数
node tests/art-direction/skins.mjs $combined # 可选，传 #35 无调试口的隔离构建目录，额外断言首帧
```

原树、独立装配的 games check、game、game --production、content、hub、difficulty 通过。未在维护机、真手机、校园网复测。旧视频对应未变的游戏版本。
