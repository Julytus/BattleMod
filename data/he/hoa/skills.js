// Chiêu hệ Hỏa. Cách ghi từng trường: xem docs/SUA_MOD.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  phan_thien: {
    item: 'item.phan_thien_chan_hoa', icon: 'no', color: 0xc2401c, cooldown: 10, cost: 0.6, power: 1.7,
    shape: { type: 'blast', at: 'self', radius: 215, delay: 0.45 },
    look: { boom: 'fire_boom' },
  },
};
