// Quái: chọn hình theo cảnh giới, thả ra sân, tự di chuyển và ra đòn.
import { EDGE, TOP, clamp, rand } from './util.js';

export async function makeFoes(c) {
  const { tt, core, content, hero, load, game, origin, perform, factor, stopped, strike, paceOf, tickUnit, rush, makeUnit, W, BOTTOM } = c;
  const { FOES, ELEMENTS } = c.data;

  // Quái cùng cảnh giới, mỗi hình một con
  const realm = hero.canhGioi, seen = new Set(), pool = [];
  for (const def of content.enemies.values()) {
    if (def.loai !== 'yeu_thu' || def.canh_gioi !== realm) continue;
    const url = tt.assets.get('enemy', def.id);
    if (!url || seen.has(url)) continue;
    seen.add(url); pool.push({ def, url });
  }
  if (!pool.length) for (const def of content.enemies.values()) { const url = tt.assets.get('enemy', def.id); if (url && pool.length < 6) pool.push({ def, url }); }
  if (!pool.length) throw new Error('Không tìm thấy quái cùng cảnh giới');
  pool.sort(() => Math.random() - 0.5);
  const cast = pool.slice(0, 6);
  await Promise.all(cast.map(async (c) => { c.tex = await load(c.url); }));

  const elementOf = (def) => ELEMENTS.find((e) => !e.he.length || e.he.some((h) => def.he?.includes(h))) ?? ELEMENTS.at(-1);
  /** Đòn của quái, thay 'element' bằng màu, hình, hiệu ứng theo hệ. */
  const foeAttack = (a, el) => ({
    ...a, shape: a.shape.image === 'element' ? { ...a.shape, image: el.image } : a.shape,
    atk: { power: a.power, pace: a.pace ?? paceOf(a.every), stun: a.stun, color: a.color === 'element' ? el.color : a.color, effects: a.effects === 'element' ? el.effects : a.effects, look: a.look },
  });
  const spawn = (kind, n) => {
    const spec = FOES[kind];
    for (let i = 0; i < n; i++) {
      const c = cast[Math.floor(Math.random() * cast.length)];
      const st = core.enemySheet(c.def, content, game.mode.rank);
      const f = makeUnit(c.tex, spec.height, {
        kind, spec, bar: !spec.boss && !spec.dummy, boss: !!spec.boss, name: c.def.ten, r: spec.radius, maxHp: st.maxHp * game.mode.hp, hp: st.maxHp * game.mode.hp,
        power: st.spellPower * game.mode.damage, guard: Math.min(0.4, st.guard ?? 0), run: spec.speed * rand(0.9, 1.1), moves: spec.attacks.map((a) => foeAttack(a, elementOf(c.def))), turn: 0, next: rand(0.8, 2.2),
      });
      const a = rand(0, 6.283), far = rand(440, 640 + n * 12); // vòng quanh người chơi, đông thì tản rộng hơn
      f.x = clamp(game.me.x + Math.cos(a) * far, EDGE + 40, W - EDGE - 40);
      f.y = clamp(game.me.y + Math.sin(a) * far * 0.75, TOP + 20, BOTTOM - 20);
      if (f.boss) { f.x = game.me.x; f.y = Math.max(TOP + 60, game.me.y - 250); }
      if (spec.dummy) { f.x = game.me.x + (i - (n - 1) / 2) * 190; f.y = Math.max(TOP + 20, game.me.y - 255); }
      if (f.boss) game.chief = f;
      game.foes.push(f);
    }
  };

  const stepFoes = (dt) => {
    const { me } = game;
    // quái
    for (const f of game.foes) {
      if (f.hp <= 0) continue;
      tickUnit(f, dt);
      if (f.hp <= 0) continue;
      f.moving = false;
      if (stopped(f) || f.spec.dummy) continue;
      const dx = me.x - f.x, dy = me.y - f.y, d = Math.hypot(dx, dy) || 1;
      f.face = dx >= 0 ? 1 : -1;
      if (f.charge) { rush(f, dt); continue; }
      f.next -= dt;
      const move = f.moves[f.turn % f.moves.length];
      if (f.act) { // lấy đà, ra đòn, rồi đứng yên nếu có hold
        f.act.t -= dt;
        if (f.act.t <= 0 && !f.act.done) { f.act.done = true; f.act.t = f.act.all = move.hold ?? 0; perform(f, move.atk, move.shape, `${origin('FOES', f.kind)}, ${f.kind}, đòn ${f.turn % f.moves.length + 1}`); }
        if (f.act && f.act.done && f.act.t <= 0) { f.act = null; f.turn++; f.next = move.every * rand(0.85, 1.2); }
        continue;
      }
      if (move && f.next <= 0 && d < (move.range ?? 9999) + f.r * 0.3 && me.hp > 0) { f.act = { t: move.windup, all: move.windup }; continue; }
      const keep = f.spec.keep, want = keep ? (d > (move?.range ?? keep * 1.5) * 0.85 ? 1 : d < keep ? -1 : 0) : d > f.r + me.r + 8 ? 1 : 0;
      if (want) { const v = f.run * factor(f, 'speed'); f.x += dx / d * want * v * dt; f.y += dy / d * want * v * dt; f.moving = true; f.lean = dx / d * want; }
    }
    for (let i = 0; i < game.foes.length; i++) for (let j = i + 1; j < game.foes.length; j++) { // không chồng lên nhau
      const a = game.foes[i], b = game.foes[j], dx = b.x - a.x, dy = b.y - a.y, min = (a.r + b.r) * 0.9, q = dx * dx + dy * dy;
      if (q >= min * min || a.hp <= 0 || b.hp <= 0) continue;
      const d = Math.sqrt(q) || 1, m = (min - d) * 0.25;
      a.x -= dx / d * m; a.y -= dy / d * m; b.x += dx / d * m; b.y += dy / d * m;
    }
    if (me.hp > 0 && me.dash <= 0 && !me.charge) for (const f of game.foes) { // không đi xuyên quái, trừ khi lướt
      const dx = me.x - f.x, dy = me.y - f.y, min = f.r + me.r, d = Math.hypot(dx, dy) || 1;
      if (f.hp <= 0 || d >= min) continue;
      const m = Math.min(min - d, 420 * dt);
      me.x = clamp(me.x + dx / d * m, EDGE, W - EDGE); me.y = clamp(me.y + dy / d * m, TOP, BOTTOM);
    }
  };
  return { spawn, stepFoes };
}
