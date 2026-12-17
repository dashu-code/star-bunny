# Windows 版本发布

玩家使用固定仓库 `dashu-code/star-bunny` 的最新正式 Release，标签必须为 `vX.Y.Z`，资产必须叫 `StarBunny-Windows.zip`。不要复用旧标签替换游戏内容。预发布版不是稳定更新源。只推 main 不会触发玩家升级。

## 试玩和正式构建是两条路径

- PR 与日常开发只运行 `tools/Preview.ps1`。它生成 8 个游戏文件、独立的存档目录与端口，归档为 `dist/StarBunny-Preview-X.Y.Z.zip`。不要将试玩包改名后发布。
- 正式构建由 `node tools/build.mjs --production` 组装到 `dist/package/兔兔对战`，含更新器。打包、更新测试、线上复核都会先重新组装这 10 个文件，不依赖源文件夹中的 HTML。只有最终签名步骤需要发布机身份。
- PR 确认前不要签出同版本的候选包。需要核验旧版本时请使用与目标 Release 一致的源码，不能在未发布的新分支中运行线上版本比对来证明旧版有问题。

## 维护者操作

1. 更新根目录 `VERSION` 与 `兔兔对战/玩法与联机说明.txt` 首行，二者版本号应相同。先核对变更，提交并推送源码。确认待发布提交在 Windows CI 通过。
2. 在持有发布身份的原 Windows 用户环境中，从干净检出目录执行下面的命令。不要用其他来源的构建脚本访问发布身份。测试使用独立临时密钥，不要把正式密钥传给 CI。

```powershell
node tests/content.mjs
node tests/game.mjs
node tests/game.mjs --production
powershell.exe -NoProfile -File tests/Update.Tests.ps1
powershell.exe -NoProfile -File tools/Build.ps1
```

3. 每一步都须成功。输出目录为 `dist/vX.Y.Z/`。解压本次 ZIP 至测试目录，确认 `一键更新.cmd` 选择 2 能校验安装。检查版本号、中文文件名、启动器和存档兼容性。不要打包 `dist` 整个目录。
4. 确认当前提交就是要发布的 `main` 提交、工作区干净、远端没有同名标签。下列命令会创建远端标签并公开发布；准备好发行说明后再执行。示例中的说明文件放在仓库外。

```powershell
$tag = 'v' + (Get-Content VERSION -Raw).Trim()
$commit = git rev-parse HEAD
gh release create $tag "dist/$tag/StarBunny-Windows.zip" "dist/$tag/SHA256SUMS.txt" --repo dashu-code/star-bunny --target $commit --latest --title "星际兔兔快递 $tag" --notes-file ../release-notes.md
powershell.exe -NoProfile -File tools/Verify-Release.ps1
```

5. 确认公开下载校验通过，并在前一版的临时副本上先只检查、再实际升级，确保备份可恢复。初次 v2.4.1 采用完整安装，不存在更早的兼容正式包。若检查失败，请核实 GitHub 的 Release、标签和附件，不能关闭签名校验来绕过失败。

## 发布身份和格式

- 正式 RSA-3072 私钥只在发布机用 Windows DPAPI `CurrentUser` 保护，文件为 `%LOCALAPPDATA%\StarBunny\publisher\release-key.dpapi`，与游戏存档分开。源码只包含公钥。**不要删除、提交、发给玩家或上传为 Release 附件。** 请在重装或更换电脑前安排可信的 Windows 用户配置与密钥恢复备份；单独拷贝 DPAPI 文件到另一台机器通常无法解密。缺少原身份就不能签出旧更新器信任的下一版。
- `tools/New-Publisher.ps1` 只用于首次建立独立发行身份，不是日常发版命令。它拒绝覆盖已存在的密钥并只输出公钥。独立分支另发游戏时，需要同时更换 `Get-ReleaseKey`、仓库地址和品牌标识，不能沿用本项目身份。
- `release.json` 使用 UTF-8 字节，`release.sig` 是对这些字节做的 RSA PKCS#1 v1.5 / SHA-256 签名。清单记录 10 个文件的 SHA-256。ZIP 内只有 `兔兔对战/` 前缀下的 12 个条目，无额外目录项。单文件最多 8 MiB，ZIP 和解压总量各最多 32 MiB。`SHA256SUMS.txt` 是方便用户比对的独立校验文件，不替代验签。
- 签名覆盖原始字节。遵循 `.gitattributes` 的换行规范，并保留 PowerShell 脚本的 UTF-8 BOM。安装后不要就地改写受管文件。离线测试可在已解压的发布包目录执行 `powershell.exe -NoProfile -File .\update.ps1 -CheckOnly -Package D:\path\StarBunny-Windows.zip`。
