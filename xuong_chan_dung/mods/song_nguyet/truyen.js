// Cốt truyện. Mỗi sự kiện là một chuỗi bước, main.js chạy lần lượt:
//   noi: [người, câu, tệp tiếng] · ta: câu người chơi nói
//   tranh: thẻ tranh, tên tệp trong tranh/ (webp 1120x700) · ke: lời kể 1-2 câu ngắn · nut: chữ trên nút
//   sau: sự kiện phải xong trước; có sau thì mở khi người chơi tới tận nơi bấm Trò chuyện, không có thì tự mở khi vào tông
//   nghi: số năm trong game phải trôi qua kể từ khi xong sự kiện đứng trước (1 / 12 là một tháng); không ghi là nối ngay, chỉ dành cho cảnh mà người chơi phải tự đi tới nơi khác (LL2, 2.2): các cảnh còn lại phải có giãn cách (Julytus chốt 25/12/2026). Từ 2.2 tới KT6 khoảng bảy tháng, vẫn chưa tới ngày giỗ kế tiếp. Từ 1.1 tới TD4 cộng lại 10 tháng, chưa kể đường đi: phải dưới một năm, vì giỗ mỗi năm một lần, dài hơn thì đã có một lần giỗ trôi qua mà không ai nhắc
//   {han} trong câu: hắn hoặc muội ấy, theo giới tính người chơi · cach: lời dặn cách đọc cho giong_web.py
//   noi thiếu tệp tiếng: câu chưa có giọng, chỉ hiện chữ; thieu là tên tệp sẽ làm (giong_mau/giong_web.py), có tệp rồi thì chuyển tên vào noi · than: điểm thân của nút, tính lại được từ nút đã ghi trong xong
//   tham: 1 là lời nghĩ thầm: câu đặt trong ngoặc, chữ nghiêng, KHÔNG có giọng (người dùng chốt 24/12/2026)
//   di: người ấy lặng lẽ bỏ đi, không nói gì; đặt ở bước cuối
//   noi_o: 'll': cảnh mở ở nơi lịch luyện (vùng hoang gần tông nhất, main.js tự chọn) chứ không ở chỗ người ấy; {noi} trong câu là tên nơi đó. 'thanh': tòa thành gần tông nhất, tên là {thanh}. Sự kiện không có hoi thì ghi xong khi đọc hết
//   hoi: [{ chu, roi }] nút chọn; chữ đặt trong ngoặc tròn là hành động, không phải lời nói
//   tranh kèm hoi: thẻ có nhiều nút thay cho nut, không ghi vào xong. lai: 1 là nói xong thì về lại thẻ, nút ấy biến mất. ghi: 1 ở thẻ: đây là lượt chọn chính, có ghi vào xong
//   người nói 'dm': đồng môn, người trẻ nhất đang ở tông của người chơi (main.js tự chọn), KHÔNG có giọng: chỉ nhân vật chính có giọng (người dùng chốt 25/12/2026)
//   người nói 'qs': quản sự, người lớn tuổi nhất tông ngoài cốt truyện; 'hau': người hầu, chỉ nghe tiếng, không hiện hình; cũng không có giọng
//   phu: 1 ở bước có hoi: lượt chọn phụ, không ghi vào xong (xong chỉ giữ nút của lượt chọn chính)
//   neu: [sự kiện, nút]: bước chỉ hiện khi ở sự kiện ấy đã chọn đúng nút đó; đặt ở cả sự kiện thì không thỏa là bỏ qua, sự kiện sau nối thẳng vào cái đứng trước nó
//   lua: 'kt' hoặc 'td' ở nút: chọn nút này là đã lừa người ấy; các chương sau tính lại từ xong, không ghi cờ riêng
//   an: 1: chỉ nghe tiếng người ấy, không thấy người
//   vang: 1: người ấy không đứng trong khung và không nói gì · dong: chữ thay cho "... có chuyện" ở cột Trước mắt · lap: 1: cảnh nhỏ xem lại được, không ghi vào xong
// Không viết lời kể trong khung đối thoại (người dùng chốt 24/12/2026): hai người đứng yên khi nói; việc gì cần thấy thì vẽ vào thẻ tranh. Lời kể chỉ nằm trong thẻ tranh, theo cách dẫn truyện của DLC Ngũ Đóa Kim Hoa.
// zh là câu tiếng Trung của tệp tiếng (giong_mau/nhan_giong.py đọc từ đây).
export const TRUYEN = {
  '1.1': {
    ten: 'Ba bước', ai: 'td',
    buoc: [
      { tranh: '1_1a', ke: 'Sáng sớm. Có người đã đứng đợi trên bậc đá.', nut: 'Bước tới' },
      { noi: ['td', 'Mộ Tuyết Dao, đại đệ tử. Từ hôm nay ta dẫn dắt ngươi.', 'td_1_1a'], zh: '慕雪瑶，首席大弟子。从今天起，由我来带你。' },
      { noi: ['td', 'Đứng yên đó. Ba bước. Đừng để ta phải nhắc lần nữa.', 'td_1_1b'], zh: '站在那里别动。三步。别让我再说第二遍。' },
      { tranh: '1_1b', ke: 'Bạn trượt chân. Cô đưa tay ra, rồi rụt lại.', nut: 'Tự đứng dậy' },
      { noi: ['td', '…Bậc đá trơn. Nhìn đường mà đi.', 'td_1_1c'], zh: '……台阶滑，走路看着点。' },
      { hoi: [
        { chu: 'Vì sao phải ba bước?', roi: [{ noi: ['td', 'Không phải chuyện ngươi cần biết.', 'td_1_1d'], zh: '这不是你该知道的事。' }] },
        { chu: '(Lùi lại đúng ba bước)', roi: [{ di: 1 }] },
        { chu: '(Bước tới một bước)', roi: [{ noi: ['td', 'Ta nói rồi. Ba bước.', 'td_1_1f'], zh: '我说过了。三步。' }] },
      ] },
    ],
  },
  LL1: {
    ten: 'Hẹn lịch luyện', ai: 'td', sau: '1.1', nghi: 1 / 12,
    buoc: [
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
  TD2: {
    ten: 'Bát canh', ai: 'td', sau: 'LL2', nghi: 2 / 12,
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
  '2.1': {
    ten: 'Lên đường', ai: 'mo', sau: 'TD4', nghi: 1 / 365,
    buoc: [
      { noi: ['mo', 'Hôm nay xuống {thanh} dâng hương. Xong là về.', 'mo_21a'], zh: '今天下山，去城里上香。上完香，就回来。' },
      { noi: ['mo', 'Dao nhi, con đứng ở rìa thành như mọi năm. Đừng tới cuối phố.', 'mo_21b'], zh: '瑶儿，你和往年一样，留在城边。……别去街尾。' },
      { noi: ['td', 'Vâng, sư phụ.', 'td_21a'], zh: '是，师父。' },
      { noi: ['td', 'Ngươi… đi cùng đoàn, hay đi cùng ta?', 'td_21b'], zh: '你……是跟大家一起走，还是……跟我走？' },
      { hoi: [
        { chu: 'Ta đi cùng tỷ.', than: 1, roi: [
          { noi: ['td', 'Rìa thành không có gì để xem đâu.', 'td_21c'], zh: '城边……没什么好看的。' },
          { noi: ['td', '(…Nhưng năm nay, có người đi cùng.)'], tham: 1 },
        ] },
        { chu: 'Ta đi cùng đoàn, lát nữa sang tìm tỷ.', roi: [{ noi: ['td', 'Tùy ngươi.', 'td_21d'], zh: '……那，就随你吧。' }] },
      ] },
    ],
  },
  '2.2': { // gồm cả 2.3 của kịch bản, vì hai cảnh nối liền. Nút đã chọn (cảm ơn hay im lặng) quyết định câu mở đầu của KT1
    ten: 'Sương trắng', ai: 'td', sau: '2.1', noi_o: 'thanh',
    buoc: [
      { tranh: '2_2a', ke: 'Quảng trường {thanh}. Hương mới cháy được một nửa thì gió ngừng thổi.', nut: 'Ngoảnh lại' },
      { tranh: '2_2b', ke: 'Sương trắng tràn tới, ai cũng bỏ chạy. Chỗ sư tỷ đứng ở ngay phía trong.', nut: 'Chạy vào trong sương' },
      { tranh: '2_2c', ke: 'Cô nằm giữa tâm băng, mắt nhắm nghiền. Trên cổ tay, vân băng trắng lan theo mạch máu.', nut: 'Cõng cô lên' },
      { tranh: '2_3', ke: 'Có người bước ngược vào trong sương. Bà giơ tay, hàn khí cả con phố chảy về phía bà.', nut: 'Dừng lại' },
      { noi: ['kt', '…Hóa ra ngươi còn sống.', 'kt_22a'], zh: '……原来，你还活着。' },
      { hoi: [
        { chu: 'Đa tạ tiền bối đã cứu người.', roi: [{ noi: ['kt', 'Cả thành này, chỉ có ngươi nói câu ấy.', 'kt_22b'], zh: '满城的人……只有你，说了这句话。' }] },
        { chu: '(Im lặng cúi đầu)', roi: [{ noi: ['kt', 'Lạnh thì đi nhanh lên. Cô bé kia không chờ được đâu.', 'kt_22c'], zh: '冷，就走快些。那孩子，可等不了太久。' }] },
      ] },
    ],
  },
  // Chương 3 mở sau chương 2 năm ngày, không chờ một năm: phải cứu người (Julytus chốt 25/12/2026). Xong 2.2 thì Khuynh Thành dọn sang ở tông của người chơi (main.js, hanhXong) và mặc áo trắng viền lam (loi.js, ao).
  '3.1': {
    ten: 'Buổi xét hỏi', ai: 'mo', sau: '2.2', nghi: 5 / 365,
    buoc: [
      { tranh: '3_1', ke: 'Hàn khí theo chân bà tràn vào điện. Không ai dám đứng gần.', nut: 'Bước vào điện' },
      { noi: ['kt', 'Nếu ta muốn đi, ở đây không ai cản được. Vậy nên các vị cứ yên tâm mà hỏi.', 'kt_31a'], zh: '我若想走，这里没人拦得住。所以诸位，尽管放心问。' },
      { noi: ['mo', 'Hàn khí hôm đó có phải của đại trưởng lão không?', 'mo_31a'], zh: '那日的寒气，可是大长老所为？' },
      { noi: ['kt', 'Ta nói không phải thì các vị có tin không?', 'kt_31b'], zh: '我说不是，诸位……信么？' },
      { noi: ['kt', 'Hơn mười đệ tử kia, hàn khí còn trong người. Phải hút ra từng chút một, không vội được.'], zh: '那十几个弟子，寒气还在体内。得一点一点往外吸，急不得。', thieu: 'kt_31e' },
      { noi: ['kt', 'Việc đó chỉ ta làm được. Ta ở lại một thời gian. Hỏi tội thì để sau.'], zh: '这件事，只有我能做。我会留下一段时日。问罪的事，以后再说。', thieu: 'kt_31f' },
      { hoi: [
        { chu: 'Lúc đó ta cõng đại sư tỷ ra từ…', roi: [{ noi: ['mo', 'Ngươi vừa từ chỗ lạnh ra, đầu óc còn chưa tỉnh. Lui xuống.', 'mo_31b'], zh: '你刚从寒气里出来，神志未清。退下！' }] },
        { chu: '(Không nói gì)', roi: [] },
      ] },
      { noi: ['mo', 'Đại trưởng lão ở biệt viện phía tây. Dao nhi cần tĩnh dưỡng, từ nay không ai được tới gần.', 'mo_31c'], zh: '大长老，住西边别院。瑶儿需要静养，从今日起，谁也不许靠近。' },
    ],
  },
  '3.2': {
    ten: 'Việc mang trà', ai: 'mo', sau: '3.1', nghi: 5 / 365, dong: 'Quản sự có chuyện',
    buoc: [
      { tranh: '3_2', ke: 'Đại trưởng lão Cơ Khuynh Thành ở lại biệt viện phía tây. Trời chưa vào đông mà quanh bà đã có tuyết. Không ai dám tới gần.', nut: 'Có người gọi bạn' },
      { noi: ['qs', 'Biệt viện phía tây đang thiếu người mang trà cho Cơ đại trưởng lão. Ai cũng sợ, không chịu đi.'] },
      { noi: ['qs', 'Hôm ở trong thành, ngươi gặp bà ấy rồi mà vẫn bình an. Từ mai, việc này giao cho ngươi.'] },
      { hoi: [
        { chu: 'Vâng.', roi: [] },
        { chu: 'Sao lại là ta?', roi: [{ noi: ['qs', 'Vì những người khác đều đã từ chối rồi.'] }] },
      ] },
    ],
  },
  KT1: {
    ten: 'Chén trà đầu tiên', ai: 'kt', sau: '3.2', nghi: 1 / 365,
    buoc: [
      { neu: ['2.2', 0], noi: ['kt', 'Là người biết nói cảm ơn hôm trước. Vào đi.', 'kt_1a'], zh: '是那天会道谢的人啊。进来吧。' },
      { neu: ['2.2', 1], noi: ['kt', 'Là người không biết nói cảm ơn hôm trước. Thôi, vào đi.', 'kt_1b'], zh: '是那天不会道谢的人啊。罢了，进来吧。' },
      { neu: ['2.2', 1], phu: 1, hoi: [
        { chu: 'Hôm đó ta vội quá. Đa tạ tiền bối.', roi: [{ noi: ['kt', 'Muộn mấy ngày. Nhưng ta nhận.', 'kt_1k'], zh: '晚了几天。不过，我收下了。' }] },
        { chu: '(Đặt chén trà xuống)', roi: [{ noi: ['kt', 'Vẫn không nói. Được, ta quen rồi.', 'kt_1l'], zh: '还是不说话。行，我习惯了。' }] },
      ] },
      { tranh: 'kt1', ke: 'Bà nhấp một ngụm trà, khẽ nhíu mày.', nut: 'Ngồi xuống' },
      { noi: ['kt', 'Nguội. Mà thôi, trà nào tới tay ta cũng vậy.', 'kt_1c'], zh: '凉了。……算了，什么茶到我手里，都一样。' },
      { noi: ['kt', 'Ở đây buồn quá, chơi một trò đi. Mỗi lần mang trà tới, mỗi người được hỏi một câu. Phải trả lời thật.', 'kt_1d'], zh: '这里太闷了，玩个游戏吧。每次送茶来，我们各问一个问题。必须说真话。' },
      { noi: ['kt', 'Ta trước. Trong lòng ngươi có ai chưa?', 'kt_1e'], zh: '我先来。你心里……有人了吗？' },
      { hoi: [
        { chu: '…Có rồi.', than: 1, roi: [
          { noi: ['kt', 'Đỏ mặt rồi. Vậy là có từ lâu, hay là vừa mới có?', 'kt_1f'], zh: '脸红了。那是早就有了，还是刚刚才有？' },
          { ta: 'Đó là câu thứ hai.' },
          { noi: ['kt', 'Học nhanh đấy. Mai lại tới.', 'kt_1g'], zh: '学得真快。明天再来。' },
        ] },
        { chu: 'Chưa có ai.', than: 1, roi: [{ noi: ['kt', 'Thật không? Tiếc cho mấy cô nương trong tông quá.', 'kt_1h'], zh: '真的？那可惜了，宗里那些姑娘。' }] },
        { chu: 'Đại sư tỷ dặn ta không được nói chuyện này.', lua: 'kt', roi: [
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
      { ta: 'Sư tỷ, tỷ bị bệnh gì vậy? Cho ta vào thăm được không?' },
      { noi: ['td', 'Tu vi ngươi quá yếu. Lại gần ta chỉ có chết. Về đi.', 'td_5a'], zh: '你修为太弱。靠近我，只有死路一条。……回去吧。' },
      { hoi: [
        { chu: 'Ta không sợ.', than: 1, roi: [{ noi: ['td', 'Ngươi cút đi.', 'ai_cut_di'], zh: '你给我滚。' }] },
        { chu: '(Lặng lẽ quay về)', roi: [] },
      ] },
      { tranh: 'td5d', ke: 'Sau cánh cửa, cô ngồi co vào một góc, sương trắng phủ quanh người.', nut: 'Tiếp' },
      { tranh: 'td5c', ke: 'Sáng hôm sau, bát canh trước cửa đã vơi một nửa.', nut: 'Về thôi' },
    ],
  },
  // Chương 4, Lò than (Julytus chốt 25/12/2026): Khuynh Thành ở lại một thời gian để cứu người.
  '4.1': { // xong['4.1']: 0 là đã ở lại, mở KT2
    ten: 'Đêm phát bệnh', ai: 'kt', sau: 'KT1', nghi: 30 / 365,
    buoc: [
      { tranh: '4_1', ke: 'Nửa đêm, người hầu bỏ chạy hết. Trong phòng bà, tuyết đang rơi.', nut: 'Bước vào' },
      { noi: ['kt', 'Ra ngoài. Ai cũng chạy rồi, ngươi còn đứng đó làm gì?', 'kt_41a'], zh: '出去。人都跑了，你还站在这儿做什么？' },
      { hoi: [
        { chu: '(Nhóm lò than, ngồi xuống)', roi: [{ noi: ['kt', 'Lửa ấy không ấm được ta đâu.', 'kt_41b'], zh: '那点火，暖不了我。' }, { ta: 'Vậy thì ấm ta. Ta ngồi đây.' }] },
        { chu: '(Chạy đi gọi người)', roi: [{ noi: ['kt', 'Quay lại à? Ta tưởng ngươi cũng chạy rồi.', 'kt_41c'], zh: '回来了？我还以为，你也跑了。' }] },
      ] },
    ],
  },
  '4.2': {
    ten: 'Vân băng', ai: 'kt', sau: '4.1', nghi: 10 / 365,
    buoc: [
      { tranh: '4_2', ke: 'Tay áo bà trượt xuống. Vân băng trên cổ tay giống hệt của sư tỷ.', nut: 'Nhìn kỹ' },
      { noi: ['kt', 'Sao? Ngươi nhìn đủ chưa?', 'kt_42a'], zh: '怎么？看够了没有？' },
      { hoi: [
        { chu: 'Đây là bệnh gì?', roi: [
          { noi: ['kt', 'Hàn thể bẩm sinh. Trong họ ta có vài người mắc, phần lớn chết yểu.', 'kt_42b'], zh: '先天寒体。我族里有几个人得过，大多早夭。' },
          { noi: ['kt', 'Trước kia ta có một thứ trấn được nó. Hai mươi năm trước bị người ta trộm mất.', 'kt_42c'], zh: '从前，我有一件东西能压住它。二十年前，被人偷走了。' },
          { noi: ['kt', 'Ngươi có sợ không?', 'kt_42d'], zh: '你……怕不怕？' },
          { ta: 'Có. Nhưng mai ta vẫn mang trà tới.' },
        ] },
        { chu: '(Im lặng)', roi: [
          { noi: ['kt', 'Ngươi nhìn thứ này không giống người mới thấy lần đầu.', 'kt_42e'], zh: '你看它的样子，不像是第一次见。' },
          { noi: ['kt', 'Thôi. Khi nào muốn nói thì nói.', 'kt_42f'], zh: '算了。什么时候想说，再说吧。' },
        ] },
      ] },
    ],
  },
  KT2: {
    ten: 'Lò than còn đỏ', ai: 'kt', sau: '4.2', nghi: 15 / 365, neu: ['4.1', 0],
    buoc: [
      { ta: 'Sao người còn giữ cái lò than này?' },
      { noi: ['kt', 'Để hâm trà.', 'kt_2a'], zh: '温茶用的。' },
      { ta: 'Trong phòng đâu có ấm.' },
      { hoi: [
        { chu: '(Hôm sau mang tới một cái ấm)', than: 1, roi: [{ noi: ['kt', 'Vạch trần người ta mà còn mang theo tang vật. Đặt đó đi.', 'kt_2b'], zh: '拆穿我也就罢了，还带着赃物上门。放那儿吧。' }] },
        { chu: '(Không nói gì)', roi: [{ noi: ['kt', 'Nhìn cái gì. Uống trà đi.', 'kt_2c'], zh: '看什么看。喝你的茶。' }] },
      ] },
    ],
  },
  KT3: {
    ten: 'Sương trên tóc', ai: 'kt', sau: 'KT2', nghi: 30 / 365,
    buoc: [
      { noi: ['kt', 'Hôm nay tới muộn. Hay là giữa đường gặp cô nương nào giữ lại…', 'kt_3a'], zh: '今天来晚了。莫不是半路上，被哪位姑娘留住了……' },
      { tranh: 'kt3', ke: 'Bà quay đi. Trên tóc đọng một lớp sương mỏng.', ghi: 1, hoi: [
        { chu: '(Đưa tay phủi đi)', than: 1, roi: [{ noi: ['kt', '…Ta vừa nói tới đâu rồi?', 'kt_3b'], zh: '……我刚才，说到哪儿了？' }] },
        { chu: 'Trên tóc người có sương.', roi: [{ noi: ['kt', 'Vậy à.', 'kt_3c'], zh: '是么。' }] },
      ] },
    ],
  },
  KT4: {
    ten: 'Chén trà rơi', ai: 'kt', sau: 'KT3', nghi: 30 / 365,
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
  cua: { // từ 2.2 tới TD5: bấm Trò chuyện với cô mà không có sự kiện nào thì gặp cánh cửa này
    ten: 'Cửa khóa', ai: 'td', lap: 1, vang: 1,
    buoc: [{ tranh: 'td5a', ke: 'Cửa khóa chặt. Bạn gọi mấy tiếng, không ai trả lời.', nut: 'Quay về' }],
  },
};
/** Bị đuổi: từ TD5 tới 5.2, mỗi lần tới thăm là một câu, lần lượt. Tệp có sẵn. */
export const DUOI = [['Còn tới làm gì? Không hiểu lời ta nói sao?', 'xuenv011'], ['Ngươi… sao lại tới nữa rồi?', 'xuenv008'], ['Cứ chạy tới đây mãi, không cần mạng nữa à?', 'xuenv006'], ['Ngươi cút đi.', 'ai_cut_di']]
  .map(([cau, tep], i) => { const k = `duoi${i}`; TRUYEN[k] = { ten: 'Bị đuổi', ai: 'td', lap: 1, an: 1, buoc: [{ tranh: 'td5d', ke: 'Cô vẫn ngồi trong góc, không ngẩng lên.', nut: 'Gọi cô' }, { noi: ['td', cau, tep] }] }; return k; });
