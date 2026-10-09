@echo off
cd /d "%~dp0"
node.exe launcher.mjs --install
if errorlevel 1 pause
