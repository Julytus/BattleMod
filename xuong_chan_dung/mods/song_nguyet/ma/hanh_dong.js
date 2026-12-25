// Hành động ghi vào kiếp: tạo người, ghi cảnh đã qua. Chỉ ba hàm hanh... được sửa dữ liệu của kiếp, và chỉ trong modData.song_nguyet.
import { NGUOI } from '../truyen/nhan_vat.js';
import { TRUYEN } from '../truyen/index.js';
import { giuThongBao, tt } from './chung.js';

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
export function hanhGap(ctx, a, h) {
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
    if (a.sk === '2.1' && !d.kt) { const F = tt.src['core/world/faction'], que = tongKhac(ctx, F, ctx.run.flags.mon_phai, h); if (que) d.kt = taoNguoi(ctx, h, F, 'kt', que); } // người của tông bên, gặp ở 2.2
    const kt = a.sk === '2.2' && ctx.run.npc[d.kt]; if (kt) kt.trip = { to: ctx.run.flags.mon_phai, until: ctx.run.nam + 1000, kind: 'viec' }; // sang ở biệt viện của tông người chơi, vẫn là người của tông bên
    if (a.sk === 'CT') delete ctx.run.npc[d.kt]?.trip; // chia tay: bà về lại tông của mình
    h.setData(d); }
  return giuThongBao(ctx, a);
}
