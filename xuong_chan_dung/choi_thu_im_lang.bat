@echo off
chcp 65001 >nul
cd /d "%~dp0"
set MOI=1
set DOAN=KT1
set IM_LANG=1
set LINH_THACH=99999
node choi_thu.mjs
pause
