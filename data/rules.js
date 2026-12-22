// Luật chung của sân đấu. Sửa rồi lưu: ở Bãi tập sân tự nạp lại, chỗ khác bấm R.

/** @type {import('../types').Rules} */
export const RULES = {
  turn: 5,            // 1 hiệp của game = 5 giây
  tempo: 1.5,         // nhân chung cho mọi sát thương trực tiếp: tăng thì trận ngắn lại
  // Cỡ sân. view: bề cao nhìn thấy trên màn hình, tăng thì nhìn được xa hơn và mọi thứ nhỏ lại
  arena: { width: 3000, height: 1800, view: 950 },
  map: 'giay',        // map dùng khi nơi đang đứng không khớp map nào trong data/maps.js
  barSeconds: 3,      // trúng đòn thì thanh máu quái hiện bấy nhiêu giây rồi mờ đi
  spiritTurns: 3,     // linh lực tối đa = 3 lượt sinh linh lực
  walk: [230, 320],   // tốc độ chạy: nhân vật chậm nhất, nhanh nhất
  dash: { time: 0.18, speed: 900, safe: 0.28, every: [2.2, 1.3] }, // every: giây hồi lướt, chậm nhất, nhanh nhất
};

/**
 * Cân bằng giữa các cảnh giới. Khí huyết và pháp lực quái lấy từ game rồi kéo về mốc của chế độ (tough, hits trong MODES).
 * pull 0: giữ nguyên số của game, đồ mạnh thì quá dễ, đồ yếu thì quá khó. pull 1: trận nào cũng khó như nhau, đồ mạnh thành vô nghĩa.
 */
export const BALANCE = { pull: 0.6 };

/**
 * Quái và đồng minh khôn tới đâu, theo hạng của game. Trận khó quá thì giảm dodge trước.
 * dodge: tỉ lệ nhận ra và né một đòn (vùng nổ cộng thêm 0,15). react: giây phản xạ, đạn bắn gần hơn mức này thì không kịp né. every: giây giữa hai lần nhảy né.
 * guess: đoán trước hướng chạy khi gọi nổ (0 nổ ngay chỗ đứng, 1 đoán đúng chỗ). stroll: tốc độ đi vòng lúc chờ. flank: góc vòng khi áp sát. wary: máu dưới 30% thì đứng xa gấp mấy lần. nimble: true thì đang lấy đà cũng bỏ đòn để né.
 */
export const AI = {
  lau_la: { dodge: 0.15, react: 0.3, every: 3.5, guess: 0.1, stroll: 0.35, flank: 0.4, wary: 1.2 },
  thuong: { dodge: 0.7, react: 0.16, every: 1.4, guess: 0.3, stroll: 0.5, flank: 0.6, wary: 1.4 },
  tinh_anh: { dodge: 0.7, react: 0.15, every: 1.2, guess: 0.5, stroll: 0.65, flank: 0.7, wary: 1.5, nimble: true },
  boss: { dodge: 0.45, react: 0.15, every: 2.2, guess: 0.6, stroll: 0.5, flank: 0.4, wary: 1, nimble: true },
};

/** Năm bậc thuần thục của game, từ thấp tới cao. Chiêu có bảng tiers thì đổi theo bậc. */
export const TIERS = ['Sơ khuy', 'Nhập môn', 'Tiểu thành', 'Đại thành', 'Viên mãn'];

/**
 * Chế độ chơi. foes: [mã quái trong foes.js, số con].
 * mix: bốc thêm count loại quái khác nhau từ danh sách from, mỗi trận một khác.
 * rank: hạng quái của game (lau_la, thuong, tinh_anh, boss). hp, damage: nhân thêm vào số của game.
 * tough: mốc sức bền, tổng uy lực (power) phải đánh để hạ một con. Dùng đủ chiêu thì ra khoảng 4,5 uy mỗi 5 giây lên một con.
 * hits: mốc sát thương, số đòn uy lực 1 của quái đủ hạ người chơi. Bỏ trống tough hoặc hits thì giữ số của game.
 * @type {Record<string, import('../types').Mode>}
 */
export const MODES = {
  one: { name: 'Một quái', note: 'Làm quen điều khiển', foes: [['biter', 1]], rank: 'thuong', hp: 1, damage: 1, tough: 10, hits: 2 },
  pack: { name: 'Bầy quái', note: '6 con, mỗi trận một đội hình', foes: [['biter', 2]], mix: { count: 4, from: ['caster', 'charger', 'breather', 'bomber', 'guardian', 'shaman'] }, rank: 'lau_la', hp: 1, damage: 0.6, tough: 3, hits: 3 },
  boss: { name: 'Thủ lĩnh', note: 'Nhìn vòng đỏ mà né', foes: [['boss', 1]], rank: 'boss', hp: 2, damage: 1, tough: 32, hits: 2.2 },
};
