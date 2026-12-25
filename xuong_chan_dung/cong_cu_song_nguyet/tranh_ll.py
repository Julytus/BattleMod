"""Dựng ba thẻ tranh của LL3 (đêm yêu thú) thẳng từ QCBH: bỏ viền sờn, chuyển xám cùng tông tranh trại đêm. python cong_cu_song_nguyet/tranh_ll.py [tên=tệp ảnh ...]   ghi tên=tệp thì dùng ảnh ấy (tranh làm bằng Gemini, đã xóa logo), vd ll3b=cot_truyen/nguon/gemini/ll3b.png"""
import glob, os, sys
from PIL import Image, ImageOps
G = os.path.expanduser("~/Pictures/QCBH_TatCa/1_AnhGoc/texture/fortuitous/")
BO = {"ll3a": "shuangshengbingdi19", "ll3b": "shuangshengbingdi2", "ll3c": "jinhua-xuenv-xuezhihua45"}
rieng = dict(x.split("=", 1) for x in sys.argv[1:])
for ten, goc in ({k: None for k in rieng} or BO).items():
    a = Image.open(rieng.get(ten) or glob.glob(f"{G}{goc}_*.png")[0]).convert("RGBA"); n = Image.new("RGBA", a.size, "black"); n.alpha_composite(a); g = n.convert("L")
    if goc: g = g.crop((14, 14, g.width - 14, g.height - 14))
    g = ImageOps.fit(g, (1120, 700), Image.LANCZOS); a = Image.merge("RGB", [g, g.point(lambda v: round(v * .975)), g.point(lambda v: round(v * .95))])
    a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6); print(ten, os.path.getsize(f"mods/song_nguyet/tranh/{ten}.webp"))
