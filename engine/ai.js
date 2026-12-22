// Khôn ngoan của quái và đồng minh: né đạn, chạy khỏi vùng nổ, đi vòng, áp sát từ nhiều phía. Chọn chiêu nào thì không ở đây (trận thật theo AI gốc của game).
// Né bằng cách nhảy sang thật, không miễn thương: vẫn có thể dính nếu bắn gần, bắn dồn hoặc lúc nó đang ra đòn.
import { EDGE, TOP, rand } from './util.js';

export function makeAi(c) {
  const { game, show, reach, blockList, swell, PULL, W, BOTTOM } = c, { AI } = c.data;
  const JUMP = 170; // nhảy né xa nhất
  const DRAG = 9; // tốc độ thêm vào giảm theo DRAG mỗi giây (tickUnit), nên nhảy xa v / DRAG
  const witOf = (f) => f.wit ??= AI[f.st?.muc ?? (f.boss ? 'boss' : 'thuong')] ?? AI.thuong;
  const enemies = (f, from) => !!from && !!(from.hero || from.ally) !== !!f.ally;
  const inside = (x, y) => x > EDGE + 20 && x < W - EDGE - 20 && y > TOP + 10 && y < BOTTOM - 10;
  /** Từ chỗ f đi theo góc a một đoạn long có thông không. */
  const open = (f, a, long) => inside(f.x + Math.cos(a) * long, f.y + Math.sin(a) * long) && reach(f.x, f.y, a, long, f.r * 0.5) >= long * 0.9;
  /** Nhảy sang long trong vòng within giây. */
  const leap = (f, a, long, within) => {
    const v = Math.min(1500, Math.min(long, JUMP) * DRAG / (1 - Math.exp(-DRAG * Math.max(0.08, within))));
    f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v; f.dodgeAt = game.time + witOf(f).every * rand(0.8, 1.3);
    if (f.act) { f.act = null; f.next = 0.15; } // bỏ đà, lát nữa đánh lại
    show('dash', { x: f.x, y: f.y, angle: a, color: 0x6b6558, size: f.r });
  };
  /** Mỗi mối nguy chỉ xét một lần cho mỗi con, để tỉ lệ né đúng như đã ghi. */
  const noticed = (f, danger, chance) => {
    const seen = f.seenDanger ??= new WeakMap();
    if (!seen.has(danger)) seen.set(danger, Math.random() < chance);
    return seen.get(danger);
  };

  /** Nhảy khỏi đường thẳng của đạn hay tia. off: lệch bao xa, dương là bên trái hướng (ux, uy). left: giây còn lại. */
  const sidestep = (f, ux, uy, off, wide, left) => {
    const go = Math.atan2(uy, ux) + (off >= 0 ? 1 : -1) * Math.PI / 2, long = wide - Math.abs(off) + 14, back = wide + Math.abs(off) + 14;
    if (long <= JUMP && open(f, go, long)) leap(f, go, long, left); else if (back <= JUMP && open(f, go + Math.PI, back)) leap(f, go + Math.PI, back, left); else return false;
    return true;
  };
  /** Sóng rộng quá tầm nhảy: chạy ra sau vật cản gần nhất còn kịp, không có thì lùi theo hướng sóng cho tới khi sóng hết đường. */
  const hide = (f, b, ux, uy, speed) => {
    let best = null, near = Infinity;
    for (const o of blockList()) {
      const x = o.x + ux * (o.r + f.r + 6), y = o.y + uy * (o.r + f.r + 6), d = Math.hypot(x - f.x, y - f.y);
      if (d < near && inside(x, y) && d / f.run < ((x - b.x) * ux + (y - b.y) * uy) / speed) { near = d; best = [(x - f.x) / (d || 1), (y - f.y) / (d || 1)]; }
    }
    return best ?? (open(f, Math.atan2(uy, ux), 40) ? [ux, uy] : null);
  };

  /** Né. Trả về hướng [x, y] phải chạy ngay, hoặc null nếu không có gì phải né. */
  const evade = (f) => {
    const wit = witOf(f), ready = game.time >= (f.dodgeAt ?? 0);
    if (f.act && (!wit.nimble || !ready || f.act.done || f.act.t < 0.2)) return null; // sắp ra đòn thì dồn vào đòn
    for (const z of game.zones) {
      if (!enemies(f, z.from) || z.t < wit.react * 0.5) continue;
      const dx = f.x - z.x, dy = f.y - z.y, d = Math.hypot(dx, dy), left = z.delay - z.t, tow = z.pull && d < z.r * PULL ? z.pull : 0, out = z.r + f.r + 8 - d + tow * left; // tow: bị kéo vào trong lúc chạy
      if (out <= 0 || out > f.run * left + (ready ? 150 : 0) || !noticed(f, z, wit.dodge + 0.15)) continue; // không kịp thoát thì thôi, đánh tiếp
      const base = d > 1 ? Math.atan2(dy, dx) : rand(0, 6.283), a = [0, 0.6, -0.6, 1.2, -1.2].map((k) => base + k).find((k) => open(f, k, out));
      if (a === undefined) continue;
      if (out > f.run * left * 0.9 && ready) leap(f, a, out, left);
      return [Math.cos(a), Math.sin(a)];
    }
    if (ready) for (const w of game.beams) {
      if (!enemies(f, w.from) || w.t < wit.react * 0.5) continue;
      const ux = Math.cos(w.angle), uy = Math.sin(w.angle), dx = f.x - w.from.x, dy = f.y - w.from.y, along = dx * ux + dy * uy, off = dy * ux - dx * uy, wide = f.r + w.width / 2 + 6;
      if (along < 0 || along > w.range + f.r || Math.abs(off) > wide || !noticed(f, w, wit.dodge)) continue;
      if (sidestep(f, ux, uy, off, wide, w.delay - w.t)) return null;
    }
    for (const b of game.bolts) {
      if (!ready && !b.o.grow) continue;
      if (!enemies(f, b.from) || b.age < wit.react || b.hit.has(f)) continue;
      const speed = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / speed, uy = b.vy / speed, dx = f.x - b.x, dy = f.y - b.y;
      const along = dx * ux + dy * uy, off = dy * ux - dx * uy; // off: lệch khỏi đường đạn, dương là bên trái hướng bay
      const wide = f.r + (b.o.grow ? (b.o.radius ?? 13) * swell(b, b.age + Math.max(0, along) / speed) : b.r) + 6; // sóng: tính cỡ lúc nó tới nơi
      if (along < 0 || along / speed > Math.min(b.o.grow ? 1.2 : 0.6, b.life) || Math.abs(off) > wide || !noticed(f, b, wit.dodge)) continue;
      if (ready && sidestep(f, ux, uy, off, wide, (along - (b.o.grow ? f.r : wide)) / speed)) return null; // đã nhảy, chân vẫn đi tiếp
      const away = b.o.grow && hide(f, b, ux, uy, speed);
      if (away) return away;
    }
    return null;
  };

  /** Đổi phía đi vòng theo nhịp riêng của từng con, hoặc khi gặp vật cản, mép sân. */
  const sideOf = (f, a) => {
    if (!(f.orbitTill > game.time)) { f.orbitTill = game.time + rand(1.2, 3); f.orbit = Math.random() < 0.5 ? 1 : -1; }
    if (!open(f, a + f.orbit * Math.PI / 2, 60)) { f.orbit = -f.orbit; f.orbitTill = game.time + rand(0.8, 1.6); }
    return f.orbit;
  };
  /** Đang giữ khoảng cách: đi vòng quanh mục tiêu thay vì đứng yên. (dx, dy) là hướng tới mục tiêu. */
  const circle = (f, dx, dy) => {
    const a = Math.atan2(dy, dx), side = a + sideOf(f, a) * Math.PI / 2, { stroll } = witOf(f);
    return open(f, side, 40) ? [Math.cos(side) * stroll, Math.sin(side) * stroll] : [0, 0];
  };
  /** Chạy tới từ xa thì vòng sang một bên, mỗi con một góc, để không thành hàng dọc. */
  const flank = (f, [x, y], d) => {
    const bend = (f.flank ??= rand(-1, 1)) * witOf(f).flank * Math.max(0, Math.min(1, (d - 170) / 260));
    if (f.way || !bend) return [x, y]; // đang đi vòng vật cản thì theo đúng đường
    const a = Math.atan2(y, x) + bend;
    return open(f, a, 50) ? [Math.cos(a), Math.sin(a)] : [x, y];
  };
  /** Yếu máu thì đứng xa hơn trong lúc chờ lượt. */
  const wary = (f) => (!f.boss && f.hp < f.maxHp * 0.3 ? witOf(f).wary : 1);
  return { witOf, evade, circle, flank, wary };
}
