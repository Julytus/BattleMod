// Hành động ghi vào kiếp: tạo người, ghi cảnh đã qua. Chỉ ba hàm hanh... được sửa dữ liệu của kiếp, và chỉ trong modData.song_nguyet.
import { NGUOI } from '../truyen/nhan_vat.js';
import { TRUYEN } from '../truyen/index.js';
import { duLieu, giuThongBao, tongCon, tongTruyen, tt } from './chung.js';
import { boVaoTui, chonCongPhap } from './tang.js';

/** Tông khác cùng phe, còn đứng, gần tông slot, không phải tông người chơi đang theo. Không còn tông cùng phe thì lấy tông phe khác: thiếu Khuynh Thành là truyện kẹt. */
function tongKhac(ctx, F, slot, h) {
  const goc = ctx.world.info(slot).slot ?? ctx.world.slots.find((s) => s.id === slot), phe = F.allianceBloc(ctx, slot);
  const con = ctx.world.slots.filter((s) => s.id !== slot && s.id !== ctx.run.flags.mon_phai && !s.an && ctx.world.info(s.id).diaDanh?.loai === 'tong_mon' && F.sectInfo(ctx, s.id)?.home === s.id && F.destroyedYear(ctx, F.canonKey(ctx, s.id)) === undefined), cung = con.filter((s) => F.allianceBloc(ctx, s.id) === phe), ds = cung.length ? cung : con;
  if (goc) ds.sort((a, b) => Math.hypot(a.x - goc.x, a.y - goc.y) - Math.hypot(b.x - goc.x, b.y - goc.y));
  return ds[Math.floor(h.random() * Math.min(4, ds.length))]?.id;
}
function taoNguoi(ctx, h, F, ai, slot) {
  const info = F.sectInfo(ctx, slot), { ten, bac, gioi = 'nu', tuoi, tuChat, tuVi } = NGUOI[ai], theoChuc = Math.max(1, F.realmRange(info, bac)[0]), realm = tuChat ? tuVi[0] : Math.max(tuVi?.[0] ?? 1, theoChuc);
  const id = h.createNpc({ realm, gender: gioi, place: slot, name: ten }), n = ctx.run.npc[id];
  const som = () => tt.src['core/character/npc'].npcMinAge(realm, n.phamChat, 0) + 1; // tuổi nhỏ nhất kịp tới tu vi này
  if (tuChat) { n.namSinh = ctx.run.nam - tuoi; n.phamChat = tuChat; } // 25 tuổi mà Trúc Cơ thì chỉ thiên kiêu mới kịp (npcMinAge: thiên kiêu 22, tư chất thường 56)
  else n.namSinh = ctx.run.nam - Math.max(tuoi ?? 18, som()); // game cho người của mod tuổi khá cao
  if (tuVi && realm === tuVi[0]) n.tieuCanhGioi = tuVi[1];
  if (tuoi) n.menhDo = []; // người của cốt truyện: mệnh đồ rỗng thì game coi như nhân vật cố định, không tử nạn dọc đường, không tự đi xa
  if (!F.placeInFaction(ctx, id, slot, bac)) throw new Error(`không xếp được ${ten} vào tông`);
  return id;
}
export function hanhGap(ctx, a, h) {
  const slot = ctx.run.flags.mon_phai;
  if (h.data()?.truyen && typeof slot === 'string') { // chưa gặp Tuyết Dao mà đã sang tông khác: hai người ấy là người của tông mới. Gặp rồi thì họ ở yên tông cũ
    const F = tt.src['core/world/faction'], d = JSON.parse(JSON.stringify(h.data())), doi = d.xong?.['1.1'] === undefined; if (!doi && ctx.run.npc[d.mo]) return giuThongBao(ctx, a); const toi = doi ? slot : tongTruyen(ctx.run);
    for (const ai of ['td', 'mo']) { const n = ctx.run.npc[d[ai]]; if (!n || (doi && !n.song)) d[ai] = taoNguoi(ctx, h, F, ai, toi); else if (doi && n.que !== toi) { F.placeInFaction(ctx, d[ai], toi, NGUOI[ai].bac); n.que = n.home = n.noiGap = toi; } }
    d.tong = toi; h.setData(d); return giuThongBao(ctx, a);
  }
  if (h.data()?.suong || h.data()?.truyen || typeof slot !== 'string') return giuThongBao(ctx, a);
  const F = tt.src['core/world/faction'], d = { da: {}, luot: {} };
  if (!a.cu) { h.setData({ truyen: 1, tong: slot, td: taoNguoi(ctx, h, F, 'td', slot), mo: taoNguoi(ctx, h, F, 'mo', slot), xong: {} }); return giuThongBao(ctx, a); } // cu: chỉ bài thử dùng, để dựng lại kiếp của bản beta
  d.suong = taoNguoi(ctx, h, F, 'suong', slot);
  const khac = tongKhac(ctx, F, slot, h);
  if (khac) { d.dao = taoNguoi(ctx, h, F, 'dao', khac); d.que = khac; }
  h.setData(d);
  return giuThongBao(ctx, a);
}
/** Ghi đã nói cảnh nào: gap thì không lặp lại, chuyện thường thì lần sau đổi câu khác. */
export function hanhNoi(ctx, a, h) {
  const d = JSON.parse(JSON.stringify(h.data() ?? {}));
  if (!d.suong) return giuThongBao(ctx, a);
  if (a.canh === 'gap') (d.da ??= {})[a.ai] = 1; else (d.luot ??= {})[a.ai] = (d.luot[a.ai] ?? 0) + 1;
  h.setData(d);
  return giuThongBao(ctx, a);
}

/** Ghi một sự kiện của cốt truyện đã qua, kèm nút đã chọn. */
export function hanhXong(ctx, a, h) {
  const d = JSON.parse(JSON.stringify(h.data() ?? {}));
  if (d.truyen && TRUYEN[a.sk]) { (d.xong ??= {})[a.sk] = a.chon; (d.luc ??= {})[a.sk] ??= ctx.run.nam; if (a.sk === '1.1' && ctx.run.nhanVat.canhGioi < 2) d.hen = 1; /* cô đã hẹn chờ Trúc Cơ, LL1 nhắc lại */ if (a.noi) d[a.sk === 'LL1' ? 'noi' : 'thanh'] = a.noi;
    const tong = tongTruyen(ctx.run); if ((a.sk === '2.1' || a.sk === '2.2') && !ctx.run.npc[d.kt]) { const F = tt.src['core/world/faction'], que = tongKhac(ctx, F, tong, h); if (que) d.kt = taoNguoi(ctx, h, F, 'kt', que); } // người của tông bên, gặp ở 2.2
    const kt = a.sk === '2.2' && ctx.run.npc[d.kt]; if (kt) kt.trip = chuyenKhach({ ...ctx.run, modData: { song_nguyet: d } }); // sang ở biệt viện của tông Tuyết Dao, vẫn là người của tông bên
    if (a.sk === 'CT') { // chia tay: bà về lại tông của mình, để lại một cuốn công pháp. Tặng ngay khi ghi nút, đóng khung giữa chừng cũng không mất
      delete ctx.run.npc[d.kt]?.trip;
      if (!d.tang) try { const id = chonCongPhap(ctx, h); if (id) { boVaoTui(ctx, id); d.tang = id; } } catch (e) { console.warn('[song_nguyet] không tặng được công pháp', e); }
    }
    h.setData(d); }
  return giuThongBao(ctx, a);
}
/** Từ 2.2 tới CT, Khuynh Thành ở biệt viện của tông Tuyết Dao. Game có lúc tự xóa chuyến đi của bà (lâu ngày, thoát nạn): canCuu trả bà về chỗ. */
const laKhach = (r) => { const x = duLieu(r)?.xong ?? {}; return x['2.2'] !== undefined && x.CT === undefined; }, chuyenKhach = (r) => ({ to: tongTruyen(r), until: r.nam + 1000, kind: 'viec' });
/** Thọ còn lại. Người của cốt truyện chờ người chơi, dù họ bế quan cả trăm năm: gần cạn (dưới GAN_HET năm) thì mới thêm cho đủ THEM năm, bình thường thọ hiện như mọi người. */
const GAN_HET = 30, THEM = 100, thoCon = (r, n) => { try { return tt.src['core/character/npc_items'].npcLifespan(n) - (r.nam - n.namSinh); } catch { return Infinity; } };
const BAC = 4, so = (n) => n.canhGioi * BAC + (n.tieuCanhGioi ?? 0); // mỗi cảnh giới bốn tiểu cảnh giới, xếp thành một dãy số cho dễ so
/** Tu vi mỗi người phải có lúc này, chỉ lên không xuống (Julytus chốt 26/12/2026: theo cả thời gian lẫn người chơi).
 *  Thời gian: bảng tuổi của game (npcMinAge) theo tư chất từng người; Tuyết Dao xuất phát sớm hơn bảng nên giữ khoảng sớm ấy.
 *  Người chơi: Tuyết Dao luôn hơn một tiểu cảnh giới; sư phụ cô hơn cô một cảnh giới; Khuynh Thành hơn sư phụ cô một tiểu cảnh giới. Không ai vượt cảnh giới cao nhất của game. */
export function mucTuVi(r) {
  const d = r.modData.song_nguyet, ra = {}; let tuoiCua, tran = 1; try { tuoiCua = tt.src['core/character/npc'].npcMinAge; const cua = tt.src['core/kernel/realms'].canhGioi; while (tran < 30 && cua(tran + 1).id !== cua(tran).id) tran++; /* hỏi quá mức thì game trả về cảnh giới cao nhất */ } catch { return ra; } const dinh = tran * BAC + BAC - 1; if (!tuoiCua) return ra;
  let truoc = so(r.nhanVat) + 1;
  for (const k of ['td', 'mo', 'kt']) {
    const n = r.npc[d[k]], [cg, tieu] = NGUOI[k].tuVi, som = NGUOI[k].tuChat ? tuoiCua(cg, NGUOI[k].tuChat, tieu) - NGUOI[k].tuoi : 0; let muc = Math.max(cg * BAC + tieu, truoc, n ? so(n) : 0);
    if (n) while (muc < dinh && tuoiCua(Math.floor((muc + 1) / BAC), n.phamChat, (muc + 1) % BAC) <= r.nam - n.namSinh + som) muc++;
    ra[k] = Math.min(muc, dinh); truoc = k === 'td' ? (Math.floor(ra[k] / BAC) + 1) * BAC : ra[k] + 1;
  }
  return ra;
}
const yeu = (r, k, n) => so(n) < (mucTuVi(r)[k] ?? 0);
/** Số liệu cần chỉnh: thọ sắp cạn, thọ cộng thừa của bản 0.3.0 và 0.3.1 (đúng 2000), tu vi thấp hơn mức của cốt truyện. */
const lech = (r, k, n) => n.extraLifespan === 2000 || yeu(r, k, n) || thoCon(r, n) < GAN_HET;
function chinh(r, k, n) {
  if (n.extraLifespan === 2000) delete n.extraLifespan;
  if (yeu(r, k, n)) { const m = mucTuVi(r)[k]; n.canhGioi = Math.floor(m / BAC); n.tieuCanhGioi = m % BAC; n.tuVi = 0; }
  const con = thoCon(r, n); if (con < GAN_HET) n.extraLifespan = Math.ceil((n.extraLifespan ?? 0) + THEM - con);
}
/** Người của cốt truyện mất vì tai nạn của game (bí cảnh của tông mười phần chết một, tông đánh nhau...) thì coi như thoát nạn: không có họ thì truyện kẹt mãi. Người chơi tự tay giết, hoặc tông đã bị diệt, thì để yên. */
export const canCuu = (r) => { const d = r?.modData?.song_nguyet; return d?.truyen ? ['td', 'mo', 'kt'].filter((k) => { const n = r.npc[d[k]]; return n && !n.biGiet && (!n.song || lech(r, k, n) || (k === 'kt' && laKhach(r) && n.trip?.to !== tongTruyen(r))); }) : []; };
export function hanhCuu(ctx, a, h) {
  if (!tongCon(ctx)) return giuThongBao(ctx, a);
  const F = tt.src['core/world/faction'], d = h.data();
  for (const ai of canCuu(ctx.run)) {
    const id = d[ai], n = ctx.run.npc[id], nam = n.namMat; chinh(ctx.run, ai, n); if (n.song) { if (ai === 'kt' && laKhach(ctx.run)) n.trip = chuyenKhach(ctx.run); continue; } n.song = true; delete n.namMat; delete n.deathCause; delete n.killedBy; if (n.annals) n.annals = n.annals.filter((x) => x.kind !== 'chet');
    if (Array.isArray(ctx.run.sectNews)) ctx.run.sectNews = ctx.run.sectNews.filter((x) => x.who !== id || x.year !== Math.floor(nam)); // tin báo tử không còn đúng
    const { noiGap } = n; F.placeInFaction(ctx, id, n.que, NGUOI[ai].bac); n.noiGap = noiGap ?? n.que; if (ai === 'kt' && laKhach(ctx.run)) n.trip = chuyenKhach(ctx.run);
  }
  return giuThongBao(ctx, a);
}
/** Ghi lượt chọn phụ (phu, thẻ có nút lai): d.phu['<cảnh>.<nho>'] = [mã các nút đã bấm]. Không quyết định tiến trình, để các chương sau nhắc lại được. */
export function hanhPhu(ctx, a, h) {
  const d = JSON.parse(JSON.stringify(h.data() ?? {})); if (!d.truyen || !TRUYEN[a.sk] || !a.nho) return giuThongBao(ctx, a);
  const k = `${a.sk}.${a.nho}`, cu = a.them ? d.phu?.[k] ?? [] : []; (d.phu ??= {})[k] = [...new Set([...cu, a.ma])]; h.setData(d);
  return giuThongBao(ctx, a);
}
