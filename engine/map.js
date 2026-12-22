// Map của sân: nền đất, cây đá, mây. Nội dung từng map nằm ở data/maps.js, file này không nhắc tới map cụ thể nào.
import { EDGE, TOP, clamp } from './util.js';

// Bố cục map sinh từ mã địa danh: cùng một nơi thì lần nào vào cây đá cũng nằm đúng chỗ cũ. Ngoài lúc dựng map thì roll là ngẫu nhiên thường.
let roll = Math.random;
const rand = (a, b) => a + roll() * (b - a);
/** Bộ sinh số lặp lại được từ một chuỗi chữ (mulberry32). */
const seeded = (text) => {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

const pick = (list) => list[Math.floor(roll() * list.length)];
/**
 * Nền sân: giấy, rồi các mảng đất và hình nằm sát đất của map. Vẽ một lần ra canvas nên trong trận không tốn gì.
 * Vẽ nhỏ hơn cỡ thật khi sân lớn để nhẹ bộ nhớ, sprite kéo ra lại.
 */
function drawGround(W, H, BOTTOM, m, floors, flats) {
  const k = Math.min(1, 2400 / Math.max(W, H)), c = document.createElement('canvas');
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext('2d'), area = W * H / 1.12e6;
  g.scale(c.width / W, c.height / H);
  g.fillStyle = m.paper ?? '#efe6cf'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < Math.min(500, 90 * area); i++) { // vệt mực loang rất nhạt
    const x = rand(0, W), y = rand(0, H), r = rand(30, 190), a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, `rgba(96,84,60,${rand(0.015, 0.05)})`); a.addColorStop(1, 'rgba(96,84,60,0)');
    g.fillStyle = a; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (floors.length) { // các mảng đất chồng mép lên nhau, Ghép ra canvas riêng rồi mới phủ, để alpha đều nhau
    const f = document.createElement('canvas'); f.width = c.width; f.height = c.height;
    const p = f.getContext('2d'), size = m.floor.size ?? 700, gap = size * 0.5; p.scale(c.width / W, c.height / H);
    for (let y = 0; y < H + gap; y += gap) for (let x = 0; x < W + gap; x += gap) {
      p.save(); p.translate(x + rand(-0.15, 0.15) * size, y + rand(-0.15, 0.15) * size); p.rotate(Math.floor(rand(0, 4)) * Math.PI / 2); p.scale(roll() < 0.5 ? 1 : -1, 1);
      p.drawImage(pick(floors), -size / 2, -size / 2, size, size); p.restore();
    }
    // Chỗ vẫn hở thì lấp bằng màu trung bình của mảng đất, không thì lộ đốm giấy trắng
    const one = document.createElement('canvas'); one.width = one.height = 1;
    const o = one.getContext('2d'); o.drawImage(f, 0, 0, 1, 1);
    p.globalCompositeOperation = 'destination-over'; p.fillStyle = `rgb(${[...o.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; p.fillRect(0, 0, W, H);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = m.floor.alpha ?? 1; g.drawImage(f, 0, 0); g.restore();
  }
  const laid = [];
  for (let i = 0; flats.length && i < (m.flat.count ?? 10); i++) {
    const p = pick(flats), k2 = (m.scale ?? 1) * rand(0.8, 1.2), x = rand(EDGE + 100, W - EDGE - 100), y = rand(TOP + 60, BOTTOM - 40), r = p.width * k2 / 2;
    if (laid.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.6) < o.r + r)) continue; // không đè lên nhau
    laid.push({ x, y, r });
    g.save(); g.translate(x, y); g.scale(roll() < 0.5 ? k2 : -k2, k2); g.drawImage(p, -p.width / 2, -p.height / 2); g.restore();
  }
  g.lineCap = 'round';
  const inside = () => [rand(EDGE, W - EDGE), rand(TOP, BOTTOM)];
  for (let i = 0; m.grass !== false && i < Math.min(300, 16 * area); i++) { // bụi cỏ nét mực, làm mốc để thấy mình đang di chuyển
    const [x, y] = inside(), n = 3 + Math.floor(rand(0, 4));
    g.strokeStyle = `rgba(43,43,43,${rand(0.12, 0.24)})`;
    for (let j = 0; j < n; j++) {
      const lean = (j - (n - 1) / 2) * 5 + rand(-3, 3), h = rand(9, 22);
      g.lineWidth = rand(1, 2.2); g.beginPath(); g.moveTo(x + j * 3, y); g.quadraticCurveTo(x + j * 3 + lean * 0.3, y - h * 0.6, x + j * 3 + lean, y - h); g.stroke();
    }
  }
  for (let i = 0; i < Math.min(160, 7 * area); i++) { // sỏi
    const [x, y] = inside(), r = rand(4, 12);
    g.fillStyle = `rgba(60,54,42,${rand(0.08, 0.16)})`; g.beginPath(); g.ellipse(x, y, r, r * 0.55, rand(-0.3, 0.3), 0, 6.283); g.fill();
  }
  for (let i = 0; i < 5; i++) { // viền sân
    g.strokeStyle = `rgba(43,43,43,${0.1 + i * 0.05})`; g.lineWidth = rand(1, 5);
    g.strokeRect(EDGE - 22 + rand(-3, 3), TOP - 34 + rand(-3, 3), W - 2 * EDGE + 44, BOTTOM - TOP + 68);
  }
  return c;
}


export function makeMap(c) {
  const { PIXI, app, tt, picture, release, game, undo, setBlocks, view, cam, ground, sky, units, W, H, BOTTOM } = c;
  const { RULES, MAPS, SKIES, PHE_SKY } = c.data;

  /** Nơi nhân vật đang đứng trên bản đồ của game: { ten, diaHinh, quocGia, phe, tocYeu… }. Chỉ đọc. Bản game khác không có thì undefined. */
  const findPlace = () => { try { return tt.game.env.world.info(tt.state().run.viTri); } catch (e) { console.warn('[dau_truong] không đọc được nơi đang đứng', e); return undefined; } };
  const place = findPlace();
  const fits = (when) => Object.entries(when).every(([k, list]) => [place[k]].flat().some((v) => list.includes(v)));
  const placeMap = place && Object.keys(MAPS).find((id) => MAPS[id].when && fits(MAPS[id].when)); // map đứng trước trong bảng được chọn trước
  let mapId, props = [], turn = 0, used = []; // used: hình cây đá của map đang hiện

  /** Dựng map cho trận sắp tới: bản dev chọn thử (game.map), chế độ ghi sẵn, nơi đang đứng, rồi map mặc định. Map cũ còn dùng được thì giữ. */
  const setMap = async () => {
    const forced = game.map ?? game.mode?.map, id = forced ?? placeMap ?? RULES.map;
    if (id === mapId) return;
    mapId = id;
    const mine = ++turn, m = MAPS[id], get = (names) => (names ?? []).map((n) => picture(n, false));
    const floors = get(m.floor?.images), flats = get(m.flat?.images), edge = get(m.edge?.images), inner = get(m.inner?.images);
    await Promise.all([...floors, ...flats, ...edge, ...inner].map((p) => p.ready));
    if (game.closed || mine !== turn) return; // đã đóng sân hoặc đổi map khác trong lúc tải
    const raw = (l) => l.filter((p) => p.list).map((p) => p.list[0].source.resource);
    const have = (l, names) => l.flatMap((p, i) => (p.list ? [{ t: p.list[0], solid: m.solid?.[names[i].match(/([^/]+)\.\w+$/)[1]] }] : []));
    const old = ground.texture;
    roll = seeded(`${place?.slot?.id ?? 'san'}|${id}`);
    ground.texture = PIXI.Texture.from(drawGround(W, H, BOTTOM, m, raw(floors), raw(flats)), true); ground.width = W; ground.height = H;
    if (old !== PIXI.Texture.EMPTY) old.destroy(true);
    for (const p of props) p.s.destroy();
    props = [];
    plant(m, have(edge, m.edge?.images), have(inner, m.inner?.images));
    roll = Math.random;
    // Mảng đất đã vẽ hết vào nền, cây đá của map cũ không còn ai dùng: trả bộ nhớ
    const now = [...(m.edge?.images ?? []), ...(m.inner?.images ?? [])];
    release([...(m.floor?.images ?? []), ...(m.flat?.images ?? []), ...used].filter((n) => !now.includes(n)));
    used = now;
  };
  undo.push(() => { if (ground.texture !== PIXI.Texture.EMPTY) ground.texture.destroy(true); });

  /** Trồng cây, đặt đá. Vật có ghi ở solid của map thì thành vật cản (block.js). edge: quanh mép sân, inner: rải thưa bên trong, chừa giữa sân. */
  const plant = (m, edge, inner) => {
    const spots = [], blocks = [];
    /** lane: khoảng trống phải chừa giữa hai vật cản để người và quái lọt qua. */
    const put = (list, x, y, room, lane = 0) => {
      if (spots.some((s) => Math.hypot(s.x - x, (s.y - y) * 1.5) < room)) return false;
      const { t, solid } = pick(list), k = (m.scale ?? 1) * rand(0.85, 1.15), side = roll() < 0.5 ? 1 : -1;
      if (solid) {
        const [part, shift] = [solid, 0].flat(), wide = t.width * k * part, r = clamp(wide * 0.28, 14, 38), half = Math.max(0, wide / 2 - r);
        const b = { x: x + t.width * k * shift * side, y: y - 50 - r * 0.8, half, r }; // 50: tâm người cao hơn chân bấy nhiêu
        if (lane && blocks.some((o) => Math.hypot(Math.max(0, Math.abs(o.x - b.x) - o.half - half), o.y - b.y) - o.r - r < lane)) return false;
        blocks.push(b);
      }
      spots.push({ x, y });
      const s = new PIXI.Sprite(t);
      s.anchor.set(0.5, 0.92); s.scale.set(k * side, k); s.position.set(x, y); s.zIndex = y - 50; // nhân vật xếp lớp theo thân, cách chân khoảng 50
      units.addChild(s); props.push({ s, x, y, w: t.width * k, h: t.height * k, alpha: 1 });
      return true;
    };
    const gap = m.edge?.gap ?? 200;
    if (edge.length) for (let round = 0; round < 3; round++) { // thử vài lượt cho kín, chỗ quá sát nhau thì bỏ
      for (let x = 40; x < W; x += gap) { put(edge, x + rand(-60, 60), rand(TOP - 30, TOP + 70), gap * 0.8); put(edge, x + rand(-60, 60), rand(H - 40, H + 60), gap * 0.8); }
      for (let y = TOP + 120; y < H - 60; y += gap) { put(edge, rand(0, 170), y + rand(-50, 50), gap * 0.8); put(edge, W - rand(0, 170), y + rand(-50, 50), gap * 0.8); }
    }
    for (let i = 0, n = m.inner?.count ?? 24; inner.length && i < n; i++) {
      for (let tries = 0; tries < 4; tries++) {
        const x = rand(280, W - 280), y = rand(TOP + 170, BOTTOM - 60);
        if (Math.hypot(x - W / 2, y - H / 2) > 330 && put(inner, x, y, 230, 110)) break;
      }
    }
    setBlocks(blocks);
  };
  /** Vật ngoài màn hình thì khỏi vẽ. Vật che mất ai thì mờ đi để vẫn thấy người và quái. */
  const drawProps = (dt) => {
    const k = 1 - Math.exp(-10 * dt), all = game.me ? [game.me, ...game.foes] : [];
    const w = app.screen.width / view.scale / 2 + 30, h = app.screen.height / view.scale / 2 + 30; // 30: chừa chỗ cho lúc rung màn hình
    for (const p of props) {
      p.s.visible = Math.abs(p.x - cam.x) < w + p.w / 2 && p.y > cam.y - h && p.y - p.h < cam.y + h;
      if (!p.s.visible) continue;
      const hides = p.h > 90 && all.some((u) => u.y < p.y - 50 && u.y > p.y - p.h - 20 && Math.abs(u.x - p.x) < p.w * 0.5 + 10);
      p.alpha += ((hides ? 0.35 : 1) - p.alpha) * k; p.s.alpha = p.alpha;
    }
  };

  // Mây trôi ở mép trên màn hình, kiểu mây do map chọn (data/maps.js). Nằm trên cây đá và quái, đám nào che người chơi thì tự mờ đi
  let clouds = [], lights = [], skyId, pics = null, shown = 0, skyTime = 0;
  /**
   * Mã bầu trời đang cần. Luôn theo nơi đang đứng, kể cả khi chế độ ghi sẵn map khác: phe của đất trước, rồi trời của map nơi đó.
   * Bản dev thì khác: game.sky chọn thẳng kiểu mây, game.map xem thử map nào thì lấy trời của map đó. '' là trời quang.
   */
  const wantedSky = () => game.sky ?? (game.map ? undefined : PHE_SKY[place?.phe] ?? MAPS[placeMap]?.sky) ?? MAPS[mapId]?.sky ?? '';
  const setSky = (id) => {
    for (const o of clouds) o.node.destroy({ children: true });
    clouds = []; lights = []; pics = null; skyId = id;
    const list = (SKIES[id]?.images ?? []).map((n) => [picture(n, false), picture(n, true)]); // hình gốc và bóng trắng để nhuộm màu
    Promise.all(list.flat().map((p) => p.ready)).then(() => { if (skyId === id) pics = list.filter(([a, b]) => a.list && b.list).map(([a, b]) => [a.list[0], b.list[0]]); });
  };
  const mixColor = (a, b, k) => [16, 8, 0].reduce((n, s) => n | Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k) << s, 0);
  const drawSky = (dt) => {
    const id = wantedSky();
    if (id !== skyId && !shown) setSky(id); // đổi trời: mây cũ mờ hết rồi mới thay
    shown = clamp(shown + (id === skyId && pics?.length ? dt : -dt) * 1.5, 0, 1); sky.visible = shown > 0;
    if (!sky.visible) return;
    const s = SKIES[skyId], w = app.screen.width / view.scale, h = app.screen.height / view.scale, left = cam.x - w / 2, side = s.width[1];
    while (clouds.length * s.gap < w + side) { // đủ phủ kín bề ngang, màn hình rộng ra thì thêm
      const i = clouds.length, [t, white] = pics[i % pics.length], node = new PIXI.Container(), base = new PIXI.Sprite(t), lit = new PIXI.Sprite(white), size = rand(...s.width) / t.width;
      for (const p of [base, lit]) { p.anchor.set(0.5, 1); node.addChild(p); }
      node.scale.set(Math.random() < 0.5 ? size : -size, size); sky.addChild(node);
      clouds.push({ node, base, lit, clear: 1, w: t.width * size / 2, y: s.depth * [0.95, 0.6, 0.8][i % 3] * rand(0.92, 1.06), sway: rand(0, 6.28) });
    }
    skyTime += dt; sky.position.set(left, cam.y - h / 2); sky.alpha = shown * s.alpha;
    for (const l of lights) { l.t += dt; l.now = l.power * Math.min(1, l.t / 0.05) * (1 - (l.t / l.seconds) ** 2) * rand(0.75, 1); }
    lights = lights.filter((l) => l.t < l.seconds);
    const span = clouds.length * s.gap, tint = s.tint ?? 0xffffff;
    clouds.forEach((o, i) => {
      const x = (i * s.gap + skyTime * s.speed) % span - side / 2;
      o.node.position.set(x, o.y + Math.sin(skyTime * 0.6 + o.sway) * 3);
      const me = game.me, under = me && Math.abs(left + x - me.x) < o.w && me.y - 50 < sky.y + o.y;
      o.clear += ((under ? 0.3 : 1) - o.clear) * (1 - Math.exp(-8 * dt)); o.node.alpha = o.clear;
      let glow = 0, color = tint;
      for (const l of lights) { // càng gần chỗ sét càng đổi màu
        const far = Math.min(1, Math.abs(left + x - l.x) / l.size), k = l.now * (1 - far * far * (3 - 2 * far));
        if (k > glow) { glow = k; color = l.color; }
      }
      o.base.tint = mixColor(tint, color, glow * 0.6); o.lit.tint = color; o.lit.alpha = glow * 0.22; o.lit.visible = glow > 0;
    });
  };
  /** Vùng mây quanh x (tọa độ sân) đổi sang color rồi trở lại như cũ. Trả về y để sét bắt đầu: trong mây, hoặc mép trên màn hình nếu trời quang. */
  const lightSky = (x, color, { power = 1, seconds = 0.5, size = 420 } = {}) => {
    if (sky.visible && lights.length < 20) lights.push({ x, color, power, seconds, size, t: 0, now: 0 });
    return cam.y - app.screen.height / view.scale / 2 + (sky.visible ? SKIES[skyId].depth * 0.55 : 0);
  };

  return { place, placeMap, setMap, drawProps, drawSky, lightSky, mapNow: () => mapId, mapLayout: () => props.map((p) => [Math.round(p.x), Math.round(p.y)]) };
}
