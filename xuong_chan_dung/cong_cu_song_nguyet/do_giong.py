"""Đo giọng để chọn bản: cao độ (20/50/80%) sau khi lọc trầm, và khoảng cách âm sắc tới giọng mẫu (nhỏ là giống). python cong_cu_song_nguyet/do_giong.py <giọng mẫu> <tệp> ...   Câu cùng cảnh lệch cao độ xa nhau thì nghe lạc."""
import os, sys; sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + "/../giong_mau"); import giong_web as g, numpy as np
def do(f):
    x = g.sua(g.doc(f)); X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / g.SR); y = np.fft.irfft(X * ((fr > 60) & (fr < 450)), len(x)); ds = []
    for i in range(0, len(y) - 1440, 480):
        k = y[i:i + 1440]
        if np.sqrt((k ** 2).mean()) < .012: continue
        a = np.correlate(k, k, "full")[1439:]; a = a / np.arange(1440, 0, -1); j = 60 + int(a[60:340].argmax())
        if a[j] > .6 * a[0]: ds.append(g.SR / j)
    P = np.array([np.abs(np.fft.rfft(x[i:i + 1024] * np.hanning(1024))) ** 2 for i in range(0, len(x) - 1024, 512)]); P = P[P.sum(1) > np.median(P.sum(1)) * .3]; e = np.geomspace(100, 9000, 25); ff = np.fft.rfftfreq(1024, 1 / g.SR)
    m = np.array([np.log(P[:, (ff >= a) & (ff < max(b, a + 25))].mean() + 1e-9) for a, b in zip(e, e[1:])]); return len(x) / g.SR, np.percentile(ds, [20, 50, 80]) if ds else [0] * 3, m - m.mean()
M = do(sys.argv[1])[2]
for f in sys.argv[1:]: d, c, m = do(f); print("/".join(f.split("/")[-2:]), f"{d:.1f}s {c[0]:.0f}/{c[1]:.0f}/{c[2]:.0f} Hz, lệch {np.sqrt(((m - M) ** 2).mean()):.2f}")
