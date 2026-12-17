# Windows only. Run explicitly ONCE for a new publisher. Never replace an existing identity.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$folder = Join-Path $env:LOCALAPPDATA 'StarBunny\publisher'
[void][IO.Directory]::CreateDirectory($folder)
$path = Join-Path $folder 'release-key.dpapi'
if (Test-Path -LiteralPath $path) { throw '已有签名密钥，不能覆盖。' }
$rsa = New-Object Security.Cryptography.RSACryptoServiceProvider 3072
$rsa.PersistKeyInCsp = $false
try {
    $secret = $rsa.ExportCspBlob($true)
    try {
        $encrypted = [Security.Cryptography.ProtectedData]::Protect($secret,$null,'CurrentUser')
    } finally { [Array]::Clear($secret,0,$secret.Length) }
    $file = [IO.File]::Open($path,'CreateNew','Write','None')
    try { $file.Write($encrypted,0,$encrypted.Length); $file.Flush($true) } finally { $file.Dispose() }
    # Only the public key goes into Get-ReleaseKey in update.ps1.
    $rsa.ToXmlString($false)
} finally { $rsa.Dispose() }
