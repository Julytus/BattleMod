// Trận thử theo luật thật của game, chỉ có ở bản dev: nhân vật đang chơi gặp địch cùng cảnh giới, hạng chọn sẵn.
// Dựng trên bản sao và không ghi gì vào kiếp: không thưởng, không thương thế, không mất đồ.

/** muc: hạng của game. loai: 'tu_si' thì chỉ lấy tu sĩ, bỏ trống thì loại nào cũng được. */
export const TRIALS = [
  { name: 'Thường', muc: 'thuong', count: 1 }, { name: 'Thường ×4', muc: 'thuong', count: 4 }, { name: 'Tinh anh', muc: 'tinh_anh', count: 1 }, { name: 'Tinh anh ×2', muc: 'tinh_anh', count: 2 },
  { name: 'Boss', muc: 'boss', count: 1 }, { name: 'Tu sĩ tinh anh', muc: 'tinh_anh', count: 1, loai: 'tu_si' }, { name: 'Tu sĩ boss', muc: 'boss', count: 1, loai: 'tu_si' },
];

/** Dựng trạng thái trận. sturdy: khí huyết của mình nhân 10 để thử được lâu. */
export function makeTrial(tt, { muc, count, loai }, sturdy) {
  const { taoBenTa, taoBenDich, taoTran } = tt.src['core/combat/setup'], { content } = tt, hero = structuredClone(tt.state().run.nhanVat);
  const all = [...content.enemies.values()].filter((e) => (loai ? e.loai === loai : true) && !e.guong && !e.dac_tinh?.includes('tron_chay')); // con hay bỏ trốn thì không thử được gì
  const near = Math.min(...all.map((e) => Math.abs(e.canh_gioi - hero.canhGioi))), pool = all.filter((e) => Math.abs(e.canh_gioi - hero.canhGioi) === near);
  const me = taoBenTa(hero, content), foes = Array.from({ length: count }, () => ({ ...taoBenDich(pool[Math.floor(Math.random() * pool.length)], content, { muc }), escapeChance: 0 }));
  if (sturdy) for (const k of ['khiHuyet', 'khiHuyetToiDa', 'khiHuyetThapNhat']) me[k] *= 10;
  return structuredClone(taoTran(me, foes, { enemyId: pool[0].id, muc }, Math.floor(Math.random() * 2 ** 31), []));
}
