@echo off
title Dimensity - Compilar (AVX2)
setlocal EnableExtensions
set "HERE=%~dp0"
cd /d "%HERE%"

echo ============================================================
echo  Dimensity v0.4 - Compilacion Release (x86-64-v3 / AVX2)
echo ============================================================
echo.
tasklist /FI "IMAGENAME eq hustler.exe" /NH 2>nul | findstr /I /C:"hustler.exe" >nul
if not errorlevel 1 (
  echo ERROR: El juego esta abierto. Cierralo antes de compilar.
  pause
  exit /b 1
)

where cargo >nul 2>&1
if errorlevel 1 (
  echo ERROR: No se encontro 'cargo'. Instala Rust desde https://rustup.rs/
  pause
  exit /b 1
)

echo [1/3] Compilando nucleo (release, Fat LTO, AVX2)...
set "RUSTFLAGS=-C target-cpu=x86-64-v3"
set "HUSTLER_BUILD_ID=dimensity-0.4-d137"
cargo build --release --locked -p hustler-game
if errorlevel 1 (
  echo.
  echo Error de compilacion. Revisa los mensajes de arriba.
  pause
  exit /b 1
)

if not exist "%HERE%bin" mkdir "%HERE%bin"

echo.
echo [2/3] Guardando respaldo de bin\hustler_game.dll...
if exist "%HERE%bin\hustler_game.dll" (
  if not exist "%HERE%bin\hustler_game.dll.bak" (
    copy /Y "%HERE%bin\hustler_game.dll" "%HERE%bin\hustler_game.dll.bak" >nul
  ) else (
    copy /Y "%HERE%bin\hustler_game.dll" "%HERE%bin\hustler_game.dll.prev" >nul
  )
)

echo [3/3] Instalando nueva bin\hustler_game.dll...
copy /Y "%HERE%target\release\hustler_game.dll" "%HERE%bin\hustler_game.dll" >nul
if errorlevel 1 (
  echo ERROR al copiar hustler_game.dll.
  pause
  exit /b 1
)

echo.
echo Listo! bin\hustler_game.dll actualizada sin tocar hustler.exe ni shaders.
echo.
pause
