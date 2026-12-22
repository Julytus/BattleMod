// CHẤT LIỆU HỆ KIM. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  kim: {
    mau: 0xa07a1c, dam: 0x5c430c, sang: 0xe8c766,
    kiem: { mau: 0x8cc6f2, dam: 0x2c5f94, sang: 0xf0f9ff }, // kiếm và kiếm khí: xanh nhạt ánh trắng, không theo màu vàng của hệ
    dan: { image: 'img/qcbh/kim/dan.webp', thay: 'kiem_khi_1' },
    vet: { image: 'img/qcbh/kim/vet.webp', thay: 'chem_1' },
    no: { image: 'img/qcbh/kim/no_dong.webp', frames: [3, 3], thay: 'no' },
    manh: { image: 'img/qcbh/kim/manh.webp', frames: [2, 2], thay: 'manh_vo' },
    khoi: { image: 'img/ngoai/kim/khoi_2.webp', frames: [4, 4] },
    nen: { image: 'img/qcbh/kim/nen.webp', thay: 'nen' },
    linh: { image: 'img/qcbh/kim/bach_ho_vo.webp', thay: 'trao_1' },
    tuong: { image: 'img/qcbh/kim/kim_chung.webp', thay: 'khien', kieu: 'roi' },
    hat: { count: 13, speed: [240, 560], gravity: 420, drag: 3.2, spin: 700, size: [34, 14], seconds: 0.55 }, // tia lửa mài
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
