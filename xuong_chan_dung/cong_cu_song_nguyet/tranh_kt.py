"""Dựng ba tranh Khuynh Thành người dùng làm bằng Gemini (25/12/2026): 4_1, kt3, kt1. Nét lấy ở nguon/gemini/<tên>.png, sáng tối lấy ở bản kỹ hơn <tên>_sang.png (cùng khung).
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
def go(a):
    a = a.copy(); v = a[O[1]:O[3], O[0]:O[2]]; v[:] = (v - 255 * M) / (1 - M); return a.clip(0, 255)
def luu(g, ten, vien=6):
    g = g.clip(0, 255); im = Image.merge("RGB", [Image.fromarray((g * k).astype("uint8")) for k in (1, .975, .95)])
    im.crop((vien, vien, 1280 - vien, 800 - vien)).resize((1120, 700), Image.LANCZOS).save(f"cot_truyen/tranh/{ten}.png")
    Image.open(f"cot_truyen/tranh/{ten}.png").save(f"mods/song_nguyet/tranh/{ten}.webp", quality=82, method=6)
for ten, r, he in [("4_1", 22, .92), ("kt3", 30, .97), ("kt1", 22, .95)]:
    a, s = go(doc(ten)), go(doc(ten + "_sang")); ti = (mo(s, r) / mo(a, r).clip(20)).clip(.35, 1.15)
    g = a * mo(ti * 200, 8) / 200 * he
    if ten == "4_1": # giữ bông tuyết trắng, không để tối theo nền
        t = a - mo(a, 9); g = np.maximum(g, np.where((a > 225) & (t > 15), 225, 0))
    luu(g, ten)
