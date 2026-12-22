// Hình và tiếng riêng của hệ Lôi. Các hàm fx: xem đầu data/looks/chung.js.

const DARK_PURPLE = 0x4a12a0;
const PURPLE = ['img/loi/set_tim_1.webp', 'img/loi/set_tim_2.webp', 'img/loi/set_tim_3.webp', 'img/loi/set_tim_4.webp']; // OpenGameArt, xem img/CREDITS.md
const STRIKE = ['img/loi/set_giang_1.webp', 'img/loi/set_giang_2.webp', 'img/loi/set_giang_3.webp', 'img/loi/set_giang_4.webp']; // nguồn: img/CREDITS.md
const SKY_GLOW = 0x9a4dff; // màu vùng mây có sét
const BOLT = [20, 24, 29, 33, 38]; // bề dày tia Tử Lôi Chỉ theo bậc, từ Sơ khuy tới Viên mãn
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const around = (range) => (Math.random() * 2 - 1) * range;

/** @type {Record<string, import('../../../types').Look>} */
export const LOOKS = {
  spark_hand(fx, at) {
    fx.flash(at.x, at.y, at.color, 50, 0.14, 0.45);
    fx.sparks(at.x, at.y, at.color, 3, { speed: 110, seconds: 0.18, size: 4 });
    fx.sound('combat-hit-qi');
  },
  purple_bolt(fx, at) {
    fx.beam(PURPLE, at.from, at.to, { height: BOLT[at.tier] ?? BOLT[2], seconds: 0.2, shade: DARK_PURPLE, shadeAlpha: 0.15 });
  },
  // Bậc Viên mãn, nhịp 1: vùng mây trên đầu con cuối hửng sáng trong lúc chờ sét (burstDelay trong skills.js)
  sky_glow(fx, at) { fx.sky(at.x, SKY_GLOW, { power: 0.4, seconds: 0.3, size: 200 }); },
  // Bậc Viên mãn, nhịp 2: một tia sét từ mây đánh xuống. at.size là bán kính nổ thật, vòng sóng nở đúng tới đó
  sky_bolt(fx, at) {
    const R = at.size, bolt = pick(STRIKE), top = Math.min(fx.sky(at.x, SKY_GLOW, { seconds: 0.6 }), at.y - 200) - 35, long = at.y - top;
    const wide = Math.max(110, Math.min(190, long * 0.44)), stretch = long / 500 / (wide / 220); // hình 220×512, đầu nhọn ở giữa, cách mép trên 500; khoảng 35 trên cùng để trống
    const strike = (seconds, alpha) => fx.image(bolt, at.x, at.y - long * 244 / 500, { from: wide, to: wide, stretch, seconds, alpha });
    fx.flash(at.x, at.y, DARK_PURPLE, R * 1.7, 0.6, 0.3); // vết cháy sém
    fx.flash(at.x, at.y, at.color, R * 1.5, 0.22, 0.5);
    fx.ring(at.x, at.y, at.color, { from: 14, to: R, seconds: 0.32, alpha: 0.85 });
    fx.sparks(at.x, at.y, 0x9d4ff0, 18, { speed: 340, seconds: 0.45, size: 6 });
    fx.shake(4); fx.sound('combat-hit-fire');
    strike(0.14, 1);
    fx.after(0.11, () => strike(0.24, 0.9)); // vẫn tia đó, nháy lại một lần rồi tắt
  },
  shock(fx, at) {
    fx.flash(at.x, at.y, at.color, at.size * 1.9, 0.16, 0.22);
    const a = Math.random() * 6.28, b = a + 1.6 + Math.random(), r = at.size * (0.8 + Math.random() * 0.3); // tia ngắn bò quanh người trúng
    fx.beam(PURPLE, { x: at.x + Math.cos(a) * r, y: at.y + Math.sin(a) * r }, { x: at.x + Math.cos(b) * r, y: at.y + Math.sin(b) * r }, { height: 14, seconds: 0.2, bend: 0.4, shade: DARK_PURPLE, shadeAlpha: 0.12 });
    fx.sparks(at.x, at.y, 0x9d4ff0, 5, { speed: 200, seconds: 0.28, size: 4 });
    fx.sound('combat-hit-fire');
  },
  // Hình tạm, dùng hình có sẵn của game
  thunder(fx, at) {
    for (let i = 0; i < 4; i++) fx.image('set', at.x + around(at.size * 0.6), at.y + around(at.size * 0.5), { color: at.color, from: 60, to: 85, seconds: 0.3 });
    fx.sparks(at.x, at.y, at.color, 18, { speed: 260, size: 6 });
    fx.shake(3); fx.sound('combat-hit-fire');
  },
};
