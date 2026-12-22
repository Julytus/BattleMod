// Hạt có hình, bảng nhiều khung, vết trên đất, vệt bám theo đạn, tàn ảnh. fx.js gộp các hàm này vào fxApi; giới hạn số lượng ở QUALITY trong settings.js.
import { rand } from './util.js';

const RAD = Math.PI / 180, STEPS = 12; // STEPS: số đốt của một vệt
const RIBBON = new Uint32Array(Array.from({ length: STEPS }, (_, i) => [0, 1, 2, 1, 3, 2].map((n) => i * 2 + n)).flat());
const pair = (v) => (Array.isArray(v) ? v : [v, v]);
const mix = (a, b, k) => [16, 8, 0].reduce((n, s) => n | Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s, 0);

export function makeParticles(c) {
  const { PIXI, art, picture, quality, take, give, soil, fx, glow } = c;
  let puffs = [], sheets = [], stains = [], trails = [], ghosts = [], movers = [];
  const sprite = (kind, layer) => {
    const s = take(kind, () => { const n = new PIXI.Sprite(); n.anchor.set(0.5); return n; });
    layer.addChild(s); s.blendMode = layer === glow ? 'add' : 'normal'; s.alpha = 0; s.tint = 0xffffff; // nằm trên hình có trước
    return s;
  };
  const listOf = (name, frames) => (name ? picture(name, !name.includes('.'), frames).list : [art.dot]); // undefined: hình đang tải

  /**
   * Hạt có hình bay ra từ một điểm. count: số hạt, speed: [chậm, nhanh], angle và spread (độ): hướng và độ tỏa, gravity: kéo xuống mỗi giây,
   * spin: độ xoay mỗi giây, size: [cỡ đầu, cỡ cuối], color và color2: màu đầu, màu cuối, face: quay theo hướng bay, area: rải trong bán kính này, add: cộng sáng.
   */
  const burst = (name, x, y, { count = 8, speed = [60, 200], angle = 0, spread = 360, gravity = 0, spin = 0, size = [26, 8], seconds = 0.6, color, color2, alpha = 0.9, face = false, area = 0, add = false, drag = 3, frames = 1 } = {}) => {
    const q = quality(), list = listOf(name, frames), [slow, fast] = pair(speed), [from, to] = pair(size);
    if (!list) return;
    for (let i = Math.max(1, Math.round(count * q.particles)); i > 0 && puffs.length < q.puffs; i--) {
      const s = sprite('puff', add ? glow : fx), a = angle + rand(-spread, spread) / 2 * RAD, v = rand(slow, fast), t = list[Math.floor(Math.random() * list.length)], w = rand(0, 6.283), r = area * Math.sqrt(Math.random());
      s.texture = t; s.rotation = face ? a : spin ? rand(0, 6.283) : 0; s.tint = color ?? 0xffffff;
      puffs.push({ s, x: x + Math.cos(w) * r, y: y + Math.sin(w) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, gravity, drag, spin: rand(-spin, spin) * RAD, from: from * rand(0.7, 1.2) / t.width, to: to / t.width, color, color2, alpha, face, t: 0, life: seconds * rand(0.7, 1.2) });
    }
  };
  /** Một hình đi thẳng từ a tới b: kiếm rơi, cầu ném. size: [cỡ đầu, cỡ cuối], turn (độ): bù cho hình không chĩa sang phải, angle: góc cố định thay cho hướng bay, spin: độ mỗi giây, flip: quay sang trái thì lật cho khỏi lộn ngược, ease: số mũ, 2 là nhanh dần, 0.5 là chậm dần. */
  const move = (name, a, b, { size = 90, seconds = 0.25, turn = 0, angle, spin = 0, ease = 1, color, alpha = 1, add = false, flip = false, frames = 1 } = {}) => {
    const list = listOf(name, frames), [from, to] = pair(size);
    if (!list || movers.length >= 120) return;
    const s = sprite('mover', add ? glow : fx), t = list[Math.floor(Math.random() * list.length)];
    s.texture = t; s.tint = color ?? 0xffffff; s.rotation = (angle ?? Math.atan2(b.y - a.y, b.x - a.x)) + turn * RAD;
    movers.push({ s, up: flip && Math.cos(s.rotation) < -0.01 ? -1 : 1, ax: a.x, ay: a.y, bx: b.x, by: b.y, from: from / t.width, to: to / t.width, spin: spin * RAD, ease, alpha, t: 0, life: seconds });
  };
  /** Bảng nhiều khung dạng lưới cột × hàng. count: số khung dùng, loop: số lượt chạy, from và to: bề ngang đầu và cuối. */
  const sheet = (name, x, y, { cols = 1, rows = 1, count = cols * rows, from = 140, to = from, seconds = 0.6, loop = 1, angle = 0, color, alpha = 1, add = false } = {}) => {
    const list = listOf(name, [cols, rows]);
    if (!list || sheets.length >= 60) return;
    const s = sprite('sheet', add ? glow : fx); s.texture = list[0]; s.rotation = angle; s.position.set(x, y); s.tint = color ?? 0xffffff;
    sheets.push({ s, list: list.slice(0, count), from: from / list[0].width, to: to / list[0].width, loop, alpha, t: 0, life: seconds * loop });
  };
  /** Vết nằm dưới chân: cháy sém, nứt đất, vũng nước. flat: ép dẹt theo chiều đứng. Đầy thì vết cũ nhất tan trước. */
  const decal = (name, x, y, { size = 140, angle = rand(0, 6.283), color, alpha = 0.55, seconds = 4, flat = 0.7, frames = 1 } = {}) => {
    const list = listOf(name, frames), t = list?.[Math.floor(Math.random() * list.length)];
    if (!list) return;
    if (stains.length >= quality().stains) give('stain', stains.shift().box);
    const s = take('stain', () => { const box = new PIXI.Container(), n = new PIXI.Sprite(); n.anchor.set(0.5); box.addChild(n); box.pic = n; return box; }), n = s.pic;
    soil.addChild(s); n.texture = t; n.rotation = angle; n.tint = color ?? 0xffffff; n.scale.set(size / t.width); s.scale.set(1, flat); s.position.set(x, y); s.alpha = 0;
    stains.push({ box: s, alpha, t: 0, life: seconds });
  };
  /** Vệt bám theo một vật có x, y (đạn, người) tới khi vật biến mất hoặc hết seconds. long: vệt dài bao nhiêu giây. */
  const trail = (thing, { color = 0x2b2b2b, width = 26, long = 0.22, seconds = 9, alpha = 0.6, add = false } = {}) => {
    if (trails.length >= quality().trails) return;
    const s = take('trail', () => new PIXI.MeshSimple({ texture: art.ribbon, vertices: new Float32Array((STEPS + 1) * 4), uvs: new Float32Array(Array.from({ length: STEPS + 1 }, (_, i) => [i / STEPS, 0, i / STEPS, 1]).flat()), indices: RIBBON }));
    (add ? glow : fx).addChildAt(s, 0); s.blendMode = add ? 'add' : 'normal'; s.tint = color; s.alpha = 0;
    trails.push({ s, thing, width, long, alpha, path: [[thing.x, thing.y, 0]], t: 0, end: seconds });
  };
  /** Tàn ảnh của người, đứng lại chỗ cũ rồi tan. count: mấy bóng, every: giây giữa hai bóng. */
  const ghost = (u, { count = 1, every = 0.05, seconds = 0.35, alpha = 0.4, color = 0x2b2b2b } = {}) => { for (let i = 0; i < count && ghosts.length < 40; i++) ghosts.push({ u, wait: i * every, alpha, color, t: 0, life: seconds }); };

  const drawTrail = (w, dt) => {
    const { thing, path } = w, on = !thing.gone && !(thing.life <= 0) && !(thing.hp <= 0) && w.t < w.end;
    if (on) path.unshift([thing.x, thing.y, w.t]);
    while (path.length > 1 && w.t - path.at(-1)[2] > w.long) path.pop();
    if (!on && path.length < 2) return false;
    const v = w.s.vertices, last = path.length - 1;
    for (let i = 0; i <= STEPS; i++) {
      const at = i / STEPS * last, n = Math.min(last, Math.floor(at)), a = path[n], b = path[Math.min(last, n + 1)], k = at - n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      const p = path[Math.max(0, n - 1)], q = path[Math.min(last, n + 1)], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, half = w.width / 2 * (1 - i / STEPS) * Math.min(1, 0.15 + i * 0.4); // đầu vệt cũng thon, không cắt ngang qua viên đạn
      v[i * 4] = x - dy / l * half; v[i * 4 + 1] = y + dx / l * half; v[i * 4 + 2] = x + dy / l * half; v[i * 4 + 3] = y - dx / l * half;
    }
    w.s.geometry.getBuffer('aPosition').update(); w.s.alpha = w.alpha;
    return true;
  };
  const draw = (dt) => {
    puffs = puffs.filter((p) => {
      const k = (p.t += dt) / p.life, slow = Math.exp(-p.drag * dt);
      if (k >= 1) { give('puff', p.s); return false; }
      p.vx *= slow; p.vy = p.vy * slow + p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.face) p.s.rotation = Math.atan2(p.vy, p.vx); else p.s.rotation += p.spin * dt;
      if (p.color2 !== undefined) p.s.tint = mix(p.color ?? 0xffffff, p.color2, k);
      p.s.position.set(p.x, p.y); p.s.scale.set(p.from + (p.to - p.from) * k); p.s.alpha = p.alpha * (1 - k * k);
      return true;
    });
    movers = movers.filter((w) => {
      const k = (w.t += dt) / w.life, on = k ** w.ease;
      if (k >= 1) { give('mover', w.s); return false; }
      w.s.position.set(w.ax + (w.bx - w.ax) * on, w.ay + (w.by - w.ay) * on); const size = w.from + (w.to - w.from) * k; w.s.scale.set(size, size * w.up); w.s.rotation += w.spin * dt; w.s.alpha = w.alpha * Math.min(1, k * 8);
      return true;
    });
    sheets = sheets.filter((w) => {
      const k = (w.t += dt) / w.life;
      if (k >= 1) { give('sheet', w.s); return false; }
      w.s.texture = w.list[Math.floor(k * w.loop * w.list.length) % w.list.length]; w.s.scale.set(w.from + (w.to - w.from) * k); w.s.alpha = w.alpha * Math.min(1, (1 - k) * 5);
      return true;
    });
    stains = stains.filter((w) => {
      const k = (w.t += dt) / w.life;
      if (k >= 1) { give('stain', w.box); return false; }
      w.box.alpha = w.alpha * Math.min(1, w.t * 10, (1 - k) * 2.5);
      return true;
    });
    trails = trails.filter((w) => { w.t += dt; if (drawTrail(w, dt)) return true; give('trail', w.s); return false; });
    ghosts = ghosts.filter((w) => {
      if ((w.wait -= dt) > 0) return true;
      if (!w.s) {
        const { u } = w, { body } = u;
        if (u.gone) return false; // vừa chết thì hình đã hủy
        w.s = sprite('ghost', soil); w.s.texture = body.texture; w.s.tint = w.color; w.s.scale.copyFrom(body.scale); w.s.rotation = body.rotation; w.s.position.set(u.x, u.y + body.y);
      }
      const k = (w.t += dt) / w.life;
      if (k >= 1) { give('ghost', w.s); return false; }
      w.s.alpha = w.alpha * (1 - k);
      return true;
    });
  };
  const clear = () => {
    for (const p of puffs) give('puff', p.s);
    for (const w of movers) give('mover', w.s);
    for (const w of sheets) give('sheet', w.s);
    for (const w of stains) give('stain', w.box);
    for (const w of trails) give('trail', w.s);
    for (const w of ghosts) if (w.s) give('ghost', w.s);
    puffs = []; sheets = []; stains = []; trails = []; ghosts = []; movers = [];
  };
  const api = {
    burst, sheet, decal, trail, ghost, move,
  };
  return { api, draw, clear, count: () => ({ puffs: puffs.length, sheets: sheets.length, stains: stains.length, trails: trails.length, ghosts: ghosts.length }) };
}
