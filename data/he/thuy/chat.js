// CHẤT LIỆU HỆ THỦY. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  thuy: {
    mau: 0x2f6fa8, dam: 0x12395e, sang: 0x9ccdf0,
    dan: { image: 'img/qcbh/thuy/dan.webp', thay: 'song' },
    vet: { image: 'img/qcbh/thuy/vet.webp', thay: 'song_b' },
    no: { image: 'img/ngoai/thuy/no_dong.webp', frames: [2, 2] },
    manh: { image: 'img/qcbh/thuy/manh.webp', frames: [2, 2], thay: 'mua' },
    khoi: { image: 'img/qcbh/thuy/khoi.webp', thay: 'phun_c' },
    nen: { image: 'img/qcbh/thuy/nen.webp', thay: 'nen_b' },
    linh: { image: 'img/qcbh/thuy/rong_nuoc.webp', thay: 'song' },
    tuong: { image: 'img/qcbh/thuy/thuy_long.webp', thay: 'song', kieu: 'moc' },
    hat: { count: 14, speed: [180, 400], angle: -Math.PI / 2, spread: 200, gravity: 900, drag: 1, size: [36, 20], seconds: 0.85 }, // giọt có trọng lực
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
