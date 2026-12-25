"""Tạo giọng nhân vật không cần tải mô hình: nhân giọng từ tuyet_dao_goc.wav qua trang VoxCPM của OpenBMB trên Hugging Face (không tính lượt theo ngày). TRANG=qwen: trang Qwen3-TTS như các câu cũ, mỗi ngày chỉ được vài lượt.
python giong_mau/giong_web.py <thư mục ra> <tên câu, vd td_2a> ...   (câu tiếng Trung đọc từ zh trong truyen/)
Mỗi câu 3 bản wav và mp3 đã cắt lặng, chỉnh độ to như cảnh 1.1; in độ dài và cao độ để so với giọng gốc. Lời dặn cách đọc dễ làm giọng trôi khỏi mẫu (thấy rõ ở Mộ trưởng lão): đặt MAU để mọi bản đều theo mẫu. Gửi giọng mẫu và lời ra ngoài: hỏi người dùng trước. Cần ffmpeg, numpy.
Không ghi tên câu: làm mọi câu còn thieu trong truyen/. SO=<số bản mỗi câu> (mặc định 3). HOI=1: hỏi mã Hugging Face lúc chạy để có thêm lượt; mã không hiện, không lưu. MAU=<tệp wav>|<lời tiếng Trung của tệp>: nhân từ một câu khác thay cho giọng gốc, để hai câu liền nhau cùng giọng điệu (mọi bản đều đọc theo mẫu). Bản nào cao độ lệch xa các câu cùng cảnh thì nghe lạc, đừng chọn. Hết lượt thì dừng ngay và báo phải chờ bao lâu."""
import concurrent.futures as cf, getpass, glob, json, os, re, subprocess, sys, time, urllib.error, urllib.request, uuid
import numpy as np
sys.stdout.reconfigure(encoding="utf-8"); O = os.path.dirname(os.path.abspath(__file__)); VOX = os.environ.get("TRANG") != "qwen"; B = f"https://{'openbmb-voxcpm-demo' if VOX else 'qwen-qwen3-tts'}.hf.space/gradio_api"; SR = 24000
T = "我叫慕雪瑶。山上风大，台阶也滑，你跟在我后面走，离我三步远，不要靠得太近。" # lời của tuyet_dao_goc.wav
MA = {}
class HetLuot(Exception): pass
def goi(u, d=None, h={}, t=60):
    for lan in range(6): # trang đông thì có lúc báo 502, 503: chờ rồi gọi lại, kẻo mất lượt đã xếp hàng
        try: return urllib.request.urlopen(urllib.request.Request(u, d, {"User-Agent": "Mozilla/5.0", **MA, **h}), timeout=t)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 502, 503, 504) or lan == 5: raise
            time.sleep(4 * (lan + 1))
def ham(): return next(d["id"] for d in json.load(goi(B.replace("/gradio_api", "/config")))["dependencies"] if d.get("api_name") == ("generate" if VOX else "generate_voice_clone"))
GOC = O + "/tuyet_dao_goc.wav"
if os.environ.get("MAU"): GOC, T = os.environ["MAU"].split("|")
def mau_cua(ten): # (tệp mẫu, lời của mẫu): câu <nhân vật>_... có <nhân vật>_goc.wav và .txt (tao_goc.py) thì nhân từ đó, không thì là Tuyết Dao
    f = f"{O}/{ten.split('_')[0]}_goc"; return (GOC, T) if os.environ.get("MAU") or not os.path.exists(f + ".wav") else (f + ".wav", open(f + ".txt", encoding="utf8").read().strip())
def gui_mau(GOC=GOC):
    b = uuid.uuid4().hex; d = f'--{b}\r\nContent-Disposition: form-data; name="files"; filename="mau.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + open(GOC, "rb").read() + f"\r\n--{b}--\r\n".encode()
    return json.load(goi(B + "/upload", d, {"Content-Type": "multipart/form-data; boundary=" + b}))[0]
def tao(mau, zh, ra, ta="", T=T): # đi qua hàng đợi, vì đường /call chỉ trả "None" khi lỗi
    f = mau and {"path": mau, "meta": {"_type": "gradio.FileData"}}; p = uuid.uuid4().hex[:11]; goi(B + "/queue/join", json.dumps({"data": [zh, ta, f, bool(f) and not ta, T if f and not ta else "", 2.0, False, False] if VOX else [f, T, zh, "Chinese", False, "1.7B"], "fn_index": ham(), "session_hash": p}).encode(), {"Content-Type": "application/json"}).read()
    with goi(f"{B}/queue/data?session_hash={p}", t=100) as r:
        for l in r:
            l = l.decode().strip(); k = json.loads(l[5:]) if l.startswith("data:") else {}
            if k.get("msg") != "process_completed": continue
            o = k.get("output") or {}; loi = str(o.get("error") or "")
            if "quota" in loi.lower(): raise HetLuot(loi)
            if not k.get("success") or not (o.get("data") or [None])[0]: raise RuntimeError(f"trang báo lỗi: {loi or o}")
            open(ra, "wb").write(goi(o["data"][0]["url"]).read()); return
    raise RuntimeError("trang không trả kết quả")
def doc(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "float32").copy()
def cao(x): # cao độ giữa (Hz), tự tương quan
    ds = []
    for i in range(0, len(x) - 1440, 480):
        k = x[i:i + 1440]; k = k - k.mean()
        if np.sqrt((k ** 2).mean()) < .02: continue
        a = np.correlate(k, k, "full")[1439:]; j = 48 + int(a[48:370].argmax()) # 65-500 Hz, đủ cho giọng nam trầm
        if a[j] > .5 * a[0]: ds.append(SR / j)
    return float(np.median(ds)) if ds else 0
def sua(x): # như nhan_giong.py
    to = np.abs(x) > .012; x = x[max(0, int(to.argmax() - .04 * SR)):min(len(x), int(len(x) - to[::-1].argmax() + .18 * SR))]; noi = x[np.abs(x) > .02]
    x = x * min(.075 / np.sqrt((noi ** 2).mean()), .9 / np.abs(x).max()); q = int(.02 * SR); x[:q] *= np.linspace(0, 1, q); q = int(.12 * SR); x[-q:] *= np.linspace(1, 0, q); return x
def tep_truyen(): return sorted(glob.glob(O + "/../mods/song_nguyet/truyen/*.js")) # cốt truyện, mỗi chương một tệp
if __name__ == "__main__":
    ra = sys.argv[1]; os.makedirs(ra, exist_ok=True); js = "\n".join(open(f, encoding="utf8").read() for f in tep_truyen()); cau = {t: z for t, z in re.findall(r"'(\w+)'\](?:, \w+: \d+)*, zh: '([^']*)'", js)} | {t: z for z, t in re.findall(r"zh: '([^']*)', thieu: '(\w+)'", js)}
    cach = dict(re.findall(r"thieu: '(\w+)', cach: '([^']*)'", js)) # lời dặn cách đọc; bản số lẻ đọc theo mẫu, không dặn, để so
    ten = sys.argv[2:] or re.findall(r"thieu: '(\w+)'", js); print("làm các câu:", ", ".join(ten), flush=True)
    if os.environ.get("HOI"):
        m = getpass.getpass("Dán mã Hugging Face rồi Enter (không hiện chữ; bỏ trống thì dùng lượt khách): ").strip()
        if m: MA.update({"Authorization": "Bearer " + m})
    mau = {m: gui_mau(m[0]) for m in {mau_cua(t) for t in ten}}
    for m in mau: print("giọng gốc:", os.path.basename(m[0]), round(cao(doc(m[0]))), "Hz", flush=True)
    def lam(v):
        t, k = v; f = f"{ra}/{t}_{k}"; g = time.time()
        try:
            m = mau_cua(t)
            for lan in range(12): # trang đông thì từ chối ngay ("busy"): chờ rồi xếp hàng lại
                if os.path.exists(f + "_goc.wav"): break
                try: tao(mau[m], cau[t], f + "_goc.wav", "" if k % 2 or os.environ.get("MAU") else cach.get(t, ""), m[1])
                except RuntimeError as e:
                    if "busy" not in str(e) or lan == 11: raise
                    time.sleep(20)
            x = sua(doc(f + "_goc.wav")); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "48k", f + ".mp3"], input=x.astype("float32").tobytes(), check=True)
            return f"{t}_{k} {len(x) / SR:.1f}s {cao(x):.0f} Hz, mất {time.time() - g:.0f}s"
        except HetLuot: raise
        except Exception as e: return f"{t}_{k} HỎNG {type(e).__name__} {str(e)[:300]}"
    try: # lần lượt từng câu, đủ mọi câu rồi mới làm bản thứ hai: hết lượt giữa chừng vẫn có nhiều câu nhất
        with cf.ThreadPoolExecutor(3 if VOX else 1) as ex: # VoxCPM xếp hàng chừng 3 phút mỗi câu; Qwen thì gọi hai luồng là bị từ chối
            for x in ex.map(lam, [(t, k) for k in range(int(os.environ.get("SO", 3))) for t in ten]): print(x, flush=True)
    except HetLuot as e: print("HẾT LƯỢT:", re.sub(r"<[^>]+>", "", str(e)))
