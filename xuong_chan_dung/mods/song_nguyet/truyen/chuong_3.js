// Chương 3: hỏi tội Khuynh Thành, cánh cửa khóa. Cách viết một bước: đầu index.js.
export default {
  // Chương 3 mở sau chương 2 năm ngày, không chờ một năm: phải cứu người (Julytus chốt 25/12/2026). Xong 2.2 thì Khuynh Thành dọn sang ở tông của người chơi (main.js, hanhXong) và mặc áo trắng viền lam (loi.js, ao).
  '3.1': { // bà xin gặp Tuyết Dao nhiều lần, Mộ trưởng lão lần nào cũng từ chối (Julytus chốt 25/12/2026)
    ten: 'Không cho gặp', ai: 'mo', sau: '2.2', nghi: 5 / 365,
    buoc: [
      { tranh: '3_1', ke: 'Năm ngày liền, ngày nào Khuynh Thành cũng tới điện chính xin gặp sư tỷ. Hàn khí theo chân bà, không ai dám đứng gần.', nut: 'Bước vào điện' },
      { noi: ['kt', 'Hôm nay ta gặp cô bé ấy được chưa?', 'kt_31h'], zh: '今天，我能见见那孩子了么？' },
      { noi: ['mo', 'Dao nhi giờ không muốn gặp ai cả.', 'mo_31d'], zh: '瑶儿现在，谁也不想见。' },
      { noi: ['kt', 'Hôm kia ông nói cô bé đang ngủ. Hôm qua thì đang uống thuốc.'] },
      { noi: ['mo', 'Nó bệnh, cần yên tĩnh. Đại trưởng lão cứ lo chữa cho các đệ tử là được.'] },
      { noi: ['kt', 'Bệnh của cô bé, ở đây chỉ có ta hiểu.'] },
      { noi: ['mo', 'Mời đại trưởng lão về biệt viện. Khi nào Dao nhi chịu gặp, ta sẽ cho người báo.'] },
      { noi: ['kt', '(Không phải cô bé không muốn gặp. Là ông ta không muốn cho gặp.)'], tham: 1 },
    ],
  },
  '3.2': {
    ten: 'Việc mang trà', ai: 'mo', sau: '3.1', nghi: 5 / 365, dong: 'Quản sự có chuyện',
    buoc: [
      { tranh: '3_2', ke: 'Đại trưởng lão Cơ Khuynh Thành ở lại biệt viện phía tây. Trời chưa vào đông mà quanh bà đã có tuyết. Không ai dám tới gần.', nut: 'Có người gọi bạn' },
      { noi: ['qs', 'Biệt viện phía tây đang thiếu người mang trà cho Cơ đại trưởng lão. Ai cũng sợ, không chịu đi.'] },
      { noi: ['qs', 'Bà ấy chỉ đích danh ngươi, người đã cõng đại sư tỷ ra hôm đó. Từ mai, việc này giao cho ngươi.'] },
      { hoi: [
        { ma: 0, chu: 'Vâng.', roi: [] },
        { ma: 1, chu: 'Sao lại là ta?', roi: [{ noi: ['qs', 'Ta cũng muốn biết. Bà ấy không nói.'] }] },
      ] },
    ],
  },
  KT1: {
    ten: 'Chén trà đầu tiên', ai: 'kt', sau: '3.2', nghi: 1 / 365,
    buoc: [
      { neu: ['2.2', 0], noi: ['kt', 'Là người biết nói cảm ơn hôm trước. Vào đi.', 'kt_1a'], zh: '是那天会道谢的人啊。进来吧。' },
      { neu: ['2.2', 1], noi: ['kt', 'Là người không biết nói cảm ơn hôm trước. Thôi, vào đi.', 'kt_1b'], zh: '是那天不会道谢的人啊。罢了，进来吧。' },
      { neu: ['2.2', 1], phu: 1, nho: 'cam_on_muon', hoi: [
        { ma: 0, chu: 'Hôm đó ta vội quá. Đa tạ tiền bối.', roi: [{ noi: ['kt', 'Muộn mấy ngày. Nhưng ta nhận.', 'kt_1k'], zh: '晚了几天。不过，我收下了。' }] },
        { ma: 1, chu: '(Đặt chén trà xuống)', roi: [{ noi: ['kt', 'Vẫn không nói. Được, ta quen rồi.', 'kt_1l'], zh: '还是不说话。行，我习惯了。' }] },
      ] },
      { tranh: 'kt1', ke: 'Bà nhấp một ngụm trà, khẽ nhíu mày.', nut: 'Ngồi xuống' },
      { noi: ['kt', 'Nguội. Mà thôi, trà nào tới tay ta cũng vậy.', 'kt_1c'], zh: '凉了。……算了，什么茶到我手里，都一样。' },
      { noi: ['kt', 'Ở đây buồn quá, chơi một trò đi. Mỗi lần mang trà tới, mỗi người được hỏi một câu. Phải trả lời thật.', 'kt_1d'], zh: '这里太闷了，玩个游戏吧。每次送茶来，我们各问一个问题。必须说真话。' },
      { noi: ['kt', 'Ta trước. Trong lòng ngươi có ai chưa?', 'kt_1e'], zh: '我先来。你心里……有人了吗？' },
      { hoi: [
        { ma: 0, chu: '…Có rồi.', than: 1, roi: [
          { noi: ['kt', 'Đỏ mặt rồi. Vậy là có từ lâu, hay là vừa mới có?', 'kt_1f'], zh: '脸红了。那是早就有了，还是刚刚才有？' },
          { ta: 'Đó là câu thứ hai.' },
          { noi: ['kt', 'Học nhanh đấy. Mai lại tới.', 'kt_1g'], zh: '学得真快。明天再来。' },
        ] },
        { ma: 1, chu: 'Chưa có ai.', than: 1, roi: [{ noi: ['kt', 'Thật không? Tiếc cho mấy cô nương trong tông quá.', 'kt_1h'], zh: '真的？那可惜了，宗里那些姑娘。' }] },
        { ma: 2, chu: 'Đại sư tỷ dặn ta không được nói chuyện này.', lua: 'kt', roi: [
          { noi: ['kt', 'Sư tỷ ngươi đóng cửa không gặp ai, dặn lúc nào thế?', 'kt_1i'], zh: '你师姐闭门不见人，她什么时候嘱咐的？' },
          { noi: ['kt', 'Ta ghét nhất là bị lừa. Lần sau thà ngươi đừng nói.', 'kt_1j'], zh: '我最讨厌被人骗。下次，你宁可别说。' },
        ] },
      ] },
    ],
  },
  // Tuyết Dao không hôn mê: từ hôm trở về cô tự nhốt mình vì bệnh hàn khí. Xong cảnh này thì chuyện của cô đóng băng tới khi người chơi lên Trúc Cơ: lúc nào cũng tới thăm được, lần nào cũng bị đuổi (DUOI). Cảnh kế tiếp của cô phải đòi nhanVat.canhGioi >= 2. (Julytus chốt 25/12/2026)
  TD5: { // xong.TD5: 0 là đã nói "Ta không sợ"
    ten: 'Trước cửa phòng', ai: 'td', sau: 'KT1', nghi: 15 / 365, an: 1, dong: 'Tới phòng Mộ Tuyết Dao',
    buoc: [
      { tranh: 'td5b', ke: 'Từ hôm trở về, sư tỷ tự nhốt mình trong phòng. Đêm nào bạn cũng mang tới một bát canh gừng.', nut: 'Tới trước cửa' },
      { tranh: 'td5a', ke: 'Cửa khóa chặt. Bên trong có tiếng thở rất khẽ.', nut: 'Gõ cửa' },
      { ta: 'Sư tỷ, bệnh lại nặng lên phải không? Cho ta vào thăm được không?' },
      { noi: ['td', 'Tu vi ngươi quá yếu. Lại gần ta chỉ có chết. Về đi.', 'td_5a'], zh: '你修为太弱。靠近我，只有死路一条。……回去吧。' },
      { hoi: [
        { ma: 0, chu: 'Ta không sợ.', than: 1, roi: [{ noi: ['td', 'Ngươi cút đi.', 'ai_cut_di'], zh: '你给我滚。' }] },
        { ma: 1, chu: '(Lặng lẽ quay về)', roi: [] },
      ] },
      { tranh: 'td5d', ke: 'Sau cánh cửa, cô ngồi co vào một góc, sương trắng phủ quanh người.', nut: 'Tiếp' },
      { tranh: 'td5c', ke: 'Sáng hôm sau, bát canh trước cửa đã vơi một nửa.', nut: 'Về thôi' },
    ],
  },
};
