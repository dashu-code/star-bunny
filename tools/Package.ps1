# Shared by the local release build and ephemeral-key integration tests.
function New-GamePackage([string]$Source,[string]$Version,[Security.Cryptography.RSACryptoServiceProvider]$Signer,[string]$Output) {
    Add-Type -AssemblyName System.IO.Compression
    [void](Convert-GameVersion $Version)
    if ($Signer.ToXmlString($false) -cne (Get-ReleaseKey)) { throw '签名密钥和更新器的公钥不配套。' }
    $bytes = @{}
    $records = foreach ($name in Get-GameFiles) {
        $path = Join-Path $Source $name
        Assert-RegularPath $path
        $bytes[$name] = [IO.File]::ReadAllBytes($path)
        [ordered]@{ name = $name; hash = Get-ContentHash $bytes[$name] }
    }
    $manifest = [ordered]@{app='StarBunny'; format=2; version=$Version; files=@($records)} | ConvertTo-Json -Depth 4 -Compress
    $bytes['release.json'] = [Text.Encoding]::UTF8.GetBytes($manifest)
    $bytes['release.sig'] = $Signer.SignData($bytes['release.json'],'SHA256')
    $stream = [IO.MemoryStream]::new()
    try {
        $zip = [IO.Compression.ZipArchive]::new($stream,'Create',$true,[Text.Encoding]::UTF8)
        try {
            foreach ($name in Get-ManagedFiles) {
                $entry = $zip.CreateEntry('兔兔对战/'+$name,'Optimal')
                $entry.LastWriteTime = [DateTimeOffset]::new(2000,1,1,0,0,0,[TimeSpan]::Zero)
                $dest = $entry.Open()
                try { $dest.Write($bytes[$name],0,$bytes[$name].Length) } finally { $dest.Dispose() }
            }
        } finally { $zip.Dispose() }
        $stream.Position = 0
        $verified = Read-GameZip $stream
        if ($verified.Version -ne [version]$Version) { throw '打包后自检失败。' }
        [IO.File]::WriteAllBytes($Output,$stream.ToArray())
    } finally { $stream.Dispose() }
}
