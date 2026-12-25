// Lời thoại. {ta}: tên người chơi · {tong}: tông của bạn · {que}: tông của Thư Nguyệt Dao.
// Mỗi câu của hai người đi cùng một tệp trong tieng/, câu Việt viết theo nghĩa câu tiếng Trung ấy: noi = [tệp, câu] nói lần lượt, dap = [câu bạn chọn, tệp, câu người ấy đáp].
// Đổi lời thì chọn tệp có nghĩa hợp (lời máy nghe được của mọi câu: lay_tieng_nghia.json), rồi chạy lay_tieng.py để lấy tệp.
export const NGUOI = {
  td: { ten: 'Mộ Tuyết Dao', hinh: 'woman/body/10010103', bac: 'core_disciple', chuc: 'Đại đệ tử', tuoi: 25, tuChat: 'thien_kieu', mau: '#8fb8d8' }, // cốt truyện, lời ở truyen.js
  mo: { ten: 'Mộ trưởng lão', hinh: 'npc/6110', bac: 'elder', chuc: 'Trưởng lão', gioi: 'nam', tuoi: 60, mau: '#b9a27a' }, // sư phụ của Tuyết Dao; tuoi là tuổi nhỏ nhất, tu vi cao thì già hơn
  kt: { ten: 'Cơ Khuynh Thành', hinh: 'woman/body/226454077', rieng: 'kt', ao: [{ canh: 'KT5', hinh: 'woman/body/226454075', rieng: 'kt3' }, { sau: '2.2', hinh: 'woman/body/226454076', rieng: 'kt2' }], bac: 'guardian', chuc: 'Đại trưởng lão', tuoi: 40, mau: '#d8c48f' }, // ao: áo khác, lấy cái đầu tiên hợp. sau: mặc từ khi xong sự kiện ấy (trắng viền lam, từ cảnh xét hỏi); canh: chỉ mặc trong cảnh ấy (áo hồng). rieng: hình nằm trong hinh/ của mod này (cong_cu_song_nguyet/dong_hinh.py), Quỷ Cốc Dị Dung chưa có
  suong: { ten: 'Hàn Nguyệt Sương', hinh: 'woman/body/10010103', bac: 'core_disciple', mau: '#8fb8d8' },
  dao: { ten: 'Thư Nguyệt Dao', hinh: 'npc/jinhua_shuxian', bac: 'inner_disciple', mau: '#c9a86a' },
};
export const LOI = {
  // lạnh lùng, ít lời, quan tâm mà không nói thẳng
  suong: {
    gap: [{ noi: [['xuenv001', 'Các hạ vô cớ xông vào đây, không thấy quá vô lễ sao?'], ['xuenv20', 'Ừm, {ta}, người mới của {tong}. Vậy ta nói ngắn gọn thôi.']],
      dap: [['Xin sư tỷ chỉ giáo.', 'xuenv015', 'Đi tiếp về phía trước ắt có nguy hiểm. Chuẩn bị xong chưa?'], ['Sư tỷ lúc nào cũng lạnh vậy sao?', 'xuenv10', 'Quanh đây ngoài băng ra chỉ có tuyết, nhìn mãi cũng chán.']] }],
    chuyen: [
      { noi: [['xuenv008', 'Ngươi… sao lại tới nữa rồi?']], dap: [['Ta chỉ ghé thăm sư tỷ.', 'xuenv006', 'Cứ chạy tới đây mãi, không cần mạng nữa à?'], ['Ta tới xin học kiếm tiếp.', 'xuenv011', 'Còn tới làm gì? Không hiểu lời ta nói sao?']] },
      { noi: [['xuenv02', 'Lửa có nóng đến mấy, cũng không làm tan được trái tim đã nguội.']], dap: [['Vậy ta cứ tới nhóm lửa mỗi ngày.', 'xuenv08', 'Ngươi là người làm việc lớn, sao cứ chạy tới chỗ ta mãi vậy?'], ['Sư tỷ có tâm sự sao?', 'xuenv04', 'Ta chưa từng nghĩ sẽ có người thật lòng đối đãi với ta.']] },
      { noi: [['xuenv05', 'Ta rất lo, hàn khí trong người sẽ lan sang người bên cạnh.']], dap: [['Ta không sợ lạnh, để ta vào.', 'xuenv017', 'Ngươi… sao ngươi lại vào đây? Không cần mạng nữa sao?'], ['Hàn khí cũng có chỗ dùng mà.', 'xuenv07', 'Ngươi nói xem, dù mang hàn khí trong người, ta cũng có thể làm được gì đó cho thiên hạ chứ?']] },
    ],
    than: [
      { noi: [['xuenv03', 'Sao giờ mới tới? Ta đợi đã mấy hôm rồi.']], dap: [['Ta mang quà tới tạ lỗi.', 'xuenv014', 'Hừ, phiền ngươi rồi. Đồ ta nhận.'], ['Sư tỷ đợi ta thật sao?', 'xuenv09', 'Ta… có làm ít món nguội, muốn mời ngươi nếm thử. Yên tâm, ta thử rồi, không có độc.']] },
      { noi: [['xuenv11', 'Ra ngoài gặp cường địch, đừng lúc nào cũng cậy mạnh.']], dap: [['Vậy lần tới sư tỷ đi cùng ta nhé.', 'xuenv013', 'Này… cảm ơn ngươi đã chịu đi cùng ta.'], ['Lần trước ta vẫn giúp được đó thôi.', 'xuenv019', 'Nếu không có ngươi giúp, hậu quả thật không dám nghĩ tới.']] },
      { noi: [['xuenv016', 'Này, ta cứ sai bảo ngươi mãi, ngươi có giận không?']], dap: [['Không đâu, ta tự nguyện mà.', 'xuenv22', 'Lúc nào ngươi cũng chăm lo cho ta.'], ['Giận thì ta đã không tới.', 'xuenv002', 'Cảm ơn ngươi.']] },
    ],
    // hảo cảm dưới 0. ai_cut_di là giọng AI (giong_mau/), các tệp khác là giọng gốc. Câu chọn không kèm câu đáp thì khung đóng luôn.
    ghet: [{ noi: [['ai_cut_di', 'Ngươi cút đi.']], dap: [['Ta tới xin lỗi sư tỷ.', 'xuenv011', 'Còn tới làm gì? Không hiểu lời ta nói sao?'], ['Được, ta đi.']] }],
    thang: [{ noi: [['xuenv15', 'Cuối cùng cũng tới rồi.']], dap: [['Ta tới nhận bậc mới của {tong}.', 'xuenv012', 'Chuẩn bị xong thì vào đi. Ta… ở ngoài chờ ngươi.'], ['Sư tỷ đợi lâu chưa?', 'xuenv16', 'Đợi ngươi lâu lắm rồi.']] }],
  },
  // dịu dàng, thích trêu, xưng tỷ tỷ
  dao: {
    gap: [{ noi: [['shuxian011', 'Thú vị thật, {tong} đúng là một nơi khiến người ta không ngờ tới.'], ['shuxian16', 'Ta từ {que} sang đưa thư, có chút việc muốn nhờ ngươi giúp.']],
      dap: [['Để ta dẫn đường cho cô nương.', 'shuxian013', 'Ừm, nhóc ngốc ngoan lắm.'], ['Cô nương cần ta giúp việc gì?', 'shuxian01', 'Ta đang tìm một thư đồng cầm đèn. Ngươi có hứng thú không?']] }],
    chuyen: [
      { noi: [['shuxian11', 'Thật nhớ những ngày được đọc khắp sách trong thiên hạ.']], dap: [['Ta cũng vừa đọc được một chuyện lạ.', 'shuxian014', 'Vốn tỷ tỷ hơi mệt, nhưng ngươi nói vậy lại thấy hứng thú rồi. Nói tiếp đi.'], ['Có quyển nào cấm xem không?', 'shuxian018', 'Tò mò có ngày mất mạng đấy.']] },
      { noi: [['shuxian13', 'Nào, đi dạo với tỷ tỷ một đoạn.']], dap: [['Được, ta đi cùng.', 'shuxian14', 'Không ngờ ta lại đưa ngươi tới chỗ này, phải không?'], ['Ta còn nhớ chuyện tu luyện.', 'shuxian005', 'Nói thật đi, ngươi nhớ chuyện tu luyện, hay là nhớ tỷ tỷ đây?']] },
      { noi: [['shuxian10', 'Ngươi ổn không? Có phải ai làm ngươi bị thương không?']], dap: [['Vết xước nhỏ thôi, bọn chúng chạy cả rồi.', 'shuxian006', 'Đám tôm tép ấy, quả nhiên chẳng làm gì được ngươi.'], ['Không sao, cô nương đừng hỏi nữa.', 'shuxian017', 'Ồ, đủ lông đủ cánh rồi à? Giờ không thèm nghe lời tỷ tỷ nữa?']] },
    ],
    than: [
      { noi: [['shuxian08', 'Ngươi vừa tới, căn nhà cũ của ta cũng sáng hẳn lên.']], dap: [['Ta tới mượn sách thôi.', 'shuxian003', 'Có nhớ tỷ tỷ không? Không ngờ ngươi cũng ham học đấy.'], ['Cô nương lại trêu ta rồi.', 'shuxian09', 'Cười với tỷ tỷ một cái cho đỡ buồn nào.']] },
      { noi: [['shuxian02', 'Mệt rồi, muốn tìm ai đó để tựa vào một chút.']], dap: [['Vai ta đây.', 'shuxian20', 'Có chuyện gì ta cũng sẽ ở bên ngươi.'], ['Cô nương lại định nhờ ta việc gì?', 'shuxian03', 'Chắc ngươi nghĩ ta thích lợi dụng người khác. Sai rồi, vì ta chỉ thích lợi dụng mình ngươi thôi.']] },
    ],
    dot_pha: [{ noi: [['shuxian07', 'Ồ, nhân vật lớn của thiên hạ tới rồi.']], dap: [['Ta chỉ vừa đột phá thôi mà.', 'shuxian001', 'Nhóc ngốc, ngộ tính khá lắm.'], ['Đột phá xong là ta tới đây ngay.', 'shuxian012', 'Nhóc ngốc, tới thăm tỷ tỷ đấy à?']] }],
  },
};
