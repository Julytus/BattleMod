// DANH SÁCH FILE NỘI DUNG. Thêm một hệ: tạo thư mục data/he/<hệ>/ có skills.js và looks.js, rồi thêm tên vào HE.
// Thêm file hiệu ứng hoặc hình dùng chung: ghi thêm một dòng vào FILES.
// Nhiều file được cùng export một tên (SKILLS, LOOKS, EFFECTS, FOES): bộ nạp gộp lại, trùng mã thì báo lỗi.
const HE = ['kim', 'tho', 'hoa', 'loi', 'bang'];

export const FILES = [
  'data/rules.js',
  'data/maps.js',
  'data/loadout.js',
  'data/foes.js',
  'data/tran.js',
  'data/effects/hai.js',
  'data/effects/khong_che.js',
  'data/effects/ho_tro.js',
  'data/looks/chung.js',
  'data/looks/quai.js',
  ...HE.flatMap((he) => [`data/he/${he}/skills.js`, `data/he/${he}/looks.js`]),
];
