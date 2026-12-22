@echo off
title PTE LAB - System Doctor
cd /d "%~dp0"
color 0B
echo.
echo  ============ PTE LAB System Doctor ============
echo.
set ISSUES=0

echo [Node.js]
where node >nul 2>nul
if errorlevel 1 (echo    [X] Node.js NOT FOUND - install from https://nodejs.org & set /a ISSUES+=1) else (for /f "delims=" %%v in ('node --version') do echo    [OK] %%v)

echo [Dependencies]
if exist "node_modules\next" (echo    [OK] installed) else (echo    [X] missing - run setup.bat & set /a ISSUES+=1)

echo [SQLite database]
if exist "data\ptelab.db" (echo    [OK] data\ptelab.db present) else (echo    [i] will be created on first start)

echo [RAM]
powershell -NoProfile -Command "$os=Get-CimInstance Win32_OperatingSystem; [math]::Round($os.TotalVisibleMemorySize/1MB,1)" > %temp%\ptelab_ram.txt
set /p RAMGB=<%temp%\ptelab_ram.txt
echo    Total RAM: %RAMGB% GB
powershell -NoProfile -Command "exit ((%RAMGB% -ge 7) ? 0 : 1)" >nul 2>nul
if errorlevel 1 (echo    [i] 8 GB is comfortable; with less, close other apps during mock exams) else (echo    [OK] enough for full app + small AI models)

echo [Ollama - optional local AI]
where ollama >nul 2>nul
if errorlevel 1 (echo    [i] not installed - the offline engine covers everything) else (
  echo    [OK] Ollama installed
  ollama list 2>nul | findstr /r /c:"." >nul && (echo    [OK] models present) || (echo    [i] no models yet - try: ollama pull llama3.2)
)

echo [Whisper.cpp - optional speech-to-text]
if exist "tools\whisper\whisper-cli.exe" (echo    [OK] tools\whisper\whisper-cli.exe) else (echo    [i] not installed - browser speech will be used)

echo [Piper - optional text-to-speech]
where piper >nul 2>nul && (echo    [OK] piper on PATH) || (echo    [i] not installed - browser voices will be used)

echo.
if "%ISSUES%"=="0" (color 0A & echo  All critical checks passed. Optional items can be added with install-ai.bat) else (color 0C & echo  %ISSUES% critical issue(s) found.)
echo.
pause
