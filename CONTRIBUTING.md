# 两人协作指南

我们现在优先做好朋友间的单机和局域网体验。改一个关卡不需要改服务器，做一个小游戏也不需要维护者的签名密钥。

## 第一次参与

1. 如果没有仓库写权限，先在 GitHub 上 Fork 仓库，再克隆自己的副本；维护者或受邀协作者可直接克隆原仓库。使用单独的项目目录，不要在正式安装包里开发。
2. 准备 Node.js 24+。没有前端外部依赖，不用 `npm install`。Windows 上双击根目录 **构建试玩版.cmd**，完成后打开生成的 `兔兔对战` 文件夹。也可在根目录运行 `node tools/build.mjs`，双击 `dist/play/兔兔对战/星际兔兔快递.html`。
3. 第一次练习建议看[关卡与小游戏教程](docs/CONTENT.md)。跟着示例把第 1 站改成精英灯塔，或加一个「追踪脉冲」小游戏。**每次改完源码要重新构建，再刷新浏览器**。通过 CMD 运行时还需先关掉旧的启动窗口再打开。

> **2.5.0 合并前**：`main` 还是旧版，没有 `src/` 和构建脚本。如果只想试玩，直接用草稿 PR 的试玩 ZIP。想基于新版做关卡，可在自己刚克隆的仓库中执行下方两条命令（适用于 Fork 和原仓库，不会推送）。这时 PR 的目标分支也选 `codex/v2.5-modules`，跳过下一节从 `main` 开分支的步骤。

```powershell
git fetch https://github.com/dashu-code/star-bunny.git codex/v2.5-modules
git switch -c feature/ember-first-station FETCH_HEAD
```

## 一个改动，一个分支

开工前先在 Issue 或团队里商量：改哪一站、期望玩家看到什么、谁验收。下面是有仓库写权限时的例子，开始前先用 `git status` 确认自己的修改已妥善保存。使用 Fork 时先在 GitHub 同步自己的 main。

```powershell
git switch main
git pull --ff-only
git switch -c feature/ember-first-station
# 编辑 src/levels/ember/01.json，重新构建、测试后：
node tests/content.mjs
node tools/build.mjs
git diff -- src/levels/ember/01.json
git add -- src/levels/ember/01.json
git commit -m "调整余烬航线第一站的精英任务"
git push -u origin feature/ember-first-station
```

在 GitHub 上向 `dashu-code/star-bunny:main` 发 PR。先写明**如何进入你改的地方**和实际测试结果。工作流成功后，打开对应 Windows tests → Artifacts 下载 `StarBunny-Preview-版本号.zip`，可直接交给另一位成员试。试玩包保留 7 天，不是正式安装包；只运行已审阅、可信的变更。

## 分工与验收

| 改动 | 主要位置 | 最小人工验收 |
| --- | --- | --- |
| 关卡、解谜 | `src/levels/`、`src/minigames/` | 进入目标站，完成和失败重试各一次，检查提示和奖励是否重复。 |
| 性能、画面 | `src/core/`、`src/ui/`、`src/characters/` | 同一场景、同样人数和分辨率下比较前后表现；确认键鼠、触屏与暂停仍可用。 |
| 联机、存档 | `src/network/`、`src/storage/`、`兔兔对战/room.cs` | 房主与室友各一台设备，确认加入、断线重连、读档与旧战绩。 |
| 构建、更新 | `tools/`、`兔兔对战/update.ps1` | 验证试玩目录与正式目录隔离，检查升级、拒绝坏包和回退。 |

内容开发者先自测；项目负责人负责策划取舍、审核、联机验收和发版。涉及协议、存档格式、程序文件集合、外部依赖或服务器的提议，先单独讨论，不夹带在关卡 PR 中。CI 通过不能代替实机试玩。完整命令见 [README](README.md)。

外部参与者可以先用 Issue 反馈问题。当前仓库尚未选定发布许可证；不要提交无权分发的代码、图片、音乐或字体。安全与隐私问题请看 [SECURITY.md](SECURITY.md)。
