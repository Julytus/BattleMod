"""Kiểm mod sau khi game ra bản mới: bấm kiem_game.bat, hoặc python kiem_game.py [--luu] [--nhanh]
1. So chỗ mod dùng của game (hàm vá, hàm gọi, màn thay) với lần kiểm đạt trước: mất, đổi ruột, đổi phiên bản màn, dòng mới trong nhật ký API.
2. Chạy bản gộp trong game ẩn (đúng bản game đang cài, save tạm): các màn, trận, tranh địa điểm, Chỉ đường, chuột phải để lùi, bảng treo thưởng và kiểu bảng, 13 loại bí cảnh, và so mặt mọi người với mốc.
Đạt hết thì tự lưu làm mốc mới. --luu: lưu mốc dù có chỗ đổi (đã xem và thấy ổn). --nhanh: chỉ làm bước 1. Mốc ở moc_game/."""
import concurrent.futures as cf, glob, json, os, re, subprocess, sys, zipfile, shutil
sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__)); MOC = HERE + "/moc_game"; ANH = MOC + "/anh"; THU = MOC + "/thu"; GAME = os.environ["APPDATA"] + "/tu-tien-desktop/game/active"
CONG_HINH = os.environ.setdefault("CONG_HINH", "47123") # phiên khác đang thử thì đặt CONG_HINH khác, kẻo dùng nhầm máy chủ hình của nhau
PHAN = ("chan_dung", "tao_hinh", "hinh_tron", "dia_diem"); BAI = ("mat", "5", "8", "20", "31", "48", "49", "50", "52", "54", "nhac", "bang", "khien")

def cho_dung():
    """Mọi (tệp, hàm) của game mà mã mod nhắc tới."""
    ds, man = {}, {}
    for m in (*(f"mods/{p}" for p in PHAN), "gop"):
        for f in glob.glob(f"{HERE}/{m}/*.js"):
            s = open(f, encoding="utf8").read()
            for a, b in re.findall(r"(?:mod\.patch|\bva)\('([^']+)', *'(\w+)'", s): ds.setdefault((a, b), "vá")
            for a, b in re.findall(r"\.src\['([^']+)'\]\??\.(\w+)", s) + re.findall(r"\bcua\('([^']+)', *'(\w+)'\)", s) + re.findall(r"\bthem\('([^']+)', *'(\w+)'\)", s): ds.setdefault((a, b), "gọi")
            for ten, v in re.findall(r"replaceScreen\('(\w+)'.*?version: (\d+)", s): man[ten] = v
    return ds, man

def mat_mo(z):
    """surface.txt → {mục: [tên]}"""
    r, k = {}, ""
    for d in z.read("vi_du/docs/surface.txt").decode().splitlines():
        if d.startswith("## "): k = d[3:]; r[k] = []
        elif d and k: r[k].append(d)
    return r

def ban_game():
    with zipfile.ZipFile(GAME + "/mod/template.zip") as z:
        man = dict(re.findall(r"^\| `(\w+)` \| (\d+) \|", z.read("vi_du/docs/api/screens.md").decode(), re.M))
        return {"build": json.load(open(GAME + "/app-files.json", encoding="utf8"))["build"], "ham": {f"{a}:{b}": v["hash"] for a, fs in json.load(open(GAME + "/mod/patchable.json", encoding="utf8"))["files"].items() for b, v in fs.items()},
                "man": man, "mat": {k: v for k, v in mat_mo(z).items() if re.match(r"(TuTienApi|ModHandle|ModUi|Place|StatusCard|Combat|Character|Unit)", k)}, "api": [d[:400] for d in z.read("vi_du/docs/api-changes.md").decode().splitlines() if d.startswith("- ")]}

def dung_ban_thu():
    nguon = max(os.path.getmtime(f) for g in ("mods", "gop") for f in glob.glob(f"{HERE}/{g}/**", recursive=True) + [HERE + "/gop_mod.py"] if os.path.isfile(f))
    if os.path.exists(THU + "/xong") and os.path.getmtime(THU + "/xong") > nguon: return
    print("Đóng gói bản thử...", flush=True)
    subprocess.run([sys.executable, HERE + "/gop_mod.py", THU], env={**os.environ, "NGUON": f"http://127.0.0.1:{CONG_HINH}/"}, check=True, stdout=subprocess.DEVNULL)
    shutil.rmtree(THU + "/mods", ignore_errors=True); shutil.copytree(THU + "/pc", THU + "/mods"); open(THU + "/xong", "w").close() # máy chủ thử đòi thư mục tên mods

def chay(k):
    o = f"{ANH}/{k}"; shutil.rmtree(o, ignore_errors=True); os.makedirs(o)
    try: r = subprocess.run(["node", "thu_game.mjs", o, f"./kich_ban_{k}.mjs"], cwd=HERE, env={**os.environ, "WEB": "1", "MODS": THU + "/mods"}, capture_output=True, timeout=150); ma, s = r.returncode, (r.stdout + r.stderr).decode("utf8", "replace")
    except subprocess.TimeoutExpired as e: ma, s = 1, "quá giờ"
    if ma == 0 and (h := re.search(r"^HỎNG(?! \d+$).*", s, re.M)): ma, s = 1, s + "\nError: " + h[0] # bài tự chấm
    open(o + "/log.txt", "w", encoding="utf8").write(s); n = re.search(r"nhật ký: (\d+)(.*)", s, re.S)
    return k, open(f"{HERE}/kich_ban_{k}.mjs", encoding="utf8").readline()[3:].strip()[:70], None if ma == 0 and n and n[1] == "0" else (re.search(r"^Error: .*|^\w*Error.*", s, re.M) or n or [s[-200:]])[0][:400]

if __name__ == "__main__":
    os.makedirs(MOC, exist_ok=True); g = ban_game(); ds, man = cho_dung(); fm = MOC + "/moc.json"; cu = json.load(open(fm, encoding="utf8")) if os.path.exists(fm) else None; hong, xem = [], []
    print("Bản game:", g["build"], "| mốc:", cu["build"] if cu else "chưa có")
    for (a, b), kieu in sorted(ds.items()):
        k = f"{a}:{b}"
        if k not in g["ham"]:
            if not cu or k in cu["ham"]: (hong if kieu == "vá" else xem).append(f"{a} › {b}: game không còn hàm này (mod {kieu})")
        elif cu and cu["ham"].get(k) not in (None, g["ham"][k]): xem.append(f"{a} › {b}: ruột hàm đã đổi (mod {kieu})")
    for ten, v in man.items():
        if g["man"].get(ten) != v: hong.append(f"màn {ten}: mod viết cho phiên bản {v}, game đang là {g['man'].get(ten, 'không có')}, game sẽ hiện màn gốc")
    if cu:
        for k, v in cu["mat"].items():
            if mat := [x for x in v if x not in g["mat"].get(k, [])]: xem.append(f"API {k}: bỏ {', '.join(mat[:8])}")
        moi = [d for d in g["api"] if d not in cu["api"]]
        if moi: print(f"\nGame ghi {len(moi)} thay đổi mới về mod:"); [print("  " + d[:230]) for d in moi]
        them = [f"{k}: {', '.join(x)}" for k, v in g["mat"].items() if (x := [y for y in v if y not in cu["mat"].get(k, [])])]
        if them: print("\nHàm / dữ liệu mới có thể dùng:"); [print("  " + d[:230]) for d in them]
    if "--nhanh" not in sys.argv:
        dung_ban_thu(); mh = subprocess.Popen(["node", HERE + "/may_hinh.mjs", THU + "/du_lieu"]); print(f"\nChạy thử {len(BAI)} bài trong game ẩn, khoảng 2 phút...", flush=True)
        try:
            with cf.ThreadPoolExecutor(min(5, max(2, (os.cpu_count() or 4) // 2 - 1))) as ex: # mỗi bài một trình duyệt ẩn, chừng 1 GB
                for k, ten, loi in ex.map(chay, BAI): print(f"  {'HỎNG' if loi else 'đạt '} {k}: {ten}", flush=True); loi and hong.append(f"bài {k} ({ten}): {loi}")
        finally: mh.kill()
        fa, fb = MOC + "/mat.json", ANH + "/mat/mat.json"
        if os.path.exists(fb):
            b = json.load(open(fb, encoding="utf8"))
            if b["san"]["nguoi"] != 2 or b["san"]["song"] != 2: hong.append(f"sân đấu: {b['san']['nguoi']} người, {b['san']['song']} cử động (phải là 2 và 2)")
            if not b["chuThuocTinh"]: hong.append("màn Nhân vật dạng cuộn giấy không hiện")
            if not b["ta"]: hong.append("người chơi không có mặt ghép")
            if os.path.exists(fa):
                a = json.load(open(fa, encoding="utf8"))
                for k, ten in (("npc", "người"), ("dich", "địch")):
                    if khac := [i for i in a[k] if i in b[k] and a[k][i] != b[k][i]]: xem.append(f"mặt {ten} đổi so với mốc: {len(khac)} / {len(a[k])}, ví dụ {khac[0]}")
    print()
    for x in hong: print("HỎNG    ", x)
    for x in xem: print("XEM LẠI ", x)
    print("KẾT QUẢ:", "có chỗ hỏng, phải sửa mod" if hong else "mod vẫn chạy, có chỗ nên xem lại" if xem else "ổn, không phải làm gì", f"(ảnh chụp: {ANH})" if "--nhanh" not in sys.argv else "")
    if "--nhanh" not in sys.argv and not hong and (not xem or "--luu" in sys.argv):
        json.dump(g, open(fm, "w", encoding="utf8"), ensure_ascii=False); shutil.copy(ANH + "/mat/mat.json", MOC + "/mat.json"); print("Đã lưu mốc mới.")
    elif xem and not hong: print("Xem xong thấy ổn thì chạy: kiem_game.bat --luu")
    sys.exit(bool(hong))
