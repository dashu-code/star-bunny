# All fixtures are created in a new temp directory and use a disposable signing identity.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
& node (Join-Path $root 'tools\build.mjs') --production
if ($LASTEXITCODE -ne 0) { throw '游戏构建失败。' }
$area = Join-Path ([IO.Path]::GetTempPath()) ('StarBunny-'+[Guid]::NewGuid().ToString('N'))
$src = Join-Path $area '源码'
$game = Join-Path $area '安装 [测试]'
$packages = Join-Path $area '下载'
$assertions = 0
function Assert-That($Value,[string]$Label) {
    if (!$Value) { throw "FAIL: $Label" }
    $script:assertions++; Write-Host "OK  $Label"
}
function Must-Fail([scriptblock]$Action,[string]$Expected) {
    $msg = ''
    try { & $Action | Out-Null } catch { $msg = $_.Exception.Message }
    if ($msg -notlike "*$Expected*") { throw "Expected: $Expected; got: $msg" }
    Assert-That $true "rejected: $Expected"
}
function Current-Version { (Read-Installation $game).Version.ToString() }
function Edit-Zip([string]$Source,[string]$Entry,[string]$NewName) {
    $bad = Join-Path $area 'bad.zip'
    [IO.File]::Copy($Source,$bad,$true)
    $s = [IO.File]::Open($bad,'Open','ReadWrite','None')
    try {
        $z = [IO.Compression.ZipArchive]::new($s,'Update',$true,[Text.Encoding]::UTF8)
        try {
            $e = $z.GetEntry('兔兔对战/'+$Entry)
            if ($NewName) { $e.Delete(); $e=$z.CreateEntry($NewName) }
            $out = $e.Open()
            try { $firstByte = $out.ReadByte(); $out.Position = 0; $out.WriteByte(($firstByte -bxor 1) -band 255) } finally { $out.Dispose() }
        } finally { $z.Dispose() }
    } finally { $s.Dispose() }
    return $bad
}
$rsa = New-Object Security.Cryptography.RSACryptoServiceProvider 2048
$rsa.PersistKeyInCsp = $false
try {
    foreach ($dir in @($src,$game,$packages)) { [void][IO.Directory]::CreateDirectory($dir) }
    $original = Join-Path $root 'dist\package\兔兔对战'
    . (Join-Path $original 'update.ps1')
    . (Join-Path $root 'tools\Package.ps1')
    foreach ($name in Get-GameFiles) { [IO.File]::Copy((Join-Path $original $name),(Join-Path $src $name)) }
    $scriptPath = Join-Path $src 'update.ps1'
    $sourceText = [IO.File]::ReadAllText($scriptPath).Replace((Get-ReleaseKey),$rsa.ToXmlString($false))
    [IO.File]::WriteAllText($scriptPath,$sourceText,[Text.Encoding]::UTF8)
    . $scriptPath
    $old = Join-Path $packages 'StarBunny-Windows (1).zip'
    $new = Join-Path $packages 'StarBunny-Windows.zip'
    New-GamePackage $src '2.4.9' $rsa $old
    $first = Read-LocalPackage $old
    Write-FileSet $game $first
    $sentinel = Join-Path $game '个人文件.dat'
    [IO.File]::WriteAllText($sentinel,'save')
    foreach ($name in @('room.cs','经典单人.html','update.ps1','一键更新.cmd')) {
        [IO.File]::AppendAllText((Join-Path $src $name),"`r`n")
    }
    New-GamePackage $src '2.4.10' $rsa $new
    $latest = Read-LocalPackage $new
    Assert-That ((Current-Version) -eq '2.4.9') 'initial verified set'
    Must-Fail { Read-LocalPackage (Edit-Zip $new 'release.sig') } '签名不匹配'
    Must-Fail { Read-LocalPackage (Edit-Zip $new 'update.ps1') } '被修改'
    Must-Fail { Read-LocalPackage (Edit-Zip $new '经典单人.html' '兔兔对战/未知文件') } '路径或文件名'
    Must-Fail { Read-LocalPackage (Edit-Zip $new '经典单人.html' '兔兔对战/room.cs') } '路径或文件名'
    Must-Fail { Convert-GameVersion '2.5.0-rc1' } '版本号'
    $launch = Join-Path $game 'update.ps1'
    & powershell.exe -NoProfile -File $launch -CheckOnly -Package $new
    Assert-That ($LASTEXITCODE -eq 0 -and (Current-Version) -eq '2.4.9') 'check-only does not write'
    $lease = [IO.File]::Open((Join-Path $game '.starbunny-lock'),'OpenOrCreate','Read','Read')
    try { Must-Fail { Update-Game $game -Package $new -Yes } '请关闭开房' } finally { $lease.Dispose() }
    $page = Join-Path $game '经典单人.html'
    [IO.File]::AppendAllText($page,'edited')
    Must-Fail { Update-Game $game -Package $new -Yes } '被修改'
    [IO.File]::WriteAllBytes($page,$first.Files['经典单人.html'])
    # Lock a late file, forcing rollback after room.cs has already been replaced.
    $held = [IO.File]::Open($page,'Open','Read','Read')
    try { Must-Fail { Update-Game $game -Package $new -Yes } '已回退' } finally { $held.Dispose() }
    Assert-That ((Current-Version) -eq '2.4.9') 'rollback after partial write'
    $prior = Get-ChildItem -LiteralPath $game -Directory -Filter '备份-v*' | Select-Object -First 1
    [IO.File]::WriteAllText((Join-Path $game '.starbunny-pending'),$prior.Name)
    [IO.File]::WriteAllBytes((Join-Path $game 'room.cs'),$latest.Files['room.cs'])
    Must-Fail { Update-Game $game -CheckOnly } '未完成的事务'
    Update-Game $game -Offline -Yes
    Assert-That ((Current-Version) -eq '2.4.9') 'interrupted transaction repaired on restart'
    # Exercise the actual CMD -> Windows PowerShell entry with a local signed update.
    $isolated = Join-Path $area '启动器'
    [void][IO.Directory]::CreateDirectory($isolated)
    Write-FileSet $isolated $first
    [IO.File]::Copy($new,(Join-Path $isolated 'StarBunny-Windows.zip'))
    "2`r`nY`r`n " | & (Join-Path $isolated '一键更新.cmd')
    Assert-That ((Read-Installation $isolated).Version -eq [version]'2.4.10') 'CMD updates itself and revalidates installed files'
    $script:requests=0; $script:mock='ok'
    function Get-ReleaseBytes([string]$Url,[int]$Limit,[string]$Accept='application/vnd.github+json') {
        $script:requests++
        if ($script:mock -eq 'offline') { throw 'network unavailable' }
        if ($Url -eq 'https://api.github.com/repos/dashu-code/star-bunny/releases/latest') {
            $tag = if ($script:mock -eq 'mismatch') { 'v2.4.11' } else { 'v2.4.10' }
            $json = @{draft=$false;prerelease=$false;tag_name=$tag;assets=@(@{id=12345;name='StarBunny-Windows.zip';size=(Get-Item -LiteralPath $new).Length;state='uploaded'})} | ConvertTo-Json -Depth 4
            return , [Text.Encoding]::UTF8.GetBytes($json)
        }
        if ($Accept -ne 'application/octet-stream') { throw 'unexpected media type' }
        if ($Url -eq 'https://api.github.com/repos/dashu-code/star-bunny/releases/assets/12345') {
            if ($script:mock -eq 'short') { return , [byte[]]@(1,2,3) }
            return , [IO.File]::ReadAllBytes($new)
        }
        if ($script:mock -ne 'short') { throw 'unexpected fallback' }
        if ($Url -notmatch '^https://github.com/dashu-code/star-bunny/releases/download/v2\.4\.1[01]/StarBunny-Windows.zip$') { throw 'unexpected URL' }
        return , [IO.File]::ReadAllBytes($new)
    }
    Update-Game $game -Places @($packages) -Offline -Yes
    Assert-That ($script:requests -eq 0 -and (Current-Version) -eq '2.4.10') 'offline highest version (10 > 9), including updater'
    Update-Game $game -Yes -Package $old
    Assert-That ((Current-Version) -eq '2.4.10') 'no automatic downgrade'
    Update-Game $game -Restore -Yes
    Assert-That ((Current-Version) -eq '2.4.9') 'manual restore of signed backup'
    $script:mock='short'; $script:requests=0
    $retried = Get-GitHubPackage ([version]'2.4.9')
    Assert-That ($script:requests -eq 3 -and $retried.Version -eq [version]'2.4.10') 'incomplete asset download retries the official browser link'
    $script:mock='mismatch'; $script:requests=0
    Must-Fail { Get-GitHubPackage ([version]'2.4.9') } '版本号与签名不符'
    Assert-That ($script:requests -eq 2) 'no fallback after verification failure'
    $script:mock='offline'
    Must-Fail { Update-Game $game -Places @() -Yes } '无法确认最新版本'
    Update-Game $game -Places @($packages) -Yes
    Assert-That ((Current-Version) -eq '2.4.10') 'network failure falls back to local package'
    Update-Game $game -Restore -Yes
    $script:mock='ok'
    Update-Game $game -Places @() -Yes
    Assert-That ((Current-Version) -eq '2.4.10') 'online fixture: API + ZIP + verified install'
    Assert-That (([IO.File]::ReadAllText($sentinel)) -eq 'save') 'unmanaged file preserved'
    Write-Host "Passed $assertions update assertions."
} finally {
    $rsa.Dispose()
    $absolute = [IO.Path]::GetFullPath($area)
    if ((Split-Path -Parent $absolute) -eq ([IO.Path]::GetTempPath().TrimEnd('\')) -and (Split-Path -Leaf $absolute) -match '^StarBunny-[a-f0-9]{32}$') {
        Remove-Item -LiteralPath $absolute -Force -Recurse
    }
}
