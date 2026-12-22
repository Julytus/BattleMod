// CHẤT LIỆU HỆ PHONG. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  phong: {
    mau: 0x2e6b5a, dam: 0x17443a, sang: 0x9fd6c4,
    dan: { image: 'img/qcbh/phong/dan.webp', thay: 'loc' },
    vet: { image: 'img/qcbh/phong/vet.webp', dai: true, thay: 'loc_b' },
    no: { image: 'img/qcbh/phong/no_dong.webp', frames: [4, 4], thay: 'loc_c' },
    manh: { image: 'img/qcbh/phong/manh.webp', frames: [2, 2], thay: 'dao_hoa' },
    khoi: { image: 'img/qcbh/phong/khoi.webp', thay: 'phun' },
    nen: { image: 'img/qcbh/phong/nen.webp', thay: 'nen_b' },
    tuong: { image: 'img/qcbh/phong/vong_gio.webp', thay: 'loc', kieu: 'roi' },
    hat: { count: 14, speed: [260, 560], gravity: -60, drag: 2.4, spin: 620, size: [46, 32], seconds: 0.9 }, // lá và bụi cuốn
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
