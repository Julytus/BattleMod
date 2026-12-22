// Góc nhìn: các lớp vẽ, camera theo người chơi, mũi tên chỉ quái ngoài màn hình.
import { settings } from './settings.js';
import { clamp } from './util.js';

export function makeView(c) {
  const { PIXI, app, game, mouse, W, H, VIEW } = c;
  const view = { scale: 1 };
  const world = new PIXI.Container(), ground = new PIXI.Sprite();
  const soil = new PIXI.Container(), dark = new PIXI.Sprite(PIXI.Texture.WHITE), glow = new PIXI.Container(), warn = new PIXI.Container(); // vết trên đất, màn tối, hình cộng sáng, vạch báo đòn địch
  const marks = new PIXI.Container(), sky = new PIXI.Container(), units = new PIXI.Container(), shots = new PIXI.Container(), fx = new PIXI.Container(), texts = new PIXI.Container();
  units.sortableChildren = true;
  world.addChild(ground, soil, marks, units, sky, dark, shots, fx, glow, warn, texts); // mây che cây đá và quái, chiêu và chữ nằm trên mây
  dark.tint = 0x14110d; dark.alpha = 0; dark.width = W; dark.height = H;
  const hints = new PIXI.Container(); // mũi tên chỉ quái ngoài màn hình
  app.stage.addChild(world, hints);
  const cam = { x: W / 2, y: H / 2 }; // tâm góc nhìn, theo đơn vị sân
  const layout = () => {
    const w = app.screen.width, h = app.screen.height;
    view.scale = Math.min(h / VIEW, w / (VIEW * 1.25));
    world.scale.set(view.scale);
    moveCamera(1);
  };
  app.renderer.on('resize', () => layout());

  /** Đưa góc nhìn về phía người chơi, không ra khỏi sân. k: phần quãng đường đi trong lần này, 1 là tới ngay. */
  const moveCamera = (k) => {
    const w = app.screen.width / view.scale / 2, h = app.screen.height / view.scale / 2, x = cam.x, y = cam.y;
    const fit = (v, half, size) => (half * 2 >= size ? size / 2 : clamp(v, half, size - half)); // sân nhỏ hơn màn hình: đặt giữa
    cam.x = fit(x + ((game.me?.x ?? W / 2) - x) * k, w, W); cam.y = fit(y + ((game.me?.y ?? H / 2) - y) * k, h, H);
    mouse.x += cam.x - x; mouse.y += cam.y - y; // chuột đứng yên trên màn hình thì điểm ngắm trôi theo góc nhìn
    world.position.set(app.screen.width / 2 - cam.x * view.scale, app.screen.height / 2 - cam.y * view.scale);
  };
  // --- nhịp máy quay của đại chiêu ---
  const beat = { x: 0, y: 0, zoom: 0, dim: 0, dimT: 0, froze: -9 };
  /**
   * kick: độ giật, đi theo góc angle. zoom: phóng thêm mấy phần, 0.06 là vừa. dim: độ tối của màn 0 tới 0.6, giữ trong dimSeconds. paper: thay vì tối thì cảnh nhạt đi như tờ giấy trắng, 0 tới 0.8.
   * freeze: khựng hình mấy giây, nhiều nhất 0,08. Bật "Giảm chớp và rung" thì chỉ còn zoom.
   */
  const camera = ({ kick = 0, angle = Math.random() * 6.283, zoom = 0, dim = 0, dimSeconds = 0.35, freeze = 0, paper = 0 } = {}) => {
    beat.zoom = Math.max(beat.zoom, Math.min(0.12, zoom));
    if (settings.calm) return;
    if (kick) { const k = Math.min(26, kick); beat.x = Math.cos(angle) * k; beat.y = Math.sin(angle) * k; }
    if (dim || paper) dark.tint = paper ? 0xf3efe5 : 0x14110d;
    if (paper) { beat.dim = Math.max(beat.dimT > 0 ? beat.dim : 0, Math.min(0.8, paper)); beat.dimT = Math.max(beat.dimT, dimSeconds); }
    if (dim) { beat.dim = Math.max(beat.dimT > 0 ? beat.dim : 0, Math.min(0.6, dim)); beat.dimT = Math.max(beat.dimT, dimSeconds); }
    if (freeze && game.time - beat.froze > 0.4) { beat.froze = game.time; game.freeze = Math.min(0.08, freeze); } // không khựng liên tiếp
  };
  /** Chạy sau moveCamera và drawHints: đặt giật, phóng và độ rung lên khung hình này. */
  const drawBeat = (dt, shake) => {
    const back = Math.exp(-11 * dt), jolt = () => (settings.calm || !shake ? 0 : (Math.random() * 2 - 1) * shake), scale = view.scale * (1 + beat.zoom), w = app.screen.width / 2, h = app.screen.height / 2;
    beat.dimT -= dt;
    if (settings.calm) beat.x = beat.y = beat.dim = dark.alpha = 0;
    dark.alpha += ((beat.dimT > 0 ? beat.dim : 0) - dark.alpha) * (1 - Math.exp(-(beat.dimT > 0 ? 22 : 7) * dt)); dark.visible = dark.alpha > 0.005;
    world.scale.set(scale); world.position.set(w - (cam.x - beat.x - jolt()) * scale, h - (cam.y - beat.y - jolt()) * scale);
    beat.x *= back; beat.y *= back; beat.zoom *= Math.exp(-6 * dt);
  };
  const clearBeat = () => { Object.assign(beat, { x: 0, y: 0, zoom: 0, dim: 0, dimT: 0, froze: -9 }); dark.alpha = 0; game.freeze = 0; };
  /** Mũi tên ở mép màn hình cho vài con gần nhất đang ở ngoài. */
  const arrows = [];
  const drawHints = () => {
    const w = app.screen.width, h = app.screen.height, out = [];
    if (game.playing) for (const f of game.foes) {
      const x = f.x * view.scale + world.x, y = f.y * view.scale + world.y, m = f.r * view.scale;
      if (f.hp > 0 && (x < -m || y < -m || x > w + m || y > h + m)) out.push({ x: x - w / 2, y: y - h / 2, boss: f.boss });
    }
    out.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)).splice(8);
    while (arrows.length < out.length) { const g = new PIXI.Graphics(); g.poly([15, 0, -9, -10, -4, 0, -9, 10]).fill(0xffffff); hints.addChild(g); arrows.push(g); }
    arrows.forEach((g, i) => {
      const o = out[i]; g.visible = !!o;
      if (!o) return;
      const k = Math.min((w / 2 - 26) / Math.abs(o.x || 1), (h / 2 - 100) / Math.abs(o.y || 1), 1); // chừa bảng thông tin trên dưới
      g.position.set(w / 2 + o.x * k, h / 2 + o.y * k); g.rotation = Math.atan2(o.y, o.x);
      g.tint = o.boss ? 0x9b1c1c : 0x2b2b2b; g.alpha = 0.7; g.scale.set(o.boss ? 1.5 : 1);
    });
  };

  return { view, cam, world, ground, soil, sky, marks, units, shots, fx, glow, warn, texts, camera, drawBeat, clearBeat, layout, moveCamera, drawHints, arrows };
}
