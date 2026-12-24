// Cốt truyện. Mỗi sự kiện là một chuỗi bước, main.js chạy lần lượt:
//   noi: [người, câu, tệp tiếng] · ta: câu người chơi nói
//   tranh: thẻ tranh, tên tệp trong tranh/ (webp 1120x700) · ke: lời kể 1-2 câu ngắn · nut: chữ trên nút
//   hoi: [{ chu, roi }] nút chọn; chữ đặt trong ngoặc tròn là hành động, không phải lời nói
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
        { chu: '(Lùi lại đúng ba bước)', roi: [{ noi: ['td', 'Được. Ngươi nghe lời hơn ta tưởng.', 'td_1_1e'], zh: '很好。你比我想的，要听话。' }] },
        { chu: '(Bước tới một bước)', roi: [{ noi: ['td', 'Ta nói rồi. Ba bước.', 'td_1_1f'], zh: '我说过了。三步。' }] },
      ] },
    ],
  },
};
