// Kịch bản: hộp thoại theo tùy chọn Kiểu viền của Quỷ Cốc Dị Dung, đủ bảy kiểu; mực vàng giữ kiểu riêng; khung và nút nằm gọn trong màn. DT=1: khổ điện thoại.
export default async ({ chay, chup, sleep, gui }) => {
  let hong = 0; const kiem = (t, ok, x) => { if (!ok) hong++; console.log(ok ? 'đạt' : 'HỎNG', t, ok ? '' : JSON.stringify(x)); };
  const doi = async (f, ms = 25000, ...a) => { for (const h = Date.now() + ms; Date.now() < h; await sleep(100)) { const v = await chay(f, ...a).catch(() => 0); if (v) return v; } };
  if (process.env.DT) await gui('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await chay(() => { const t = window.tuTien, g = t.game, w = g.env.world, s = w.slots.find((s) => !s.an && w.info(s.id).diaDanh?.loai === 'tong_mon'); g.act((c) => { t.src['core/progress/tong_mon'].vaoTongMon(c, s.id); c.run.viTri = c.run.oNoi = s.id; return 'khong_tick'; }); }); await sleep(2500);
  for (const k of ['muc_vang', 'may', 'dong', 'gam', 'bac', 'go', 'muc']) {
    await chay((k) => { const m = JSON.parse(localStorage['tu-tien:mods']); ((m.options ??= {}).chan_dung ??= {}).kieu_vien = k; localStorage['tu-tien:mods'] = JSON.stringify(m); window.cu = 1; setTimeout(() => location.reload(), 0); }, k); await sleep(1500);
    if (!(await doi(() => { if (window.cu) return 0; [...document.querySelectorAll('button')].find((b) => /Vào game|Enter/i.test(b.textContent))?.click(); return document.documentElement.classList.contains('qc-ao') && !!document.querySelector('.sn-hop.co-tranh .sn-tranh button'); }))) { kiem(`${k}: mở được cảnh`, false); continue; }
    await sleep(1200); await chup(`${k}_the`); const xem = (q) => chay((q) => { const e = document.querySelector(q), c = e && getComputedStyle(e), r = e?.getBoundingClientRect(); return e && { hinh: c.borderImageSource.match(/[a-z]+_[a-z]+(?=\.webp)/)?.[0] ?? null, gon: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight }; }, q); const ra = [await xem('.sn-tranh'), await xem('.sn-tranh-nut button')];
    for (let i = 0; i < 25; i++) { const co = await chay(() => { const h = document.querySelector('.sn-hop'), n = [...h.querySelectorAll('.sn-nut.chon button')]; if (n.length > 1) return 1; const t = [...h.querySelectorAll('.sn-tranh:not(.khuat) button')].at(-1); if (h.classList.contains('co-tranh')) t?.click(); else h.querySelector('.sn-khung').click(); return 0; }); if (co) break; await sleep(350); }
    await sleep(600); await chup(`${k}_hop`); ra.push(await xem('.sn-khung'), await xem('.sn-nut.chon button')); if (!process.env.DT) ra.push(await xem('.sn-nut.chon'));
    const can = k === 'muc_vang' ? [null, null, null, null, null] : [`khung_${k}`, `nut_${k}`, `khung_${k}`, `nut_${k}`, `khung_${k}`]; kiem(`${k}: đúng khung, đúng nút, gọn trong màn`, ra.every((x, i) => x && x.hinh === can[i] && x.gon), ra); await chay(() => document.querySelector('.sn-dong')?.click()); await sleep(400);
  }
  console.log(hong ? `HỎNG ${hong}` : 'TẤT CẢ ĐẠT');
};
