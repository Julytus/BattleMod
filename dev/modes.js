// Chế độ chỉ có ở bản dev. Bộ nạp gộp vào MODES trong data/rules.js.

/** @type {Record<string, import('../types').Mode>} */
export const MODES = {
  // training: bù nhìn không chết, chiêu không hồi, không tốn linh lực, tự nạp lại khi lưu file
  training: { name: 'Bãi tập', note: 'Thử chiêu, tự nạp lại khi lưu file', foes: [['dummy', 3]], rank: 'thuong', hp: 1, damage: 1, safe: true, training: true },
  // zoo: mỗi loại quái con một con, để xem đòn. Đứng nhìn không mất khí huyết
  zoo: { name: 'Xem chiêu quái', note: 'Mỗi loại quái con một con, không mất khí huyết', foes: [['biter', 1], ['caster', 1], ['charger', 1], ['breather', 1], ['bomber', 1], ['guardian', 1], ['shaman', 1]], rank: 'thuong', hp: 1, damage: 1, tough: 12, hits: 3, safe: true },
  stress: { name: 'Thả 50 quái', note: 'Đo hiệu năng, không mất khí huyết', foes: [['biter', 14], ['caster', 9], ['charger', 6], ['breather', 6], ['bomber', 5], ['guardian', 5], ['shaman', 5]], rank: 'lau_la', hp: 1, damage: 0.6, safe: true },
};
