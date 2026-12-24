"""Tạo giọng gốc cho nhân vật mới từ lời mô tả (không dùng mẫu giọng của ai), qua trang VoxCPM.
python giong_mau/tao_goc.py <thư mục ra> <tên> "<lời tiếng Trung>" "<mô tả 1>" "<mô tả 2>" ...  Chọn một bản, chép thành giong_mau/<tên>_goc.wav, ghi lời vào giong_mau/<tên>_goc.txt; câu tên <tên>_... trong truyen.js sẽ nhân từ đó."""
import concurrent.futures as cf, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import giong_web as g
ra, ten, loi = sys.argv[1:4]; os.makedirs(ra, exist_ok=True)
def lam(v):
    k, m = v; f = f"{ra}/{ten}_goc_{k}.wav"
    for _ in range(3):
        try:
            if not os.path.exists(f): g.tao(None, loi, f, m)
            x = g.doc(f); return f"{f} {len(x) / g.SR:.1f}s {g.cao(x):.0f} Hz"
        except Exception as e: l = repr(e)[:200]
    return f"{f} HỎNG {l}"
with cf.ThreadPoolExecutor(3) as ex:
    for r in ex.map(lam, enumerate(sys.argv[4:])): print(r, flush=True)
