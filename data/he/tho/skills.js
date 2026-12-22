// Chiêu hệ Thổ. Cách ghi từng trường: xem docs/SUA_MOD.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  kim_cang: {
    item: 'item.hau_tho_kim_cang_an', icon: 'khien', color: 0xa07a1c, cooldown: 10, cost: 0.3,
    shape: { type: 'buff', effect: 'shield', seconds: 10 },
    look: { cast: 'shield_up' },
  },
};
