// Hình của các lối pháp thuật: hoa_phun, loi_giang, loc_xoay, no_bao. Các hàm fx: xem đầu data/looks/chung.js.
// Chỉ dùng at.chat, at.co, at.seed, at.color. Không nhắc tên hệ hay mã chiêu ở đây.

const STRIKE = 'img/qcbh/loi/no.webp';
const go = (p, a, r) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
const around = (range) => (Math.random() * 2 - 1) * range;
const center = (at) => (at.thing ? { x: at.thing.x, y: at.thing.y } : { x: at.x, y: at.y });
/** Ruột của luồng phun: hình đạn nếu là bảng khung nhỏ (lửa, đá), không thì khói. */
const stuff = ({ dan, khoi }) => (dan.frames ? dan : khoi);
/** Một luồng phun từ p theo hướng a, đi xa chừng far rồi tan. */
const gust = (fx, at, p, a, far, o = {}) => {
  const { chat } = at, v = far * 3.1, { count = 8, spread = 40, big = 1 } = o;
  fx.burst(chat.khoi, p.x, p.y, { count: count * 0.5, speed: [v * 0.4, v * 0.95], angle: a, spread, size: [40 * big, far * 0.42], seconds: 0.62, alpha: 0.5, drag: 2.6 });
  fx.burst(stuff(chat), p.x, p.y, { count, speed: [v * 0.35, v], angle: a, spread: spread * 0.85, size: [38 * big, far * 0.3], seconds: 0.5, face: true, drag: 2.6, alpha: 0.95 });
  fx.burst(chat.manh, p.x, p.y, { count: count * 0.7, speed: [v * 0.5, v * 1.1], angle: a, spread, size: [34 * big, 14], seconds: 0.6, drag: 2.4, spin: chat.hat.spin ?? 0, face: !!chat.hat.face });
};
/** Một tia từ trời xuống p. */
const strike = (fx, at, p, wide = 120) => {
  const top = Math.min(fx.sky(p.x, at.color, { power: 0.8, seconds: 0.5 }), p.y - 280), long = p.y - top, bolt = (seconds, alpha) => fx.image(STRIKE, p.x, p.y - long / 2, { frames: [4, 1], color: at.color, from: wide, to: wide, stretch: long / (wide * 4), seconds, alpha });
  bolt(0.2, 1); fx.after(0.13, () => bolt(0.24, 0.85));
  fx.flash(p.x, p.y, at.chat.sang, 150, 0.2, 0.7);
  fx.blow(at, { ...p, size: wide * 0.62, smoke: 0.6, sound: false });
  for (let i = 0; i < 3 + at.co; i++) { const a = i * 2.1 + Math.random() * 1.4; fx.lightning(p, go(p, a, wide * (0.7 + Math.random() * 0.6)), { color: at.color, width: 2.6, seconds: 0.36, sway: 0.2, branches: 1 }); } // tia nhỏ bò trên đất
};
/** Cột lốc đứng tại p, lắc qua lại trong seconds giây. */
const twister = (fx, at, p, size, seconds) => {
  const n = Math.round(seconds / 0.12);
  for (let i = 0; i < n; i++) fx.after(i * 0.12, () => {
    fx.image('loc', p.x + around(size * 0.05), p.y - size * 0.38, { color: i % 2 ? at.color : at.chat.dam, angle: around(0.12), from: size * (0.8 + 0.3 * i / n), to: size * (0.95 + 0.35 * i / n), seconds: 0.26, alpha: 0.8 });
    fx.burst(at.chat.manh, p.x, p.y, { count: 3, speed: [size * 0.8, size * 1.9], gravity: -260, spin: 700, size: [30, 14], seconds: 0.6, area: size * 0.25 });
  });
  fx.decal(at.chat.nen, p.x, p.y + size * 0.12, { size: size * 1.2, seconds: 2.4 });
};

/** @type {Record<string, import('../../types').Look>} */
export const LOOKS = {
  // --- phun ---
  phun_ra(fx, at) { gust(fx, at, go(at, at.angle, 30), at.angle, 130, { count: 7 + at.co * 2, spread: 46 }); fx.flash(at.x, at.y, at.chat.sang, 90, 0.16, 0.4); fx.sound(at.chat.tieng.ra); },
  phun_bay(fx, at) {
    const { chat, size } = at, big = 1 + at.age * 0.7;
    fx.burst(stuff(chat), at.x, at.y, { count: 3 + at.co, speed: [30, 150], angle: at.angle, spread: 150, size: [size * 0.62 * big, size * 0.25], seconds: 0.36, area: size * 0.2, face: true });
    fx.burst(chat.khoi, at.x, at.y, { count: 1, speed: [10, 60], size: [size * 0.5, size * 1.05 * big], seconds: 0.6, alpha: 0.34, area: size * 0.2 });
    fx.burst(chat.manh, at.x, at.y, { count: 1, speed: [40, 160], size: [30, 12], seconds: 0.5, spin: 200 });
  },
  phun_trung(fx, at) {
    gust(fx, at, at, at.angle, at.size * 3, { count: 7, spread: 120 });
    fx.blow(at, { size: at.size * 2.1, low: 34, big: at.co > 1 });
  },
  phun_het(fx, at) { fx.burst(at.chat.khoi, at.x, at.y, { count: 3, speed: [20, 90], angle: at.angle, spread: 120, size: [50, 100], seconds: 0.6, alpha: 0.4 }); },
  // Hình nón: at.size là tầm thật của đòn
  phun_non(fx, at) {
    const p = go(at, at.angle, 30), R = at.size;
    for (let i = 0; i < 4; i++) fx.after(i * 0.07, () => gust(fx, at, p, at.angle, R * 0.92, { count: 9 + at.co * 2, spread: 56, big: 1.2 }));
    for (const [k, side] of [[0.35, 0], [0.62, -0.25], [0.65, 0.25], [0.9, 0]]) fx.after(0.12 + k * 0.2, () => { const q = go(at, at.angle + side, R * k); fx.decal(at.chat.nen, q.x, q.y + 26, { size: R * (0.25 + k * 0.3), seconds: 2.6, alpha: 0.45 }); });
    fx.sound(at.chat.tieng.trung); fx.shake(2 + at.co);
  },
  phun_tu(fx, at) {
    const c = center(at);
    for (let i = 0; i < 8; i++) { const p = go(c, i * 0.785, at.size * 0.55); fx.move(stuff(at.chat), p, c, { size: [30, 62], seconds: at.wait, ease: 2, alpha: 0.7 }); }
    fx.sound(at.chat.tieng.ra);
  },
  phun_vong(fx, at) {
    const R = at.size, n = R > 300 ? 14 : 9;
    for (let i = 0; i < n; i++) gust(fx, at, at, i / n * 6.283 + at.seed % 3, R * 0.95, { count: 5, spread: 30, big: 1.2 });
    fx.ring(at.x, at.y, at.color, { from: R * 0.2, to: R, seconds: 0.4, alpha: 0.7 });
    fx.decal(at.chat.nen, at.x, at.y, { size: R * 1.7, seconds: 3.2, alpha: 0.5 });
    fx.blow(at, { size: Math.min(150, R * 0.5), ground: 0, big: true });
  },
  // --- sét giáng ---
  set_tu(fx, at) {
    const c = center(at);
    fx.sky(c.x, at.color, { power: 0.5, seconds: at.wait + 0.35, size: Math.max(200, at.size * 1.3) });
    fx.burst(at.chat.manh, c.x, c.y, { count: 4, speed: [20, 90], size: [30, 12], seconds: at.wait + 0.1, area: at.size * 0.7 });
    fx.sound(at.chat.tieng.ra);
  },
  set_giang(fx, at) {
    const R = at.size, n = R > 300 ? 9 + at.co * 2 : R > 120 ? 4 + at.co : 1;
    strike(fx, at, at, R > 120 ? 130 : 105 + at.co * 15);
    for (let i = 1; i < n; i++) { const p = go(at, i * 2.4 + at.seed % 6, R * (0.35 + 0.5 * i / n)); fx.after(i * 0.24 / n, () => strike(fx, at, p, 92)); }
    if (n > 1) fx.ring(at.x, at.y, at.color, { from: 20, to: R, seconds: 0.36, alpha: 0.75 });
    fx.blow(at, { core: 0, smoke: 0, ground: 0, shards: 0.6, big: true });
  },
  set_trung(fx, at) {
    for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28; fx.lightning(go(at, a, at.size), go(at, a + 2.2, at.size), { color: at.color, width: 2.4, seconds: 0.3, sway: 0.3, branches: 0 }); }
    fx.sparks(at.x, at.y, at.color, 6, { speed: 190, seconds: 0.3, size: 5 });
  },
  // --- lốc ---
  loc_ra(fx, at) {
    const p = go(at, at.angle, 30);
    fx.image('hut_nguyen', p.x, p.y, { color: at.color, from: 130, to: 50, seconds: 0.2, alpha: 0.7 });
    fx.burst(at.chat.manh, p.x, p.y, { count: 6, speed: [120, 260], spin: 600, size: [28, 12], seconds: 0.45 }); fx.sound(at.chat.tieng.ra);
  },
  loc_bay(fx, at) {
    const { size } = at, flip = Math.round(at.age / 0.05) % 2;
    fx.image('loc', at.x, at.y, { color: flip ? at.chat.dam : at.color, angle: flip ? 0.12 : -0.12, from: size * 0.95, to: size * 1.15, seconds: 0.16, alpha: 0.6 });
    fx.burst(at.chat.manh, at.x, at.y + size * 0.25, { count: 2 + at.co, speed: [100, 240], gravity: -240, spin: 700, size: [30, 14], seconds: 0.5, area: size * 0.3 });
    if (!flip) fx.burst(at.chat.khoi, at.x, at.y + size * 0.35, { count: 1, speed: [20, 70], size: [size * 0.4, size * 0.8], seconds: 0.5, alpha: 0.3 });
  },
  loc_trung(fx, at) { fx.image('hut_nguyen', at.x, at.y, { color: at.chat.dam, from: at.size * 1.3, to: at.size * 3, seconds: 0.34, alpha: 0.8 }); fx.blow(at, { size: at.size * 2, low: 34, big: at.co > 1 }); },
  loc_tan(fx, at) { fx.image('loc', at.x, at.y, { color: at.color, from: at.size, to: at.size * 1.5, seconds: 0.3, alpha: 0.5 }); fx.burst(at.chat.manh, at.x, at.y, { count: 6, speed: [90, 260], spin: 600, size: [28, 10], seconds: 0.6 }); },
  // Hút vào tâm trong lúc chờ nổ
  loc_tu(fx, at) {
    const R = Math.min(at.size, 260), n = Math.ceil(at.wait / 0.1);
    for (let i = 0; i < n; i++) fx.after(i * 0.1, () => {
      const c = center(at), p = go(c, i * 1.9 + at.seed % 6, R);
      fx.image('hut_nguyen', c.x, c.y, { color: at.color, angle: i * 0.9, from: R * 2, to: R * 0.9, seconds: 0.28, alpha: 0.42 });
      for (const k of [0, 2.1, 4.2]) fx.move(at.chat.manh, go(c, i * 1.9 + k, R * 1.2), go(c, i * 1.9 + k + 0.9, R * 0.2), { size: [40, 18], seconds: 0.3, spin: 500, frames: at.chat.manh.frames, ease: 1.6 });
      fx.burst(at.chat.khoi, p.x, p.y, { count: 1, speed: [60, 120], angle: Math.atan2(c.y - p.y, c.x - p.x), spread: 20, size: [70, 40], seconds: 0.4, alpha: 0.35 });
    });
    fx.sound(at.chat.tieng.ra);
  },
  loc_boc(fx, at) {
    const R = at.size;
    twister(fx, at, at, Math.min(230, R * 1.15), 0.6 + at.co * 0.12);
    if (R > 300) for (let i = 0; i < 5; i++) twister(fx, at, go(at, i * 1.257 + at.seed % 6, R * 0.68), 170, 0.5);
    fx.ring(at.x, at.y, at.color, { from: R * 0.2, to: R, seconds: 0.42, alpha: 0.7 });
    fx.blow(at, { size: Math.min(140, R * 0.5), core: 0.9, big: true });
  },
  // --- cầu năng lượng, và lối dự phòng ---
  cau_tu(fx, at) {
    const p = go(at, at.angle, 36);
    fx.image('khi_bao_b', p.x, p.y, { color: at.color, from: 120, to: 40, seconds: 0.18, alpha: 0.7 });
    fx.flash(p.x, p.y, at.chat.sang, 110, 0.2, 0.6);
    fx.burst(at.chat.manh, p.x, p.y, { count: 5, speed: [90, 220], size: [24, 8], seconds: 0.35 }); fx.sound(at.chat.tieng.ra);
  },
  cau_bay(fx, at) {
    if (!at.age) fx.trail(at.thing, { color: at.color, width: at.size * 0.55, long: 0.2, alpha: 0.5 });
    fx.burst(at.chat.khoi, at.x, at.y, { count: 1, speed: [10, 50], size: [at.size * 0.35, at.size * 0.7], seconds: 0.4, alpha: 0.35 });
    fx.burst(at.chat.manh, at.x, at.y, { count: 1 + at.co, speed: [20, 110], size: [28, 10], seconds: 0.45, spin: 240 });
  },
  // Ba nhịp: chớp, nổ, vòng sóng cùng mảnh rơi
  cau_no(fx, at) {
    const R = at.size;
    fx.flash(at.x, at.y, at.chat.sang, R * 3.4, 0.18, 0.7);
    fx.after(0.03, () => fx.blow(at, { size: R * 2.4, low: 34, big: at.co > 1 }));
    fx.after(0.12, () => fx.ring(at.x, at.y, at.color, { from: R * 0.7, to: R * 3.4, seconds: 0.34, alpha: 0.65 }));
  },
  cau_het(fx, at) { fx.burst(at.chat.manh, at.x, at.y, { count: 6, speed: [60, 200], size: [24, 8], seconds: 0.45 }); fx.burst(at.chat.khoi, at.x, at.y, { count: 2, speed: [10, 50], size: [40, 80], seconds: 0.5, alpha: 0.35 }); },
  // Ném cầu tới chỗ ngắm, hoặc tụ trên đầu rồi đập xuống nếu nổ quanh mình
  cau_nem(fx, at) {
    const { dan } = at.chat, R = at.size, self = !!at.thing, from = self ? { x: at.x, y: at.y - 190 } : { x: at.from.x, y: at.from.y - 20 };
    fx.move(dan, from, { x: at.x, y: at.y - (self ? 10 : 0) }, { size: self ? [60, 190] : [70, 135], seconds: at.wait, ease: self ? 3 : 1.2, angle: self ? Math.PI / 2 : undefined });
    if (self) fx.image('khi_bao_b', at.x, at.y, { color: at.color, from: R * 0.9, to: R * 0.4, seconds: at.wait, alpha: 0.4 });
    fx.sound(at.chat.tieng.ra);
  },
  cau_vo(fx, at) {
    const R = at.size, main = Math.min(170, R * 0.72), n = R > 300 ? 8 : 4;
    fx.flash(at.x, at.y, at.chat.sang, main * 2.6, 0.2, 0.65); fx.blow(at, { size: main, big: true });
    for (let i = 0; i < n; i++) { const p = go(at, i / n * 6.283 + at.seed % 6, R * 0.64); fx.after(0.07 + i * 0.02, () => fx.blow(at, { ...p, size: R > 300 ? 92 : 58, smoke: 0.6, shards: 0.5, sound: false })); }
    fx.after(0.05, () => fx.ring(at.x, at.y, at.color, { from: R * 0.3, to: R, seconds: 0.38, alpha: 0.8 }));
  },
};
