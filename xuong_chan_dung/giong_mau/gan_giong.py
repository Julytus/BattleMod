"""Gắn giọng đã chọn vào mod: python giong_mau/gan_giong.py <thư mục giọng> <tên câu>:<bản> ...   ví dụ td_4a:0
Cắt lặng đầu cuối, rút quãng nghỉ giữa câu còn tối đa 1 giây, chép vào tieng/ và chuyển thieu trong truyen/ thành tên tệp."""
import os, re, subprocess, sys
sys.dont_write_bytecode = True; O = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, O); import giong_web as g, numpy as np
MOD = O + "/../mods/song_nguyet/"; DAI = 1.0; N = 480
def rut(x):
    im = np.array([np.abs(x[i:i + N]).max() for i in range(0, len(x), N)]) < .012; giu = np.ones(len(x), bool); i = 0
    while i < len(im):
        j = i
        while j < len(im) and im[j]: j += 1
        if i and j < len(im) and (j - i) * N > DAI * g.SR: h = int(DAI / 2 * g.SR); giu[i * N + h:j * N - h] = False
        i = max(j, i + 1)
    return x[giu]
S = {p: open(p, encoding="utf8", newline="").read() for p in g.tep_truyen()}
for v in sys.argv[2:]:
    t, k = v.split(":"); x = g.sua(g.doc(f"{sys.argv[1]}/{t}_{k}_goc.wav")); y = rut(x)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(g.SR), "-ac", "1", "-i", "-", "-b:a", "48k", MOD + f"tieng/{t}.mp3"], input=y.astype("float32").tobytes(), check=True)
    n = 0
    for p in S: S[p], k = re.subn(r"'\]((?:, \w+: \d+)*), zh: '([^']*)', thieu: '%s'" % t, lambda m: "', '%s']%s, zh: '%s'" % (t, m[1], m[2]), S[p]); n += k
    print(t, f"{len(x) / g.SR:.1f} -> {len(y) / g.SR:.1f}s", "gắn" if n else "đổi tệp")
for p in S: open(p, "w", encoding="utf8", newline="").write(S[p])
