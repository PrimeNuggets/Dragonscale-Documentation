@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "scripts\export_regional_dex_data.py" %*
) else (
  python "scripts\export_regional_dex_data.py" %*
)
if errorlevel 1 exit /b 1
