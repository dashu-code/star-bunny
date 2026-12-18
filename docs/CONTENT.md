# 内容开发速查

面向中文编程初学者。以下命令均在仓库根目录执行。

## 预览与测试

- 需要 Node.js 24+，不需要运行 `npm install`。
- 运行 `node tools/build.mjs`，然后打开 `dist/play/兔兔对战/星际兔兔快递.html`。
- 选择“游戏大厅 → 单人单机 → 益智街机”，任意选关，或按同一 UTC 日期与难度玩每日三连。单局无提示最佳用时只记在当前浏览器，不写远征进度。
- 联机时选择“深空远征 → 余烬航线 / 零号堡垒 → 解谜支线”，所有队员共用棋盘，仅房主可以请求提示。
- 推荐用单独的浏览器配置预览。正式版与试玩版不要解压到同一目录；试玩版 CMD 的磁盘存档单独存放在 `%LOCALAPPDATA%\StarBunny-Preview\scores`。
- 运行 `node tests/content.mjs` 做内容测试。

## 教程一：修改关卡并替换第 1 站

- `src/games/ember/levels/01.json` 是余烬第 1 章。余烬共 3 章、每章 5 站；hold 共 6 章、每章 6 站。
- 每章是一个 JSON 数组，每站是一个对象；最后一项必须是 `{"normal":"boss"}`，不能改站数。
- 常规站需有 `normal`，以及非空、不重复且不含 `normal` 的 `elite` 列表。
- 任务类型：`hunt` 猎杀、`beacon` 灯塔、`escort` 护送、`collect` 回收、`nest` 清巢、`siege` 攻城（仅 hold）、`boss` 仅章末。
- 可选 `hpScale` 是敌人生命倍率（0.25 到 4），默认 1。`puzzle` 填小游戏目录完整名称（如 `00-wires`、`01-lights`、`02-code`）；不填会自动轮换。
- 某一站可以换成由两个站对象构成的小数组，作为由种子确定的变体。

例如，想让第 1 站提供猎杀和精英灯塔两条路线，并固定为星链接驳，把第 1 个对象换成：

```json
{
  "normal": "hunt",
  "elite": ["beacon"],
  "puzzle": "00-wires"
}
```

修改时保留数组其他项、各项之间的逗号，以及章末的 boss 项；不要丢掉最外层数组。

## 教程二：加入并测试小游戏

1. 先对齐编号，运行 `node tools/games.mjs new puzzle pulse "追踪脉冲"`。命令会按 `examples/03-pulse` 自动创建下一号目录，例如 `src/minigames/11-pulse`。如要做独立单机，改看[游戏接入约定](GAMES.md)。
2. 小游戏入口文件名为 `game.mjs`。
3. 把第 1 站对象中的 `puzzle` 设为生成的完整目录名称，例如 `"puzzle": "11-pulse"`（若编号顺延，就写实际目录名），再构建即可直接测试。

`game.mjs` 只允许文件内辅助函数和一行以 `export default {` 起始的对象，不含其他 `import`/`export`。

`00`–`02` 是接线、翻灯、破译；`03`–`10` 依次为翻牌、一笔巡航、天线布局、引力货塔、闪排序列、推箱、配重、排雷。主页面通过 `src/entry/puzzles.list` 仅装配一次，街机和远征共用；在自己的 `game.mjs` 里用可选的 `badge: [分类, SVG 路径]` 定义街机卡片。

### 小游戏简版接口

- `name`：独占一行的非空、唯一字符串名称。
- `instructions(n)`：返回两段字符串。
- `setup(p, roll)`：用 `roll(limit)` 产生 `[0, limit)` 的整数，返回仅房主可见的答案。
- `p`：联网公开状态，含 `n`（3..5）、`a`（初始全零的 `n*n`）、`moves`、`hint`（初始 `-1`）、`rev`、`last`、`type`。
- `hint(p, answer)`：房主提示。
- `move(p, k, answer)`：非法输入不改状态并返回 `undefined`，未解返回 `false`，解出返回 `true`；自行维护 `moves`。
- `render(p, {grid, action, tiles, amber})`：不改状态。`action(k, label, enabled=true, style='')` 创建按钮；`tiles((value,i)=>({lit,svg}), values=p.a, columns=p.n)` 的 `svg` 是 SVG 内部片段，不能拼接用户文本。
- 编号 `k` 为非负整数，`-1` 留给提示。版本与结算奖励由宿主处理，小游戏不能自行修改存档或联网。
