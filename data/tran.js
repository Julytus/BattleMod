// TRẬN THẬT. Mọi trận của kiếp đang chơi đánh ở sân này; sát thương, hiệu ứng, thưởng phạt do luật gốc của game tính.
// Ở đây chỉ định nhịp trận, cách ngắm và hình tạm theo kiểu chiêu. Chiêu lấy từ công pháp đang mang, không khai từng chiêu.

export const TRAN = {
  turn: 3,           // giây mỗi hiệp: linh lực, hồi chiêu, hiệu ứng, số món đan phù đều tính theo hiệp của game
  gap: 0.22,         // giây nghỉ giữa hai chiêu
  stunHero: 1.5,     // giây choáng cho mỗi lượt bị mất: người chơi
  stunFoe: 3,        // như trên, cho quái và đồng minh
  foePower: 1.3,     // nhân sát thương đòn của địch: ở đây né được, còn trận theo lượt đòn nào cũng trúng
  lead: 0.7,         // địch bắn đón đầu người đang chạy: 0 là bắn thẳng, 1 là đón đúng chỗ
  keys: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'KeyT', 'KeyG'],
  bagKeys: ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN'],
  tricks: { bao_no: { key: 'KeyH', icon: 'huyet_boc' }, thieu_dot: { key: 'KeyY', icon: 'quy_hoa' } }, // hai thủ đoạn có ô riêng cạnh thanh chiêu
  sure: 2.5,         // giây chờ bấm lần hai cho việc đốt thọ nguyên
  // cỡ theo hạng của game
  sizes: {
    lau_la: { height: 108, radius: 30 }, thuong: { height: 122, radius: 34 }, tinh_anh: { height: 150, radius: 42 }, boss: { height: 236, radius: 74 },
    eye: { height: 96, radius: 34 },
  },
  walk: [165, 285],  // tốc độ chạy của quái: chậm nhất, nhanh nhất, theo tốc của nó so với người chơi
  keep: 270,         // quái có đòn đánh xa giữ khoảng cách này
};

/** Màu và hình đạn tạm theo hệ. */
export const TRAN_HE = {
  kim: { color: 0xa07a1c, image: 'kiem_khi_1' }, moc: { color: 0x4d6b2f, image: 'phun' }, thuy: { color: 0x2f6fa8, image: 'song' }, hoa: { color: 0xc2401c, image: 'quy_hoa' },
  tho: { color: 0x7d5a2a, image: 'phi_thach' }, loi: { color: 0x7b2fd6, image: 'set' }, bang: { color: 0x2f7fa8, image: 'bang' }, phong: { color: 0x2e6b5a, image: 'loc' },
  am: { color: 0x3d2f5a, image: 'hon' }, vo_sac: { color: 0x4a4640, image: 'chuong_1' },
};

/** Cách ra đòn của người chơi theo kiểu chiêu: đơn, lan, cả phe, đòn thể tu. */
export const TRAN_HERO = {
  single: { shape: { type: 'bolt', speed: 900, size: 72, radius: 20, seconds: 0.95 }, look: { cast: 'whoosh', hit: 'hit' } },
  body: { shape: { type: 'arc', range: 190, angle: 110, lunge: 420 }, look: { cast: 'slash', hit: 'heavy_hit' } },
  spread: { shape: { type: 'blast', at: 'aim', radius: 175, delay: 0.35 }, look: { cast: 'howl', boom: 'eruption' } },
  all: { shape: { type: 'blast', at: 'self', radius: 430, delay: 0.5 }, look: { cast: 'howl', boom: 'self_burst' } },
};

/**
 * Đánh thường (chuột trái), người chơi chọn trong bảng Esc: tay không, hoặc một pháp khí đang mang. Khóa là vu_khi của game, phap_bao là pháp khí loại khác.
 * Sát thương luôn là quyền cước của game chia đều cho times phát mỗi hiệp, nên loại nào cũng mạnh như nhau, chỉ khác tầm và nhịp.
 * Không ghi image thì đạn lấy hình chiêu của pháp khí. Màu theo hệ của pháp khí.
 */
export const TRAN_BASIC = {
  quyen: { name: 'Quyền cước', note: 'Chưởng bay thẳng, tầm vừa', times: 5, shape: { type: 'bolt', image: 'chuong_1', speed: 820, size: 44, radius: 14, seconds: 0.6 }, look: { hit: 'hit' } },
  kiem: { note: 'Kiếm khí bay nhanh, bản rộng, tầm vừa', times: 5, shape: { type: 'bolt', image: 'kiem_khi_5', speed: 900, size: 62, radius: 18, seconds: 0.5 }, look: { cast: 'whoosh', hit: 'hit' } },
  dao: { note: 'Chém gần, vừa chém vừa áp sát', times: 5, shape: { type: 'arc', range: 175, angle: 120, lunge: 160 }, look: { cast: 'sweep', hit: 'hit' } },
  trong_binh: { note: 'Nện gần, chậm mà nặng, đẩy lùi địch', times: 3, shape: { type: 'arc', range: 195, angle: 140, lunge: 120, push: 260 }, look: { cast: 'sweep', hit: 'heavy_hit' } },
  am_khi: { note: 'Phóng xa, đạn nhỏ, phải ngắm chuẩn', times: 5, shape: { type: 'bolt', image: 'am_khi_b', speed: 1100, size: 46, radius: 9, seconds: 0.58 }, look: { cast: 'whoosh', hit: 'hit' } },
  phap_bao: { note: 'Pháp khí bay thẳng, đạn to, bay chậm', times: 5, shape: { type: 'bolt', speed: 620, size: 60, radius: 20, seconds: 0.8 }, look: { cast: 'whoosh', hit: 'hit' } },
};

/** Công pháp đã có hình riêng: mã món → cách ra đòn, thay cho khuôn chung ở TRAN_HERO. Chỉ áp cho người chơi. */
export const TRAN_SKILL = {
  'item.kinh_loi_chi': { color: 0x7b2fd6, shape: { type: 'chain', range: 460, aimWidth: 45, bounces: 0, reach: 260, push: 40 }, look: { cast: 'spark_hand', link: 'purple_bolt', hit: 'shock' } }, // bounces: 0 vì ở trận thật mỗi con bị nảy trúng ăn đủ sát thương
};

/** Cách ra đòn của quái và đồng minh. range: tới gần cỡ này mới đánh, windup: giây lấy đà, hold: đứng yên sau đòn. */
export const TRAN_FOE = {
  basic: { range: 66, windup: 0.45, shape: { type: 'arc', range: 92, angle: 100, lunge: 330 }, look: { cast: 'claw', hit: 'hit' } }, // range và shape.range tính từ mép thân
  leap: { range: 330, windup: 0.5, shape: { type: 'charge', speed: 900, seconds: 0.4, width: 44 }, look: { cast: 'stomp', hit: 'hit' } }, // quyền cước khi mục tiêu ở xa: vồ tới
  single: { range: 520, windup: 0.5, shape: { type: 'bolt', speed: 600, size: 58, radius: 16, seconds: 2.2 }, look: { cast: 'whoosh', hit: 'hit' } },
  body: { range: 330, windup: 0.6, shape: { type: 'charge', speed: 820, seconds: 0.42, width: 40 }, look: { cast: 'whoosh', hit: 'heavy_hit' } },
  spread: { range: 520, windup: 0.3, hold: 0.4, shape: { type: 'blast', at: 'aim', radius: 125, delay: 0.85 }, look: { cast: 'howl', boom: 'eruption' } },
  all: { range: 250, windup: 0.3, hold: 1.1, shape: { type: 'blast', at: 'self', radius: 340, delay: 1.1 }, look: { cast: 'howl', boom: 'self_burst' } },
};
