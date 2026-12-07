@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  npm install
  if errorlevel 1 pause & exit /b 1
)
echo Starting Kiro Life Mini App...
npm run dev
pause
