@echo off
setlocal
cd /d "%~dp0"
title Abox Storage - Local Preview
set NEXT_TELEMETRY_DISABLED=1
where.exe node.exe >nul 2>&1
if errorlevel 1 (
  echo Please install Node.js 22 or newer.
  goto failed
)
node -e "require.resolve('next');require.resolve('react');require.resolve('lucide-react')" >nul 2>&1
if errorlevel 1 (
  call npm.cmd ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if not exist "data\catalogue.json" (
  echo The catalogue is missing. Please extract the full Abox Storage project first.
  goto failed
)
if not exist ".next\BUILD_ID" (
  call npm.cmd run build
  if errorlevel 1 goto failed
)
echo Starting Abox Storage. The local address will appear below.
echo Keep this window open while using the preview. Press Ctrl+C to stop.
if /I "%~1"=="--no-open" (
  node scripts\preview.mjs
) else (
  node scripts\preview.mjs --open
)
if not errorlevel 1 exit /b 0
:failed
pause
exit /b 1
