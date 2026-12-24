"""Kiểm giọng có đọc đúng lời không: nhờ trang VoxCPM nghe tệp rồi chép ra chữ. python giong_mau/chep_loi.py <tệp wav hoặc mp3> ..."""
import concurrent.futures as cf, json, os, sys, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.dont_write_bytecode = True; import giong_web as g
fn = next(d["id"] for d in json.load(g.goi(g.B.replace("/gradio_api", "/config")))["dependencies"] if d.get("api_name") == "_run_asr_if_needed")
def nghe(f):
    try:
        b = uuid.uuid4().hex; d = f'--{b}\r\nContent-Disposition: form-data; name="files"; filename="{os.path.basename(f)}"\r\nContent-Type: audio/mpeg\r\n\r\n'.encode() + open(f, "rb").read() + f"\r\n--{b}--\r\n".encode()
        u = json.load(g.goi(g.B + "/upload", d, {"Content-Type": "multipart/form-data; boundary=" + b}))[0]; s = uuid.uuid4().hex[:11]
        g.goi(g.B + "/queue/join", json.dumps({"data": [True, {"path": u, "meta": {"_type": "gradio.FileData"}}], "fn_index": fn, "session_hash": s}).encode(), {"Content-Type": "application/json"}).read()
        with g.goi(f"{g.B}/queue/data?session_hash={s}", t=100) as r:
            for l in r:
                k = json.loads(l.decode()[5:]) if l.startswith(b"data:") else {}
                if k.get("msg") == "process_completed": return f, json.dumps(k.get("output", {}).get("data", k), ensure_ascii=False)[:300]
    except Exception as e: return f, "HỎNG " + repr(e)[:200]
with cf.ThreadPoolExecutor(3) as ex:
    for f, t in ex.map(nghe, sys.argv[1:]): print(os.path.basename(f), t, flush=True)
