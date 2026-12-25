// Khung đối thoại: hai người, hộp chữ, nút, thẻ tranh. Kiểu ở hop.css. Chỉ dựng và điều khiển khung; nội dung do chay_truyen.js, chay_beta.js đưa vào.
import { NGUOI } from '../truyen/nhan_vat.js';
import { aiCua, doi, duLieu, el, kiep, mod, tenTong, tongTruyen, tt } from './chung.js';
import { im } from './giong.js';
import { anhGoc, anhTa, congThuc, ctTa } from './hinh.js';
import { tenVat } from './tang.js';
import { noiHen } from './noi_hen.js';

export let hop; // khung đang mở
let canhNay; // cảnh đang mở, để người ấy mặc đúng áo của cảnh
export const datCanh = (sk) => { canhNay = sk; };
export function dien(cau) {
  const r = kiep(), d = duLieu(r), ta = r.nhanVat;
  const bien = { han: ta.gioiTinh === 'nu' ? 'muội ấy' : 'hắn', noi: d.truyen && cau.includes('{noi}') && tenTong(r, noiHen('ll')), thanh: d.truyen && cau.includes('{thanh}') && tenTong(r, noiHen('thanh')), ta: ta.ten, tong: tenTong(r, tongTruyen(r)) ?? 'bản tông', que: tenTong(r, d.que) ?? 'tông ta', cong_phap: (d.tang && tenVat(d.tang)) || 'Vô Danh Tâm Pháp' };
  return cau.replace(/\{(\w+)\}/g, (_, k) => bien[k] ?? '');
}
/** Đồng môn góp chuyện: người trẻ nhất đang ở tông của người chơi, không phải người của cốt truyện hay đối thủ. */
const KHACH = { dm: { chuc: 'Đồng môn', tim: () => dongMon() }, qs: { chuc: 'Quản sự', tim: () => dongMon(true) }, hau: { chuc: 'Người hầu', tim: () => undefined /* chỉ nghe tiếng: đệ tử nào đứng ra cũng ăn mặc quá sang */ } }; // người phụ, không có giọng
/** gia: người lớn tuổi nhất, làm quản sự. */
function dongMon(gia) {
  const r = kiep(), tong = tongTruyen(r), L = tt.src['core/character/npc_place'].npcLocation, c = tt.game.readCtx();
  return Object.entries(r.npc).filter(([id, n]) => n.song && !aiCua(id) && n.danhPhan !== 'doi_thu' && (!gia || !['ancestor', 'guardian', 'leader', 'vice_leader'].includes(n.factionRank)) && r.nam - n.namSinh >= 14 && L(c, n) === tong).sort((a, b) => (gia ? -1 : 1) * (b[1].namSinh - a[1].namSinh))[0]?.[0];
}
// Khung hình (đơn vị của dong.js). Máy tính: cả người, phần dưới khuất sau hộp chữ, áo tràn ra ngoài mép hộp. Điện thoại: cắt ngang đùi để mặt đủ to.
const CA = { x: 0, day: 0.35, cao: 9.15 }, NUA = { x: 0, day: 2.5, cao: 7 };
/** Dựng một hộp thoại trống: người chơi bên trái, người kia bên phải. Trả các hàm để cho từng bên nói, hỏi và đóng. */
/** Theo tùy chọn Kiểu viền của Quỷ Cốc Dị Dung: dựng thử một bảng và một nút của nó rồi chép đúng hình khung, hình nút đang dùng. Kiểu mực vàng không có hình khung thì giữ kiểu trong hop.css. */
function theoVien(goc) {
  if (!document.documentElement.classList.contains('qc-ao')) return;
  const nut = el('button'), bang = el('div', { className: 'hud-khung hud-popup' }), thu = el('div', { style: 'position:fixed;visibility:hidden;pointer-events:none' }, el('div', { className: 'hud-man' }, bang), el('div', { className: 'hud-cong-cu' }, nut)); document.body.append(thu);
  try {
    for (const [k, e] of [['khung', bang], ['nut', nut]]) { const c = getComputedStyle(e); if (!/url\(/.test(c.borderImageSource)) continue; goc.classList.add(`vien-${k}`); for (const [t, v] of Object.entries({ hinh: c.borderImageSource, cat: c.borderImageSlice, day: c.borderImageWidth, ra: c.borderImageOutset, nen: c.backgroundColor, chu: c.color })) goc.style.setProperty(`--v-${k}-${t}`, v); }
    goc.style.setProperty('--v-ho', `${parseFloat(getComputedStyle(bang).borderImageOutset) || 0}px`);
  } finally { thu.remove(); }
}
export function dungHop(ai, tenAi, ...chucAi) {
  const r = kiep(), loi = el('div', { className: 'sn-loi' }), nut = el('div', { className: 'sn-nut' });
  const the = (ben, ten, phu) => el('div', { className: `sn-ten ${ben}` }, el('b', { textContent: ten }), ...phu.filter(Boolean).map((x) => el('span', { textContent: x })));
  const oTa = el('div', { className: 'sn-hinh ta' }), oAi = el('div', { className: 'sn-hinh ai' }), dong = el('button', { type: 'button', className: 'sn-dong', textContent: '×', title: 'Đóng' });
  const khung = el('div', { className: 'sn-khung' }, the('ta', r.nhanVat.ten, [tenTong(r, r.flags.mon_phai)]), the('ai', tenAi, chucAi), loi, nut);
  const goc = hop = el('div', { className: 'sn-hop' }, el('div', { className: 'sn-san' }, oTa, oAi, khung), dong); goc.setAttribute('role', 'dialog'); goc.setAttribute('aria-label', tenAi); goc.dataset.noi = 'ai';
  goc.style.setProperty('--sn-mau', NGUOI[ai].mau);
  // Quỷ Cốc Dị Dung đang bật Bảng kiểu mực vàng: tên người nói nằm trên nét mực của mod ấy
  if (document.documentElement.classList.contains('qc-ao')) goc.style.setProperty('--sn-muc', `url("${window.chanDung.duong('dia_diem/hinh/muc.webp')}")`);
  theoVien(goc);
  const dungHinh = []; let vai = ai, xong = false, chon, cham, ketThuc; const het = new Promise((k) => { ketThuc = k; });
  const thoi = () => { if (xong) return; xong = true; chon?.(-1); cham?.(); im(); removeEventListener('keydown', phim, true); goc.classList.add('khuat'); setTimeout(() => { for (const f of dungHinh) f?.(); goc.remove(); if (hop === goc) hop = undefined; ketThuc(); }, 240); };
  const phim = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const ds = [...([...goc.querySelectorAll('.sn-tranh:not(.khuat) .sn-tranh-nut')].at(-1) ?? nut).children], b = ds[Number(e.key) - 1], tiep = e.key === 'Enter' || e.key === ' ';
    if (e.key !== 'Escape' && !b && !tiep) return;
    e.stopImmediatePropagation(); if (tiep && goc.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON') return; // để nút đang chọn tự nhận phím
    e.preventDefault(); if (e.repeat) return; if (e.key === 'Escape') thoi(); else if (b) b.click(); else if (cham) cham(); else if (ds.length === 1) ds[0].click();
  };
  dong.onclick = thoi; addEventListener('keydown', phim, true);
  for (const s of ['mousedown', 'pointerdown', 'wheel', 'contextmenu']) goc.addEventListener(s, (e) => e.stopPropagation()); // không lọt xuống bản đồ
  goc.addEventListener('click', (e) => { e.stopPropagation(); if (!e.target.closest('button')) cham?.(); }); // chạm đâu cũng đi tiếp; riêng thẻ tranh thì phải bấm đúng nút (Julytus chốt 25/12/2026)
  document.body.append(goc);
  const khungHinh = matchMedia('(min-width:701px) and (min-height:481px)').matches ? CA : NUA, cts = [ctTa(), congThuc(ai, undefined, canhNay)], ghep = cts.every(Boolean); if (!ghep) goc.classList.add('mat'); // hai bên cùng một kiểu hình
  const ve = (i, u) => {
    const o = i ? oAi : oTa; dungHinh[i]?.(); dungHinh[i] = undefined; o.replaceChildren(); if (ghep && !cts[i]) return;
    if (ghep) { const c = el('canvas'), a = el('img', { alt: '' }); a.style.display = 'none'; o.append(c, a); dungHinh[i] = window.chanDung.menu.chay(c, a, cts[i], khungHinh); }
    else if (u) o.append(el('img', { src: u, alt: '' }));
  };
  ve(0, ghep ? undefined : anhTa()); ve(1, ghep ? undefined : anhGoc(ai));
  if (ghep) { goc.dataset.hinh = cts[1]; goc.dataset.hinhTa = cts[0]; }
  const nutCua = (muc, k) => { nut.classList.toggle('chon', muc[0][1] !== 'tiep'); return muc.map(([chu, kieu], i) => el('button', { type: 'button', className: kieu ?? '', textContent: chu, onclick: () => k?.(i) })); };
  return {
    goc, het, thoi, xong: () => xong,
    /** Đổi người đứng bên phải: người phụ trong KHACH, còn lại là người của cốt truyện. */
    doiVai(k) {
      if (k === vai) return; vai = k; const kh = KHACH[k], id = kh ? kh.tim() : duLieu()[k], ten = kh ? kiep().npc[id]?.ten ?? kh.chuc : NGUOI[k].ten; cts[1] = congThuc(k, id, canhNay); goc.dataset.hinhAi = cts[1] ?? ""; ve(1, ghep ? undefined : anhGoc(k, id));
      goc.querySelector('.sn-ten.ai').replaceWith(the('ai', ten, kh ? (ten === kh.chuc ? [] : [kh.chuc]) : k === ai ? chucAi : [NGUOI[k].chuc, tenTong(kiep(), k === 'kt' ? kiep().npc[id]?.que : tongTruyen())])); goc.style.setProperty('--sn-mau', (NGUOI[k] ?? { mau: '#b8b09a' }).mau); goc.dataset.vai = k;
    },
    /** Giữ sẵn chỗ cho câu dài nhất và đủ các nút, để hộp không đổi cỡ giữa chừng làm hai người nhảy lên xuống. */
    giuCho(cau, muc) {
      loi.style.minHeight = nut.style.minHeight = ''; let a = 0, b = 0; for (const c of cau) { loi.textContent = c; a = Math.max(a, loi.offsetHeight); } for (const m of muc) { nut.replaceChildren(...nutCua(m)); if (getComputedStyle(nut).position !== 'absolute') b = Math.max(b, nut.offsetHeight); }
      loi.textContent = ''; nut.replaceChildren(); loi.style.minHeight = `${a}px`; nut.classList.remove('chon'); nut.style.minHeight = `${b}px`;
    },
    /** Hiện chữ dần; chạm thì hiện hết. */
    async noi(ben, cau) {
      nut.replaceChildren(); nut.classList.remove('chon'); goc.dataset.noi = ben; let het = matchMedia('(prefers-reduced-motion:reduce)').matches; cham = () => { het = true; };
      const hien = document.createTextNode(''), an = el('i', { textContent: cau }); loi.replaceChildren(hien, an); // phần chưa hiện vẫn chiếm chỗ để chữ không nhảy dòng
      for (let i = 1; i <= cau.length && !het && !xong; i++) { hien.data = cau.slice(0, i); an.textContent = cau.slice(i); await doi(/[,.…?!]/.test(cau[i - 1]) ? 110 : 22); }
      hien.data = cau; an.textContent = ''; cham = undefined;
    },
    /** Thẻ tranh dẫn truyện: tranh ở trên, lời kể ngắn và các nút ở dưới (chus); hai người khuất đi, đóng thẻ thì bước ra lại; noi: còn thẻ nữa ngay sau, giữ thẻ này tới khi thẻ sau phủ lên. Trả về nút đã bấm; truoc(i) chạy khi thẻ còn che màn. */
    async tranh(tep, ke, chus, truoc, noi) {
      im(); nut.replaceChildren(); loi.replaceChildren(); goc.classList.add('co-tranh');
      const a = el('img', { alt: '', src: mod.assetUrl(`tranh/${tep}.webp`) }); await Promise.race([a.decode().catch((e) => console.warn('[song_nguyet] không mở được tranh', tep, e.message)), doi(3000)]); if (xong) return;
      let k; const nuts = chus.map((c, i) => el('button', { type: 'button', textContent: c, onclick: () => k(i) })), t = el('div', { className: 'sn-tranh' }, a, el('div', { className: 'sn-tranh-chu' }, el('p', { textContent: ke }), el('div', { className: 'sn-tranh-nut' }, ...nuts))); const cu = [...goc.querySelectorAll('.sn-tranh')], donCu = () => { for (const x of cu) x.remove(); }; goc.append(t); setTimeout(donCu, 450); // bấm nhanh thì còn nhiều thẻ cũ: dọn hết, sót một thẻ là nó che màn mãi
      const i = await new Promise((x) => { k = chon = x; cham = undefined; }); if (!xong) truoc?.(i); if (noi && !xong) { for (const b of nuts) b.disabled = true; return i; } donCu(); t.classList.add('khuat'); if (xong) return -1; await doi(220); t.remove(); goc.classList.remove('co-tranh'); return i;
    },
    /** Người kia lặng lẽ bỏ đi: hình và tên mờ dần, hộp chữ để trống. */
    async di() { im(); nut.replaceChildren(); nut.classList.remove('chon'); loi.replaceChildren(); goc.dataset.noi = 'ai'; goc.classList.add('di'); await this.nghi(1300); },
    /** Nghỉ một nhịp, chạm thì bỏ qua. */
    nghi: (ms) => new Promise((k) => { const h = setTimeout(k, ms); cham = () => { clearTimeout(h); k(); }; }).then(() => { cham = undefined; }),
    /** muc: [chữ, kiểu nút]. chamDuoc: chạm đâu cũng tính là bấm nút đầu. */
    hoi: (muc, chamDuoc) => new Promise((k) => { chon = k; if (chamDuoc) cham = () => k(0); nut.replaceChildren(...nutCua(muc, k)); }).then((i) => { cham = undefined; return i; }),
  };
}
