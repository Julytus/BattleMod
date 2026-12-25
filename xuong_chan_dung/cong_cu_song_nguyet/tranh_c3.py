"""Dựng bảy tranh chương 3, đều lấy thẳng từ QCBH (Julytus chốt 25/12/2026): bỏ viền sờn, cắt 16:10. Hai tranh cửa phòng (yên, rồi nổi gió) cùng khung, cắt thấp xuống để bỏ bảng hiệu có chữ. python cong_cu_song_nguyet/tranh_c3.py [thư mục texture/fortuitous]"""
import os, re, sys
from PIL import Image
D = sys.argv[1] if len(sys.argv) > 1 else os.path.expanduser("~/Pictures/QCBH_TatCa/1_AnhGoc/texture/fortuitous"); X = "jinhua-xuenv-xuezhihua"
for ten, goc, tren in [("3_1", "gongdiannei", 14), ("3_2", X + "12", 14), ("kt1", "yuexiazhucha1", 14), ("td5a", "shimengzhai_yewan", 62), ("td5b", "shuangshengbingdi7", 14), ("td5c", "shimengzhai_yinfeng", 62), ("td5d", X + "32", 14)]:
    a = Image.open(f"{D}/{next(f for f in os.listdir(D) if re.fullmatch(re.escape(goc) + r'_[0-9]+[.]png', f))}").convert("RGB")
    h = min(a.height - 14 - tren, round((a.width - 28) / 1.6)); w = round(h * 1.6); x = (a.width - w) // 2; a = a.crop((x, tren, x + w, tren + h)).resize((1120, 700), Image.LANCZOS)
    a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
