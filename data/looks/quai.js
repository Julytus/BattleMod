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
  claw(fx, at) { fx.image('trao_1', at.x + Math.cos(at.angle) * 60, at.y + Math.sin(at.angle) * 60, { color: 0x7a1f1a, angle: at.angle, from: 60, to: 105, seconds: 0.22 }); },
  stomp(fx, at) { fx.sparks(at.x, at.y + 30, PAPER_GREY, 14, { speed: 180, seconds: 0.4 }); fx.sound('combat-hit-qi'); },
  howl(fx, at) { fx.ring(at.x, at.y, at.color, { from: 20, to: 70, seconds: 0.3, alpha: 0.5 }); },
  // Hơi phun: ba lớp nối nhau, xa dần và to dần, phủ đúng tầm của đòn
  breath(fx, at) {
    const puff = (k) => {
      for (const side of [-0.3, 0, 0.3]) {
        const a = at.angle + side, r = at.size * k;
        fx.image('phun', at.x + Math.cos(a) * r, at.y + Math.sin(a) * r, { color: at.color, angle: a, from: 40 * k + 20, to: 90 * k + 30, seconds: 0.35, alpha: 0.7 });
      }
      fx.sparks(at.x + Math.cos(at.angle) * at.size * k, at.y + Math.sin(at.angle) * at.size * k, at.color, 6, { speed: 130, seconds: 0.4 });
    };
    puff(0.35); fx.after(0.06, () => puff(0.62)); fx.after(0.12, () => puff(0.88));
    fx.sound('combat-hit-fire');
  },
  eruption(fx, at) {
    fx.flash(at.x, at.y, at.color, at.size * 1.8, 0.25, 0.5);
    fx.ring(at.x, at.y, at.color, { from: 15, to: at.size, seconds: 0.3 });
    fx.sparks(at.x, at.y, at.color, 16, { speed: 240 });
    fx.sound('combat-hit-fire');
  },
  self_burst(fx, at) {
    fx.image('no', at.x, at.y, { color: at.color, from: at.size * 0.6, to: at.size * 1.8, seconds: 0.35 });
    fx.ring(at.x, at.y, at.color, { from: 20, to: at.size, seconds: 0.3, alpha: 0.8 });
    fx.sparks(at.x, at.y, at.color, 26, { speed: 340 });
    fx.shake(5); fx.sound('combat-hit-fire');
  },
  quake(fx, at) {
    fx.image('tran_ap', at.x, at.y, { color: INK, from: at.size * 0.7, to: at.size * 1.7, seconds: 0.35, alpha: 0.6 });
    fx.ring(at.x, at.y, PAPER_GREY, { from: 20, to: at.size, seconds: 0.35 });
    fx.sparks(at.x, at.y, PAPER_GREY, 16, { speed: 250 });
    fx.shake(4); fx.sound('combat-hit');
  },
  shell_up(fx, at) { fx.image('giap', at.x, at.y, { color: at.color, from: 60, to: 130, seconds: 0.45 }); fx.sound('combat-shield'); },
  mend(fx, at) {
    fx.image('hoi_xuan', at.x, at.y, { color: at.color, from: 50, to: 110, seconds: 0.5 });
    fx.ring(at.x, at.y, at.color, { from: 30, to: at.size, seconds: 0.5, alpha: 0.5 });
  },
  war_cry(fx, at) {
    fx.image('am_ba', at.x, at.y, { color: at.color, from: 50, to: 120, seconds: 0.45 });
    fx.ring(at.x, at.y, at.color, { from: 30, to: at.size, seconds: 0.45, alpha: 0.5 });
    fx.sound('combat-control');
  },
  roar(fx) { fx.sound('combat-hit-fire'); },
};
