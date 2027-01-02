# 整场胜负演出 / #28 隔离接线

基线 `8a41e5f`。仅新增演出模块、测试和本文。**本分支不改正式入口**，直接从工作树 build 不会出现新动画。试玩：在仓库根目录执行 `node tests/match-result-cg/assemble.mjs`，打开其输出目录下 `dist/play/兔兔对战/星际兔兔快递.html#duel/8`（先打开文件，再在地址末尾加片段），或运行同目录的双击开房。可选一局定胜负，或三局两胜。极夜疾驰用同目录的 AI 页面。

## 同房连开多趟（接 8246453982）

问题来自 `start()` 只创建一次 `s.match`，而 `newRift()` 和 `descendRift()` 复用小队、换掉 `s.v`。原版把接下来的航程误认为之前的重复签收。现在在模式 8 的选枪、战斗和签收都读 `match + v.seed + fight.run.lap`；**不可换成 turn、stage 或 receipt 到达次数**。新航程和深潜各自有资格并各播一次；同一趟的选路、发箱、刷新、投票与重绘不构成新航程。参战凭据与终局短缓存再绑定当前席和成员 id，只在已连接的真人经历 count / play / rest 时建立。观战、被接管或缺失身份时不播。64 条历史保留，不清空，不改战绩或协议。极端情况下若原引擎在同一 match、同一 lap 下重复生成完全相同的 31 位随机种子，无法只靠已有字段区分两趟，按重复处理。

- 运行 `node tests/match-result-cg/voyage.mjs --film`。#28 临时副本、原 room.cs、独立 Edge 房主键鼠 / 客人触摸模拟（均 844×390），另一个中途加入的旁观者。房主点出发，两端实际点枪、选卡，原引擎全员 down + spares=0 + step 触发失败；胜利只用原 portResult 跳过实打，六站逐个走完，在 fork 反复 refresh。不是接入私仓新版地图，也不是人工打穿。
- 同房不退，按顺序「败 → 新航程败 → 新航程胜 → 新航程胜 → 继续深潜败」。两端都观察实际新增的弹层节点，逐趟各 1 次；每个终局再刷 12 次，观战及断线回原房补收 receipt 均 0 次。[原始记录](../tests/match-result-cg/evidence/voyage.json)；前两趟不剪接原速录屏 [房主](../tests/match-result-cg/evidence/trip-0.webm) / [客人](../tests/match-result-cg/evidence/trip-1.webm)，录像含开第三端时的静帧。开箱等旧地图没有的交互只做判定层验证。
- 战败镜头独立绘制垂耳、闭眼、减震环、下沉和短暂缓冲，保留选用的头饰和配色。终局图 [房主](../tests/match-result-cg/evidence/trip-0-1.jpg) / [客人](../tests/match-result-cg/evidence/trip-1-1.jpg) / [旁观](../tests/match-result-cg/evidence/trip-spectator.jpg)。

## 维护端接线

1. 按 `tests/match-result-cg/assemble.mjs` 的非探针分支，在 duel / ai / party 列表各自菜单前顺序引入 `outcome`、`flight`、`landing`、`player`。不在 shared.list 和各页重复注入。装配器只操作新临时目录，锚点不唯一会停止。
2. 每页创建一个 `mountBunnyResult(page, actor, cooperative?)`。actor 在 try/finally 中短暂切换原画布上下文，双人/多人胜利用 `rabbit`，战败时由 `flight` 画救援兔并通过 actor 的第四参 `won=false` 调 `headgear`，极夜用 `hull`，颜色和造型用终局时的本人外观。动画不读取玩家输入决定结果，不消耗战斗随机流。
3. 双人/AI 在 `renderMenu` 原 `recordMatch()` 之后调用返回的观察函数，传 `s,me,!online||paired,looks,joined`。只读本场参战标识、`mode=result`、有效赢家和 `wins/need`；不依赖秒数或单局结束事件。多人在 `refresh` 的 `const beat` 之前传 `s,me,netReady,looks`，由原 `end→saveResults` 计分，观察参战席位与本人 id。0 合作、1/2 本人是否在胜方；旧 3–5 无胜负不播。今后若某一重做规则明确 `cooperative:true`，复用 `winners` 全队或空数组，部分名单不推断合作结果，不增协议字段。6/7 可重试的单站失败不是终局；仅通关 `final`、8 的 `receipt` 是整趟。若未来增加不可重试失败，先定义明确终局再接。
4. 本页内存及 `sessionStorage` 仅保留最近 64 个模式+整场 id，不改战绩和存档。未参战、断连、隐藏页、旁观或无明确胜负时不补播；返回大厅会收掉演出。模态层接住按下/释放和合成点击，放行方向键释放。正常 1.99 / 2.13 秒，减少动态直接落到可操作的同一终帧，不额外等待，也不创建模态层，独立超时及异常清理。标题与跳过按钮可读，点击、轻触、按键均可跳过，无联机等待。

## 已复验与边界

Windows、Node 24、独立空白 Edge 配置，手机尺寸为触控模拟；不是实体手机或两台校园网设备。测试脚本调用原 `finish(i)`/`end()` 缩短战斗，使用真实计分、菜单、房间与回合流转；未模拟整场人工操作。`assemble.mjs --probe` 只供这些脚本，不用于试玩或发布。

- `node --test tests/match-result-cg/outcome.test.mjs`：14 项，双方 1:0 / 2:0 / 2:1 / 4:3、平局、非终局、休闲、掉线、重复、存储失败。6、7 长篇仅判定层覆盖，8 另有真实装配。
- `node tests/match-result-cg/engine.mjs`：横屏 844×390、桌面 1366×768，擂台和极夜、合作成败、轨道输/平、过载胜、旧休闲；检查松开方向键、跳过、自然回落、原结算及再战。并发跑软件 3D 时曾出现 CDP 超时、截屏完成时 CG 已结束；改为捕获中并行验证和跳过，不等 JPEG 传输完成才按键，单独重跑三组通过。
- `node tests/match-result-cg/pair.mjs`：原 room.cs 回环，两个独立 Edge，2:1 后再战 0:2，第三场再分别触控、空格跳过，履历均由 0→1→2→3。`tests/match-result-cg/evidence/blue-home.webm`（1366×768）、`blue-away.webm`（844×390）为同一对局 1:0→1:1→2:1→本人演出→结算→再战倒计时，按合成时间录制、不拼接。采集帧数、间隔、比分见 `pair.json`，采集帧率并非游戏帧率。设置 `VISUAL_OUT` 可指定另存目录。
- `node tests/match-result-cg/reconnect.mjs`：原客端离开后同标签重连、重复终局快照、减少动态、外观 3、强制弹层抛错；不重复计分、不挡原结算。
- 工作树及无探针装配副本各跑 `node tools/games.mjs check`、`node tests/game.mjs`、`node tests/game.mjs --production`。无线上部署、无真机结论。录屏、截图仅在 tests 下，不进游戏包。

## 同一镜头的最后 430 ms（接 8278775782、8278948045）

原稿 `069e5c0` 把整屏淡掉，且左侧主角不区分席位。当前稿从开镜起 1P 在左、2P 在右。胜方越过星环后降速，败方救援舱减震，按**自己**名牌的实际位置落下，另一方在另一席出现。`landing.js` 需在播放器之前引入。保持原星空、星球、角色和 canvas 节点，后 430 ms 把同一节点接到战报下层，保留到换场；不从第二张截图还原。20% 时 CG 标题收完，22% 后才出现获胜方名字，30%–63% 亮起比分，77% 起最后显示操作。原结算先算分，原控件一直在布局中，弹层撤掉才可点。极夜把终帧移到 shade 内，外层原赛场静置；横竖切换、滚动和容器 resize 重测目标，不重建新演出。

- 两次自然结束，不将终局剪成静帧。2:1：[房主胜](../tests/match-result-cg/evidence/blue-home.webm) / [触控客人败](../tests/match-result-cg/evidence/blue-away.webm)，0:2 最后一局：[房主败](../tests/match-result-cg/evidence/pink-home.webm) / [触控客人胜](../tests/match-result-cg/evidence/pink-away.webm)。来自同一个房间，前一场从首局至再战，后一场决胜前到再战。用原引擎 finish 指定本小局结果，不替换时钟。录像合成有静帧间隙，尤其首场终态等待点击约 0.8–0.93 秒，不把采集间隔报成游戏帧率。
- 按 VP8 时间戳依次解码的连续 10 帧（不插值）：[蓝 1P](../tests/match-result-cg/evidence/blue-home-strip.jpg)、[蓝 2P](../tests/match-result-cg/evidence/blue-away-strip.jpg)、[粉 1P](../tests/match-result-cg/evidence/pink-home-strip.jpg)、[粉 2P](../tests/match-result-cg/evidence/pink-away-strip.jpg)。时间相对各自录像起点，精确操作时刻单独用下面的输入与 RAF 检查。
- `node tests/match-result-cg/landing.mjs`：[逐帧记录](../tests/match-result-cg/evidence/landing.json) 每项为 `[终局后毫秒,模态在场,底图已接手,比分透明度,操作透明度,仍用开场画布,再战中心可点]`。每档自然落地，再点原按钮进倒数，检查没有旧场景残留。表内毫秒是各帧采样时刻，不是延长动画的定时器。

|入口、视口、本人|接手|可操作|差|交接段最大 RAF 间隔|
|---|---:|---:|---:|---:|
|双人 844×390 胜|1598|2052|454|50|
|双人 1366×768 败|1734|2169|435|34|
|独立 AI 1366×768 胜|1584|2024|440|122|
|双人 390×844 败|1741|2179|438|43|
|独立 AI 844×390 败|1728|2166|438|35|

- `node tests/match-result-cg/interrupt.mjs`：844 横屏连续转竖再横、CDP 冻结/恢复到败局，单次计分且原按钮可用。`reconnect.mjs` 覆盖同席补收不重播、减少动态直达同一终态、弹层异常回落；`pair.mjs` 第三场客端先跳不打断房主，双方再战必须另点。实际 OS 进程被终止、实体手机、跨机时延和最终合版未测。

## 同一场景原位落地 · 接 8304226238（替代上一节的交接方式）

- 问题不只在 JS。第一次把 canvas 固定在菜单下仍有 104–106 ms 断帧；改用同一 document 时间线的透明度关键帧后，仍有 105/102 ms。独立 AI 1366 胜局另采合成跟踪，1713 ms 对手首次半透出现时，有一次 121 ms 的 `RasterDecoderImpl::DoEndRasterCHROMIUM::Flush`。改为开场时用同一个 actor 将对手实际皮肤画一次到透明小图（576×624，RGBA 约 1.37 MiB，仅当前结算持有），位移及淡入时只合成整件，主角持续演出。再采同段最长记录为 29 ms。这是本机观察，不能解释其他机器上所有长帧。[失败轮及只含事件名、时长和采样的对照](../tests/match-result-cg/evidence/continuous/profile.json)。
- 从开场至菜单，同一画布、同一父节点；透明的模态层仅拦截输入，退出时不挪动场景。胜败仍为 1990/2130 ms，其中最后 430 ms 内，标题收起，23%–59% 比分显现，60%–98.5% 操作显现；最后才放开输入。跳过、低动态、后台或同席重入直达终帧，缺 Web Animations 时用原时钟。独立 AI 双方同屏，原统计和表情移到按需展开的详情，操作旧节点，关闭归位；不新建计分/嘲讽通路。
- `node --test tests/match-result-cg/*.test.mjs` 16 项。`landing.mjs` 每档另开空白 Edge 配置、自然落地、点详情、发言、收起、再战。追加检查父节点、解锁前一段所有帧和解锁后一帧、0.02–0.98 间至少三个不同透明度、最长间隔 ≤100 ms、交接至可点 300–500 ms、按钮命中及边界。`seam-check.test.mjs` 固定 1905→2225 ms 和缺中间帧反例。下表每格依次是 **最大间隔 / 交接至可点 ms / 比分中间帧 / 操作中间帧**；不把静态画面间歇的录屏帧率等同 RAF。每份 JSON 的 frames 末列新增同父节点，firstGap、firstScore、firstAction、shown、endGap、unlock、longFrames、rect 记录分段和实际按钮位置。

| 独立冷启 | [1](../tests/match-result-cg/evidence/continuous/landing-1.json) | [2](../tests/match-result-cg/evidence/continuous/landing-2.json) | [3](../tests/match-result-cg/evidence/continuous/landing-3.json) |
|---|---|---|---|
| 双人 844 胜 |21/435/7/9|24/439/7/8|19/436/8/8|
| 双人 1366 败 |22/439/8/8|22/437/7/8|31/437/7/9|
| AI 1366 胜 |21/437/8/8|22/420/8/8|20/436/8/8|
| 双人 390 败 |22/421/8/8|20/436/7/9|21/439/8/9|
| AI 844 败 |24/440/7/8|22/440/8/8|22/439/7/8|

- 复跑 `engine`、`interrupt`、`reconnect`、`voyage`、`pair`、`badge`、`ai-film`（均在 `tests/match-result-cg/`，扩展名 `.mjs`）。低动态对手八套兔子和八套机身边缘透明、无拦截层、再战可点。[像素边距](../tests/match-result-cg/evidence/continuous/badge.json)。两树 games check、game、game --production 均通过。仍限同机、Edge、模拟触控；并发重负载、真机和异网未测。
- 该版不拼接原速录像：[AI 先胜后败，双次发言和返回](../tests/match-result-cg/evidence/continuous/ai-series.webm)；同机回环 2:1 [房主](../tests/match-result-cg/evidence/continuous/blue-home.webm) / [客席](../tests/match-result-cg/evidence/continuous/blue-away.webm)，0:2 决胜段 [房主](../tests/match-result-cg/evidence/continuous/pink-home.webm) / [客席](../tests/match-result-cg/evidence/continuous/pink-away.webm)。均通过原 finish(i) 缩短比赛，仅指定小局结果，不改播放时钟。[终态](../tests/match-result-cg/evidence/continuous/seam-ai-844.jpg) / [展开](../tests/match-result-cg/evidence/continuous/seam-ai-844-detail.jpg)。
