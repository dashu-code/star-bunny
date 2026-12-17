# 架构：开发时分文件，玩家拿到独立网页

```text
src/ui/*.html + ui/styles/*.css        页面骨架与样式
src/entry/*.list + JS 源文件           入口顺序和共享逻辑
src/levels/*/*.json + minigames/*/game.mjs
           │  tools/content.mjs：配置检查、小游戏装配
           ▼
       tools/build.mjs  ◀── 兔兔对战/：Windows 启动器、room.cs、说明与更新器
           ├── dist/play/兔兔对战      8 个文件，不含更新器
           │       └── tools/Preview.ps1 → 可分享的试玩 ZIP
           └── dist/package/兔兔对战  10 个文件，未签名的正式构建输入
                   └── tools/Build.ps1 → 签名清单 + 签名 → 正式 ZIP（12 项）
```

## 入口与共享代码

- 构建器先在三个页面各装配一次 `src/entry/common.list`：共享目录、玩法名、难度参数、选择控件和手册。`src/ui/handbook.js` 只在打开时构建条目，按入口过滤范围；战斗中不能直接开手册。目录新增玩法时应补齐对应目标、操作和技巧。
- `src/modes/challenge.js` 统一难度与文案所用的数据。0 / 1 / 2 为轻松 / 标准 / 挑战（陪练为新手 / 标准 / 高手）。浏览器偏好用 `starBunny.level.` 前缀，极夜疾驰沿用 `rushLevel`；经典单人的标准档继续读取 `starBunnyBest`。偏好不可用时回退标准。验证：`node tests/difficulty.mjs`、`node tests/expedition.mjs`。
- `src/entry/main.js` 按地址选择 `hub.list`、`party.list` 或 `duel.list`。本地、陪练、房主默认显示游戏大厅。`#home` 返回首页；分区切换只重绘目录。`#duel/编号` 和 `#party/编号` 重新加载后进入指定准备页；无编号仍兼容旧入口。受邀玩家打开裸链接直进双人房，`#party` 直进小队房，实际模式由房主同步。
- `src/modes/directory.js` 组织分区、卡片顺序和单人页路径。卡片复用 `party-names.js` 与 `circuits.js` 的稳定编号，不要按展示顺序重排协议或存档。大厅不启动游戏循环、存档同步或房间连接；最近打开只记在当前标签页的 `sessionStorage`。导航检查：`node tests/hub.mjs`。
- `ai.list` 是极夜疾驰的独立入口。双人和 AI 通过 `shared.list` 共用角色技能、玩法、擂台、战绩、车库和表情等逻辑；经典单人独立。
- `src/core/` 管理模拟，`src/characters/` 管角色与能力，`src/modes/` 管玩法，`src/ui/` 管界面和输入。`src/network/` 处理消息，`src/storage/` 管浏览器和磁盘同步。各入口仍是同一脚本作用域内的片段，不是每个文件都能单独执行。新增文件需要列入对应 `.list`；小游戏目录是自动发现的例外。
- 网页模板中的 `@@script@@` 和 `@@名称.css@@` 在构建时替换。最终页面没有运行时模块下载，浏览器可以直接打开。不要改 `dist/`，也不要把改动直接写进模板的内嵌脚本。

## 远征与小游戏

`tools/content.mjs` 将章节文件和按编号排序的小游戏编入派对入口。`src/levels/routes.js` 用存档种子选择关卡变体和精英任务；前者使用独立的随机编号，原精英路线顺序保持不变。常规站两张任务卡，章末固定一张首领卡。存档中没有存整份关卡定义，改变任务池顺序或变体数量可能改变尚未完成的关卡。

`src/minigames/radio.js` 负责题目轮换、权限、结算和奖励；`src/ui/radio.js` 负责通用界面。每个 `game.mjs` 拥有独立的辅助函数作用域。只有房主执行出题和判定，答案不放在同步状态里；客户端只发送带轮次与棋盘版本的操作。开发示例在 [内容速查](docs/CONTENT.md)。

## 网络、存档与更新边界

| | 试玩版 | 正式版 |
|---|---|---|
| 开房 / 单机首选端口 | 18731 / 18732 | 8731 / 8732 |
| Windows 存档（相对 `%LOCALAPPDATA%`） | `StarBunny-Preview\scores` | `StarBunny\scores` |
| 更新 | 不包含更新器 | 格式 2 签名清单、10 个受管文件 |

- 试玩版构建为 C# 加入 `STARBUNNY_PREVIEW` 编译标记。端口占用时会选其他可用端口。直接打开 HTML 不经过 C#，仍以浏览器存储为准，建议使用单独浏览器配置测试。
- 只有开房模式提供局域网联机；单机仅监听本机。`room.cs` 托管页面和战绩，转发双人 `sync` 与派对 `party` 消息。可信局域网内由房主浏览器推进模拟，客人提交操作。公网服务不在当前部署范围。
- 小队难度只由房主在准备页修改，并沿用 `resetReady()` 更新版本、清空准备。`partyGrade` 读取房主临时快照：原 `hard: true` 为挑战，`hard: false` 默认标准；仅轻松档附带可选 `assist: true`。不增加指令类型，旧快照仍按原布尔值解释。难度不写入战绩或远征进度，参与人数按开局阵容计算。
- 远征存档仍是 27 个数字，模式 6 / 7 对应 15 / 36 站。改变长度、最大值、位图或字段含义必须同时设计 JS 和 C# 的数据迁移。不要直接调整章节数量。
- 发布密钥只在维护者本机使用。PR 构建不签名，更新测试用一次性密钥。正式发布见 [RELEASING](docs/RELEASING.md)。
