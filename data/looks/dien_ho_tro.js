// Hình của các lối trói và hỗ trợ: xich_troi, ho_than, hoi_sinh, hieu_lenh. Các hàm fx: xem đầu data/looks/chung.js.
// Chỉ dùng at.chat, at.co, at.seed, at.color. Không nhắc tên hệ hay mã chiêu ở đây.
// Chiêu không cần ngắm nhận at.on: những người được hưởng, và at.from: người ra chiêu.

const CHAIN = 'img/qcbh/chung/xich.webp', SHIELD = 'img/qcbh/chung/khien.webp', LOTUS = 'img/qcbh/chung/hoa_sen.webp';
const go = (p, a, r) => ({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r });
const center = (at) => (at.thing ? { x: at.thing.x, y: at.thing.y } : { x: at.x, y: at.y });
/** Ba vòng xích siết ngang thân rồi giữ lại. */
const bind = (fx, at, p, R, hold) => {
  fx.image('xich_c', p.x, p.y, { color: at.color, from: R * 5, to: R * 2.2, seconds: 0.2, alpha: 0.75 });
  [-0.95, 0.05, 1].forEach((k, i) => fx.after(0.06 + i * 0.05, () => {
    const y = p.y + R * k * 0.95, half = R * (1.35 - Math.abs(k) * 0.15), lean = (i % 2 ? -1 : 1) * R * 0.2;
    fx.flow(CHAIN, { x: p.x - half, y: y - lean }, { x: p.x + half, y: y + lean }, { height: R * 0.5, seconds: hold, speed: 0.12, color: i % 2 ? at.chat.sang : at.color, dark: at.chat.dam, bend: 0.16 });
  }));
};

/** @type {Record<string, import('../../types').Look>} */
export const LOOKS = {
  // --- trói ---
  xich_ra(fx, at) { const p = go(at, at.angle, 34); fx.ring(p.x, p.y, at.color, { from: 40, to: 10, seconds: 0.16, alpha: 0.7 }); fx.burst(at.chat.manh, p.x, p.y, { count: 4, speed: [80, 200], size: [22, 8], seconds: 0.35 }); fx.sound(at.chat.tieng.ra); },
  xich_bay(fx, at) {
    if (!at.age) fx.flow(CHAIN, at.from, at.thing, { height: 24, seconds: 1.5, speed: 0.6, color: at.color, dark: at.chat.dam });
    fx.burst(at.chat.manh, at.x, at.y, { count: 1, speed: [20, 80], size: [24, 8], seconds: 0.4, spin: 200 });
  },
  xich_quan(fx, at) {
    bind(fx, at, at, at.size, 0.95 + at.co * 0.2);
    fx.blow(at, { size: at.size * 1.6, core: 0.5, smoke: 0.5, shards: 0.6, low: 34, sound: false, big: at.co > 1 }); fx.sound('combat-control');
  },
  xich_het(fx, at) { fx.burst(at.chat.manh, at.x, at.y, { count: 4, speed: [40, 140], size: [20, 6], seconds: 0.4 }); },
  // Lưới mở ra trên cao rồi chụp xuống
  luoi_giang(fx, at) {
    const c = center(at), R = at.size;
    fx.move('luoi', { x: c.x, y: c.y - 150 }, c, { size: [R * 0.5, R * 1.9], seconds: at.wait, angle: 0, ease: 1.5, color: at.color, alpha: 0.55 }); fx.sound(at.chat.tieng.ra);
  },
  luoi_chup(fx, at) {
    const R = at.size, n = R > 300 ? 8 : 6, turn = at.seed % 6;
    fx.image('luoi', at.x, at.y, { color: at.chat.dam, from: R * 2.05, to: R * 1.9, seconds: 0.9, alpha: 0.75 });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + turn; fx.flow(CHAIN, go(at, a, R * 0.95), at, { height: 20, seconds: 0.85, speed: 0.3, color: at.color, dark: at.chat.dam }); }
    for (let i = 0; i < n; i++) { const p = go(at, i / n * 6.283 + turn, R * 0.9); fx.burst(at.chat.manh, p.x, p.y, { ...at.chat.hat, count: 3 }); }
    fx.ring(at.x, at.y, at.color, { from: R, to: R * 0.4, seconds: 0.3, alpha: 0.7 });
    fx.blow(at, { size: Math.min(130, R * 0.45), core: 0.8, sound: false, big: true }); fx.sound('combat-control');
  },
  // --- hộ thân: gọi, hiện, dư âm. Vòng thuẫn giữ tới khi hết do lõi vẽ, cùng màu ---
  ho_than(fx, at) {
    for (const u of at.on) {
      const p = { x: u.x, y: u.y }, turn = at.seed % 6;
      if (u !== at.from) fx.move(at.chat.manh, at.from, u, { size: [40, 60], seconds: 0.22, spin: 500, frames: at.chat.manh.frames });
      fx.decal(at.chat.nen, p.x, p.y + 50, { size: 190, seconds: 1.8, alpha: 0.5 });
      for (let i = 0; i < 6; i++) fx.move(at.chat.manh, go(p, i * 1.047 + turn, 150), go(p, i * 1.047 + turn + 0.8, 52), { size: [20, 46], seconds: 0.26, ease: 1.6, frames: at.chat.manh.frames });
      fx.after(0.2, () => {
        fx.flash(u.x, u.y, at.chat.sang, 190, 0.3, 0.55);
        fx.image(SHIELD, u.x, u.y - 6, { color: at.color, from: 178, to: 132, seconds: 0.85, alpha: 0.95 });
        fx.ring(u.x, u.y, at.color, { from: 100, to: 62, seconds: 0.3, alpha: 0.9 });
      });
      fx.after(0.42, () => { for (let i = 0; i < 3 + at.co; i++) { const a = i / (3 + at.co) * 6.283 + turn; fx.image(SHIELD, u.x + Math.cos(a) * 74, u.y + Math.sin(a) * 40, { color: at.chat.dam, from: 34, to: 46, seconds: 0.6, alpha: 0.85 }); } });
      fx.after(0.5, () => fx.burst(at.chat.manh, u.x, u.y, { count: 7, speed: [50, 150], gravity: -60, size: [26, 8], seconds: 0.7, area: 40, spin: 160 }));
    }
    fx.sound('combat-shield');
  },
  // --- hồi phục: sen nở dưới chân, đốm sáng bay lên, dải nối tới từng đồng đội ---
  hoi_sinh(fx, at) {
    at.on.forEach((u, i) => {
      const late = u === at.from ? 0 : 0.18 + (i % 3) * 0.05;
      if (late) { fx.flow(at.chat.vet, at.from, u, { height: 40, seconds: 0.75, speed: 1.6, bend: i % 2 ? 0.12 : -0.12, dark: at.chat.dam }); fx.move(at.chat.manh, at.from, u, { size: [30, 54], seconds: late, spin: 300, frames: at.chat.manh.frames }); }
      fx.after(late, () => {
        fx.decal(at.chat.nen, u.x, u.y + 50, { size: 170, seconds: 1.7, alpha: 0.4 });
        fx.image(LOTUS, u.x, u.y + 40, { color: at.color, from: 50, to: 168, seconds: 0.95, alpha: 0.95 });
        fx.after(0.1, () => fx.image(LOTUS, u.x, u.y + 40, { color: at.chat.sang, from: 30, to: 108, seconds: 0.9, alpha: 0.9 }));
        for (let n = 0; n < 4; n++) fx.after(0.1 + n * 0.14, () => {
          fx.burst(at.chat.manh, u.x, u.y + 44, { count: 3 + at.co, speed: [50, 130], angle: -Math.PI / 2, spread: 50, gravity: -170, drag: 1.2, size: [26, 10], seconds: 0.95, area: 46, spin: 140 });
          fx.burst('', u.x, u.y + 44, { count: 5, speed: [40, 120], angle: -Math.PI / 2, spread: 40, gravity: -190, drag: 1, size: [13, 4], seconds: 0.9, area: 50, color: at.color });
        });
        fx.after(0.35, () => fx.ring(u.x, u.y, at.color, { from: 30, to: 84, seconds: 0.45, alpha: 0.55 }));
      });
    });
    fx.sound('combat-heal');
  },
  // --- lệnh ---
  hieu_lenh(fx, at) {
    for (const [t, k] of [[0, 1], [0.12, 1.5], [0.24, 2]]) fx.after(t, () => fx.ring(at.x, at.y, at.color, { from: 24, to: at.size * k, seconds: 0.45, alpha: 0.6 }));
    fx.image('van_ngon_b', at.x, at.y, { color: at.color, from: 70, to: 190, seconds: 0.55, alpha: 0.85 });
    fx.burst(at.chat.manh, at.x, at.y, { ...at.chat.hat, count: 8 }); fx.decal(at.chat.nen, at.x, at.y + 50, { size: 180, seconds: 1.8 });
    fx.sound('combat-control');
  },
};
