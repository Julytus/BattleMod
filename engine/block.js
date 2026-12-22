// Vật cản: chặn người, quái, đạn và chiêu; tìm đường vòng cho quái. Vật nào là vật cản thì ghi ở solid của map (data/maps.js).
// Mỗi vật cản là một thanh nằm ngang bo tròn hai đầu: tâm (x, y), nửa chiều dài half, bán kính r. Cùng mặt phẳng với tâm người và quái.
import { EDGE, TOP, clamp } from './util.js';

const CELL = 40, NEAR = 38; // cỡ ô dẫn đường; đi gần vật cản hơn NEAR thì tính là đường xấu, chỉ đi khi hết cách
const SIDES = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];

export function makeBlocks(c) {
  const { game, W, H, BOTTOM } = c;
  const cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), FAR = 1e9;
  const wall = new Uint8Array(cols * rows); // 0 trống, 1 sát vật cản, 2 không vào được
  const road = new Int32Array(cols * rows); // quãng đường từ ô đó tới người chơi
  let blocks = [], goal = -1, made = -1;

  /** Phần chân dùng để va với vật cản, nhỏ hơn thân để lách được. */
  const feet = (u) => Math.min(u.r * 0.8, 36);
  /** Khoảng cách từ một điểm tới mặt vật cản, âm là ở bên trong. */
  const gapTo = (b, x, y) => Math.hypot(Math.max(0, Math.abs(x - b.x) - b.half), y - b.y) - b.r;
  const nearest = (x, y) => { let d = FAR; for (const b of blocks) d = Math.min(d, gapTo(b, x, y)); return d; };
  const cellOf = (x, y) => clamp(Math.floor(y / CELL), 0, rows - 1) * cols + clamp(Math.floor(x / CELL), 0, cols - 1);
  const spotOf = (i) => ({ x: (i % cols + 0.5) * CELL, y: (Math.floor(i / cols) + 0.5) * CELL });

  const setBlocks = (list) => {
    blocks = list; goal = -1;
    for (let i = 0; i < wall.length; i++) {
      const p = spotOf(i), d = nearest(p.x, p.y);
      wall[i] = p.x < EDGE || p.x > W - EDGE || p.y < TOP - CELL / 2 || p.y > BOTTOM + CELL / 2 || d < 14 ? 2 : d < NEAR ? 1 : 0;
    }
  };

  /** Đẩy u ra khỏi vật cản. Trả về true nếu đang đi theo hướng (dx, dy) mà đâm thẳng vào. */
  const unstick = (u, dx = 0, dy = 0) => {
    const f = feet(u);
    let head = false;
    for (let n = 0; n < 3; n++) { // đẩy khỏi vật này có thể lấn vào vật kia
      let moved = false;
      for (const b of blocks) {
        const px = b.x + clamp(u.x - b.x, -b.half, b.half), min = b.r + f;
        let x = u.x - px, y = u.y - b.y;
        if (Math.abs(y) >= min || Math.abs(x) >= min) continue;
        let d = Math.hypot(x, y);
        if (d >= min) continue;
        if (d < 0.01) { x = 0; y = 1; d = 1; u.y = b.y; } // đúng giữa vật: đẩy xuống dưới
        x /= d; y /= d;
        if (x * dx + y * dy < -0.6) head = true;
        u.x = px + x * min; u.y = b.y + y * min; moved = true;
      }
      if (!moved) break;
      u.x = clamp(u.x, EDGE, W - EDGE); u.y = clamp(u.y, TOP, BOTTOM);
    }
    return head;
  };

  /** Từ a tới b có thông không. pad: bề ngang của thứ đi qua. Vật cản đang chứa a thì bỏ qua (vụ nổ nằm ngay trên tảng đá). */
  const sees = (a, b, pad = 0) => {
    for (const o of blocks) {
      const min = o.r + pad;
      if (Math.max(a.x, b.x) < o.x - o.half - min || Math.min(a.x, b.x) > o.x + o.half + min || Math.max(a.y, b.y) < o.y - min || Math.min(a.y, b.y) > o.y + min) continue;
      if (gapTo(o, a.x, a.y) < 0) continue;
      const dy = b.y - a.y, k = dy ? (o.y - a.y) / dy : -1; // cắt ngang trục của vật cản
      if (k >= 0 && k <= 1 && Math.abs(a.x + (b.x - a.x) * k - o.x) <= o.half) return false;
      if (gapTo(o, a.x, a.y) < pad || gapTo(o, b.x, b.y) < pad) return false;
      for (const s of o.half ? [-o.half, o.half] : [0]) { // hai đầu của vật tới đường ngắm
        const ox = o.x + s - a.x, oy = o.y - a.y, dx = b.x - a.x, q = clamp((ox * dx + oy * dy) / (dx * dx + dy * dy || 1), 0, 1);
        if (Math.hypot(ox - dx * q, oy - dy * q) < min) return false;
      }
    }
    return true;
  };
  /** Đi từ (x, y) theo góc angle được bao xa thì chạm vật cản, nhiều nhất là long. */
  const reach = (x, y, angle, long, pad = 0) => {
    let far = 0;
    for (let n = 0; n < 80 && far < long; n++) {
      const d = nearest(x + Math.cos(angle) * far, y + Math.sin(angle) * far) - pad;
      if (d < 1) return n ? far : 0;
      far += d;
    }
    return Math.min(far, long);
  };

  /** Tính lại quãng đường từ mọi ô tới người chơi. Chỉ làm khi người chơi sang ô khác, nhiều nhất 6 lần mỗi giây. */
  const survey = () => {
    const at = cellOf(game.me.x, game.me.y);
    if (at === goal || (goal >= 0 && game.time >= made && game.time - made < 0.16)) return;
    goal = at; made = game.time;
    road.fill(FAR); road[at] = 0;
    const queue = Array.from({ length: 64 }, () => []); // xếp theo quãng đường, bước dài nhất là 56 nên 64 ngăn là đủ
    queue[0].push(at);
    for (let d = 0, left = 1; left; d++) {
      const now = queue[d % 64];
      for (let n = 0; n < now.length; n++) {
        const i = now[n]; left--;
        if (road[i] !== d) continue;
        const x = i % cols, y = (i - x) / cols;
        for (const [sx, sy, cost] of SIDES) {
          const nx = x + sx, ny = y + sy, j = ny * cols + nx;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || wall[j] === 2) continue;
          if (sx && sy && (wall[y * cols + nx] === 2 || wall[ny * cols + x] === 2)) continue; // không cắt góc
          const to = d + cost * (wall[j] ? 4 : 1);
          if (to < road[j]) { road[j] = to; queue[to % 64].push(j); left++; }
        }
      }
      now.length = 0;
    }
  };
  const nextCell = (i) => {
    const x = i % cols, y = (i - x) / cols;
    let best = i;
    for (const [sx, sy] of SIDES) {
      const nx = x + sx, ny = y + sy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || (sx && sy && (wall[y * cols + nx] === 2 || wall[ny * cols + x] === 2))) continue;
      if (road[ny * cols + nx] < road[best]) best = ny * cols + nx;
    }
    return best;
  };
  /** Hướng [x, y] để quái f chạy tới người chơi: thông thì chạy thẳng, bị chắn thì đi vòng. */
  const steer = (f, goalUnit = game.me) => {
    const { me } = game, toward = (p) => { const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d]; };
    if (!blocks.length || goalUnit !== me) return toward(goalUnit); // bản đồ dẫn đường chỉ tính tới người chơi
    if (!(f.lookAt > game.time)) { // nhìn đường vài lần mỗi giây là đủ, mỗi con lệch nhịp nhau
      f.lookAt = game.time + 0.1 + Math.random() * 0.08;
      const pad = feet(f) * 0.9;
      f.way = null;
      if (!sees(f, me, pad)) {
        survey();
        let i = cellOf(f.x, f.y);
        for (let n = 0; n < 7; n++) { // nhắm ô xa nhất còn đi thẳng tới được
          const j = nextCell(i);
          if (j === i) break;
          const p = spotOf(j);
          if (n && !sees(f, p, pad)) break;
          f.way = p; i = j;
        }
      }
    }
    if (f.way && Math.hypot(f.way.x - f.x, f.way.y - f.y) < 8) f.lookAt = 0;
    return toward(f.way ?? me);
  };
  /** Chỗ trống gần (x, y) nhất mà đi tới được người chơi. */
  const freeSpot = (x, y) => {
    if (!blocks.length) return { x, y };
    goal = -1; survey();
    if (road[cellOf(x, y)] < FAR && nearest(x, y) > NEAR) return { x, y };
    let best = { x, y }, near = Infinity;
    for (let i = 0; i < road.length; i++) {
      if (road[i] >= FAR || wall[i]) continue;
      const p = spotOf(i), d = Math.hypot(p.x - x, p.y - y);
      if (d < near) { near = d; best = p; }
    }
    return best;
  };

  return { setBlocks, unstick, sees, reach, steer, freeSpot, feet, blockList: () => blocks };
}
