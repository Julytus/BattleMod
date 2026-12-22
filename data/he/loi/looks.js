// Hình và tiếng riêng của hệ Lôi. Các hàm fx: xem đầu data/looks/chung.js.

const DARK_PURPLE = 0x4a12a0;
const PURPLE = ['img/loi/set_tim_1.webp', 'img/loi/set_tim_2.webp', 'img/loi/set_tim_3.webp', 'img/loi/set_tim_4.webp']; // OpenGameArt, xem img/CREDITS.md
const around = (range) => (Math.random() * 2 - 1) * range;

/** @type {Record<string, import('../../../types').Look>} */
export const LOOKS = {
  spark_hand(fx, at) {
    fx.flash(at.x, at.y, at.color, 90, 0.16);
    fx.sparks(at.x, at.y, at.color, 4, { speed: 140, seconds: 0.2, size: 6 });
    fx.sound('combat-hit-qi');
  },
  purple_bolt(fx, at) {
    fx.beam(PURPLE, at.from, at.to, { height: 66, seconds: 0.24, shade: DARK_PURPLE, shadeAlpha: 0.22 });
  },
  shock(fx, at) {
    fx.flash(at.x, at.y, at.color, at.size * 3.2, 0.2, 0.3);
    for (let i = 0; i < 2; i++) { // tia ngắn bò quanh người trúng
      const a = Math.random() * 6.28, b = a + 1.6 + Math.random(), r = at.size * (0.9 + Math.random() * 0.6);
      fx.beam(PURPLE, { x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r }, { x: at.x + Math.cos(b) * r, y: at.y + Math.sin(b) * r }, { height: 26, seconds: 0.26, bend: 0.4, shade: DARK_PURPLE, shadeAlpha: 0.2 });
    }
    fx.sparks(at.x, at.y, 0x9d4ff0, 9, { speed: 260, seconds: 0.35, size: 6 });
    fx.sound('combat-hit-fire');
  },
  // Hình tạm, dùng hình có sẵn của game
  thunder(fx, at) {
    for (let i = 0; i < 4; i++) fx.image('set', at.x + around(at.size * 0.6), at.y + around(at.size * 0.5), { color: at.color, from: 110, to: 150, seconds: 0.35 });
    fx.sparks(at.x, at.y, at.color, 34, { speed: 300 });
    fx.shake(5); fx.sound('combat-hit-fire');
  },
};
