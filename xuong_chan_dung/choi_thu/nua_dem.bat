@echo off
chcp 65001 >nul
cd /d "%~dp0"
set MOI=1
set DOAN=LL3
node choi_thu.mjs
pause
