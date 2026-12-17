@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul || (
  echo Node.js 24+ is required. Install Node.js, then reopen this file.
  popd
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -File ".\tools\Preview.ps1"
if errorlevel 1 (
  popd
  pause
  exit /b 1
)
start "" ".\dist\play"
popd
