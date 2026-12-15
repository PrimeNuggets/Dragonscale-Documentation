@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "scripts\export_pokemon_data.py" %*
) else (
  python "scripts\export_pokemon_data.py" %*
)
if errorlevel 1 exit /b 1
