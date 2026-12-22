// QUÁI. Tên, hình, khí huyết, pháp lực lấy từ quái cùng cảnh giới trong game; ở đây chỉ định cách đánh.
//
// attacks: đánh lần lượt từ trên xuống rồi quay lại. Mỗi đòn viết giống một chiêu (shape, look, power, effects), thêm:
//   range   tới gần cỡ này mới đánh       windup  giây lấy đà (người chơi nhìn mà né)
//   every   giây nghỉ sau đòn             effects: 'element' hoặc image: 'element' lấy theo hệ của con quái (ELEMENTS)
// keep: giữ khoảng cách với người chơi (quái đánh xa)

/** @type {Record<string, import('../types').Foe>} */
export const FOES = {
  biter: {
    height: 118, radius: 34, speed: 150,
    attacks: [{
      range: 88, windup: 0.42, every: 2, power: 0.8, color: 0x9b1c1c,
      shape: { type: 'arc', range: 112, angle: 100, lunge: 330 }, look: { cast: 'bite' },
      effects: [{ kind: 'bleed', seconds: 5, ratio: 0.15, chance: 0.6 }],
    }],
  },
  caster: {
    height: 112, radius: 32, speed: 115, keep: 260,
    attacks: [{
      range: 430, windup: 0.5, every: 2.6, power: 0.8, color: 'element', effects: 'element',
      shape: { type: 'bolt', image: 'element', speed: 330, size: 46, seconds: 3, spin: 230 },
    }],
  },
  boss: {
    height: 250, radius: 78, speed: 105, boss: true, parts: 4, // parts: số phần máu chia vạch
    attacks: [
      { windup: 0.05, hold: 0.85, every: 2.3, power: 1, pace: 1, stun: 0.7, color: 0x9b1c1c, shape: { type: 'blast', at: 'aim', radius: 135, delay: 0.85 }, look: { boom: 'slam' } },
      { windup: 0.7, every: 2.3, power: 0.6, pace: 0.5, color: 'element', effects: 'element', look: { cast: 'roar' }, shape: { type: 'bolt', image: 'element', count: 16, spread: 360, speed: 260, size: 46, seconds: 4, spin: 170 } },
      { windup: 0.05, hold: 0.85, every: 2.3, power: 1, pace: 1, stun: 0.7, color: 0x9b1c1c, shape: { type: 'blast', at: 'aim', radius: 135, delay: 0.85 }, look: { boom: 'slam' } },
      { windup: 0.7, every: 2.3, power: 0.9, pace: 1, color: 0x9b1c1c, shape: { type: 'charge', speed: 760, seconds: 0.55, width: 78 }, effects: [{ kind: 'bleed', seconds: 10, ratio: 0.15, chance: 1 }] },
    ],
  },
  dummy: { height: 118, radius: 34, speed: 0, dummy: true, attacks: [] },
};

/** Theo hệ của quái, mục đầu tiên khớp thì dùng. Mục cuối là mặc định. */
export const ELEMENTS = [
  { he: ['hoa'], color: 0xc2401c, image: 'quy_hoa', effects: [{ kind: 'burn', seconds: 5, ratio: 0.2, chance: 0.6 }] },
  { he: ['bang', 'thuy'], color: 0x2f7fa8, image: 'phun', effects: [{ kind: 'chill', seconds: 5, ratio: 0.1, chance: 0.7 }] },
  { he: [], color: 0x4d6b2f, image: 'phun', effects: [{ kind: 'sunder', seconds: 5, ratio: 0.1, chance: 0.5 }] },
];
