// QUÁI. Tên, hình, khí huyết, pháp lực lấy từ quái cùng cảnh giới trong game; ở đây chỉ định cách đánh.
//
// attacks: đánh lần lượt từ trên xuống rồi quay lại. Mỗi đòn viết giống một chiêu (shape, look, power, effects), thêm:
//   range   tới gần cỡ này mới đánh       windup  giây lấy đà (người chơi nhìn mà né)
//   every   giây nghỉ sau đòn             effects: 'element' hoặc image: 'element' lấy theo hệ của con quái (ELEMENTS)
//   lock    true: vẽ vùng quạt báo trước (đòn lao thì luôn có vạch báo). Hướng đánh chốt lại 0,35 giây trước khi ra đòn
//   dies    true: đánh xong thì tự chết
//   hold    giây đứng yên sau khi ra đòn
// keep: giữ khoảng cách với người chơi (quái đánh xa)

/** @type {Record<string, import('../types').Foe>} */
export const FOES = {
  // --- quái con ---
  // Cắn hai lần rồi lùi đà vồ tới
  biter: {
    height: 118, radius: 34, speed: 150,
    attacks: [
      { range: 88, windup: 0.42, every: 1.8, power: 0.8, color: 0x9b1c1c, shape: { type: 'arc', range: 112, angle: 100, lunge: 330 }, look: { cast: 'bite' }, effects: [{ kind: 'bleed', seconds: 5, ratio: 0.15, chance: 0.6 }] },
      { range: 88, windup: 0.42, every: 1.4, power: 0.8, color: 0x9b1c1c, shape: { type: 'arc', range: 112, angle: 100, lunge: 330 }, look: { cast: 'claw' } },
      { range: 330, windup: 0.6, every: 2.4, power: 0.9, color: 0x9b1c1c, shape: { type: 'charge', speed: 820, seconds: 0.38, width: 36 }, look: { cast: 'whoosh', hit: 'hit' } },
    ],
  },
  // Đánh xa: bắn một viên, bắn chùm ba, gọi nổ dưới chân
  caster: {
    height: 112, radius: 32, speed: 115, keep: 260,
    attacks: [
      { range: 430, windup: 0.5, every: 2.2, power: 0.8, color: 'element', effects: 'element', shape: { type: 'bolt', image: 'element', speed: 330, size: 46, seconds: 3, spin: 230 } },
      { range: 400, windup: 0.65, every: 2.6, power: 0.55, color: 'element', effects: 'element', shape: { type: 'bolt', image: 'element', count: 3, spread: 44, speed: 290, size: 40, seconds: 3, spin: 230 } },
      { range: 480, windup: 0.3, every: 2.6, power: 1, color: 'element', effects: 'element', shape: { type: 'blast', at: 'aim', radius: 82, delay: 0.85 }, look: { cast: 'howl', boom: 'eruption' } },
    ],
  },
  // Húc thẳng từ xa, chạy thẳng một mạch nên né sang ngang
  charger: {
    height: 136, radius: 40, speed: 105,
    attacks: [
      { range: 460, windup: 0.95, every: 2.8, power: 1.2, color: 0x7d5a2a, stun: 0.25, shape: { type: 'charge', speed: 880, seconds: 0.6, width: 46, push: 420 }, look: { cast: 'stomp', hit: 'heavy_hit' } },
      { range: 100, windup: 0.5, every: 1.8, power: 0.8, color: 0x7d5a2a, shape: { type: 'arc', range: 118, angle: 130, push: 300 }, look: { cast: 'claw' } },
    ],
  },
  // Phun hơi thành hình quạt theo hệ của nó
  breather: {
    height: 124, radius: 36, speed: 125,
    attacks: [
      { range: 190, windup: 0.8, every: 2.6, power: 1, lock: true, color: 'element', effects: 'element', shape: { type: 'arc', range: 240, angle: 58 }, look: { cast: 'breath' } },
      { range: 88, windup: 0.42, every: 1.8, power: 0.8, color: 0x9b1c1c, shape: { type: 'arc', range: 112, angle: 100, lunge: 330 }, look: { cast: 'bite' } },
    ],
  },
  // Chạy nhanh tới rồi tự nổ. Hạ nó trước khi hết vòng báo thì không nổ
  bomber: {
    height: 88, radius: 26, speed: 205,
    attacks: [
      { range: 80, windup: 0.15, hold: 1, every: 9, power: 1.3, pace: 1, dies: true, color: 0xc2401c, shape: { type: 'blast', at: 'self', radius: 135, delay: 0.95, push: 350 }, look: { cast: 'howl', boom: 'self_burst' } },
    ],
  },
  // Dựng giáp rồi nện đất quanh mình
  guardian: {
    height: 142, radius: 42, speed: 95,
    attacks: [
      { range: 520, windup: 0.5, every: 1.2, power: 0, color: 0xa07a1c, shape: { type: 'buff', effect: 'shield', seconds: 8, part: 0.3 }, look: { cast: 'shell_up' } },
      { range: 105, windup: 0.2, hold: 0.7, every: 2.4, power: 1, color: 0x7d5a2a, shape: { type: 'blast', at: 'self', radius: 150, delay: 0.7, push: 260 }, look: { boom: 'quake' } },
      { range: 100, windup: 0.5, every: 2, power: 0.8, color: 0x7d5a2a, shape: { type: 'arc', range: 120, angle: 120, push: 200 }, look: { cast: 'claw' } },
    ],
  },
  // Đứng sau hồi máu và kích động đồng bọn. Nên hạ trước
  shaman: {
    height: 108, radius: 30, speed: 120, keep: 330,
    attacks: [
      { range: 520, windup: 0.8, every: 2.6, power: 0, color: 0x2e6b5a, shape: { type: 'rally', radius: 330, heal: 0.15 }, look: { cast: 'mend' } },
      { range: 440, windup: 0.5, every: 2.4, power: 0.7, color: 'element', effects: 'element', shape: { type: 'bolt', image: 'element', speed: 310, size: 42, seconds: 3, spin: 230 } },
      { range: 520, windup: 0.8, every: 2.6, power: 0, color: 0x9b1c1c, shape: { type: 'rally', radius: 330, effect: 'frenzy', seconds: 5 }, look: { cast: 'war_cry' } },
    ],
  },

  // --- thủ lĩnh ---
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
