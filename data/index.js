// DANH SÁCH FILE NỘI DUNG. Thêm một hệ: tạo thư mục data/he/<hệ>/ có skills.js và looks.js, rồi thêm tên vào HE.
// Thêm file hiệu ứng hoặc hình dùng chung: ghi thêm một dòng vào FILES.
// Nhiều file được cùng export một tên (SKILLS, LOOKS, EFFECTS, FOES): bộ nạp gộp lại, trùng mã thì báo lỗi.
const HE = ['kim', 'tho', 'hoa', 'loi', 'bang'];

const CHAT_HE = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'loi', 'bang', 'phong', 'am', 'vo_sac']; // hệ nào của game cũng phải có chất liệu

export const FILES = [
  'data/rules.js',
  'data/maps.js',
  'data/loadout.js',
  'data/foes.js',
  'data/tran.js',
  'data/ho.js',
  'data/dien.js',
  'data/effects/hai.js',
  'data/effects/khong_che.js',
  'data/effects/ho_tro.js',
  'data/looks/chung.js',
  'data/looks/quai.js',
  ...['vu_khi', 'phap_thuat', 'ho_tro', 'yeu_thu', 'thien_dia', 'ta_dao', 'am_an'].map((n) => `data/looks/dien_${n}.js`),
  'data/he/loi/rieng.js',
  ...CHAT_HE.map((he) => `data/he/${he}/chat.js`),
  ...HE.flatMap((he) => [`data/he/${he}/skills.js`, `data/he/${he}/looks.js`]),
];
