# 整场胜负演出 / #28 隔离接线

基线 `8a41e5f`。仅新增演出模块、测试和本文。**本分支不改正式入口**，直接从工作树 build 不会出现新动画。试玩：在仓库根目录执行 `node tests/match-result-cg/assemble.mjs`，打开其输出目录下 `dist/play/兔兔对战/星际兔兔快递.html#duel/8`（先打开文件，再在地址末尾加片段），或运行同目录的双击开房。可选一局定胜负，或三局两胜。极夜疾驰用同目录的 AI 页面。

## 维护端接线

1. 按 `tests/match-result-cg/assemble.mjs` 的非探针分支，在 duel / ai / party 列表各自菜单前顺序引入 `outcome`、`flight`、`player`。不在 shared.list 和各页重复注入。装配器只操作新临时目录，锚点不唯一会停止。
2. 每页创建一个 `mountBunnyResult(page, actor, cooperative?)`。actor 在 try/finally 中短暂切换原画布上下文，双人/多人用 `rabbit`，极夜用 `hull`，颜色和造型用终局时的本人外观。动画不读取玩家输入决定结果，不消耗战斗随机流。
3. 双人/AI 在 `renderMenu` 原 `recordMatch()` 之后调用返回的观察函数，传 `s,me,!online||paired,looks,joined`。只读本场参战标识、`mode=result`、有效赢家和 `wins/need`；不依赖秒数或单局结束事件。多人在 `refresh` 的 `const beat` 之前传 `s,me,netReady,looks`，由原 `end→saveResults` 计分，观察参战席位与本人 id。0 合作、1/2 本人是否在胜方；旧 3–5 无胜负不播。今后若某一重做规则明确 `cooperative:true`，复用 `winners` 全队或空数组，部分名单不推断合作结果，不增协议字段。6/7 可重试的单站失败不是终局；仅通关 `final`、8 的 `receipt` 是整趟。若未来增加不可重试失败，先定义明确终局再接。
4. 本页内存及 `sessionStorage` 仅保留最近 64 个模式+整场 id，不改战绩和存档。未参战、断连、隐藏页、旁观或无明确胜负时不补播；返回大厅会收掉演出。模态层接住按下/释放和合成点击，放行方向键释放。正常 1.99 / 2.13 秒，减少动态为约 0.68 秒固定画面，独立超时及异常清理。标题与跳过按钮可读，点击、轻触、按键均可跳过，无联机等待。

## 已复验与边界

Windows、Node 24、独立空白 Edge 配置，手机尺寸为触控模拟；不是实体手机或两台校园网设备。测试脚本调用原 `finish(i)`/`end()` 缩短战斗，使用真实计分、菜单、房间与回合流转；未模拟整场人工操作。`assemble.mjs --probe` 只供这些脚本，不用于试玩或发布。

- `node --test tests/match-result-cg/outcome.test.mjs`：12 项，双方 1:0 / 2:0 / 2:1 / 4:3、平局、非终局、休闲、掉线、重复、存储失败。远征与长篇仅判定层覆盖。
- `node tests/match-result-cg/engine.mjs`：横屏 844×390、桌面 1366×768，擂台和极夜、合作成败、轨道输/平、过载胜、旧休闲；检查松开方向键、跳过、自然回落、原结算及再战。
- `node tests/match-result-cg/pair.mjs`：原 room.cs 回环，两个独立 Edge，2:1 后再战 0:2，各端分开跳过，履历均由 0→1→2。`tests/match-result-cg/evidence/blue-home.webm`（1080×608）、`blue-away.webm`（844×390）为同一对局 1:0→1:1→2:1→本人演出→结算→再战倒计时，按合成时间录制、不拼接。采集帧数、间隔、比分见 `pair.json`，采集帧率并非游戏帧率。设置 `VISUAL_OUT` 可指定另存目录。
- `node tests/match-result-cg/reconnect.mjs`：原客端离开后同标签重连、重复终局快照、减少动态、外观 3、强制弹层抛错；不重复计分、不挡原结算。
- 工作树及无探针装配副本各跑 `node tools/games.mjs check`、`node tests/game.mjs`、`node tests/game.mjs --production`。无线上部署、无真机结论。录屏、截图仅在 tests 下，不进游戏包。
