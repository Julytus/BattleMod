@echo off
chcp 65001 >nul
cd /d "%~dp0"
set MOI=1
node choi_thu.mjs
pause
