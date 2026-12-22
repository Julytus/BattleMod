// CHẤT LIỆU HỆ THỔ. Cách ghi từng mục: xem data/he/hoa/chat.js.
export const CHAT = {
  tho: {
    mau: 0x7d5a2a, dam: 0x46300f, sang: 0xc9a468,
    dan: { image: 'img/qcbh/tho/dan.webp', frames: [3, 3], roi: true, thay: 'phi_thach' },
    vet: { image: 'img/qcbh/tho/vet.webp', thay: 'nen_b' },
    no: { image: 'img/qcbh/tho/no_dong.webp', frames: [2, 2], thay: 'no' },
    manh: { image: 'img/qcbh/tho/manh.webp', frames: [4, 4], thay: 'manh_vo' },
    khoi: { image: 'img/qcbh/tho/khoi_dong.webp', frames: [6, 6], thay: 'phun_b' },
    nen: { image: 'img/qcbh/tho/nen.webp', thay: 'nen' },
    tuong: { image: 'img/qcbh/tho/nui_da.webp', thay: 'tran_ap', kieu: 'roi' },
    hat: { count: 13, speed: [200, 460], angle: -Math.PI / 2, spread: 230, gravity: 1150, drag: 0.8, spin: 360, size: [40, 30], seconds: 0.8 }, // đá vụn nảy
    tieng: { ra: 'combat-hit-qi', trung: 'combat-hit', dai: 'combat-hit-qi' },
  },
};
