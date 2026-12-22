// Chiêu hệ Kim. Cách ghi từng trường: xem docs/SUA_MOD.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  phuc_ho: {
    item: 'item.phuc_ho_quyen', icon: 'quyen', color: 0x8a6a1e, cooldown: 0.5, cost: 0, power: 1.1,
    shape: { type: 'arc', range: 105, angle: 110, push: 130 },
    look: { cast: 'slash', hit: 'hit' },
  },
  thiet_ky: {
    item: 'item.vu_van_thiet_ky_thuong', icon: 'dam', color: 0x7d5a2a, cooldown: 5, cost: 0.4, power: 1.2,
    shape: { type: 'charge', image: 'dam', turn: 45, speed: 1150, seconds: 0.24, width: 48, push: 260, safe: true },
    look: { cast: 'whoosh', hit: 'heavy_hit' },
  },
};
