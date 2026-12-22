# 独立预览包：只包含好友房所需的文件，不改变 Windows 正式包与试玩包白名单。
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
& node (Join-Path $PSScriptRoot 'build.mjs')
if ($LASTEXITCODE) { throw '试玩版构建失败。' }
$version = [IO.File]::ReadAllText((Join-Path $root 'VERSION')).Trim()
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw '请检查版本号。' }
$files = @(
    'VERSION','启动好友房预览.cmd','docs/friends/README.md','docs/friends/QA.md',
    'relay/package.json','relay/package-lock.json','relay/server.mjs','relay/rooms.mjs',
    'relay/cache.js','relay/accounts.mjs','relay/account.js','relay/slots.js','relay/profile.js','relay/profile.css','docs/friends/ACCOUNTS.md',
    'relay/index.html','relay/room.css','relay/room.js','dist/play/兔兔对战/星际兔兔快递.html',
    'dist/play/兔兔对战/极夜疾驰-AI对战.html','dist/play/兔兔对战/经典单人.html'
)
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$dest = Join-Path $root "dist\StarBunny-Friends-$version.zip"
$buffer = [IO.MemoryStream]::new()
try {
    $zip = [IO.Compression.ZipArchive]::new($buffer,'Create',$true,[Text.Encoding]::UTF8)
    try {
        foreach ($file in $files) {
            $entry = $zip.CreateEntry('StarBunny-Friends/'+$file,'Optimal')
            $entry.LastWriteTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)
            $data = [IO.File]::ReadAllBytes((Join-Path $root $file))
            $writer = $entry.Open()
            try { $writer.Write($data,0,$data.Length) } finally { $writer.Dispose() }
        }
    } finally { $zip.Dispose() }
    $buffer.Position = 0
    $check = [IO.Compression.ZipArchive]::new($buffer,'Read',$true,[Text.Encoding]::UTF8)
    try {
        if ($check.Entries.Count -ne $files.Count) { throw '好友房文件数量错误。' }
        foreach ($file in $files) {
            $reader = $check.GetEntry('StarBunny-Friends/'+$file).Open()
            $copy = [IO.MemoryStream]::new()
            try {
                $reader.CopyTo($copy)
                if (![Linq.Enumerable]::SequenceEqual([byte[]]$copy.ToArray(),[IO.File]::ReadAllBytes((Join-Path $root $file)))) { throw "好友房文件校验失败：$file" }
            } finally { $reader.Dispose(); $copy.Dispose() }
        }
    } finally { $check.Dispose() }
    [IO.File]::WriteAllBytes($dest,$buffer.ToArray())
} finally { $buffer.Dispose() }
Write-Host "好友房预览包已校验：$dest"
