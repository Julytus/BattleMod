// Khôn ngoan của quái và đồng minh: né đạn, chạy khỏi vùng nổ, đi vòng, áp sát từ nhiều phía. Chọn chiêu nào thì không ở đây (trận thật theo AI gốc của game).
// Né bằng cách nhảy sang thật, không miễn thương: vẫn có thể dính nếu bắn gần, bắn dồn hoặc lúc nó đang ra đòn.
import { EDGE, TOP, rand } from './util.js';

export function makeAi(c) {
  const { game, show, reach, W, BOTTOM } = c, { AI } = c.data;
  const DRAG = 9; // tốc độ thêm vào giảm theo DRAG mỗi giây (tickUnit), nên nhảy xa v / DRAG
  const witOf = (f) => f.wit ??= AI[f.st?.muc ?? (f.boss ? 'boss' : 'thuong')] ?? AI.thuong;
  const enemies = (f, from) => !!from && !!(from.hero || from.ally) !== !!f.ally;
  const inside = (x, y) => x > EDGE + 20 && x < W - EDGE - 20 && y > TOP + 10 && y < BOTTOM - 10;
  /** Từ chỗ f đi theo góc a một đoạn long có thông không. */
  const open = (f, a, long) => inside(f.x + Math.cos(a) * long, f.y + Math.sin(a) * long) && reach(f.x, f.y, a, long, f.r * 0.5) >= long * 0.9;
  /** Nhảy sang long trong vòng within giây. */
  const leap = (f, a, long, within) => {
    const v = Math.min(1500, Math.min(long, 170) * DRAG / (1 - Math.exp(-DRAG * Math.max(0.08, within))));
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

  /** Né. Trả về hướng [x, y] phải chạy ngay, hoặc null nếu không có gì phải né. */
  const evade = (f) => {
    const wit = witOf(f), ready = game.time >= (f.dodgeAt ?? 0);
    if (f.act && (!wit.nimble || !ready || f.act.done || f.act.t < 0.2)) return null; // sắp ra đòn thì dồn vào đòn
    for (const z of game.zones) {
      if (!enemies(f, z.from) || z.t < wit.react * 0.5) continue;
      const dx = f.x - z.x, dy = f.y - z.y, d = Math.hypot(dx, dy), out = z.r + f.r + 8 - d, left = z.delay - z.t;
      if (out <= 0 || out > f.run * left + (ready ? 150 : 0) || !noticed(f, z, wit.dodge + 0.15)) continue; // không kịp thoát thì thôi, đánh tiếp
      const base = d > 1 ? Math.atan2(dy, dx) : rand(0, 6.283), a = [0, 0.6, -0.6, 1.2, -1.2].map((k) => base + k).find((k) => open(f, k, out));
      if (a === undefined) continue;
      if (out > f.run * left * 0.9 && ready) leap(f, a, out, left);
      return [Math.cos(a), Math.sin(a)];
    }
    if (!ready) return null;
    for (const b of game.bolts) {
      if (!enemies(f, b.from) || b.age < wit.react || b.hit.has(f)) continue;
      const speed = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / speed, uy = b.vy / speed, dx = f.x - b.x, dy = f.y - b.y;
      const along = dx * ux + dy * uy, off = dy * ux - dx * uy, wide = f.r + b.r + 6; // off: lệch khỏi đường đạn, dương là bên trái hướng bay
      if (along < 0 || along / speed > Math.min(0.6, b.life) || Math.abs(off) > wide || !noticed(f, b, wit.dodge)) continue;
      const side = off >= 0 ? 1 : -1, go = Math.atan2(uy, ux) + side * Math.PI / 2, long = wide - Math.abs(off) + 14, back = wide + Math.abs(off) + 14;
      const left = (along - wide) / speed;
      if (open(f, go, long)) leap(f, go, long, left); else if (open(f, go + Math.PI, back)) leap(f, go + Math.PI, back, left); else continue;
      return null; // đã nhảy, chân vẫn đi tiếp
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
