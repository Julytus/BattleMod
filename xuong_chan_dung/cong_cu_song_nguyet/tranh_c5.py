"""Dựng tranh các cảnh của Khuynh Thành ở chương 5 từ QCBH: Hội đèn (hd), Đấu giá (dg), Chén trà còn ấm (ct). Chuyển xám cùng tông tranh_ll.py. kt6 ở tranh_kt.py. python cong_cu_song_nguyet/tranh_c5.py"""
import glob, os
from PIL import Image, ImageOps
G = os.path.expanduser("~/Pictures/QCBH_TatCa/1_AnhGoc/texture/fortuitous/")
BO = {"hd_a": "tianshangyanhua", "hd_b": "huahaoyueyuan", "hd_c": "jinhua-muou-muzhihua26", "dg_a": "chengzhen", "dg_b": "fuxiadanwan", "dg_c": "jiufengzi2", "dg_d": "jinhua-xuenv-xuezhihua49", "ct_a": "jinhua-muou-muzhihua48", "ct_b": "jinhua-xuenv-xuezhihua44", "ct_c": "jinhua-shuxian-shuzhihua16"}
CAT = {"ct_a": (.33, .24, .98, .93)}  # bỏ con thỏ bông ở góc trái
for ten, goc in BO.items():
    a = Image.open(glob.glob(f"{G}{goc}_*.png")[0]).convert("RGBA"); n = Image.new("RGBA", a.size, "black"); n.alpha_composite(a); g = n.convert("L"); w, h = g.size
    x = CAT.get(ten); g = g.crop((int(w * x[0]), int(h * x[1]), int(w * x[2]), int(h * x[3])) if x else (14, 14, w - 14, h - 14))
    g = ImageOps.fit(g, (1120, 700), Image.LANCZOS); a = Image.merge("RGB", [g, g.point(lambda v: round(v * .975)), g.point(lambda v: round(v * .95))])
    a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6); print(ten, os.path.getsize(f"mods/song_nguyet/tranh/{ten}.webp"))
