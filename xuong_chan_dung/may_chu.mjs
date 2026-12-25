// Phục vụ game như vỏ Electron (gói trong app.asar, phủ bản game đã tự tải về ở %APPDATA%/tu-tien-desktop/game/active), cổng riêng, chỉ đọc. Nhờ vậy thử được đúng bản người chơi đang dùng mà không đụng game đang mở.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path';
const GAME = path.resolve(import.meta.dirname, '..'), PHU = path.join(process.env.APPDATA, 'tu-tien-desktop/game/active'), MODS = process.env.MODS ? path.resolve(process.env.MODS) : path.join(import.meta.dirname, 'mods') /* MODS=<thư mục mods khác>: so bản cũ với bản mới */;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
/** Cầu nối giả của vỏ (preload.js): không có nó thì game coi là bản web và không nạp mod. */
const CAU_NOI = `() => { const t = { info: async () => ({ shell: 2, enabled: false }), check: async () => ({ state: 'off' }), apply: async () => false, setAutoApply: async () => {}, bootOk: async () => {}, onStatus: () => () => {} }, k = 'thu-save:'; window.tuTienDesktop = { modsDir: async () => 'mods', openModsFolder: async () => {}, update: t, steam: { info: async () => ({ build: false }), unlock: async () => {} }, saves: { readAll: async () => Object.fromEntries(Object.keys(localStorage).filter((x) => x.startsWith(k)).map((x) => [x.slice(k.length), localStorage[x]])), write: (n, v) => { if (v == null) localStorage.removeItem(k + n); else localStorage[k + n] = v; return true; }, dir: async () => 'saves', openFolder: async () => {} } }; }`;
const liet = (d, t = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap((x) => (x.isDirectory() ? liet(path.join(d, x.name), `${t}${x.name}/`) : [t + x.name]));
export function moMayChu({ goc = false, save, dienThoai = false } = {}) {
  const fd = fs.openSync(path.join(GAME, 'resources/app.asar'), 'r'), d = Buffer.alloc(16); fs.readSync(fd, d, 0, 16, 0); const hb = Buffer.alloc(d.readUInt32LE(12)); fs.readSync(fd, hb, 0, hb.length, 16); const cay = JSON.parse(hb), nen = 8 + d.readUInt32LE(4);
  const trongGoi = (r) => { let n = cay.files.dist; for (const p of r.split('/')) n = n?.files?.[p]; if (!n || n.files) return; const b = Buffer.alloc(n.size); fs.readSync(fd, b, 0, n.size, nen + +n.offset); return b; };
  let phu = {}; if (!goc) try { const j = JSON.parse(fs.readFileSync(path.join(PHU, 'app-files.json'), 'utf8')); phu = j.files; console.log('bản game:', j.build); } catch { console.log('bản game: gốc trong gói'); }
  // save: thư mục bản sao save (đừng trỏ vào save thật); đọc như saves.js của vỏ, ghi thì chỉ giữ trong trang
  const ds = { 'tu-tien:meta': 'meta.vkt', 'tu-tien:run': 'run.vkt', 'tu-tien:meta:backup': 'backup/meta.vkt', 'tu-tien:run:backup': 'backup/run.vkt' }, luu = save && Object.assign(JSON.parse(fs.readFileSync(path.join(save, 'state.json'), 'utf8')), Object.fromEntries(Object.entries(ds).filter(([, f]) => fs.existsSync(path.join(save, f))).map(([k, f]) => [k, fs.readFileSync(path.join(save, f), 'utf8')])));
  const doc = (r) => (phu[r] && fs.existsSync(path.join(PHU, r)) ? fs.readFileSync(path.join(PHU, r)) : trongGoi(r));
  const sv = http.createServer((q, s) => {
    const r = decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html', gui = (b, m) => { s.writeHead(b ? 200 : 404, { 'content-type': m ?? MIME[path.extname(r)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); };
    if (globalThis.GIAU_MOD && r.startsWith('mods/')) return gui(r === 'mods/index.json' ? '[]' : undefined, MIME['.json']); // kịch bản bật cờ này để giả như thư mục mods trống: chỉ còn mod cài trong game
    if (dienThoai && r.startsWith('mods/')) return gui(); // app Android và web: mod nằm trong IndexedDB, không có đường dẫn /mods/
    if (process.env.ZIP && r.startsWith('mods/')) { // ZIP=<thư mục>: để nguyên tệp zip trong mods, không giải nén
      const ds = fs.readdirSync(process.env.ZIP).filter((x) => /^\w+\.zip$/.test(x)), ten = r.slice(5);
      return ten === 'index.json' ? gui(JSON.stringify(ds.map((name) => ({ name, kind: 'zip', source: 'install' }))), MIME['.json']) : gui(ds.includes(ten) ? fs.readFileSync(path.join(process.env.ZIP, ten)) : undefined);
    }
    if (r === 'mods/index.json') return gui(JSON.stringify(fs.readdirSync(MODS).map((name) => ({ name, kind: 'dir', source: 'install', files: liet(path.join(MODS, name)) }))), MIME['.json']);
    if (r.startsWith('mods/')) { const f = path.join(MODS, '..', r); return gui(f.startsWith(MODS) && fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : undefined); }
    if (/^(sw|workbox-[^/]*|registerSW)\.js$/.test(r)) return gui();
    if (r === 'index.html' && dienThoai) return gui(doc(r), MIME['.html']); // không có cầu nối của vỏ máy tính
    if (r === 'index.html') return gui(doc(r).toString('utf8').replace('<head>', `<head><script>(${CAU_NOI})();${luu ? `{ const s = ${JSON.stringify(luu)}; Object.assign(window.tuTienDesktop.saves, { readAll: async () => ({ ...s }), write: (k, v) => { if (v == null) delete s[k]; else s[k] = v; return true; } }); }` : ''}</script>`), MIME['.html']);
    gui(doc(r) ?? (path.extname(r) ? undefined : doc('index.html')), path.extname(r) ? undefined : MIME['.html']);
  });
  return new Promise((k) => sv.listen(+process.env.CONG || 0, '127.0.0.1', () => k({ trang: `http://127.0.0.1:${sv.address().port}/`, dong: () => { sv.close(); sv.closeAllConnections(); fs.closeSync(fd); } })));
}
