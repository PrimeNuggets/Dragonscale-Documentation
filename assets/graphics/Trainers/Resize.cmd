@echo off
for %%i in (*.png) do magick "%%i" -sample "160x160" "%%i"
pause