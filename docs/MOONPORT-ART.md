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
