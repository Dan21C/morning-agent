@echo off
setlocal enabledelayedexpansion

set "ROOT=C:\Users\Pipec\source\resumen-matutino"
set "DIARIO=%ROOT%\diario"
set "CODIGO=%ROOT%\codigo"

echo.
echo  ==========================================
echo    Resumen Matutino
echo  ==========================================
echo.

REM Obtener fecha de hoy y de ayer
for /f %%a in ('powershell -NoProfile -Command "Get-Date -Format yyyy-MM-dd"') do set TODAY=%%a
for /f %%a in ('powershell -NoProfile -Command "(Get-Date).AddDays(-1).ToString('yyyy-MM-dd')"') do set YESTERDAY=%%a

echo  Hoy:  %TODAY%
echo  Ayer: %YESTERDAY%
echo.

REM Crear diario si no existe
if not exist "%DIARIO%" mkdir "%DIARIO%"

REM 0. Limpiar archivos del dia ANTERIOR (no los de hoy)
echo  [prep] Limpiando archivos del %YESTERDAY%...
if exist "%DIARIO%\resumen-matutino-%YESTERDAY%.html" del /f /q "%DIARIO%\resumen-matutino-%YESTERDAY%.html"
if exist "%DIARIO%\resumen-matutino-%YESTERDAY%.mp3"  del /f /q "%DIARIO%\resumen-matutino-%YESTERDAY%.mp3"

REM 1. Verificar que el HTML de hoy existe
set "HTML_HOY=%DIARIO%\resumen-matutino-%TODAY%.html"
if not exist "%HTML_HOY%" (
    echo  ERROR: No se encontro el HTML de hoy: %HTML_HOY%
    echo  Ejecuta primero la tarea programada "Resumen matutino" en Claude.
    pause
    exit /b 1
)

REM 2. Generar el audio desde el HTML de hoy
echo  [1/2] Generando audio con ElevenLabs...
cd /d "%CODIGO%"
node tts-morning.js
if errorlevel 1 (
    echo  Error al generar el audio. Revisa tu conexion y el archivo .env
    pause
    exit /b 1
)

REM 3. Abrir HTML en Edge (el audio ya esta embebido y hace autoplay)
echo  [2/2] Abriendo resumen en Edge...
python "%CODIGO%\abrir_resumen.py"

echo.
echo  Buen dia, Daniel!
endlocal
