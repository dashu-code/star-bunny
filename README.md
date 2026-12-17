# 星际兔兔快递 · Star Bunny

一台电脑可以打擂台、练习跑图；连上同一个 Wi-Fi，最多四个人可以一起守堡垒。房主在 Windows 上开房，队友点邀请链接就能加入。不用注册账号。

**[下载 Windows 游戏包](https://github.com/dashu-code/star-bunny/releases/latest/download/StarBunny-Windows.zip)** · [版本记录和校验文件](https://github.com/dashu-code/star-bunny/releases/latest) · [玩法与操作](兔兔对战/玩法与联机说明.txt)

> 请选择 **StarBunny-Windows.zip**，不是 GitHub 自动生成的 Source code。完整解压后进入 `兔兔对战`，不要在压缩包预览窗口中直接启动。

## 选一个入口

| 想玩什么 | 双击 | 然后呢 |
| --- | --- | --- |
| 深空远征、单人派对 | `双击陪练-自动存档.cmd` | 选「小队派对」→「深空远征」。余烬航线 15 站，零号堡垒 36 站。 |
| 与朋友联机 | `双击开房.cmd` | 复制邀请链接。经典对战 2 人，小队派对 1–4 人；派对链接保留 `#party`。 |
| 和电脑单挑 | `双击AI对战-自动存档.cmd` | 选玩法、皮肤与赛制，或在对战准备中切换到「星港擂台」。 |
| 直接用浏览器 | `星际兔兔快递.html` | 不开服务也能陪练或进派对。存档只在当前浏览器中。 |

WASD / 方向键移动，空格冲刺，E 防御，Q 专属技，长按 P 暂停。擂台使用 J / K 攻击。不同模式的完整操作见[说明](兔兔对战/玩法与联机说明.txt)。

**联机**：在可信的局域网或手机热点使用。房主保持启动窗口和游戏页面开启；`127.0.0.1` 是自己的地址，不要发给队友。若提示防火墙权限，仅考虑可信专用网络。不要转发路由器端口或公开邀请链接。联机使用 HTTP / WebSocket，不提供公网匹配。

## 存档与首次迁移

- Windows 启动器使用系统自带的 Windows PowerShell 5.1 和 .NET Framework。等待页面显示同步完成后再关窗口。存档目录：在资源管理器地址栏输入 `%LOCALAPPDATA%\StarBunny\scores`。搬电脑之前请关闭游戏并单独备份这个目录。
- **从 v2.4.0 或更早版本迁移**：先保留旧目录，将完整新包解压到新位置。旧更新器不接受新签名。同一 Windows 用户的自动存档版继续读取原路径，不用复制覆盖游戏文件。
- 直接打开 HTML 的旧战绩请在原入口导出 JSON，再在同类战绩中导入。浏览器中的远征进度不含在战绩 JSON 中，换路径后不保证可见，请保留原入口。室友请自己保存对应的恢复码。

## v2.4.1 起如何更新

先退出游戏，关闭开房和自动存档窗口，再双击 **`一键更新.cmd`**。

| 选项 | 行为 |
| --- | --- |
| 回车 / 1 | 比较 GitHub 正式版和本地包，验证新版后询问是否安装。输入 `Y` 才覆盖。 |
| 2 | 完全离线。将新版 `StarBunny-Windows.zip` 放到原游戏文件夹，不需要解压。 |
| 3 | 恢复最近一次签名备份。恢复前也会备份现有版本。 |
| 4 | 只检查，必要时下载到内存验签，不安装。 |

不会在玩游戏时联网检查版本。v2.4.2 起优先从 GitHub 官方附件接口下载，传输失败时自动换用发布页下载地址。若 v2.4.1 能检查但不能下载，可把新版 ZIP 放进旧版目录并选择 2。若旧更新器提示找不到 Get-FileHash，请保留旧目录，直接完整解压新版本。在线获取失败时仍可使用本地包；更新器还会查找上级目录、桌面和用户目录下的 `Downloads`。安装只替换签名清单规定的文件，不清理存档或个人文件。中断后再次运行更新器选 1，以恢复上一个完整版本。

**遇到问题**：若本地文件改过、缺失或脚本受系统策略限制，请保留原文件，改为手动下载正式包并解压到新目录。不要为运行游戏关闭系统安全策略。发现下载校验不符时请停止使用这个包。

## 参与开发与试玩

**2.6.0「星际互联」开发预览，尚未上线。** 上方下载按钮始终指向正式 Release。想改关卡或体验当前分支，准备好 Node.js 24+，在仓库根目录双击 **构建试玩版.cmd**，或执行：

```powershell
node tools/build.mjs
```

打开 `dist/play/兔兔对战/星际兔兔快递.html`。无需安装 npm 依赖。改完源码后重新构建、刷新页面；如果通过 CMD 开房，还要重启旧窗口。只有开发者需要 Node.js，收到成品的玩家不用安装。

- **做关卡和小游戏**：[跟着教程改第一站](docs/CONTENT.md)，再试试独立示例 [追踪脉冲](examples/03-pulse/game.mjs)。
- **交给朋友试玩**：运行 `powershell.exe -NoProfile -File tools/Preview.ps1`，把 `dist/StarBunny-Preview-2.6.0.zip` 发给对方。也可以从 PR 对应的 Windows tests 工作流下载试玩包。
- **试玩不是正式更新**：解压到独立目录。试玩 CMD 版存档在 `%LOCALAPPDATA%\StarBunny-Preview\scores`，默认端口 18731 / 18732，不附带一键更新。浏览器直开仍使用当前浏览器存储，建议用单独配置测试。

### 好友房预览（单独运行）

在源码目录或单独解压的 **StarBunny-Friends-2.6.0.zip** 中双击 **启动好友房预览.cmd**（Node.js 22+，首次联网安装锁定依赖）。在同一台电脑用两个标签页创建、加入房间，支持房号、邀请链接、临时密码、昵称、延迟、移除、30 秒原页重连。**尚未部署公网地址，不能将本机链接发给异地朋友。** [操作、构建与验收](docs/friends/README.md)

### 提交前检查

```powershell
node tests/content.mjs
node tests/game.mjs
node tests/game.mjs --production
powershell.exe -NoProfile -File tests/Update.Tests.ps1
```

改好友房还要在构建后运行 `npm --prefix relay ci --ignore-scripts --no-audit --no-fund` 和 `npm --prefix relay test`。

第一项可跨平台运行。房间和更新测试使用 Windows PowerShell 5.1、临时目录、回环网络和一次性密钥，无需正式发布身份。`--production` 只构建和测试正式配置，不签名也不发布。

[团队协作](CONTRIBUTING.md) · [架构](ARCHITECTURE.md) · [开发计划](ROADMAP.md) · [更新记录](CHANGELOG.md) · [安全反馈](SECURITY.md) · [历史审计](docs/AUDIT.md) · [正式发布](docs/RELEASING.md)

### 授权状态

仓库公开可见，代码与素材的开源许可证尚待维护者共同确认。目前没有声明 MIT、GPL 或其他开源授权。
