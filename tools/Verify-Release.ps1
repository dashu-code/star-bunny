# Run in a clean, matching checkout after publishing. Uses the public player path, no gh login.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
& node (Join-Path $root 'tools\build.mjs') --production
if ($LASTEXITCODE -ne 0) { throw '游戏构建失败。' }
$src = Join-Path $root 'dist\package\兔兔对战'
. (Join-Path $src 'update.ps1')
$expected = Convert-GameVersion ([IO.File]::ReadAllText((Join-Path $root 'VERSION')).Trim())
$remote = Get-GitHubPackage ([version]'0.0.0')
if (!$remote -or $remote.Version -ne $expected) { throw "GitHub latest 与源码版本 v$expected 不一致。" }
foreach ($name in Get-GameFiles) {
    $local = (Get-FileHash -LiteralPath (Join-Path $src $name) -Algorithm SHA256).Hash
    if ($local -cne (Get-ContentHash $remote.Files[$name])) { throw "线上文件与本地不同：$name" }
}
Write-Host "已验证公开下载 v$expected、发布签名、清单和全部源文件。"
