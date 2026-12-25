// Nơi hẹn của các cảnh có noi_o: vùng hoang lịch luyện (ll), tòa thành chương 2 (thanh).
import { duLieu, kiep, tt } from './chung.js';

/** Nơi lịch luyện: vùng hoang gần tông nhất đi bộ tới được, linh áp thấp cho người mới. Đã hẹn rồi thì giữ nơi đã hẹn. */
export const noiHen = (kieu) => (kieu === 'thanh' ? thanhGan() : noiLich());
/** Tòa thành của chương 2: thành gần tông nhất đã mở mây; không có thì trấn, cùng lắm mới tới kinh đô (kinh đô mà cả thành chết trong một đêm thì vô lý). Đã hẹn rồi thì giữ. */
function thanhGan() {
  const w = tt.game.env.world, d = duLieu(), tong = kiep()?.flags.mon_phai, co = (id) => w.slots.some((s) => s.id === id && !s.an); if (d?.thanh && co(d.thanh)) return d.thanh; if (!tong || !co(tong)) return undefined;
  const loai = (s) => w.info(s.id).diaDanh?.loai, ds = w.slots.filter((s) => s.id !== tong && !s.an && !w.cachNuoc(tong, s.id) && ['thanh', 'kinh_do', 'tran'].includes(loai(s))).sort((a, b) => w.distance(tong, a.id) - w.distance(tong, b.id)), mo = ds.filter((s) => tt.src['core/world/suong'].slotDaMo(tt.game.readCtx(), s.id)), tim = (x) => ['thanh', 'tran', 'kinh_do'].map((l) => x.find((s) => loai(s) === l)).find(Boolean);
  return (tim(mo) ?? tim(ds))?.id;
}
export function noiLich() {
  const w = tt.game.env.world, d = duLieu(), tong = kiep()?.flags.mon_phai, co = (id) => w.slots.some((s) => s.id === id && !s.an); if (d?.noi && co(d.noi)) return d.noi; if (!tong || !co(tong)) return undefined;
  const ds = w.slots.filter((s) => s.id !== tong && !s.an && !w.cachNuoc(tong, s.id) && w.info(s.id).diaDanh?.ten).sort((a, b) => w.distance(tong, a.id) - w.distance(tong, b.id)), daMo = ds.filter((s) => tt.src['core/world/suong'].slotDaMo(tt.game.readCtx(), s.id)), nhe = (daMo.length ? daMo : ds).filter((s) => s.cap_nen <= 1); // nơi còn mây phủ thì game không cho đi
  return (nhe.find((s) => w.info(s.id).diaDanh.hoang_da) ?? nhe[0] ?? daMo[0] ?? ds[0])?.id;
}
