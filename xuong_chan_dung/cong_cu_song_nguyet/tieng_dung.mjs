// In tên các tệp giọng có lúc được phát (đi mọi nhánh chọn), để dong_goi.py bỏ tệp thừa khỏi gói cài: node cong_cu_song_nguyet/tieng_dung.mjs
// Tắt CHI_MO_DAU trong ma/chay_truyen.js thì câu nào cũng phát, gói tự có đủ tệp. Bản gốc của mọi giọng vẫn ở mods/song_nguyet/tieng/, đừng xóa.
import fs from 'node:fs'; const D = new URL('../mods/song_nguyet/', import.meta.url), { TRUYEN } = await import(new URL('truyen/index.js', D)), { LOI } = await import(new URL('truyen/loi_beta.js', D));
const moDau = /const CHI_MO_DAU = true;/.test(fs.readFileSync(new URL('ma/chay_truyen.js', D), 'utf8')), phat = new Set();
for (const b of Object.values(LOI).flatMap((a) => Object.values(a).flat())) for (const t of [...b.noi.map((y) => y[0]), ...b.dap.map((y) => y[1])]) if (t) phat.add(t);
/** vao: các khả năng về những ai đã lên tiếng trong cảnh; bước có điều kiện thì tính cả lúc không hiện. */
const di = (ds, vao) => ds.reduce((T, b) => {
  const ra = new Map(), them = (s) => ra.set([...s].sort().join(), s);
  for (const s of T) { if (b.neu || b.duoi || b.tu || b.da_hen) them(s); if (b.noi?.[2]) { if (!moDau || !s.has(b.noi[0])) phat.add(b.noi[2]); them(new Set([...s, b.noi[0]])); } else them(s); for (const n of b.hoi ?? []) for (const q of di(n.roi, [s])) them(q); }
  return [...ra.values()];
}, vao);
for (const S of Object.values(TRUYEN)) di(S.buoc, [new Set()]);
console.log([...phat].sort().join('\n'));
