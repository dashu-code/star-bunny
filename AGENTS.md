# 星际兔兔快递：协作约定

- 先读 `git status`、`ARCHITECTURE.md` 和相关入口。保留已有改动；一次 PR 只处理一个清楚的目标。面向玩家和团队的说明用中文。
- 维护者负责策划、审核、验收和发布；游戏开发先读 `docs/GAMES.md`，以任务指定提交为基线；一个游戏一个目录，优先只改 `src/games/<id>/`、`src/minigames/NN-<id>/` 和对应测试。关卡与解谜先读 `docs/CONTENT.md`。只有编号连续的小游戏子目录会被自动加载。
- 真正的源文件在 `src/` 与 `兔兔对战/`。不要编辑或提交 `dist/`，也不要直接改发布 ZIP。双人和 AI 共用的逻辑放在 `src/entry/shared.list` 引用的文件里，不复制两份。
- 浏览器必须能离线直接打开成品，Windows 启动器兼容 PowerShell 5.1。保留中文脚本的 UTF-8 BOM、CMD 的 CRLF，避免无关改格式。不要随意扩充存档长度、修改网络字段、改变文件白名单或引入运行时联网依赖。
- 用 `node tools/games.mjs list` 定位内容，新增单机或谜题用 `new local` / `new puzzle`，不手改共享入口，不擅自重排协议号。接入后运行 `node tools/games.mjs check`；前端和联机变更运行 `node tests/game.mjs`；正式构建兼容性运行 `node tests/game.mjs --production`；更新相关变更运行 `powershell.exe -NoProfile -File tests/Update.Tests.ps1`。试玩交付使用 `tools/Preview.ps1`。每次说明实测和未测范围。
- 不读取或上传用户真实存档、密钥和服务器配置。只把可独立验收、不含敏感信息的工作交给获准的协作工具。未经负责人明确同意，不合并、不动服务器和仓库权限、不签名发版、不替团队选择许可证。
