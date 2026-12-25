"""Đóng gói bản phát hành Song Nguyệt: python cong_cu_song_nguyet/dong_goi.py [thư mục ra, mặc định gốc nhánh]
Ra song_nguyet.zip và ban.json (số bản, một dòng có gì mới ở moi.json, cỡ và mã băm của zip). Mod của người chơi đọc ban.json để tự cập nhật, nên HAI TỆP LUÔN ĐẨY CÙNG MỘT COMMIT.
Trước khi chạy: nâng version trong mods/song_nguyet/mod.yaml, viết lại moi.json. Đẩy xong chạy: python cong_cu_song_nguyet/dong_goi.py --da-phat (làm mới link dự phòng jsDelivr, ghi lại mã cảnh và mã nút đã phát)."""
import hashlib, json, os, re, subprocess, sys, urllib.request, zipfile
sys.stdout.reconfigure(encoding="utf-8")
X = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = X + "/mods/song_nguyet"; GOC = os.path.dirname(X)
kiem = lambda *c: subprocess.run(["node", X + "/kich_ban/kiem_ma.mjs", *c], check=True)
if "--da-phat" in sys.argv:
    kiem("--da-phat")
    for t in ("ban.json", "song_nguyet.zip"):
        with urllib.request.urlopen(f"https://purge.jsdelivr.net/gh/Julytus/Myriad-Fates-Mod@song-nguyet/{t}", timeout=30) as r: print("làm mới link dự phòng", t, json.load(r).get("status"))
    sys.exit()
kiem(); RA = os.path.abspath(sys.argv[1]) if sys.argv[1:] else GOC; os.makedirs(RA, exist_ok=True)
y = open(D + "/mod.yaml", encoding="utf8").read(); ban = re.search(r"^version: (\d+\.\d+\.\d+)$", y, re.M)[1]; ten = re.search(r"^name: (.*)$", y, re.M)[1].strip(); ta = re.search(r"^description: \|\n((?:  .*\n|\n)+)", y, re.M)[1]
if len(ten) > 40 or len(ta) > 2000: sys.exit(f"mod.yaml: tên {len(ten)}/40, mô tả {len(ta)}/2000 ký tự, phải rút ngắn")
moi = json.load(open(os.path.dirname(os.path.abspath(__file__)) + "/moi.json", encoding="utf8"))
if max(map(len, moi.values())) > 200: sys.exit("moi.json: mỗi thứ tiếng tối đa 200 chữ cái")
ds = sorted(os.path.relpath(os.path.join(g, f), D).replace("\\", "/") for g, _, fs in os.walk(D) for f in fs)
dung = set(subprocess.run(["node", X + "/cong_cu_song_nguyet/tieng_dung.mjs"], check=True, capture_output=True, encoding="utf8").stdout.split()) # giọng không bao giờ phát thì để lại ở xưởng, không gửi cho người chơi
thieu = [t for t in dung if f"tieng/{t}.mp3" not in ds]; bo = [f for f in ds if f.startswith("tieng/") and f[6:-4] not in dung]; ds = [f for f in ds if f not in bo]
if thieu: sys.exit("thiếu tệp giọng: " + " ".join(thieu))
print("bỏ khỏi gói", len(bo), "tệp giọng không phát,", round(sum(os.path.getsize(f"{D}/{f}") for f in bo) / 2**20, 2), "MB")
with zipfile.ZipFile(RA + "/song_nguyet.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in ds:
        i = zipfile.ZipInfo("song_nguyet/" + f, (2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED # giờ cố định: cùng nội dung thì cùng mã băm
        z.writestr(i, open(f"{D}/{f}", "rb").read())
b = open(RA + "/song_nguyet.zip", "rb").read()
with open(RA + "/ban.json", "w", encoding="utf8", newline="") as f: json.dump({"ban": ban, **moi, "goi": {"song_nguyet.zip": [len(b), hashlib.sha256(b).hexdigest()]}}, f, ensure_ascii=False, indent=1)
print("song_nguyet.zip", ban, round(len(b) / 2**20, 2), "MB,", len(ds), "tệp")
