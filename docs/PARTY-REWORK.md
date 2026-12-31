# 四个合作玩法 · 先试方舟抢修

基线 #28 `8a41e5f81ec6873c187a5b5bd9d1fda873236244`。对应协作台 8227015272、8242755265。本分支**不切换正式入口**；直接构建工作树仍跑原版。四套规则与画面在各游戏目录内，联机、按钮、结算、手册的接线只在隔离副本。1 轨道拉锯、2 过载派对不改。

## 两台电脑试玩

房主在分支根目录执行 `node tests/party-rework/assemble.mjs`（Node 24）。命令只输出一个新临时目录，不改原树、真实存档或房间程序。进入其 `dist/play/兔兔对战`：

1. 单机直接打开 `星际兔兔快递.html`，在地址末尾加 `#party/0`，或进小队准备页选择「方舟突围」。准备页亮出「舱内协作」和扳手图即为新版。练习可单人，也可勾选 AI 补满。开局键首屏可见，阵容和外观往下看。
2. 联机双击**临时目录内**的 `双击开房.cmd`。同一局域网内，客机使用该房主复制的小队邀请链接，准备后由房主开局。不要让老包作房主，不与正式包混搭。3/4/5 可原房间切换。只在准备或暂停时打开手册。房主可长按 P 暂停、恢复；数字 1–6 发原版表情。
3. 要试共享接线回归，在同一个临时目录执行 `node tools/games.mjs check`、`node tests/game.mjs`、`node tests/game.mjs --production`。不带 `--probe` 的试玩没有调试对象。浏览器测试使用独立临时 Edge 配置，房间复用原 `room.cs`，仅回环。

## 分工与录屏

|模式|上手方法|真实双端连续录屏|独立四端|
|---|---|---|---|
|0 方舟抢修|一人从零件架补裂口，另一人去泵注水、冷却井复位。两件入引擎、配电切回、启动；45% 时准备应急。|[房主](../tests/party-rework/evidence/room-2-0-0.webm) · [客机](../tests/party-rework/evidence/room-2-0-1.webm)|[开局](../tests/party-rework/evidence/room-4-0-0-open.jpg) · [跳闸](../tests/party-rework/evidence/room-4-0-1-blackout.jpg) · [全员脱险](../tests/party-rework/evidence/room-4-0-pass.json)|
|3 星图漫游|各端读不同航标，口头协作，点选岔口再旋转，调黄船出发时间。紫线互锁。先预演，再全体投票。|[房主](../tests/party-rework/evidence/room-2-3-0.webm) · [客机](../tests/party-rework/evidence/room-2-3-1.webm)|[1P](../tests/party-rework/evidence/room-4-3-0-open.jpg) · [3P 小屏](../tests/party-rework/evidence/room-4-3-2-open.jpg) · [三段记录](../tests/party-rework/evidence/room-4-3-pass.json)|
|4 云上温室|轮流选地、旋转、选种。每季四步，同色三朵、异色邻接、凑齐三色。收获回水或留到下季；注意暖雨、旱风、蜜蜂。|[房主](../tests/party-rework/evidence/room-2-4-0.webm) · [客机](../tests/party-rework/evidence/room-2-4-1.webm)|[拼板和订单](../tests/party-rework/evidence/room-4-4-0-open.jpg) · [轮次水量](../tests/party-rework/evidence/room-4-4-pass.json)|
|5 流光合奏|先校准，按自己的轨道打拍，长条尾环到线才松，金色菱形接上一人的拍。只用原创节奏和打击音效。|[房主](../tests/party-rework/evidence/room-2-5-0.webm) · [客机](../tests/party-rework/evidence/room-2-5-1.webm)|[四声部](../tests/party-rework/evidence/room-4-5-0-open.jpg) · [判定](../tests/party-rework/evidence/room-4-5-pass.json)|

- 方舟 WASD / 按住甲板走动，空格就近操作，E 开闭隔门，Q 同舱传件或灭火。另一条路线：关好舷窗右、下两道门，绕行水泵通道，两件直送引擎。外泄会拉低相邻舱压，火越过敞开的门，断电泵停。轻松双路，标准单路并跳闸，挑战还要再次接通保险。画面金色标线只作建议，不限制队友分工。
- 星图左右选格、空格旋转、↑ 预演、↓ 标记、E 撤销、Q 共同执行；触屏点岔口和右侧键。12 张双船路线，3 段每局，逐档从多余 4 步到必须走最短解。单人可见全部航标，掉线同伴由电脑接管负责的部分。
- 温室方向键或触摸选格、E 旋转、Q 换种、空格放置、R 收获。跨季授粉花交货有额外星星。三档目标 5/8/11，每手 23/18/13 秒。合奏空格、D 或按住拍键/画布；三档 88/109/129 BPM，含不同时值的切分、长按和跨人交接，连续乱点有空拍惩罚。

## 仅限同版测试房的接线契约

- `assemble.mjs` 严格按唯一锚点装配到新副本；`bridge.js` 在原固定步、`I` 和 `S` 上适配。原树没有修改共享 JS、CSS、入口、房间、七项行、槽位或 ID。共享接入、混版协商、账号与持久化仍归维护端。新端未见匹配的 `schema/mode/match` 时不产生新版操作；4、5 无版本或数字 k 不作新解释。只做同版测试，不声称任意旧客户端可被自动识别或兼容。
- 原 `skin / ready / stamp / vote / tile` 保持原义。0、3 走原轴和动作；4、5 动作第四项 `k=[ruleset,match,暂停代,席位代,本席序号,serial或校准后的拍面整数毫秒,操作或校准毫秒]`。非 play、暂停、无效席、非当前席、错版本、错局次、旧代、重放和过期拒收。轮换时复查整块与水量，提交或收获才推进 serial。按松键、触摸取消、失焦、暂停、重连清理有独立路径。
- 合奏 `dash/guard` 为按/松。校准以六个触点的中值为准，范围 ±140ms。远端必须引用本局房主发出过的快照拍面，房主测发布至输入回来的实际年龄（不等于纯网络 RTT），限制 420ms，且游戏时钟差不超过 370ms；本地使用当前拍面。分数只在房主生成。根据种子重建音符，快照只回传判定串；标准双端合奏样本峰值 1922 字节，四端样本 2923 字节。
- `cooperative:true`，成功全部开局席进 winners，失败为空。新版独立 Map 只记录本次浏览器试玩、每 match/seat 一次 `{ruleset:'party-rework-v1',mode,match,seat,result}`。房主保留全部真人席，客机只记本人。没有标识的旧履历按原七项行处理；新版不调用原持久化，刷新会清空**试玩栏**，绝不把它当正式战绩。

## 实测与边界

- `node --test tests/party-rework/*.test.mjs`：24 项纯规则。三档 1–4 席，成功和失败、封舱绕行、12 图求解和转折签名、争格、延迟 180ms、乱按/长按失败、密集窗口。
- `node tests/party-rework/screen.mjs --all`：844×390、568×320 模拟触摸和 1366×768 键鼠，6 模式共 18 次开局。四个新模式检查按键中心、边界与暂停恢复；该脚本的失败为夹具。1、2 原版仅确认开局，原 568 控制区可能超出底边，交外壳维护者处理。[尺寸](../tests/party-rework/evidence/screens.json) · [568 准备页](../tests/party-rework/evidence/lobby-small-5.jpg) · [桌面](../tests/party-rework/evidence/start-0-1366.jpg)。
- `node tests/party-rework/room.mjs --film` 用两个独立浏览器，`--four` 用四个；`--ids=0` 或 `--ids=3,4,5` 分段复验，`--grade=0`/`--grade=2` 复验另两档。输入脚本读取当前局，星图在副本求解、温室在副本试放，实际游戏只发按键和触摸，不写得分、进度、时钟、位置或胜负。标准双端与四端四款均自然完成；温室 9/8、13/8 星，合奏 75/75、77/77。[轻松双端](../tests/party-rework/evidence/easy.json) · [挑战双端](../tests/party-rework/evidence/hard.json)。录像为按合成时间戳录制的静音 WebM，不是人工水平或真机帧率证据。部分录像早于准备页布局修整，局内操作一致。
- `node tests/party-rework/recovery.mjs`：同房四款各两次开局，真实关闭客机连接、AI 接手、连回原席，核对代次/表情/再战/跨局输入与旧七项样本不变。合奏另有触摸取消、丢焦、暂停、六触校准和有意延迟一条输入的实测（该次快照到回包 188ms）。首局仅缩短剩余时间到 80ms 触发失败；1、2 另验轴释放和原冲刺。[记录](../tests/party-rework/evidence/recovery.json)。另用 `node tests/party-rework/room.mjs --miss --ids=3,4,5,0 --grade=1`，分别代入 0、1、2 运行。[三档各四款自然失败](../tests/party-rework/evidence/loss.json)：双端正常计时，错向试飞、整季不种、漏掉全部音符、放任舱损。12 个不同 match 均无胜席、两端原因一致、旧局不重复入栏。复看片子后把方舟机台状态放到独立舱底，双端录像早于这项调整，[新四席实局](../tests/party-rework/evidence/ark-rail.jpg) 可对照上面的原跳闸帧。
- 原树、临时副本均运行 `node tools/games.mjs check`、`node tests/game.mjs`、`node tests/game.mjs --production`。未测实体手机、异机校园网、公网抖动、维护端正式导航与 CG 合版；不含合并、发布或工作流放行。
