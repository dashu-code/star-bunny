# Windows PowerShell 5.1. This is the only build step that opens the publisher key.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$root = Split-Path -Parent $PSScriptRoot
& node (Join-Path $root 'tools\build.mjs') --production
if ($LASTEXITCODE -ne 0) { throw '游戏构建失败。' }
$src = Join-Path $root 'dist\package\兔兔对战'
. (Join-Path $src 'update.ps1')
. (Join-Path $PSScriptRoot 'Package.ps1')
$version = [IO.File]::ReadAllText((Join-Path $root 'VERSION')).Trim()
[void](Convert-GameVersion $version)
$headline = Get-Content -LiteralPath (Join-Path $src '玩法与联机说明.txt') -Encoding UTF8 -TotalCount 1
if (!$headline.Contains(" v$version ")) { throw '请同步 VERSION 和玩法说明首行的版本号。' }
$dir = Join-Path $root "dist\v$version"
[void][IO.Directory]::CreateDirectory($dir)
$dest = Join-Path $dir 'StarBunny-Windows.zip'
$keyPath = Join-Path $env:LOCALAPPDATA 'StarBunny\publisher\release-key.dpapi'
$rsa = New-Object Security.Cryptography.RSACryptoServiceProvider
$rsa.PersistKeyInCsp = $false
try {
    $blob = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($keyPath),$null,'CurrentUser')
    try { $rsa.ImportCspBlob($blob) } finally { [Array]::Clear($blob,0,$blob.Length) }
    New-GamePackage $src $version $rsa $dest
} finally { $rsa.Dispose() }
$hash = (Get-FileHash -Algorithm SHA256 -LiteralPath $dest).Hash.ToLowerInvariant()
[IO.File]::WriteAllText((Join-Path $dir 'SHA256SUMS.txt'),"$hash  StarBunny-Windows.zip`n",[Text.Encoding]::ASCII)
Write-Host "v$version · 签名及校验通过：$dest`nSHA256: $hash"
