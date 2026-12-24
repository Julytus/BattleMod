"""Đóng gói các mod thành zip: python goi_zip.py [thư mục ra, mặc định là goi] [chỉ những mod này]
Bản máy tính giữ nguyên hình. Bản điện thoại (…-dien_thoai.zip) thu ảnh của hình động còn 60% mỗi chiều cho nhẹ bộ nhớ; toạ độ lưới tính theo tỉ lệ nên không phải sửa.
Tên tệp không ghi số bản: người chơi cài bằng link, nút Kiểm bản mới của game tải lại đúng link đó.
Cùng mã mod, cùng mã nguồn, nên save dùng chung được giữa hai bản."""
import io, json, os, re, sys, zipfile
sys.stdout.reconfigure(encoding="utf-8")
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); MODS = os.path.join(HERE, "mods"); TL = .6
def dia_diem_le(d):
    """Địa điểm chạy một mình thì mang theo khiên của chan_dung (khien.js), để mod đổi giao diện khác không đè mất tranh. Có Quỷ Cốc Dị Dung thì dùng khiên của nó."""
    s = open(d + "/main.js", encoding="utf8", newline="").read(); a, b = "window.chanDung?.cheCho?.('dia_diem', css.textContent);", "import { T } from './tieng_anh.js';"
    assert s.count(a) == 1 and s.count(b) == 1
    s = s.replace(a, "if (window.chanDung?.cheCho) window.chanDung.cheCho('dia_diem', css.textContent); else { cheCho('dia_diem', css.textContent); canhMod(); }").replace(b, b + "\nimport { canhMod, cheCho } from './khien.js';")
    return {"main.js": s.encode(), "khien.js": open(MODS + "/chan_dung/khien.js", "rb").read()}
def thu(b):
    im = Image.open(io.BytesIO(b)).convert("RGBA"); w, h = im.size
    if max(w, h) > 48: im = im.resize((max(1, round(w * TL)), max(1, round(h * TL))), Image.LANCZOS)
    o = io.BytesIO(); im.save(o, "WEBP", quality=82, method=4); return min(o.getvalue(), b, key=len)
def nhe(ten, ex):
    """Trả (json, bin) mới của dong / them: ảnh thu nhỏ, mọi vị trí ghi lại."""
    d = json.load(open(ten + ".json", encoding="utf-8")); g = open(ten + ".bin", "rb").read(); ra = bytearray()
    def ghi(b): ra.extend(b); return len(ra) - len(b)
    a = d["anh"]; moi = []
    for b in ex.map(thu, [g[a[i]:a[i] + a[i + 1]] for i in range(0, len(a), 2)], chunksize=32): moi += [ghi(b), len(b)]
    d["anh"] = moi
    for m in d["manh"].values(): m[0] = ghi(g[m[0]:m[0] + m[1] + m[2]])
    for l in d.get("lop", {}).values(): l[2] = ghi(g[l[2]:l[2] + l[3]])
    return json.dumps(d, separators=(",", ":"), ensure_ascii=False).encode(), bytes(ra)
if __name__ == "__main__":
    RA = sys.argv[1] if sys.argv[1:] else os.path.join(HERE, "goi"); os.makedirs(RA, exist_ok=True)
    with ProcessPoolExecutor(6) as ex:
        for mod, goi in (("chan_dung", "dong"), ("hinh_tron", "them"), ("tao_hinh", None)):
            if sys.argv[2:] and mod not in sys.argv[2:]: continue
            d = os.path.join(MODS, mod); ban = re.search(r"version: (\S+)", open(d + "/mod.yaml", encoding="utf-8").read())[1]; j, b = nhe(f"{d}/{goi}", ex) if goi else (None, None)
            for duoi, thay in (("", {}), ("-dien_thoai", {goi + ".json": j, goi + ".bin": b} if goi else {})):
                p = f"{RA}/{mod}{duoi}.zip"; tong = 0
                with zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
                    for g, _, fs in os.walk(d):
                        for f in sorted(fs):
                            r = os.path.relpath(os.path.join(g, f), d).replace("\\", "/"); x = thay.get(r) or open(os.path.join(g, f), "rb").read(); tong += len(x); z.writestr(f"{mod}/{r}", x)
                print(os.path.basename(p), ban, round(os.path.getsize(p) / 1e6, 1), "MB, giải nén", round(tong / 1e6, 1), "MB")
    for mod in ("dia_diem", "chi_duong", "song_nguyet"): # mod nhẹ, một gói dùng cho mọi máy
        if sys.argv[2:] and mod not in sys.argv[2:]: continue
        d = os.path.join(MODS, mod); p = f"{RA}/{mod}.zip"
        with zipfile.ZipFile(p, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
            rieng = dia_diem_le(d) if mod == "dia_diem" else {}
            for r, x in rieng.items(): z.writestr(f"{mod}/{r}", x)
            for g, _, fs in os.walk(d):
                for f in sorted(fs):
                    if (r := os.path.relpath(os.path.join(g, f), d).replace("\\", "/")) not in rieng: z.write(os.path.join(g, f), f"{mod}/{r}")
        print(f"{mod}.zip", round(os.path.getsize(p) / 1e6, 2), "MB")
