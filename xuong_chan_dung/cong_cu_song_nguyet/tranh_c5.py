"""Dựng tranh nửa đầu chương 5, lấy từ QCBH: bỏ viền sờn, cắt 16:10. 5_1c và kt6 ở tranh_kt.py. python cong_cu_song_nguyet/tranh_c5.py [thư mục texture/fortuitous]"""
import os, re, sys
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Pictures/QCBH_TatCa/1_AnhGoc/texture/fortuitous")
for ten, goc, tren in [("5_1a", "shuangshengbingdi18", 14), ("5_1b", "shuangshengbingdi6", 14)]:
    a = Image.open(f"{D}/{next(f for f in os.listdir(D) if re.fullmatch(re.escape(goc) + r'_[0-9]+[.]png', f))}").convert("RGB")
    h = min(a.height - 14 - tren, round((a.width - 28) / 1.6)); w = round(h * 1.6); x = (a.width - w) // 2; a = a.crop((x, tren, x + w, tren + h)).resize((1120, 700), Image.LANCZOS)
    a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
