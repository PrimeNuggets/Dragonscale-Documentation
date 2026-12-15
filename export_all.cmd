@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "scripts\export_all.py" %*
) else (
  python "scripts\export_all.py" %*
)
if errorlevel 1 exit /b 1
