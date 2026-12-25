"""Làm mềm nét đồ vật (đèn, bàn, bát) trong tranh TD2 cho hợp nét cọ khô của cô, giữ nguyên người.
python cong_cu_song_nguyet/tranh_td2.py <ảnh vào> <ảnh ra>   rồi dựng bằng tranh_ll.py td2=<ảnh ra>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter as F
a = Image.open(sys.argv[1]).convert("L"); W, H = a.size; r = np.random.default_rng(7)
def nhieu(o, lo, hi):  # nhiễu mượt, ô cỡ o điểm ảnh
    n = Image.fromarray((r.random((H // o + 2, W // o + 2)) * 255).astype("uint8")).resize((W, H), Image.BICUBIC)
    return lo + (hi - lo) * np.asarray(n, float) / 255
v = np.asarray(a, float)
# nét run nhẹ, hết thẳng tắp
y, x = np.mgrid[0:H, 0:W]; dy = np.clip(np.rint(y + nhieu(22, -1.6, 1.6)), 0, H - 1).astype(int); dx = np.clip(np.rint(x + nhieu(22, -1.6, 1.6)), 0, W - 1).astype(int)
b = Image.fromarray(v[dy, dx].astype("uint8"))
# tách nét (mảnh, tối) khỏi mảng xám
nen = b.filter(F.MaxFilter(9)).filter(F.MinFilter(9)).filter(F.GaussianBlur(.9)); net = np.clip(np.asarray(nen, float) - np.asarray(b.filter(F.GaussianBlur(.5)), float), 0, None)
c = Image.new("L", (W, H)); ImageDraw.Draw(c).ellipse((325, 648, 535, 785), fill=255); c = np.asarray(c.filter(F.GaussianBlur(8)), float) / 255  # bát canh: trọng tâm, để rõ hơn
dut = np.clip(nhieu(14, .15, 1.1) * nhieu(5, .6, 1.3), .2, .85) * (.8 + .25 * c); lui = .25 * (1 - .8 * c)
xa = np.asarray(a.filter(F.GaussianBlur(45)), float)  # kéo mảng về gần nền: đồ vật lùi ra sau
m = np.asarray(nen, float) * (1 - lui) + xa * lui - net * dut + r.normal(0, 1.6, (H, W))
k = Image.new("L", (W, H)); ImageDraw.Draw(k).polygon([(95, 480), (640, 480), (612, 520), (578, 590), (558, 650), (556, 720), (545, 775), (95, 775)], fill=255)
d = ImageDraw.Draw(k); d.ellipse((168, 528, 212, 606), fill=0)  # giữ ngọn lửa
t = np.asarray(k.filter(F.GaussianBlur(7)), float) / 255
Image.fromarray(np.clip(v * (1 - t) + m * t, 0, 255).astype("uint8")).save(sys.argv[2])
