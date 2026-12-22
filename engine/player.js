// Người chơi: chiêu trên phím, linh lực, lướt, di chuyển.
import { settings } from './settings.js';
import { EDGE, TOP, clamp } from './util.js';

export function makePlayer(c) {
  const { PIXI, art, content, hero, sheet, game, keys, mouse, origin, show, api, perform, factor, stopped, paceOf, tickUnit, rush, makeUnit, layout, unstick, W, H, BOTTOM } = c;
  const { RULES, SKILLS, LOADOUT, EFFECTS } = c.data;

  /** Bậc thuần thục 0 tới 4 của một công pháp, tính như game. Chỉ đọc. Chưa từng luyện thì là bậc 0. */
  const tierOf = (item) => {
    const k = hero.kinhMach ?? {}, worn = k.wornYears?.[item] ?? 0, known = worn > 0 || k.manh?.some((m) => m.item === item);
    const done = k.mastery?.[item] ?? (known ? 1 : 0); // luyện xong thì game xóa mục này
    return done < 1 ? Math.min(2, Math.floor(done * 3)) : worn >= 500 ? 4 : 3;
  };
  // Gộp số liệu món gốc với phần ghi trong skills.js của từng hệ
  const LABEL = { mouse: 'Chuột trái' };
  const skills = c.tran ? c.tran.heroSkills : Object.entries(LOADOUT).map(([key, id]) => {
    const def = SKILLS[id], src = def.item ? content.items.get(def.item)?.chieu ?? {} : {};
    const known = (src.effects ?? []).filter((e) => EFFECTS[e.kind]).map((e) => ({ kind: e.kind, seconds: (e.turns ?? 1) * RULES.turn, ratio: e.ratio, chance: e.chance ?? 1 }));
    const name = def.name ?? src.ten ?? id;
    const atk = { name, power: def.power ?? src.uy ?? 1, pace: def.pace ?? paceOf(def.cooldown), effects: def.effects ?? known, stun: def.stun ?? src.controlChance, color: def.color, look: def.look };
    return { id, key, def, atk, shape: def.shape, base: atk, tier: undefined, label: LABEL[key] ?? key.replace(/^(Digit|Key)/, ''), name };
  });
  /** Áp bậc vào các chiêu có bảng tiers. Bản dev chọn được bậc thử (settings.tier). */
  const applyTiers = () => {
    for (const s of skills) {
      if (!s.def.tiers) continue;
      const tier = settings.tier !== null ? settings.tier : tierOf(s.def.mastery ?? s.def.item), t = s.def.tiers[tier];
      s.tier = tier; s.shape = { ...s.def.shape, ...t.shape };
      s.atk = { ...s.base, tier, power: s.base.power * (t.scale ?? 1), stun: t.stun ?? s.base.stun, effects: t.effects ?? s.base.effects, look: { ...s.base.look, ...t.look } };
    }
  };
  applyTiers();
  const costOf = (s) => (c.tran ? s.cost : s.def.cost * sheet.spiritPerTurn);
  const useSkill = (i) => {
    if (c.tran) { c.tran.use(i); return; }
    const { me } = game;
    const s = skills[i];
    if (me.cds[i] > 0 || stopped(me) || me.charge || (!game.mode.training && me.spirit < costOf(s))) return;
    if (!game.mode.training) me.spirit -= costOf(s);
    me.cds[i] = game.mode.training ? Math.min(0.4, s.def.cooldown) : s.def.cooldown;
    perform(me, s.atk, s.shape, `${origin('SKILLS', s.id)}, chiêu ${s.id}`);
  };
  const dash = () => {
    const { me } = game;
    if (me.dashCd > 0 || stopped(me) || me.charge) return;
    let [x, y] = moveDir();
    if (!x && !y) { const a = api.aim(me); x = Math.cos(a); y = Math.sin(a); }
    me.dash = RULES.dash.time; me.dashX = x; me.dashY = y; me.safe = RULES.dash.safe; me.dashCd = me.dashEvery;
    show('dash', { x: me.x, y: me.y, angle: Math.atan2(y, x), color: 0x6b6558, size: me.r });
  };
  const moveDir = () => {
    const x = (keys.has('KeyD') || keys.has('ArrowRight')) - (keys.has('KeyA') || keys.has('ArrowLeft'));
    const y = (keys.has('KeyS') || keys.has('ArrowDown')) - (keys.has('KeyW') || keys.has('ArrowUp'));
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };

  const mix = ([a, b]) => a + (b - a) * speedK;
  const speedK = clamp(sheet.speed / 150, 0, 1);
  const resetHero = () => {
    applyTiers();
    if (game.me) game.me.node.destroy({ children: true });
    game.me = makeUnit(art.hero, 128, {
      hero: true, r: 20, maxHp: sheet.maxHp, hp: sheet.maxHp, power: sheet.spellPower, guard: sheet.guard ?? 0,
      spirit: sheet.spiritPerTurn * RULES.spiritTurns, spiritMax: sheet.spiritPerTurn * RULES.spiritTurns,
      run: mix(RULES.walk), dashCd: 0, dashEvery: mix(RULES.dash.every), dash: 0, safe: 0, cds: skills.map(() => 0),
      ...c.tran?.heroStats(),
    });
    const ring = new PIXI.Graphics(); ring.ellipse(0, 54, 34, 11).stroke({ color: 0x9b1c1c, width: 3, alpha: 0.75 }); game.me.node.addChildAt(ring, 1);
    game.me.x = W / 2; game.me.y = (TOP + BOTTOM) / 2;
    layout();
  };

  const stepHero = (dt) => {
    const { me } = game;
    tickUnit(me, dt);
    if (!c.tran) me.spirit = Math.min(me.spiritMax, me.spirit + sheet.spiritPerTurn / RULES.turn * dt);
    me.dashCd = Math.max(0, me.dashCd - dt);
    for (let i = 0; i < me.cds.length; i++) me.cds[i] = Math.max(0, me.cds[i] - dt);
    me.moving = false;
    if (me.hp > 0 && !stopped(me)) {
      let mx = 0, my = 0, v = me.run * factor(me, 'speed');
      if (me.charge) { rush(me, dt); v = 0;
      } else if (me.dash > 0) { me.dash -= dt; mx = me.dashX; my = me.dashY; v = RULES.dash.speed; }
      else { [mx, my] = moveDir(); for (let i = 0; i < skills.length; i++) if (skills[i].key === 'mouse' ? mouse.down : keys.has(skills[i].key)) useSkill(i); }
      me.moving = !!(mx || my); me.goX = me.dash > 0 ? 0 : mx * v; me.goY = me.dash > 0 ? 0 : my * v; // địch bắn đón theo hướng chạy
      me.x = clamp(me.x + mx * v * dt, EDGE, W - EDGE); me.y = clamp(me.y + my * v * dt, TOP, BOTTOM);
      unstick(me);
      me.face = mouse.x >= me.x ? 1 : -1; me.lean = mx;
    }
  };
  return { skills, applyTiers, costOf, useSkill, dash, resetHero, stepHero };
}
