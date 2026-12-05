@echo off
REM Exchange Worlds: one-click launcher for Windows (D-091).
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install Node 22.18 or newer from https://nodejs.org and run this again.
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split(\".\").map(Number);process.exit(a>22||(a===22&&b>=18)?0:1)"
if errorlevel 1 (
  echo Your Node is too old. Install Node 22.18 or newer from https://nodejs.org.
  pause
  exit /b 1
)
if not exist node_modules (
  call npm install
  if errorlevel 1 ( echo npm install failed. & pause & exit /b 1 )
)
echo Starting Exchange Worlds. Close this window to stop it.
call npm run play
pause
