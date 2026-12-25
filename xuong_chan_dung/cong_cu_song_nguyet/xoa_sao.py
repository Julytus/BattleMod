"""Bỏ dấu sao của Gemini ở ảnh 1280x800: dấu là lớp trắng mờ phủ lên nên tính ngược ra màu gốc, giữ nguyên nét bên dưới. python cong_cu_song_nguyet/xoa_sao.py <vào> <ra> [tâm x] [tâm y]"""
import sys, itertools, numpy as np
from PIL import Image
im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float); X, Y = map(int, sys.argv[3:5]) if len(sys.argv) > 4 else (1160, 680); K = 32
y0, x0 = Y - K, X - K; o = im[y0:y0 + 2 * K, x0:x0 + 2 * K]; S = 4; q = (np.arange(2 * K * S) + .5) / S
def mat(cx, cy, r, p): # hình sao bốn cánh, làm mịn mép
    u, v = np.abs(q - cx)[None, :] / r, np.abs(q - cy)[:, None] / r; return ((u ** p + v ** p) <= 1).reshape(2 * K, S, 2 * K, S).mean((1, 3))
def go(m, a): return (o - 255 * a * m[..., None]) / (1 - a * m[..., None])
def nham(d, m): # độ gãy ở mép sao
    g = d.mean(2); e = (m > .02) & (m < .98); e = e | np.roll(e, 1, 0) | np.roll(e, -1, 0) | np.roll(e, 1, 1) | np.roll(e, -1, 1)
    h = np.abs(np.diff(g, axis=1, prepend=g[:, :1])) + np.abs(np.diff(g, axis=0, prepend=g[:1])); return np.minimum(h, 40)[e].mean() + (g < -2).mean() * 200
tot = None; P = min(([32, 32, 27.89, .622, a / 100] for a in range(10, 61)), key=lambda t: nham(go(mat(*t[:4]), t[4]), mat(*t[:4]))); B = [.3, .3, .4, .015, .02] # hình sao luôn như nhau, chỉ độ mờ khác
for vong in range(5):
    for d in itertools.product((-1, 0, 1), repeat=5):
        t = [p + b * k for p, b, k in zip(P, B, d)]; m = mat(*t[:4]); s = nham(go(m, t[4]), m)
        if tot is None or s < tot[0]: tot = (s, t)
    P = tot[1]; B = [b * .6 for b in B]
m = mat(*P[:4]); d = go(m, P[4]).clip(0, 255); e = (m > .01) & (m < .99); e = e | np.roll(e, 1, 0) | np.roll(e, -1, 0) | np.roll(e, 1, 1) | np.roll(e, -1, 1)
for i, j in zip(*np.where(e)): # mép sao: lấy trung vị các điểm quanh đó không thuộc mép
    r = 3; w = d[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; k = ~e[max(0, i - r):i + r + 1, max(0, j - r):j + r + 1]; o[i, j] = np.median(w[k], 0)
d[e] = o[e]; print([round(v, 3) for v in P], round(tot[0], 2)); im[y0:y0 + 2 * K, x0:x0 + 2 * K] = d; Image.fromarray(im.round().astype("uint8")).save(sys.argv[2])
