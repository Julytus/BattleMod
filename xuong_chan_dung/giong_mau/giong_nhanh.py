"""Như giong_web.py nhưng chia câu cho nhiều trang nhân giọng trên Hugging Face làm cùng lúc. Trang nào hỏng hoặc hết lượt thì nghỉ, câu của nó giao cho trang khác.
python giong_mau/giong_nhanh.py <thư mục ra> [tên câu] ...   (không ghi tên: mọi câu còn thieu; bấm đúp tao_giong.bat cũng vậy)   TRANG=<tên trong BANG, cách nhau dấu phẩy>: chỉ dùng các trang này. SO=<số bản mỗi câu> (mặc định 1). SO_TRANG=1: làm câu đó ở mọi trang, tệp ra tên <câu>_<trang>, để nghe so.
higa, higb, omnb: không tính lượt, mỗi câu chừng 2 phút. Các trang còn lại chạy trên GPU chung, mỗi câu 10-15 giây nhưng khách chỉ được vài lượt mỗi ngày, tính chung; HOI=1 (hỏi mã Hugging Face lúc chạy, không hiện, không lưu) thì được nhiều hơn. Xong thì kiểm bằng chep_loi.py rồi gắn bằng gan_giong.py như cũ."""
import concurrent.futures as cf, getpass, json, queue, os, re, sys, time, uuid, subprocess, urllib.request
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import giong_web as g
# tên: (tên máy, hàm, cách xếp tham số từ (tệp mẫu, lời mẫu, câu cần đọc)). Cùng mô hình VoxCPM với các câu cũ đứng trước.
BANG = {
    "vox1": ("yelin201875-my-voxcpm-voice", "synthesize", lambda f, t, z: [z, f, t]),
    "vox2": ("papdrone22-aster-voxcpm", "generate", lambda f, t, z: [z, f, "", t]),
    "vox3": ("yeyee2609-voxcpm2", "generate_clone", lambda f, t, z: [f, t, z]),
    "omni": ("k2-fsa-omnivoice", "_clone_fn", lambda f, t, z: [z, "Auto", f, t, "", 32, 2.0, True, 1.0, None, True, True]),
    "index": ("indexteam-indextts-2-demo", "gen_single", lambda f, t, z: ["Same as the voice reference", f, z, None, .8, *[0.0] * 8, "", False, 120, True, .8, 30, .8, 0.0, 3, 10.0, 1500]),
    "higa": ("taf2023-higgs-audio-v3-tts", "synthesize", lambda f, t, z: [z, f, t, .7, .95, 50, 2048, -1]),
    "higb": ("iexploitableman-higgs-audio-v3-tts", "synthesize", lambda f, t, z: [z, f, t, .7, .95, 50, 2048, -1]),
    "omnb": ("yoshinishii-omnivoice-personal", "generate_clone", lambda f, t, z: [z, f, t, "Auto", 1.0, 0, 32, 2.0, True, True]),
    "qwen": ("multimodalart-qwen3-tts", "generate_voice_clone", lambda f, t, z: [f, t, z, "Chinese", False, "1.7B"]),
}
def tim(x): # đường dẫn âm thanh đầu tiên trong kết quả
    if isinstance(x, dict): return x["url"] if x.get("url") else next((u for v in x.values() if (u := tim(v))), None)
    if isinstance(x, list): return next((u for v in x if (u := tim(v))), None)
def goi(u, d=None, h={}, t=60): return urllib.request.urlopen(urllib.request.Request(u, d, {"User-Agent": "Mozilla/5.0", **g.MA, **h}), timeout=t)
def lam(trang, mau, zh, ra):
    may, ham, xep = BANG[trang]; B = f"https://{may}.hf.space/gradio_api"; b = uuid.uuid4().hex; p = uuid.uuid4().hex[:11]
    i = next(d["id"] for d in json.load(goi(B.replace("/gradio_api", "/config")))["dependencies"] if d.get("api_name") == ham)
    tep = json.load(goi(B + "/upload", f'--{b}\r\nContent-Disposition: form-data; name="files"; filename="mau.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + open(mau[0], "rb").read() + f"\r\n--{b}--\r\n".encode(), {"Content-Type": "multipart/form-data; boundary=" + b}))[0]
    goi(B + "/queue/join", json.dumps({"data": xep({"path": tep, "meta": {"_type": "gradio.FileData"}}, mau[1], zh), "fn_index": i, "session_hash": p}).encode(), {"Content-Type": "application/json"}).read()
    with goi(f"{B}/queue/data?session_hash={p}", t=100) as r:
        for l in r:
            l = l.decode().strip(); k = json.loads(l[5:]) if l.startswith("data:") else {}
            if k.get("msg") != "process_completed": continue
            o = k.get("output") or {}; u = tim(o.get("data"))
            if not k.get("success") or not u: raise RuntimeError(re.sub(r"<[^>]+>", "", str(o.get("error") or o))[:160])
            tho = ra + "_tho"; open(tho, "wb").write(goi(u).read()); break
        else: raise RuntimeError("trang không trả kết quả")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tho, "-ac", "1", "-ar", str(g.SR), ra + "_goc.wav"], check=True); os.remove(tho) # _goc.wav: gan_giong.py đọc tệp này
    x = g.sua(g.doc(ra + "_goc.wav")); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(g.SR), "-ac", "1", "-i", "-", "-b:a", "48k", ra + ".mp3"], input=x.astype("float32").tobytes(), check=True); return f"{len(x) / g.SR:.1f}s {g.cao(x):.0f} Hz"
if __name__ == "__main__":
    ra = sys.argv[1]; os.makedirs(ra, exist_ok=True); js = "\n".join(open(f, encoding="utf8").read() for f in g.tep_truyen()); cau = {t: z for t, z in re.findall(r"'(\w+)'\](?:, \w+: \d+)*, zh: '([^']*)'", js)} | {t: z for z, t in re.findall(r"zh: '([^']*)', thieu: '(\w+)'", js)}
    ten = sys.argv[2:] or [t for t in dict.fromkeys(re.findall(r"thieu: '(\w+)'", js)) if not os.path.exists(f"{ra}/{t}_0.mp3")] # không ghi tên: mọi câu còn thieu
    print("làm các câu:", ", ".join(ten) or "không còn câu nào thiếu", flush=True)
    if not ten: sys.exit()
    dung = os.environ["TRANG"].split(",") if os.environ.get("TRANG") else list(BANG); moi = bool(os.environ.get("SO_TRANG"))
    if os.environ.get("HOI") and (m := getpass.getpass("Dán mã Hugging Face rồi Enter (không hiện chữ): ").strip()): g.MA["Authorization"] = "Bearer " + m
    def mot(t, k, trang):
        d = time.time()
        try: print(f"{t}_{k}: {trang} {lam(trang, g.mau_cua(t), cau[t], f'{ra}/{t}_{k}')}, mất {time.time() - d:.0f}s", flush=True); return True
        except Exception as e: print(f"{t}_{k}: {trang} HỎNG {type(e).__name__} {str(e)[:110]}", flush=True)
    viec = queue.Queue(); [viec.put((t, k)) for t in ten for k in range(int(os.environ.get("SO", 1))) if not moi]
    def tho(trang):
        if moi: [mot(t, trang, trang) for t in ten]; return
        while True:
            try: v = viec.get_nowait()
            except queue.Empty: return
            if not mot(*v, trang): viec.put(v); return # trang hỏng thì nghỉ
    with cf.ThreadPoolExecutor(len(dung)) as ex: list(ex.map(tho, dung))
    if not viec.empty(): print("CÒN THIẾU:", *[f"{t}_{k}" for t, k in viec.queue])
