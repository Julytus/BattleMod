// CHẤT LIỆU HỆ LÔI. Cách ghi từng mục: xem data/he/hoa/chat.js. Bảng tia dọc (loi/vet, loi/no, loi/khoi) dành cho lối giáng từ trời, không hợp các vai ở đây.
export const CHAT = {
  loi: {
    mau: 0x7b2fd6, dam: 0x3f1180, sang: 0xd9b8ff,
    dan: { image: 'img/qcbh/loi/dan.webp', thay: 'set' },
    vet: { image: 'img/loi/set_tim_1.webp', dai: true },
    no: { image: 'img/qcbh/loi/nen.webp', thay: 'no' },
    manh: { image: 'img/qcbh/loi/manh.webp', frames: [3, 3], thay: 'set_c' },
    khoi: { image: 'img/qcbh/chung/khoi_muc.webp', color: 0xc9a2ff, thay: 'khi_bao' },
    nen: { image: 'img/qcbh/loi/nen.webp', thay: 'nen' },
    hat: { count: 12, speed: [380, 820], drag: 8, size: [92, 50], seconds: 0.3, face: true }, // tia ngắn giật
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
