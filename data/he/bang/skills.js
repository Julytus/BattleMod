// Chiêu hệ Băng. Cách ghi từng trường: xem docs/SUA_MOD.md.

/** @type {Record<string, import('../../../types').Skill>} */
export const SKILLS = {
  han_giao: {
    item: 'item.giao_can_cung', icon: 'ten', color: 0x2f7fa8, cooldown: 1.5, cost: 0.1, power: 1.1,
    shape: { type: 'bolt', image: 'ten', turn: 45, speed: 820, size: 64, push: 110 },
    look: { cast: 'whoosh', hit: 'hit' },
  },
};
