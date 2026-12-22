// Hình và tiếng của đòn quái.

const PAPER_GREY = 0x6b6558, INK = 0x2b2b2b;

/** @type {Record<string, import('../../types').Look>} */
export const LOOKS = {
  bite(fx, at) { fx.image('can', at.x + Math.cos(at.angle) * 60, at.y + Math.sin(at.angle) * 60, { color: 0x7a1f1a, from: 50, to: 95, seconds: 0.22 }); },
  slam(fx, at) {
    fx.image('tran_ap', at.x, at.y, { color: INK, from: at.size * 0.9, to: at.size * 1.9, seconds: 0.4 });
    fx.sparks(at.x, at.y, PAPER_GREY, 34, { speed: 330 });
    fx.shake(9); fx.sound('combat-hit');
  },
  roar(fx) { fx.sound('combat-hit-fire'); },
};
