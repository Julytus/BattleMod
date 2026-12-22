// CHẤT LIỆU HỆ HỎA: màu, hình, hạt, tiếng. Lối diễn nào cũng lấy từ đây, đổi ở đây thì mọi chiêu của hệ đổi theo. File này là mẫu cho chín hệ kia.
// Màu: mau (chính), dam (nét và bóng lót, phải đọc rõ trên giấy), sang (lõi).
// Hình: { image: 'img/…' hoặc tên hình của game, frames: [cột, hàng] nếu là bảng khung, thay: hình của game dùng khi thiếu file, color: màu nhuộm, dai: true nếu là dải ngang kéo dài được }
//   dan: thứ bay đi, mũi hướng sang phải. vet: vệt sau đạn. no: lúc nổ. manh: mảnh văng ra. khoi: dư âm. nen: dấu trên đất.
//   linh (tùy chọn): linh thú lao đi thay cho dan ở chiêu lớn, mặt hướng sang phải. tuong (tùy chọn): hình tượng của đại chiêu cả phe, kieu 'roi' từ trời giáng xuống, 'moc' trồi lên từ đất.
//   Hình của game không ghi color thì nhuộm màu mau.
// hat: cách mảnh văng, là tùy chọn của fx.burst. tieng: ra chiêu, trúng, đại chiêu.
export const CHAT = {
  hoa: {
    mau: 0xc2401c, dam: 0x6e1a08, sang: 0xf29d38,
    dan: { image: 'img/qcbh/hoa/dan.webp', frames: [4, 4], thay: 'quy_hoa' },
    vet: { image: 'img/qcbh/hoa/vet.webp', frames: [4, 4], thay: 'phun' },
    no: { image: 'img/ngoai/hoa/no.webp', frames: [5, 5] },
    manh: { image: 'img/qcbh/hoa/manh.webp', thay: 'manh_vo' },
    khoi: { image: 'img/qcbh/hoa/khoi.webp', thay: 'phun_b' },
    nen: { image: 'img/qcbh/hoa/nen.webp', thay: 'nen' },
    linh: { image: 'img/qcbh/hoa/hoa_long.webp', thay: 'quy_hoa' },
    tuong: { image: 'img/qcbh/hoa/mat_troi.webp', thay: 'no', kieu: 'roi' },
    hat: { count: 14, speed: [80, 260], gravity: -190, drag: 2.2, spin: 120, size: [84, 30], seconds: 0.9 }, // tàn bay lên
    tieng: { ra: 'combat-hit-fire', trung: 'combat-hit-fire', dai: 'combat-hit-fire' },
  },
};
