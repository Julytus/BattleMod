// Chương 4: Lò than. Cách viết một bước: đầu index.js.
export default {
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
          { noi: ['kt', 'Ngươi có sợ không?', 'kt_42d'], zh: '你……怕不怕？' },
          { ta: 'Có. Nhưng mai ta vẫn mang trà tới.' },
        ] },
        { chu: '(Im lặng)', roi: [
          { noi: ['kt', 'Ngươi nhìn thứ này không giống người mới thấy lần đầu.', 'kt_42e'], zh: '你看它的样子，不像是第一次见。' },
          { noi: ['kt', 'Thôi. Khi nào muốn nói thì nói.', 'kt_42f'], zh: '算了。什么时候想说，再说吧。' },
        ] },
      ] },
      { noi: ['kt', 'Trước kia ta có một thứ trấn được nó. Hai mươi năm trước bị người ta trộm mất.', 'kt_42c'], zh: '从前，我有一件东西能压住它。二十年前，被人偷走了。' },
      { noi: ['kt', 'Đại sư tỷ của ngươi có đeo vật gì bên người không?', 'kt_42g'], zh: '你大师姐身上，可戴着什么东西？' },
      { ta: '…Ta không biết.' },
      { ta: '(Nếu món đó ở chỗ sư tỷ, lấy lại rồi thì tỷ ấy sẽ ra sao?)', tham: 1 },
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
};
