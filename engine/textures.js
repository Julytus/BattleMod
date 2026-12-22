// Hình: tải hình của game và hình riêng, vẽ sẵn nền giấy và nét cọ.
import { EDGE, TOP, rand } from './util.js';

/** Tải hình của game thành texture riêng. ink: đổi mực đen thành trắng để nhuộm màu theo hệ được. */
async function loadTexture(PIXI, url, ink) {
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  if (ink) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
  return PIXI.Texture.from(c, true);
}
function dotTexture(PIXI) {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, '#fff'); r.addColorStop(0.5, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  return PIXI.Texture.from(c, true);
}
/** Nét cọ nằm ngang màu trắng, đuôi xơ. Trả về [thân, đuôi]: kéo dài thân thì đuôi vẫn giữ dáng. */
function brushTexture(PIXI, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), cut = Math.round(w * 0.6), rows = Math.max(9, Math.round(h * 0.7));
  g.lineCap = 'round';
  for (let i = 0; i < rows; i++) { // mỗi sợi lông bút một đường, dài ngắn khác nhau
    const k = (i + 0.5) / rows, side = Math.abs(k - 0.5) * 2, y = h * (0.1 + 0.8 * k);
    const x0 = h * (0.12 + side * side * rand(0.1, 0.5)), x1 = cut + (w - cut) * (0.96 - side * 0.35) * rand(0.35, 1);
    const mid = cut + (x1 - cut) * rand(0.2, 0.7), thick = h / rows * 1.45;
    g.strokeStyle = `rgba(255,255,255,${rand(0.75, 1)})`; g.lineWidth = thick;
    g.beginPath(); g.moveTo(x0, y); g.lineTo(mid, y); g.stroke();
    g.lineWidth = thick * 0.55; g.beginPath(); g.moveTo(mid, y); g.lineTo(x1, y + rand(-0.04, 0.04) * h); g.stroke();
  }
  const { source } = PIXI.Texture.from(c, true);
  return [new PIXI.Texture({ source, frame: new PIXI.Rectangle(0, 0, cut, h) }), new PIXI.Texture({ source, frame: new PIXI.Rectangle(cut, 0, w - cut, h) })];
}
/** Nền giấy của sân. Vẽ nhỏ hơn cỡ thật khi sân lớn để nhẹ bộ nhớ, sprite kéo ra lại. */
function groundTexture(PIXI, W, H, BOTTOM) {
  const k = Math.min(1, 2400 / Math.max(W, H)), c = document.createElement('canvas');
  c.width = Math.round(W * k); c.height = Math.round(H * k);
  const g = c.getContext('2d'), area = W * H / 1.12e6, cx = W / 2, cy = (TOP + BOTTOM) / 2;
  g.scale(c.width / W, c.height / H);
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < Math.min(500, 90 * area); i++) { // vệt mực loang rất nhạt
    const x = rand(0, W), y = rand(0, H), r = rand(30, 190), a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, `rgba(96,84,60,${rand(0.015, 0.05)})`); a.addColorStop(1, 'rgba(96,84,60,0)');
    g.fillStyle = a; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.lineCap = 'round';
  const inside = () => [rand(EDGE, W - EDGE), rand(TOP, BOTTOM)];
  for (let i = 0; i < Math.min(300, 16 * area); i++) { // bụi cỏ nét mực, làm mốc để thấy mình đang di chuyển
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
  const R = Math.min(W * 0.17, (BOTTOM - TOP) * 0.4);
  for (let i = 0; i < 14; i++) { // vòng tròn thư pháp giữa sân
    g.strokeStyle = `rgba(43,43,43,${rand(0.02, 0.05)})`; g.lineWidth = rand(2, 9);
    g.beginPath(); g.arc(cx + rand(-4, 4), cy + rand(-4, 4), R + rand(-12, 12), rand(-0.4, 0.1), rand(5.2, 5.9)); g.stroke();
  }
  for (let i = 0; i < 5; i++) { // viền sân
    g.strokeStyle = `rgba(43,43,43,${0.1 + i * 0.05})`; g.lineWidth = rand(1, 5);
    g.strokeRect(EDGE - 22 + rand(-3, 3), TOP - 34 + rand(-3, 3), W - 2 * EDGE + 44, BOTTOM - TOP + 68);
  }
  return PIXI.Texture.from(c, true);
}

/** Kho hình của một lần mở sân. picture(tên, nhuộm, số khung) tải khi cần rồi giữ lại. */
export async function makeArt(c) {
  const { PIXI, tt, base, data, game, undo, notice, W, H, BOTTOM } = c;
  const { SKILLS, FOES, ELEMENTS } = data;
  const own = [];
  undo.push(() => own.forEach((t) => t.destroy(true)));
  const keep = (t) => { own.push(t); return t; };
  const art = {};
  // Hình tải khi cần, giữ lại dùng tiếp. ink: hình của game đổi mực thành trắng để nhuộm màu.
  const bank = new Map();
  const urlOf = (name) => (name.includes('.') ? `${base}${name}?v=${data.version}` : tt.assets.get('skill', `dang.${name}`) ?? `/img/chieu/dang/${name}.webp`);
  const missing = new Set();
  const picture = (name, tinted, frames = 1) => {
    const key = `${name}|${tinted}|${frames}`;
    let p = bank.get(key);
    if (p) return p;
    p = { list: null }; bank.set(key, p);
    p.ready = loadTexture(PIXI, urlOf(name), tinted).then((t) => {
      if (game.closed) { t.destroy(true); return; }
      keep(t);
      if (frames === 1) { p.list = [t]; return; }
      const w = t.width / frames;
      p.list = Array.from({ length: frames }, (_, i) => new PIXI.Texture({ source: t.source, frame: new PIXI.Rectangle(i * w, 0, w, t.height) }));
    }).catch(() => { if (!missing.has(name)) { missing.add(name); notice(`Không tải được hình "${name}". Kiểm tra lại tên trong looks.js hoặc skills.js.`); } });
    return p;
  };
  art.dot = keep(dotTexture(PIXI));
  art.brush = brushTexture(PIXI, 128, 18); art.bigBrush = brushTexture(PIXI, 640, 44);
  own.push(art.brush[0], art.bigBrush[0]);
  art.ground = keep(groundTexture(PIXI, W, H, BOTTOM));
  art.hero = keep(await loadTexture(PIXI, tt.assets.get('portrait', 'tu_si.kiem') ?? '/img/dich/tu-si/kiem.webp', false));
  return {
    art, picture, urlOf,
    load: async (url) => keep(await loadTexture(PIXI, url, false)),
    async preload() {  
      // Hình của chiêu và đạn: tải sẵn cho lần đánh đầu khỏi thiếu hình
      for (const d of [...Object.values(SKILLS), ...Object.values(FOES).flatMap((f) => f.attacks)]) if (d.shape.image && d.shape.image !== 'element') picture(d.shape.image, !d.shape.image.includes('.'), d.shape.frames);
      for (const e of ELEMENTS) picture(e.image, true);
      for (const n of data.usedImages) picture(n, !n.includes('.'));
      await Promise.all([...bank.values()].map((p) => p.ready));
    },
  };
}
