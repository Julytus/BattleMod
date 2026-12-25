// Kiểm nhanh mã của mod, không cần mở game: node kich_ban/kiem_ma.mjs [--da-phat: ghi lại cảnh và nút của bản vừa phát hành]. Tên dùng mà chưa nhập, tên nhập mà không dùng, tệp nhập vòng nhau (game không cho), tranh hoặc tiếng thiếu tệp hay không còn ai dùng.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import os from 'node:os';
const M = path.resolve(import.meta.dirname, '../mods/song_nguyet'), hong = [], tep = fs.readdirSync(M, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => f.replaceAll('\\', '/'));
const ma = Object.fromEntries(tep.map((f) => [f, fs.readFileSync(path.join(M, f), 'utf8')])), boChu = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{}()])\/\/.*$/gm, '$1').replace(/'(?:\\.|[^'\\\n])*'/g, "''").replace(/"(?:\\.|[^"\\\n])*"/g, '""');
const xuat = {}, nhap = {};
for (const f of tep) { // tên xuất, tên nhập của từng tệp
  xuat[f] = new Set([...boChu(ma[f]).matchAll(/^export (?:async )?(?:function|const|let) (\w+)(?:, (\w+);)?/gm)].flatMap((m) => [m[1], m[2]]).filter(Boolean));
  nhap[f] = [...ma[f].matchAll(/^(?:import|export) (?:\{([^}]+)\}|(\w+)) from '([^']+)'/gm)].map((m) => ({ ten: (m[1] ?? '').split(',').map((x) => x.trim()).filter(Boolean), tu: path.posix.join(path.posix.dirname(f), m[3]), lai: m[0].startsWith('export') }));
}
const cuaAi = {}; for (const f of tep) if (f.startsWith('ma/')) for (const t of xuat[f]) cuaAi[t] = f;
for (const f of tep) {
  const than = boChu(ma[f]).replace(/^import .*$/gm, ''), coTen = new Set(nhap[f].flatMap((x) => x.ten)), dung = (t) => new RegExp(`(?<![\\w$]|(?<!\\.\\.)\\.)${t}(?![\\w$])(?!\\s*:)`).test(than), khai = (t) => new RegExp(`(?:const|let|function|,) ${t}\\b(?: =|\\()|[(,{] ?${t} ?[),}=]`).test(than);
  for (const x of nhap[f]) { if (!ma[x.tu]) hong.push(`${f}: nhập từ tệp không có: ${x.tu}`); if (!x.lai) for (const t of x.ten) if (!dung(t)) hong.push(`${f}: nhập ${t} mà không dùng`); }
  for (const t of [...Object.keys(cuaAi), 'NGUOI', 'TRUYEN', 'LOI', 'DUOI']) if (cuaAi[t] !== f && !coTen.has(t) && dung(t) && !khai(t) && !(f.startsWith('truyen/') && !cuaAi[t])) hong.push(`${f}: dùng ${t} mà chưa nhập (ở ${cuaAi[t] ?? 'truyen/'})`);
}
const di = (f, duong) => { if (duong.includes(f)) { hong.push('nhập vòng: ' + [...duong, f].join(' → ')); return; } for (const x of nhap[f] ?? []) di(x.tu, [...duong, f]); }; di('main.js', []);
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'sn-')); // nạp thử các tệp dữ liệu
try {
  for (const f of tep) { fs.mkdirSync(path.dirname(path.join(tam, f)), { recursive: true }); fs.writeFileSync(path.join(tam, f), ma[f]); } fs.writeFileSync(path.join(tam, 'package.json'), '{"type":"module"}');
  globalThis.window = {}; await import(pathToFileURL(path.join(tam, 'main.js'))); if (!window.tuTienMods?.length) hong.push('main.js không ghi tên mod vào game');
  const { TRUYEN } = await import(pathToFileURL(path.join(tam, 'truyen/index.js'))), { NGUOI } = await import(pathToFileURL(path.join(tam, 'truyen/nhan_vat.js'))), { LOI } = await import(pathToFileURL(path.join(tam, 'truyen/loi_beta.js')));
  const phang = (ds) => ds.flatMap((b) => [b, ...(b.hoi ?? []).flatMap((n) => phang(n.roi))]), tranh = new Set(), tieng = new Set(), thieu = [], nut = {};
  for (const [k, T] of Object.entries(TRUYEN)) {
    if (T.sau && !TRUYEN[T.sau]) hong.push(`${k}: sau trỏ tới sự kiện không có: ${T.sau}`); if (T.sau && !T.nghi && !T.noi_o) hong.push(`${k}: thiếu nghi (giãn cách)`); if (!NGUOI[T.ai]) hong.push(`${k}: ai không có trong nhan_vat.js: ${T.ai}`);
    for (const b of phang(T.buoc)) if (b.hoi) { // mã nút: đủ, không trùng; lượt chọn phụ phải có tên để ghi
      const ma = b.hoi.map((n) => n.ma); if (ma.some((x) => !Number.isInteger(x)) || new Set(ma).size !== ma.length) hong.push(`${k}: nút thiếu ma hoặc trùng ma: ${b.hoi.map((n) => n.chu).join(' / ')}`);
      const phu = b.phu || (b.tranh && !b.ghi); if (!T.lap && phu && !b.nho) hong.push(`${k}: lượt chọn phụ thiếu nho`); if (!T.lap) (nut[phu ? `${k}.${b.nho}` : k] ??= {}), b.hoi.forEach((n) => { nut[phu ? `${k}.${b.nho}` : k][n.ma] = n.chu; });
    } if (!T.lap) nut[k] ??= {};
    for (const b of phang(T.buoc)) { if (b.tranh) tranh.add(b.tranh); if (b.noi?.[2]) tieng.add(b.noi[2]); if (b.thieu) thieu.push(b.thieu); }
  }
  const PHAT = path.join(import.meta.dirname, 'nut_da_phat.json'); // cảnh và nút của các bản đã phát: kiếp của người chơi đang giữ các mã này
  if (process.argv.includes('--da-phat')) fs.writeFileSync(PHAT, JSON.stringify(nut, null, 1) + '\n');
  else if (fs.existsSync(PHAT)) for (const [k, ds] of Object.entries(JSON.parse(fs.readFileSync(PHAT, 'utf8')))) { if (!nut[k]) hong.push(`cảnh đã phát hành mà bị bỏ hoặc đổi tên: ${k}`); else for (const m of Object.keys(ds)) if (!(m in nut[k])) hong.push(`${k}: nút đã phát hành mà bị bỏ hoặc đổi mã: ${m} ${ds[m]}`); }
  for (const c of Object.values(LOI)) for (const ds of Object.values(c)) for (const b of ds) for (const t of [...b.noi.map((x) => x[0]), ...b.dap.map((x) => x[1])]) if (t) tieng.add(t);
  for (const [thu, duoi, can] of [['tranh', '.webp', tranh], ['tieng', '.mp3', tieng]]) { const co = new Set(fs.readdirSync(path.join(M, thu)).map((x) => x.replace(duoi, ''))); for (const x of can) if (!co.has(x)) hong.push(`thiếu tệp ${thu}/${x}${duoi}`); const thua = [...co].filter((x) => !can.has(x)); if (thua.length) console.log(`${thu}/ không còn ai dùng:`, thua.join(' ')); }
  console.log(`${tep.length} tệp mã, ${Object.keys(TRUYEN).length} cảnh, ${tranh.size} tranh, ${tieng.size} câu tiếng`, thieu.length ? `| chờ giọng: ${thieu.join(' ')}` : '');
} finally { fs.rmSync(tam, { recursive: true, force: true }); }
for (const x of hong) console.log('HỎNG', x); console.log(hong.length ? `${hong.length} CHỖ HỎNG` : 'TẤT CẢ ĐẠT'); process.exit(hong.length ? 1 : 0);
