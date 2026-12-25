// Nhân vật của mod: tên, hình, bậc trong tông, màu tên. Khóa (td, mo, kt...) là tên dùng trong noi, ai và trong modData của kiếp: đừng đổi.
export const NGUOI = {
  td: { ten: 'Mộ Tuyết Dao', hinh: 'woman/body/10010103', bac: 'core_disciple', chuc: 'Đại đệ tử', tuoi: 25, tuChat: 'thien_kieu', tuVi: [2, 2], mau: '#8fb8d8' }, // cốt truyện, lời ở các chương. tuVi: [cảnh giới, tiểu cảnh giới] lúc xuất hiện, ít nhất chừng này; 2,2 là Trúc Cơ Hậu kỳ (Julytus chốt 26/12/2026). Sau đó tự lên theo năm tháng và theo người chơi (ma/hanh_dong.js, mucTuVi)
  mo: { ten: 'Mộ trưởng lão', hinh: 'npc/6110', bac: 'elder', chuc: 'Trưởng lão', gioi: 'nam', tuoi: 60, tuVi: [3, 0], mau: '#b9a27a' }, // sư phụ của Tuyết Dao; tuoi là tuổi nhỏ nhất, tu vi cao thì già hơn
  kt: { ten: 'Cơ Khuynh Thành', hinh: 'woman/body/226454077', rieng: 'kt', ao: [{ canh: ['KT5', 'HD'], hinh: 'woman/body/226454075', rieng: 'kt3' }, { sau: '2.2', hinh: 'woman/body/226454076', rieng: 'kt2' }], bac: 'guardian', chuc: 'Đại trưởng lão', tuoi: 40, tuVi: [3, 1], mau: '#d8c48f' }, // ao: áo khác, lấy cái đầu tiên hợp. sau: mặc từ khi xong sự kiện ấy, không đổi ngay giữa cảnh ấy (trắng viền lam, từ cảnh xét hỏi); canh: chỉ mặc trong các cảnh ấy (áo hồng: Áo hồng, Hội đèn). rieng: hình nằm trong hinh/ của mod này (cong_cu_song_nguyet/dong_hinh.py), Quỷ Cốc Dị Dung chưa có
  suong: { ten: 'Hàn Nguyệt Sương', hinh: 'woman/body/10010103', bac: 'core_disciple', mau: '#8fb8d8' },
  dao: { ten: 'Thư Nguyệt Dao', hinh: 'npc/jinhua_shuxian', bac: 'inner_disciple', mau: '#c9a86a' },
};
