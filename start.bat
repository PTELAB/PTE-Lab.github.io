@echo off
title PTE LAB
cd /d "%~dp0"

echo.
echo   Starting PTE LAB...
echo   The app will open in your browser in a few seconds.
echo   (Keep this window open while studying. Close it to stop the app.)
echo.

where node >nul 2>nul || (echo [X] Node.js not found - run setup.bat first & pause & exit /b 1)
if not exist "node_modules" (echo [!] Dependencies missing - running setup... & call setup.bat)

REM Open the browser after a short delay, then start the server
start "" cmd /c "timeout /t 6 /nobreak >nul & start http://localhost:3000"

set HOSTNAME_CHECK=1
call npm run dev-windows
pause
