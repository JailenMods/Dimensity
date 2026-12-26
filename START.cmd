@echo off
title Dimensity
setlocal
for /f "delims==" %%v in ('set LARP_ 2^>nul') do set "%%v="
set "HERE=%~dp0"
if not exist "%HERE%game-dir.txt" (
  echo Ejecuta Dimensity.cmd primero.
  pause
  exit /b 1
)
if not exist "%HERE%bin\render.pack" (
  echo Falta bin\render.pack. Revisa README.md.
  pause
  exit /b 1
)
set /p LARP_GAME_DIR=<"%HERE%game-dir.txt"
set "LARP_DATA_DIR=%LOCALAPPDATA%\Hustler\data"
set "LARP_CACHE_DIR=%LOCALAPPDATA%\Hustler\cache"
set "LARP_NO_MODS=0"
set "LARP_DISPLAY_MODE=borderless"
set "LARP_FRAME_RATE=120"
set "LARP_DSTORAGE_CACHE_GB=15"
set "LARP_CONSOLE=series-s"
rem DLSS, HDR, Reflex and frame generation are set in F10 / settings.ini
rem game-derived data must stay outside the source tree (.larp-root)
if not exist "%LARP_DATA_DIR%" mkdir "%LARP_DATA_DIR%"
if not exist "%LARP_CACHE_DIR%" mkdir "%LARP_CACHE_DIR%"
if not exist "%HERE%logs" mkdir "%HERE%logs"
echo El primer inicio prepara unos 100,000 shaders. Puede tardar unos minutos.
cd /d "%HERE%"
"%HERE%bin\hustler.exe" -skipToIIS > "%HERE%logs\play.log" 2>&1
echo El juego termino con codigo %errorlevel%
pause
