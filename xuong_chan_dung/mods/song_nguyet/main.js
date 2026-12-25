// Tác giả: Julytus
// Hai nữ tu tìm đến khi người chơi gia nhập tông môn. Lời và tên tệp tiếng ở loi.js, tiếng ở tieng/.
// Không đổi luật: chỉ dùng addAction, sự kiện và patch trong hud/. Đừng thêm setBalance, addContent, modifier luật: Tỉ thí sẽ bị khóa.
// Kiếp mới có cốt truyện (truyen.js): run.modData.song_nguyet = { truyen: 1, td: id, mo: id, xong: { '1.1': nút đã chọn } }
// Kiếp bắt đầu từ bản beta 0.2 giữ hai người cũ: { suong: id, dao: id, da: { suong: 1, dao: 1 }, luot: { suong: n, dao: n } }
import { NGUOI, LOI } from './loi.js';
import { TRUYEN, DUOI } from './truyen.js';
import { dauNpc } from './dau.js';

const ID = 'song_nguyet', DAU_HIEU = '#cd=', DONG = 'song_nguyet:', THAM = 'Thăm Mộ Tuyết Dao'; // DONG: đầu mã của dòng mod thêm vào cột Trước mắt
let tt, mod;
const el = (ten, them, ...con) => { const e = Object.assign(document.createElement(ten), them); e.append(...con); return e; };
const kiep = () => { try { return tt.state()?.run; } catch { return undefined; } }; // trước pha ready game chưa cho hỏi
const duLieu = (r = kiep()) => r?.modData?.[ID];
const nguoi = (ai, r = kiep()) => { const id = duLieu(r)?.[ai], n = id && r.npc[id]; return n?.song ? n : undefined; };
const aiCua = (id) => { const d = duLieu(); return d && Object.keys(NGUOI).find((k) => d[k] === id); };
/** Người chơi đang ở trong đúng nơi người ấy đang ở. */
function coMat(ai) {
  const r = kiep(), n = nguoi(ai, r); if (!n || !r.oNoi) return false;
  try { return tt.src['core/character/npc_place'].npcLocation(tt.game.readCtx(), n) === r.oNoi; } catch (e) { console.warn('[song_nguyet] không hỏi được chỗ của NPC', e); return false; }
}
/** Gọi hành động của mod mà không làm mất dòng thông báo game đang hiện. */
const goi = (ten, a = {}) => tt.game.modAction(ID, ten, { ...a, thongBao: kiep()?.thongBao });
const giuThongBao = (ctx, a) => { if (a.thongBao !== undefined) ctx.run.thongBao = a.thongBao; return 'khong_tick'; };

// --- tạo hai người ---
/** Tông khác cùng phe, còn đứng, gần tông của người chơi. */
function tongKhac(ctx, F, slot, h) {
  const goc = ctx.world.info(slot).slot ?? ctx.world.slots.find((s) => s.id === slot), phe = F.allianceBloc(ctx, slot);
  const ds = ctx.world.slots.filter((s) => s.id !== slot && !s.an && ctx.world.info(s.id).diaDanh?.loai === 'tong_mon' && F.sectInfo(ctx, s.id)?.home === s.id && F.destroyedYear(ctx, F.canonKey(ctx, s.id)) === undefined && F.allianceBloc(ctx, s.id) === phe);
  if (goc) ds.sort((a, b) => Math.hypot(a.x - goc.x, a.y - goc.y) - Math.hypot(b.x - goc.x, b.y - goc.y));
  return ds[Math.floor(h.random() * Math.min(4, ds.length))]?.id;
}
function taoNguoi(ctx, h, F, ai, slot) {
  const info = F.sectInfo(ctx, slot), { ten, bac, gioi = 'nu', tuoi, tuChat } = NGUOI[ai], realm = Math.max(1, F.realmRange(info, bac)[0]);
  const id = h.createNpc({ realm, gender: gioi, place: slot, name: ten }), n = ctx.run.npc[id];
  const som = () => tt.src['core/character/npc'].npcMinAge(realm, n.phamChat, 0) + 1; // tuổi nhỏ nhất kịp tới tu vi này
  if (tuChat) { n.namSinh = ctx.run.nam - tuoi; n.phamChat = tuChat; } // 25 tuổi mà Trúc Cơ thì chỉ thiên kiêu mới kịp (npcMinAge: thiên kiêu 22, tư chất thường 56)
  else n.namSinh = ctx.run.nam - Math.max(tuoi ?? 18, som()); // game cho người của mod tuổi khá cao
  if (tuoi) n.menhDo = []; // người của cốt truyện: mệnh đồ rỗng thì game coi như nhân vật cố định, không tử nạn dọc đường, không tự đi xa
  if (!F.placeInFaction(ctx, id, slot, bac)) throw new Error(`không xếp được ${ten} vào tông`);
  return id;
}
function hanhGap(ctx, a, h) {
  const slot = ctx.run.flags.mon_phai;
  if (h.data()?.truyen && !h.data().mo && typeof slot === 'string') { h.setData({ ...JSON.parse(JSON.stringify(h.data())), mo: taoNguoi(ctx, h, tt.src['core/world/faction'], 'mo', slot) }); return giuThongBao(ctx, a); } // kiếp bắt đầu từ trước khi có Mộ trưởng lão
  if (h.data()?.suong || h.data()?.truyen || typeof slot !== 'string') return giuThongBao(ctx, a);
  const F = tt.src['core/world/faction'], d = { da: {}, luot: {} };
  if (!a.cu) { h.setData({ truyen: 1, td: taoNguoi(ctx, h, F, 'td', slot), mo: taoNguoi(ctx, h, F, 'mo', slot), xong: {} }); return giuThongBao(ctx, a); } // cu: chỉ bài thử dùng, để dựng lại kiếp của bản beta
  d.suong = taoNguoi(ctx, h, F, 'suong', slot);
  const khac = tongKhac(ctx, F, slot, h);
  if (khac) { d.dao = taoNguoi(ctx, h, F, 'dao', khac); d.que = khac; }
  h.setData(d);
  return giuThongBao(ctx, a);
}
/** Ghi đã nói cảnh nào: gap thì không lặp lại, chuyện thường thì lần sau đổi câu khác. */
function hanhNoi(ctx, a, h) {
  const d = JSON.parse(JSON.stringify(h.data() ?? {}));
  if (!d.suong) return giuThongBao(ctx, a);
  if (a.canh === 'gap') (d.da ??= {})[a.ai] = 1; else (d.luot ??= {})[a.ai] = (d.luot[a.ai] ?? 0) + 1;
  h.setData(d);
  return giuThongBao(ctx, a);
}

/** Ghi một sự kiện của cốt truyện đã qua, kèm nút đã chọn. */
function hanhXong(ctx, a, h) {
  const d = JSON.parse(JSON.stringify(h.data() ?? {}));
  if (d.truyen && TRUYEN[a.sk]) { (d.xong ??= {})[a.sk] = a.chon; (d.luc ??= {})[a.sk] ??= ctx.run.nam; if (a.noi) d[a.sk === 'LL1' ? 'noi' : 'thanh'] = a.noi;
    if (a.sk === '2.1' && !d.kt) { const F = tt.src['core/world/faction'], que = tongKhac(ctx, F, ctx.run.flags.mon_phai, h); if (que) d.kt = taoNguoi(ctx, h, F, 'kt', que); } // người của tông bên, gặp ở 2.2
    const kt = a.sk === '2.2' && ctx.run.npc[d.kt]; if (kt) kt.trip = { to: ctx.run.flags.mon_phai, until: ctx.run.nam + 1000, kind: 'viec' }; // sang ở biệt viện của tông người chơi, vẫn là người của tông bên
    h.setData(d); }
  return giuThongBao(ctx, a);
}

// --- giọng ---
// Web Audio thay cho thẻ audio: hộp thoại tự mở, không nằm trong cú chạm nào, mà iPhone chỉ cho phát khi âm thanh đã mở khóa ở một lần chạm trước đó.
const DUT = 0.06; // giây để câu cũ dứt hẳn trước khi câu mới cất lên
let ac, dangKeu, luotKeu = 0; const conVang = new Set(); // mọi câu chưa tắt hẳn, kể cả câu đang nhỏ dần
 const mauTieng = new Map();
const moKhoa = () => { try { ac ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { console.warn('[song_nguyet] máy không phát được tiếng', e); } };
const napTieng = (tep) => { if (!mauTieng.has(tep)) mauTieng.set(tep, fetch(mod.assetUrl(`tieng/${tep}.mp3`)).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch((e) => { mauTieng.delete(tep); throw e; })); return mauTieng.get(tep); };
/** Cất một câu, theo âm lượng hiệu ứng của game nhân với tùy chọn của mod. */
async function keu(tep) {
  if (mod.options.tieng === false) return;
  let g = {}; try { g = JSON.parse(localStorage.getItem('tu-tien.audio') ?? '{}') ?? {}; } catch { /* chưa có cài đặt thì dùng mặc định */ }
  const to = Math.min(1, (g.sfxOn === false ? 0 : typeof g.sfx === 'number' ? g.sfx : 1) * (Number(mod.options.am_luong ?? 45) / 100)); if (!(to > 0)) return;
  im(true); const luot = luotKeu; moKhoa(); if (!ac) return; window.songNguyet.tieng.push(tep); if (window.songNguyet.tieng.length > 20) window.songNguyet.tieng.shift();
  try {
    const mau = await napTieng(tep); if (luot !== luotKeu || ac.state !== 'running') return; // đã đóng hộp, hoặc chưa chạm vào trang lần nào
    const nguon = ac.createBufferSource(), ra = ac.createGain(); nguon.buffer = mau; ra.gain.value = to; nguon.connect(ra).connect(ac.destination);
    const vang = catHet(), cau = { tep, to, nguon, ra, luc: ac.currentTime }; conVang.add(cau); nguon.onended = () => conVang.delete(cau); nguon.start(vang ? ac.currentTime + DUT : 0);
    window.songNguyet.dangPhat = dangKeu = cau;
  } catch (e) { console.warn('[song_nguyet] không phát được giọng', tep, e.message); }
}
/** Dứt mọi câu còn vang trong DUT giây (nhỏ nhanh chứ không cắt phựt, kẻo có tiếng lụp bụp). Trả về có câu nào còn vang không. */
function catHet() {
  const t = ac?.currentTime; for (const a of conVang) { a.ra.gain.cancelScheduledValues(t); a.ra.gain.setTargetAtTime(0, t, DUT / 5); a.nguon.stop(t + DUT); }
  return conVang.size > 0;
}
/** Tắt câu đang nói. nhanh: sắp có câu khác, dứt ngay để hai câu không đè nhau; không thì nhỏ dần. */
function im(nhanh) {
  luotKeu++; const a = dangKeu; dangKeu = undefined; if (nhanh) { catHet(); return; } if (!a) return;
  a.ra.gain.setTargetAtTime(0, ac.currentTime, 0.12); a.nguon.stop(ac.currentTime + 0.7);
}

// --- hình ---
/** Công thức hình cả người nếu có mod Quỷ Cốc Dị Dung: hình trọn riêng, không có thì hình ghép của chính người ấy. */
const hinhRieng = {}, aoCua = (ai, canh) => NGUOI[ai].ao?.find((a) => (a.canh ? a.canh === canh : duLieu()?.xong?.[a.sau] !== undefined)) ?? NGUOI[ai], hinhTron = (ai, canh) => { const a = aoCua(ai, canh); return hinhRieng[a.rieng] ?? window.hinhTron?.ds?.find((x) => x.k === a.hinh)?.ct; };
let canhNay; // cảnh đang mở, để người ấy mặc đúng áo của cảnh
/** Giao hình riêng của mod (hinh/) cho Quỷ Cốc Dị Dung vẽ, như mods/hinh_tron vẫn làm. */
async function napHinhRieng() {
  for (let i = 0; !window.chanDung?.sanSang; i++) { if (i > 200) return; await doi(50); } // không có Quỷ Cốc Dị Dung thì thôi, dùng mặt của game
  const CD = window.chanDung; await CD.sanSang; if (!CD.menu?.themKho || !CD.themLop) return;
  for (const { hinh, rieng } of Object.values(NGUOI).flatMap((n) => [n, ...(n.ao ?? [])])) if (rieng) {
    const lay = async (f) => { const x = await fetch(mod.assetUrl(`hinh/${f}`)); if (!x.ok) throw new Error(`${f}: HTTP ${x.status}`); return x; }, [bang, kho] = await Promise.all([lay(`${rieng}.json`).then((x) => x.json()), lay(`${rieng}.bin`).then((x) => x.blob())]), [a, b, tu, dai] = bang.lop[hinh], p = hinh.split('/');
    CD.themLop(hinh, [a, b, tu, dai, 0, kho]); CD.menu.themKho(bang, kho); hinhRieng[rieng] = `${p[0]}~body.${p[2]}`;
  }
}
function congThuc(ai, id = duLieu()[ai], canh) {
  const C = window.chanDung, r = kiep(); if (!C?.menu?.chay) return;
  try { const rieng = NGUOI[ai] && hinhTron(ai, canh); if (rieng || !r.npc[id]) return rieng; return C.matNpc(id, r.npc[id]); } catch (e) { console.warn('[song_nguyet]', e); return undefined; }
}
function anhGoc(ai, id = duLieu()[ai]) {
  const r = kiep(), n = r.npc[id]; if (!n) return undefined; const c = tt.src['core/character/appearance'], tuoi = r.nam - n.namSinh;
  return tt.src['hud/art/combatArt'].npcFace(c.npcFaceKey(id, n), n.gioiTinh, c.npcFaceAge(n, tuoi), n.danhPhan, c.npcFaceGroup(n, tuoi), c.npcFaceTribe(tt.content, n))?.split('#')[0];
}

// --- hộp thoại ---
let hop; const hang = [];
const doi = (ms) => new Promise((k) => setTimeout(k, ms));
function tenTong(r, slot) { try { return tt.game.env.world.info(slot).diaDanh?.ten; } catch { return undefined; } }
function dien(cau) {
  const r = kiep(), d = duLieu(r), ta = r.nhanVat;
  const bien = { han: ta.gioiTinh === 'nu' ? 'muội ấy' : 'hắn', noi: d.truyen && cau.includes('{noi}') && tenTong(r, noiHen('ll')), thanh: d.truyen && cau.includes('{thanh}') && tenTong(r, noiHen('thanh')), ta: ta.ten, tong: tenTong(r, r.flags.mon_phai) ?? 'bản tông', que: tenTong(r, d.que) ?? 'tông ta' };
  return cau.replace(/\{(\w+)\}/g, (_, k) => bien[k] ?? '');
}
/** Đồng môn góp chuyện: người trẻ nhất đang ở tông của người chơi, không phải người của cốt truyện hay đối thủ. */
const KHACH = { dm: { chuc: 'Đồng môn', tim: () => dongMon() }, qs: { chuc: 'Quản sự', tim: () => dongMon(true) }, hau: { chuc: 'Người hầu', tim: () => undefined /* chỉ nghe tiếng: đệ tử nào đứng ra cũng ăn mặc quá sang */ } }; // người phụ, không có giọng
/** gia: người lớn tuổi nhất, làm quản sự. */
function dongMon(gia) {
  const r = kiep(), tong = r.flags.mon_phai, L = tt.src['core/character/npc_place'].npcLocation, c = tt.game.readCtx();
  return Object.entries(r.npc).filter(([id, n]) => n.song && !aiCua(id) && n.danhPhan !== 'doi_thu' && (!gia || !['ancestor', 'guardian', 'leader', 'vice_leader'].includes(n.factionRank)) && r.nam - n.namSinh >= 14 && L(c, n) === tong).sort((a, b) => (gia ? -1 : 1) * (b[1].namSinh - a[1].namSinh))[0]?.[0];
}
/** Người chơi: hình cả người nếu có Quỷ Cốc Dị Dung, không thì mặt của game. */
const ctTa = () => { try { return window.chanDung?.menu?.chay && window.chanDung.matTa(); } catch (e) { console.warn('[song_nguyet]', e); return undefined; } };
function anhTa() {
  const run = kiep(), nv = run.nhanVat;
  try { return tt.src['hud/art/combatArt'].playerPortrait(nv.canhGioi, nv.gioiTinh, tt.src['core/character/path'].styleOf(nv), { school: tt.src['core/character/playerSchool'].playerSchools({ run, content: tt.content }).combat, he: nv.linhCan.he })?.split('#')[0]; } catch (e) { console.warn('[song_nguyet]', e); return undefined; }
}
// Khung hình (đơn vị của dong.js). Máy tính: cả người, phần dưới khuất sau hộp chữ, áo tràn ra ngoài mép hộp. Điện thoại: cắt ngang đùi để mặt đủ to.
const CA = { x: 0, day: 0.35, cao: 9.15 }, NUA = { x: 0, day: 2.5, cao: 7 };
/** Dựng một hộp thoại trống: người chơi bên trái, người kia bên phải. Trả các hàm để cho từng bên nói, hỏi và đóng. */
function dungHop(ai, tenAi, ...chucAi) {
  const r = kiep(), loi = el('div', { className: 'sn-loi' }), nut = el('div', { className: 'sn-nut' });
  const the = (ben, ten, phu) => el('div', { className: `sn-ten ${ben}` }, el('b', { textContent: ten }), ...phu.filter(Boolean).map((x) => el('span', { textContent: x })));
  const oTa = el('div', { className: 'sn-hinh ta' }), oAi = el('div', { className: 'sn-hinh ai' }), dong = el('button', { type: 'button', className: 'sn-dong', textContent: '×', title: 'Đóng' });
  const khung = el('div', { className: 'sn-khung' }, the('ta', r.nhanVat.ten, [tenTong(r, r.flags.mon_phai)]), the('ai', tenAi, chucAi), loi, nut);
  const goc = hop = el('div', { className: 'sn-hop' }, el('div', { className: 'sn-san' }, oTa, oAi, khung), dong); goc.setAttribute('role', 'dialog'); goc.setAttribute('aria-label', tenAi); goc.dataset.noi = 'ai';
  goc.style.setProperty('--sn-mau', NGUOI[ai].mau);
  // Quỷ Cốc Dị Dung đang bật Bảng kiểu mực vàng: tên người nói nằm trên nét mực của mod ấy
  if (document.documentElement.classList.contains('qc-ao')) goc.style.setProperty('--sn-muc', `url("${window.chanDung.duong('dia_diem/hinh/muc.webp')}")`);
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
      goc.querySelector('.sn-ten.ai').replaceWith(the('ai', ten, kh ? (ten === kh.chuc ? [] : [kh.chuc]) : k === ai ? chucAi : [NGUOI[k].chuc, tenTong(kiep(), k === 'kt' ? kiep().npc[id]?.que : kiep().flags.mon_phai)])); goc.style.setProperty('--sn-mau', (NGUOI[k] ?? { mau: '#b8b09a' }).mau); goc.dataset.vai = k;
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
async function mo(ai, canh) {
  if (hop || !nguoi(ai)) return;
  const ds = LOI[ai][canh], bai = ds[(duLieu().luot?.[ai] ?? 0) % ds.length], r = kiep(), TIEP = [['Tiếp', 'tiep']], dap = bai.dap.map(([c]) => [dien(c)]);
  const tong = tenTong(r, ai === 'suong' ? tt.src['core/world/faction'].sectInfo({ run: r, world: tt.game.env.world }, nguoi(ai).que)?.home : duLieu(r).que);
  const h = dungHop(ai, NGUOI[ai].ten, ai === 'suong' ? 'Đại đệ tử' : 'Đệ tử', tong); h.goc.dataset.ai = ai; h.goc.dataset.canh = canh;
  h.giuCho([...bai.noi.map((x) => x[1]), ...bai.dap.flatMap((x) => [x[0], x[2]]).filter(Boolean)].map(dien), [TIEP, dap]);
  if (mod.options.tieng !== false) { moKhoa(); if (ac) for (const t of [...bai.noi.map((x) => x[0]), ...bai.dap.map((x) => x[1]).filter(Boolean)]) napTieng(t).catch(() => {}); } // nạp sẵn để tiếng cất lên cùng lúc với chữ
  goi('noi', { ai, canh }); // ghi ngay khi đã hiện: thoát game giữa chừng cũng không gặp lại cảnh cũ
  try {
    for (const [i, [tieng, cau]] of bai.noi.entries()) { keu(tieng); await h.noi('ai', dien(cau)); if (i < bai.noi.length - 1 && !h.xong()) await h.hoi(TIEP, true); if (h.xong()) return h.het; }
    const i = await h.hoi(dap); if (h.xong()) return h.het;
    im(); await h.noi('ta', dien(bai.dap[i][0])); await h.nghi(900); if (h.xong()) return h.het;
    if (!bai.dap[i][1]) { h.thoi(); return h.het; } // bỏ đi, không ai đáp
    keu(bai.dap[i][1]); await h.noi('ai', dien(bai.dap[i][2])); if (h.xong()) return h.het;
    await h.hoi(TIEP, true); h.thoi();
  } catch (e) { h.thoi(); throw e; }
  return h.het;
}

/** Nơi lịch luyện: vùng hoang gần tông nhất đi bộ tới được, linh áp thấp cho người mới. Đã hẹn rồi thì giữ nơi đã hẹn. */
const noiHen = (kieu) => (kieu === 'thanh' ? thanhGan() : noiLich());
/** Tòa thành của chương 2: thành gần tông nhất đã mở mây; không có thì trấn, cùng lắm mới tới kinh đô (kinh đô mà cả thành chết trong một đêm thì vô lý). Đã hẹn rồi thì giữ. */
function thanhGan() {
  const w = tt.game.env.world, d = duLieu(), tong = kiep()?.flags.mon_phai, co = (id) => w.slots.some((s) => s.id === id && !s.an); if (d?.thanh && co(d.thanh)) return d.thanh; if (!tong || !co(tong)) return undefined;
  const loai = (s) => w.info(s.id).diaDanh?.loai, ds = w.slots.filter((s) => s.id !== tong && !s.an && !w.cachNuoc(tong, s.id) && ['thanh', 'kinh_do', 'tran'].includes(loai(s))).sort((a, b) => w.distance(tong, a.id) - w.distance(tong, b.id)), mo = ds.filter((s) => tt.src['core/world/suong'].slotDaMo(tt.game.readCtx(), s.id)), tim = (x) => ['thanh', 'tran', 'kinh_do'].map((l) => x.find((s) => loai(s) === l)).find(Boolean);
  return (tim(mo) ?? tim(ds))?.id;
}
function noiLich() {
  const w = tt.game.env.world, d = duLieu(), tong = kiep()?.flags.mon_phai, co = (id) => w.slots.some((s) => s.id === id && !s.an); if (d?.noi && co(d.noi)) return d.noi; if (!tong || !co(tong)) return undefined;
  const ds = w.slots.filter((s) => s.id !== tong && !s.an && !w.cachNuoc(tong, s.id) && w.info(s.id).diaDanh?.ten).sort((a, b) => w.distance(tong, a.id) - w.distance(tong, b.id)), daMo = ds.filter((s) => tt.src['core/world/suong'].slotDaMo(tt.game.readCtx(), s.id)), nhe = (daMo.length ? daMo : ds).filter((s) => s.cap_nen <= 1); // nơi còn mây phủ thì game không cho đi
  return (nhe.find((s) => w.info(s.id).diaDanh.hoang_da) ?? nhe[0] ?? daMo[0] ?? ds[0])?.id;
}
/** Đang đứng đúng chỗ mở sự kiện này. */
const dungCho = (sk) => { const T = TRUYEN[sk]; return T.noi_o ? !!nguoi(T.ai) && !!kiep().oNoi && kiep().oNoi === noiHen(T.noi_o) : coMat(T.ai); };
/** Mọi người đang có chuyện ở nơi người chơi chưa vào, để bản đồ hiện dấu của từng người. Đứng ngay ngoài cổng thì vẫn hiện. */
function viecXa() {
  const r = kiep(), ra = []; if (r?.ketThuc) return ra;
  for (const [ai, sk] of dangViec()) {
    const slot = TRUYEN[sk].noi_o ? noiHen(TRUYEN[sk].noi_o) : tt.src['core/character/npc_place'].npcLocation(tt.game.readCtx(), nguoi(ai)); if (!slot || slot === r.oNoi) continue;
    const ct = congThuc(ai); ra.push({ slot, ten: NGUOI[ai].ten, khoa: ai + (ct ?? ''), anh: async () => { if (!ct) return [anhGoc(ai)]; await window.chanDung.sanSang; await window.hinhTron?.sanSang; return [await window.chanDung.layHinh(ct), [76, 46, 232]]; } }); // phần mặt trong ảnh ngực 384x480, như ghim.js của Quỷ Cốc Dị Dung
  }
  return ra;
}
/** Sự kiện kế tiếp của người này, mở bằng Trò chuyện: chưa qua, và sự kiện đứng trước đã xong. */
const keTiep = (ai) => { const x = duLieu()?.xong ?? {}; return Object.keys(TRUYEN).find((k) => TRUYEN[k].ai === ai && TRUYEN[k].sau && x[k] === undefined && !boQuaSk(k) && x[sauCua(k)] !== undefined && duNghi(k)); };
/** Sự kiện có điều kiện neu mà kiếp này không thỏa: không bao giờ mở; sự kiện đứng sau nối vào cái đứng trước nó. */
const boQuaSk = (k) => { const { neu } = TRUYEN[k], x = duLieu()?.xong ?? {}; return !!neu && x[neu[0]] !== undefined && x[neu[0]] !== neu[1]; }, sauCua = (k) => { let s = TRUYEN[k].sau; while (s && boQuaSk(s)) s = TRUYEN[s].sau; return s; };
/** Đã đủ khoảng nghỉ kể từ sự kiện đứng trước. Xong từ trước khi có khoảng nghỉ thì coi như đủ. localStorage['song_nguyet:bo_cho']: bỏ chờ, chỉ dùng khi thử. */
function duNghi(k) { const { nghi = 0 } = TRUYEN[k], sau = sauCua(k), luc = duLieu()?.luc?.[sau]; return !nghi || luc === undefined || kiep().nam >= luc + nghi - 1e-6 || !!localStorage.getItem('song_nguyet:bo_cho'); }
/** [người, sự kiện] đang chờ người chơi ở bất cứ đâu, kể cả 1.1 đã đóng giữa chừng. */
const dangViec = () => { const d = duLieu(); if (!d?.truyen) return []; return [...new Set(Object.values(TRUYEN).map((T) => T.ai))].map((ai) => [ai, d.xong?.['1.1'] === undefined ? '1.1' : keTiep(ai)]).filter(([ai, sk]) => sk && TRUYEN[sk].ai === ai && nguoi(ai)); };
/** Tới thăm Tuyết Dao lúc chưa có sự kiện: trước TD5 thì cửa khóa, sau đó thì bị đuổi, mỗi lần một câu. */
let lanDuoi = 0; const biDuoi = () => { const x = duLieu()?.xong ?? {}; return x.TD5 !== undefined && x['5.2'] === undefined; }, tham = () => (biDuoi() ? DUOI[lanDuoi++ % DUOI.length] : duLieu()?.xong?.['2.2'] !== undefined && duLieu().xong['5.2'] === undefined ? 'cua' : undefined);
/** Trong đó, việc mở được ngay chỗ người chơi đứng: hiện thành một dòng trong cột Trước mắt. */
const dangCho = () => dangViec().filter(([, sk]) => dungCho(sk));
/** Chạy một sự kiện của cốt truyện. Ghi lại khi đã chọn; đóng giữa chừng thì lần tới vào tông sẽ gặp lại từ đầu. */
async function moTruyen(sk) {
  const T = TRUYEN[sk], ai = T?.ai; if (hop || !nguoi(ai)) return;
  const phang = (ds) => ds.flatMap((b) => [b, ...(b.hoi ?? []).flatMap((n) => phang(n.roi))]), het = phang(T.buoc), TIEP = [['Tiếp', 'tiep']], hanhDong = (c) => c.startsWith('('), vaiCua = (ds) => ds.find((b) => b.noi)?.noi[0], hop1 = (b) => !b.neu || duLieu().xong?.[b.neu[0]] === b.neu[1];
  canhNay = sk; const h = dungHop(ai, NGUOI[ai].ten, NGUOI[ai].chuc, tenTong(kiep(), ai === 'kt' ? nguoi(ai).que : kiep().flags.mon_phai)); h.goc.dataset.ai = ai; h.goc.dataset.canh = sk; for (const k of ['vang', 'an']) if (T[k]) h.goc.classList.add(k); if (T.buoc[0].noi) h.doiVai(T.buoc[0].noi[0]);
  h.giuCho(het.flatMap((b) => [b.ta, b.noi?.[1], ...(b.tranh ? [] : b.hoi ?? []).map((n) => n.chu)]).filter(Boolean).map(dien), [TIEP, ...het.filter((b) => b.hoi && !b.tranh).map((b) => b.hoi.map((n) => [dien(n.chu)]))]);
  if (mod.options.tieng !== false) { moKhoa(); if (ac) for (const b of het) if (b.noi?.[2]) napTieng(b.noi[2]).catch(() => {}); }
  const chay = async (tatCa) => {
    const buoc = tatCa.filter(hop1);
    for (const [k, b] of buoc.entries()) {
      if (h.xong()) return;
      if (b.tranh) {
        let ds = b.hoi ?? [{ chu: b.nut, roi: [] }];
        for (;;) { // nút lai: nghe xong thì quay về thẻ, nút ấy không còn
          const i = await h.tranh(b.tranh, dien(b.ke), ds.map((n) => dien(n.chu)), (i) => h.doiVai(vaiCua(ds[i].roi) ?? vaiCua(buoc.slice(k + 1)) ?? h.goc.dataset.vai ?? ai), !b.hoi && !!buoc[k + 1]?.tranh); if (h.xong()) return;
          const n = ds[i]; if (b.ghi) { goi('xong', { sk, chon: b.hoi.indexOf(n) }); if (!hanhDong(n.chu)) { im(); await h.noi('ta', dien(n.chu)); await h.nghi(900); } } await chay(n.roi); if (!n.lai || h.xong()) break; ds = ds.filter((x) => x !== n);
        }
        continue;
      }
      if (b.hoi) {
        const i = await h.hoi(b.hoi.map((n) => [dien(n.chu)])); if (h.xong()) return; im(); if (!b.phu) goi('xong', { sk, chon: i, noi: sk === '2.1' ? noiHen('thanh') : undefined });
        if (!hanhDong(b.hoi[i].chu)) { await h.noi('ta', dien(b.hoi[i].chu)); await h.nghi(900); }
        await chay(b.hoi[i].roi); continue;
      }
      if (b.di) { await h.di(); continue; }
      h.goc.classList.toggle('tham', !!b.tham); if (b.noi) { h.doiVai(b.noi[0]); if (b.noi[2]) keu(b.noi[2]); else im(); await h.noi('ai', dien(b.noi[1])); } else { im(); await h.noi('ta', dien(b.ta)); }
      if (!h.xong() && (!buoc[k + 1]?.hoi || buoc[k + 1].tranh)) await h.hoi(TIEP, true); // câu cuối trước khi hỏi: các câu trả lời hiện luôn
    }
  };
  try { await chay(T.buoc); if (!h.xong() && !T.lap && !het.some((b) => b.hoi && (!b.tranh || b.ghi))) goi('xong', { sk, chon: 0, noi: sk === 'LL1' ? noiLich() : undefined }); } finally { h.thoi(); }
  return h.het;
}

// --- chọn lúc hiện ---
/** Chỉ hiện khi người chơi đang rảnh: không trận, không sự kiện, không bảng lớn nào mở. */
const ranh = (r) => r && !r.ketThuc && !r.active && !r.tran && !r.enc && !document.querySelector('.hud-man, .ppl-card-pop, .ui-auction, dialog[open]');
let hen = 0, dangChay = false, boQua; // boQua: vừa đóng truyện giữa chừng, chờ lần tới vào tông
const xet = (ms = 500) => { clearTimeout(hen); hen = setTimeout(() => chayHang().catch((e) => { console.error('[song_nguyet]', e); mod.log('Lỗi hộp thoại:', e.message); }), ms); };
async function chayHang() {
  if (dangChay || hop) return;
  const r = kiep(); if (!ranh(r)) { if (r && (canGap(r) || hang.some((x) => coMat(x[0])))) xet(1200); return; }
  dangChay = true;
  try {
    if (duLieu(r)?.truyen && !duLieu(r).mo && r.oNoi && r.oNoi === r.flags?.mon_phai) goi('gap');
    if (canGap(r)) {
      if (!duLieu(r)) goi('gap');
      if (duLieu()?.truyen) { await moTruyen('1.1'); boQua = duLieu()?.xong?.['1.1'] === undefined; return; }
      for (const ai of ['suong', 'dao']) if (duLieu()?.[ai] && !duLieu().da?.[ai] && nguoi(ai)) { while (!ranh(kiep())) { if (!kiep() || kiep().ketThuc) return; await doi(800); } await mo(ai, 'gap'); await doi(900); }
      hang.length = 0; return;
    }
    const i = hang.findIndex((x) => coMat(x[0])); if (i >= 0) await mo(...hang.splice(i, 1)[0]); // chưa tới chỗ người ấy thì để dành
  } finally { dangChay = false; if (hang.some((x) => coMat(x[0]))) xet(1500); }
}
/** Đang đứng trong tông của mình (không phải tông tự lập) mà chưa gặp đủ hai người. */
function canGap(r) {
  if (!r.oNoi || r.oNoi !== r.flags?.mon_phai) return false;
  const slot = r.flags?.mon_phai, d = r.modData?.[ID]; if (d?.truyen) return !boQua && d.xong?.['1.1'] === undefined && !!r.npc[d.td]?.song; if (d?.suong) return ['suong', 'dao'].some((ai) => d[ai] && !d.da?.[ai] && r.npc[d[ai]]?.song);
  return typeof slot === 'string' && !r.admin?.[slot];
}
const them = (ai, canh) => { if (mod.options.ghe_tham !== false && duLieu()?.da?.[ai] && !hang.some((x) => x[0] === ai)) { hang.push([ai, canh]); xet(1200); } };

function boot(a, b) {
  tt = a; mod = b; window.songNguyet = { mo, moTruyen, truyen: TRUYEN, coMat, hinhRieng, tieng: [], loi: LOI, url: (f) => mod.assetUrl(f) };
  mod.addAction('gap', hanhGap); mod.addAction('noi', hanhNoi); mod.addAction('xong', hanhXong);
  // Có hình trọn riêng thì mọi chỗ hiện mặt hai người (thẻ, Nhân mạch) dùng cùng hình với hộp thoại. Ảnh đã mang dấu của Quỷ Cốc Dị Dung thì mod ấy giữ nguyên.
  try {
    mod.patch('hud/place/placeGroups', 'activitiesOf', (goc) => (ds, loai) => { const cu = goc(ds, loai); if (loai !== 'su_kien') return cu; try { return [...dangCho().map(([ai, sk]) => ({ id: DONG + sk, ten: TRUYEN[sk].dong ?? `${NGUOI[ai].ten} có chuyện`, note: TRUYEN[sk].ten, loai })), ...cu, ...(biDuoi() && !keTiep('td') && coMat('td') ? [{ id: DONG + 'tham', ten: THAM, note: 'Cô không muốn gặp ai', loai: 'tham' /* khác su_kien thì game không gắn dấu "!": chỉ có chuyện mới thì mới giục */ }] : [])]; } catch (e) { console.warn('[song_nguyet] không thêm được dòng Trước mắt', e); return cu; } });
  } catch (e) { console.warn('[song_nguyet] không nối được vào cột Trước mắt, vẫn gặp được bằng Trò chuyện', e); }
  try {
    mod.patch('hud/art/combatArt', 'npcFace', (goc) => (id, ...con) => { const u = goc(id, ...con), ai = u && window.chanDung && aiCua(id), ct = ai && hinhTron(ai); return ct ? u.split('#')[0] + DAU_HIEU + ct : u; });
  } catch (e) { console.warn('[song_nguyet] không nối được vào ảnh NPC, thẻ người sẽ dùng mặt thường', e); }
}
function ready() {
  window.songNguyet.sanSang = napHinhRieng().catch((e) => console.warn('[song_nguyet] không nạp được hình riêng', e));
  try { window.songNguyet.dau = dauNpc(tt, viecXa); } catch (e) { console.warn('[song_nguyet] không thêm được dấu trên bản đồ', e); }
  // Dòng của mod không phải sự kiện của game: bấm (hoặc phím số) thì mở truyện, mọi dòng khác giữ nguyên đường cũ.
  const chon = tt.game.chooseActivity; tt.game.chooseActivity = function (id, ...con) { if (!String(id).startsWith(DONG)) return chon.call(this, id, ...con); const sk = String(id).slice(DONG.length); moTruyen(sk === 'tham' ? tham() : sk).catch((e) => console.error('[song_nguyet]', e)); };
  const css = el('style'); document.head.append(css); fetch(mod.assetUrl('hop.css')).then((x) => x.text()).then((x) => { css.textContent = x; }).catch((e) => mod.log('Không nạp được hop.css:', e.message)); // chép vào style: trong app tệp là blob không có kiểu, thẻ link sẽ bỏ qua
  tt.on('sectRankChange', ({ rank }) => { const cu = ready.bac; ready.bac = rank; if (cu !== undefined && rank > cu && nguoi('suong')?.que === kiep()?.flags.mon_phai) them('suong', 'thang'); xet(700); });
  tt.on('breakthrough', ({ success }) => { if (success) them('dao', 'dot_pha'); });
  // Tới tận nơi, bấm vào người ấy rồi bấm Trò chuyện như với mọi NPC: hảo cảm và số lần do game tính, mod chỉ mở khung này thay cho dòng chữ trong thẻ.
  tt.on('notice', ({ text, kind }) => {
    if (kind !== 'say' || hop) return; const ai = Object.keys(NGUOI).find((k) => text?.startsWith(`${NGUOI[k].ten}:`));
    if (ai && !LOI[ai]) { if (ai === 'td' && duLieu()?.xong?.['1.1'] === undefined && coMat(ai)) { boQua = false; xet(60); } else setTimeout(() => { const sk = !hop && !kiep()?.active && (keTiep(ai) ?? (ai === 'td' ? tham() : undefined)); if (sk && dungCho(sk)) moTruyen(sk).catch((e) => console.error('[song_nguyet]', e)); }, 60); return; } // người của cốt truyện: còn sự kiện thì mở, hết thì để câu của game
    if (ai) setTimeout(() => { if (!hop && !kiep()?.active && coMat(ai)) mo(ai, !duLieu().da?.[ai] ? 'gap' : nguoi(ai).haoCam < 0 && LOI[ai].ghet ? 'ghet' : nguoi(ai).haoCam >= 40 ? 'than' : 'chuyen').catch((e) => console.error('[song_nguyet]', e)); }, 60); // chờ game xong lượt của nó
  });
  for (const x of ['pointerup', 'touchend', 'keydown']) addEventListener(x, moKhoa, { capture: true, passive: true });
  let slot, noi; const soat = () => { const r = kiep(), s = r && `${r.seed}|${r.kiep}|${r.flags?.mon_phai}`; if (s !== slot) { slot = s; ready.bac = r?.tongMon?.capBac; hang.length = 0; if (r) xet(900); } if (r?.oNoi !== noi) { noi = r?.oNoi; boQua = false; if (noi) xet(900); } };
  // Màn nơi chốn của Quỷ Cốc Dị Dung gắn "!" cho mọi dòng Trước mắt: đánh dấu riêng dòng thăm để hop.css giấu đi.
  const danhDau = () => { for (const b of document.getElementsByClassName('truoc-mat')) b.toggleAttribute('data-sn-tham', b.textContent.includes(THAM)); }; new MutationObserver(danhDau).observe(document.body, { childList: true, subtree: true }); danhDau();
  tt.subscribe(soat); soat();
}
(window.tuTienMods ??= []).push({ id: ID, boot, ready });
