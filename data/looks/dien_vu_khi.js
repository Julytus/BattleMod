// Hình của các lối binh khí và quyền cước: kiem_phi, dao_tram, tien_xa, quyen_chuong. Các hàm fx: xem đầu data/looks/chung.js.
// Chỉ dùng at.chat, at.co, at.seed, at.color. Không nhắc tên hệ hay mã chiêu ở đây.

const SWORD = 'img/qcbh/kim/dan.webp', INK = 0x1d1a17, RAD = Math.PI / 180;
const go = (p, a, r) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
const around = (range) => (Math.random() * 2 - 1) * range;
/** n điểm rải đều trong vòng bán kính R, vòng rộng thì ép dẹt cho hợp góc nhìn. */
const scatter = (at, R, n) => Array.from({ length: n }, (_, i) => go(at, i * 2.4 + at.seed % 7, R * Math.sqrt((i + 0.5) / n)));
/** Tâm vùng nổ: đi theo người nếu nổ quanh mình. */
const center = (at) => (at.thing ? { x: at.thing.x, y: at.thing.y } : { x: at.x, y: at.y });
/** Nét chém lưỡi liềm quay mặt về hướng a. Trong hình chem_1 giữa nét nằm ở 135 độ. */
const crescent = (fx, at, p, a, size, o = {}) => fx.sweep('chem_1', p.x, p.y, { arc: 230, mid: 135, size, angle: a - 135 * RAD, seconds: 0.38, color: at.color, dark: at.chat.dam, ...o });
/** Mưa kiếm, mưa tên: rơi xiên xuống từng điểm trong vùng, cái đầu chạm đất đúng lúc nổ. */
const rain = (fx, at, pic, turn, size, n) => {
  const FALL = 0.17, first = Math.max(0, at.wait - FALL);
  scatter({ x: 0, y: 0, seed: at.seed }, at.size * 0.92, n).forEach((q, i) => fx.after(first + i * 0.26 / n, () => {
    const c = center(at), p = { x: c.x + q.x, y: c.y + q.y }, top = { x: p.x - 90, y: p.y - 430 };
    fx.move(pic, top, p, { size, seconds: FALL, turn, ease: 1.4, color: pic === SWORD ? undefined : at.color });
    fx.after(FALL * 0.95, () => {
      const lean = Math.atan2(430, 90);
      fx.image(pic, p.x, p.y, { angle: lean + turn * RAD, from: size, to: size, seconds: 0.75, alpha: 1, color: pic === SWORD ? undefined : at.color });
      fx.burst(at.chat.manh, p.x, p.y + size * 0.4, { ...at.chat.hat, count: 3, size: [22, 10] });
      if (i % 2 === 0) fx.decal(at.chat.nen, p.x, p.y + size * 0.42, { size: 90, seconds: 2 });
    });
  }));
};

/** Màu của kiếm: hệ nào ghi chat.kiem thì dùng màu đó thay màu hệ. */
const steel = (at) => (at.chat.kiem ? { ...at, chat: { ...at.chat, ...at.chat.kiem }, color: at.chat.kiem.mau } : at);
/** Một thanh kiếm dài long. which: 0 thẳng, 1 bụng cong, 2 bản rộng. */
const SWORDS = ['img/kiem/kiem_1.webp', 'img/kiem/kiem_2.webp', 'img/kiem/kiem_3.webp'];
const sword = (fx, at, long, { which = 0, ...o }) => fx.khi('guom', at, { pic: SWORDS[which], w: long / 0.62, h: long * 0.46, ...o });
/** Một đường cắt thẳng dài len qua p. */
const cutLine = (fx, at, p, a, len, seconds = 0.34) => fx.khi('cat', at, { x: p.x, y: p.y, w: len, h: Math.max(16, len * 0.05), angle: a, seconds });
/** Chấm sáng văng ra từ vết cắt. */
const chips = (fx, at, p, n, a, spread = 360) => { fx.burst('', p.x, p.y, { count: n, speed: [220, 760], angle: a, spread, size: [12, 3], seconds: 0.5, color: INK, drag: 4 }); fx.burst('', p.x, p.y, { count: n * 0.4, speed: [120, 420], angle: a, spread, size: [13, 3], seconds: 0.6, color: at.color, color2: at.chat.dam, drag: 4 }); };

/** @type {Record<string, import('../../types').Look>} */
export const LOOKS = {
  // --- kiếm ---
  kiem_ra(fx, at0) {
    const at = steel(at0);
    const p = go(at, at.angle, 36);
    fx.khi('song', at, { x: p.x, y: p.y, w: 190, seconds: 0.3, flat: 0.7 });
    chips(fx, at, p, 6 + at.co * 2, at.angle + Math.PI, 90); fx.sound(at.chat.tieng.ra);
  },
  kiem_bay(fx, at0) {
    const at = steel(at0);
    if (!at.age) { sword(fx, at, at.size * 0.76, { which: at.size > 200 ? 2 : at.seed % 2, seconds: 2.4, follow: at.thing, angle: at.angle }); fx.trail(at.thing, { color: at.chat.dam, width: at.size * 0.12, long: 0.24, alpha: 0.5 }); }
    fx.burst('', at.x, at.y, { count: 2, speed: [10, 80], size: [10, 2], seconds: 0.45, color: at.chat.sang, color2: at.chat.dam, area: at.size * 0.12 });
  },
  // Cắt xuyên qua, rồi hai nhát chéo mới lóe lên
  kiem_trung(fx, at0) {
    const at = steel(at0);
    const tilt = at.angle + (at.seed % 2 ? 0.9 : -0.9);
    cutLine(fx, at, go(at, at.angle, 70), at.angle, 560, 0.3); chips(fx, at, at, 10, at.angle, 60);
    if (!at.evil && at.co) fx.camera({ kick: 7, angle: at.angle, freeze: 0.045 });
    fx.after(0.1, () => { cutLine(fx, at, at, tilt, 400, 0.34); chips(fx, at, at, 8, tilt, 40); });
    fx.after(0.17, () => { cutLine(fx, at, at, tilt + 1.4, 340, 0.4); chips(fx, at, at, 8, tilt + 1.4 + Math.PI, 40); });
    fx.khi('nut', at, { x: at.x, y: at.y + 34, w: 230, seconds: 1.8, ground: true }); fx.sound(at.chat.tieng.trung);
    if (at.co > 1) fx.shake(4);
  },
  kiem_het(fx, at0) {
    const at = steel(at0); cutLine(fx, at, at, at.angle, at.size * 1.6, 0.25); chips(fx, at, at, 6, at.angle, 120); },
  // Cả phe: kiếm khí tụ thành vòng, xoay nhanh dần quanh mình, rồi tỏa ra đúng lúc nổ. Vùng nhỏ: kiếm khí từ trên cao dồn xuống tâm
  kiem_mua(fx, at0) {
    const at = steel(at0);
    const R = at.size, wide = R > 300, n = wide ? 14 + at.co * 2 : 7 + at.co, W = at.wait, OUT = 0.24;
    fx.khi('tran', at, { ...center(at), w: R * (wide ? 1.5 : 2), seconds: W + 0.75, ground: true });
    if (wide && !at.evil) fx.camera({ paper: 0.62, dimSeconds: W + 1.1 });
    for (let i = 0; i < n; i++) {
      const base = i / n * 6.283 + at.seed % 3, late = i / n * W * 0.5, all = W - late + OUT;
      if (wide) fx.after(late, () => sword(fx, at, 138, { which: i % 2, seconds: all, path: (k, s) => {
        const c = center(at), turn = Math.min(1, (late + s) / W), a = base + turn * turn * 2.6, fly = Math.max(0, (late + s - W) / OUT), r = 128 + 34 * Math.min(1, s * 6) + fly * fly * (R - 110);
        return { x: c.x + Math.cos(a) * r, y: c.y - 18 + Math.sin(a) * r * 0.86 + (1 - Math.min(1, s * 7)) * 50, angle: Math.atan2(Math.sin(a) * 0.86, Math.cos(a)) + (1 - Math.min(1, fly * 6 + Math.max(0, turn * 4 - 3))) * 1.35, size: 0.55 + 0.45 * Math.min(1, s * 6) + fly * 0.45 };
      } }));
      else { const FALL = 0.2, end = W - FALL + i * 0.03; fx.after(Math.max(0, end), () => { const c = center(at), q = go(c, base * 2.4, R * 0.62 * Math.sqrt((i + 0.5) / n)), from = { x: q.x + (q.x - c.x) * 0.9 - 60, y: q.y - 520 }, a = Math.atan2(q.y - from.y, q.x - from.x); sword(fx, at, 140, { which: i % 2, seconds: FALL + 0.12, path: (k, s) => { const m = Math.min(1, s / FALL) ** 1.5; return { x: from.x + (q.x - from.x) * m - Math.cos(a) * 60, y: from.y + (q.y - from.y) * m - Math.sin(a) * 60, angle: a }; } }); fx.after(FALL, () => { chips(fx, at, q, 5, -Math.PI / 2, 120); fx.khi('nut', at, { ...q, w: 170, seconds: 1.5, ground: true }); }); }); }
    }
    fx.sound(at.chat.tieng.ra);
  },
  // Nhát chốt: một vòng chém quét hết vùng, đất nứt sáng dưới chân
  kiem_vang(fx, at0) {
    const at = steel(at0);
    const R = at.size, wide = R > 300, flip = at.seed % 6;
    fx.khi('nut', at, { w: R * 1.9, seconds: 2.4, ground: true, seed: flip + 3 }); fx.khi('toe', at, { w: R * 1.5, seconds: 1.5, ground: true });
    fx.khi('chem', at, { w: R * 2.1, seconds: 0.7, arc: 330, seed: flip, flat: 0.86 });
    fx.after(0.08, () => fx.khi('chem', at, { w: R * 1.35, seconds: 0.55, arc: 280, seed: flip + 2.6, flat: 0.86 }));
    for (let i = 0; i < (wide ? 10 : 5); i++) { const a = i * 0.628 * (wide ? 1 : 2); chips(fx, at, go(at, a, R * 0.55), 5, a, 60); }
    // mưa kiếm cắm xuống khắp vùng, đứng một lúc rồi tan
    scatter({ x: at.x, y: at.y, seed: at.seed }, R * 0.86, wide ? 13 : 6).map((q, i) => ({ q, i })).sort((a, b) => a.q.y - b.q.y).forEach(({ q, i }) => fx.after(0.06 + (i * 5 % 13) * 0.024, () => {
      const FALL = 0.13, a = Math.PI / 2 + (i * 7 % 5 - 2) * 0.07, long = i % 4 ? 138 : 176, all = 1.35 + i % 3 * 0.12, foot = { x: q.x, y: q.y };
      const place = (far) => ({ x: foot.x - Math.cos(a) * (long * 0.3 + far), y: foot.y - Math.sin(a) * (long * 0.3 + far), angle: a });
      sword(fx, at, long, { which: i % 4 ? i % 2 : 2, seconds: FALL, path: (n) => place(430 * (1 - n)) });
      fx.after(FALL, () => { sword(fx, at, long, { which: i % 4 ? i % 2 : 2, seconds: all, tail: 0, bury: 0.24, path: (n, s) => { const p = place(-long * 0.06); return { ...p, angle: a + Math.sin(s * 46) * 0.05 * Math.exp(-s * 9) }; } }); fx.khi('nut', at, { ...foot, w: 150, seconds: 1.7, ground: true }); chips(fx, at, foot, 5, -Math.PI / 2, 130); });
    }));
    fx.sound(at.chat.tieng.trung); fx.shake(wide ? 7 : 4); if (!at.evil) fx.camera({ kick: wide ? 13 : 5, zoom: 0.04, freeze: 0.06 });
  },
  // --- đao ---
  dao_ra(fx, at) { const p = go(at, at.angle, 26); crescent(fx, at, p, at.angle, 190, { flip: at.seed % 2 > 0 }); fx.sound(at.chat.tieng.ra); },
  dao_bay(fx, at) {
    if (!at.age) fx.trail(at.thing, { color: at.color, width: at.size * 0.7, long: 0.16, alpha: 0.32 });
    fx.burst(at.chat.manh, at.x + around(at.size * 0.2), at.y + around(at.size * 0.3), { count: 1 + at.co, speed: [20, 90], size: [26, 10], seconds: 0.5, spin: 260 });
  },
  dao_trung(fx, at) {
    crescent(fx, at, at, at.angle + around(0.6), at.size * 4.6, { arc: 200, seconds: 0.34, color: at.chat.dam });
    fx.blow(at, { size: at.size * 1.9, smoke: 0.6, ground: 0, big: at.co > 1 });
    fx.decal('chem_1', at.x, at.y + 34, { size: at.size * 3, angle: at.angle - 135 * RAD, color: at.chat.dam, alpha: 0.42, seconds: 2.4 });
  },
  dao_het(fx, at) { fx.image('kiem_khi_5', at.x, at.y, { color: at.color, angle: at.angle, from: at.size, to: at.size * 1.25, seconds: 0.25, alpha: 0.6 }); },
  // Chém gần: at.size là tầm thật của đòn
  dao_quet(fx, at) {
    const R = at.size, p = go(at, at.angle, R * 0.12), flip = at.seed % 2 > 0;
    crescent(fx, at, p, at.angle, R * 2, { flip }); fx.after(0.07, () => crescent(fx, at, p, at.angle + (flip ? -0.25 : 0.25), R * 1.65, { flip: !flip, color: at.chat.dam, seconds: 0.3 }));
    for (const k of [-0.5, 0, 0.5]) { const q = go(at, at.angle + k, R * 0.75); fx.burst(at.chat.manh, q.x, q.y, { ...at.chat.hat, count: 3, size: [30, 10] }); }
    const d = go(at, at.angle, R * 0.5); fx.decal('chem_1', d.x, d.y + 30, { size: R * 1.1, angle: at.angle - 135 * RAD, color: at.chat.dam, alpha: 0.4, seconds: 2.2 });
    fx.sound(at.chat.tieng.ra);
  },
  dao_tu(fx, at) {
    const c = center(at);
    fx.image('hut_nguyen', c.x, c.y, { color: at.color, from: at.size * 0.9, to: at.size * 0.35, seconds: at.wait + 0.05, alpha: 0.45 });
    fx.sound(at.chat.tieng.ra);
  },
  // Lưỡi chém xoay vòng phủ kín vùng nổ
  dao_xoay(fx, at) {
    // hình nét chém nhỏ, phóng quá 360 là nhòe: vùng rộng thì xếp nhiều nhát thành hai vòng
    const R = at.size, slash = (r, a, size, i) => fx.after(i * 0.025, () => crescent(fx, at, go(at, a, r), a, size, { arc: 260, seconds: 0.42, color: i % 2 ? at.chat.dam : at.color }));
    if (R > 200) { for (let i = 0; i < 7; i++) slash(R * 0.66, i * 0.898 + at.seed % 6, 330, i); for (let i = 0; i < 4; i++) slash(R * 0.26, i * 1.571 + at.seed % 6 + 0.4, 250, i); }
    else for (let i = 0; i < 3 + at.co; i++) slash(0, i * 2.1 + at.seed % 6, R * (1.95 - i * 0.22), i * 3);
    for (let i = 0; i < 5; i++) { const a = i * 1.257 + at.seed % 6, p = go(at, a, R * 0.62); fx.burst(at.chat.manh, p.x, p.y, { ...at.chat.hat, count: 4 }); fx.decal('chem_1', p.x, p.y, { size: R * 0.55, angle: a, color: at.chat.dam, alpha: 0.35, seconds: 2.6 }); }
    fx.blow(at, { size: R * 0.4, big: true });
  },
  // --- tên, kim ---
  tien_ra(fx, at) {
    const p = go(at, at.angle, 38);
    fx.ring(p.x, p.y, at.color, { from: 30, to: 8, seconds: 0.14, alpha: 0.7 });
    fx.burst(at.chat.manh, p.x, p.y, { count: 4, speed: [160, 320], angle: at.angle + Math.PI, spread: 70, size: [18, 6], seconds: 0.3 });
    fx.sound(at.chat.tieng.ra);
  },
  tien_bay(fx, at) {
    if (at.age) return;
    fx.trail(at.thing, { color: at.chat.dam, width: at.size * 0.13, long: 0.26, alpha: 0.85 });
    fx.trail(at.thing, { color: at.color, width: at.size * 0.34, long: 0.15, alpha: 0.45 });
  },
  tien_trung(fx, at) {
    const p = go(at, at.angle, -16);
    fx.blow(at, { size: at.size * 1.6, smoke: 0.4, ground: 0.6, low: 34, big: at.co > 1 });
    fx.image('ten', p.x, p.y, { color: at.chat.dam, angle: at.angle + 45 * RAD, from: 66, to: 66, seconds: 0.7, alpha: 1 });
    fx.ring(at.x, at.y, at.color, { from: 6, to: at.size * 1.3, seconds: 0.18, alpha: 0.7 });
  },
  tien_cam(fx, at) {
    fx.image('ten', at.x, at.y, { color: at.color, angle: at.angle + 45 * RAD, from: at.size, to: at.size, seconds: 0.8, alpha: 0.9 });
    fx.burst(at.chat.manh, at.x, at.y, { count: 3, speed: [40, 130], size: [16, 6], seconds: 0.4 });
  },
  tien_mua(fx, at) {
    const c = center(at);
    fx.image('vong_an', c.x, c.y, { color: at.color, from: at.size * 1.95, to: at.size * 1.6, seconds: at.wait + 0.3, alpha: 0.35 });
    rain(fx, at, 'ten', 45, at.size > 300 ? 92 : 78, at.size > 300 ? 30 + at.co * 5 : 13 + at.co * 3);
    fx.sound(at.chat.tieng.ra);
  },
  tien_vang(fx, at) { fx.ring(at.x, at.y, at.color, { from: at.size * 0.3, to: at.size, seconds: 0.35, alpha: 0.7 }); fx.blow(at, { size: at.size * 0.34, core: 0.7, big: true }); },
  // --- quyền, chưởng ---
  chuong_ra(fx, at) {
    const p = go(at, at.angle, 40);
    fx.image('am_ba_b', p.x, p.y, { color: at.color, angle: at.angle, from: 50, to: 120, seconds: 0.24, alpha: 0.7 });
    fx.burst(at.chat.khoi, p.x, p.y, { count: 3, speed: [40, 130], angle: at.angle, spread: 80, size: [40, 80], seconds: 0.5, alpha: 0.4 });
    fx.sound(at.chat.tieng.ra);
  },
  chuong_bay(fx, at) {
    fx.image('am_ba_b', at.x, at.y, { color: at.color, angle: at.angle, from: at.size * 0.55, to: at.size * 1.25, seconds: 0.26, alpha: 0.34 });
    fx.burst(at.chat.manh, at.x, at.y, { count: 1 + at.co, speed: [30, 110], size: [26, 10], seconds: 0.45, area: at.size * 0.3, spin: 200 });
  },
  chuong_trung(fx, at) {
    const R = at.size;
    fx.image('quyen', at.x, at.y, { color: at.chat.dam, from: R * 1.8, to: R * 4, seconds: 0.28 });
    fx.ring(at.x, at.y, at.color, { from: R * 0.4, to: R * 2.1, seconds: 0.28, alpha: 0.85 });
    fx.after(0.08, () => fx.ring(at.x, at.y, at.color, { from: R * 0.4, to: R * 2.7, seconds: 0.34, alpha: 0.5 }));
    fx.blow(at, { size: R * 2, low: 34, big: at.co > 1 }); fx.shake(3);
  },
  chuong_het(fx, at) { fx.ring(at.x, at.y, at.color, { from: 10, to: at.size * 0.7, seconds: 0.25, alpha: 0.5 }); fx.burst(at.chat.khoi, at.x, at.y, { count: 2, speed: [10, 60], size: [40, 80], seconds: 0.5, alpha: 0.35 }); },
  quyen_dam(fx, at) {
    const p = go(at, at.angle, at.size * 0.55);
    fx.image('quyen', p.x, p.y, { color: at.color, angle: at.angle, from: at.size * 0.5, to: at.size * 1.15, seconds: 0.26 });
    fx.image('am_ba_b', p.x, p.y, { color: at.chat.dam, angle: at.angle, from: at.size * 0.5, to: at.size * 1.4, seconds: 0.3, alpha: 0.5 });
    fx.burst(at.chat.manh, p.x, p.y, { ...at.chat.hat, count: 7 + at.co * 3 });
    fx.decal(at.chat.nen, p.x, p.y + 34, { size: at.size * 0.9, seconds: 2 }); fx.sound(at.chat.tieng.ra);
  },
  // Bàn tay lớn ấn xuống: bóng tay thu nhỏ dần tới lúc chạm đất
  chuong_ep(fx, at) {
    const R = at.size, drop = Math.min(0.3, at.wait);
    fx.after(at.wait - drop, () => { const c = center(at); fx.move('chuong_1', { x: c.x, y: c.y - 170 }, c, { size: [Math.min(620, R * 2.6), Math.min(430, R * 1.6)], seconds: drop, angle: 0, ease: 2, color: at.color, alpha: 0.75 }); });
    fx.sound(at.chat.tieng.ra);
  },
  chuong_an(fx, at) {
    const R = at.size, hand = Math.min(430, R * 1.6);
    fx.image('chuong_1', at.x, at.y, { color: at.chat.dam, from: hand, to: hand * 1.06, seconds: 0.5, alpha: 0.85 });
    fx.decal('nen', at.x, at.y + 20, { size: hand * 1.1, angle: 0, color: at.chat.dam, alpha: 0.4, seconds: 3 });
    for (const [t, k] of [[0, 1], [0.09, 0.8]]) fx.after(t, () => fx.ring(at.x, at.y, at.color, { from: R * 0.25, to: R * k, seconds: 0.35, alpha: 0.8 }));
    if (R > 300) for (let i = 0; i < 6; i++) { const p = go(at, i * 1.047 + at.seed % 6, R * 0.68); fx.after(0.04 + i * 0.02, () => fx.blow(at, { ...p, size: 74, sound: false, smoke: 0.5 })); }
    fx.blow(at, { size: Math.min(150, R * 0.6), big: true });
  },
};
