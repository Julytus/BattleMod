// BẢNG DEV: xem chi tiết chiêu, trận, công pháp, hình; chỉnh tốc độ, bậc, vùng va chạm. Bản trong game không có file này.
// Lõi gọi: key(mã phím), hit(người trúng, lượng, đòn), frame() mỗi khung hình. keys: dòng hướng dẫn thêm vào bảng chọn.
import { IMAGES } from './images.js';
import { settings } from '../engine/settings.js';
import { el } from '../engine/util.js';

export const DEV_CSS = `
.dt:not(.dev-closed) .dt-top { right: 420px; }
.dt-dev { position: absolute; right: 12px; top: 12px; bottom: 12px; width: 396px; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--giay); border: 1px solid var(--vien-hud); border-radius: 4px; font-size: 13px; line-height: 1.45; z-index: 2; }
.dt-dev[hidden] { display: none; }
.dt-dev button { padding: 3px 9px; font-size: 12px; }
.dt-dev-row { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.dt-dev-row > span { min-width: 62px; color: var(--muc-nhat); }
.dt-dev-body { flex: 1; min-height: 0; overflow: auto; border-top: 1px solid var(--vien-hud); padding-top: 8px; }
.dt-dev-perf { font-variant-numeric: tabular-nums; font-size: 12px; color: var(--muc-nhat); }
.dt-dev details { border-bottom: 1px solid rgba(43,43,43,.15); padding: 5px 0; }
.dt-dev select { font: inherit; font-size: 12px; color: var(--muc); background: var(--giay); border: 1px solid var(--vien-hud); max-width: 280px; }
.dt-dev summary { cursor: pointer; }
.dt-dev table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; font-size: 12px; margin: 4px 0 8px; }
.dt-dev td, .dt-dev th { text-align: left; padding: 2px 6px 2px 0; vertical-align: top; font-weight: 400; overflow-wrap: anywhere; }
.dt-dev th { color: var(--muc-nhat); white-space: nowrap; }
.dt-dev h4 { margin: 8px 0 2px; font-size: 13px; }
.dt-dev .ok { color: #2e6b5a; } .dt-dev .no { color: #9b1c1c; }
.dt-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(80px, 1fr)); gap: 6px; }
.dt-gallery button { padding: 6px 2px; font-size: 11px; text-align: center; overflow-wrap: anywhere; }
.dt-gallery img { display: block; width: 48px; height: 48px; margin: 0 auto 4px; object-fit: contain; }
`;

const HE = { kim: 'Kim', moc: 'Mộc', thuy: 'Thủy', hoa: 'Hỏa', tho: 'Thổ', loi: 'Lôi', bang: 'Băng', phong: 'Phong', am: 'Âm', vo_sac: 'Vô sắc' };
// Tên hiệu ứng của game mà mod chưa có
const MISSING = { poison: 'Độc', mark: 'Ấn', shieldBreak: 'Phá thuẫn', regen: 'Hồi xuân', cleanse: 'Tịnh hóa', endure: 'Bất khuất', steal: 'Đoạt linh', detonate: 'Dẫn bạo', haste: 'Ngự phong', empower: 'Cường', decay: 'Tuyệt hồi', slow: 'Chậm chiêu', afterimage: 'Tàn ảnh', charge: 'Tụ thế', reflect: 'Phản đòn', righteous: 'Chính khí' };
// Giữ qua các lần nạp lại file. File này được nạp lại nên phải để ở settings, vốn chỉ nạp một lần.
const saved = settings.dev ??= { tab: 'mau', he: 'loi', open: true, boxes: false, speed: 1, mouse: null, unfold: [] };

const num = (v, n = 1) => (Number.isFinite(v) ? v.toLocaleString('vi-VN', { maximumFractionDigits: v < 10 ? 2 : n }) : '–');
const pct = (v) => `${Math.round(v * 100)}%`;
const table = (rows) => { const t = el('table'); for (const [k, v] of rows) { const r = el('tr'); r.append(el('th', '', k), el('td', '', String(v))); t.append(r); } return t; };

/** Chạy trước khi mở sân: thay chiêu trên chuột trái bằng chiêu đang chọn thử. */
export const beforeOpen = (data) => { if (saved.mouse && data.SKILLS[saved.mouse]) data.LOADOUT.mouse = saved.mouse; };

export function makeDev(c) {
  const { PIXI, root, game, world, hooks, perf, skills, api, applyTiers, content, urlOf, costOf, sparkCount } = c;
  const { SKILLS, EFFECTS, TIERS, RULES, SKIES, MAPS, TRIALS, makeTrial } = c.data;
  game.speed = saved.speed;
  if (MAPS[saved.map]) game.map = saved.map; // undefined: theo nơi đang đứng
  game.sky = SKIES[saved.sky] || saved.sky === '' ? saved.sky : undefined; // undefined: theo nơi đang đứng

  const panel = el('div', 'dt-dev'), perfLine = el('div', 'dt-dev-perf'), body = el('div', 'dt-dev-body');
  root.append(panel);
  panel.addEventListener('pointerdown', (e) => e.stopPropagation());

  // --- hàng nút ---
  const paints = [];
  const button = (text, f, on) => {
    const b = el('button', '', text);
    b.onclick = () => { f(); b.blur(); paints.forEach((p) => p()); };
    if (on) paints.push(() => b.setAttribute('aria-pressed', String(on())));
    return b;
  };
  const row = (label, ...items) => { const r = el('div', 'dt-dev-row'); if (label) r.append(el('span', '', label)); r.append(...items); return r; };
  const setTier = (t) => { settings.tier = t; applyTiers(); show(); };
  const setOpen = (v) => { saved.open = v; panel.hidden = !v; root.classList.toggle('dev-closed', !v); };
  const gallery = c.data.makeGallery(c);
  const TABS = { mau: 'Chiêu mẫu', duyet: 'Duyệt chiêu', chieu: 'Chiêu', tran: 'Trận', phap: 'Công pháp', hinh: 'Hình' };
  panel.append(
    perfLine,
    row('Trận thử', ...TRIALS.map((t) => button(t.name, () => { try { hooks.trial(makeTrial(c.tt, t, saved.sturdy)); } catch (e) { console.error(e); c.notice(`Không dựng được trận thử: ${e.message}`); } })), button('Máu mình ×10', () => { saved.sturdy = !saved.sturdy; }, () => !!saved.sturdy)),
    row('Tốc độ', ...[1, 0.5, 0.25, 0.1].map((v) => button(`${v}×`.replace('.', ','), () => { game.speed = saved.speed = v; }, () => game.speed === v))),
    row('Bậc (T)', ...[null, 0, 1, 2, 3, 4].map((t) => button(t === null ? 'Thật' : TIERS[t], () => setTier(t), () => settings.tier === t))),
    row('Map', ...[[undefined, 'Theo nơi đứng'], ...Object.entries(MAPS).map(([id, m]) => [id, m.name])].map(([id, t]) => button(t, () => { game.map = saved.map = id; c.setMap(); }, () => game.map === id))),
    row('Trời', ...[[undefined, 'Theo nơi đứng'], ['', 'Quang'], ...Object.entries(SKIES).map(([id, s]) => [id, s.name])].map(([id, t]) => button(t, () => { game.sky = saved.sky = id; }, () => game.sky === id))),
    row('', button('Vùng va chạm (H)', () => { saved.boxes = !saved.boxes; }, () => saved.boxes), button('Nạp lại (R)', () => hooks.reload()), button('Ẩn bảng (B)', () => setOpen(false))),
    row('', ...Object.entries(TABS).map(([id, t]) => button(t, () => { saved.tab = id; show(); body.scrollTop = 0; }, () => saved.tab === id))),
    body,
  );

  // --- sát thương ---
  let log = [], sums = new Map(), from = 0, lastTime = 0;
  const clearLog = () => { log = []; sums = new Map(); from = game.time; };
  const hit = (u, amount, o) => {
    const name = o.name ?? 'Khác', key = `${u.hero ? 'Quái: ' : ''}${name}`;
    log.unshift({ time: game.time, name, to: u.hero ? 'mình' : u.name, amount, hero: !!u.hero }); log.length = Math.min(log.length, 14);
    const s = sums.get(key) ?? { n: 0, sum: 0, max: 0 };
    s.n++; s.sum += amount; s.max = Math.max(s.max, amount); sums.set(key, s);
  };

  // --- các thẻ ---
  const effectName = (k) => EFFECTS[k]?.name ?? MISSING[k] ?? k;
  const tabs = {
    /** Vài chiêu đang làm mẫu, bắn bằng chuột trái. */
    mau() { gallery.drawSamples(body, { button, row, show, note: (t) => el('p', '', t) }); },
    /** Xem lần lượt mọi chiêu của game, xem dev/gallery.js. */
    duyet() { gallery.draw(body, { button, row, show }); },
    /** Mọi chiêu trong mod, số đã tính theo nhân vật và bậc đang chọn. */
    chieu() {
      for (const [id, def] of Object.entries(SKILLS)) {
        const s = skills.find((x) => x.id === id), item = def.item && content.items.get(def.item), d = el('details'), head = el('summary');
        head.append(el('b', '', s?.name ?? def.name ?? item?.chieu?.ten ?? id), ` · ${s ? s.label : 'chưa gán phím'} · `, el('span', def.done ? 'ok' : 'no', def.done ? 'hình thật' : 'hình tạm'));
        d.open = saved.unfold.includes(id);
        d.ontoggle = () => { saved.unfold = saved.unfold.filter((x) => x !== id).concat(d.open ? id : []); };
        const rows = [['Mã', id], ['File', c.origin('SKILLS', id)], ['Món gốc', item ? `${item.ten} (${def.item})` : 'mod tự đặt']];
        if (def.mastery) rows.push(['Bậc theo', content.items.get(def.mastery)?.ten ?? def.mastery]);
        if (s && game.me) {
          const one = api.damage(game.me, s.atk), { type, ...rest } = s.shape;
          rows.push(['Bậc', s.tier === undefined ? 'không có' : TIERS[s.tier]], ['Uy lực', `${num(s.atk.power)} × nhịp ${num(s.atk.pace)}`],
            type === 'buff' ? ['Lượng', num(one)] : ['Sát thương', `${num(one)} mỗi đòn, ${num(one / def.cooldown)}/giây mỗi mục tiêu`],
            ['Hồi, linh lực', `${num(def.cooldown)} giây, ${num(costOf(s))}`], ['Choáng', s.atk.stun ? pct(s.atk.stun) : 'không'],
            ['Hiệu ứng', s.atk.effects?.length ? s.atk.effects.map((e) => `${effectName(e.kind)} ${pct(e.chance * s.atk.pace)}, ${e.seconds}s, ${num(e.ratio ?? 0)}`).join('; ') : 'không'],
            ['Ra đòn', `${type}: ${Object.entries(rest).map(([k, v]) => `${k} ${v}`).join(', ')}`]);
        } else rows.push(['Ra đòn', def.shape.type], ['Hồi', `${def.cooldown} giây`]);
        const skipped = (item?.chieu?.effects ?? []).filter((e) => !EFFECTS[e.kind]).map((e) => effectName(e.kind));
        if (skipped.length) rows.push(['Chưa làm được', skipped.join(', ')]);
        rows.push(['Hình', Object.entries(def.look ?? {}).map(([k, v]) => `${k}: ${typeof v === 'string' ? v : 'hàm'}`).join(', ') || 'không']);
        d.append(head, table(rows));
        if (s?.key !== 'mouse') d.append(button('Thử ở chuột trái', () => { saved.mouse = id; hooks.reload(); }));
        body.append(d);
      }
      if (saved.mouse) body.append(row('', button('Trả chuột trái về như loadout.js', () => { saved.mouse = null; hooks.reload(); })));
    },
    /** Số liệu trận, cập nhật liên tục. */
    tran() {
      const p = c.place, now = MAPS[c.mapNow()];
      body.append(el('h4', '', 'Nơi đang đứng'), table(p ? [['Tên', p.ten], ['Địa hình', p.diaHinh.join(', ') || 'không'], ['Quốc gia, phe', `${p.quocGia ?? 'không'}, ${p.phe ?? 'chính đạo'}`], ['Map', now?.name ?? 'đang tải']] : [['Lỗi', 'Không đọc được, dùng map mặc định'], ['Map', now?.name ?? 'đang tải']]));
      const me = game.me, spent = Math.max(0.1, game.time - from);
      const live = (u) => Object.entries(u.effects).map(([k, e]) => `${effectName(k)}${e.stacks > 1 ? ` ×${e.stacks}` : ''} ${e.left.toFixed(1)}s${e.dps ? `, ${num(e.dps)}/giây` : ''}${e.amount ? `, còn ${num(e.amount)}` : ''}`).join('; ') || 'không';
      if (me) body.append(el('h4', '', 'Mình'), table([['Khí huyết', `${num(me.hp)} / ${num(me.maxHp)}`], ['Pháp lực', num(me.power)], ['Hộ thể', pct(me.guard)], ['Chạy, lướt', `${num(me.run)}, hồi ${num(me.dashEvery)}s`], ['Đang dính', live(me)], ['Vị trí', `${me.x.toFixed(0)}, ${me.y.toFixed(0)}`]]));
      const lines = [...sums].sort((a, b) => b[1].sum - a[1].sum).map(([k, s]) => [k, `${num(s.sum)} (${num(s.sum / spent)}/giây) · ${s.n} lần · cao nhất ${num(s.max)}`]);
      body.append(el('h4', '', `Sát thương trong ${num(spent)} giây`), table(lines), button('Đếm lại', clearLog));
      if (me) body.append(el('h4', '', `Quái gần nhất (${game.foes.length} con)`), ...[...game.foes].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 4).map((f) => table([[f.name, `${num(f.hp)} / ${num(f.maxHp)} · pháp lực ${num(f.power)} · hộ thể ${pct(f.guard)}`], ['Sức bền', `${num(f.maxHp / (me.power * RULES.tempo * (1 - f.guard)))} uy; mình chịu được ${num(me.maxHp / (f.power * RULES.tempo * (1 - me.guard)))} đòn uy 1`], ['Dính', live(f)]])));
      body.append(el('h4', '', 'Đòn vừa trúng'), table(log.map((l) => [`${l.time.toFixed(1)}s`, `${l.name} → ${l.to}: ${num(l.amount)}`])));
    },
    /** Công pháp có chiêu của game: bộ nào đã đưa vào mod, thiếu hiệu ứng gì. */
    phap() {
      const list = [...content.items.values()].filter((i) => i.loai === 'cong_phap' && i.chieu), used = new Map(Object.values(SKILLS).filter((s) => s.item).map((s) => [s.item, s]));
      const real = list.filter((i) => used.get(i.id)?.done).length;
      body.append(el('p', '', `${list.length} công pháp có chiêu. Đã đưa vào mod: ${list.filter((i) => used.has(i.id)).length}, có hình thật: ${real}.`),
        row('', ...Object.entries(HE).map(([h, n]) => button(`${n} ${list.filter((i) => i.he.includes(h)).length}`, () => { saved.he = h; show(); }, () => saved.he === h))));
      for (const i of list.filter((x) => x.he.includes(saved.he)).sort((a, b) => a.pham_cap - b.pham_cap)) {
        const d = el('details'), head = el('summary'), s = used.get(i.id), k = i.chieu, lack = (k.effects ?? []).filter((e) => !EFFECTS[e.kind]).map((e) => effectName(e.kind));
        head.append(el('b', '', i.ten), ` · ${{ cong: 'công', thu: 'thủ', khong_che: 'khống chế', hoi_phuc: 'hồi phục' }[k.dang] ?? k.dang} · `, el('span', s ? 'ok' : 'no', s ? (s.done ? 'hình thật' : 'hình tạm') : 'chưa làm'));
        d.append(head, table([['Mã', i.id], ['Chiêu', k.ten], ['Phẩm, cảnh giới', `${i.pham_cap}, ${i.canh_gioi}`], ['Uy, hồi, phí', `${k.uy}, ${k.hoi} lượt, ${k.phi}`], ['Phạm vi', k.scope ?? 'một mục tiêu'],
          ['Hiệu ứng', (k.effects ?? []).map((e) => `${effectName(e.kind)} ${pct(e.chance ?? 1)}`).join(', ') || 'không'], ...(lack.length ? [['Mod chưa có', lack.join(', ')]] : []), ['Mô tả', i.mo_ta]]));
        body.append(d);
      }
    },
    hinh() {
      const tip = el('p', '', 'Bấm vào hình để chép tên, rồi dán vào skills.js hoặc looks.js của hệ.'), grid = el('div', 'dt-gallery');
      for (const n of IMAGES) {
        const b = el('button'), i = el('img'); i.src = urlOf(n); i.alt = ''; i.loading = 'lazy'; b.append(i, n);
        b.onclick = () => { navigator.clipboard?.writeText(n).then(() => { tip.textContent = `Đã chép: ${n}`; }, () => { tip.textContent = `Tên hình: ${n}`; }); };
        grid.append(b);
      }
      body.append(tip, grid);
    },
  };
  const FIXED = paints.length; // nút ở trên, còn nút trong thẻ thì dựng lại mỗi lần
  const show = () => { paints.length = FIXED; const y = body.scrollTop; body.replaceChildren(); tabs[saved.tab](); body.scrollTop = y; paints.forEach((p) => p()); };

  // --- vùng va chạm ---
  const boxes = new PIXI.Graphics(); world.addChild(boxes);
  const drawBoxes = () => {
    boxes.clear();
    if (!saved.boxes || !game.me) return;
    const ring = (x, y, r, color) => boxes.circle(x, y, r).stroke({ color, width: 2, alpha: 0.9 });
    ring(game.me.x, game.me.y, game.me.r, 0x2e6b5a);
    for (const f of game.foes) if (f.hp > 0) ring(f.x, f.y, f.r, 0x9b1c1c);
    for (const b of c.blockList()) boxes.roundRect(b.x - b.half - b.r, b.y - b.r, (b.half + b.r) * 2, b.r * 2, b.r).stroke({ color: 0xa07a1c, width: 2, alpha: 0.9 });
    for (const b of game.bolts) ring(b.x, b.y, b.r, b.from.hero ? 0x2e6b5a : 0x9b1c1c);
    const s = skills.find((k) => k.key === 'mouse')?.shape; // tầm của chiêu ở chuột trái
    if (s?.range) ring(game.me.x, game.me.y, s.range, 0x2f7fa8);
  };

  let next = 0;
  const frame = () => {
    drawBoxes();
    if (gallery.frame() && saved.tab === 'duyet') show();
    if (game.time < lastTime) clearLog(); // trận mới
    lastTime = game.time;
    const now = performance.now();
    if (now < next || panel.hidden) return;
    next = now + 250;
    const p = perf.read();
    perfLine.textContent = `${p.fps.toFixed(0)} hình/giây, thấp nhất ${p.low.toFixed(0)} · tính và vẽ ${p.cpu.toFixed(1)} ms · đạn ${game.bolts.length}, hạt ${sparkCount()}, vùng ${game.zones.length}`;
    if (saved.tab === 'tran' && !panel.matches(':active')) show(); // đang nhấn chuột thì khoan dựng lại
  };
  const key = (code) => {
    if (code === 'KeyR') hooks.reload();
    else if (code === 'KeyT') setTier(settings.tier === null ? 0 : settings.tier < TIERS.length - 1 ? settings.tier + 1 : null);
    else if (code === 'KeyH') { saved.boxes = !saved.boxes; paints.forEach((p) => p()); } else if (code === 'KeyB') setOpen(!saved.open);
    else return false;
    return true;
  };
  setOpen(saved.open); show();
  /** Số texture đang nằm trong bộ nhớ hình của sân, để dò rò rỉ. */
  const textures = () => c.app.renderer.texture.managedTextures.length;
  return { key, hit, frame, gallery, textures, keys: ['R: nạp lại file', 'T: đổi bậc', 'H: vùng va chạm', 'B: bảng dev'] };
}
