"""Dựng hai tranh chương 4 (4_1, kt3 ở tranh_kt.py), đều lấy thẳng từ QCBH (Julytus chốt 25/12/2026): bỏ viền sờn, cắt 16:10. python cong_cu_song_nguyet/tranh_c4.py [thư mục texture/fortuitous]"""
import os, re, sys
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Pictures/QCBH_TatCa/1_AnhGoc/texture/fortuitous"); X = "jinhua-xuenv-xuezhihua"
for ten, goc, tren in [("4_2", X + "47", 14), ("kt4", X + "40", 14)]:
    a = Image.open(f"{D}/{next(f for f in os.listdir(D) if re.fullmatch(re.escape(goc) + r'_[0-9]+[.]png', f))}").convert("RGB")
    h = min(a.height - 14 - tren, round((a.width - 28) / 1.6)); w = round(h * 1.6); x = (a.width - w) // 2; a = a.crop((x, tren, x + w, tren + h)).resize((1120, 700), Image.LANCZOS)
    a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
