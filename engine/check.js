// Kiểm tra dữ liệu trước khi mở sân, để gõ sai thì báo đúng chỗ thay vì hỏng giữa trận.
const list = (o) => Object.keys(o).join(', ');
const pos = (v) => typeof v === 'number' && v >= 0;

/** @returns {string[]} các lỗi, rỗng là ổn */
export function check({ RULES, MODES, SKILLS, LOADOUT, EFFECTS, LOOKS, FOES, ELEMENTS, SHAPES, REQUIRED, origin }, content) {
  const out = [];
  const bad = (where, text) => out.push(`${where}: ${text}`);
  const attack = (where, a) => {
    const t = a.shape?.type;
    if (!SHAPES[t]) bad(where, `shape.type "${t}" không có. Có: ${list(SHAPES)}`);
    else for (const k of REQUIRED[t] ?? []) if (a.shape[k] === undefined) bad(where, `shape "${t}" thiếu ${k}`);
    if (t === 'buff' && !EFFECTS[a.shape.effect]) bad(where, `shape.effect "${a.shape.effect}" không có. Có: ${list(EFFECTS)}`);
    if (t === 'blast' && !['self', 'aim'].includes(a.shape.at)) bad(where, 'shape.at phải là self hoặc aim');
    for (const [k, v] of Object.entries(a.look ?? {})) {
      if (!['cast', 'hit', 'boom', 'link'].includes(k)) bad(where, `look.${k} không dùng được. Có: cast, hit, boom, link`);
      else if (typeof v !== 'function' && !LOOKS[v]) bad(where, `look.${k} "${v}" không có trong các file looks. Có: ${list(LOOKS)}`);
    }
    if (a.effects !== undefined && a.effects !== 'element') {
      if (!Array.isArray(a.effects)) bad(where, 'effects phải là danh sách [ ]');
      else for (const e of a.effects) {
        if (!EFFECTS[e.kind]) bad(where, `hiệu ứng "${e.kind}" không có trong data/effects. Có: ${list(EFFECTS)}`);
        if (!pos(e.seconds)) bad(where, `hiệu ứng "${e.kind}" thiếu seconds`);
        if (!pos(e.chance)) bad(where, `hiệu ứng "${e.kind}" thiếu chance (0 tới 1)`);
      }
    }
  };
  for (const [id, s] of Object.entries(SKILLS)) {
    const where = `${origin('SKILLS', id)}, chiêu ${id}`, base = s.item && content.items.get(s.item);
    if (s.item && !base?.chieu) bad(where, `item "${s.item}" không có trong game hoặc món đó không có chiêu`);
    if (!s.item) for (const k of ['name', 'power']) if (s[k] === undefined) bad(where, `không có item thì phải ghi ${k}`);
    for (const k of ['cooldown', 'cost', 'color']) if (!pos(s[k])) bad(where, `thiếu ${k}, hoặc ${k} không phải số`);
    if (!s.icon) bad(where, 'thiếu icon');
    attack(where, s);
  }
  for (const [key, id] of Object.entries(LOADOUT)) if (!SKILLS[id]) bad('data/loadout.js', `phím ${key} trỏ tới "${id}", chiêu này không có`);
  for (const [id, e] of Object.entries(EFFECTS)) if (!e.name || !pos(e.color)) bad(`${origin('EFFECTS', id)}, ${id}`, 'thiếu name hoặc color');
  for (const id of ['dash', 'death']) if (!LOOKS[id]) bad('data/looks/chung.js', `thiếu mục ${id}`);
  for (const [id, f] of Object.entries(FOES)) {
    for (const k of ['height', 'radius', 'speed']) if (!pos(f[k])) bad(`${origin('FOES', id)}, ${id}`, `thiếu ${k}`);
    (f.attacks ?? []).forEach((a, i) => {
      const where = `${origin('FOES', id)}, ${id}, đòn ${i + 1}`;
      for (const k of ['windup', 'every', 'power']) if (!pos(a[k])) bad(where, `thiếu ${k}`);
      attack(where, a);
    });
  }
  ELEMENTS.forEach((e, i) => { for (const x of e.effects ?? []) if (!EFFECTS[x.kind]) bad(`foes.js, ELEMENTS ${i + 1}`, `hiệu ứng "${x.kind}" không có`); });
  for (const [id, m] of Object.entries(MODES)) for (const [f] of m.foes) if (!FOES[f]) bad(`rules.js, chế độ ${id}`, `quái "${f}" không có. Có: ${list(FOES)}`);
  for (const [k, min] of [['width', 800], ['height', 600], ['view', 400]]) if (RULES.arena && !(RULES.arena[k] >= min && RULES.arena[k] <= 8000)) bad('rules.js', `arena.${k} phải là số từ ${min} đến 8000`);
  if (!pos(RULES.turn) || !pos(RULES.tempo)) bad('rules.js', 'turn và tempo phải là số');
  return out;
}
