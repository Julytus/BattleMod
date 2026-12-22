// Hình và tiếng riêng của hệ Hỏa. Các hàm fx: xem đầu data/looks/chung.js.

/** @type {Record<string, import('../../../types').Look>} */
export const LOOKS = {
  // Hình tạm, dùng hình có sẵn của game
  fire_boom(fx, at) {
    fx.image('no', at.x, at.y, { color: at.color, from: at.size * 0.4, to: at.size * 2, seconds: 0.4 });
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      fx.image('phun', at.x + Math.cos(a) * at.size * 0.55, at.y + Math.sin(a) * at.size * 0.55, { color: 0xd9661f, angle: a, from: 50, to: 130, seconds: 0.5, alpha: 0.7 });
    }
    fx.sparks(at.x, at.y, 0xd9661f, 70, { speed: 430, seconds: 0.8, size: 13 });
    fx.shake(9); fx.sound('combat-hit-fire');
  },
};
