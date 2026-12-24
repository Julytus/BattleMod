"""Đóng hình riêng của nhân vật truyện (chưa có trong Quỷ Cốc Dị Dung) thành mods/song_nguyet/hinh/<tên>.json và .bin, đúng dạng chanDung.themKho và themLop đọc được, có xương, có cử động.
<python của ../../xuong_chan_dung/venv> cong_cu_song_nguyet/dong_hinh.py <tên> <mã trong TuTien/asset> "<x giữa mặt> <y đỉnh đầu> <y cằm>"   (số đo trên ảnh png của hình ấy)"""
import json, os, sys
O = os.path.dirname(os.path.abspath(__file__)) + "/.."; X = os.path.abspath(O + "/../../xuong_chan_dung"); sys.path.insert(0, X); sys.dont_write_bytecode = True
import them_hinh as H
from PIL import Image
ten, ma, do = sys.argv[1:4]; v = H.ban_dong({ma})[ma]; k = v[1]; goc = Image.open(f"{v[0]}/{'nu' if k.startswith('woman') else 'nam'}_{ma}.png").convert("RGBA")
bang = dict(anh=[], manh={}, dau={}, lop={}); ra = bytearray()
def ghi(b): ra.extend(b); return len(ra) - len(b)
print("tỉ lệ", H.thay_dong(bang, k, v, ghi, goc, do), "đầu", bang["dau"][k])
x, dinh, cam = map(float, do.split()); dau = cam - dinh; cao = dau * 480 / 179; tren = dinh - dau * 77 / 179; n = goc.crop((round(x - cao * .4), round(tren), round(x + cao * .4), round(tren + cao))).resize((384, 480), Image.LANCZOS) # như ảnh ngực của Quỷ Cốc Dị Dung: đỉnh đầu 77, cằm 256
c = H.webp(n); bang["lop"][k] = [0, 0, ghi(c), len(c)]; D = O + "/mods/song_nguyet/hinh"; os.makedirs(D, exist_ok=True)
json.dump(bang, open(f"{D}/{ten}.json", "w"), separators=(",", ":")); open(f"{D}/{ten}.bin", "wb").write(ra); n.save(O + f"/moc_game/tham_chieu/{ten}_nguc.png"); print(k, len(ra))
