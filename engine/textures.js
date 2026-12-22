// Hình: tải hình của game và hình riêng, vẽ sẵn nét cọ.
import { rand } from './util.js';

/** Tải hình của game thành texture riêng. ink: đổi mực đen thành trắng để nhuộm màu theo hệ được. */
async function loadTexture(PIXI, url, ink) {
  const img = new Image();
  img.crossOrigin = 'anonymous'; // mod khác có thể thay bằng ảnh trên mạng, thiếu dòng này thì WebGL từ chối và sân sập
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
/** Kho hình của một lần mở sân. picture(tên, nhuộm, số khung) tải khi cần rồi giữ lại. */
export async function makeArt(c) {
  const { PIXI, tt, base, data, game, undo, notice } = c;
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
  const HERO = '/img/dich/tu-si/kiem.webp';
  art.hero = keep(await loadTexture(PIXI, tt.assets.get('portrait', 'tu_si.kiem') ?? HERO, false).catch(() => loadTexture(PIXI, HERO, false)));
  return {
    art, picture, urlOf,
    /** Bỏ các hình giữ màu gốc không dùng nữa. Cần lại thì picture tự tải lại. */
    release(names) {
      for (const n of new Set(names)) {
        const key = `${n}|false|1`, t = bank.get(key)?.list?.[0];
        bank.delete(key);
        if (t) { own.splice(own.indexOf(t), 1); t.destroy(true); }
      }
    },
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
