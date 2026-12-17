# Use the same eight playable files in CI and local playtests. No signing key is required.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
& node (Join-Path $PSScriptRoot 'build.mjs')
if ($LASTEXITCODE -ne 0) { throw '试玩版构建失败。' }
$src = Join-Path $root 'dist\play\兔兔对战'
$version = [IO.File]::ReadAllText((Join-Path $root 'VERSION')).Trim()
. (Join-Path $root '兔兔对战\update.ps1')
[void](Convert-GameVersion $version)
$names = @(Get-GameFiles | Where-Object { $_ -notin @('update.ps1','一键更新.cmd') })
$guide = [IO.File]::ReadAllText((Join-Path $src '玩法与联机说明.txt'))
if (!$guide.Contains(" v$version ") -or !$guide.Contains('StarBunny-Preview\scores')) { throw '请核对试玩版说明或版本号。' }
if (![IO.File]::ReadAllText((Join-Path $src 'room.cs')).StartsWith('#define STARBUNNY_PREVIEW')) { throw '缺少试玩版存档隔离标志。' }
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$dest = Join-Path $root "dist\StarBunny-Preview-$version.zip"
$stream = [IO.MemoryStream]::new()
try {
    $zip = [IO.Compression.ZipArchive]::new($stream,'Create',$true,[Text.Encoding]::UTF8)
    try {
        foreach ($name in $names) {
            $entry = $zip.CreateEntry("兔兔对战/$name",'Optimal')
            $entry.LastWriteTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)
            $data = [IO.File]::ReadAllBytes((Join-Path $src $name))
            $writer = $entry.Open()
            try { $writer.Write($data,0,$data.Length) } finally { $writer.Dispose() }
        }
    } finally { $zip.Dispose() }
    [IO.File]::WriteAllBytes($dest,$stream.ToArray())
} finally { $stream.Dispose() }
$zip = [IO.Compression.ZipFile]::OpenRead($dest)
try {
    if ($zip.Entries.Count -ne $names.Count) { throw '试玩包数量不匹配。' }
    foreach ($name in $names) {
        $entry = $zip.GetEntry("兔兔对战/$name")
        $reader = $entry.Open()
        try { $hash = Get-ContentHash (Read-LimitedBytes $reader 8MB) } finally { $reader.Dispose() }
        if ($hash -ne (Get-ContentHash ([IO.File]::ReadAllBytes((Join-Path $src $name))))) { throw "试玩包文件不一致：$name" }
    }
} finally { $zip.Dispose() }
Write-Host "试玩包已校验：$dest"
