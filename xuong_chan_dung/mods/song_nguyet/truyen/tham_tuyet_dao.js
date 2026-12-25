// Tới thăm Mộ Tuyết Dao lúc cô không có chuyện: cảnh nhỏ xem lại được, không ghi vào xong. Cách viết một bước: đầu index.js.
const CANH = {
  cua: { // từ 2.2 tới TD5: bấm Trò chuyện với cô mà không có sự kiện nào thì gặp cánh cửa này
    ten: 'Cửa khóa', ai: 'td', lap: 1, vang: 1,
    buoc: [{ tranh: 'td5a', ke: 'Cửa khóa chặt. Bạn gọi mấy tiếng, không ai trả lời.', nut: 'Quay về' }],
  },
};
/** Bị đuổi: từ TD5 tới 5.2, mỗi lần tới thăm là một câu, lần lượt. Tệp có sẵn. */
export const DUOI = [['Còn tới làm gì? Không hiểu lời ta nói sao?', 'xuenv011'], ['Ngươi… sao lại tới nữa rồi?', 'xuenv008'], ['Cứ chạy tới đây mãi, không cần mạng nữa à?', 'xuenv006'], ['Ngươi cút đi.', 'ai_cut_di']]
  .map(([cau, tep], i) => { const k = `duoi${i}`; CANH[k] = { ten: 'Bị đuổi', ai: 'td', lap: 1, an: 1, buoc: [{ tranh: 'td5d', ke: 'Cô vẫn ngồi trong góc, không ngẩng lên.', nut: 'Gọi cô' }, { noi: ['td', cau, tep] }] }; return k; });

export default CANH;
