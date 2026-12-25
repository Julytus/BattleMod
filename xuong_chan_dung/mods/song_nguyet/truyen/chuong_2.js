// Chương 2: Sương trắng, thành trong băng. Cách viết một bước: đầu index.js.
export default {
  '2.1': {
    ten: 'Lên đường', ai: 'mo', sau: 'TD4', nghi: 1 / 365,
    buoc: [
      { noi: ['mo', 'Hôm nay xuống {thanh} dâng hương. Xong là về.', 'mo_21a'], zh: '今天下山，去城里上香。上完香，就回来。' },
      { noi: ['mo', 'Dao nhi, con đứng ở rìa thành như mọi năm. Đừng tới cuối phố.', 'mo_21b'], zh: '瑶儿，你和往年一样，留在城边。……别去街尾。' },
      { noi: ['td', 'Vâng, sư phụ.', 'td_21a'], zh: '是，师父。' },
      { noi: ['td', 'Ngươi… đi cùng đoàn, hay đi cùng ta?', 'td_21b'], zh: '你……是跟大家一起走，还是……跟我走？' },
      { hoi: [
        { ma: 0, chu: 'Ta đi cùng tỷ.', than: 1, roi: [
          { noi: ['td', 'Rìa thành không có gì để xem đâu.', 'td_21c'], zh: '城边……没什么好看的。' },
          { noi: ['td', '(…Nhưng năm nay, có người đi cùng.)'], tham: 1 },
        ] },
        { ma: 1, chu: 'Ta đi cùng đoàn, lát nữa sang tìm tỷ.', roi: [{ noi: ['td', 'Tùy ngươi.', 'td_21d'], zh: '……那，就随你吧。' }] },
      ] },
    ],
  },
  '2.2': { // gồm cả 2.3 của kịch bản, vì hai cảnh nối liền. Nút đã chọn (cảm ơn hay im lặng) quyết định câu mở đầu của KT1
    ten: 'Sương trắng', ai: 'td', sau: '2.1', noi_o: 'thanh',
    buoc: [
      // đi cùng cô (2.1 nút 0): cô nhờ vào quảng trường thắp hương, nên lúc cô phát bệnh bạn không ở bên (Julytus chốt 25/12/2026)
      { neu: ['2.1', 0], noi: ['td', 'Dạo gần đây ta có chút không khống chế được. Ở ngoài này cùng vài sư đệ sẽ tốt hơn.', 'td_22c'], zh: '最近，我有些控制不住寒气。跟几个师弟留在外面，会好一些。' },
      { neu: ['2.1', 0], noi: ['td', 'Ngươi thắp giùm ta một nén.', 'td_22d'], zh: '你替我，点一炷香吧。' },
      { neu: ['2.1', 0], ta: 'Thắp cho ai?' },
      { neu: ['2.1', 0], noi: ['td', '…Cho cả thành.', 'td_22b'], zh: '……给整座城的人。' },
      { neu: ['2.1', 0], ta: 'Tỷ đứng đây đợi, ta quay lại ngay.' },
      { neu: ['2.1', 0], tranh: '2_2a', ke: 'Quảng trường {thanh}. Nén hương của cô mới cháy được một nửa thì gió ngừng thổi.', nut: 'Ngoảnh lại' },
      { neu: ['2.1', 0], tranh: '2_2b', ke: 'Sương trắng tràn tới từ rìa thành, đúng chỗ cô đang đợi bạn. Ai cũng bỏ chạy.', nut: 'Chạy vào trong sương' },
      { neu: ['2.1', 1], tranh: '2_2a', ke: 'Quảng trường {thanh}. Hương mới cháy được một nửa thì gió ngừng thổi.', nut: 'Ngoảnh lại' },
      { neu: ['2.1', 1], tranh: '2_2b', ke: 'Bạn còn chưa kịp sang tìm cô. Sương trắng tràn tới từ rìa thành, ai cũng bỏ chạy.', nut: 'Chạy vào trong sương' },
      { tranh: '2_2c', ke: 'Cô nằm giữa tâm băng, mắt nhắm nghiền. Trên cổ tay, vân băng trắng lan theo mạch máu.', nut: 'Cõng cô lên' },
      { tranh: '2_3', ke: 'Có người bước ngược vào trong sương. Bà giơ tay, hàn khí cả con phố chảy về phía bà.', nut: 'Dừng lại' },
      // bà nhận ra sư tỷ cùng hàn thể, lấy cớ chữa đệ tử để theo về điều tra (Julytus chốt 25/12/2026)
      { noi: ['kt', 'Ai cũng chạy ra, chỉ có ngươi chạy vào.', 'kt_22d'], zh: '人人都往外跑，只有你，往里面跑。' },
      { noi: ['kt', 'Cô bé này… cũng là hàn thể.', 'kt_22e'], zh: '这孩子……竟然也是寒体。' },
      { noi: ['kt', '(Làm sao cô bé đó có thể cầm cự đến bây giờ?)'], tham: 1 },
      { hoi: [
        { ma: 0, chu: 'Đa tạ tiền bối đã cứu người.', roi: [{ noi: ['kt', 'Cả thành này, chỉ có ngươi nói câu ấy.', 'kt_22b'], zh: '满城的人……只有你，说了这句话。' }] },
        { ma: 1, chu: '(Im lặng cúi đầu)', roi: [{ noi: ['kt', 'Lạnh thì đi nhanh lên. Cô bé kia không chờ được đâu.', 'kt_22c'], zh: '冷，就走快些。那孩子，可等不了太久。' }] },
      ] },
      { noi: ['mo', 'Cơ đại trưởng lão… sao bà lại ở đây?', 'mo_22a'], zh: '姬大长老……你怎么会在这里？' },
      { noi: ['kt', 'Đi ngang qua. Đệ tử của ông trúng hàn khí cả rồi, để ta theo về chữa cho họ.', 'kt_22f'], zh: '路过而已。你的弟子都中了寒气，我跟你们回去，替他们医治。' },
      { noi: ['mo', '…Vậy làm phiền đại trưởng lão.', 'mo_22b'], zh: '……那就，有劳大长老了。' },
      { noi: ['kt', '(Chữa người chỉ là cái cớ. Chuyện của cô bé, ta phải hỏi cho rõ.)'], tham: 1 },
    ],
  },
};
