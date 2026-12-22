// CHẤT LIỆU HỆ VÔ SẮC. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  vo_sac: {
    mau: 0x4a4640, dam: 0x2b2b2b, sang: 0xb8b0a2,
    dan: { image: 'img/qcbh/vo_sac/dan.webp', thay: 'chuong_1' },
    vet: { image: 'img/qcbh/vo_sac/vet.webp', thay: 'chem_2' },
    no: { image: 'img/ngoai/vo_sac/no.webp', frames: [5, 5] },
    manh: { image: 'img/qcbh/vo_sac/manh.webp', frames: [6, 6], thay: 'manh_vo' },
    khoi: { image: 'img/ngoai/vo_sac/khoi.webp', frames: [4, 4] },
    nen: { image: 'img/ngoai/vo_sac/nen.webp' },
    tuong: { image: 'img/qcbh/vo_sac/mieng_thao_thiet.webp', thay: 'no', kieu: 'moc' },
    hat: { count: 12, speed: [160, 420], gravity: 520, drag: 2, spin: 90, size: [36, 16], seconds: 0.7 }, // giọt mực
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
