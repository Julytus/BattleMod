// Chiêu hệ Lôi. Cách ghi từng trường: xem docs/SUA_MOD.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  // Đánh thường: sét tím, trúng một con rồi nảy sang con khác. Bậc càng cao nảy càng nhiều
  tu_loi: {
    done: true, // hình làm thật, không phải hình tạm
    name: 'Tử Lôi Chỉ', icon: 'chi', color: 0x7b2fd6, cooldown: 0.55, cost: 0, power: 0.85,
    shape: { type: 'chain', range: 460, aimWidth: 45, bounces: 2, reach: 260, falloff: 0.65, gap: 0.07, push: 40 },
    look: { cast: 'spark_hand', link: 'purple_bolt', hit: 'shock', gather: 'sky_glow', boom: 'sky_bolt' },
    mastery: 'item.kinh_loi_chi', // chiêu tự đặt, mượn độ thuần thục của Kinh Lôi Chỉ
    tiers: [
      { scale: 0.7, shape: { bounces: 0 } },
      { scale: 0.8, shape: { bounces: 1 } },
      { scale: 0.9, shape: { bounces: 2 } },
      { scale: 1, shape: { bounces: 3 }, stun: 0.12 },
      { scale: 1.1, shape: { bounces: 4, burst: 110, burstPower: 0.5, burstDelay: 0.2 }, stun: 0.12 }, // sét từ trên trời giáng xuống con cuối
    ],
  },
  loi_vong: {
    item: 'item.tu_dien_loi_vong', icon: 'set', color: 0x6b3fa0, cooldown: 10, cost: 0.4, power: 1,
    shape: { type: 'blast', at: 'aim', radius: 135, delay: 0.35 },
    look: { boom: 'thunder' },
    // Món gốc còn có Ấn (mark), sân đấu chưa có hiệu ứng này nên ghi đè
    effects: [{ kind: 'sunder', seconds: 10, ratio: 0.1, chance: 0.6 }],
  },
};
