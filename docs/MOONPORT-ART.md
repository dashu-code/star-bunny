# 月港邮航 · 合看版

这是从 `8a41e5f81ec6873c187a5b5bd9d1fda873236244` 单独装配的试玩增量。不是全量换皮，不覆盖测试服、正式版或日常开房目录。只在 `src/ui/moonport-art`、`tests/moonport-art` 和本说明交付。直接构建原树不会看到增量。

## 试玩

开发环境：Windows、Node 24、Git、Edge。需要本地已存在相应**公版** Git 对象；若当前克隆缺少，先根据下表从原仓取得相应 PR 的提交。完整哈希见 [source.mjs](../tests/moonport-art/source.mjs)，不会自动取远端、找同名目录或回退到别的版本。依赖缺失、文件不全或接点不唯一会中止。无需账户、运行时下载或付费绘图。

```powershell
$d = node tests/moonport-art/assemble.mjs
if ($LASTEXITCODE) { throw '请先核对固定依赖' }
explorer.exe (Join-Path $d 'dist/play/兔兔对战')
```

双击 `星际兔兔快递.html`。单人单机 → 益智街机 → 星链接驳；回大厅，点多人对抗 → 暮光方舟 → 开始，往左修舷窗，长按暂停后退出。点休闲直接进入兔兔星球，沿路走去花园，原地切换 2D/3D，点左上返回。双人实测用同一目录的开房入口，主机进星际球赛，客机进邀请页，双方准备。不要拿别的游戏版本混开。新版远征不在公版依赖里；原主图用于辨认入口，基线中旧内容不计新版体验或新作，正式目录由维护端合入时决定。

## 01 · 大厅与分区（8278437885、8279017211）

|同机位|旧版|3a020c8|本轮合看|遮字|
|---|---|---|---|---|
|844 × 390|[旧](../tests/moonport-art/evidence/old-844.jpg)|[装货](../tests/moonport-art/evidence/prev-844.jpg)|[新](../tests/moonport-art/evidence/home-844.jpg)|[去字](../tests/moonport-art/evidence/plain-844.jpg)|
|1366 × 768|[旧](../tests/moonport-art/evidence/old-1366.jpg)|[装货](../tests/moonport-art/evidence/prev-1366.jpg)|[新](../tests/moonport-art/evidence/home-1366.jpg)|[去字](../tests/moonport-art/evidence/plain-1366.jpg)|
|390 × 844|[旧](../tests/moonport-art/evidence/old-390.jpg)|[装货](../tests/moonport-art/evidence/prev-390.jpg)|[新](../tests/moonport-art/evidence/home-390.jpg)|[去字](../tests/moonport-art/evidence/plain-390.jpg)|

[原件](../src/ui/moonport-art/plates) · [绘制源](../src/ui/moonport-art/scenes.mjs) · [四图](../tests/moonport-art/evidence/plates.jpg) · [原件 100%](../tests/moonport-art/evidence/detail.jpg) · [缩略](../tests/moonport-art/evidence/thumb.jpg) · [568 横屏](../tests/moonport-art/evidence/home-568.jpg) / [667 横屏](../tests/moonport-art/evidence/home-667.jpg)

- 单人：舷窗边的木桌，铜弯头沿槽旋回导线板。首稿棋盘挡脸，改为左下斜盘、右上单眼镜，镜沿不截另一只眼。亮线与暗线沿实际接头相连。
- 双人：低角度门前倒地铲抢，两双鞋夹一颗球，投影落在草地；两侧人物有不同的身体倾角和起脚点，中央留出球的轮廓，并非复用双人菜单扑救图。
- 多人：方舟泵房，套住轴心的扳手、扶轮同伴和后舱拉杆手三处动作。补地脚和前护栏，头顶亮点让出眼睛，水线从接头向外。
- 休闲：兔兔跪在篱笆旁，一手提壶，另一手在根部压土，铲尖入土。金属、围裙和花瓣的明暗关系独立于发光层。上述原件无文字或额外光效层。
- 主画沿用 #33 新版，敌爪与盾接触、后席枪线越过队友；不再用装货构图。牌面底部放人数，不再压耳朵。九档窗口逐个核首屏、标题/人数、可命中区、首轮布局，另模拟坏图回退。[数据](../tests/moonport-art/evidence/layout.json)。元素尺寸稳定不等于真人辨认测试。

## 仅用临时脚本的共享接点

|固定依赖|用途和边界|
|---|---|
|#28 `8a41e5f`，#33 `3a020c8` / `3be5fac`|旧版、第一版和当前断层海同机位。复用 #33 的三幅双人图和球场、回环测试工具、画笔；四图只在烘焙时调用原工具。|
|#29 `0bf9742`|取原脚本装配出的双人、AI、经典和通用屏幕适配，不套旧多人输入到新版四款。球赛菜单改用触控提示。|
|#32 `6ae193b`、#31 `59f14b0`、#30 `5223942`|复用原装配脚本，方舟、星图、温室、合奏不按旧版作画；小队战报给 #30 标记实际席位，不做第二套演出。|
|#25 `e80e380`|休闲卡和导航直接进入 `#game/bunny-world`，星球左上回 `#home`，不换存档键。原自由种花书签仍可用。|
|#26 `99f0379`|接原街机图版与样式，保留按钮与题目事件。|

[assemble.mjs](../tests/moonport-art/assemble.mjs) 依次接好上述副本后才在临时 `entry/hub.list`、`ui/hub.js`、`ui/styles/hub.css`、`ui/arcade.js` 和 `entry/local.js` 改显示与导航。`ui/art-direction/plates.js` 内联四图，`port.js` 的失败回调才画兜底海报。仅选球赛时从 `ui/garage.js` 预热 `football.js` 两幅球场图，不在首页解码体育场或其他游戏。`ui/crew-preview.js` 只加席位标识。不改真实规则、协议、战绩、发布物或服务。构建依赖一次由不同 PR 的装配器生成数个临时目录，需要预留临时空间。

## 第 01 组验证

- [本机连续实录，24.196 s](../tests/moonport-art/evidence/roundtrip.webm)：844×390 大厅→单人旋线→小队[方舟](../tests/moonport-art/evidence/ark-deck.jpg)→长按暂停确认退出→花园→[3D](../tests/moonport-art/evidence/garden-3d.jpg)→返回。该片拍在球赛独立预热补丁之前，本路线未进球赛。方舟和星球此处验证原交付的衔接，不计此单新场景。
- [开房连续实录，59.095 s](../tests/moonport-art/evidence/home-match.webm)：同机 `room.cs` 两个临时 Edge 配置，844×390 模拟指尖房主、1366×768 键鼠客人，球赛抢球、[进球](../tests/moonport-art/evidence/pitch-0.jpg)、整场结算[房主](../tests/moonport-art/evidence/board-0.jpg)/[客人](../tests/moonport-art/evidence/board-1.jpg)及分别返回。第一次录片发现倒数会先出旧地板，选球赛才预热后重录，6.652 秒首张倒数已是草皮，未再看到旧地板。3.135 秒的设置层开启动画仍有暗场，下一组处理准备界面。
- [扫帧](../tests/moonport-art/evidence/scan.json)：按采集时间写入，低频静止帧不补齐。181+626 张合成采样中，没有超过 95% 像素近全白/全黑的帧。此项不能证明两次采样之间每个刷新均无闪烁。程序检查不代替真人主观验收。
- [计时](../tests/moonport-art/evidence/timing.json)：同一机器不录屏，比较 `matched`（含所有相同功能依赖）→ `new`，主网页 2,314,917 → 2,899,541 B；独立 AI 835,338 → 835,413 B，经典不变。五次交替载入中位数 154 → 98 ms，所需图像解码后首回调 193 → 166 ms；第一次 554 → 166 ms，旧版先启造成冷启动偏差，不据此声称提速。首页只解码 5 张当前图，旧图画布声明尺寸总面积 2,548,800 → 225,000 像素，不等同 GPU 占用。另两次 3.2 s 实战移动 RAF P95 16.9/17.0 → 16.9/16.8 ms，最大 33.4/17.6 → 17.5/17.4 ms。实体手机、异机、低端机、网络抖动、真人盲评及维护端整合未测。
- 通过：原树与临时装配各自的 `node tools/games.mjs check`、`node tests/game.mjs`、`node tests/game.mjs --production`、`node tests/content.mjs`、`node tests/hub.mjs`。以下在原树运行，录像和截图另存，不写入项目。

```powershell
$env:VISUAL_OUT = Join-Path $env:TEMP ('Moonport-' + [guid]::NewGuid())
node tests/moonport-art/views.mjs $d
node tests/moonport-art/tour.mjs $d
node tests/moonport-art/scan.mjs
node tests/moonport-art/timing.mjs $d
# 可选核对母版。默认新建临时目录，拒绝覆写已有原件。
node tests/moonport-art/bake.mjs
```

第 01 组仅请求复核入口关系、四幅画和功能合看，不用这些封面冒充单人、双人六卡、多人六卡、准备页或场内动作已经完成。新版远征两星复验和专属图仍留原渠道。

## 02 · 选关 / 工作室 / 双人场地

在同一个试玩目录里连续体验。本组不变更 #25 / #26 / #29–33 的交付，不用重新下载图片。`cards` 只接第 01 组，供同机位比较；`new` 接全部当前增量。下列拼页每对左旧右新，均为同尺寸、完整视窗。竖持每行两对。实玩取同开局时间带而非同一帧，随机掉落和赛道镜像会不同。

|机位|单人菜单、陪练准备、接星准备、航段中|双人九卡、对战准备、穿门实战|
|---|---|---|
|844×390|[看实机](../tests/moonport-art/evidence/02/studio-844.jpg)|[看实机](../tests/moonport-art/evidence/02/matches-844.jpg)|
|1366×768|[看实机](../tests/moonport-art/evidence/02/studio-1366.jpg)|[看实机](../tests/moonport-art/evidence/02/matches-1366.jpg)|
|390×844|[看实机](../tests/moonport-art/evidence/02/studio-390.jpg)|[看实机](../tests/moonport-art/evidence/02/matches-390.jpg)|

- [单人画稿](../src/ui/moonport-art/single.mjs) → [成图](../src/ui/moonport-art/plates)：机舱对视、峡谷接星、桌面推箱。峡谷与[姿态 / 道具透明表](../src/ui/moonport-art/plates/catcher.webp)只在经典页用；移动、待机、冲刺各自绘制，火尾朝向跟随速度，转向保留真实碰撞半径和模拟随机数消费顺序。横握把积分、剩余时间、连击和道具计时放到两侧，保留原 480×720 操作区，不把纵向落物拉宽。实测发现旧标题透出、桌面准备卡被切掉、[568 三张单人卡](../tests/moonport-art/evidence/02/next-solo-568.jpg)底边超出，已逐个复测。竖持使用原 HUD。
- [街机十一题](../tests/moonport-art/evidence/02/materials.jpg)：#26 原选关图保留，另画铜管节点、继电灯、封蜡信封、天线底、拼轨、货盘、木板、刻度和数字键。先让原模块生成可见内容，再处理现有 SVG 及焦点，不取谜底；每次重建不重复叠层。提示与文字统一使用白虚框。四尺寸下实点 66 次选题、提示、落子或尝试输入、换题、返回，另进每日入口 6 次。[记录](../tests/moonport-art/evidence/02/units.json)；不是 66 局通关，首击选柱或输入一位不会立即计步。
- [双人画稿](../src/ui/moonport-art/versus.mjs) → [去文字图](../tests/moonport-art/evidence/02/next-shapes-844.jpg)：余下六图新画。伸手抓星链、抱晶芯穿过货架、滚轮争地、伸手摘冠、格挡碰剑、七格轮盘。另三幅沿用 #33。卡片等比完整展示，目标文案与画分列。844 / 812 / 932 横屏和两档桌面三排九卡，568 / 667 横屏两列下滑，竖屏一列。[八尺寸](../tests/moonport-art/evidence/02/shelves.json)。
- [场地与反馈](../src/ui/moonport-art/courts.js)：圆顶观测站、双向货运带、滨海弯道、木质印刷台、王室长廊与日夜擂台。轮盘只负责抽签，不伪造第十张地图。地面按类型和门序坐标缓存，不拿客机频繁替换的对象当键；叠加圆印 / 方印、步幅、收脚、反向扬尘。减弱动态效果时新增脚步和扬尘停用。原 #32 的三个真实分岔和 #33 球场仍独立；擂台保留实际平台、跳跃与近战动作。接触试验后给擂台伤害飘字、过门分、晶芯充能区和玩家标签增加避让，触控夺芯基地提示挪到摇杆上方。极端人堆和多条同时得分仍可能靠近。
- [兔兔九入口](../tests/moonport-art/evidence/02/suit-games.jpg) / [独立 AI 九入口](../tests/moonport-art/evidence/02/hull-games.jpg) / [记录](../tests/moonport-art/evidence/02/arenas.json)：两种载具分别从真实入口实点，移动、反向、长按暂停并退回准备。顺序均为争星、据点、夺芯、竞速、涂地、球赛、追冠、擂台、随机。随机抽中已有场地为正常表现，并非独立第九个战场。没有改动技能、计分、碰撞、种子、关卡、网络字段或存档。

### 隔离接入清单

- [single.mjs](../tests/moonport-art/single.mjs)：`ui/art-direction/plates.js`、`ui/hub.js` 单人延迟加载；`entry/hub.list`、`ui/arcade.js`、`ui/styles/hub.css` 街机材质；`games/classic/page.html`、`rules.js` 仅渲染；`games/ai/page.html`、`menu.js` 仅准备页；`ui/styles/duel.css` 与 AI 共用车库颜色。车库从第一帧直接可见，取消原进场暗场。
- [versus.mjs](../tests/moonport-art/versus.mjs)：`ui/art-direction/plates.js`、`port.js` 入口索引，`entry/shared.list` 两端共用绘制；`ui/styles/{hub,duel}.css`；`ui/duel.js`、`games/ai/view.js` 底板、角色和浮字；`characters/equipment.js` 取消虚线闭环但保留目标指引，`modes/side-games.js` 实际所有权印记；`games/arena/view.js` 底景与头标。所有接点只在临时副本；装配前按唯一锚点检查，不复制完整共享文件交付。

### 02 组实机与开销

- [本机原速 37.155 s](../tests/moonport-art/evidence/02/workshop.webm)：从大厅进[经典航段](../tests/moonport-art/evidence/02/parcel-play.jpg)，左右、冲刺、暂停回大厅；旋线、推箱、选柱；独立 AI 换模式、换机体、[实战涂地](../tests/moonport-art/evidence/02/press-play.jpg)、退回。部分帧在最后的非球赛联机赛后返回和夺芯充能避让修正前采集，片内未走这两条分支。
- [穿门全程 70.326 s](../tests/moonport-art/evidence/02/bridges.webm) / [客机原速 9.824 s 片段](../tests/moonport-art/evidence/02/bridges-guest.webm)：本机两个 Edge 配置通过原 `room.cs` 回环，[触屏房主](../tests/moonport-art/evidence/02/bridge-seat-0.jpg)与[桌面客人](../tests/moonport-art/evidence/02/bridge-seat-1.jpg)使用相同门序、不同席位提示。实录常规时间打平，金星加时，最终 15:16，[房主负](../tests/moonport-art/evidence/02/finish-seat-0.jpg) / [客机胜](../tests/moonport-art/evidence/02/finish-seat-1.jpg)。初录发现非球赛嘲讽展开隐藏整条页脚，也藏起返回。临时装配沿用 `ui/art-direction/football.js` 的 `postResultExit`，不再限定球赛。真实好友托管、在局禁返和战报均不改。重录双方分别成功点回大厅；车库开启不再黑一帧。原速由采集时间戳决定，不保证重跑必然加时或相同胜者。
- [扫帧](../tests/moonport-art/evidence/02/scan.json)：283 + 715 + 107 张采样无近全黑或近全白。不等同每次刷新都完美；导航时仍拍到原壳在脚本切换模板前的短暂默认标题（例如穿门片约 1.84 s），下一组跟进。触控仅 Edge 指尖模拟，未测跨设备、弱网、手机真机、真人盲评。
- [同机数据](../tests/moonport-art/evidence/02/speed.json)：第 01 组 → 本组，主文件 2,899,541 → 3,501,755 B；独立 AI 835,413 → 940,208 B；经典 126,168 → 370,377 B。各页五次交替载入，load / 可见封面解码后首回调中位数（ms）：单人 101/138 → 102/131，双人 96/131 → 96/139，经典 58/66 → 55/83，AI 90/90 → 102/136。经典只测封面，不含场景就绪；AI 新图有首启增量，不宣称提速。停录后每端每场两次左右移动、每次两段采样，P95 最大值穿门 17.0 → 16.9 ms、经典 17.1 → 17.2 ms、AI 17.0 → 17.2 ms。本组单帧最大 50 ms，短样本不代表所有硬件。
- 原树和组装版各跑 `tools/games.mjs check`、`tests/game.mjs`、`tests/game.mjs --production`、`tests/content.mjs` 和 `tests/hub.mjs` 全部通过。以下从原树运行，`$d` 为本说明开头取得的临时装配目录。每次使用新的输出目录。

```powershell
$env:VISUAL_OUT = Join-Path $env:TEMP ('Check02-' + [guid]::NewGuid())
node tests/moonport-art/routes.mjs $d
node tests/moonport-art/contact.mjs
node tests/moonport-art/journeys.mjs $d
node tests/moonport-art/scan.mjs workshop bridges bridges-guest
node tests/moonport-art/speed.mjs $d
node tests/moonport-art/print.mjs (Join-Path $env:VISUAL_OUT 'single') single
node tests/moonport-art/print.mjs (Join-Path $env:VISUAL_OUT 'duel') versus
```

## 03 · 多人六站 / 场内与手册

[六图](../tests/moonport-art/evidence/03/plates.jpg) · [原件](../src/ui/moonport-art/plates) · [绘制源](../src/ui/moonport-art/league.mjs) · [844 横屏入口](../tests/moonport-art/evidence/03/crew-shelf-844.jpg) · [同机位去字](../tests/moonport-art/evidence/03/crew-plain-844.jpg) · [触控手册](../tests/moonport-art/evidence/03/sheet-844.jpg) · [六场操作](../tests/moonport-art/evidence/03/six.jpg)

从首页的多人入口选一站，本机练习可点 AI 补位。横屏靠右按技能，左边按场内移动；星图先选航标再预演，花市点格子换种，合奏可直接点场地。退出练习请长按暂停再确认。与第 02 组 `routes` 对照，以下每对左旧右新，拍摄时间相对开场固定，状态随实际输入、AI 而变。

|机位|选关与准备|方舟、轨道、过载|星图、温室、合奏|
|---|---|---|---|
|844×390|[六站](../tests/moonport-art/evidence/03/counter-844.jpg)|[动线](../tests/moonport-art/evidence/03/fields-0-844.jpg)|[合作](../tests/moonport-art/evidence/03/fields-1-844.jpg)|
|1366×768|[六站](../tests/moonport-art/evidence/03/counter-1366.jpg)|[动线](../tests/moonport-art/evidence/03/fields-0-1366.jpg)|[合作](../tests/moonport-art/evidence/03/fields-1-1366.jpg)|
|390×844|[六站](../tests/moonport-art/evidence/03/counter-390.jpg)|[动线](../tests/moonport-art/evidence/03/fields-0-390.jpg)|[合作](../tests/moonport-art/evidence/03/fields-1-390.jpg)|

- [隔离接线](../tests/moonport-art/league.mjs)：只在临时副本操作。`entry/main.js` 共用六张 608×323 WebP（314,446 B，逐张比对构建后仅内联一次）。`ui/main.html` 与主页入口在路由未确定时先显示信封，避免导航闪出双人模板。`ui/hub.js`、`ui/art-direction/port.js` 和 `ui/handbook.js` 接图、标题和 #31 原四款说明，去掉过期的限时冲分提示。`entry/party.list`、`ui/party-input.js`、`ui/crew-preview.js`、`ui/lobby.js`、`ui/guards.js` 接准备图、按设备提示、返回、表情与窄屏侧栏。默认仅解码当前准备图，展开时才读同组另外两张；坏图仍能进入。
- [场景绘制](../src/ui/moonport-art/teamwork.js)：`ui/squad.js`、`characters/party.js` 和四个 `*-view.js`。方舟六舱有叶轮、散热、设备和管线；轨道用实际曲线与 126 占圈标出推车，沿路提示车位与两队终点；过载显示六轮、持核锁定和眩晕。星图用双船与航标，花市用分格木箱和天气，合奏用锤落拍和接力。静态底板按当前场景复用，动态动作读原状态；不接管游戏时钟、碰撞、物品、轮次或 #30 演出。
- [入口→六次实玩→退出→返回 82.755 s](../tests/moonport-art/evidence/03/visits.webm)：844×390，按方舟、星图、温室、合奏、过载、轨道顺序操作，含 AI、表情与长按暂停。首录时表情压在舱名和第一声部上，改成实战利用顶栏空间，短屏多发用席标，赛后仍回原层。[六场发表情](../tests/moonport-art/evidence/03/signals.jpg) / [合奏图](../tests/moonport-art/evidence/03/reaction-5.jpg)。[八尺寸触达记录](../tests/moonport-art/evidence/03/touch.json)：48 个准备页、三种主视窗全六款和 568 横屏三款实战，共 21 次操作；另核触屏提示、手册、图损坏回退和双人模板可见性。未做真人盲评。
- [四端](../tests/moonport-art/evidence/03/four.jpg) · [同发四表情](../tests/moonport-art/evidence/03/voices-0.jpg) · [战报](../tests/moonport-art/evidence/03/score-0.jpg) · [轨道完整开场至战报 67.123 s](../tests/moonport-art/evidence/03/convoy.webm)：Windows 本机 `room.cs`，四个独立 Edge 临时配置，无 AI；844 横屏房主、1366 键鼠、667 横屏、390 竖屏分别选皮肤并准备。实战四端各收到四个表情且不压场地和按钮，四端均为红队领先终场。为免拍入邀请信息，四端视频不录准备和退回，片尾后另点战报、检查全员回房、房主点回首页。[四端结果](../tests/moonport-art/evidence/03/convoy.json) · [单机片信息](../tests/moonport-art/evidence/03/visits.json) · [扫帧](../tests/moonport-art/evidence/03/scan.json)。原时间戳，784 + 540 张采样没有近全白/全黑；不代表无丢帧。指尖为浏览器触控模拟，不是实体手机、跨机、弱网或人工对战测试。
- [第一轮](../tests/moonport-art/evidence/03/crew-time-first.json) / [独立重测](../tests/moonport-art/evidence/03/crew-time.json)：第 02 → 03 组主文件 3,501,755 → 3,958,439 B，AI 940,208 → 940,397 B，经典 370,377 → 370,477 B。844 横屏，停录交替各五次，重测 load / 图解码后首回调中位数（ms）：首页 123/200 → 108/166，多人 124/127 → 109/121，方舟 116/117 → 122/140，温室 112/112 → 121/145。首页仍只解码 5 图。首轮首页 108/186 → 130/207，准备图有成本，不能推断加速。每场开局后两段运动 RAF，首轮轨道 P95 峰值 66.7 → 50.1 ms，单帧最大 83.5 → 66.7 ms；同一构建再跑六场，P95 峰值 16.9 → 16.9 ms，单帧最大 83.1 → 33.2 ms。不删首轮异常，尚未定位偶发尖峰，不能保证低端设备帧率。
- 原树与装配各过 `tools/games.mjs check`、`tests/game.mjs`、`tests/game.mjs --production`、`tests/content.mjs`、`tests/hub.mjs`。单独复现使用本说明开头的 `$d`，不要并行录屏和采样。

```powershell
$env:VISUAL_OUT = Join-Path $env:TEMP ('Check03-' + [guid]::NewGuid())
node tests/moonport-art/crew.mjs $d
node tests/moonport-art/cruise.mjs $d
node tests/moonport-art/crew-prints.mjs
node tests/moonport-art/scan.mjs visits convoy
node tests/moonport-art/crew-time.mjs $d
node tests/moonport-art/print.mjs (Join-Path $env:VISUAL_OUT 'league') league
```
