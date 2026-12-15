@echo off
setlocal
cd /d "%~dp0.."
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 "scripts\export_trainer_type_data.py" %*
) else (
  python "scripts\export_trainer_type_data.py" %*
)
set "export_result=%errorlevel%"
echo.
if "%export_result%"=="0" (
  echo Export complete.
) else (
  echo Export failed. See the message above.
)
pause
exit /b %export_result%
