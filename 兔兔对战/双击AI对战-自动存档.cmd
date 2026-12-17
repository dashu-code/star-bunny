@echo off
setlocal
pushd "%~dp0" || exit /b 1
title Star Bunny - Local Play
powershell.exe -NoLogo -NoProfile -Command "$ErrorActionPreference='Stop'; try { Add-Type -TypeDefinition ([IO.File]::ReadAllText((Join-Path (Get-Location) 'room.cs'))); [BunnyRoom]::RunSolo($false) } catch { Write-Host $_.Exception.Message; exit 1 }"
if errorlevel 1 (
  pause
  popd
  exit /b 1
)
popd
