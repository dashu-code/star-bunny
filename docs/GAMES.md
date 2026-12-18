# 游戏接入约定 v1

**先选类型，再建目录。** 新单机和新谜题只交自己的目录与相关测试。不要往大厅追加按钮、手写 `.list`、手改编号、改启动器或提交构建产物。目录是源码单元，不是能从网上热装的插件；修改后必须重建。只运行团队审核过的代码。

## 第一次做一个游戏

在仓库根目录使用 Node.js 24+，无需 npm 安装。先确认任务基线和负责范围，再在自己的分支操作。

```powershell
node tools/games.mjs list                         # 找 ID、源码位置和入口
node tools/games.mjs show ball                    # 读一个游戏的定义
node tools/games.mjs new local comet "彗星快跑"   # 示例 A：独立单机
node tools/games.mjs new puzzle beacon "信标接力" # 示例 B：街机 + 远征共用的谜题
node tools/games.mjs check                        # 构建试玩版并做模块、内容与兼容测试
```

两条 `new` **按需选一条**。它生成能玩的示例，不会按标题自动设计玩法。编辑新目录后再次 `check`，双击 `dist/play/兔兔对战/星际兔兔快递.html`。A 默认在「单人单机」，B 在「单人单机 → 益智街机」；B 还能用在远征。重名或重复执行会停止，不覆盖原文件。只想改现有游戏，**不要执行 new**。

| 改什么 | 找哪里 | 谁需要一起确认 |
| --- | --- | --- |
| 独立单机（新） | `src/games/<id>/game.json`、`game.mjs` | 开发端自测，维护端验收 |
| 益智街机 / 协作谜题 | `src/minigames/NN-<id>/game.mjs` | 先在协作台约好下一个编号，避免两人同时占号 |
| 双人及陪练共用规则 | `src/games/<id>/rules.js`；例如 `ball`、`arena` | 同时验双人和 AI，不另抄一份 |
| 小队、合作冲分、远征 | `src/games/<id>/`；例如 `ark`、`garden`、`rift` | 改同步状态、房主判定前先对齐 |
| 调章节 | `src/games/ember/levels/`、`src/games/hold/levels/` | 只改目标章，见[内容教程](CONTENT.md) |
| 原独立页面 | `src/games/ai/`、`src/games/classic/` | 保留原页面名和返回大厅路径 |

`src/entry/` 是装配顺序，`src/core/` 是房主模拟和公共步进，`src/modes/` 是共用玩法逻辑，`src/levels/routes.js` 选路线，`src/ui/` 管共享界面，`src/characters/` 管角色；网络、存档、更新和服务器不属于普通内容 PR。详情见[架构图](../ARCHITECTURE.md)。

## A. 独立单机：两个文件

以 [信号捕手](../examples/local/) 为模板。`game.json` 只写数据，不写 HTML。固定 `version: 1`、`engine: "local"`，**没有 slot**。按玩法选 `section`：

- `solo`（默认，单人单机）：有输赢、通关、目标、星级、得分或用时比较。哪怕只比自己的上局或最佳成绩，也归这里。
- `relax`（休闲）：没有达标、失败、倒计时、评分、排名和纪录，玩家随时开始、自由结束。参考[自由种花](../src/games/free-garden/)。用 `new local` 后改 `section` 并替换整个计时示例，不能只改标签；验收时检查全程没有成绩或评价。

联机按主玩法和房型分类，不按本局实际在线人数分类。双人对抗对应 `duel`，多人对抗合并 `party` 的 `squad` 和 `casual` 两组；`casual` 是 3–5 号合作冲分的历史键，不是休闲。深空远征单列，仍走 `party`。旧 `#casual` 链接定位到多人对抗的合作冲分。

### 单机元数据

- `id` 必须等于目录名。小写字母开头，只用小写字母、数字、单连字符。发布后不改 ID；改中文名不会丢新纪录。`order` 为非负展示序号，同序单机按 ID 排列。
- `name` 显示名、`tag` 短标签、`brief` 一句目标、`hint` 一句技巧、`controls` 为非空的 `[按键, 作用]` 二元组列表。`color` 填六位十六进制色值（带 `#`），`icon` 填 SVG 路径，`skin` 为 0–7。大厅和手册从这里生成。
- `game.mjs` 使用下面的入口。可在同文件内写辅助函数；不用 `import`、额外 `export`、外部依赖、网络请求或远程素材。只在 `root` 下创建界面，不接管大厅、房间或其他游戏的存档。监听、计时器和动画要能释放。

```js
export default function mount({root, game, store}) {
  const button = document.createElement('button');
  let score = store.read('score', 0);
  button.textContent = `${game.name} · ${score}`;
  button.onclick = () => {
    score++;
    const saved = store.write('score', score);
    button.textContent = `${score} 分${saved ? '' : '（未保存）'}`;
  };
  root.append(button);
  return () => { button.onclick = null; };
}
```

通过 `#game/<id>` 进入，仅启动选中的模块；页面离开时调用可选清理函数。不是安全沙箱。`store` 只存本浏览器 JSON，槽名用小写字母、数字、单连字符，命名空间为 `starBunny.game.v1.<id>.<槽>`。缺失、禁用或损坏时返回默认值，写失败返回 `false`。不要假定能跨设备同步，别写密码、昵称、房间凭据或战斗快照。改变数据结构先设计兼容读取。

## B. 谜题：一个文件

`new puzzle` 自动分配连续的两位编号，生成[示例](../examples/03-pulse/game.mjs)。`name` 独占一行写字符串；可选 `badge: [分类, SVG 路径]`，省略会显示默认图标。实现 `instructions / setup / hint / move / render`，接口和关卡指向见[教程](CONTENT.md)。不要写死数组下标，不重排、不删旧号。仅房主判题和发奖，公开状态不含答案；街机最佳用时由宿主按谜题 ID 和棋盘尺寸保存，兼容原名称键。合并前以最新基线复查新号；首次发布的新号由维护端纳入 `tools/content.mjs` 的兼容表。

## C. 已有联网游戏：规则和边界

`game.json` 的 `slot` 是旧协议/存档号，`order` 只管展示。`tools/modules.mjs` 校验固定 ID、引擎、分区、编号与字段。`rules.js` 声明 `const <id>Rules`，再按文件名装入该目录其余 `.js`，与所属引擎共享作用域；新辅助函数用本游戏前缀防重名。不要在规则文件顶层启动循环。常用接口：

- `duel`：`setup(field)`、`tick(dt,field)`；星星用 `pick`，随机全能用 `schedule`。元数据中的 `goal`、`tip`、`hint` 分别供对局和手册使用。
- `party`：短局 `stage(n)`、`tick(dt)`；合作冲分再提供 `target / collect / draw`；远征 `start / tick`，长篇另有 `prepare`。`card` 是准备页两段简介，`lesson` 是手册目标与技巧。
- **新增联机模式不是 new local**。先明确 ID、协议号、人数、权威判定、存档和旧版本策略，再由维护端审核引擎、校验表和测试。不能把已有联网模块直接删掉。双人和小队槽位各 0–8，长篇仍用 27 个数字、15 / 36 站；裂隙不占永久槽。

## 提交前

1. 一次 PR 一个目标。确认基线提交、ID、目录范围和要验收的场景，不同时改公共入口。旧分支迁移按 ID 找新目录，不再提交旧路径副本。
2. `node tools/games.mjs check`；实际打开游戏，验证一次成功、失败/重试、退出、再进入和读档。谜题再验提示和重复奖励；联机需房主/客人双视角，按 [README](../README.md) 跑 Windows 测试。
3. PR 写清 **ID / 类型 / 基线 / 入口 / 改了哪些文件 / 实测及未测 / 存档和联机影响**。不要提交 `dist/`、存档、令牌、真实服务器参数或无权使用的素材。验收不等于合并和发布。
