// LỐI DIỄN: một loại chiêu ra đòn và hiện hình thế nào. Nhóm chiêu nào dùng lối nào: data/ho.js. Màu, hạt, hình theo hệ: data/he/<hệ>/chat.js.
// look: tên hàm hình ở data/looks/dien_*.js theo nhịp (cast, fly, hit, end, boom, link).
// hero, foe: riêng cho từng phạm vi single, body, spread, all: { shape, look }. Không ghi shape thì dùng TRAN_HERO, TRAN_FOE trong data/tran.js; look ghi thêm thì đè lên look chung.
//      foe còn ghi được range, windup, hold. Đạn không ghi image thì bay bằng hình dan của chất liệu.
// direct: hàm hình cho chiêu không cần ngắm (thủ, hồi, lệnh).
// hinh: hình dùng chung mà lối này cần, để tải trước trận. Phải có trong HINH.

const SWORD = 'img/qcbh/kim/dan.webp', CHAIN = 'img/qcbh/chung/xich.webp', SHIELD = 'img/qcbh/chung/khien.webp', LOTUS = 'img/qcbh/chung/hoa_sen.webp', STRIKE = 'img/qcbh/loi/no.webp', CIRCLE = 'img/qcbh/chung/vong_tran.webp';

/** Hình dùng chung mọi hệ. thay: hình mực của game khi thiếu file. grey: đổi sang xám sáng lúc tải để nhuộm được màu của hệ. */
export const HINH = {
  [SWORD]: { thay: 'kiem_khi_4' },
  [CHAIN]: { thay: 'xich', grey: true },
  [SHIELD]: { thay: 'khien_b', grey: true },
  [LOTUS]: { thay: 'hoi_xuan_b', grey: true },
  [STRIKE]: { thay: 'set', grey: true },
  [CIRCLE]: { thay: 'vong_an', grey: true },
};

export const DIEN = {
  // Một thanh kiếm; lan: chùm kiếm phóng ra; cả phe: mưa kiếm
  kiem_phi: {
    look: { cast: 'kiem_ra', fly: 'kiem_bay', hit: 'kiem_trung', end: 'kiem_het' },
    hero: {
      single: { shape: { type: 'bolt', image: SWORD, hidden: true, speed: 950, size: 230, radius: 20, seconds: 0.9 } },
      body: { look: { cast: 'dao_quet' } },
      spread: { shape: { type: 'bolt', image: SWORD, hidden: true, speed: 1000, size: 150, radius: 18, seconds: 0.75, count: 6, spread: 46, pierce: true } },
      all: { look: { cast: 'kiem_mua', boom: 'kiem_vang' } },
    },
    foe: { single: { shape: { type: 'bolt', image: SWORD, hidden: true, speed: 600, size: 116, radius: 16, seconds: 2.2 } }, spread: { look: { cast: 'kiem_mua', boom: 'kiem_vang' } }, all: { look: { cast: 'kiem_mua', boom: 'kiem_vang' } } },
  },
  // Vết chém lưỡi liềm bay đi, để lại rãnh trên đất
  dao_tram: {
    look: { cast: 'dao_ra', fly: 'dao_bay', hit: 'dao_trung', end: 'dao_het' },
    hero: {
      single: { shape: { type: 'bolt', image: 'kiem_khi_5', speed: 900, size: 130, radius: 24, seconds: 0.8 } },
      body: { look: { cast: 'dao_quet' } },
      spread: { shape: { type: 'bolt', image: 'kiem_khi_5', speed: 950, size: 200, radius: 64, seconds: 0.6, pierce: true, grow: 1.5 } },
      all: { look: { cast: 'dao_tu', boom: 'dao_xoay' } },
    },
    foe: { single: { shape: { type: 'bolt', image: 'kiem_khi_5', speed: 600, size: 96, radius: 16, seconds: 2.2 } }, spread: { look: { cast: 'dao_tu', boom: 'dao_xoay' } }, all: { look: { cast: 'dao_tu', boom: 'dao_xoay' } } },
  },
  // Tên và kim: nhỏ, rất nhanh, cắm lại một lúc
  tien_xa: {
    look: { cast: 'tien_ra', fly: 'tien_bay', hit: 'tien_trung', end: 'tien_cam' },
    hero: {
      single: { shape: { type: 'bolt', image: 'ten', turn: 45, speed: 1300, size: 84, radius: 14, seconds: 0.75 } },
      spread: { shape: { type: 'bolt', image: 'ten', turn: 45, speed: 1200, size: 70, radius: 13, seconds: 0.65, count: 8, spread: 52, pierce: true } },
      all: { look: { cast: 'tien_mua', boom: 'tien_vang' } },
    },
    foe: { single: { shape: { type: 'bolt', image: 'ten', turn: 45, speed: 700, size: 72, radius: 14, seconds: 2 } }, spread: { look: { cast: 'tien_mua', boom: 'tien_vang' } }, all: { look: { cast: 'tien_mua', boom: 'tien_vang' } } },
  },
  // Chưởng ép không khí thành từng lớp; lan: bàn tay lớn ấn xuống
  quyen_chuong: {
    look: { cast: 'chuong_ra', fly: 'chuong_bay', hit: 'chuong_trung', end: 'chuong_het' },
    hero: {
      single: { shape: { type: 'bolt', image: 'chuong_2', speed: 820, size: 116, radius: 26, seconds: 0.85 } },
      body: { look: { cast: 'quyen_dam' } },
      spread: { look: { cast: 'chuong_ep', boom: 'chuong_an' } }, all: { look: { cast: 'chuong_ep', boom: 'chuong_an' } },
    },
    foe: { single: { shape: { type: 'bolt', image: 'chuong_2', speed: 600, size: 88, radius: 16, seconds: 2.2 } }, spread: { look: { cast: 'chuong_ep', boom: 'chuong_an' } }, all: { look: { cast: 'chuong_ep', boom: 'chuong_an' } } },
  },
  // Hơi phun nhiều lớp; lan: hình nón trước mặt
  hoa_phun: {
    look: { cast: 'phun_ra', fly: 'phun_bay', hit: 'phun_trung', end: 'phun_het' },
    hero: {
      single: { shape: { type: 'bolt', speed: 760, size: 92, radius: 26, seconds: 0.85 } },
      spread: { shape: { type: 'arc', range: 390, angle: 62 }, look: { cast: 'phun_non' } },
      all: { look: { cast: 'phun_tu', boom: 'phun_vong' } },
    },
    foe: { spread: { look: { cast: 'phun_tu', boom: 'phun_vong' } }, all: { look: { cast: 'phun_tu', boom: 'phun_vong' } } },
  },
  // Mây hửng rồi tia giáng xuống chỗ ngắm
  loi_giang: {
    look: { cast: 'set_tu', boom: 'set_giang', hit: 'set_trung' }, hinh: [STRIKE, CIRCLE],
    hero: { single: { shape: { type: 'blast', at: 'aim', radius: 85, delay: 0.2 } }, body: { look: { cast: 'quyen_dam' } } },
    foe: { single: { range: 520, windup: 0.3, hold: 0.3, shape: { type: 'blast', at: 'aim', radius: 90, delay: 0.75 } }, body: { look: { cast: 'chuong_ra' } } },
  },
  // Cột lốc đi tới, cuốn vật liệu của hệ, kéo nhẹ vào tâm
  loc_xoay: {
    look: { cast: 'loc_ra', fly: 'loc_bay', hit: 'loc_trung', end: 'loc_tan' },
    hero: {
      single: { shape: { type: 'bolt', image: 'loc', upright: true, speed: 720, size: 118, radius: 28, seconds: 1.1 } },
      spread: { shape: { type: 'blast', at: 'aim', radius: 175, delay: 0.42, pull: 170 }, look: { cast: 'loc_tu', boom: 'loc_boc' } },
      all: { shape: { type: 'blast', at: 'self', radius: 430, delay: 0.55, pull: 120 }, look: { cast: 'loc_tu', boom: 'loc_boc' } },
    },
    foe: { single: { shape: { type: 'bolt', image: 'loc', upright: true, speed: 560, size: 100, radius: 18, seconds: 2.2 } }, spread: { look: { cast: 'loc_tu', boom: 'loc_boc' } }, all: { look: { cast: 'loc_tu', boom: 'loc_boc' } } },
  },
  // Xích phóng ra còn nối với tay, trúng thì quấn; lan: lưới chụp xuống
  xich_troi: {
    look: { cast: 'xich_ra', fly: 'xich_bay', hit: 'xich_quan', end: 'xich_het' }, hinh: [CHAIN],
    hero: { single: { shape: { type: 'bolt', image: 'xich_e', turn: -45, speed: 950, size: 58, radius: 22, seconds: 0.85 } }, spread: { look: { cast: 'luoi_giang', boom: 'luoi_chup' } }, all: { look: { cast: 'luoi_giang', boom: 'luoi_chup' } } },
    foe: { single: { shape: { type: 'bolt', image: 'xich_e', turn: -45, speed: 600, size: 54, radius: 16, seconds: 2.2 } }, spread: { look: { cast: 'luoi_giang', boom: 'luoi_chup' } }, all: { look: { cast: 'luoi_giang', boom: 'luoi_chup' } } },
  },
  // Cầu năng lượng tụ, bay, nổ ba nhịp. Cũng là lối dự phòng của chiêu công
  no_bao: {
    look: { cast: 'cau_tu', fly: 'cau_bay', hit: 'cau_no', end: 'cau_het' }, hinh: [CIRCLE],
    hero: { single: { shape: { type: 'bolt', hidden: true, speed: 860, size: 120, radius: 24, seconds: 0.95 } }, body: { look: { cast: 'quyen_dam' } }, spread: { look: { cast: 'cau_nem', boom: 'cau_vo' } }, all: { look: { cast: 'cau_nem', boom: 'cau_vo' } } },
    foe: { single: { shape: { type: 'bolt', speed: 600, size: 80, radius: 16, seconds: 2.2 } }, spread: { look: { cast: 'cau_nem', boom: 'cau_vo' } }, all: { look: { cast: 'cau_nem', boom: 'cau_vo' } } },
  },
  ho_than: { direct: 'ho_than', hinh: [SHIELD] },
  hoi_sinh: { direct: 'hoi_sinh', hinh: [LOTUS] },
  hieu_lenh: { direct: 'hieu_lenh' },
};
