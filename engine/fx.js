// Hiệu ứng hình: hạt, hình phóng to, tia sét, dải hình, chớp sáng, chữ bay. Mọi thứ dùng lại qua take và give.
// Thêm hàm vẽ mới: viết ở đây, đưa vào fxApi, khai báo ở Fx trong types.d.ts.
import { settings } from './settings.js';
import { rand } from './util.js';

export function makeFx(c) {
  const { PIXI, art, picture, game, quality, guard, sfx, origin, fx, texts } = c;
  const { LOOKS } = c.data;
  let sparks = [], floats = [], swings = [], arcs = [], waits = [];
  const free = {}; // kho dùng lại theo loại
  const take = (kind, make) => { const s = (free[kind] ??= []).pop() ?? make(); s.visible = true; return s; };
  const give = (kind, s) => { s.visible = false; free[kind].push(s); };

  const spark = (x, y, color, n, speed = 160, life = 0.5, size = 9) => {
    const q = quality();
    n = Math.max(1, Math.round(n * q.particles));
    for (let i = 0; i < n && sparks.length < q.cap; i++) {
      const s = take('spark', () => { const p = new PIXI.Sprite(art.dot); p.anchor.set(0.5); fx.addChild(p); return p; });
      const a = rand(0, 6.283), v = rand(0.2, 1) * speed;
      s.tint = color;
      sparks.push({ s, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: life * rand(0.6, 1.2), size: size * rand(0.6, 1.3) });
    }
  };
  /** Hình hiện ra rồi tan. from, to: bề ngang theo đơn vị sân. stretch: kéo dài theo chiều dọc mấy lần. */
  const image = (name, x, y, { color, angle = 0, from = 60, to = from * 1.6, seconds = 0.3, alpha = 0.9, frames = 1, stretch = 1, flip = false } = {}) => {
    const p = picture(name, color !== undefined && !name.includes('.'), frames); // hình riêng giữ nét, màu chỉ nhân lên
    if (!p.list) return; // hình đang tải, lần sau mới hiện
    const s = take('swing', () => { const n = new PIXI.Sprite(); n.anchor.set(0.5); fx.addChild(n); return n; });
    s.texture = p.list[0]; s.tint = color ?? 0xffffff; s.rotation = angle; s.position.set(x, y); s.alpha = 0;
    swings.push({ s, list: p.list, from: from / p.list[0].width, to: to / p.list[0].width, t: 0, life: seconds, alpha, stretch: flip && Math.cos(angle) < -0.01 ? -stretch : stretch });
    fx.addChild(s); // hình lấy lại từ kho phải nằm trên hình có trước
  };
  /** Đường gấp khúc của tia sét: chia đôi nhiều lần, mỗi lần lệch ngang ít hơn. */
  const jagged = (x1, y1, x2, y2, sway) => {
    let pts = [[x1, y1], [x2, y2]];
    for (let off = Math.hypot(x2 - x1, y2 - y1) * sway; off > 2.5 && pts.length < 65; off *= 0.52) {
      const next = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, k = rand(-off, off);
        next.push([(ax + bx) / 2 - (by - ay) / l * k, (ay + by) / 2 + (bx - ax) / l * k], pts[i]);
      }
      pts = next;
    }
    return pts;
  };
  const lighten = (c, k) => [16, 8, 0].reduce((n, s) => n | Math.round(((c >> s) & 255) + (255 - ((c >> s) & 255)) * k) << s, 0);
  /** Tia sét từ a tới b (điểm hoặc người, người di chuyển thì tia bám theo). Giật lại hình liên tục tới khi tan. */
  const lightning = (a, b, { color = 0x7b2fd6, width = 6, seconds = 0.26, sway = 0.13, branches = 3 } = {}) => {
    if (arcs.length > 80) return;
    const g = take('arc', () => { const n = new PIXI.Graphics(); fx.addChild(n); return n; });
    arcs.push({ g, a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, color, width, sway, branches: Math.round(branches * Math.min(1, quality().particles + 0.2)), life: seconds, t: 0, next: 0 });
  };
  const drawArc = (w) => {
    if (!w.a.gone) { w.ax = w.a.x; w.ay = w.a.y; }
    if (!w.b.gone) { w.bx = w.b.x; w.by = w.b.y; }
    if (w.beam) { drawBeam(w); return; }
    const g = w.g.clear(), k = 1 - w.t / w.life, main = jagged(w.ax, w.ay, w.bx, w.by, w.sway), lines = [[main, 1]];
    for (let i = 0; i < w.branches && main.length > 4; i++) { // nhánh phụ tẽ ra từ thân
      const n = 1 + Math.floor(Math.random() * (main.length - 3)), [x, y] = main[n], [x2, y2] = main[n + 1];
      const a = Math.atan2(y2 - y, x2 - x) + rand(0.4, 1) * (Math.random() < 0.5 ? -1 : 1), l = Math.hypot(w.bx - w.ax, w.by - w.ay) * rand(0.12, 0.3);
      lines.push([jagged(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.16), 0.45]);
    }
    const size = w.width * (0.45 + 0.55 * k);
    // Nền giấy sáng nên quầng dùng màu đậm, chỉ lõi mới sáng
    for (const [wide, color, alpha] of [[5, w.color, 0.1], [2.6, w.color, 0.28], [1.15, w.color, 1], [0.42, lighten(w.color, 0.82), 1]]) {
      for (const [pts, thin] of lines) {
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.stroke({ color, width: size * wide * thin, alpha, cap: 'round', join: 'round' });
      }
    }
  };
  // Lưới của beam: các cột dọc theo tia, mỗi cột hai đỉnh trên và dưới
  const COLS = 24, GRID = new Uint32Array(COLS * 6);
  for (let i = 0; i < COLS; i++) GRID.set([0, 1, 2, 1, 3, 2].map((k) => i * 2 + k), i * 6);
  const makeBeam = () => {
    const node = new PIXI.Container();
    const mesh = () => new PIXI.MeshSimple({ texture: art.dot, vertices: new Float32Array((COLS + 1) * 4), uvs: new Float32Array((COLS + 1) * 4), indices: GRID });
    node.under = mesh(); node.main = mesh(); node.addChild(node.under, node.main); fx.addChild(node);
    return node;
  };
  /**
   * Kéo một dải hình nằm ngang (nối liền mạch hai đầu) từ a tới b, hai đầu chụm lại. names: một hình hoặc nhiều hình đổi qua lại.
   * height: bề ngang của tia, bend: độ cong, shade: màu bóng lót dưới cho nổi trên nền giấy, shadeAlpha: độ đậm của bóng (0 đến 1).
   */
  const beam = (names, a, b, { height = 110, seconds = 0.28, bend = 0.1, color, shade, shadeAlpha = 0.55, pinch = 0.12 } = {}) => {
    const list = [names].flat().map((n) => picture(n, !n.includes('.'))).filter((p) => p.list).map((p) => p.list[0]);
    if (!list.length || arcs.length > 80) return;
    for (const t of list) t.source.style.addressModeU = 'repeat';
    const g = take('beam', makeBeam);
    g.main.tint = color ?? 0xffffff; g.under.visible = shade !== undefined; g.under.tint = shade ?? 0; g.under.alpha = shadeAlpha;
    arcs.push({ g, beam: list, a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, height, bend: rand(-bend, bend), pinch, life: seconds, t: 0, next: 0 });
  };
  const drawBeam = (w) => {
    const dx = w.bx - w.ax, dy = w.by - w.ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const tex = w.beam[Math.floor(Math.random() * w.beam.length)], from = Math.random(), span = len / (w.height * tex.width / tex.height), flip = Math.random() < 0.5;
    for (const [m, wide] of [[w.g.under, 1.35], [w.g.main, 1]]) {
      const v = m.vertices, uv = m.geometry.uvs;
      for (let i = 0; i <= COLS; i++) {
        const k = i / COLS, end = Math.min(1, Math.min(k, 1 - k) * len / (w.height * 0.8)); // chụm trong khoảng gần hai đầu
        const half = w.height / 2 * wide * (w.pinch + (1 - w.pinch) * Math.sin(end * Math.PI / 2)), curve = Math.sin(k * Math.PI) * w.bend * len;
        const x = w.ax + dx * k + nx * curve, y = w.ay + dy * k + ny * curve;
        v.set([x + nx * half, y + ny * half, x - nx * half, y - ny * half], i * 4);
        uv.set([from + span * k, flip ? 1 : 0, from + span * k, flip ? 0 : 1], i * 4);
      }
      m.texture = tex; m.geometry.getBuffer('aPosition').update(); m.geometry.getBuffer('aUV').update();
    }
  };
  /** Trả hình của tia (vẽ nét hoặc dải hình) về kho. */
  const dropArc = (w) => { if (w.beam) give('beam', w.g); else { w.g.clear(); give('arc', w.g); } };
  /** Chớp sáng tròn mờ dần. */
  const flash = (x, y, color, size = 80, seconds = 0.2, alpha = 0.6) => {
    if (settings.calm) alpha /= 2;
    const s = take('swing', () => { const n = new PIXI.Sprite(); n.anchor.set(0.5); fx.addChild(n); return n; });
    s.texture = art.dot; s.tint = color; s.rotation = 0; s.position.set(x, y); s.alpha = 0;
    swings.push({ s, list: [art.dot], from: size * 0.5 / 32, to: size / 32, t: 0, life: seconds, alpha });
  };
  /** Vòng sóng nở ra rồi tan. from, to: bán kính theo đơn vị sân. */
  const ring = (x, y, color, { from = 20, to = 100, seconds = 0.35, alpha = 0.7 } = {}) => {
    const s = take('ring', () => { const n = new PIXI.Graphics(); n.circle(0, 0, 100).stroke({ color: 0xffffff, width: 5 }); fx.addChild(n); return n; });
    s.tint = color; s.position.set(x, y); s.alpha = 0;
    swings.push({ s, kind: 'ring', list: [], from: from / 100, to: to / 100, t: 0, life: seconds, alpha });
  };
  /** Vẽ tiếp sau một lúc, để hình có nhịp. Chỉ dùng cho hình; luật trận dùng api.after. */
  const after = (seconds, f) => { waits.push({ t: seconds, f }); };
  const float = (x, y, text, color, size = 22) => {
    if (floats.length > 70) return;
    const s = take('text', () => {
      const t = new PIXI.BitmapText({ text: '', style: { fontFamily: 'Noto Serif', fontSize: 26, fontWeight: '700', fill: 0xffffff } });
      t.anchor.set(0.5); texts.addChild(t); return t;
    });
    s.text = text; s.tint = color; s.scale.set(size / 26);
    floats.push({ s, x: x + rand(-14, 14), y, t: 0 });
  };

  // Phần hạt và phần shader nằm ở hai file riêng
  const puffs = c.data.makeParticles({ ...c, take, give }), inks = c.data.makeShaders({ ...c, take, give, image, beam }), airs = c.data.makeKhi({ ...c, take, give, flash });
  /** Hàm vẽ có hình nhận tên hình, hoặc một mục hình của chất liệu ({ image, frames, color }): khung và màu nhuộm khi đó lấy từ mục ấy. */
  const byPic = (f) => (p, a, b, o) => {
    if (typeof p === 'string' || Array.isArray(p)) { f(p, a, b, o); return; }
    const { image: name, frames = [1, 1], color } = p;
    f(name, a, b, { frames, cols: frames[0], rows: frames[1], ...(color !== undefined && { color }), ...o });
  };
  const { burst, sheet, decal, trail, ghost, move } = puffs.api, { sweep, flow } = inks.api;
  /**
   * Nổ bằng chất liệu của hệ: vết đất, khói, thân nổ, mảnh văng, tiếng. size: bán kính. core, smoke, shards, ground: nhân cỡ hoặc số lượng của từng phần, 0 là bỏ.
   * low: vết đất thấp hơn tâm bao nhiêu. big: đại chiêu của phe người chơi thì thêm nhịp máy quay.
   */
  const blow = (at, { x = at.x, y = at.y, size = at.size, core = 1, smoke = 1, shards = 1, ground = 1, low = 0, sound = true, big = false } = {}) => {
    const { chat, co = 0 } = at, k = Math.max(0.6, Math.min(1.6, size / 90));
    if (ground) fxApi.decal(chat.nen, x, y + low, { size: size * 2.1 * ground, seconds: 2.2 + co * 0.8 });
    if (smoke) fxApi.burst(chat.khoi, x, y, { count: (3 + co) * smoke, speed: [20 * k, 90 * k], size: [size * 0.6, size * 1.25], seconds: 0.9, alpha: 0.42, area: size * 0.4 });
    if (core) fxApi.sheet(chat.no, x, y, { from: size * 1.45 * core, to: size * 1.95 * core, seconds: 0.5 });
    if (shards) { const { hat } = chat, [a, b] = [hat.size].flat(); fxApi.burst(chat.manh, x, y, { ...hat, count: hat.count * (0.55 + 0.25 * co) * shards, size: [a * k, (b ?? a) * k] }); }
    if (sound) sfx(chat.tieng.trung);
    if (big) { fxApi.shake(3 + co * 2); if (co > 1 && !at.evil) c.camera({ kick: 7, zoom: 0.03, dim: 0.22, dimSeconds: 0.35, freeze: 0.04 }); }
  };
  const fxApi = {
    image: byPic(image), beam: byPic(beam), burst: byPic(burst), sheet: byPic(sheet), decal: byPic(decal), sweep: byPic(sweep), flow: byPic(flow),
    move: byPic(move), blow, khi: airs.api.khi, rong: airs.api.rong, trail, ghost, camera: c.camera, lightning, flash, ring, after, text: float, sky: c.lightSky,
    sparks: (x, y, color, n, o = {}) => spark(x, y, color, n, o.speed, o.seconds, o.size),
    shake: (n) => { game.shake = Math.max(game.shake, Math.min(10, n)); },
    sound: (id) => sfx(id),
  };
  const show = (look, at) => { const f = typeof look === 'function' ? look : LOOKS[look]; if (f) guard(typeof look === 'string' ? `${origin('LOOKS', look)}, ${look}` : 'hàm look trong chiêu', () => f(fxApi, at)); };
  const look = (atk, when, at) => { if (atk.look?.[when]) show(atk.look[when], { color: atk.color, tier: atk.tier, chat: atk.chat, co: atk.co, seed: atk.seed, evil: atk.evil, ...at }); };

  const drawFx = (dt) => {
    puffs.draw(dt); inks.draw(dt); airs.draw(dt);
    if (waits.length) {
      const due = waits.filter((w) => (w.t -= dt) <= 0);
      waits = waits.filter((w) => w.t > 0);
      for (const w of due) guard('fx.after trong hàm look', w.f);
    }
    for (const p of sparks) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
      const k = 1 - p.t / p.life;
      if (k <= 0) { p.dead = true; give('spark', p.s); continue; }
      p.s.position.set(p.x, p.y); p.s.alpha = k; p.s.scale.set(p.size * k / 16);
    }
    sparks = sparks.filter((p) => !p.dead);
    for (const w of swings) {
      w.t += dt; const k = w.t / w.life;
      if (k >= 1) { w.dead = true; give(w.kind ?? 'swing', w.s); continue; }
      if (w.list.length > 1) w.s.texture = w.list[Math.floor(k * w.list.length)];
      const size = w.from + (w.to - w.from) * (1 - (1 - k) ** 2); w.s.scale.set(size, size * (w.stretch ?? 1)); w.s.alpha = w.alpha * (1 - k * k);
    }
    swings = swings.filter((w) => !w.dead);
    for (const w of arcs) {
      w.t += dt;
      if (w.t >= w.life) { w.dead = true; dropArc(w); continue; }
      if ((w.next -= dt) <= 0) { w.next = 0.045; drawArc(w); }
      w.g.alpha = Math.min(1, (1 - w.t / w.life) * 2.2);
    }
    arcs = arcs.filter((w) => !w.dead);
    for (const t of floats) {
      t.t += dt;
      if (t.t > 0.8) { t.dead = true; give('text', t.s); continue; }
      t.s.position.set(t.x, t.y - 46 * Math.sqrt(t.t)); t.s.alpha = Math.min(1, (0.8 - t.t) * 3);
    }
    floats = floats.filter((t) => !t.dead);
  };
  const clearFx = () => {
    puffs.clear(); inks.clear(); airs.clear(); c.clearBeat();
    for (const s of sparks) give('spark', s.s);
    for (const s of swings) give(s.kind ?? 'swing', s.s);
    for (const t of floats) give('text', t.s);
    for (const w of arcs) dropArc(w);
    sparks = []; swings = []; floats = []; arcs = []; waits = [];
  };
  return { take, give, spark, image, float, fxApi, show, look, drawFx, clearFx, sparkCount: () => sparks.length, /** Số hình đang có và số hình nằm chờ trong kho. */ fxCount: () => ({ ...puffs.count(), meshes: inks.count() + airs.count(), shader: inks.works, idle: Object.values(free).reduce((n, l) => n + l.length, 0) }) };
}
