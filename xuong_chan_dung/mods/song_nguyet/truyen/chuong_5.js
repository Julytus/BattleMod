// Chương 5: Lời ghi giả. Cách viết một bước: đầu index.js.
export default {
  // Chương 5, nửa đầu (Julytus chốt 25/12/2026): ba cảnh cuối trước khi cứu xong người. Nửa sau có Tuyết Dao nên chờ người chơi lên Trúc Cơ, chưa viết.
  '5.1': { // xong['5.1']: 0 là đã thấy Mộ trưởng lão đốt giấy, 5.4 mở đầu khác đi
    ten: 'Lời ghi giả', ai: 'mo', sau: 'KT4', nghi: 30 / 365, vang: 1, dong: 'Thư phòng còn sáng đèn',
    buoc: [
      { tranh: '5_1a', ke: 'Bản ghi vụ án để mở trên bàn, mực còn ướt: "Mộ Tuyết Dao, tìm thấy ở quảng trường."', nut: 'Đọc lại' },
      { ta: '(Không đúng. Ta cõng tỷ ấy ra từ giữa tâm băng.)', tham: 1 },
      { tranh: '5_1b', ke: 'Gian trong có ánh lửa. Ai đó đang đốt một trang giấy.', ghi: 1, hoi: [
        { chu: '(Nép lại nhìn)', roi: [{ tranh: '5_1c', ke: 'Một ông lão đứng quay lưng ra cửa, tay cầm trang giấy đang cháy.', nut: 'Nhìn kỹ' }, { ta: '(Là Mộ trưởng lão…)', tham: 1 }] },
        { chu: '(Lặng lẽ quay về)', roi: [{ ta: '(Ai lại muốn giấu chuyện này?)', tham: 1 }] },
      ] },
    ],
  },
  KT5: {
    ten: 'Áo hồng', ai: 'kt', sau: '5.1', nghi: 15 / 365,
    buoc: [
      { noi: ['kt', 'Nhìn gì? Tiện tay lấy đại thôi.', 'kt_5a'], zh: '看什么？随手拿的罢了。' },
      { noi: ['hau', 'Đại trưởng lão đứng trước gương cả buổi sáng rồi ạ.'] },
      { noi: ['kt', '…Lui ra.', 'kt_5b'], zh: '……你，退下。' },
      { hoi: [
        { chu: 'Đẹp lắm. Ta quên mất mình tới làm gì rồi.', than: 1, roi: [
          { noi: ['kt', '…Dẻo miệng.', 'kt_5c'], zh: '……油嘴滑舌。' },
          { ta: 'Trà tràn rồi kìa.' },
          { noi: ['kt', 'Ta biết.', 'kt_5d'], zh: '我知道。' },
        ] },
        { chu: 'Sao hôm nay người mặc khác?', roi: [{ noi: ['kt', 'Áo kia đem giặt.', 'kt_5e'], zh: '那件，拿去洗了。' }] },
      ] },
    ],
  },
  KT6: {
    ten: 'Ván cờ bỏ dở', ai: 'kt', sau: 'KT5', nghi: 30 / 365,
    buoc: [
      { noi: ['kt', 'Người cuối cùng cũng cứu xong rồi. Giờ ta chỉ còn ngồi đợi họ hỏi tội. Ngươi không phải mang trà nữa đâu.', 'kt_6a'], zh: '最后一个人，也救回来了。如今，我就坐着等他们来问罪。你不必再送茶了。' },
      { tranh: 'kt6', ke: 'Bà chỉ còn một nước là thắng. Bà cầm quân cờ lên, rồi lại đặt vào hộp.', nut: 'Nhìn bà' },
      { noi: ['kt', 'Muộn rồi. Hôm khác đánh tiếp.', 'kt_6b'], zh: '不早了。改天，再接着下吧。' },
      { hoi: [
        { chu: 'Vậy mồng ba tháng sau. Ta mang trà tới.', than: 1, roi: [
          { noi: ['kt', 'Mồng ba…', 'kt_6c'], zh: '初三……' },
          { noi: ['kt', 'Được. Không được tới muộn.', 'kt_6d'], zh: '好。不许来晚。' },
        ] },
        { chu: 'Còn một nước nữa thôi, người đánh nốt đi.', roi: [{ noi: ['kt', 'Ngươi đúng là không hiểu gì cả.', 'kt_6e'], zh: '你啊，真是什么都不懂。' }] },
      ] },
    ],
  },
};
