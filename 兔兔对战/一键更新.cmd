@echo off
setlocal
pushd "%~dp0" || exit /b 1
title Star Bunny - Update
(
  powershell.exe -NoLogo -NoProfile -File ".\update.ps1" -Menu
  if errorlevel 1 (
    popd
    pause
    exit /b 1
  )
  popd
  pause
  exit /b 0
)
