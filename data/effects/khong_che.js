// Hiệu ứng khống chế. Cách khai báo: xem đầu hai.js.

/** @type {Record<string, import('../../types').Effect>} */
export const EFFECTS = {
  freeze: { name: 'Đóng băng', color: 0x2f7fa8, tint: 0x8fc0dc, stops: true, immune: 10 },
  stun: { name: 'Choáng', color: 0x6b3fa0, tint: 0xa58ac8, stops: true, immune: 10 },
};

/** Số giây choáng khi món gốc trong game có tỉ lệ khống chế. */
export const STUN_SECONDS = 1.2;
