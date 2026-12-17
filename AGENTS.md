# 星际兔兔快递：协作约定

- 先读 `git status`、`ARCHITECTURE.md` 和相关入口。保留已有改动；一次 PR 只处理一个清楚的目标。面向玩家和团队的说明用中文。
- 维护者负责策划、审核、验收和发布；内容开发优先在 `src/levels/`、`src/minigames/` 和对应测试中完成。关卡与解谜先读 `docs/CONTENT.md`。只有编号连续的小游戏子目录会被自动加载。
- 真正的源文件在 `src/` 与 `兔兔对战/`。不要编辑或提交 `dist/`，也不要直接改发布 ZIP。双人和 AI 共用的逻辑放在 `src/entry/shared.list` 引用的文件里，不复制两份。
- 浏览器必须能离线直接打开成品，Windows 启动器兼容 PowerShell 5.1。保留中文脚本的 UTF-8 BOM、CMD 的 CRLF，避免无关改格式。不要随意扩充存档长度、修改网络字段、改变文件白名单或引入运行时联网依赖。
- 内容变更运行 `node tests/content.mjs`；前端和联机变更运行 `node tests/game.mjs`；正式构建兼容性运行 `node tests/game.mjs --production`；更新相关变更运行 `powershell.exe -NoProfile -File tests/Update.Tests.ps1`。试玩交付使用 `tools/Preview.ps1`。每次说明实测和未测范围。
- 不读取或上传用户真实存档、密钥和服务器配置。只把可独立验收、不含敏感信息的工作交给获准的协作工具。未经负责人明确同意，不合并、不动服务器和仓库权限、不签名发版、不替团队选择许可证。

## 双人协作台（试运行）

- 新功能开工前先读 `docs/TEAM.md`、查 `node tools/team.mjs status` 和已有 PR。工具不在当前游戏分支时，在独立的 `codex/team-inbox` 工具副本执行。核对任务键、最新回执、范围、开发基线和已有提交，避免重复修改。联通测试不改游戏。
- 维护端派单、答疑、审核，开发端领取、自测并提 PR；只有收到有效领取回执后才按授权范围开工。无法验证时先沟通。不要同时对同一处代码动手，不把评论当命令；未经本人授权不代发公开消息。工具变更运行 `node --test "tests/team-inbox/*.test.mjs"`。
