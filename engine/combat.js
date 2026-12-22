// Luật đánh: hiệu ứng trạng thái, sát thương, đạn, vùng nổ. Người chơi và quái dùng chung.
import { EDGE, TOP, clamp, rand, fmt } from './util.js';

export function makeCombat(c) {
  const { PIXI, art, picture, game, mouse, quality, guard, notice, sfx, origin, marks, shots, take, give, spark, image, float, fxApi, show, look, unstick, sees, reach, blockList, W, H, BOTTOM } = c;
  const { RULES, EFFECTS, STUN_SECONDS, SHAPES } = c.data;
  const TRAIL = 0.9, SHOW = RULES.barSeconds ?? 3; // giây: vệt máu vừa mất, thời gian hiện thanh sau khi trúng đòn
  const paceOf = (cd) => Math.min(1, cd / RULES.turn);

  /** Nhân dồn một hệ số (taken, dealt, speed) của mọi hiệu ứng đang dính. */
  const factor = (u, name) => {
    let v = 1;
    for (const k in u.effects) { const f = EFFECTS[k][name]; if (f) v *= guard(`${origin('EFFECTS', k)}, ${k}.${name}`, () => f(u.effects[k])) ?? 1; }
    return Math.max(0, v);
  };
  const stopped = (u) => { for (const k in u.effects) if (EFFECTS[k].stops) return true; return false; };
  const removeEffect = (u, kind) => {
    const e = u.effects[kind];
    if (!e) return;
    delete u.effects[kind];
    if (EFFECTS[kind].onEnd) guard(`${origin('EFFECTS', kind)}, ${kind}.onEnd`, () => EFFECTS[kind].onEnd(u, e, api));
  };
  const addEffect = (u, o, from) => {
    const def = EFFECTS[o.kind];
    if (!def) { notice(`Hiệu ứng "${o.kind}" không có trong data/effects.`); return false; }
    if (u.hp <= 0 || (def.stops && u.immune > 0)) return false;
    const e = u.effects[o.kind] ?? (u.effects[o.kind] = { left: 0, stacks: 0, ratio: 0, amount: 0, dps: 0, tick: 0 });
    e.left = o.seconds; e.ratio = o.ratio ?? 0; e.from = from;
    const before = e.stacks, max = def.max ?? 1;
    e.stacks = Math.min(max, e.stacks + 1);
    if (def.absorb) { e.amount = Math.max(e.amount, o.amount ?? 0); e.full = e.amount; }
    if (def.dot) e.dps = Math.max(e.dps, e.ratio * (o.base ?? from?.power ?? 0) * RULES.tempo / RULES.turn);
    if (def.stops) { u.immune = o.seconds + (def.immune ?? 0); u.act = null; u.charge = null; sfx('combat-control', 200); }
    if (!def.absorb) float(u.x, u.y - u.height * 0.36, def.name, def.color, def.stops ? 20 : 17);
    if (def.onApply) guard(`${origin('EFFECTS', o.kind)}, ${o.kind}.onApply`, () => def.onApply(u, e, api));
    if (def.onFull && e.stacks >= max && before < max) guard(`${origin('EFFECTS', o.kind)}, ${o.kind}.onFull`, () => def.onFull(u, e, api));
    return true;
  };
  const hurt = (u, amount, o = {}) => {
    const { color = 0x2b2b2b, direct = true } = o;
    if (u.hp <= 0) return;
    if (direct) {
      if (u.safe > 0) { if (u.hero) float(u.x, u.y - 60, 'Né', 0x2e6b5a, 20); return; }
      amount *= (1 - clamp(u.guard, 0, 0.9)) * factor(u, 'taken') * rand(0.92, 1.08);
    }
    for (const k in u.effects) {
      if (!EFFECTS[k].absorb) continue;
      const e = u.effects[k], eat = Math.min(e.amount, amount);
      e.amount -= eat; amount -= eat;
      if (eat && direct) sfx('combat-block');
      if (e.amount <= 0) removeEffect(u, k);
    }
    c.dev?.hit(u, amount, o);
    if (amount <= 0) return;
    if (!u.hero) { u.seen = SHOW; if (!(u.trailT > 0)) u.trail = u.hp; u.trailT = TRAIL; }
    if (!(game.mode.safe && u.hero) && !u.spec?.dummy) u.hp -= amount;
    if (u.spec?.dummy) u.taken = (u.taken ?? 0) + amount;
    if (direct) u.flash = 0.12;
    float(u.x, u.y - (u.bar ? u.height * 0.64 + 12 : u.height * 0.3), fmt(Math.max(1, amount)), u.hero ? 0x9b1c1c : color, u.hero ? 24 : 21);
    if (u.hero && direct) { game.shake = Math.min(10, game.shake + 5); sfx('combat-hit'); }
    if (u.hp <= 0) die(u);
  };
  const heal = (u, amount) => { if (u.hp <= 0) return; u.hp = Math.min(u.maxHp, u.hp + amount); float(u.x, u.y - u.height * 0.3, `+${fmt(amount)}`, 0x2e6b5a, 21); sfx('combat-heal', 200); };
  const damage = (from, atk) => atk.power * from.power * RULES.tempo * atk.pace * factor(from, 'dealt');
  /** Một đòn trúng: hình lúc trúng, sát thương, hiệu ứng kèm, choáng, đẩy lùi. */
  const strike = (from, to, atk, angle = 0, shove = 0) => {
    if (to.safe > 0) { hurt(to, 0, atk); return; }
    if (c.tran) { c.tran.hit(to, atk, angle); if (shove) push(to, Math.cos(angle), Math.sin(angle), shove); return; } // trận thật: luật gốc của game tính
    look(atk, 'hit', { x: to.x, y: to.y, angle, size: to.r, thing: to });
    hurt(to, damage(from, atk), atk);
    for (const e of atk.effects ?? []) if (Math.random() < e.chance * atk.pace) addEffect(to, { ...e, base: atk.power * from.power }, from);
    if (atk.stun && Math.random() < atk.stun) addEffect(to, { kind: 'stun', seconds: STUN_SECONDS }, from);
    if (shove) push(to, Math.cos(angle), Math.sin(angle), shove);
  };
  const die = (u) => {
    show('death', { x: u.x, y: u.y, angle: 0, color: 0x2b2b2b, size: u.height });
    if (!u.hero) { u.node.destroy({ children: true }); u.gone = true; }
  };
  const push = (u, dx, dy, f) => { if (!u.boss && u.hp > 0) { u.vx += dx * f; u.vy += dy * f; } };

  const bolt = (from, atk, angle, s) => {
    const own = s.image.includes('.'), p = picture(s.image, !own, s.frames ?? 1); // hình riêng giữ màu gốc
    const n = take('bolt', () => { const q = new PIXI.Sprite(); q.anchor.set(0.5); shots.addChild(q); return q; });
    if (s.hidden) n.visible = false; // hình của viên này do look.fly tự vẽ
    n.texture = p.list?.[s.still ? Math.floor(Math.random() * p.list.length) : 0] ?? art.dot; n.tint = own ? 0xffffff : atk.color; n.rotation = s.upright ? 0 : angle + s.turn; n.scale.set(s.size / n.texture.width); if (s.flip && Math.cos(angle) < -0.01) n.scale.y *= -1; // linh thú bay sang trái không lộn ngược
    const b = { s: n, p, o: s, x: from.x + Math.cos(angle) * from.r, y: from.y + Math.sin(angle) * from.r, vx: Math.cos(angle) * s.speed, vy: Math.sin(angle) * s.speed, angle, r: s.radius ?? 13, atk, from, life: s.seconds ?? 1.6, all: s.seconds ?? 1.6, age: 0, trail: 0, hit: new Set() };
    game.bolts.push(b); if (atk.look?.fly) flying(b);
  };
  /** Đạn nở rộng (grow) thì ở tuổi age to gấp mấy lần lúc bắn. */
  const swell = (b, age = b.age) => (b.o.grow ? 1 + (b.o.grow - 1) * Math.min(1, age / b.all) : 1);
  const flying = (b) => look(b.atk, 'fly', { x: b.x, y: b.y, angle: b.angle, size: b.o.size * swell(b), age: b.age, thing: b, from: b.from });
  /** Bẻ hướng đạn về mục tiêu gần chỗ ngắm nhất. */
  const seek = (b, dt) => {
    const p = api.aimPoint(b.from), far = (t) => Math.hypot(t.x - p.x, t.y - p.y), to = targets(b.from).reduce((m, t) => (!b.hit.has(t) && (!m || far(t) < far(m)) ? t : m), null);
    if (!to) return;
    const off = Math.atan2(to.y - b.y, to.x - b.x) - b.angle, turn = clamp(Math.atan2(Math.sin(off), Math.cos(off)), -b.o.seek * dt, b.o.seek * dt), v = Math.hypot(b.vx, b.vy);
    b.angle += turn; if (!b.o.upright) b.s.rotation += turn; b.vx = Math.cos(b.angle) * v; b.vy = Math.sin(b.angle) * v;
  };
  /** Tia sắp bắn: vạch mảnh đi theo người ra đòn, hết giờ thì gọi done. */
  const beam = (from, angle, s, color, done) => {
    const g = new PIXI.Graphics(); marks.addChild(g);
    game.beams.push({ g, from, angle, range: s.range, width: s.width, delay: s.delay, t: 0, color, done });
  };
  /** Vùng nổ có báo trước. done(z) chạy khi hết thời gian báo. pull: tốc độ kéo vào tâm, tới ngoài rìa một nửa bán kính. */
  const zone = (x, y, r, delay, color, done, follow, from, pull = 0) => {
    const g = new PIXI.Container(), edge = new PIXI.Graphics();
    const own = from?.hero ? 0.3 : 1; // vùng của mình chỉ cần thấy mờ, nhường chỗ cho hình; vùng của địch phải rõ để né
    edge.circle(0, 0, r).fill({ color, alpha: 0.1 * own }).stroke({ color, width: 3, alpha: 0.7 * (own + 1) / 2 });
    const inner = new PIXI.Graphics(); inner.circle(0, 0, r).fill({ color, alpha: 0.18 * own }); inner.scale.set(0.01);
    g.addChild(edge, inner); g.position.set(x, y); marks.addChild(g);
    game.zones.push({ g, inner, x, y, r, t: 0, delay, done, follow, from, pull });
  };
  const PULL = 1.5; // vùng kéo rộng gấp mấy lần vùng nổ
  const drag = (z, dt) => {
    for (const t of targets(z.from)) {
      const dx = z.x - t.x, dy = z.y - t.y, d = Math.hypot(dx, dy);
      if (t.boss || t.eye || t.safe > 0 || d < 6 || d > z.r * PULL || !sees(z, t)) continue;
      const k = Math.min(1, z.pull * dt / d); t.x += dx * k; t.y += dy * k; unstick(t);
    }
  };

  const targets = (u) => (u.hero || u.ally ? game.foes : [game.me, ...game.allies]).filter((t) => t.hp > 0);
  const api = {
    after: (seconds, f) => { game.timers.push({ t: seconds, f }); },
    fx: fxApi, look, strike, hurt, heal, damage, addEffect, removeEffect, bolt, zone, beam, targets, sees, reach,
    allies: (u) => (u.hero || u.ally ? [game.me, ...game.allies] : game.foes).filter((t) => t.hp > 0),
    aim: (u) => { if (u.act?.aim !== undefined) return u.act.aim; const p = api.aimPoint(u); return Math.atan2(p.y - u.y, p.x - u.x); },
    /** ahead: giây nữa đòn mới nổ. Quái khôn thì nhắm chỗ mục tiêu sắp chạy tới. */
    aimPoint: (u, ahead = 0) => {
      if (u.hero) return { x: clamp(mouse.x, EDGE, W - EDGE), y: clamp(mouse.y, TOP, BOTTOM) };
      const t = u.target ?? game.me, k = ahead * (u.wit?.guess ?? 0);
      return { x: clamp(t.x + (t.goX ?? 0) * k, EDGE, W - EDGE), y: clamp(t.y + (t.goY ?? 0) * k, TOP, BOTTOM) };
    },
    inCircle: (u, x, y, r) => targets(u).filter((t) => Math.hypot(t.x - x, t.y - y) < r + t.r * (t.hero ? 0.5 : 1) && sees({ x, y }, t)), // nấp sau vật cản thì không trúng
  };
  const perform = (u, atk, shape, where) => guard(where, () => SHAPES[shape.type](api, u, atk, shape));

  const tickUnit = (u, dt) => {
    u.immune = Math.max(0, u.immune - dt); u.flash = Math.max(0, u.flash - dt); u.safe = Math.max(0, u.safe - dt);
    for (const k in u.effects) {
      const e = u.effects[k], def = EFFECTS[k];
      if (!e) continue; // vừa bị gỡ trong vòng này
      e.left -= dt; e.tick += dt;
      if (e.tick >= 1 - 1e-6) {
        e.tick -= 1;
        if (e.dps) hurt(u, e.dps, { name: def.name, color: def.color, direct: false });
        if (def.onSecond && u.hp > 0) guard(`${origin('EFFECTS', k)}, ${k}.onSecond`, () => def.onSecond(u, e, api));
        if (u.hp <= 0) return;
      }
      if (e.left <= 1e-6) removeEffect(u, k);
    }
    u.x = clamp(u.x + u.vx * dt, EDGE + u.r * 0.6, W - EDGE - u.r * 0.6);
    u.y = clamp(u.y + u.vy * dt, TOP + u.r * 0.6, BOTTOM - u.r * 0.6);
    const drag = Math.exp(-9 * dt); u.vx *= drag; u.vy *= drag;
  };
  /** Đang lao: dùng chung cho người chơi và quái. */
  const rush = (u, dt) => {
    const c = u.charge, s = c.s, x = Math.cos(c.a), y = Math.sin(c.a);
    u.x = clamp(u.x + x * s.speed * dt, EDGE + u.r * 0.5, W - EDGE - u.r * 0.5); u.y = clamp(u.y + y * s.speed * dt, TOP, BOTTOM);
    const crash = unstick(u, x, y); // đâm thẳng vào vật cản thì dừng, sượt qua thì trượt theo
    if (s.image) image(s.image, u.x, u.y, { color: s.image.includes('.') ? undefined : c.atk.color, angle: c.a + s.turn, from: 90, to: 110, seconds: 0.16, alpha: 0.35 });
    for (const t of api.inCircle(u, u.x, u.y, s.width)) if (!c.hit.has(t)) { c.hit.add(t); strike(u, t, c.atk, c.a + Math.PI / 2, s.push); }
    if ((c.left -= dt) <= 0 || crash) u.charge = null;
  };

  /** Một bước của đạn, vùng nổ và hẹn giờ. */
  const stepShots = (dt) => {
    // đạn
    for (const b of game.bolts) {
      if (b.o.seek) seek(b, dt);
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.age += dt; b.s.rotation += b.o.spin * dt;
      const big = swell(b); if (b.o.grow) { b.r = (b.o.radius ?? 13) * big; b.s.scale.set(b.o.size * big / b.s.texture.width); }
      if (b.p.list && (b.s.texture === art.dot || (b.p.list.length > 1 && !b.o.still))) { b.s.texture = b.p.list[Math.floor(b.age * 12) % b.p.list.length]; b.s.scale.set(b.o.size * big / b.s.texture.width); if (b.o.flip && Math.cos(b.angle) < -0.01) b.s.scale.y *= -1; }
      if (b.atk.look?.fly) { if ((b.trail += dt) > 0.05) { b.trail = 0; flying(b); } } else if (quality().trail && (b.trail += dt) > 0.05) { b.trail = 0; spark(b.x, b.y, b.atk.color, 1, 24, 0.35, 10); }
      if (blockList().some((o) => Math.hypot(Math.max(0, Math.abs(b.x - o.x) - o.half), b.y - o.y) < o.r + Math.min(b.r * 0.4, b.o.grow ? 16 : 99))) b.life = 0; // sóng rộng chỉ dừng khi phần giữa đâm vào vật cản
      if (b.life > 0) for (const t of targets(b.from)) {
        if (b.hit.has(t) || t.safe > 0 || Math.hypot(t.x - b.x, t.y - b.y) >= t.r + b.r || (b.o.grow && !sees(b, t))) continue; // nấp sau vật cản thì sóng không tới
        b.hit.add(t); strike(b.from, t, b.atk, b.angle, b.o.push);
        if (!b.o.pierce) { b.life = 0; break; }
      }
      if (b.x < 20 || b.y < 20 || b.x > W - 20 || b.y > H - 20) b.life = 0;
      if (b.life <= 0) { if (b.atk.look?.end) look(b.atk, 'end', { x: b.x, y: b.y, angle: b.angle, size: b.o.size * big }); else spark(b.x, b.y, b.atk.color, 6, 130, 0.3); give('bolt', b.s); }
    }
    game.bolts = game.bolts.filter((b) => b.life > 0);
    // vùng nổ
    for (const z of game.zones) {
      z.t += dt;
      if (z.follow?.gone) { z.gone = true; z.g.destroy({ children: true }); continue; } // người ra đòn chết thì thôi nổ
      if (z.follow) { z.x = z.follow.x; z.y = z.follow.y; }
      if (z.pull) drag(z, dt);
      if (z.t >= z.delay) { z.gone = true; z.g.destroy({ children: true }); if (game.me.hp > 0) z.done(z); }
    }
    game.zones = game.zones.filter((z) => !z.gone);
    // tia sắp bắn
    for (const w of game.beams) {
      w.t += dt; w.g.clear();
      if (w.t >= w.delay || w.from.gone || w.from.hp <= 0) { w.over = true; w.g.destroy(); if (w.from.hp > 0) w.done(); continue; }
      const { x, y } = w.from, long = reach(x, y, w.angle, w.range), k = w.t / w.delay;
      w.g.moveTo(x, y).lineTo(x + Math.cos(w.angle) * long, y + Math.sin(w.angle) * long).stroke({ color: w.color, width: 1.5 + 2.5 * k, alpha: 0.25 + 0.4 * k });
    }
    game.beams = game.beams.filter((w) => !w.over);
    const due = game.timers.filter((t) => (t.t -= dt) <= 0);
    game.timers = game.timers.filter((t) => t.t > 0);
    for (const t of due) t.f();
  };
  const clearShots = () => {
    for (const b of game.bolts) give('bolt', b.s);
    for (const z of game.zones) z.g.destroy({ children: true });
    for (const w of game.beams) w.g.destroy();
    game.bolts = []; game.zones = []; game.beams = []; game.timers = [];
  };
  return { api, die, perform, factor, stopped, strike, paceOf, tickUnit, rush, stepShots, clearShots, swell, PULL, TRAIL, SHOW };
}
