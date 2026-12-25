@echo off
rem Tao moi cau con thieu giong. Dan ma Hugging Face (loai Read) khi duoc hoi: ma khong hien, khong luu.
chcp 65001 >nul
cd /d "%~dp0.."
set PYTHONIOENCODING=utf8
set HOI=1
set TRANG=index,higa,higb,omnb
python giong_mau\giong_nhanh.py moc_game\giong_moi
pause
