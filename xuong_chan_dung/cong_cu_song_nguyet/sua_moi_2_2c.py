"""Tranh 2_2c (Tuyết Dao nằm giữa tâm băng, Julytus làm bằng Gemini): thay nét miệng chéo như cười bằng môi khép, đúng trục khuôn mặt nghiêng. python cong_cu_song_nguyet/sua_moi_2_2c.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
N = "cot_truyen/nguon/gemini/"; a = Image.open(N + "2_2c_sach.png").convert("RGB")
O = (277, 430, 309, 464); D = (-10, -41) # chỗ nét cũ, và chỗ lấy vân giấy sạch
m = Image.new("L", (O[2] - O[0], O[3] - O[1]), 0); ImageDraw.Draw(m).line([(5, 30), (15, 21), (28, 3)], fill=255, width=9); m = m.filter(ImageFilter.GaussianBlur(1.2))
a.paste(a.crop((O[0] + D[0], O[1] + D[1], O[2] + D[0], O[3] + D[1])), O[:2], m)
S = 8; X0, Y0, W = 258, 432, 50; CX, CY = 284.0, 456.0; u, v = np.array([.65, -.76]), np.array([.76, .65]); rng = np.random.default_rng(3)
def net(pts, day, dam): # nét cọ khô: đậm nhạt và dày mỏng đổi dọc nét
    l = Image.new("L", (W * S, W * S), 0); d = ImageDraw.Draw(l)
    for (x, y), r in zip(pts, day): r = r * S * (1 + rng.normal(0, .09)); px, py = (CX + x * u[0] + y * v[0] - X0) * S, (CY + x * u[1] + y * v[1] - Y0) * S; d.ellipse((px - r, py - r, px + r, py + r), fill=round(255 * dam))
    return l.filter(ImageFilter.GaussianBlur(S * .28)).resize((W, W), Image.LANCZOS)
t = np.linspace(-1, 1, 160)
giua = net([(9 * x, 1.5 * x * x + .7 * np.exp(-(x / .18) ** 2)) for x in t], .45 + .55 * (1 - np.abs(t)) ** .6, .95) # đường khép môi, hai khóe hơi trĩu
duoi = net([(3.6 * x, 5.0 - .8 * x * x) for x in t], .3 + .3 * (1 - np.abs(t)), .7) # bóng dưới môi dưới
b = Image.new("L", (W * S, W * S), 0); ImageDraw.Draw(b).polygon([((CX + x * u[0] + y * v[0] - X0) * S, (CY + x * u[1] + y * v[1] - Y0) * S) for x, y in [(-8, 1.2), (-3, -2.2), (0, -1.5), (3, -2.2), (8, 1.2), (4, 3.6), (0, 4.4), (-4, 3.6)]], fill=70)
for l, c in ((b.filter(ImageFilter.GaussianBlur(S * .7)).resize((W, W), Image.LANCZOS), (120, 120, 120)), (duoi, (70, 70, 70)), (giua, (18, 18, 18))): a.paste(c, (X0, Y0), l)
a.save(N + "2_2c_moi.png")
