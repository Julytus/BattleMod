// Hình người và quái trên sân, thanh máu nét cọ, vòng hộ thuẫn.
import { clamp, rand } from './util.js';

export function makeUnits(c) {
  const { PIXI, app, art, game, stopped, units, shots, TRAIL } = c;
  const { FOES, EFFECTS } = c.data;
  const WALL = 0xa07a1c; // màu vòng thuẫn ở trận thật

  /**
   * Thanh máu nét cọ: nét mực nhạt lót dưới, vệt vừa mất, nét đỏ son. parts: số phần chia vạch.
   * set(u, dt, dài, dày): vẽ theo khí huyết của u.
   */
  const makeBrush = (pair, parts = 1) => {
    const node = new PIXI.Container();
    const layer = (tint, alpha) => {
      const [a, b] = pair.map((t) => { const s = new PIXI.Sprite(t); s.tint = tint; s.alpha = alpha; node.addChild(s); return s; });
      return (k, w, h) => {
        const long = w * clamp(k, 0, 1), tip = Math.min(long * 0.7, h * 2.8);
        a.visible = b.visible = long > 0.5; a.height = b.height = h;
        a.width = long - tip; b.x = long - tip; b.width = tip;
      };
    };
    const base = layer(0x2b2b2b, 0.2), lostParts = [], lost = layer(0xc4574a, 0.45), front = layer(0xb0271b, 1);
    lostParts.push(...node.children.slice(2, 4));
    const cuts = Array.from({ length: parts - 1 }, () => { const s = new PIXI.Sprite(PIXI.Texture.WHITE); s.anchor.set(0.5); s.tint = 0xefe6cf; s.rotation = 0.22; node.addChild(s); return s; });
    return { node, set(u, dt, w, h) {
      if (u.trailT > 0) { // vệt đứng yên một nhịp rồi vừa rút vừa tan
        u.trailT -= dt;
        if (u.trailT < TRAIL - 0.2) u.trail += (Math.max(0, u.hp) - u.trail) * (1 - Math.exp(-3 * dt));
      }
      for (const s of lostParts) s.alpha = 0.5 * clamp(u.trailT / 0.5, 0, 1);
      base(1, w, h); lost(u.trailT > 0 ? u.trail / u.maxHp : 0, w, h); front(u.hp / u.maxHp, w, h);
      cuts.forEach((s, i) => { s.position.set(w * (i + 1) / parts, h / 2); s.width = Math.max(2, h * 0.13); s.height = h * 1.05; });
    } };
  };
  const bossBar = makeBrush(art.bigBrush, Object.values(FOES).find((f) => f.boss)?.parts ?? 4); bossBar.node.visible = false; app.stage.addChild(bossBar.node);

  const makeUnit = (tex, height, props) => {
    const node = new PIXI.Container(), body = new PIXI.Sprite(tex), shadow = new PIXI.Sprite(art.dot);
    body.anchor.set(0.5); const base = height / tex.height; body.scale.set(base);
    shadow.anchor.set(0.5); shadow.tint = 0x2b2b2b; shadow.alpha = 0.28;
    shadow.scale.set(height * 0.55 / 32, height * 0.16 / 32); shadow.y = height * 0.42;
    node.addChild(shadow, body);
    let bar = null; const bw = Math.min(130, height * 0.68);
    if (props.bar) { bar = makeBrush(art.brush); bar.node.position.set(-bw / 2, -height * 0.64); bar.node.visible = false; node.addChild(bar.node); }
    units.addChild(node);
    return { seen: 0, trail: 0, trailT: 0, node, body, bw, base, height, x: 0, y: 0, vx: 0, vy: 0, face: 1, walk: rand(0, 6), flash: 0, effects: {}, immune: 0, safe: 0, charge: null, act: null, ...props, bar };
  };

  const drawUnit = (u, dt) => {
    const held = stopped(u); let tint = u.act && !u.act.done ? 0xd98a7a : 0xffffff;
    for (const k in u.effects) if (EFFECTS[k].tint) tint = EFFECTS[k].tint;
    u.walk += dt * (u.moving ? 11 : 2.2);
    const bob = u.moving ? Math.abs(Math.sin(u.walk)) * 6 : Math.sin(u.walk) * 1.5;
    const wind = u.act && !u.act.done ? 1 - u.act.t / u.act.all : 0; // lấy đà: lùn xuống rồi bật
    u.node.position.set(u.x + (u.flash > 0 ? rand(-3, 3) : 0), u.y); u.node.zIndex = u.y;
    u.body.y = -bob; u.body.rotation = held ? Math.sin(game.time * 22) * 0.05 : u.moving ? (u.lean ?? 0) * 0.09 : 0;
    u.body.scale.set(u.base * u.face * (1 + wind * 0.09), u.base * (1 - wind * 0.1));
    u.body.tint = u.flash > 0 ? 0xc23a2c : tint;
    if (!u.hero) { // vòng thuẫn của quái, vòng của người chơi vẽ ở drawUnits
      const kind = Object.keys(u.effects).find((k) => EFFECTS[k].ring), on = kind || u.shield > 0;
      if (on && !u.ring) { u.ring = new PIXI.Graphics(); u.ring.circle(0, 0, u.height * 0.52).fill({ color: 0xffffff, alpha: 0.12 }).stroke({ color: 0xffffff, width: 3, alpha: 0.8 }); u.node.addChild(u.ring); }
      if (u.ring) { u.ring.visible = !!on; if (on) u.ring.tint = kind ? EFFECTS[kind].color : u.wall ?? WALL; }
    }
    u.body.alpha = u.hero && u.safe > 0 ? 0.55 : 1;
    if (u.bar) { // đầy máu thì ẩn, trúng đòn mới hiện rồi mờ đi
      u.seen = Math.max(0, u.seen - dt); u.bar.node.visible = u.seen > 0;
      if (u.seen > 0) { u.bar.node.alpha = Math.min(1, u.seen / 0.6); u.bar.set(u, dt, u.bw, 8); }
    }
  };
  const shieldRing = new PIXI.Graphics(); shieldRing.circle(0, 0, 62).fill({ color: 0xffffff, alpha: 0.12 }).stroke({ color: 0xffffff, width: 3, alpha: 0.8 }); shots.addChild(shieldRing);
  const drawUnits = (dt) => {
    if (game.me) { drawUnit(game.me, dt); const ring = Object.keys(game.me.effects).find((k) => EFFECTS[k].ring); shieldRing.visible = (!!ring || game.me.shield > 0) && game.me.hp > 0; shieldRing.tint = ring ? EFFECTS[ring].color : game.me.wall ?? WALL; shieldRing.position.set(game.me.x, game.me.y); game.me.node.visible = game.me.hp > 0; }
    for (const f of [...game.foes, ...game.allies]) if (!f.gone) drawUnit(f, dt); // vừa chết thì hình đã hủy
    bossBar.node.visible = !!game.chief && (game.chief.hp > 0 || game.chief.trailT > 0);
    if (bossBar.node.visible) {
      const w = Math.min(560, app.screen.width * 0.4);
      bossBar.node.position.set((app.screen.width - w) / 2, 42); bossBar.set(game.chief, dt, w, 16);
    }
  };
  return { makeUnit, drawUnits };
}
