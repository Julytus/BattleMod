// Hình của các lối pháp thuật: hoa_phun, loi_giang, loc_xoay, no_bao. Các hàm fx: xem đầu data/looks/chung.js.
// Chỉ dùng at.chat, at.co, at.seed, at.color. Không nhắc tên hệ hay mã chiêu ở đây.

const CIRCLE = 'img/qcbh/chung/vong_tran.webp', HEAD = 'img/ve/dau_rong.webp', INK = 0x1d1a17;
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
/** Một tia từ trời xuống p: quầng đậm, thân màu, lõi gần trắng. */
const strike = (fx, at, p, wide = 120, seconds = 0.26) => {
  const top = Math.min(fx.sky(p.x, at.color, { power: 0.9, seconds: 0.5 }), p.y - 300) - 40, long = p.y - top;
  fx.khi('set', at, { x: p.x, y: p.y - long / 2, w: wide * 2.3, h: long, seconds: seconds * 2 });
  fx.khi('toe', at, { x: p.x, y: p.y, w: wide * 2.9, seconds: 1.5, ground: true }); fx.khi('nut', at, { x: p.x, y: p.y + 10, w: wide * 2.4, seconds: 1.9, ground: true });
  for (let i = 0; i < 3 + at.co; i++) { const a = i * 6.283 / (3 + at.co) + Math.random(); fx.lightning(p, go(p, a, wide * (0.9 + Math.random() * 0.9)), { color: i % 2 ? at.color : INK, width: 3.4, seconds: 0.4, sway: 0.22, branches: 2 }); } // tia nhỏ bò trên đất
  fx.burst('', p.x, p.y, { count: 9, speed: [160, 620], gravity: 700, angle: -Math.PI / 2, spread: 130, size: [15, 5], seconds: 0.6, color: INK, drag: 1.6 });
};
/** Dư âm trong vùng bán kính R: lửa còn cháy, mảnh còn rơi. */
const linger = (fx, at, p, R, n, seconds = 1.1) => {
  const { chat } = at;
  for (let i = 0; i < n; i++) { const q = go(p, i * 2.4 + at.seed % 6, R * Math.sqrt((i + 0.5) / n)); if (chat.dan.frames && !chat.dan.roi) fx.after(i * 0.03, () => fx.sheet(chat.dan, q.x, q.y, { from: 84, to: 46, seconds: seconds / 3 * (0.8 + Math.random() * 0.4), loop: 3, angle: -Math.PI / 2 })); }
  for (let s = 0.1; s < seconds; s += 0.14) fx.after(s, () => { fx.burst(chat.manh, p.x, p.y, { count: Math.ceil(n / 3), speed: [20, 90], gravity: chat.hat.gravity ?? 0, spin: 180, size: [38, 12], seconds: 0.7, area: R }); fx.burst(chat.khoi, p.x, p.y, { count: 1, speed: [10, 40], gravity: -70, size: [60, 150], seconds: 0.9, alpha: 0.4, area: R * 0.7 }); });
};
/** Cột vật liệu của hệ phụt thẳng lên từ p, cao chừng tall. */
const pillar = (fx, at, p, tall, count = 12) => {
  fx.burst(at.chat.khoi, p.x, p.y, { count: count * 0.5, speed: [tall * 1.2, tall * 3], angle: -Math.PI / 2, spread: 26, size: [70, 150], seconds: 0.7, alpha: 0.6 });
  fx.burst(stuff(at.chat), p.x, p.y, { count, speed: [tall, tall * 3.4], angle: -Math.PI / 2, spread: 22, size: [100, 34], seconds: 0.62, face: true });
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

/** Tàn lửa: chấm sáng nguội dần thành màu mực, bay lên. */
const embers = (fx, at, p, count, o = {}) => fx.burst('', p.x, p.y, { count, speed: [60, 300], gravity: -160, size: [13, 3], seconds: 0.8, color: at.color, color2: INK, drag: 2.4, ...o });
/** Vụ nổ bằng khí: cầu lửa lớn, các cầu nhỏ bung quanh, vòng sóng, đất nứt sáng rồi nguội. */
const burstOut = (fx, at, p, big = 1) => {
  const { x, y } = p;
  fx.khi('nut', at, { x, y: y + 26, w: 400 * big, seconds: 2.6, ground: true });
  fx.khi('toe', at, { x, y, w: 760 * big, seconds: 1.7, ground: true }); fx.khi('no', at, { x, y: y - 14, w: 540 * big, seconds: 1.05 });
  for (let i = 0; i < 5; i++) { const q = go({ x, y }, i * 1.257 + at.seed % 6, 120 * big); fx.after(0.05 + i * 0.045, () => fx.khi('no', at, { x: q.x, y: q.y - 20, w: 260 * big, seconds: 0.85 })); }
  embers(fx, at, p, 34 * big, { speed: [160, 720], size: [16, 3], seconds: 1 }); fx.after(0.15, () => embers(fx, at, p, 16 * big, { area: 110 * big, speed: [20, 90], gravity: -220, seconds: 1.2 }));
  fx.shake(5 * big); fx.sound(at.chat.tieng.trung); if (!at.evil && at.co) fx.camera({ kick: 9, zoom: 0.02, freeze: 0.05 });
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
    const c = center(at), wide = at.size > 300;
    fx.sky(c.x, at.color, { power: wide ? 1 : 0.6, seconds: at.wait + 0.6, size: Math.max(240, at.size * 1.4) });
    if ((wide || at.co) && !at.evil) fx.camera({ paper: wide ? 0.62 : 0.35, dimSeconds: at.wait + (wide ? 1.1 : 0.4) });
    if (at.size > 120) fx.khi('tran', at, { ...c, w: at.size * 1.7, seconds: at.wait + 0.8, ground: true });
    for (let s = 0; s < at.wait; s += 0.035) fx.after(s, () => { const a = Math.random() * 6.283, r = Math.min(at.size, 240); fx.lightning(go(c, a, r), go(c, a + 0.7, r * 0.45), { color: Math.random() < 0.5 ? at.color : INK, width: 2.4, seconds: 0.14, sway: 0.3, branches: 1 }); }); // điện tích dồn vào tâm
    fx.sound(at.chat.tieng.ra);
  },
  // Cả phe: sét đánh đuổi từ ngoài vào trong, cuối cùng một tia lớn giữa vùng
  set_giang(fx, at) {
    const R = at.size, wide = R > 300, n = wide ? 9 + at.co * 2 : R > 120 ? 4 + at.co : 0, end = wide ? 0.34 : R > 120 ? 0.2 : 0;
    for (let i = 0; i < n; i++) { const p = go(at, i * 2.4 + at.seed % 6, R * (0.92 - 0.55 * i / n)); fx.after(i * end / n, () => strike(fx, at, p, wide ? 110 : 90, 0.2)); }
    fx.after(end, () => {
      strike(fx, at, at, wide ? 200 : R > 120 ? 165 : 140 + at.co * 20, wide ? 0.42 : 0.32);
      for (let i = 0; i < (wide ? 10 : 0); i++) fx.lightning(at, go(at, i * 0.628, R * (0.6 + Math.random() * 0.4)), { color: i % 2 ? at.color : INK, width: 5, seconds: 0.5, sway: 0.16, branches: 3 });
      fx.shake(wide ? 8 : 4); if (!at.evil) fx.camera({ kick: wide ? 16 : 6, angle: Math.PI / 2, freeze: 0.05 });
      for (let i = 0; i < (wide ? 7 : 3); i++) { const q = go(at, i * 2.4 + 1, R * 0.7 * Math.sqrt((i + 0.5) / 7)); fx.after(0.12 + i * 0.05, () => fx.khi('toe', at, { ...q, w: 130, seconds: 1.1, ground: true })); } // mực còn rơi
      fx.sound(at.chat.tieng.trung);
    });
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
    const p = go(at, at.angle, 30);
    embers(fx, at, p, 18, { speed: [120, 420] }); fx.sound(at.chat.tieng.ra);
  },
  // Người chơi: rồng khí bám theo đạn, quấn quanh địch rồi mới nổ (cau_bung). Địch: cầu khí có đuôi, để dễ thấy mà né
  cau_bay(fx, at) {
    const { chat, size } = at;
    if (!at.age) {
      if (at.evil) { fx.trail(at.thing, { color: chat.dam, width: size * 0.8, long: 0.26, alpha: 0.45 }); fx.trail(at.thing, { color: at.color, width: size * 0.5, long: 0.2, alpha: 0.85 }); } else fx.rong(at.thing, at, { head: HEAD, width: 62, long: 640 + at.co * 60, size: 236, angle: at.angle, done: (x, y) => burstOut(fx, at, { x, y }) });
    }
    embers(fx, at, at, 3, { speed: [20, 150], area: size * 0.2 });
  },
  // Lúc vừa chạm: lóe một cái, rồng còn đang quấn. Đòn của địch thì nổ luôn
  cau_no(fx, at) {
    if (at.evil) { burstOut(fx, at, at, 0.7); return; }
    embers(fx, at, at, 12, { angle: at.angle, spread: 90, speed: [160, 520] }); fx.sound(at.chat.tieng.trung);
  },
  cau_het(fx, at) { fx.burst(at.chat.manh, at.x, at.y, { count: 6, speed: [60, 200], size: [24, 8], seconds: 0.45 }); fx.burst(at.chat.khoi, at.x, at.y, { count: 2, speed: [10, 50], size: [40, 80], seconds: 0.5, alpha: 0.35 }); },
  // Ném cầu tới chỗ ngắm, hoặc tụ trên đầu rồi đập xuống nếu nổ quanh mình
  cau_nem(fx, at) {
    const { dan, tuong } = at.chat, R = at.size, wide = R > 300, c = center(at), big = wide && tuong;
    fx.image(CIRCLE, c.x, c.y, { color: at.chat.dam, from: R * 0.9, to: R * 1.7, seconds: at.wait + 0.6, alpha: 0.6 });
    if (wide && !at.evil) fx.camera({ dim: 0.42, dimSeconds: at.wait + 0.6 });
    for (let i = 0; i < 12; i++) { const a = i * 0.524 + at.seed % 3; fx.after(i % 4 * at.wait * 0.15, () => fx.move(at.chat.manh, go(c, a, R), go(c, a + 0.8, R * 0.12), { size: [60, 20], seconds: at.wait * 0.55, spin: 400, ease: 1.8, frames: at.chat.manh.frames })); }
    if (big && tuong.kieu === 'moc') { // trồi lên từ đất
      const tall = Math.min(420, R);
      fx.move(tuong, { x: c.x, y: c.y + 40 }, { x: c.x, y: c.y - tall * 0.42 }, { size: [tall * 0.35, tall * 1.05], seconds: at.wait, angle: 0, ease: 0.7 });
    } else if (big) fx.move(tuong, { x: c.x, y: c.y - 720 }, { x: c.x, y: c.y - 90 }, { size: [250, 400], seconds: at.wait, angle: 0, ease: 2.6 });
    else fx.move(dan, at.thing ? { x: c.x, y: c.y - 420 } : { x: at.from.x, y: at.from.y - 20 }, c, { size: [80, 230], seconds: at.wait, ease: at.thing ? 2.6 : 1.5, angle: at.thing ? Math.PI / 2 : undefined });
    fx.sound(at.chat.tieng.ra);
  },
  // Nổ giữa rồi lan thành từng vòng ra tới mép
  cau_vo(fx, at) {
    const { tuong } = at.chat, R = at.size, wide = R > 300, main = wide ? 270 : 170;
    fx.flash(at.x, at.y, INK, R * 2, 0.9, 0.5); fx.flash(at.x, at.y, at.chat.sang, main * 3, 0.15, 1);
    if (wide && tuong) { const roi = tuong.kieu === 'roi', s = roi ? 400 : Math.min(420, R) * 1.05; fx.image(tuong, at.x, roi ? at.y - 90 : at.y - s * 0.4, { from: s, to: s * (roi ? 1.12 : 1.05), seconds: roi ? 0.34 : 0.7 }); }
    fx.blow(at, { size: main, big: true }); pillar(fx, at, at, wide ? 330 : 200, wide ? 18 : 10);
    fx.shake(wide ? 8 : 4); if (!at.evil) fx.camera({ kick: wide ? 15 : 6, angle: Math.PI / 2, zoom: 0.03, freeze: 0.05 });
    for (const [k, n, late, size] of wide ? [[0.5, 6, 0.1, 120], [0.86, 10, 0.21, 105]] : [[0.62, 5, 0.09, 80]]) for (let i = 0; i < n; i++) { const p = go(at, (i + k) / n * 6.283 + at.seed % 6, R * k); fx.after(late + (i % 3) * 0.02, () => { fx.blow(at, { ...p, size, smoke: 0.7, shards: 0.5, sound: false }); if (i % 2) pillar(fx, at, p, 130, 4); }); }
    fx.after(0.3, () => linger(fx, at, at, R * 0.8, wide ? 12 : 6, 1.2));
  },
};
