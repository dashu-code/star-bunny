@echo off
setlocal
pushd "%~dp0" || exit /b 1
node -e "if (!process.getBuiltinModule?.('node:sqlite')) process.exit(1)" >nul 2>nul || (
  echo Please install Node.js 22.13 or newer with npm, then reopen this file.
  goto fail
)
if exist "tools\build.mjs" (
  node tools\build.mjs
  if errorlevel 1 goto fail
)
if not exist "relay\node_modules\ws\index.js" (
  echo First launch: installing the locked WebSocket dependency via npm...
  call npm --prefix relay ci --ignore-scripts --no-audit --no-fund
  if errorlevel 1 goto fail
)
set "BUNNY_PORT=18733"
set "PUBLIC_ORIGIN="
echo Friends preview - local only. Keep this window open while playing.
node relay\server.mjs --open
if errorlevel 1 goto fail
popd
exit /b 0
:fail
popd
pause
exit /b 1
