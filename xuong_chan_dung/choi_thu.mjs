// Mở cửa sổ game để tự tay chơi thử bản đang làm: node choi_thu.mjs. Kiếp mới, đã nhập tông, bật song_nguyet và Quỷ Cốc Dị Dung (lấy ở moc_game/sn_tam như thu54.sh).
// Save tạm nằm riêng trong moc_game/choi_thu, không đụng save thật; mở lại thì chơi tiếp. MOI=1 (hoặc bấm đúp choi_thu_moi.bat): bỏ kiếp thử cũ, bắt đầu lại. Đóng cửa sổ là máy chủ tự tắt. Cửa sổ này bỏ khoảng nghỉ giữa các cảnh để thử cho nhanh; CHO=1 thì chờ như người chơi thật. DOAN=<mã sự kiện> (choi_thu_mo1.bat): kiếp mới, coi như đã qua các cảnh trước và mở luôn cảnh ấy; các kiếp này lưu riêng theo từng đoạn. LINH_THACH=<số>: kiếp mới có sẵn chừng ấy linh thạch. AN=1: chạy ẩn với save riêng, báo số lớp hình rồi tự tắt, để kiểm chính tệp này.
import fs from 'node:fs'; import net from 'node:net'; import path from 'node:path'; import { spawn } from 'node:child_process';
const O = import.meta.dirname, TAM = path.join(O, 'moc_game/sn_tam/gop'), HO_SO = path.join(O, `moc_game/choi_thu${process.env.AN ? '_an' : ''}${process.env.DOAN ? '_' + process.env.DOAN : ''}`), sleep = (ms) => new Promise((k) => setTimeout(k, ms));
if (await new Promise((k) => { const s = net.connect(47150, '127.0.0.1', () => { s.destroy(); k(true); }).on('error', () => k(false)); })) { console.log('Cửa sổ thử cũ đang mở. Đóng nó rồi chạy lại.'); process.exit(1); }
// Bản mod và máy chủ hình riêng (cổng 47151), không chung với thu54.sh: chạy bài thử cùng lúc cũng không làm cửa sổ này mất hình.
const CONG_HINH = '47151', MODS = path.join(O, 'moc_game/choi_thu_hinh/mods'), NGUON = path.join(MODS, 'chan_dung/du_lieu.js');
fs.rmSync(MODS, { recursive: true, force: true }); fs.cpSync(path.join(TAM, 'mods/chan_dung'), path.join(MODS, 'chan_dung'), { recursive: true }); fs.cpSync(path.join(O, 'mods/song_nguyet'), path.join(MODS, 'song_nguyet'), { recursive: true });
const nguon = fs.readFileSync(NGUON, 'utf8'); if (!nguon.includes(':47123/')) throw new Error('du_lieu.js không còn trỏ về cổng 47123'); fs.writeFileSync(NGUON, nguon.replace(':47123/', `:${CONG_HINH}/`));
Object.assign(process.env, { APPDATA: path.join(O, 'moc_game/ban_game'), MODS, CONG_HINH, CONG: '47150' }); // cổng cố định để lần sau còn thấy save tạm
if (process.env.MOI) fs.rmSync(HO_SO, { recursive: true, force: true });
const MC = await (await import('./may_chu.mjs')).moMayChu(), hinh = spawn(process.execPath, [path.join(O, 'may_hinh.mjs'), path.join(TAM, 'du_lieu')], { stdio: 'ignore' });
const CDP = await new Promise((k) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const c = s.address().port; s.close(() => k(c)); }); });
const EXE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => fs.existsSync(x));
const p = spawn(EXE, [...(process.env.AN ? ['--headless=new', '--mute-audio'] : []), `--app=${MC.trang}`, `--user-data-dir=${HO_SO}`, `--remote-debugging-port=${CDP}`, '--no-first-run', '--no-default-browser-check', '--window-size=1600,940', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) MyriadFates/0.3.3 Chrome/140.0.0.0 Electron/38.0.0 Safari/537.36'], { stdio: 'ignore' });
const het = new Promise((k) => p.on('exit', k)); het.then(() => { hinh.kill(); MC.dong(); console.log('đã đóng cửa sổ thử'); process.exit(0); });
const doi = async (ten, f) => { for (const h = Date.now() + 60000; Date.now() < h; await sleep(200)) { const v = await Promise.resolve().then(f).catch(() => 0); if (v) return v; } throw new Error('Hết giờ: ' + ten); };
try {
  const t = await doi('cửa sổ', async () => (await (await fetch(`http://127.0.0.1:${CDP}/json`)).json()).find((x) => x.type === 'page' && x.url.startsWith(MC.trang)));
  const ws = new WebSocket(t.webSocketDebuggerUrl), cho = new Map(); let n = 0; await new Promise((k) => (ws.onopen = k)); ws.onmessage = (m) => { const d = JSON.parse(m.data); cho.get(d.id)?.(d); cho.delete(d.id); };
  const chay = async (f) => { const r = await new Promise((k) => { cho.set(++n, k); ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression: `(${f})()`, awaitPromise: true, returnByValue: true } })); }); if (r.error || r.result.exceptionDetails) throw new Error(r.error?.message ?? r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  await doi('trang', () => chay(() => document.readyState === 'complete' && location.protocol === 'http:'));
  await chay(process.env.CHO ? () => { delete localStorage['song_nguyet:bo_cho']; } : () => { localStorage['song_nguyet:bo_cho'] = 1; });
  const moi = await chay(() => { if (localStorage.choiThu) return false; localStorage.choiThu = 1; localStorage.lang = 'vi'; localStorage['tu-tien:mods'] = JSON.stringify({ order: [], enabled: { chan_dung: true, song_nguyet: true }, options: {} }); window.cu = 1; setTimeout(() => location.reload(), 0); return true; });
  if (moi) {
    await doi('nạp game', () => chay(() => { if (window.cu) return 0; [...document.querySelectorAll('button')].find((b) => /Vào game|Enter/i.test(b.textContent))?.click(); return window.tuTien?.phase === 'ready' && !!window.chanDung && !!window.songNguyet; }));
    await chay(async () => { await window.chanDung.sanSang; await window.tuTien.game.newRun({ difficulty: 'normal', seed: 'soi' }); }); await sleep(1500);
    await chay(() => { const t = window.tuTien, g = t.game, w = g.env.world, s = w.slots.find((s) => !s.an && w.info(s.id).diaDanh?.loai === 'tong_mon'); g.act((c) => { t.src['core/progress/tong_mon'].vaoTongMon(c, s.id); c.run.viTri = c.run.oNoi = s.id; t.src['core/world/suong'].moSuongQuanh(c); return 'khong_tick'; }); });
    await doi('cảnh 1.1', () => chay(() => document.querySelector('.sn-hop')?.dataset.canh === '1.1'));
    if (process.env.LINH_THACH) console.log('Linh thạch:', await chay(`() => { const g = window.tuTien.game; g.act((c) => { c.run.nhanVat.linhThach = ${Number(process.env.LINH_THACH)}; return 'khong_tick'; }); let co; g.act((c) => { co = c.run.nhanVat.linhThach; return 'khong_tick'; }); return co; }`));
    if (process.env.DOAN) { // coi như đã chọn nút đầu ở mọi cảnh đứng trước; IM_LANG=1: ở 2.2 đã im lặng cúi đầu; BO_CHAY=1: ở 4.1 đã chạy đi gọi người
      await chay(`() => { const S = window.songNguyet, g = window.tuTien.game; document.querySelector('.sn-dong')?.click(); const truoc = []; for (let k = S.truyen['${process.env.DOAN}'].sau; k; k = S.truyen[k].sau) truoc.unshift(k); for (const sk of truoc) g.modAction('song_nguyet', 'xong', { sk, chon: sk === '2.2' ? ${process.env.IM_LANG ? 1 : 0} : sk === '4.1' ? ${process.env.BO_CHAY ? 1 : 0} : 0 }); }`);
      await chay(async () => { await window.chanDung.sanSang; await window.taoHinh?.sanSang; await window.hinhTron?.sanSang; }); await sleep(800); await chay(`() => { window.songNguyet.moTruyen('${process.env.DOAN}'); }`); await doi('cảnh ' + process.env.DOAN, () => chay(`() => document.querySelector('.sn-hop:not(.khuat)')?.dataset.canh === '${process.env.DOAN}'`));
    }
  }
  const lop = await Promise.race([chay(async () => { for (let i = 0; i < 150 && !window.hinhTron; i++) await new Promise((k) => setTimeout(k, 200)); return `${await window.chanDung?.sanSang} lớp, ${await window.taoHinh?.sanSang.then(() => window.hinhTron?.sanSang).then(() => window.hinhTron?.ds.length)} hình trọn`; }), sleep(40000).then(() => 'KHÔNG TẢI ĐƯỢC HÌNH')]); console.log('Quỷ Cốc Dị Dung:', lop);
  ws.close(); console.log(moi ? `SẴN SÀNG: kiếp mới, cảnh ${process.env.DOAN ?? '1.1'} đang mở` : 'SẴN SÀNG: chơi tiếp kiếp thử cũ');
} catch (e) { console.log('LỖI', e.message); }
if (process.env.AN) p.kill();
await het;
