"""Lấy bản game mới nhất rồi kiểm mod trên đó: bấm cap_nhat_game.bat, hoặc python cap_nhat_game.py [--chi-tai] [cờ của kiem_game.py: --nhanh, --luu]
Tải đúng những tệp mà game tự tải khi cập nhật (so với bản gói trong app.asar), đối chiếu mã băm, cất ở moc_game/ban_game/. Không đụng %APPDATA%, save hay bản game bạn đang chơi.
Sau đó chạy kiem_game.py với APPDATA trỏ vào chỗ đó. Chạy thu_game.mjs trên bản này: đặt APPDATA=<xưởng>/moc_game/ban_game."""
import concurrent.futures as cf, hashlib, json, os, struct, subprocess, sys, time, urllib.parse, urllib.request
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); KHO = HERE + "/moc_game/ban_game"; PHU = KHO + "/tu-tien-desktop/game/active"
TRANG = os.environ.get("TUTIEN_UPDATE_ORIGIN") or "https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev" # DEFAULT_ORIGIN trong updater.js của game
bam = lambda b: hashlib.sha256(b).hexdigest()[:16]

def tai(duong):
    for lan in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(f"{TRANG}/{duong}", headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r: return r.read()
        except OSError:
            if lan == 2: raise
            time.sleep(2)

def goi_kem():
    """Danh sách tệp của bản game nằm trong resources/app.asar."""
    with open(HERE + "/../resources/app.asar", "rb") as f:
        d = f.read(16); cay = json.loads(f.read(struct.unpack("<I", d[12:])[0])); m = cay["files"]["dist"]["files"]["app-files.json"]
        f.seek(8 + struct.unpack("<I", d[4:8])[0] + int(m["offset"])); return json.loads(f.read(m["size"]))

def lay(r, ma):
    p = os.path.abspath(f"{PHU}/{r}")
    if not p.startswith(os.path.abspath(PHU) + os.sep): raise ValueError("đường dẫn lạ: " + r)
    if os.path.exists(p) and bam(open(p, "rb").read()) == ma: return 0
    b = tai(urllib.parse.quote(r) + "?v=" + ma)
    if bam(b) != ma: raise ValueError("sai mã băm: " + r)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p + ".part", "wb") as f: f.write(b)
    os.replace(p + ".part", p); return len(b)

if __name__ == "__main__":
    moi, goc = json.loads(tai(f"app-files.json?t={int(time.time())}")), goi_kem()
    if moi["time"] <= goc["time"]: moi = goc
    can = {r: v[0] for r, v in moi["files"].items() if goc["files"].get(r, [""])[0] != v[0]}
    os.makedirs(PHU, exist_ok=True); so = PHU + "/app-files.json"
    if os.path.exists(so): os.remove(so) # chỉ ghi lại khi đã đủ tệp
    with cf.ThreadPoolExecutor(6) as ex: n = sum(ex.map(lay, can, can.values()))
    for g, _, fs in os.walk(PHU): # tệp của bản cũ hơn
        for f in fs:
            if os.path.relpath(os.path.join(g, f), PHU).replace("\\", "/") not in can: os.remove(os.path.join(g, f))
    with open(so, "w", encoding="utf8") as f: json.dump(moi, f)
    print(f"bản game mới nhất: {moi['build']}, vừa tải {n / 2**20:.0f} MB")
    if "--chi-tai" not in sys.argv: sys.exit(subprocess.run([sys.executable, HERE + "/kiem_game.py", *sys.argv[1:]], env={**os.environ, "APPDATA": os.path.abspath(KHO)}).returncode)
