// Luật chung của sân đấu. Sửa rồi lưu: ở Bãi tập sân tự nạp lại, chỗ khác bấm R.

/** @type {import('../types').Rules} */
export const RULES = {
  turn: 5,            // 1 hiệp của game = 5 giây
  tempo: 1.5,         // nhân chung cho mọi sát thương trực tiếp: tăng thì trận ngắn lại
  // Cỡ sân. view: bề cao nhìn thấy trên màn hình, tăng thì nhìn được xa hơn và mọi thứ nhỏ lại
  arena: { width: 3000, height: 1800, view: 950 },
  barSeconds: 3,      // trúng đòn thì thanh máu quái hiện bấy nhiêu giây rồi mờ đi
  spiritTurns: 3,     // linh lực tối đa = 3 lượt sinh linh lực
  walk: [230, 320],   // tốc độ chạy: nhân vật chậm nhất, nhanh nhất
  dash: { time: 0.18, speed: 900, safe: 0.28, every: [2.2, 1.3] }, // every: giây hồi lướt, chậm nhất, nhanh nhất
};

/**
 * Chế độ chơi. foes: [mã quái trong foes.js, số con].
 * rank: hạng quái của game (lau_la, thuong, tinh_anh, boss). hp, damage: nhân thêm.
 * @type {Record<string, import('../types').Mode>}
 */
export const MODES = {
  one: { name: 'Một quái', note: 'Làm quen điều khiển', foes: [['biter', 1]], rank: 'thuong', hp: 1, damage: 1 },
  pack: { name: 'Bầy quái', note: '6 con, có con đánh xa', foes: [['biter', 4], ['caster', 2]], rank: 'lau_la', hp: 1, damage: 0.6 },
  boss: { name: 'Thủ lĩnh', note: 'Nhìn vòng đỏ mà né', foes: [['boss', 1]], rank: 'boss', hp: 2, damage: 1 },
  stress: { name: 'Thả 50 quái', note: 'Đo hiệu năng, không mất khí huyết', foes: [['biter', 34], ['caster', 16]], rank: 'lau_la', hp: 1, damage: 0.6, safe: true },
  // training: bù nhìn không chết, chiêu không hồi, không tốn linh lực, tự nạp lại khi lưu file
  training: { name: 'Bãi tập', note: 'Thử chiêu, tự nạp lại khi lưu file', foes: [['dummy', 3]], rank: 'thuong', hp: 1, damage: 1, safe: true, training: true },
};
