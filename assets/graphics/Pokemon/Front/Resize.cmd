@echo off
for %%i in (*.png) do magick "%%i" -resize "192x192>" -filter point "%%i"
pause