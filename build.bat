@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  npm install
  if errorlevel 1 pause & exit /b 1
)
npm run build
if errorlevel 1 pause & exit /b 1
echo Build complete. Output folder: dist
pause
