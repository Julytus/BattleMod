// Chương 5: những ngày Khuynh Thành ở lại. Cách viết một bước: đầu index.js.
export default {
  // Bỏ cảnh 5.1 Lời ghi giả (Julytus chốt 25/12/2026).
  KT5: {
    ten: 'Áo hồng', ai: 'kt', sau: 'KT3', nghi: 30 / 365,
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
      { ta: 'Nghe quản sự nói, các đệ tử sắp khỏi cả rồi.' },
      { noi: ['kt', 'Hắn thì biết gì. Còn phải chữa lâu.'] },
    ],
  },
  KT6: {
    ten: 'Ván cờ bỏ dở', ai: 'kt', sau: 'KT5', nghi: 30 / 365,
    buoc: [
      { noi: ['kt', 'Lại đây, đánh với ta một ván.', 'kt_6f'], zh: '过来，陪我下一盘。' },
      { ta: 'Đệ tử cuối cùng khỏi từ nửa tháng trước rồi. Sao người còn chưa về?' },
      { noi: ['kt', 'Vậy sao? Chắc ta nhớ nhầm.'] },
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
  KT4: {
    ten: 'Chén trà rơi', ai: 'kt', sau: 'KT6', nghi: 30 / 365, du_than: 3, // chỉ mở khi đã đủ thân (Julytus chốt 25/12/2026)
    buoc: [
      { ta: 'Chén vỡ rồi. Tay người sao vậy?' },
      { noi: ['kt', 'Trượt tay thôi.', 'kt_4a'], zh: '手滑了而已。' },
      { hoi: [
        { chu: '(Cầm lấy tay bà)', than: 1, roi: [
          { tranh: 'kt4', ke: 'Mấy ngón tay bà cứng đờ, không gập lại được.', nut: 'Ủ trong tay mình' },
          { noi: ['kt', 'Buông ra. Ngươi cũng bị lạnh đấy.', 'kt_4b'], zh: '放开。你也会冻着的。' },
          { ta: 'Ta biết.' },
          { noi: ['kt', 'Đừng kể với ai. Người ta sợ ta thì ta quen rồi. Còn như thế này… ta chưa quen.', 'kt_4c'], zh: '别跟人说。别人怕我，我习惯了。可这样……我还没习惯。' },
        ] },
        { chu: '(Cúi xuống nhặt mảnh chén)', roi: [{ noi: ['kt', 'Để đó. Lát nữa có người dọn.', 'kt_4d'], zh: '放着吧。一会儿有人收拾。' }] },
      ] },
    ],
  },
};
