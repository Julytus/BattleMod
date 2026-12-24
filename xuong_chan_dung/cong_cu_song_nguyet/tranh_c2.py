"""Dựng bốn tranh chương 2: hai tranh thẳng từ QCBH, hai tranh người dùng làm bằng Gemini (xóa logo, chỉnh tông). python cong_cu_song_nguyet/tranh_c2.py <tranh Tuyết Dao nằm> <tranh Khuynh Thành>"""
import sys
from PIL import Image, ImageDraw, ImageFilter
T = "moc_game/tham_chieu/chuong2/"; CO = (1280, 800)
def luu(a, ten, vien=0):
    a = a.convert("RGB")
    if vien: # bỏ viền sờn, giữ tỉ lệ 16:10
        w = a.width - 2 * vien; h = min(a.height - 2 * vien, round(w / 1.6)); w = round(h * 1.6); x, y = (a.width - w) // 2, (a.height - h) // 2; a = a.crop((x, y, x + w, y + h))
    a = a.resize((1120, 700), Image.LANCZOS); a.save(f"cot_truyen/tranh/{ten}.png"); a.save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
def mat_na(co, q, mem=3):
    m = Image.new("L", co, 0); ImageDraw.Draw(m).ellipse(q, fill=255); return m.filter(ImageFilter.GaussianBlur(mem))
luu(Image.open(T + "chengzhen.png"), "2_2a", 14); luu(Image.open(T + "jinhua-xuenv-xuezhihua6.png"), "2_2b", 14)
a = Image.open(sys.argv[1]).convert("RGB").resize(CO); SAO = (1130, 650, 1190, 710)
dich = Image.new("RGB", CO); dich.paste(a, (-62, 14)) # vùng nền trống bên phải logo
a.paste(dich, mask=mat_na(CO, SAO)); g = a.convert("L")
van = [round(min(255, 8 + 236 * (v / 255) ** 1.75)) for v in range(256)]; g = g.point(van) # nền sáng 190 về khoảng 150, giữ áo trắng
toi = Image.new("L", CO, 255); d = Image.new("L", (64, 40)); d.putdata([round(255 * max(.62, 1.04 - .5 * (((x - 31.5) / 32) ** 2 * .6 + ((y - 22) / 20) ** 2 * .5))) if True else 0 for y in range(40) for x in range(64)])
from PIL import ImageChops
g = ImageChops.multiply(g, d.resize(CO, Image.BICUBIC)); luu(Image.merge("RGB", [g.point(lambda v: v), g.point(lambda v: round(v * .975)), g.point(lambda v: round(v * .95))]), "2_2c")
b = Image.open(sys.argv[2]).convert("RGB").resize(CO); goc = Image.open(T + "jinhua-xuenv-xuezhihua1.png").convert("RGB").resize(CO, Image.LANCZOS)
b.paste(goc, mask=mat_na(CO, (1118, 640, 1202, 720), 6)); luu(b, "2_3", 22)
