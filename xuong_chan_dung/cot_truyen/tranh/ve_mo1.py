"""Tranh cảnh MO1: lấy tranh jianzhiqian của QCBH (người ngồi quay lưng trước bàn), thay chồng sách bằng hai bài vị một lớn một nhỏ, cùng nét mực.
python cot_truyen/tranh/ve_mo1.py <tệp jianzhiqian.png>   ra cot_truyen/tranh/mo1.png và mods/song_nguyet/tranh/mo1.webp"""
import math, os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
O = os.path.dirname(os.path.abspath(__file__)); K = 6; random.seed(7)
a = Image.open(sys.argv[1]).convert("RGB")
# xóa chồng sách: lấy phần nền đối xứng bên trái, mép mờ
h = (502, 206, 594, 284); giua = 397; p = a.crop((2 * giua - h[2], h[1], 2 * giua - h[0], h[3])).transpose(Image.FLIP_LEFT_RIGHT)
m = Image.new("L", p.size, 0); ImageDraw.Draw(m).rectangle((4, 4, p.width - 5, p.height - 2), fill=255); a.paste(p, h[:2], m.filter(ImageFilter.GaussianBlur(1.2)))
lop = Image.new("RGBA", (a.width * K, a.height * K), (0, 0, 0, 0)); d = ImageDraw.Draw(lop)
def net(ds, day=1.5, dong=True): # nét mực run tay, chỗ đậm chỗ nhạt
    ds = ds + ds[:1] if dong else ds
    for (x0, y0), (x1, y1) in zip(ds, ds[1:]):
        n = max(2, int(math.hypot(x1 - x0, y1 - y0) * 3)); pha = random.random() * 6
        for i in range(n + 1):
            t = i / n; r = day * (.5 + .13 * math.sin(pha + t * 5)) + random.uniform(-.1, .1); x = x0 + (x1 - x0) * t + .28 * math.sin(pha + t * 4) + random.uniform(-.08, .08); y = y0 + (y1 - y0) * t + .28 * math.cos(pha + t * 3)
            d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=(12, 8, 7, 235))
def khoi(ds, mau): d.polygon([(x * K, y * K) for x, y in ds], fill=mau + (255,))
def vi(x, day, w, c): # x: giữa, day: mặt bàn, w: rộng thân, c: cao thân
    b = w * .5; y = day - 9
    de = [(x - b - 7, day), (x - b - 5, day - 5), (x + b + 5, day - 5), (x + b + 7, day)]; de2 = [(x - b - 3, day - 5), (x - b - 2, y), (x + b + 2, y), (x + b + 3, day - 5)]
    than = [(x - b, y), (x - b, y - c)] + [(x - b + w * t, y - c - (w * .30) * math.sin(math.pi * t) ** .8) for t in (.12, .25, .38, .5, .62, .75, .88)] + [(x + b, y - c), (x + b, y)]
    khoi(than, (80, 76, 72)); khoi([(x + b * .55, y), (x + b * .55, y - c - 2), (x + b, y - c), (x + b, y)], (66, 60, 57)); khoi(de, (70, 64, 61)); khoi(de2, (78, 72, 68))
    for v in (than, de2, de): net(v, 2.3)
    o = b * .56; net([(x - o, y - 5), (x - o, y - c + 2), (x + o, y - c + 2), (x + o, y - 5)], .8)
    k = y - c + 8 # dòng chữ khắc, chỉ gợi nét
    while k < y - 11: net([(x - 2.2, k), (x + 2.2, k + random.uniform(-.8, .8))], .85, False); net([(x + random.uniform(-.8, .8), k - 2), (x + random.uniform(-.8, .8), k + 3)], .8, False); k += 8
vi(262, 285, 36, 74); vi(545, 285, 27, 48)
lop = lop.resize(a.size, Image.LANCZOS)
nen = Image.alpha_composite(a.convert("RGBA"), lop).convert("RGB")
# phủ vân vải của nền lên bài vị cho cùng chất giấy
van = ImageChops.subtract(a.convert("L"), a.convert("L").filter(ImageFilter.GaussianBlur(3)), 1, 128); r = ImageChops.add(nen, Image.merge("RGB", [van] * 3), 1, -128); nen.paste(r, mask=lop.getchannel("A").point(lambda v: v // 3))
b = nen.crop((14, 14, nen.width - 14, nen.height - 14)); t = 1120 / 700; w = min(b.width, round(b.height * t)); c = round(w / t); x = min(max(0, giua - 14 - w // 2), b.width - w); b = b.crop((x, (b.height - c) // 2, x + w, (b.height - c) // 2 + c)).resize((1120, 700), Image.LANCZOS)
b.save(O + "/mo1.png"); b.save(O + "/../../mods/song_nguyet/tranh/mo1.webp", quality=82, method=6); print(b.size)
