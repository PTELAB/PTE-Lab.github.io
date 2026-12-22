@echo off
setlocal enabledelayedexpansion
title PTE LAB - One-Click Setup
color 0B

echo.
echo  ============================================================
echo    PTE LAB - Practice Smarter. Score Higher.
echo    Free - Local - No subscription - No card - No cloud
echo  ============================================================
echo.

cd /d "%~dp0"

REM ---------------------------------------------------------- Node check
echo [1/4] Checking Node.js...
where node >nul 2>nul
if errorlevel 1 (
  color 0C
  echo.
  echo   [X] Node.js was not found.
  echo.
  echo   Install Node.js LTS (version 20 or newer) from:
  echo     https://nodejs.org
  echo   Then run setup again.
  echo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node --version') do set NODEV=%%v
echo   Node.js %NODEV% found - OK
echo.

REM ---------------------------------------------------------- hardware
echo [2/4] Checking hardware compatibility...
powershell -NoProfile -Command "$os = Get-CimInstance Win32_OperatingSystem; $gb=[math]::Round($os.TotalVisibleMemorySize/1MB,1); Write-Host ('   RAM: ' + $gb + ' GB'); if ($gb -lt 4) { exit 1 } else { exit 0 }" >nul 2>nul
if errorlevel 1 (
  color 0E
  echo   [!] Less than 4 GB of RAM detected. The app will run, but close other programs.
) else (
  echo   RAM and disk check - OK
)

powershell -NoProfile -Command "$d=Get-PSDrive C; $free=[math]::Round($d.Free/1GB,1); Write-Host ('   Free disk: ' + $free + ' GB'); exit ($free -lt 2) ? 1 : 0" >nul 2>nul
if errorlevel 1 (
  color 0C
  echo   [X] Less than 2 GB free disk. Free some space and retry.
  pause
  exit /b 1
)
echo.

REM ---------------------------------------------------------- install
echo [3/4] Installing dependencies (this can take a few minutes)...
if not exist "package.json" (
  color 0C
  echo   [X] package.json not found - run this file from the PTE LAB folder.
  pause
  exit /b 1
)
call npm install --no-audit --no-fund
if errorlevel 1 (
  color 0C
  echo   [X] npm install failed. Check your internet connection and retry.
  pause
  exit /b 1
)
echo   Dependencies installed - OK
echo.

REM ---------------------------------------------------------- database
echo [4/4] Preparing local database...
if not exist "data" mkdir data
node -e "try{const D=require('better-sqlite3');const d=new D('data/ptelab.db');d.exec('SELECT 1');console.log('   SQLite OK - your data will live in data\\ptelab.db')}catch(e){console.log('   [X] better-sqlite3 failed: '+e.message);process.exit(1)}"
if errorlevel 1 (
  color 0C
  echo   [X] SQLite check failed. Try: npm rebuild better-sqlite3
  pause
  exit /b 1
)
echo.

color 0A
echo  ============================================================
echo   SETUP COMPLETE
echo  ============================================================
echo.
echo   Start the app any time by double-clicking:  start.bat
echo.
echo   Optional free upgrades (all local, all free):
echo     install-ai.bat   - Ollama + Whisper + Piper setup guide
echo     doctor.bat       - full system check
echo.
echo   Recommended browser: Chrome or Edge (best speech support).
echo.
pause
