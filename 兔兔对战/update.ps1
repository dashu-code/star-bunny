# Windows PowerShell 5.1. Self-contained: no external modules, no downloaded scripts.
[CmdletBinding()]
param([switch]$Menu, [switch]$Offline, [switch]$CheckOnly, [switch]$Yes,
      [switch]$Restore, [string]$Package)

$ErrorActionPreference = 'Stop'
function Get-ReleaseKey { return '<RSAKeyValue><Modulus>yKY2Ndx0knzZBh9mUYqVvI3zFyV3zrIopgmwQLWCpEHq6VWJdbygPA/pZmUBLrr3HzCMbpRQ/dEe8cykSS2xeuoXcrkSZuVQ3Kl6Bwe2mIHqOfLaSI9IknWxZWgeenv3n5jeSq9Do/RDPaCJYHwR0Rf10RL0s2iscbMSJ0trSsJxy0+LmDz1Qht9+Kjgx8xyux9zJs2vNTLIm8l/b935lzgOnKQ+RwhOezskBpyD15fFck4aM1EmygZAMYvYR9X8wBW4DMf2BJTQf4P53sItHBD/sBdS0bobkPuvPYy0pMTc5RjG1sXXvWhdQsT1Bu56ymOZeJij/oZBMPVeLYmpg53hheC2uF/4uNse7fCVggttiaX4XHXuA4T+nOcs1UMu/Dytho7ITZK37irbnZM9pUHCrMx9DjU4pNvuGQPPM9CU4wIPz4HAjTi8oSQj9zCnRvtAcku2DHw4IE2JljqjZGAMBvCAvad9sKfFqQy5ZWpWszdL61uZRLFbb3QiN6wt</Modulus><Exponent>AQAB</Exponent></RSAKeyValue>' }
function Get-GameFiles {
    'room.cs','双击开房.cmd','双击AI对战-自动存档.cmd','双击陪练-自动存档.cmd',
    '星际兔兔快递.html','极夜疾驰-AI对战.html','玩法与联机说明.txt','经典单人.html',
    '一键更新.cmd','update.ps1'
}
function Get-ManagedFiles { @(Get-GameFiles) + @('release.sig','release.json') }
function Get-ContentHash([byte[]]$Bytes) {
    $sha = [Security.Cryptography.SHA256]::Create()
    try { [BitConverter]::ToString($sha.ComputeHash($Bytes)).Replace('-','') } finally { $sha.Dispose() }
}
function Convert-GameVersion([string]$Text) {
    if ($Text -cnotmatch '\A(?:0|[1-9][0-9]{0,5})(?:\.(?:0|[1-9][0-9]{0,5})){2}\z') { throw '版本号必须是 X.Y.Z。' }
    [version]$Text
}
function Test-SignedFiles($Data) {
    $rsa = New-Object Security.Cryptography.RSACryptoServiceProvider
    $rsa.PersistKeyInCsp = $false
    try {
        $rsa.FromXmlString((Get-ReleaseKey))
        if (!$rsa.VerifyData($Data['release.json'],'SHA256',$Data['release.sig'])) { throw '签名不匹配。请从官方 Release 下载。' }
    } finally { $rsa.Dispose() }
    $manifest = [Text.Encoding]::UTF8.GetString($Data['release.json']) | ConvertFrom-Json
    $names = @(Get-GameFiles)
    if ($manifest.app -cne 'StarBunny' -or $manifest.format -ne 2 -or $manifest.files.Count -ne $names.Count) { throw '不兼容的版本清单。' }
    foreach ($name in $names) {
        $items = @($manifest.files | Where-Object { $_.name -ceq $name })
        if ($items.Count -ne 1 -or $items[0].hash -cne (Get-ContentHash $Data[$name])) { throw "文件缺失或被修改：$name" }
    }
    @{ Version = Convert-GameVersion $manifest.version; Files = $Data }
}
function Assert-RegularPath([string]$Path) {
    if ([IO.File]::GetAttributes($Path) -band [IO.FileAttributes]::ReparsePoint) { throw "不更新链接文件或目录：$Path" }
}
function Read-Installation([string]$Dir) {
    Assert-RegularPath $Dir
    $data = @{}
    foreach ($name in Get-ManagedFiles) {
        $path = Join-Path $Dir $name
        if (![IO.File]::Exists($path)) { throw "缺少 $name，请完整解压官方 StarBunny-Windows.zip（不是 Source code）。" }
        Assert-RegularPath $path
        if ((Get-Item -LiteralPath $path -Force).Length -gt 8MB) { throw "文件过大：$name" }
        $data[$name] = [IO.File]::ReadAllBytes($path)
    }
    Test-SignedFiles $data
}
function Read-LimitedBytes($Stream, [int]$Limit) {
    $mem = [IO.MemoryStream]::new()
    try {
        $buf = New-Object byte[] 32768
        while (($count = $Stream.Read($buf,0,$buf.Length)) -gt 0) {
            if ($mem.Length + $count -gt $Limit) { throw '数据超出大小限制。' }
            $mem.Write($buf,0,$count)
        }
        return ,$mem.ToArray()
    } finally { $mem.Dispose() }
}
function Read-GameZip($Stream) {
    Add-Type -AssemblyName System.IO.Compression
    if ($Stream.Length -gt 32MB) { throw '安装包超过 32 MB。' }
    $zip = [IO.Compression.ZipArchive]::new($Stream,'Read',$true,[Text.Encoding]::UTF8)
    try {
        $data = @{}; $total = 0; $names = @(Get-ManagedFiles)
        if ($zip.Entries.Count -ne $names.Count) { throw '安装包文件数量不正确。' }
        foreach ($entry in $zip.Entries) {
            $name = $entry.Name
            $total += $entry.Length
            if ($entry.FullName -cne ('兔兔对战/'+$name) -or $names -cnotcontains $name -or $data.ContainsKey($name)) { throw '安装包路径或文件名不正确。' }
            if ($entry.Length -lt 1 -or $entry.Length -gt 8MB -or $total -gt 32MB) { throw '解压大小不符合限制。' }
            $reader = $entry.Open()
            try { $data[$name] = Read-LimitedBytes $reader $entry.Length } finally { $reader.Dispose() }
            if ($data[$name].Length -ne $entry.Length) { throw "文件不完整：$name" }
        }
        Test-SignedFiles $data
    } finally { $zip.Dispose() }
}
function Read-LocalPackage([string]$Path) {
    $stream = [IO.File]::OpenRead($Path)
    try { Read-GameZip $stream } finally { $stream.Dispose() }
}
function Get-ReleaseBytes([string]$Url,[int]$Limit,[string]$Accept='application/vnd.github+json') {
    Add-Type -AssemblyName System.Net.Http
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    $client = [Net.Http.HttpClient]::new()
    try {
        $seconds = if ($Accept -eq 'application/octet-stream') { 120 } else { 25 }
        $client.Timeout = [TimeSpan]::FromSeconds($seconds)
        $client.DefaultRequestHeaders.Accept.ParseAdd($Accept)
        $client.MaxResponseContentBufferSize = $Limit
        $client.DefaultRequestHeaders.UserAgent.ParseAdd('StarBunny-Updater/2')
        return ,$client.GetByteArrayAsync($Url).GetAwaiter().GetResult()
    } finally { $client.Dispose() }
}
function Get-GitHubPackage([version]$After) {
    $repo = 'dashu-code/star-bunny'
    $raw = Get-ReleaseBytes "https://api.github.com/repos/$repo/releases/latest" 1MB
    $release = [Text.Encoding]::UTF8.GetString($raw) | ConvertFrom-Json
    if ($release.draft -ne $false -or $release.prerelease -ne $false -or $release.tag_name -cnotmatch '\Av(.+)\z') { throw '不是正式发布版本。' }
    $ver = Convert-GameVersion $Matches[1]
    Write-Host "GitHub 最新正式版：v$ver"
    if ($ver -le $After) { return }
    $assets = @($release.assets | Where-Object { $_.name -ceq 'StarBunny-Windows.zip' -and $_.state -ceq 'uploaded' })
    if ($assets.Count -ne 1 -or $assets[0].size -gt 32MB -or $assets[0].size -le 0) { throw '没有符合要求的 Windows 发布包。' }
    Write-Host '正在下载并校验签名…'
    $id = [string]$assets[0].id
    if ($id -cnotmatch '\A[1-9][0-9]{0,18}\z') { throw 'GitHub 附件编号无效。' }
    try {
        $bytes = Get-ReleaseBytes "https://api.github.com/repos/$repo/releases/assets/$id" 32MB 'application/octet-stream'
        if ($bytes.Length -ne $assets[0].size) { throw '附件下载不完整。' }
    } catch {
        Write-Warning 'GitHub 附件接口未能完整下载，正在改用发布页下载地址…'
        $bytes = Get-ReleaseBytes "https://github.com/$repo/releases/download/v$ver/StarBunny-Windows.zip" 32MB 'application/octet-stream'
        if ($bytes.Length -ne $assets[0].size) { throw '下载不完整。' }
    }
    # A signature or version failure is final. Only transport failures try the other endpoint.
    $stream = [IO.MemoryStream]::new($bytes,$false)
    try { $pkg = Read-GameZip $stream } finally { $stream.Dispose() }
    if ($pkg.Version -ne $ver) { throw 'GitHub 版本号与签名不符。' }
    $pkg
}

# Stage on the destination volume. The old signed set is never overwritten.
function Write-FileSet([string]$Dir,$Bundle) {
    foreach ($name in Get-ManagedFiles) {
        $path = Join-Path $Dir $name
        if ([IO.File]::Exists($path)) {
            Assert-RegularPath $path
            if ((Get-ContentHash ([IO.File]::ReadAllBytes($path))) -ceq (Get-ContentHash $Bundle.Files[$name])) { continue }
        }
        $tmp = Join-Path $Dir ('.starbunny-'+[guid]::NewGuid().ToString('N'))
        $old = $tmp+'.old'
        try {
            [IO.File]::WriteAllBytes($tmp,$Bundle.Files[$name])
            if ([IO.File]::Exists($path)) { [IO.File]::Replace($tmp,$path,$old) }
            else { [IO.File]::Move($tmp,$path) }
        } finally { [IO.File]::Delete($tmp); [IO.File]::Delete($old) }
    }
    $written = Read-Installation $Dir
    if ($written.Version -ne $Bundle.Version) { throw '写入后的版本校验失败。' }
}
function Repair-Transaction([string]$Dir) {
    $marker = Join-Path $Dir '.starbunny-pending'
    Assert-RegularPath $marker
    $leaf = [IO.File]::ReadAllText($marker)
    if ($leaf -cnotmatch '\A备份-v[0-9.]+-[0-9]{17}-[a-f0-9]{8}\z') { throw '恢复标记有误，请重新解压完整发布包。' }
    $backup = Read-Installation (Join-Path $Dir $leaf)
    Write-FileSet $Dir $backup
    [IO.File]::Delete($marker)
    Write-Host "已恢复到 v$($backup.Version)。备份：$leaf"
}
function Install-Bundle([string]$Dir,$Current,$Next) {
    $leaf = '备份-v'+$Current.Version+'-'+(Get-Date -Format 'yyyyMMddHHmmssfff')+'-'+[guid]::NewGuid().ToString('N').Substring(0,8)
    $backup = Join-Path $Dir $leaf
    $marker = Join-Path $Dir '.starbunny-pending'
    if (Test-Path -LiteralPath $marker) { throw '请先恢复未完成的更新。' }
    [void](New-Item -ItemType Directory -Path $backup -ErrorAction Stop)
    Write-FileSet $backup $Current
    $tmp = Join-Path $backup '.starbunny-transaction'
    [IO.File]::WriteAllText($tmp,$leaf)
    [IO.File]::Move($tmp,$marker)
    try {
        Write-FileSet $Dir $Next
        [IO.File]::Delete($marker)
    } catch {
        $message = $_.Exception.Message
        try { Repair-Transaction $Dir } catch { throw "恢复尚未完成，请关闭占用文件的程序后再次运行更新。备份：$backup。$($_.Exception.Message)" }
        throw "未能完成安装，已回退。$message"
    }
    Write-Host "已安装 v$($Next.Version)。旧版已备份：$backup" -ForegroundColor Green
    Write-Host '战绩和远征进度不受影响。请重新打开游戏。'
}
function Enter-UpdateLock([string]$Dir) {
    $path = Join-Path $Dir '.starbunny-lock'
    if (Test-Path -LiteralPath $path) { Assert-RegularPath $path }
    try { [IO.File]::Open($path,'OpenOrCreate','ReadWrite','None') }
    catch { throw '请关闭开房、自动存档和其他更新窗口，并检查文件夹是否可写。' }
}
function Find-Update([version]$Current,[string[]]$Places,[switch]$Offline) {
    $best = $null; $highest = $Current; $failed = $false
    foreach ($folder in ($Places | Where-Object { $_ } | Select-Object -Unique)) {
        if (!(Test-Path -LiteralPath $folder -PathType Container)) { continue }
        foreach ($file in Get-ChildItem -LiteralPath $folder -File -Filter '*.zip' -ErrorAction SilentlyContinue) {
            if ($file.Name -notmatch '^StarBunny-Windows(?:[-. (].*)?\.zip$') { continue }
            try { $item = Read-LocalPackage $file.FullName }
            catch { Write-Warning "跳过 $($file.Name)：$($_.Exception.Message)"; continue }
            if ($item.Version -gt $highest) {
                $best = $item; $highest = $item.Version
                Write-Host "本地已验证：v$highest · $($file.FullName)"
            }
        }
    }
    if (!$Offline) {
        Write-Host '正在检查 GitHub 正式发布版…'
        try { $remote = Get-GitHubPackage $highest; if ($remote) { $best = $remote } }
        catch {
            $failed = $true
            Write-Warning "在线检查未完成：$($_.Exception.Message)"
            Write-Host '可手动下载 StarBunny-Windows.zip，放在游戏目录再选择离线更新。'
            Write-Host 'https://github.com/dashu-code/star-bunny/releases/latest'
        }
    }
    if (!$best -and $failed) { throw '无法确认最新版本，本地未找到可用的新包。没有修改游戏。' }
    $best
}
function Update-Game {
    param([string]$Dir,[switch]$Offline,[switch]$CheckOnly,[switch]$Yes,[switch]$Restore,[string]$Package,
          [string[]]$Places = @($Dir,(Split-Path -Parent $Dir),[Environment]::GetFolderPath('DesktopDirectory'),(Join-Path $env:USERPROFILE 'Downloads')))
    $Dir = (Resolve-Path -LiteralPath $Dir).ProviderPath
    Assert-RegularPath $Dir
    if (Test-Path -LiteralPath (Join-Path $Dir '.starbunny-pending')) {
        if ($CheckOnly) { throw '发现未完成的事务，请运行一键更新以恢复旧版。' }
        $lock = Enter-UpdateLock $Dir
        try { Repair-Transaction $Dir } finally { $lock.Dispose() }
        Write-Host '上次更新已中断。恢复完毕，若要升级请再次运行。'
        return
    }
    $local = Read-Installation $Dir
    Write-Host "已验证本机版本 v$($local.Version)"
    if ($Restore) {
        $backup = Get-ChildItem -LiteralPath $Dir -Directory -Filter '备份-v*' |
            Where-Object { $_.Name -cmatch '\A备份-v[0-9.]+-[0-9]{17}-[a-f0-9]{8}\z' } |
            Sort-Object LastWriteTimeUtc -Descending | Select-Object -First 1
        if (!$backup) { throw '没有可恢复的备份。' }
        $next = Read-Installation $backup.FullName
        Write-Host "准备恢复：$($backup.Name)"
    } elseif ($Package) {
        $next = Read-LocalPackage (Resolve-Path -LiteralPath $Package).ProviderPath
    } else {
        $next = Find-Update $local.Version $Places -Offline:$Offline
    }
    if (!$next -or (!$Restore -and $next.Version -le $local.Version)) {
        Write-Host '未发现可安装的更高版本。' -ForegroundColor Green
        return
    }
    Write-Host "签名和文件校验通过：v$($local.Version) → v$($next.Version)"
    if ($CheckOnly) { return }
    if (!$Yes -and (Read-Host '请先退出游戏并关闭启动窗口。备份并安装？[Y/N]') -notin @('y','yes')) {
        Write-Host '已取消。'; return
    }
    $lock = Enter-UpdateLock $Dir
    try {
        $again = Read-Installation $Dir
        if ((Get-ContentHash $again.Files['release.json']) -cne (Get-ContentHash $local.Files['release.json'])) { throw '本地版本已改变，请重新检查。' }
        Install-Bundle $Dir $again $next
    } finally { $lock.Dispose() }
}
if ($MyInvocation.InvocationName -ne '.') {
    try {
        if ($Menu) {
            Write-Host "`n 星际兔兔快递 · 更新与恢复`n" -ForegroundColor Cyan
            Write-Host ' [1] 检查 GitHub 和本地安装包（默认）'
            Write-Host ' [2] 仅离线更新     [3] 恢复最近备份     [4] 仅检查     [0] 退出'
            switch (Read-Host '请选择') {
                '0' { exit 0 }
                '2' { $Offline = $true }
                '3' { $Restore = $true }
                '4' { $CheckOnly = $true }
                '1' { }
                ''  { }
                default { throw '无效选项。' }
            }
        }
        Update-Game -Dir $PSScriptRoot -Offline:$Offline -CheckOnly:$CheckOnly -Restore:$Restore -Package $Package -Yes:$Yes
    } catch { Write-Host $_.Exception.Message -ForegroundColor Red; exit 1 }
}
