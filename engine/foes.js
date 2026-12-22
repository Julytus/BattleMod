// Quái: chọn hình theo cảnh giới, thả ra sân, tự di chuyển và ra đòn.
import { EDGE, TOP, clamp, rand } from './util.js';

export async function makeFoes(c) {
  if (c.tran) await c.tran.ready();
  const { PIXI, tt, core, content, hero, load, game, origin, marks, api, die, perform, factor, stopped, strike, paceOf, tickUnit, rush, makeUnit, unstick, sees, reach, steer, freeSpot, feet, evade, circle, flank, wary, W, BOTTOM } = c;
  const DIRECT = { arc: () => 0, bolt: (f, s) => (s.radius ?? 13) * 0.4, charge: feet, beam: (f, s) => s.width * 0.3, chain: () => 0 }; // đòn phải thấy người chơi mới ra được, kèm bề ngang của đòn
  const LOCK = 0.35; // giây trước khi ra đòn thì chốt hướng
  const { FOES, ELEMENTS, RULES, BALANCE } = c.data;

  // Quái cùng cảnh giới, mỗi hình một con
  const realm = hero.canhGioi, seen = new Set(), pool = [];
  for (const def of content.enemies.values()) {
    if (def.loai !== 'yeu_thu' || def.canh_gioi !== realm) continue;
    const url = tt.assets.get('enemy', def.id);
    if (!url || seen.has(url)) continue;
    seen.add(url); pool.push({ def, url });
  }
  if (c.tran) pool.length = 0; // trận thật có quái riêng
  else if (!pool.length) for (const def of content.enemies.values()) { const url = tt.assets.get('enemy', def.id); if (url && pool.length < 6) pool.push({ def, url }); }
  if (!pool.length && !c.tran) throw new Error('Không tìm thấy quái cùng cảnh giới');
  pool.sort(() => Math.random() - 0.5);
  let cast = pool.slice(0, 8);
  await Promise.all(cast.map(async (c) => { c.tex = await load(c.url).catch(() => null); }));
  cast = cast.filter((c) => c.tex); // hình tải hỏng thì bỏ con đó
  if (!cast.length && !c.tran) throw new Error('Không tải được hình quái nào. Có mod đang thay hình quái bằng ảnh trên mạng, hãy kiểm tra mạng.');

  const elementOf = (def) => ELEMENTS.find((e) => !e.he.length || e.he.some((h) => def.he?.includes(h))) ?? ELEMENTS.at(-1);
  /** Đòn của quái, thay 'element' bằng màu, hình, hiệu ứng theo hệ. */
  const foeAttack = (a, el, name) => ({
    ...a, aims: a.shape.type === 'charge' || !!a.lock, shape: a.shape.image === 'element' ? { ...a.shape, image: el.image } : a.shape,
    atk: { name, power: a.power, pace: a.pace ?? paceOf(a.every), stun: a.stun, color: a.color === 'element' ? el.color : a.color, effects: a.effects === 'element' ? el.effects : a.effects, look: a.look },
  });
  /** Kéo số của game về mốc của chế độ, để cảnh giới nào cũng vừa sức. Trả về số nhân. */
  const settle = (raw, goal) => (goal && raw > 0 && Number.isFinite(raw) ? (goal / raw) ** BALANCE.pull : 1);
  const strength = (st) => {
    const { me, mode } = game, guard = Math.min(0.4, st.guard ?? 0);
    const maxHp = st.maxHp * mode.hp, power = st.spellPower * mode.damage;
    return {
      guard,
      maxHp: Math.max(1, maxHp * settle(maxHp / (me.power * RULES.tempo * (1 - guard)), mode.tough)),
      power: power / settle(me.maxHp / (power * RULES.tempo * (1 - clamp(me.guard, 0, 0.9))), mode.hits),
    };
  };
  // Trong một trận mỗi loại quái một hình, để nhìn hình mà đoán đòn
  let faces = new Map();
  const faceOf = (kind) => {
    if (!faces.has(kind)) faces.set(kind, cast[faces.size % cast.length]);
    return faces.get(kind);
  };
  /** Thả đội hình của chế độ đang chơi. */
  const spawnMode = () => {
    const { foes, mix } = game.mode;
    faces = new Map(); cast.sort(() => Math.random() - 0.5);
    for (const [kind, n] of foes) spawn(kind, n);
    if (mix) for (const kind of [...mix.from].sort(() => Math.random() - 0.5).slice(0, mix.count)) spawn(kind, 1);
  };
  const spawn = (kind, n) => {
    const spec = FOES[kind];
    for (let i = 0; i < n; i++) {
      const c = faceOf(kind);
      const st = strength(core.enemySheet(c.def, content, game.mode.rank));
      const f = makeUnit(c.tex, spec.height, {
        kind, spec, bar: !spec.boss && !spec.dummy, boss: !!spec.boss, name: c.def.ten, r: spec.radius, maxHp: st.maxHp, hp: st.maxHp,
        power: st.power, guard: st.guard, run: spec.speed * rand(0.9, 1.1), moves: spec.attacks.map((a, k) => foeAttack(a, elementOf(c.def), `${c.def.ten}, đòn ${k + 1}`)), turn: 0, next: rand(0.8, 2.2),
      });
      const a = rand(0, 6.283), far = rand(440, 640 + n * 12); // vòng quanh người chơi, đông thì tản rộng hơn
      f.x = clamp(game.me.x + Math.cos(a) * far, EDGE + 40, W - EDGE - 40);
      f.y = clamp(game.me.y + Math.sin(a) * far * 0.75, TOP + 20, BOTTOM - 20);
      if (f.boss) { f.x = game.me.x; f.y = Math.max(TOP + 60, game.me.y - 250); }
      if (spec.dummy) { f.x = game.me.x + (i - (n - 1) / 2) * 190; f.y = Math.max(TOP + 20, game.me.y - 255); }
      if (!spec.dummy) Object.assign(f, freeSpot(f.x, f.y));
      if (f.boss) game.chief = f;
      game.foes.push(f);
    }
  };

  /** Đòn sắp ra của f. Trận thật thì theo kế hoạch của AI gốc. */
  const moveOf = (f) => f.act?.move ?? (c.tran ? c.tran.moveOf(f) : f.moves[f.turn % f.moves.length]);
  const nearestFoe = (f) => game.foes.reduce((a, b) => (b.hp > 0 && (!a || Math.hypot(b.x - f.x, b.y - f.y) < Math.hypot(a.x - f.x, a.y - f.y)) ? b : a), null);
  const stepFoes = (dt) => {
    const { me } = game, all = game.allies.length ? [...game.foes, ...game.allies] : game.foes;
    // quái
    for (const f of all) {
      if (f.hp <= 0) continue;
      tickUnit(f, dt);
      if (f.hp <= 0) continue;
      f.moving = false;
      if (stopped(f) || f.spec.dummy) continue;
      const move = f.charge ? undefined : moveOf(f), to = move && f.target?.hp > 0 ? f.target : f.ally ? nearestFoe(f) ?? me : me;
      const dx = to.x - f.x, dy = to.y - f.y, d = Math.hypot(dx, dy) || 1;
      f.face = dx >= 0 ? 1 : -1;
      if (f.charge) { rush(f, dt); continue; }
      f.next -= dt;
      const away = evade(f);
      if (f.act) { // lấy đà, ra đòn, rồi đứng yên nếu có hold
        f.act.t -= dt;
        if (move.aims && !f.act.done && (f.act.aim === undefined || f.act.t > LOCK)) { const k = (move.lead ?? 0) * d; f.act.aim = Math.atan2(dy + (to.goY ?? 0) * k, dx + (to.goX ?? 0) * k); }
        if (f.act.t <= 0 && !f.act.done) { f.act.done = true; f.act.t = f.act.all = move.hold ?? 0; if (move.now) move.now(); else if (!move.begin || move.begin()) perform(f, move.atk, move.shape, `${origin('FOES', f.kind)}, ${f.kind}, đòn ${f.turn % f.moves.length + 1}`); if (move.dies) api.after((move.shape.delay ?? 0) + 0.02, () => { if (f.hp > 0) { f.hp = 0; die(f); } }); }
        if (f.act && f.act.done && f.act.t <= 0) { f.act = null; f.turn++; c.tran?.doneMove(f, move); f.next = move.every * rand(0.85, 1.2); }
        continue;
      }
      if (away) { const v = f.run * factor(f, 'speed') * 1.15; f.x += away[0] * v * dt; f.y += away[1] * v * dt; f.moving = true; f.lean = away[0]; continue; }
      const need = DIRECT[move?.shape.type], clear = !need || !!move.now || sees(f, to, need(f, move.shape)); // bị vật cản che thì chạy tới chỗ thấy được đã
      if (move && f.next <= 0 && d < (move.range ?? 9999) + f.r * 0.3 && to.hp > 0 && clear) { f.act = { t: move.windup, all: move.windup, move }; continue; }
      const keep = c.tran ? (move?.far || (!move && !f.boss) ? c.data.TRAN.keep * (move ? 1 : wary(f)) : 0) : f.spec.keep, want = keep ? (!clear ? 1 : d > (move?.range ?? keep * 1.5) * 0.85 ? 1 : d < keep ? -1 : 0) : d > f.r + to.r + 8 ? 1 : 0;
      if (want) { const v = f.run * factor(f, 'speed'); const [x, y] = want > 0 ? flank(f, steer(f, to), d) : [-dx / d, -dy / d]; f.x += x * v * dt; f.y += y * v * dt; f.moving = true; f.lean = x;
      } else if (keep) { const v = f.run * factor(f, 'speed'), [x, y] = circle(f, dx, dy); f.x += x * v * dt; f.y += y * v * dt; f.moving = !!(x || y); if (x) f.lean = x; }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { // không chồng lên nhau
      const a = all[i], b = all[j], dx = b.x - a.x, dy = b.y - a.y, min = (a.r + b.r) * 0.9, q = dx * dx + dy * dy;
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
    for (const f of all) if (f.hp > 0) unstick(f);
    unstick(me);
  };
  /** Vạch và quạt báo hướng của đòn sắp ra. */
  const aims = new PIXI.Graphics(); marks.addChild(aims);
  let drawn = false;
  const drawAims = () => {
    if (drawn) aims.clear();
    drawn = false;
    for (const f of game.foes) {
      const a = f.act?.aim, move = f.act?.move;
      if (a === undefined || f.act.done || f.hp <= 0 || stopped(f)) continue;
      const s = move.shape, color = move.atk.color, k = 1 - f.act.t / f.act.all, x = Math.cos(a), y = Math.sin(a), look = f.act.t <= LOCK ? 0.26 : 0.13;
      if (s.type === 'charge') {
        const w = s.width, long = reach(f.x, f.y, a, s.speed * s.seconds, feet(f)) + w, bar = (l) => [f.x - y * w, f.y + x * w, f.x - y * w + x * l, f.y + x * w + y * l, f.x + y * w + x * l, f.y - x * w + y * l, f.x + y * w, f.y - x * w];
        aims.poly(bar(long)).fill({ color, alpha: 0.1 }).poly(bar(long * k)).fill({ color, alpha: look });
      } else if (s.type === 'beam') {
        const w = s.width / 2, long = reach(f.x, f.y, a, s.range), bar = (h) => [f.x - y * h, f.y + x * h, f.x - y * h + x * long, f.y + x * h + y * long, f.x + y * h + x * long, f.y - x * h + y * long, f.x + y * h, f.y - x * h];
        aims.poly(bar(w)).fill({ color, alpha: 0.1 }).poly(bar(w * k)).fill({ color, alpha: look });
      } else if (s.type === 'arc') {
        const half = s.angle * Math.PI / 360, fan = (r) => aims.moveTo(f.x, f.y).arc(f.x, f.y, r, a - half, a + half).lineTo(f.x, f.y);
        fan(s.range).fill({ color, alpha: 0.1 }); fan(s.range * k).fill({ color, alpha: look });
      } else continue;
      drawn = true;
    }
  };
  return { spawnMode, stepFoes, drawAims };
}
