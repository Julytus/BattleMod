// Kiểm tra dữ liệu trước khi mở sân, để gõ sai thì báo đúng chỗ thay vì hỏng giữa trận.
const list = (o) => Object.keys(o).join(', ');
const pos = (v) => typeof v === 'number' && v >= 0;
const HE = ['kim', 'moc', 'thuy', 'hoa', 'tho', 'loi', 'bang', 'phong', 'am', 'vo_sac'], CHAT_PICS = ['dan', 'vet', 'no', 'manh', 'khoi', 'nen'], CHAT_HAT = ['count', 'speed', 'angle', 'spread', 'gravity', 'drag', 'spin', 'size', 'seconds', 'color', 'color2', 'alpha', 'face', 'area', 'add'];
/** Độ tương phản của một màu với nền giấy, theo công thức WCAG. */
const onPaper = (color) => { const lum = (c) => [[16, 0.2126], [8, 0.7152], [0, 0.0722]].reduce((n, [s, w]) => { const v = ((c >> s) & 255) / 255; return n + w * (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0.05); return lum(0xe2d9c4) / lum(color); };

/** @returns {string[]} các lỗi, rỗng là ổn */
export function check({ RULES, BALANCE, MODES, SKILLS, LOADOUT, EFFECTS, LOOKS, FOES, ELEMENTS, SHAPES, REQUIRED, TIERS, MAPS, SKIES, PHE_SKY, CHAT = {}, HO = {}, HO_DANG = {}, DIEN = {}, HINH = {}, RIENG = {}, TRAN_HERO, TRAN_FOE, origin }, content) {
  const out = [];
  const bad = (where, text) => out.push(`${where}: ${text}`);
  const attack = (where, a) => {
    const t = a.shape?.type;
    if (!SHAPES[t]) bad(where, `shape.type "${t}" không có. Có: ${list(SHAPES)}`);
    else for (const k of REQUIRED[t] ?? []) if (a.shape[k] === undefined) bad(where, `shape "${t}" thiếu ${k}`);
    if (t === 'buff' && !EFFECTS[a.shape.effect]) bad(where, `shape.effect "${a.shape.effect}" không có. Có: ${list(EFFECTS)}`);
    if (t === 'rally' && a.shape.effect && !EFFECTS[a.shape.effect]) bad(where, `shape.effect "${a.shape.effect}" không có. Có: ${list(EFFECTS)}`);
    if (a.shape?.gather !== undefined && !(pos(a.shape.gather) && a.shape.gather <= 0.35)) bad(where, 'shape.gather phải từ 0 đến 0,35 giây');
    for (const k of ['grow', 'seek', 'pull', 'stay']) if (a.shape?.[k] !== undefined && !pos(a.shape[k])) bad(where, `shape.${k} phải là số từ 0 trở lên`);
    if (t === 'blast' && !['self', 'aim'].includes(a.shape.at)) bad(where, 'shape.at phải là self hoặc aim');
    for (const [k, v] of Object.entries(a.look ?? {})) {
      if (!['cast', 'fly', 'hit', 'end', 'boom', 'link', 'gather'].includes(k)) bad(where, `look.${k} không dùng được. Có: cast, fly, hit, end, boom, link, gather`);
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
    if (s.tiers === undefined) continue;
    const from = s.mastery ?? s.item;
    if (!content.items.get(from)) bad(where, `có tiers thì mastery hoặc item phải là một món có trong game, đang là "${from}"`);
    if (!Array.isArray(s.tiers) || s.tiers.length !== TIERS.length) { bad(where, `tiers phải có đủ ${TIERS.length} bậc`); continue; }
    s.tiers.forEach((t, i) => {
      const at = `${where}, bậc ${TIERS[i]}`;
      for (const k in t) if (!['scale', 'shape', 'look', 'stun', 'effects'].includes(k)) bad(at, `${k} không dùng được. Có: scale, shape, look, stun, effects`);
      for (const k of ['scale', 'stun']) if (t[k] !== undefined && !pos(t[k])) bad(at, `${k} phải là số`);
      attack(at, { ...s, ...t, shape: { ...s.shape, ...t.shape }, look: { ...s.look, ...t.look } });
    });
  }
  for (const [group, loi] of [...Object.entries(HO), ...Object.entries(HO_DANG)]) if (!DIEN[loi]) bad('data/ho.js', `nhóm hoặc dạng ${group} trỏ tới lối "${loi}", lối này không có trong DIEN. Có: ${list(DIEN)}`);
  for (const k of ['cong', 'khong_che', 'thu', 'hoi_phuc', 'lenh']) if (!HO_DANG[k]) bad('data/ho.js', `HO_DANG thiếu lối dự phòng cho dạng ${k}`);
  for (const k of ['cong', 'khong_che']) if (HO_DANG[k] && !DIEN[HO_DANG[k]]?.look) bad('data/ho.js', `lối dự phòng của ${k} phải có look`);
  for (const k of ['thu', 'hoi_phuc', 'lenh']) if (HO_DANG[k] && !DIEN[HO_DANG[k]]?.direct) bad('data/ho.js', `lối dự phòng của ${k} phải có direct`);
  for (const [loi, d] of Object.entries(DIEN)) {
    const where = `${origin('DIEN', loi)}, lối ${loi}`;
    for (const k in d) if (!['look', 'hero', 'foe', 'direct', 'hinh'].includes(k)) bad(where, `${k} không dùng được. Có: look, hero, foe, direct, hinh`);
    if (!d.look && !d.direct) bad(where, 'phải có look (chiêu đánh) hoặc direct (chiêu thủ, hồi, lệnh)');
    if (d.direct && !LOOKS[d.direct]) bad(where, `direct "${d.direct}" không có trong các file looks`);
    for (const [side, usual] of [['hero', TRAN_HERO], ['foe', TRAN_FOE]]) {
      for (const k in d[side] ?? {}) if (!['single', 'body', 'spread', 'all'].includes(k)) bad(where, `${side}.${k} không dùng được. Có: single, body, spread, all`);
      if (d.look) for (const k of ['single', 'body', 'spread', 'all']) { const own = d[side]?.[k]; attack(`${where}, ${side}.${k}`, { shape: { image: 'no', ...(own?.shape ?? usual[k].shape) }, look: { ...d.look, ...own?.look } }); } // không ghi image thì dùng hình dan của chất liệu
    }
    for (const n of d.hinh ?? []) if (!HINH[n]) bad(where, `hinh "${n}" chưa ghi trong HINH`);
  }
  for (const [n, h] of Object.entries(HINH)) if (typeof h.thay !== 'string') bad('data/dien.js, HINH', `${n} thiếu thay: hình mực của game dùng khi thiếu file`);
  for (const [id, r] of Object.entries(RIENG)) attack(`${origin('RIENG', id)}, chiêu riêng ${id}`, { ...r, shape: { image: 'no', ...r.shape } });
  for (const he of HE) if (!CHAT[he]) bad(`data/he/${he}/chat.js`, `thiếu CHAT.${he}`);
  for (const [he, m] of Object.entries(CHAT)) {
    const where = `${origin('CHAT', he)}, chất liệu ${he}`;
    if (!HE.includes(he)) bad(where, `không có hệ này. Có: ${HE.join(', ')}`);
    for (const k of ['mau', 'dam', 'sang']) if (!pos(m[k])) bad(where, `thiếu màu ${k}`);
    if (onPaper(m.dam) < 4.5) bad(where, 'màu dam quá nhạt, không đọc rõ trên nền giấy');
    for (const k of [...CHAT_PICS, ...['linh', 'tuong'].filter((x) => m[x])]) {
      const p = m[k];
      if (typeof p?.image !== 'string') { bad(where, `${k} phải là { image: 'tên hình' }`); continue; }
      for (const x in p) if (!['image', 'frames', 'thay', 'color', 'dai', 'roi', 'kieu'].includes(x)) bad(where, `${k}.${x} không dùng được. Có: image, frames, thay, color, dai, roi, kieu`);
      if (p.frames !== undefined && !(Array.isArray(p.frames) && p.frames.length === 2 && p.frames.every((v) => Number.isInteger(v) && v > 0))) bad(where, `${k}.frames phải là [số cột, số hàng]`);
      if (p.image.startsWith('img/qcbh/') && !p.thay) bad(where, `${k} dùng hình trong img/qcbh thì phải ghi thay: hình mực của game dùng khi thiếu`);
    }
    if (m.tuong && !['roi', 'moc'].includes(m.tuong.kieu)) bad(where, 'tuong.kieu phải là roi hoặc moc');
    if (!m.hat || typeof m.hat !== 'object') bad(where, 'thiếu hat');
    for (const k in m.hat) if (!CHAT_HAT.includes(k)) bad(where, `hat.${k} không dùng được. Có: ${CHAT_HAT.join(', ')}`);
    for (const k of ['ra', 'trung', 'dai']) if (typeof m.tieng?.[k] !== 'string') bad(where, `thiếu tieng.${k}`);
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
  for (const [id, m] of Object.entries(MODES)) for (const f of [...m.foes.map((x) => x[0]), ...(m.mix?.from ?? [])]) if (!FOES[f]) bad(`rules.js, chế độ ${id}`, `quái "${f}" không có. Có: ${list(FOES)}`);
  for (const [k, min] of [['width', 800], ['height', 600], ['view', 400]]) if (RULES.arena && !(RULES.arena[k] >= min && RULES.arena[k] <= 8000)) bad('rules.js', `arena.${k} phải là số từ ${min} đến 8000`);
  if (!(BALANCE?.pull >= 0 && BALANCE.pull <= 1)) bad('rules.js', 'BALANCE.pull phải là số từ 0 đến 1');
  for (const [id, m] of Object.entries(MODES)) for (const k of ['tough', 'hits']) if (m[k] !== undefined && !(m[k] > 0)) bad(`rules.js, chế độ ${id}`, `${k} phải là số lớn hơn 0`);
  for (const [id, s] of Object.entries(SKIES)) {
    const where = `${origin('SKIES', id)}, bầu trời ${id}`;
    if (!Array.isArray(s.images) || !s.images.length) bad(where, 'images phải là danh sách tên hình, ít nhất một hình');
    if (!Array.isArray(s.width) || s.width.length !== 2 || !s.width.every((v) => v >= 50)) bad(where, 'width phải là [nhỏ nhất, lớn nhất], từ 50 trở lên');
    if (!(s.gap >= 30)) bad(where, 'gap phải là số từ 30 trở lên');
    for (const k of ['depth', 'alpha', 'speed']) if (!pos(s[k])) bad(where, `thiếu ${k}`);
  }
  for (const [id, m] of Object.entries(MAPS)) {
    const where = `${origin('MAPS', id)}, map ${id}`;
    if (!m.name) bad(where, 'thiếu name');
    for (const k of ['floor', 'flat', 'edge', 'inner']) if (m[k] !== undefined && !(Array.isArray(m[k].images) && m[k].images.length)) bad(where, `${k}.images phải là danh sách tên hình, ít nhất một hình`);
    const props = [...(m.edge?.images ?? []), ...(m.inner?.images ?? [])].map((n) => n.match(/([^/]+)\.\w+$/)?.[1]);
    for (const [k, v] of Object.entries(m.solid ?? {})) {
      if (!props.includes(k)) bad(where, `solid: "${k}" không có trong edge hay inner`);
      if (![v].flat().every(Number.isFinite) || !([v].flat()[0] > 0 && [v].flat()[0] <= 1)) bad(where, `solid.${k} phải là số từ 0 đến 1, hoặc [phần chắn, độ lệch]`);
    }
    if (m.edge?.gap !== undefined && !(m.edge.gap >= 60)) bad(where, 'edge.gap phải là số từ 60 trở lên');
    if (m.floor?.size !== undefined && !(m.floor.size >= 100)) bad(where, 'floor.size phải là số từ 100 trở lên');
    for (const [k, v] of Object.entries(m.when ?? {})) if (!['diaHinh', 'quocGia', 'phe', 'tocYeu'].includes(k) || !Array.isArray(v)) bad(where, `when.${k} không dùng được. Có: diaHinh, quocGia, phe, tocYeu, mỗi mục là một danh sách`);
  }
  for (const [k, s] of Object.entries(PHE_SKY)) if (!SKIES[s]) bad('PHE_SKY', `${k}: bầu trời "${s}" không có. Có: ${list(SKIES)}`);
  for (const [id, m] of Object.entries(MAPS)) if (m.sky && !SKIES[m.sky]) bad(`${origin('MAPS', id)}, map ${id}`, `sky "${m.sky}" không có. Có: ${list(SKIES)}`);
  for (const [where, id] of [['rules.js, RULES', RULES.map], ...Object.entries(MODES).filter(([, m]) => m.map !== undefined).map(([k, m]) => [`chế độ ${k}`, m.map])]) if (!MAPS[id]) bad(where, `map "${id}" không có. Có: ${list(MAPS)}`);
  if (!pos(RULES.turn) || !pos(RULES.tempo)) bad('rules.js', 'turn và tempo phải là số');
  return out;
}
