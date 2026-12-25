"""Lấy các câu tiếng mà mods/song_nguyet/truyen/ dùng từ Quỷ Cốc Bát Hoang trên máy: cắt lặng hai đầu, cân cùng độ to, ghi mp3 mono vào mods/song_nguyet/tieng.
Tên tệp là tên gốc trong game (xuenv = Tuyết nữ, shuxian = Thư tiên). Chạy: python giong_mau/lay_tieng.py [thư mục guigubahuang_Data]. Cần: UnityPy, numpy, soundfile."""
import io, os, re, sys
import numpy as np, soundfile as sf, UnityPy
G = sys.argv[1] if len(sys.argv) > 1 else "C:/Game/QCBH/guigubahuang_Data"; MOD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "mods", "song_nguyet")
can = sorted(set(re.findall(r"'((?:xuenv|shuxian)\w+)'", "".join(open(f"{MOD}/truyen/{f}", encoding="utf-8").read() for f in os.listdir(f"{MOD}/truyen")))))
bang = {}
for o in UnityPy.load(f"{G}/globalgamemanagers").objects:
    if o.type.name == "ResourceManager":
        for p, v in o.read_typetree()["m_Container"]:
            if p.startswith("sounds/effect/vocal/"): bang[p.rsplit("/", 1)[1].strip()] = v["m_PathID"]
tep = next(iter(UnityPy.load(f"{G}/resources.assets").files.values())); tong = 0
for k in can:
    x, sr = sf.read(io.BytesIO(next(iter(tep.objects[bang[k]].read().samples.values())))); x = x if x.ndim == 1 else x.mean(1)
    to = np.abs(x) > .012; a, b = max(0, to.argmax() - int(.04 * sr)), min(len(x), len(x) - to[::-1].argmax() + int(.18 * sr)); x = x[a:b]
    noi = x[np.abs(x) > .02]; x = x * min(.075 / np.sqrt((noi ** 2).mean()), .9 / np.abs(x).max())  # cùng độ to, không vỡ tiếng
    n, m = int(.02 * sr), int(.12 * sr); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m)
    f = f"{MOD}/tieng/{k}.mp3"; sf.write(f, x, sr, format="MP3", subtype="MPEG_LAYER_III", compression_level=.5); tong += os.path.getsize(f); print(k, f"{len(x) / sr:.1f}s", os.path.getsize(f))
print(len(can), "câu,", tong // 1024, "KB")
