// Chiêu hệ Lôi. Cách ghi từng trường: xem README.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  // Đánh thường: sét tím, trúng một con rồi nảy sang 2 con khác
  tu_loi: {
    name: 'Tử Lôi Chỉ', icon: 'chi', color: 0x7b2fd6, cooldown: 0.55, cost: 0, power: 0.85,
    shape: { type: 'chain', range: 460, aimWidth: 45, bounces: 2, reach: 260, falloff: 0.75, gap: 0.07, push: 40 },
    look: { cast: 'spark_hand', link: 'purple_bolt', hit: 'shock' },
  },
  loi_vong: {
    item: 'item.tu_dien_loi_vong', icon: 'set', color: 0x6b3fa0, cooldown: 10, cost: 0.4,
    shape: { type: 'blast', at: 'aim', radius: 135, delay: 0.35 },
    look: { boom: 'thunder' },
    // Món gốc còn có Ấn (mark), sân đấu chưa có hiệu ứng này nên ghi đè
    effects: [{ kind: 'sunder', seconds: 10, ratio: 0.1, chance: 0.6 }],
  },
};
