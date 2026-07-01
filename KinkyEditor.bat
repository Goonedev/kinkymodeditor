@echo off
title KinkyEditor
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js not found. Download from: https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo Starting KinkyEditor...
echo.
npm run start:prod
