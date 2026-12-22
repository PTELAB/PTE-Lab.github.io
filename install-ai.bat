@echo off
title PTE LAB - Optional Free AI Setup (Ollama + Whisper + Piper)
cd /d "%~dp0"
color 0E
echo.
echo  ================================================================
echo   OPTIONAL FREE AI SETUP - 100%% local, no subscriptions
echo  ================================================================
echo.
echo   PTE LAB already works fully without any of this:
echo     - Questions: built-in offline generator
echo     - Scoring: deterministic rubric engine
echo     - Speech: browser speech recognition + browser voices
echo.
echo   These upgrades make it richer (all free, all on your PC):
echo     1) Ollama        - AI question generation + AI tutor chat
echo     2) whisper.cpp   - better speech-to-text for speaking answers
echo     3) Piper         - natural offline voices for listening
echo.
echo  ================================================================
echo.
choice /c 1234 /m "Install which? 1=Ollama 2=Whisper 3=Piper 4=All / skip to just read instructions"
if errorlevel 4 goto :end
if errorlevel 3 goto :piper
if errorlevel 2 goto :whisper
if errorlevel 1 goto :ollama

:ollama
echo.
echo --- Installing Ollama (free, ~1 GB with a small model) ---
echo.
where winget >nul 2>nul
if errorlevel 1 (
  echo   [i] winget not found. Download from https://ollama.com/download/windows
  echo       After installing, run:  ollama pull llama3.2
) else (
  echo   Running: winget install Ollama.Ollama
  winget install --id Ollama.Ollama --accept-source-agreements --accept-package-agreements
  echo.
  echo   Pulling the recommended model for 8 GB RAM (llama3.2, 2 GB):
  echo   (this downloads in a terminal window; you can also run it later)
  start "" cmd /c "ollama pull llama3.2 & pause"
)
echo.
echo   Then open PTE LAB - Settings - AI Models - Test connection.
echo.
goto :end

:whisper
echo.
echo --- whisper.cpp setup (speech-to-text, ~200 MB) ---
echo.
if not exist "tools\whisper" mkdir "tools\whisper"
echo   Step 1: download the Windows binaries zip from the official releases:
echo     https://github.com/ggml-org/whisper.cpp/releases
echo   Look for the asset named like  whisper-bin-x64.zip
echo   Extract whisper-cli.exe (and its .dll files) into:
echo     %cd%\tools\whisper\
echo.
echo   Step 2: downloading the recommended model (ggml-base.en, 142 MB)...
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin' -OutFile 'tools\whisper\ggml-base.en.bin' -UseBasicParsing; Write-Host '   [OK] model downloaded' } catch { Write-Host '   [X] download failed - get it from https://huggingface.co/ggerganov/whisper.cpp' }"
echo.
echo   Step 3: in PTE LAB open Settings - Audio and set:
echo     whisper-cli path: %cd%\tools\whisper\whisper-cli.exe
echo     model file:       %cd%\tools\whisper\ggml-base.en.bin
echo.
echo   Tip: whisper also needs ffmpeg for browser audio - install with:
echo     winget install Gyan.FFmpeg
echo.
goto :end

:piper
echo.
echo --- Piper setup (natural offline voices, ~60 MB per voice) ---
echo.
where python >nul 2>nul
if errorlevel 1 (
  echo   [X] Python not found. Install Python 3.10+ from https://python.org
  echo       (check "Add python.exe to PATH" during install), then re-run.
  goto :end
)
echo   Installing the piper-tts package (official, free)...
python -m pip install --upgrade piper-tts
if not exist "tools\piper" mkdir "tools\piper"
echo.
echo   Downloading a natural English voice (en_US-amy-medium, ~60 MB)...
powershell -NoProfile -Command "try { Invoke-WebRequest -Uri 'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/amy/medium/en_US-amy-medium.onnx' -OutFile 'tools\piper\en_US-amy-medium.onnx' -UseBasicParsing; Invoke-WebRequest -Uri 'https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/amy/medium/en_US-amy-medium.onnx.json' -OutFile 'tools\piper\en_US-amy-medium.onnx.json' -UseBasicParsing; Write-Host '   [OK] voice downloaded' } catch { Write-Host '   [X] download failed - browse https://huggingface.co/rhasspy/piper-voices' }"
echo.
echo   Finding the piper executable path...
for /f "delims=" %%p in ('where piper 2^>nul') do echo   piper is at: %%p
echo.
echo   In PTE LAB open Settings - Audio and set:
echo     piper path:  (the path printed above)
echo     voice file:  %cd%\tools\piper\en_US-amy-medium.onnx
echo.
goto :end

:end
color 0B
echo.
echo  ================================================================
echo   Done. Everything here is optional - the core app is always free
echo   and works offline. Start PTE LAB with start.bat
echo  ================================================================
echo.
pause
