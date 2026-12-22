// CHẤT LIỆU HỆ ÂM. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  am: {
    mau: 0x3d2f5a, dam: 0x231638, sang: 0x9d84d6,
    dan: { image: 'img/qcbh/am/dan.webp', thay: 'hon' },
    vet: { image: 'img/qcbh/am/vet.webp', dai: true, thay: 'hon_b' },
    no: { image: 'img/qcbh/am/no.webp', frames: [4, 4], thay: 'no' },
    manh: { image: 'img/qcbh/am/manh.webp', frames: [4, 4], thay: 'quy_hoa' },
    khoi: { image: 'img/ngoai/am/khoi_dong.webp', frames: [4, 4] },
    nen: { image: 'img/qcbh/am/nen.webp', thay: 'nen' },
    tuong: { image: 'img/qcbh/am/trang_den.webp', thay: 'hon', kieu: 'roi' },
    hat: { count: 9, speed: [60, 200], gravity: -170, drag: 1.5, size: [54, 34], seconds: 1.2 }, // tàn hồn bay ngược
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
