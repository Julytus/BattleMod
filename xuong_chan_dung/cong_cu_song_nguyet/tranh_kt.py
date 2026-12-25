"""Dựng các tranh người dùng làm bằng Gemini (25/12/2026): 4_1, kt3, kt1, và hai tranh chương 5: 5_1c, kt6 Nét Gemini đậm và liền quá nên hàm gay làm cho đứt quãng như tranh QCBH, không làm sáng nền. Nét lấy ở nguon/gemini/<tên>.png, sáng tối lấy ở bản kỹ hơn <tên>_sang.png (cùng khung).
Gỡ logo bằng cách trừ ngược lớp trắng mờ, mặt nạ đo ở tranh kt3 nền trống. python cong_cu_song_nguyet/tranh_kt.py"""
import numpy as np
from PIL import Image, ImageFilter
N = "cot_truyen/nguon/gemini/"; CO = (1280, 800); O = (1120, 640, 1200, 720)
doc = lambda t: np.asarray(Image.open(N + t + ".png").convert("L").resize(CO), dtype=float)
mo = lambda a, r: np.asarray(Image.fromarray(a.clip(0, 255).astype("uint8")).filter(ImageFilter.GaussianBlur(r)), dtype=float)
def mat_na():
    a = doc("kt3")[O[1]:O[3], O[0]:O[2]]; nen = np.median(np.concatenate([a[:8].ravel(), a[-8:].ravel()]))
    m = (a - nen) / (255 - nen); y, x = np.mgrid[:80, :80]
    # sao đối xứng bốn phía: trung bình các lần lật để bớt vân giấy
    m = (m + m[:, ::-1] + m[::-1] + m[::-1, ::-1]) / 4; m = (m + m.T) / 2
    return np.where((m > .025) & (np.hypot(x - 39.5, y - 39.5) < 32), m, 0)
M = mat_na()
def go(a, k=1): # k: logo tranh này đậm gấp mấy lần logo ở kt3
    a = a.copy(); v = a[O[1]:O[3], O[0]:O[2]]; m = (M * k).clip(0, .97); v[:] = (v - 255 * m) / (1 - m); return a.clip(0, 255)
def luu(g, ten, vien=6):
    g = g.clip(0, 255); im = Image.merge("RGB", [Image.fromarray((g * k).astype("uint8")) for k in (1, .975, .95)])
    im.crop((vien, vien, 1280 - vien, 800 - vien)).resize((1120, 700), Image.LANCZOS).save(f"cot_truyen/tranh/{ten}.png")
    Image.open(f"cot_truyen/tranh/{ten}.png").save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
_ng = np.random.default_rng(3)
def nhieu(r): a = mo(_ng.random((800, 1280)) * 255, r); return (a - a.mean()) / a.std()
def lay(a, dx, dy): # lấy điểm lệch, nội suy hai chiều
    y, x = np.mgrid[:800, :1280]; x = (x + dx).clip(0, 1278.9); y = (y + dy).clip(0, 798.9); i, j = y.astype(int), x.astype(int); u, v = x - j, y - i
    return (a[i, j] * (1 - u) + a[i, j + 1] * u) * (1 - v) + (a[i + 1, j] * (1 - u) + a[i + 1, j + 1] * u) * v
def _van(): # vân giấy lanh của tranh QCBH 4_2, chỗ nền trống, ghép gương cho kín khung
    b = np.asarray(Image.open("cot_truyen/tranh/4_2.png").convert("L"), dtype=float)[20:260, 40:460]; b = b - mo(b, 5); b = np.concatenate([b, b[:, ::-1]], 1); b = np.concatenate([b, b[::-1]]); return np.tile(b, (2, 2))[:800, :1280]
VAN = _van()
def gay(a, giu, k=.2, nen=16):
    """Nét cọ khô như tranh QCBH: chỗ dày chỗ mảnh, thỉnh thoảng nhấc cọ thành quãng đứt, sờn mép, đen tuyền thành xám than, cùng một vân giấy; mảng xám giữ nguyên nên tranh không sáng lên. giu: [(x, y, bán kính)] mặt và bàn tay, giữ nét gần như cũ."""
    y, x = np.mgrid[:800, :1280]; g = np.ones((800, 1280))
    for cx, cy, r in giu: g *= 1 - np.exp(-(np.hypot(x - cx, y - cy) / r) ** 4)
    a = lay(a, g * (nhieu(26) * 1.8 + nhieu(9) * .45), g * (nhieu(26) * 1.8 + nhieu(9) * .45))
    im = Image.fromarray(a.clip(0, 255).astype("uint8")); kin = lambda n: np.asarray(im.filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.MinFilter(n)), dtype=float); d7, d13 = kin(9), kin(15)
    manh = np.asarray(im.filter(ImageFilter.MaxFilter(3)), dtype=float); t = (nhieu(16) * .55 + .4).clip(0, 1) * g
    net, day = (d7 - (a * (1 - t) + manh * t)).clip(0), (d13 - d7).clip(0) # net: nét viền; day: lọn tóc, mảng hẹp, không cho đứt
    dut = 1 / (1 + np.exp(-(nhieu(9) + 1.25) / .13)); son = 1 / (1 + np.exp(-(nhieu(1) + 1.45) / .35)); giu_net = 1 - g * (1 - (.06 + .94 * dut) * (.6 + .4 * son))
    return nen + (d13 - day - net * (1 - k * (.5 + .5 * g)) * giu_net) * (255 - nen) / 255 + VAN * 1.0
GIU = {"4_1": [(860, 190, 95), (640, 560, 60), (890, 640, 70)], "kt3": [(800, 330, 170), (640, 440, 90)], "kt1": [(600, 310, 105), (535, 425, 80)], "5_1c": [(640, 210, 105), (870, 640, 130)], "kt6": [(440, 440, 60), (800, 430, 75), (665, 565, 45)]}
for ten, r, he in [("4_1", 22, .92), ("kt3", 30, .97), ("kt1", 22, .95)]:
    a, s = go(doc(ten)), go(doc(ten + "_sang")); ti = (mo(s, r) / mo(a, r).clip(20)).clip(.35, 1.15)
    g = a * mo(ti * 200, 8) / 200 * he
    if ten == "4_1": # giữ bông tuyết trắng, không để tối theo nền
        t = a - mo(a, 9); g = np.maximum(g, np.where((a > 225) & (t > 15), 225, 0))
    luu(gay(g, GIU[ten]), ten)

y, x = np.mgrid[:800, :1280]; lua = np.exp(-(((x - 880) / 330) ** 2 + ((y - 660) / 300) ** 2))
a = doc("5_1c"); v = a[O[1]:O[3], O[0]:O[2]]; nen = np.median(v[M == 0]); k = ((v[M > .8 * M.max()].mean() - nen) / (255 - nen)) / M[M > .8 * M.max()].mean()
a = go(a, k); v = a[O[1]:O[3], O[0]:O[2]]; hat = _ng.normal(0, 3, v.shape); mem = mo((M > 0) * 255., 3) / 255; v[:] = v * (1 - mem) + (mo(np.where(M > 0, nen, v), 6) + hat) * mem # logo gần đục: vá bằng nền trơn
luu(gay(a, GIU["5_1c"]) * (.66 + .36 * lua), "5_1c") # cảnh đêm: chỉ quanh lửa là sáng
# Ván cờ: tóc đen đặc nổi quá so với cây và người kia (Julytus 25/12/2026): nâng thành xám than, loang mực mềm, không kẻ vệt
g = gay(go(doc("kt6")), GIU["kt6"]); loang = nhieu(20) * 5 + nhieu(7) * 2.5
toc = mo(((np.abs(x - 805) < 95) & (np.abs(y - 545) < 175)) * 255., 6) / 255; san = 54 + loang; g = g + np.maximum(san - g, 0) * .85 * toc
luu(g, "kt6")
