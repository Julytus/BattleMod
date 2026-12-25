// Chương 1: nhập môn, từ 1.1 tới trước ngày giỗ. Cách viết một bước: đầu index.js.
/** Lời cuối cảnh 1.1, theo cảnh giới người chơi (Julytus chốt 25/12/2026). */
const CAN_DAN = [
  { noi: ['td', 'Ngươi còn chưa Trúc Cơ. Về chuyên tâm tu luyện đi.', 'td_1_1g'], duoi: 2, zh: '你还没筑基。回去，专心修炼吧。' },
  { noi: ['td', 'Lên Trúc Cơ rồi hãy xuống núi lịch luyện. Trong đội, ta giữ cho ngươi một chỗ.', 'td_1_1h'], duoi: 2, zh: '等筑基了，再下山历练。队里，我会给你留个位置。' },
  { noi: ['td', 'Đã Trúc Cơ rồi à. Tư chất không tệ.', 'td_1_1i'], tu: 2, zh: '已经筑基了？资质不错。' },
  { noi: ['td', 'Chuẩn bị đi. Ít hôm nữa, ngươi xuống núi lịch luyện cùng đồng môn.', 'td_1_1j'], tu: 2, zh: '准备一下。过些日子，你跟同门一起下山历练。' },
];
/** Tâm sự đêm yêu thú, chỉ khi người chơi ở lại với cô (Julytus chốt 25/12/2026). Chưa nhắc tới tòa thành (để dành TD4), chưa gọi tên bệnh (Khuynh Thành nói ở 2.2). */
const TAM_SU = [
  { ta: 'Tay tỷ… có đau không?' },
  { noi: ['td', 'Quen rồi. Từ nhỏ đã vậy. Càng dùng linh lực thì càng lạnh.', 'td_ll3g'], zh: '习惯了。从小就这样，越动用灵力，就越冷。' },
  { ta: 'Nên tỷ mới bắt ai cũng phải đứng cách ba bước?' },
  { noi: ['td', 'Hồi nhỏ, có một sư muội hay nắm tay ta. Sau đó con bé ốm rất lâu.', 'td_ll3h'], zh: '小时候，有个师妹总爱牵我的手。后来，她病了很久。' },
  { noi: ['td', 'Con bé khỏi rồi, cũng không trách ta. Nhưng từ đó, ta không dám để ai tới gần nữa.', 'td_ll3i'], zh: '她好了，也没有怪我。可从那以后，我再也不敢让人靠近。' },
  { ta: 'Vậy ta ngồi đúng ba bước. Tỷ không cần phải đuổi.' },
  { noi: ['td', '…Lắm lời. Ngủ đi.', 'td_ll3j'], zh: '……话真多。快睡吧。' },
];
export default {
  '1.1': {
    ten: 'Ba bước', ai: 'td',
    buoc: [
      { tranh: '1_1a', ke: 'Sáng sớm. Có người đã đứng đợi trên bậc đá.', nut: 'Bước tới' },
      { noi: ['td', 'Mộ Tuyết Dao, đại đệ tử. Từ hôm nay ta dẫn dắt ngươi.', 'td_1_1a'], zh: '慕雪瑶，首席大弟子。从今天起，由我来带你。' },
      { noi: ['td', 'Đứng yên đó. Ba bước. Đừng để ta phải nhắc lần nữa.', 'td_1_1b'], zh: '站在那里别动。三步。别让我再说第二遍。' },
      { tranh: '1_1b', ke: 'Bạn trượt chân. Cô đưa tay ra, rồi rụt lại.', nut: 'Tự đứng dậy' },
      { noi: ['td', '…Bậc đá trơn. Nhìn đường mà đi.', 'td_1_1c'], zh: '……台阶滑，走路看着点。' },
      { hoi: [
        { chu: 'Vì sao phải ba bước?', roi: [{ noi: ['td', 'Không phải chuyện ngươi cần biết.', 'td_1_1d'], zh: '这不是你该知道的事。' }, ...CAN_DAN] },
        { chu: '(Lùi lại đúng ba bước)', roi: [...CAN_DAN, { di: 1 }] },
        { chu: '(Bước tới một bước)', roi: [{ noi: ['td', 'Ta nói rồi. Ba bước.', 'td_1_1f'], zh: '我说过了。三步。' }, ...CAN_DAN] },
      ] },
    ],
  },
  LL1: {
    ten: 'Hẹn lịch luyện', ai: 'td', sau: '1.1', nghi: 1 / 12, canh_gioi: 2, // chờ Trúc Cơ đúng như lời cô hẹn ở 1.1 (Julytus chốt 25/12/2026)
    buoc: [
      { noi: ['td', 'Trúc Cơ rồi à. Nhanh hơn ta tưởng.', 'td_ll1c'], da_hen: 1, zh: '筑基了？比我想的快。' },
      { noi: ['td', 'Ngày mai có đội xuống núi lịch luyện, tới {noi}. Ngươi đi cùng.', 'td_ll1a'], zh: '明天有队伍下山历练，你也一起去。' },
      { noi: ['td', 'Đi sau ta. Ba bước.', 'td_ll1b'], zh: '跟在我后面。三步。' },
    ],
  },
  LL2: {
    ten: 'Đêm lịch luyện', ai: 'td', sau: 'LL1', noi_o: 'll',
    buoc: [
      { tranh: 'll', ke: 'Đêm xuống, cả đội quây quanh một đống lửa. Cô ngồi một mình bên đống lửa khác, cách rất xa.', hoi: [
        { chu: 'Hỏi đồng môn', lai: 1, roi: [
          { ta: 'Sao mọi người ngồi xa sư tỷ vậy?' },
          { noi: ['dm', 'Ngươi mới tới nên chưa biết. Ngồi gần tỷ ấy một lúc là tay chân tê cóng.'] },
          { ta: 'Tỷ ấy đã hại ai bao giờ chưa?' },
          { noi: ['dm', '…Chưa. Nhưng có ai dám ngồi thử đâu.'] },
        ] },
        { chu: 'Lại gần sư tỷ', roi: [] },
      ] },
      { noi: ['td', 'Nhìn gì? Sang bên đó mà ngồi. Bên đó đông vui.', 'td_ll2a'], zh: '看什么？去那边坐。那边热闹。' },
      { hoi: [
        { chu: '(Ngồi xuống, cách cô đúng ba bước)', than: 1, roi: [
          { noi: ['td', '…Bên này không có ai.', 'td_ll2b'], zh: '……这边没有人。' },
          { ta: 'Có tỷ.' },
          { noi: ['td', '(Đúng ba bước. Không thiếu bước nào.)'], tham: 1 },
        ] },
        { chu: '(Quay về chỗ cả đội)', roi: [{ noi: ['td', '…Ừ. Bên đó ấm hơn.', 'td_ll2c'], zh: '……嗯。那边暖和些。' }] },
      ] },
    ],
  },
  LL3: {
    ten: 'Nửa đêm', ai: 'td', sau: 'LL2', noi_o: 'll', // cùng một đêm với LL2 nên không có nghi (Julytus chốt 25/12/2026)
    buoc: [
      { tranh: 'll3a', ke: 'Nửa đêm, yêu thú xông vào trại. Cô ra hiệu cho cả đội lùi lại rồi lao lên trước, hàn khí trắng xóa cả một góc rừng.', nut: 'Chạy tới' },
      { noi: ['dm', 'Lùi lại! Đừng để dính hàn khí của tỷ ấy!'] },
      { tranh: 'll3b', ke: 'Yêu thú chết. Cô mệt mỏi ngã khuỵu xuống, sương trắng bám dần lên tay áo. Không ai dám tới gần.', ghi: 1, hoi: [
        { chu: '(Ôm củi tới, nhóm lửa bên cạnh cô)', than: 1, roi: [
          { noi: ['td', 'Lùi ra. Ba bước.', 'td_ll3a'], zh: '退开。三步。' },
          { ta: 'Đống lửa cách tỷ ba bước. Ta chỉ ngồi cạnh đống lửa thôi.' },
          { noi: ['td', '…Củi ướt mà cũng nhóm. Khói quá.', 'td_ll3b'], zh: '……柴都是湿的，也拿来烧。烟太大了。' },
          ...TAM_SU,
          { noi: ['td', '(Lửa bên này… lần đầu có người nhóm.)'], tham: 1 },
        ] },
        { chu: '(Đứng quay lưng về phía cô, canh cho tới sáng)', than: 1, roi: [
          { noi: ['td', 'Ngươi đứng đó làm gì?', 'td_ll3c'], zh: '你站在那里做什么？' },
          { ta: 'Tỷ canh cho cả đội rồi. Giờ tới lượt ta canh cho tỷ.' },
          { noi: ['td', '…Tùy ngươi.', 'td_ll3d'], zh: '……随便你吧。' },
          ...TAM_SU,
        ] },
        { chu: '(Lùi lại cùng mọi người)', roi: [{ noi: ['td', '…Ừ. Đứng đó là phải.', 'td_ll3e'], zh: '嗯，你站在那边，是对的。' }] },
      ] },
      { tranh: 'll3c', ke: 'Đường về, cô luôn đi cuối đoàn, để tuyết dưới chân mình không làm ai trượt. Bạn đi chậm lại, cách cô đúng ba bước.', nut: 'Đi tiếp' },
      { noi: ['td', 'Đi nhanh lên. Tụt lại rồi.', 'td_ll3f'], zh: '快点走。你落在后面了。' },
      { ta: 'Ta mới trượt chân một lần. Đi sau cho chắc.' },
    ],
  },
  TD2: {
    ten: 'Bát canh', ai: 'td', sau: 'LL3', nghi: 2 / 12,
    buoc: [
      { tranh: 'td2', ke: 'Bữa cơm đã tan từ lâu. Bát canh bên cạnh cô đã đóng băng.', nut: 'Lại gần' },
      { noi: ['td', 'Đồ ăn vào tay ta thì nguội. Ta quen rồi, không cần để ý.', 'td_2a'], zh: '饭菜到了我手里就会凉。我习惯了，不必在意。' },
      { hoi: [
        { chu: '(Múc bát khác, đưa thìa tới miệng cô)', than: 1, roi: [
          { ta: 'Tỷ đừng cầm. Há miệng ra.' },
          { noi: ['td', 'Ngươi… còn ra thể thống gì nữa.', 'td_2b'], zh: '你……成何体统。' },
          { noi: ['td', '(…Hóa ra canh này có vị gừng.)'], tham: 1 },
        ] },
        { chu: '(Đặt bát canh nóng xuống rồi đi)', roi: [{ noi: ['td', '…Ngươi để quên bát canh này.', 'td_2d'], zh: '……你的汤，忘了拿走。' }] },
      ] },
    ],
  },
  MO1: {
    ten: 'Hai bài vị', ai: 'mo', sau: 'TD2', nghi: 0.5,
    buoc: [
      { tranh: 'mo1', ke: 'Gian nhà nhỏ sau điện, cửa khép hờ. Mộ trưởng lão ngồi quay lưng ra ngoài, trước mặt là hai bài vị.', nut: 'Dừng lại bên cửa' },
      { noi: ['mo', 'Vợ ta. Còn đây… là con gái ta.', 'mo_1a'], zh: '那是我妻子。这个……是我女儿。', cach: '年长男性，低沉苍老，极慢，压抑着哀伤，说到女儿时停顿，声音发涩' },
      { noi: ['mo', 'Nếu còn sống, năm nay nó đã hơn hai mươi.', 'mo_1b'], zh: '若是还活着，今年……也该二十多岁了。', cach: '年长男性，低沉苍老，像在自言自语，缓慢，尾音轻轻叹息' },
      { hoi: [
        { chu: '(Bước vào, thắp một nén hương cùng ông)', than: 1, roi: [
          { noi: ['mo', 'Hai mươi năm nay, ngươi là người đầu tiên thắp hương cho con bé mà không nói câu chia buồn nào.', 'mo_1c'], zh: '二十年了。来给她上香，却不说一句节哀的人……你是头一个。', cach: '年长男性，低沉苍老，先沉默，克制而动容，语速很慢，句间停顿' },
          { noi: ['mo', '…Đa tạ.', 'mo_1d'], zh: '……多谢你了。', cach: '年长男性，低沉苍老，很轻，微微哽咽，真诚' },
        ] },
        { chu: '(Lặng lẽ khép cửa, đi ra)', roi: [{ noi: ['mo', '…Khép chặt vào. Gió lùa thì hương tắt.', 'mo_1e'], zh: '……把门关紧。风一吹，香就灭了。', cach: '年长男性，低沉苍老，冷淡疲惫，没有回头，缓慢' }] },
      ] },
    ],
  },
  TD4: {
    ten: 'Trước ngày giỗ', ai: 'td', sau: 'MO1', nghi: 1 / 12,
    buoc: [
      { tranh: 'td4', ke: 'Sau núi, sư tỷ đứng thẫn thờ một mình, nhìn mãi về phía xa.', nut: 'Chạy tới hỏi' },
      { ta: 'Sư tỷ, sao tỷ đứng đây một mình?' },
      { noi: ['td', 'Hai mươi năm trước, cả một tòa thành chết trong một đêm. Chỉ mình ta còn sống.', 'td_4a'], zh: '二十年前，整座城的人，一夜之间……都死了。只有我，活了下来。', cach: '年轻女子，声音清冷很轻，语速缓慢，像在回忆，压着悲伤，句间停顿' },
      { noi: ['td', 'Ngày mai là giỗ. Năm nào ta cũng cầm hương, mà không biết thắp cho ai.', 'td_4b'], zh: '明天是忌日。每年我都拿着香，却不知道……该为谁点。', cach: '年轻女子，声音清冷很轻，语速缓慢，迷茫，说到最后声音渐弱' },
      { noi: ['td', 'Tên cha mẹ, ta quên rồi.', 'td_4c'], zh: '爹娘的名字……我已经忘了。', cach: '年轻女子，声音清冷，近乎耳语，微微哽咽，很慢' },
      { hoi: [
        { chu: 'Vậy thắp cho cả thành. Trong đó có họ.', than: 1, roi: [
          { noi: ['td', '…Ừm. Trong đó có họ.', 'td_4d'], zh: '……嗯。他们，也在其中。', cach: '年轻女子，声音很轻，先沉默再开口，释然，带一点温柔' },
          { noi: ['td', 'Chuyện này, ngươi là người đầu tiên ta kể.', 'td_4e'], zh: '这件事，你是第一个……听我说的人。', cach: '年轻女子，声音清冷里透出温柔，缓慢，略带羞涩' },
          { noi: ['td', '(Hôm nay, {han} đứng gần hơn ba bước.)'], tham: 1 },
        ] },
        { chu: 'Chuyện cũ rồi, tỷ đừng nghĩ nữa.', roi: [{ noi: ['td', 'Ừm. Nổi gió rồi, ngươi về trước đi.', 'td_4g'], zh: '嗯。起风了，你先回去吧。', cach: '年轻女子，声音清冷平淡，收起情绪，疏离，轻轻叹息' }] },
      ] },
    ],
  },
};
