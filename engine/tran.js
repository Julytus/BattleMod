// Trận thật: sân chỉ quyết định trúng ai và lúc nào, còn mỗi đòn trúng, hiệu ứng, linh lực, hồi chiêu do luật gốc của game tính trên s (bản riêng của trận).
// Hết trận thì ghi s về kiếp đang chơi, màn kết quả của game lo thưởng, thương thế, tử trận như thường.
import { settings, saveSettings } from './settings.js';
import { EDGE, TOP, clamp, el, fmt, keyName, rand } from './util.js';

const RESULT = { thang: 'Thắng', thua: 'Bại trận', bo_chay: 'Đã thoát', enemy_fled: 'Địch bỏ chạy', het_hiep: 'Hết hiệp' };

export function makeTran(c) {
  const link = c.hooks.tran;
  if (!link) return { tran: null };
  const { tt, content, core, hero, PIXI, art, urlOf, game, hud, undo, picture, load, float, sfx, look, makeUnit, freeSpot, die, keys, mouse, W, BOTTOM } = c;
  const { TRAN, TRAN_FOE } = c.data, { glyphOf, styleOf, picturesOf, scopeOf, isWide, isDirect, heroForm, foeForm, directLook, makeAtk } = c.data.makeForm(tt, c.data);
  const lib = (n) => tt.src[`core/combat/${n}`];
  const dmg = lib('damage'), turn = lib('turn'), act = lib('actions'), perks = lib('perks'), board = lib('formationBattle'), rage = lib('intentBranch'), pets = lib('familiarBattle'), trait = lib('trait');
  const demon = lib('demonBattle'), aura = lib('familiarPassive'), round1 = lib('tables').lam1, combatArt = tt.src['hud/art/combatArt'];
  const konst = (name, other) => { for (const m of Object.values(tt.src)) if (m && name in m) return m[name]; return core[name] ?? other; };
  const FLEE_HP = konst('ENEMY_FLEE_HP_BELOW', 0.25), FLEE_SPEED = konst('ENEMY_FLEE_SPEED_RATIO', 0.7), BACKLASH = konst('BACKLASH_HP_RATIO', 0.05);
  const CAP = konst('HIEP_TOI_DA', 30), SIEGE_CAP = konst('SIEGE_MAX_ROUNDS', 100);

  const s = link.state;
  delete s.fx; s.luot = 'ta';
  const cap = s.req.siegeLock ? SIEGE_CAP : CAP;
  const alive = (st) => st.khiHuyet > 0, shieldOf = (st) => (st.hoThuan ?? 0) + (st.thuanPhu ?? 0);
  const units = new Map(); // người trong s → hình trên sân
  let clock = s.arena?.clock ?? 0, locked = !!s.arena?.locked, over = false, basicAt = 0, gapAt = 0, punches = 0;

  // --- hình ---
  const textures = new Map();
  const picOf = (st) => {
    try {
      const pet = st.familiarId && !st.ownerNpc && (hero.familiars ?? tt.state().run.familiars ?? []).find?.((f) => f.id === st.familiarId);
      return (pet && combatArt.familiarPortrait(content, pet)) || combatArt.enemyPortrait(content, st, '');
    } catch { return undefined; }
  };
  const textureOf = (st) => {
    if (board.isEye(st)) return Promise.resolve(null);
    const url = picOf(st);
    if (!url) return Promise.resolve(null);
    if (!textures.has(url)) textures.set(url, load(url).catch(() => null));
    return textures.get(url);
  };
  const kit = c.data.makeKit(tt, c.data, s.ta.chieu), { iconOf, skillNote } = kit;

  // --- người trên sân ---
  const speedOf = (st) => TRAN.walk[0] + (TRAN.walk[1] - TRAN.walk[0]) * clamp(((st.toc ?? 0) / Math.max(1, s.ta.toc) - 0.5) / 1, 0, 1);
  const addUnit = (st, ally, i = 0) => {
    const eye = board.isEye(st), boss = !ally && !eye && st.muc === 'boss' && st === s.dich[0], size = eye ? TRAN.sizes.eye : TRAN.sizes[st.muc] ?? TRAN.sizes.thuong;
    const height = ally && !eye ? Math.min(size.height, 128) : size.height, radius = ally && !eye ? Math.min(size.radius, 34) : size.radius;
    const u = makeUnit(art.hero, height, {
      st, ally, eye, spec: { dummy: eye }, kind: 'tran', bar: !boss, boss, name: st.ten, r: radius, maxHp: st.khiHuyetToiDa, hp: st.khiHuyet, shield: shieldOf(st),
      power: 0, guard: 0, run: speedOf(st), moves: [], queue: [], turn: 0, next: rand(0.4, 1.2), held: 0, target: null,
    });
    const dress = (tex) => { if (tex && !u.gone && !game.closed) { u.body.texture = tex; u.base = height / tex.height; } };
    if (eye) { u.body.texture = art.dot; u.base = height / 32; u.body.tint = 0x6b3fa0; } else textureOf(st).then(dress);
    if (ally) { const g = new PIXI.Graphics(); g.ellipse(0, height * 0.42, radius, 10).stroke({ color: 0x2e6b5a, width: 3, alpha: 0.75 }); u.node.addChildAt(g, 1); }
    const a = ally ? Math.PI * 0.5 + (i % 2 ? 1 : -1) * (0.5 + 0.35 * i) : rand(0, 6.283), far = ally ? 130 : eye ? 330 : rand(430, 620);
    const x = boss ? game.me.x : game.me.x + Math.cos(a) * far, y = boss ? game.me.y - 300 : game.me.y + Math.sin(a) * far * 0.75;
    Object.assign(u, freeSpot(clamp(x, EDGE + 40, W - EDGE - 40), clamp(y, TOP + 60, BOTTOM - 20)));
    if (boss) game.chief = u;
    units.set(st, u); (ally ? game.allies : game.foes).push(u);
    return u;
  };
  const dropUnit = (u) => { if (!u.gone) { u.gone = true; u.node.destroy({ children: true }); } };

  /** Đọc lại s sau mỗi lần gọi luật: hiện số, thuẫn, khống chế, người mới tới, người ngã. quiet: đầu hiệp, thuẫn hết hạn thì không báo. */
  const sync = (color = 0x2b2b2b, quiet = false) => {
    dmg.kiemTraKetThuc(s);
    for (const st of [s.ta, ...s.dongMinh, ...s.dich]) {
      let u = units.get(st);
      if (u?.gone && alive(st)) { units.delete(st); u = undefined; } // vừa sống lại
      if (!u) { if (alive(st)) addUnit(st, s.dongMinh.includes(st)); continue; }
      if (u.gone) continue;
      const lost = u.hp - st.khiHuyet, shield = shieldOf(st), block = (u.shield ?? 0) - shield, y = u.y - (u.bar ? u.height * 0.64 + 12 : u.height * 0.3);
      if (lost > 0) {
        if (!(u.trailT > 0)) u.trail = u.hp;
        u.seen = c.SHOW; u.trailT = c.TRAIL; u.flash = 0.12;
        float(u.x, y, fmt(Math.max(1, lost)), u.hero ? 0x9b1c1c : color, u.hero ? 24 : 21);
        if (u.hero) { game.shake = Math.min(10, game.shake + 5); sfx('combat-hit'); }
      } else if (lost < 0) { float(u.x, y, `+${fmt(-lost)}`, 0x2e6b5a, 21); sfx('combat-heal', 200); }
      if (!quiet && block > 0) { sfx('combat-block'); if (lost <= 0) { float(u.x, y, `Thuẫn −${fmt(block)}`, 0xa07a1c, 17); u.seen = c.SHOW; } }
      if (block < 0) { float(u.x, y - 16, `Thuẫn +${fmt(-block)}`, 0xa07a1c, 17); sfx('combat-shield', 200); }
      u.hp = st.khiHuyet; u.maxHp = st.khiHuyetToiDa; u.shield = shield;
      if (!alive(st)) { die(u); continue; }
      if (!u.eye && !u.held && (st.khongChe === 'mat_luot' || st.khongChe === 'bo_luot')) hold(u, (1 + (st.matLuotThem ?? 0)) * (u.hero ? TRAN.stunHero : TRAN.stunFoe), st.frozen);
    }
    for (const u of units.values()) if (!u.hero && !u.gone && !s.dich.includes(u.st) && !s.dongMinh.includes(u.st)) dropUnit(u); // thu hồi về
  };
  const hold = (u, seconds, frozen) => { u.immune = 0; c.api.addEffect(u, { kind: frozen ? 'freeze' : 'stun', seconds }); u.held = seconds; };

  /** Chạy f mà luật chỉ thấy những người trong keep: chiêu lan và chiêu cả phe chỉ trúng ai đứng trong vùng. */
  const only = (keep, pool, f) => {
    const hidden = pool.filter((st) => alive(st) && !keep.includes(st)).map((st) => [st, st.khiHuyet, st.nga]), formation = s.formation, up = pool.filter((st) => keep.includes(st));
    if (!hidden.length) { f(); return; }
    for (const [st] of hidden) { st.khiHuyet = 0; st.nga = true; }
    try { f(); } finally { for (const [st, hp, down] of hidden) { st.khiHuyet = hp; st.nga = down; } s.formation = formation; }
    pets.syncLink(s); // lúc ẩn, con vắng mặt bị tính là đã ngã nên Linh khế tụt
    if (s.ketThuc === 'thang') s.ketThuc = undefined;
    if (pool === s.dich) for (const st of up) if (!alive(st)) trait.disperseSummons(s, st);
  };

  // --- đòn trúng: mỗi lần ra chiêu chỉ gọi luật một lần, tính cho mọi người trúng trong lúc gom (cast.gather giây, 0 là trong một bước) ---
  // Đã tính rồi thì lần ra chiêu đó đóng lại: ai trúng sau chỉ có hình, không mất máu. Chiêu đơn vì vậy chỉ trúng một người dù đạn xuyên qua nhiều người.
  const pending = new Map();
  const hit = (to, atk, angle) => {
    const { cast } = atk;
    if (over || cast.hit.has(to)) return;
    cast.hit.add(to);
    if (!cast.closed) {
      if (!pending.has(cast)) { pending.set(cast, []); cast.due = game.time + (cast.gather ?? 0); }
      pending.get(cast).push(to);
    }
    look(atk, 'hit', { x: to.x, y: to.y, angle, size: to.r, thing: to });
  };
  const flush = () => {
    for (const [cast, list] of pending) {
      if (game.time < cast.due && !s.ketThuc) continue; // còn đang gom
      pending.delete(cast); cast.closed = true;
      const { u } = cast, at = cast.at ?? u, near = list.filter((t) => t.hp > 0).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y));
      if (s.ketThuc || !near.length || !alive(u.st)) continue;
      const { id } = cast.skill, ready = u.st.hoi[id];
      if (!u.hero && !u.ally) count.hit++;
      cast.land(near[0].st, near.map((t) => t.st));
      if (ready !== undefined && u.st.hoi[id] > ready) u.st.hoi[id] = ready; // luật tính hồi từ lúc trúng, sân tính từ lúc ra chiêu
      sync(cast.color);
    }
  };

  /** Hình của chiêu không cần ngắm: hiện trên người ra chiêu và những đồng đội được hưởng. Trả về màu của chiêu. */
  const showDirect = (u, skill) => {
    const shown = directLook(u, skill), side = (u.hero || u.ally ? [game.me, ...game.allies] : game.foes).filter((x) => x.hp > 0 && !x.eye), scope = scopeOf(skill);
    const on = scope === 'allies' ? side : scope === 'weakest' ? [side.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a), u)] : [u];
    if (skill.dang === 'thu') for (const x of on) x.wall = shown.color; // vòng thuẫn quanh thân giữ màu này tới khi hết thuẫn
    look(shown, 'cast', { x: u.x, y: u.y, angle: 0, size: 90, from: u, on });
    return shown.color;
  };

  // --- người chơi ---
  const itemOf = (id) => content.items.get(id);
  let basic;
  const basicSkill = { id: 'quyen', key: 'mouse', basic: true, cost: 0, def: { icon: 'quyen' } };
  const setBasic = () => {
    basic = kit.basicNow();
    basicSkill.name = basic.name; Object.assign(basicSkill.def, { iconUrl: basic.icon, cooldown: TRAN.turn / basic.form.times });
  };
  setBasic();
  const heroSkills = [
    basicSkill,
    ...s.ta.chieu.map((skill, i) => ({ id: skill.id, key: TRAN.keys[i] ?? 'Esc', skill, name: skill.ten, cost: skill.phi, def: { cooldown: (skill.hoi + 1) * TRAN.turn, iconUrl: glyphOf(skill), icon: styleOf(skill).image } })),
  ];
  for (const k of heroSkills) k.label = keyName(k.key);
  /** Địch gần chuột nhất, dùng cho phù và chiêu không cần ngắm. */
  const aimed = () => game.foes.filter((f) => f.hp > 0).sort((a, b) => Math.hypot(a.x - mouse.x, a.y - mouse.y) - Math.hypot(b.x - mouse.x, b.y - mouse.y))[0]?.st;
  let saidAt = -9, said = '';
  const say = (text) => { if (text === said && game.time - saidAt < 1.2) return; said = text; saidAt = game.time; float(game.me.x, game.me.y - 92, text, 0x6b5a3a, 16); };
  const target = () => { const st = aimed(); if (st) s.mucTieu = st.ma; return st; };

  /** Vì sao lúc này không làm gì được. locked: đã dùng việc tốn cả lượt (bày trận, gọi con ra, chạy hụt), nghỉ tay tới hết hiệp. */
  const busyWhy = () => (c.stopped(game.me) ? 'Đang bị khống chế' : locked ? 'Đã dùng hết lượt, chờ hiệp sau' : '');
  const use = (i) => {
    const { me } = game, k = heroSkills[i];
    if (locked) { if (k && !k.basic && !over) say(busyWhy()); return; }
    if (over || !k || me.hp <= 0 || c.stopped(me) || me.charge || game.time < gapAt) return;
    if (k.basic) {
      if (game.time < basicAt) return;
      if (rage.isExhausted(s, s.ta)) { say('Đang kiệt sức'); return; }
      basicAt = game.time + k.def.cooldown; s.ta.daDanhThuong = true;
      const skill = dmg.quyenCuoc(s.ta), { form } = basic, first = punches++ % form.times === 0, power = skill.uy * (s.ta.rage?.on ? 2 : 1) / form.times;
      const { atk, shape } = makeAtk(me, skill, form, (st) => {
        const own = s.ta.perks; if (!first) s.ta.perks = undefined; // nét của món tính một lần cho cả lượt quyền cước
        try { dmg.raChieu(s, s.ta, { ...skill, uy: power }, st); } finally { if (!first) s.ta.perks = own; }
      });
      c.perform(me, atk, shape, `đánh thường ${basic.name}`); return;
    }
    const { skill } = k, why = act.chanChieu(s, skill);
    if (why) { if (me.cds[i] <= 0) say(why); return; }
    const st = target(), cast = (to) => demon.castPlayerSkill(s, skill, to);
    if (skill.lenh && !st) return;
    gapAt = game.time + TRAN.gap;
    s.ta.linhLuc = round1(s.ta.linhLuc - skill.phi); s.ta.hoi[skill.id] = s.hiep + skill.hoi + 1;
    if (isDirect(skill)) {
      const color = showDirect(me, skill);
      cast(st); sync(color); return;
    }
    const { atk, shape } = makeAtk(me, skill, heroForm(skill), (to, all) => (isWide(skill) ? only(all, s.dich, () => cast(to)) : cast(to)));
    if (shape.at === 'aim') atk.cast.at = c.api.aimPoint(me);
    c.perform(me, atk, shape, `chiêu ${skill.ten}`);
  };

  // --- quái và đồng minh: làm theo kế hoạch của AI gốc ---
  const spiritOf = (st) => (st.linhLucMoiLuot === undefined ? Infinity : st.linhLuc ?? st.linhLucToiDa ?? 0);
  const canCast = (st, k) => (st.hoi[k.id] ?? 0) <= s.hiep && pets.aiOrderOk(s, st, k) && !rage.rageLocked(st, k) && k.phi <= spiritOf(st) + 1e-9;
  const pickSkill = (st, id) => {
    const k = st.chieu.find((x) => x.id === id);
    if (!k) return undefined;
    return canCast(st, k) ? k : k.phi > spiritOf(st) ? st.chieu.filter((x) => x.dang === 'cong' && canCast(st, x)).sort((a, b) => a.phi - b.phi)[0] : undefined; // thiếu linh lực thì ra chiêu rẻ
  };
  const buildMove = (u, step) => {
    const { st } = u;
    let to = dmg.donVi(s, st.yDinhMucTieu);
    if (!turn.nhamDuoc(s, st, to)) to = turn.chonMucTieu(s, st);
    const aim = to && units.get(to);
    if (!aim) return undefined;
    u.target = aim;
    const pool = u.ally ? s.dich : s.dongMinh, power = u.ally ? 1 : TRAN.foePower;
    const move = (skill, form, land, more) => {
      const built = makeAtk(u, skill, form, land), near = form === TRAN_FOE.basic;
      if (near) built.shape.range += u.r;
      return { ...built, range: near ? u.r + aim.r + form.range : form.range, windup: form.windup, hold: form.hold, every: 0.3, aims: form.shape.type !== 'blast', far: form.far ?? (['bolt', 'beam', 'chain'].includes(form.shape.type) || form.shape.at === 'aim'), lead: form.shape.type === 'bolt' ? TRAN.lead / form.shape.speed : 0, ...more };
    };
    const close = Math.hypot(aim.x - u.x, aim.y - u.y) < u.r + aim.r + TRAN_FOE.basic.range * 1.6;
    if (step === 'quyen') return move(dmg.quyenCuoc(st), close ? TRAN_FOE.basic : TRAN_FOE.leap, (t) => { const k = dmg.quyenCuoc(st); dmg.raChieu(s, st, { ...k, uy: k.uy * power }, t); });
    const now = (skill) => () => { const color = showDirect(u, skill); turn.buocAI(s, st, step, to); sync(color); };
    if (step.startsWith('item:')) {
      const thing = st.doDung?.find((g) => `item:${g.id}` === step && g.so > 0);
      if (!thing) return undefined;
      const fake = { id: thing.id, ten: thing.ten, dang: 'cong', he: [thing.he ?? 'vo_sac'] };
      return ['attack', 'control'].includes(thing.kind) ? move(fake, foeForm(fake), (t) => { turn.buocAI(s, st, step, t); }) : move(fake, TRAN_FOE.single, () => {}, { range: 9999, windup: 0.35, aims: false, now: now({ ...fake, ...{ heal: { dang: 'hoi_phuc' }, burst: { lenh: true } }[thing.kind] ?? { dang: 'thu' } }) });
    }
    const skill = pickSkill(st, step);
    if (!skill) return undefined;
    if (isDirect(skill)) return move(skill, TRAN_FOE.single, () => {}, { range: 9999, windup: 0.4, aims: false, now: now(skill) });
    const k = { ...skill, uy: skill.uy * power }, wide = isWide(skill);
    return move(skill, foeForm(skill), (t, all) => {
      if (!wide) dmg.raChieu(s, st, k, t);
      else if (u.ally || all.includes(s.ta)) only(all, pool, () => dmg.raChieu(s, st, k, t));
      else { // người chơi né được mà đồng minh trúng: tính riêng từng người, đúng phần của chiêu
        const part = new Map(dmg.mucTieuChieu(s, st, skill, t));
        for (const x of all) if (alive(x) && !s.ketThuc) dmg.raChieu(s, st, { ...k, scope: 'single', uy: k.uy * (part.get(x) ?? 0.5) }, x);
      }
    }, { begin: () => {
      if (!canCast(st, skill)) return false;
      if (st.linhLucMoiLuot !== undefined) st.linhLuc = round1(spiritOf(st) - skill.phi);
      st.hoi[skill.id] = s.hiep + skill.hoi + 1;
      return true;
    } });
  };
  /** Đòn kế tiếp của u, hoặc undefined nếu hiệp này đã đánh xong. */
  const moveOf = (u) => {
    while (u.queue.length) {
      if (typeof u.queue[0] === 'string') { const m = buildMove(u, u.queue[0]); if (!m) { u.queue.shift(); continue; } u.queue[0] = m; }
      if (u.target?.gone || u.target?.hp <= 0) { u.queue.shift(); continue; }
      return u.queue[0];
    }
    return undefined;
  };
  const count = { planned: 0, done: 0, hit: 0 }; // đòn của địch: định đánh, đã ra, trúng. Để đo độ khó
  const doneMove = (u, move) => { if (!u.ally) count.done++; if (u.queue[0] === move) u.queue.shift(); };

  // --- hiệp ---
  const startHero = () => {
    const n = s.ta;
    if (dmg.startStatusTurn(s, n)) return;
    Object.assign(n, { danLuotNay: false, itemsThisTurn: 0, daDanhThuong: false, phanPheLuotNay: false });
    const risk = turn.tiLePhanPhe(n);
    if (risk > 0 && dmg.rollEffect(s, risk)) {
      n.phanPheLuotNay = true; n.khiHuyet -= Math.min(n.khiHuyet - 1, Math.round(BACKLASH * n.phanPhe * n.khiHuyetToiDa));
      n.khiHuyetThapNhat = Math.min(n.khiHuyetThapNhat, n.khiHuyet); say('Phản phệ!');
    } else n.linhLuc = Math.min(n.linhLucToiDa, round1(n.linhLuc + n.linhLucMoiLuot * board.spiritRegenMult(s, n)));
    rage.rageTurnStart(s, n); aura.attuneTurn(s);
    if (demon.loseControl(s)) { hold(game.me, TRAN.stunHero, false); say('Mất kiểm soát!'); }
  };
  const startUnit = (u) => {
    const { st } = u;
    if (u.gone || u.eye || !alive(st) || s.ketThuc) return;
    if (u.ally) turn.datYDinh(s, st, s.hiep);
    const kept = u.held > 0 ? { khongChe: st.khongChe, frozen: st.frozen } : null; // đang choáng: giữ nguyên tới hết giờ choáng
    if (kept) st.khongChe = undefined;
    const ready = turn.moLuotAI(s, st);
    if (kept) Object.assign(st, kept);
    u.queue = [];
    if (ready !== 'danh' || !alive(st) || s.ketThuc) return;
    if (st.npcId) aura.attuneNpcMaster(s, st);
    if (rage.rageWantsToggle(s, st)) rage.toggleRage(s, st);
    const tired = rage.isExhausted(s, st);
    u.queue = turn.keHoachCua(st).filter((a) => a && (!tired || a.startsWith('item:')));
    if (st.rage?.on && st.rage.extraPunch) { st.rage.extraPunch = false; u.queue.push('quyen'); }
    if (!u.ally) count.planned += u.queue.length;
    u.next = Math.max(u.next, rand(0.15, 0.7));
  };
  const startRound = () => {
    locked = false;
    startHero();
    for (const u of [...game.allies, ...game.foes]) startUnit(u);
    sync(undefined, true);
  };
  const endRound = () => {
    dmg.finishStatusTurn(s.ta); lib('edict').tickEdicts(s, s.ta);
    for (const st of [...s.dongMinh]) if (alive(st) && !board.isEye(st)) { turn.dongLuotAI(s, st); board.tickRaised(s, st); }
    const chief = s.dich[0], ruled = !!s.req.batBuoc || !!s.req.tower || !!s.req.siegeLock || turn.coLuatHieuLuc(s);
    if (alive(chief)) board.enemyRelayFormation(s, chief);
    for (const st of [...s.dich]) if (!s.ketThuc && alive(st) && !board.isEye(st)) turn.dongLuotAI(s, st);
    dmg.kiemTraKetThuc(s);
    if (s.ketThuc) return;
    if (!ruled && !board.trappedSide(s, 'dich') && alive(chief) && chief.khiHuyet < chief.khiHuyetToiDa * FLEE_HP && chief.toc >= s.ta.toc * FLEE_SPEED && !chief.khongChe && dmg.rollEffect(s, chief.escapeChance ?? 0)) {
      s.ketThuc = 'enemy_fled'; dmg.ghi(s, `${chief.ten} quay người tháo chạy.`); return;
    }
    for (const st of s.dich) if (alive(st) && !board.isEye(st) && trait.tryTraitEscape(s, st, ruled || board.trappedSide(s, 'dich', st))) { s.ketThuc = 'enemy_fled'; return; }
    for (const st of s.dich) if (alive(st) && !board.isEye(st)) turn.datYDinh(s, st, s.hiep + 1);
    s.luot = s.diTruoc === 'ta' ? 'dich' : 'ta'; // luật coi như bên đi sau vừa đánh xong
    if (s.hiep >= cap) turn.tiepLuot(s); else turn.kiemTraPhaLuat(s);
    s.luot = 'ta';
    if (s.ketThuc) return;
    s.hiep++; dmg.ghiHiep(s);
  };

  const step = (dt) => {
    if (over) return;
    const { me } = game;
    flush();
    for (const u of [me, ...game.allies, ...game.foes]) {
      if (!(u.held > 0) || (u.held -= dt) > 0) continue;
      u.held = 0;
      for (let n = 0; n < 6 && u.st.khongChe && alive(u.st); n++) dmg.xuLyKhongChe(s, u.st);
    }
    if (!s.ketThuc && (clock += dt) >= TRAN.turn) { clock -= TRAN.turn; endRound(); if (!s.ketThuc) startRound(); else sync(undefined, true); }
    me.spirit = s.ta.linhLuc; me.spiritMax = s.ta.linhLucToiDa;
    heroSkills.forEach((k, i) => { me.cds[i] = k.basic ? Math.max(0, basicAt - game.time) : Math.max(0, ((s.ta.hoi[k.id] ?? 0) - s.hiep) * TRAN.turn - clock); });
    s.arena = { clock, locked }; // để vào lại trận dở thì hiệp chạy tiếp, không tính đầu hiệp hai lần
    if (s.ketThuc) end();
  };
  const end = () => {
    if (over) return;
    over = true; delete s.arena; game.playing = false; keys.clear(); mouse.down = false;
    const won = s.ketThuc === 'thang' || s.ketThuc === 'enemy_fled';
    sfx(won ? 'combat-win' : 'combat-lose');
    hud.append(el('div', 'dt-end', RESULT[s.ketThuc] ?? 'Hết trận'));
    const t = setTimeout(() => link.finish(s), 1200);
    undo.push(() => clearTimeout(t));
  };

  const begin = () => {
    game.me.st = s.ta; units.set(s.ta, game.me);
    s.dongMinh.forEach((st, i) => { if (alive(st)) addUnit(st, true, i); });
    s.dich.forEach((st) => { if (alive(st)) addUnit(st, false); });
    if (!s.daGiaoChien) {
      s.daGiaoChien = true; dmg.ghiHiep(s);
      perks.firePerksSide(s, 'ta', 'battleStart'); perks.firePerksSide(s, 'dich', 'battleStart'); perks.flushPerks(s);
    }
    sync(undefined, true);
    if (!s.arena) startRound(); // có s.arena: vào lại giữa hiệp, địch đánh tiếp từ hiệp sau
  };

  // --- túi và thủ đoạn ---
  const bag = () => Object.entries(s.ta.tui).filter(([id, n]) => n > 0 && itemOf(id)?.tran && !itemOf(id).tran.bo_chay).map(([id, n]) => ({ id, n, item: itemOf(id) }));
  const rank = ({ item: { tran: t } }) => (t.khi_huyet ? 0 : t.linh_luc ? 1 : t.thuan ? 2 : t.bao_phat ? 3 : 4);
  const gain = ({ item, id }) => { if (rank({ item }) > 1) return 0; try { const r = act.estimatePillRestore({ ...s.ta, khiHuyet: 1, linhLuc: 0 }, item); return rank({ item }) ? r.linhLuc : r.khiHuyet; } catch { return s.ta.tui[id]; } };
  const QUOTA = [2, 1, 1, 1, 1]; // phím nhanh: hai món hồi khí huyết, rồi mỗi loại một món, còn trống thì lấp tiếp
  let quick = [...settings.quick]; // chỗ người chơi đã chọn từ trận trước
  /** Giữ nguyên phím của món còn trong túi, món hết thì món khác thế vào. */
  const fillQuick = () => {
    const keep = quick.map((id) => (s.ta.tui[id] > 0 ? id : undefined)), all = bag().map((b) => ({ ...b, k: rank(b), v: gain(b) })).sort((a, b) => a.k - b.k || b.v - a.v);
    const used = (k) => keep.filter((id) => id && rank({ item: itemOf(id) }) === k).length;
    for (const full of [false, true]) for (const b of all) {
      let at = keep.indexOf(undefined); if (at < 0) at = keep.length;
      if (at < TRAN.bagKeys.length && !keep.includes(b.id) && (full || used(b.k) < QUOTA[b.k])) keep[at] = b.id;
    }
    quick = keep;
  };
  const command = (a, done) => {
    target();
    const why = (a.loai !== 'nhan_thua' && busyWhy()) || act.hanhDong(s, content, a, undefined);
    if (why) { say(why); return why; }
    if (a.loai === 'bao_no') game.me.hp = s.ta.khiHuyet; // khí huyết tối đa đổi, không phải trúng đòn hay hồi máu
    if (done) say(done);
    sync(); if (s.ketThuc) end();
    return undefined;
  };
  const useItem = (id) => {
    if (over) return;
    const item = itemOf(id), why = busyWhy() ? busyWhy() : item.loai !== 'phu_luc' && act.pillWasted(s.ta, item) ? 'Đang đầy, chưa cần uống' : '';
    if (why) say(why); else command({ loai: 'dan', item: id }, item.ten);
  };
  /** Bỏ chạy: thử trên bản sao, vì luật gốc cho địch đánh ngay một lượt khi trượt. Ở sân thì chỉ lấy phần giá phải trả. */
  const flee = (a) => {
    if (busyWhy()) { say(busyWhy()); return undefined; }
    const copy = structuredClone({ ...s, nhatKy: [] }), why = act.hanhDong(copy, content, a, undefined);
    if (why) { say(why); return why; }
    s.rng = copy.rng;
    const gone = copy.ketThuc === 'bo_chay';
    for (const k of ['tui', 'tieuHao', 'nemMat', 'linhThachMat', ...(gone ? ['thoNguyenMat', 'conSong', 'thuongTheThem'] : [])]) s.ta[k] = copy.ta[k];
    s.nhatKy.push(...copy.nhatKy.slice(0, 1));
    if (gone) { s.ketThuc = 'bo_chay'; end(); } else {
      if (a.loai === 'dan') s.ta.linhLuc = Math.max(0, round1(s.ta.linhLuc - act.unitTalismanCost(itemOf(a.item), s.ta)));
      locked = true; say('Không thoát được!');
    }
    return undefined;
  };
  // --- thủ đoạn có ô riêng ---
  let askedAt = -9; // giây thật, vì lúc tạm dừng game.time đứng yên
  const burnYears = () => act.giaThieuDot(s.ta), trickKey = (id) => keyName(specials.find((k) => k.id === id).key);
  const roundsLeft = (at) => Math.max(0, ((at ?? 0) - s.hiep) * TRAN.turn - clock);
  /** Đốt thọ nguyên không lấy lại được nên phải bấm hai lần. */
  const burn = () => {
    const why = busyWhy() || act.chanThieuDot(s), now = performance.now() / 1000;
    if (why) { say(why); return; }
    if (now - askedAt > TRAN.sure) { askedAt = now; say(`Đốt ${burnYears()} năm thọ? Bấm ${trickKey('thieu_dot')} lần nữa`); return; }
    askedAt = -9; command({ loai: 'thieu_dot' }, 'Thiêu đốt thọ nguyên!');
  };
  const specials = [
    ...(s.ta.rage ? [{ ...TRAN.tricks.bao_no, id: 'bao_no', name: 'Bạo nộ', use: () => command({ loai: 'bao_no' }), state: () => {
      const left = s.ta.rage.on ? 0 : roundsLeft(s.ta.hoi.bao_no), why = busyWhy() || rage.rageBlock(s, s.ta);
      return { left, on: s.ta.rage.on, why, kind: left ? 'cool' : why ? 'lock' : '' };
    } }] : []),
    { ...TRAN.tricks.thieu_dot, id: 'thieu_dot', name: 'Thiêu đốt thọ nguyên: linh lực đầy, đòn nặng hơn', use: burn, state: () => {
      const years = burnYears(), why = busyWhy() || act.chanThieuDot(s);
      return { left: 0, on: (s.ta.bocPhatDen ?? 0) >= s.hiep, ask: performance.now() / 1000 - askedAt < TRAN.sure, why, kind: why ? 'lock' : '', cost: years === undefined ? 'hết' : `${years} năm` };
    } },
  ].map((k) => ({ ...k, label: keyName(k.key) }));

  // --- phím của chiêu và thủ đoạn: người chơi tự gán, nhớ theo chiêu ---
  const binds = [...heroSkills.filter((k) => !k.basic), ...specials];
  kit.dealKeys(binds);
  /** Ô chiêu thứ i đang ra sao: cool là đang hồi, lack là thiếu linh lực, lock là bị khóa vì lý do khác. */
  const slotState = (i) => {
    const k = heroSkills[i], left = game.me.cds[i];
    if (k.basic) return { left: 0, kind: busyWhy() || rage.isExhausted(s, s.ta) ? 'lock' : '' };
    if (left > 0) return { left, kind: 'cool' };
    if (s.ta.linhLuc + 1e-9 < k.cost) return { left: 0, kind: 'lack' };
    return { left: 0, kind: busyWhy() || act.chanChieu(s, k.skill) ? 'lock' : '' };
  };

  const pct = (v) => `${Math.round(v * 100)}%`;
  /** Các cách rời trận, rẻ nhất lên đầu, cách phải đốt thọ nguyên xuống cuối. */
  const leave = () => {
    const why = act.escapeBlock(s), busy = busyWhy(), list = [];
    if (turn.coLuatHieuLuc(s)) list.push({ name: 'Nhận thua', note: 'Trận có luật: dừng ngay, tính là thua', side: '100%', run: () => command({ loai: 'nhan_thua' }) });
    if (why) return { why, list };
    const cost = act.giaBoChay(s), greed = act.escapeGreed(s), stones = s.ta.linhThach - s.ta.linhThachMat;
    if (greed === 'all' && stones >= cost.linhThach) list.push({ name: `Ném ${fmt(cost.linhThach)} linh thạch`, note: `Đang có ${fmt(stones)}`, side: pct(act.tiLeThoatNem(s, { linhThach: cost.linhThach }, content)), why: busy, run: () => flee({ loai: 'bo_chay', gia: 'nem_do' }) });
    for (const [id, n] of Object.entries(s.ta.tui)) if (n > 0 && itemOf(id)?.tran?.bo_chay) list.push({ icon: iconOf(id), name: `${itemOf(id).ten} ×${n}`, note: 'Tốn một tờ phù', side: pct(act.talismanEscapeChance(s, itemOf(id))), why: busy || act.chanDungDo(s, itemOf(id)), run: () => flee({ loai: 'dan', item: id }) });
    if (greed !== 'none') {
      const things = Object.entries(s.ta.tui).filter(([id, n]) => n > 0 && itemOf(id)?.gia > 0).map(([id, n]) => { const so = Math.min(n, act.soNemBoChay(itemOf(id), cost.linhThach)); return { id, so, rate: act.tiLeThoatNem(s, { items: { [id]: so } }, content), worth: so * itemOf(id).gia }; });
      for (const t of things.sort((a, b) => b.rate - a.rate || a.worth - b.worth).slice(0, 3)) list.push({ icon: iconOf(t.id), name: `Ném ${itemOf(t.id).ten} ×${t.so}`, note: 'Mất luôn đồ đã ném', side: pct(t.rate), why: busy, run: () => flee({ loai: 'bo_chay', gia: 'nem_do', nem: { items: { [t.id]: t.so } } }) });
    }
    list.push({ name: 'Huyết độn', note: `Đốt ${cost.nam} năm thọ, thêm thương thế`, side: '100%', why: busy, ask: `Chắc chắn? Bấm lần nữa để đốt ${cost.nam} năm thọ`, run: () => flee({ loai: 'bo_chay', gia: 'huyet_don' }) });
    return { list };
  };
  /** Bày trận bàn. Luật gốc kết lượt luôn sau khi bày, nên ở đây gọi thẳng phần bày. */
  const placeBoard = (id) => {
    const why = busyWhy() || act.formationBlock(s, content, id);
    if (why) { say(why); return why; }
    const item = itemOf(id), { kieu } = item.tran_phap, evil = ['cau_hon', 'huyet_te'].includes(kieu);
    s.ta.tui[id]--; s.ta.tieuHao[id] = (s.ta.tieuHao[id] ?? 0) + 1;
    board.raiseFormation(s, 'ta', { item: id, ten: item.ten, kind: kieu, grade: tt.src['core/character/pham'].phamSo(item), locked: true, ...(kieu === 'ngu_hanh' && item.he?.[0] ? { he: item.he[0] } : {}) });
    if (evil) s.evilFormations = (s.evilFormations ?? 0) + 1;
    locked = true; say(`Bày ${item.ten}`); sync();
    return undefined;
  };
  const callBack = (f) => { const why = busyWhy() || pets.redeployFamiliar(s, f.familiarId); if (why) say(why); else { locked = true; sync(); } };
  const effectOf = (item) => { try { return tt.src['core/character/describe'].moTaVatTran(item, undefined, true).join(' · '); } catch { return item.mo_ta ?? ''; } };
  const formationLines = konst('formationEffectLines');
  const boardNote = (item) => { try { return formationLines(item.tran_phap.kieu)[0]; } catch { return item.mo_ta ?? ''; } };
  /** Đồ cho bảng tạm dừng (engine/tran_menu.js). Mỗi mục: tên, công dụng, vì sao chưa dùng được, và việc chạy khi bấm. */
  const lists = {
    summary: () => `Hiệp ${s.hiep}/${cap} · Khí huyết ${fmt(s.ta.khiHuyet)}/${fmt(s.ta.khiHuyetToiDa)} · Linh lực ${s.ta.linhLuc.toFixed(1)}/${fmt(s.ta.linhLucToiDa)} · Đan phù đã dùng hiệp này: ${s.ta.itemsThisTurn ?? 0}/${konst('ITEMS_PER_TURN', 2)}`,
    bag: () => {
      const groups = [['Hồi phục', []], ['Hộ thân, tăng lực', []], ['Công kích, khống chế', []]];
      for (const b of bag().map((x) => ({ ...x, k: rank(x), v: gain(x) })).sort((a, z) => a.k - z.k || z.v - a.v)) {
        const { item, id, n, k } = b, at = quick.indexOf(id);
        groups[k < 2 || item.tran.chieu?.dang === 'hoi_phuc' ? 0 : k < 4 || item.tran.chieu?.dang === 'thu' ? 1 : 2][1].push({
          id, icon: iconOf(id), name: item.ten, side: `×${n}`, tag: at < 0 ? '' : TRAN.bagKeys[at].slice(3), note: effectOf(item),
          why: busyWhy() || act.chanDungDo(s, item) || (item.loai !== 'phu_luc' && act.pillWasted(s.ta, item) ? 'Đang đầy, chưa cần uống' : ''), run: () => useItem(id),
        });
      }
      return groups;
    },
    tricks: () => {
      const years = burnYears(), spare = heroSkills.flatMap((k, i) => (k.key === 'Esc' ? [{ icon: k.def.iconUrl, name: k.name, side: `${k.cost} linh lực`, why: busyWhy() || act.chanChieu(s, k.skill), run: () => use(i) }] : []));
      const self = [
        ...(s.ta.rage ? [{ name: s.ta.rage.on ? 'Thu Bạo nộ' : 'Bạo nộ', tag: trickKey('bao_no'), note: s.ta.rage.on ? 'Dùng lại được các chiêu bị khóa' : 'Quyền cước mạnh gấp đôi, tốn linh lực mỗi hiệp, khóa một số chiêu', why: busyWhy() || rage.rageBlock(s, s.ta), run: () => command({ loai: 'bao_no' }) }] : []),
        { name: 'Thiêu đốt thọ nguyên', tag: trickKey('thieu_dot'), note: 'Linh lực đầy, đòn nặng hơn trong vài hiệp', side: years === undefined ? '' : `${years} năm`, why: busyWhy() || act.chanThieuDot(s), ask: `Chắc chắn? Bấm lần nữa để đốt ${years} năm thọ`, run: () => command({ loai: 'thieu_dot' }) },
      ];
      const pack = (s.familiars ?? []).flatMap((f) => {
        const st = s.dongMinh.find((x) => x.familiarId === f.familiarId), hp = (x) => `${fmt(x.khiHuyet)}/${fmt(x.khiHuyetToiDa)}`;
        if (f.state === 'field' && st) return [{ name: `Thu ${f.name} về`, note: 'Không tốn lượt', side: hp(st), why: busyWhy() || pets.recallBlock(s, f), run: () => command({ loai: 'thu_hoi', id: f.familiarId }) }];
        return f.state === 'recalled' ? [{ name: `Gọi ${f.name} ra`, note: 'Tốn hết lượt này', side: hp(f.unit), why: busyWhy() || pets.redeployBlock(s, f), run: () => callBack(f) }] : [];
      });
      const boards = Object.entries(s.ta.tui).filter(([id, n]) => n > 0 && itemOf(id)?.loai === 'tran_ban').map(([id, n]) => ({ icon: iconOf(id), name: `Bày ${itemOf(id).ten}`, side: `×${n}`, note: boardNote(itemOf(id)), why: busyWhy() || act.formationBlock(s, content, id), run: () => placeBoard(id) }));
      return [['Chiêu chưa có phím', spare], ['Bản thân', self], ['Ngự linh', pack], ['Trận bàn', boards, 'Tốn hết lượt này']];
    },
    leave,
    /** Cách đánh thường. on: đang dùng. */
    basics: () => kit.basics.map((b) => ({ icon: b.icon ?? urlOf('quyen'), name: b.name, note: b.form.note, side: `${b.form.times} đòn/hiệp`, on: b === basic, run: () => { kit.pickBasic(b.id); setBasic(); } })),
    skills: () => {
      const rows = binds.map((k, i) => ({ at: i, icon: k.def?.iconUrl ?? urlOf(k.def?.icon ?? k.icon), name: k.name.split(':')[0], key: k.label, off: k.key === 'Esc', note: k.skill ? skillNote(k.skill) : k.name.split(': ')[1] ?? '' }));
      return [['Chiêu của công pháp, pháp khí', rows.filter((r) => binds[r.at].skill)], ['Thủ đoạn', rows.filter((r) => !binds[r.at].skill)]];
    },
  };
  /** Gán phím nhanh cho một món; món đang giữ phím đó đổi chỗ sang phím cũ. Trả danh sách để lưu. */
  const setQuick = (slot, id) => {
    const from = quick.indexOf(id), old = quick[slot];
    quick[slot] = id; if (from >= 0 && from !== slot) quick[from] = old;
    drawInfo(); return [...quick];
  };

  // --- bảng thông tin riêng ---
  const items = el('div', 'dt-items'), log = el('div', 'dt-log');
  hud.append(items, log);
  // khung ngự linh và đồng minh, hud.js đặt dưới thanh của người chơi
  const petBox = el('div', 'dt-pets'), petRows = new Map();
  const petRow = (id) => {
    const b = el('div', 'dt-pet'), name = el('b'), hp = el('i'), text = el('small'), btn = el('button');
    btn.onclick = () => petRows.get(id).act?.();
    b.append(name, hp, text, btn); petBox.append(b);
    const row = { b, name, hp, text, btn, act: null }; petRows.set(id, row); return row;
  };
  const drawPets = () => {
    const mine = new Set((s.familiars ?? []).map((f) => f.familiarId)), seen = new Set();
    const put = (id, name, st, note, label, f) => {
      const r = petRows.get(id) ?? petRow(id), k = st && !note ? clamp(st.khiHuyet / st.khiHuyetToiDa, 0, 1) : 0, set = (e, t) => { if (e.textContent !== t) e.textContent = t; };
      seen.add(id); set(r.name, name); set(r.text, note || `${fmt(st.khiHuyet)} / ${fmt(st.khiHuyetToiDa)}`); set(r.btn, label ?? ''); r.btn.hidden = !label; r.act = f;
      r.hp.style.setProperty('--k', k); r.b.classList.toggle('low', k > 0 && k < 0.3); r.b.classList.toggle('off', !!note);
    };
    for (const f of s.familiars ?? []) {
      const st = s.dongMinh.find((x) => x.familiarId === f.familiarId);
      if (f.state === 'field' && st && alive(st)) put(f.familiarId, f.name, st, '', 'Thu', () => command({ loai: 'thu_hoi', id: f.familiarId }));
      else put(f.familiarId, f.name, st, f.state === 'recalled' ? 'đã thu về' : f.state === 'inside' ? 'đang nhập thi' : 'đã ngã', f.state === 'recalled' ? 'Gọi' : undefined, () => callBack(f));
    }
    for (const st of s.dongMinh) if (!mine.has(st.familiarId) && !board.isEye(st)) put(st.ma ?? st.ten, st.ten, st, alive(st) ? '' : 'đã ngã');
    for (const [id, r] of petRows) if (!seen.has(id)) { r.b.remove(); petRows.delete(id); }
  };
  let shownStock = '', shownItems = '', shownLog = '';
  const drawInfo = () => {
    drawPets();
    const stock = JSON.stringify(s.ta.tui);
    if (stock !== shownStock) { shownStock = stock; fillQuick(); }
    const text = quick.flatMap((id, i) => (id ? [`${TRAN.bagKeys[i].slice(3)} ${itemOf(id).ten} ×${s.ta.tui[id]}`] : []));
    const lines = s.nhatKy.slice(-12).filter((l) => l.charCodeAt(0) > 31).slice(-4).map((l) => l.replace(/ \([^()]*=[^()]*\)/g, '')); // bỏ dòng đánh dấu hiệp và phần giải công thức
    if (text.join() !== shownItems) { shownItems = text.join(); items.replaceChildren(...text.map((t) => el('span', '', t))); }
    if (lines.join() !== shownLog) { shownLog = lines.join(); log.replaceChildren(...lines.map((t) => el('div', '', t))); }
  };
  const names = lib('combat_status');
  const statuses = (st) => {
    const count = new Map();
    for (const x of st.statuses ?? []) { const n = names.statusName(x); count.set(n, (count.get(n) ?? 0) + 1); }
    return [...count].map(([n, k]) => (k > 1 ? `${n} ×${k}` : n));
  };
  return { tran: {
    s, count, heroSkills, specials, slotState, petBox, hit, use, moveOf, doneMove, step, begin, lists, setQuick, bindKey: (i, code) => kit.bindKey(binds, i, code), dropKey: (i) => kit.dropKey(binds, i), resetKeys: () => kit.resetKeys(binds), drawInfo, statuses, fits: (k) => s.ta.linhLuc + 1e-9 >= k.cost,
    get over() { return over; }, title: () => `Hiệp ${s.hiep}/${cap}${locked ? ' · chờ hiệp sau' : ''}`, /** Hiệp này đã qua bao nhiêu phần, 0 tới 1. */ phase: () => clock / TRAN.turn,
    heroStats: () => ({ hp: s.ta.khiHuyet, maxHp: s.ta.khiHuyetToiDa, shield: shieldOf(s.ta), spirit: s.ta.linhLuc, spiritMax: s.ta.linhLucToiDa }),
    /** Tải sẵn hình người và hình đạn của mọi chiêu trong trận. */
    ready: () => Promise.all([...[...s.dongMinh, ...s.dich].map(textureOf), ...kit.basics.filter((b) => b.form.shape.image).map((b) => picture(b.form.shape.image, true).ready), ...[s.ta, ...s.dongMinh, ...s.dich].flatMap((st) => st.chieu ?? []).flatMap(picturesOf).map((p) => picture(p.image, !p.image.includes('.'), p.frames).ready)]),
    key: (code) => { const k = specials.find((x) => x.key === code); if (k) { k.use(); return; } const i = TRAN.bagKeys.indexOf(code); if (i >= 0 && quick[i]) useItem(quick[i]); },
  } };
}
