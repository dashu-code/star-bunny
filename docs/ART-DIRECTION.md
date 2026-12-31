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

[原件缩览](../tests/art-direction/evidence/proof.jpg) · [六个 WebP 原件](../src/ui/art-direction/plates) · [绘制母版](../src/ui/art-direction/illustrations.mjs)。独立离线绘制并烘焙，不引用外部游戏资产、模型或付费服务。暖色照舷窗和橙色织带，正面受光、背光面压到深青；亮色只留给动作、持球和比分。鞋底与车轮用短影压地，主体和停泊船用不同线宽、远景降对比。不在循环里跑原画绘制或生成纹理。

- harbor：集装舱下的快件、推车邮差和机腹货梯。仍用深空远征原入口，无新增弹层。844 横屏第一屏保留全部五个分区。
- ball / race / zone：追球扑网、内弯超车、分岔前的扳手与两席。沿原目录 slot 6/3/1 挂图，九项原序不变；这单不含据点玩法分支。
- pitch / squad：舷窗、机坪、草皮磨痕、球门、绕场看台；两行各四种姿态，球在第一行末列。门旗与头标同时用三角/菱形区分席位。门线 x=43/1157、门内 y=232…448 不动。姿态由实际速度、转向、冲刺/盾驱动；碰壁读前后速度，进球读比分变化，用上一帧球向外推入网高度，网兜阻尼回弹，不参与命中。先画角色再画球；低频快照下入网高度是估计，可能漏掉两帧间的碰壁。减少动态时取消弹网、摆动和撞壁碎点。
- 第一轮完整录像发现开赛提示沿用「空格」、赛后嘲讽隐藏整个 footer 连同返回入口、异步图像可能先藏旧图。已按粗指针本地化球赛提示，球赛结算把**原链接**借给顶部、再战归位，好友大厅托管不动；图片解码完成后才换图。非球赛返回仍归共享接入处理。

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
node tests/art-direction/visual.mjs
node tests/art-direction/play.mjs --film
node tests/art-direction/timing.mjs
node tests/art-direction/proof.mjs tests/art-direction/evidence
```

原树和无探针装配各三项基础检查通过。`render` 两种动态偏好、加载失败回退、四姿态、撞壁、网兜、换局与只读校验；`exit` 为定位结果页的模拟夹具，五尺寸首屏命中、再战归位。`visual` 检查原链接顺序、旋转、同机位和控件中心。`play` 为原输入实战，浏览器只增加观测口，原界面选择赛制，不设置球、比分或时间。`proof` 关闭径向发光和文字并回读视频三处时间点。`VISUAL_OUT` 可指定证据目录。实测为同机 Edge 两个独立配置、原 room.cs 回环、CDP 键鼠和触控仿真；未测实体手机、真人手感、跨校园网、好友大厅托管、维护端最新合版或正式部署。

## 本版结果

[房主从大厅到返回的连续实录](../tests/art-direction/evidence/postal-match.webm) · [同场横屏触控端](../tests/art-direction/evidence/touch-match.webm) · [结果页返回键](../tests/art-direction/evidence/room-result-1.jpg)。原时长 WebM，浏览器直接录合成画面、采样约 12 帧/秒，非拼图或性能测试；房主 59.567 秒、573 帧，客端从准备开始 53.016 秒、586 帧。最大采样间隔 1383/316 ms，包含静态停留与页面切换。主客端均点击原返回键，回到各自的大厅。双方进球 5:1、计分 300:50，横屏拖动和第二指射门、护盾生效，两端一致。独立 AI 另跑约 11.5 秒的原界面开局，进球 1:0；非整场。实战观察到了四种姿势。详见同目录 room/solo.json。

[无探针体积与加载](../tests/art-direction/evidence/timing.json)：主网页 524881 → 1922617 B，独立 AI 250836 → 751316 B。844×390、同一临时配置交替各 5 次，load 中位 72 → 257 ms，等待图像解码后的首次动画回调中位 75 → 401 ms。前后各两次实战移动窗口（每次约 3.4 秒、未录屏），回调/s、P95、最大间隔 ms：旧 58.8 / 16.9 / 66.7；60 / 16.8 / 17.5；新 60 / 16.9 / 17；59.7 / 16.9 / 33.2。另 [三机位双端静态对照](../tests/art-direction/evidence/views.json) 1366、844、390 的 P95 旧 16.8 / 17 / 16.9，新 16.8 / 16.8 / 16.9 ms。此处每尺寸新开进程，加载易受启动负载影响，FCP 无返回记 null。回调不是 GPU 实测，不代表手机一定满帧。图片内联有体积和解码成本，未确认方向前不建议铺到全目录。

## 后续方向（仅提案，未铺开）

- 远征：有检修通道与机械手的装卸舱，靠遮挡和破损边缘辨掩体；危险预告不要与装饰灯同色同亮。
- 休闲星球：低饱和日照、岸线和室内木料，近景作品用更细的笔触，保留可走纵深。
- 多人轨道：用车体、航标与交汇结构解释转线，四个乘员用不同轮廓和纹章，先保证交会时可认人。
- 益智：纸板压印、搪瓷棋子、邮戳纹理，只把高对比留给落点、规则反馈与当前操作。
