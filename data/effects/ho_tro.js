// Hiệu ứng có lợi cho người mang. Cách khai báo: xem đầu hai.js.

/** @type {Record<string, import('../../types').Effect>} */
export const EFFECTS = {
  frenzy: { name: 'Cuồng nộ', color: 0x9b1c1c, tint: 0xe08a78, dealt: () => 1.25, speed: () => 1.35 },
  shield: { name: 'Hộ thuẫn', color: 0xa07a1c, absorb: true, ring: true },
};
