// HIỆU ỨNG TRONG TRẬN. Mã (burn, chill…) trùng mã của game thì chiêu lấy từ item tự dùng được.
//
// Khai báo được:
//   name, color        tên và màu trên thanh trạng thái
//   tint               nhuộm màu người đang dính
//   max                số tầng tối đa (mặc định 1)
//   dot: true          mất máu dần: ratio × uy × pháp lực, chia đều cho mỗi giây của một hiệp
//   stops: true        không cử động được. immune: số giây miễn khống chế sau đó
//   absorb: true       hút sát thương tới khi hết e.amount
//   ring: true         vẽ vòng quanh người
// Hàm (e = { stacks, ratio, amount, left, ... }):
//   taken(e)           nhân sát thương phải nhận
//   dealt(e)           nhân sát thương gây ra
//   speed(e)           nhân tốc độ chạy
//   onApply(u, e, api), onSecond(u, e, api), onFull(u, e, api) đủ tầng, onEnd(u, e, api)
//
// File này: hiệu ứng hại (mất máu dần, suy yếu). Khống chế: khong_che.js. Có lợi cho mình: ho_tro.js.

/** @type {Record<string, import('../../types').Effect>} */
export const EFFECTS = {
  burn: { name: 'Đốt', color: 0xc2401c, tint: 0xe39a78, dot: true },
  bleed: { name: 'Huyết', color: 0x9b1c1c, dot: true },
  sunder: { name: 'Phá giáp', color: 0x7d5a2a, max: 3, taken: (e) => 1 + e.ratio * e.stacks },
  chill: {
    name: 'Hàn khí', color: 0x2f7fa8, tint: 0x8fc0dc, max: 3,
    dealt: (e) => 1 - e.ratio * e.stacks,
    speed: (e) => 1 - 0.12 * e.stacks,
    onFull(u, e, api) { api.removeEffect(u, 'chill'); api.addEffect(u, { kind: 'freeze', seconds: 1 }); },
  },
};
