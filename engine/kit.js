// Đồ mang vào trận: cách đánh thường, phím của từng chiêu. Dùng chung cho trận thật (engine/tran.js) và thẻ Mod trong bảng Nhân vật (phím K của game).
import { settings, saveSettings } from './settings.js';
import { el, keyName } from './util.js';

/** skills: danh sách chiêu của nhân vật do luật gốc dựng (s.ta.chieu). */
export function makeKit(tt, data, skills) {
  const { content } = tt, { TRAN, TRAN_HE, TRAN_BASIC } = data, art = tt.src['hud/art/combatArt'], say = tt.src['core/character/describe'];
  const itemIdOf = (skill) => skill.id.split('#')[0]; // mã chiêu là mã món kèm chỗ đứng trên lưới
  const iconOf = (id) => { try { return tt.src['hud/art/assets'].itemIcon(id); } catch { return undefined; } };
  const glyphOf = (skill) => { try { return art.skillGlyph(skill)?.url; } catch { return undefined; } };
  const styleOf = (skill) => {
    const he = TRAN_HE[skill.he?.[0]] ?? TRAN_HE.vo_sac;
    return { color: he.color, image: glyphOf(skill)?.match(/\/dang\/([\w-]+)\.webp$/)?.[1] ?? he.image };
  };
  const skillNote = (k) => { let what = ''; try { what = say.moTaChieu(k, true).join(' · '); } catch { /* không có mô tả thì thôi */ } return [`${k.phi} linh lực, hồi ${(k.hoi + 1) * TRAN.turn} giây`, what].filter(Boolean).join(' · '); };

  /** Các cách đánh thường: tay không, rồi từng pháp khí đang mang. Pháp khí vẫn giữ chiêu riêng trên thanh chiêu. */
  const basics = [{ id: 'quyen', name: TRAN_BASIC.quyen.name, form: TRAN_BASIC.quyen }];
  for (const skill of skills) {
    const id = itemIdOf(skill), item = content.items.get(id);
    if (item?.loai !== 'phap_khi' || skill.lenh || basics.some((b) => b.id === id)) continue;
    const base = TRAN_BASIC[item.vu_khi] ?? TRAN_BASIC.phap_bao, { color, image } = styleOf(skill);
    basics.push({ id, name: item.ten, icon: iconOf(id), form: { ...base, color, shape: base.shape.type === 'bolt' ? { image, ...base.shape } : base.shape } });
  }
  const basicNow = () => basics.find((b) => b.id === settings.basic) ?? basics[0]; // món đã tháo ra thì về tay không
  const pickBasic = (id) => { settings.basic = id; saveSettings(); };

  // --- phím. binds: các mục { id, key, label }, chiêu trước, thủ đoạn sau. Khóa 'Esc' là không có phím, chỉ dùng được trong bảng Esc ---
  const FIXED = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyK', 'Space', ...TRAN.bagKeys];
  const bindId = (k) => k.id.replace(/#\d+$/, ''); // đổi chỗ trên lưới là đổi số sau #, nên nhớ theo món
  const setKey = (k, code) => { k.key = code; k.label = keyName(code); };
  const dealKeys = (binds) => {
    const used = new Set(), wait = [];
    const take = (k, code) => { if (!code || code === 'Esc' || used.has(code) || FIXED.includes(code)) return false; used.add(code); setKey(k, code); return true; };
    for (const k of binds) {
      const code = settings.skillKeys[bindId(k)];
      if (code === 'Esc') setKey(k, 'Esc'); // người chơi đã cất khỏi thanh chiêu
      else if (!take(k, code)) wait.push(k);
    }
    const usual = (k) => TRAN.tricks[k.id]?.key ?? TRAN.keys[binds.indexOf(k)];
    const late = wait.filter((k) => !take(k, usual(k)));
    for (const k of late) if (!TRAN.keys.some((code) => take(k, code))) setKey(k, 'Esc');
  };
  const useOf = (code) => (TRAN.bagKeys.includes(code) ? 'dùng đan, phù' : code === 'Space' ? 'lướt né' : code === 'KeyK' ? 'mở bảng chỉnh chiêu' : 'di chuyển');
  /** Gán phím cho mục thứ i. Phím đang của mục khác thì hai mục đổi phím cho nhau. Trả lý do nếu không gán được. */
  const bindKey = (binds, i, code) => {
    if (FIXED.includes(code)) return `${keyName(code)} đang dùng để ${useOf(code)}`;
    if (!/^(Digit|Key|Numpad(?!Enter)|Mouse[12]$|Shift|Comma|Period|Slash|Semicolon|Quote|Bracket|Backslash|Minus|Equal|Backquote)/.test(code)) return 'Phím này không gán được';
    const k = binds[i], other = binds.find((x) => x !== k && x.key === code), old = k.key;
    if (other) { setKey(other, old); settings.skillKeys[bindId(other)] = old; }
    setKey(k, code); settings.skillKeys[bindId(k)] = code; saveSettings();
    return undefined;
  };
  /** Cất khỏi thanh chiêu. Trong trận vẫn dùng được ở thẻ Thủ đoạn của bảng Esc. */
  const dropKey = (binds, i) => { setKey(binds[i], 'Esc'); settings.skillKeys[bindId(binds[i])] = 'Esc'; saveSettings(); };
  const resetKeys = (binds) => { for (const k of binds) delete settings.skillKeys[bindId(k)]; saveSettings(); dealKeys(binds); };
  return { itemIdOf, iconOf, glyphOf, styleOf, skillNote, basics, basicNow, pickBasic, dealKeys, bindKey, dropKey, resetKeys };
}

const KIT_CSS = `
.dtk { display: grid; gap: 8px; padding: 4px 2px 12px; color: var(--muc); }
.dtk h3 { margin: 10px 0 0; font-size: 15px; } .dtk p { margin: 0; font-size: 12.5px; color: var(--muc-nhat); }
.dtk-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 6px; }
.dtk button { font: inherit; color: var(--muc); background: transparent; border: 1px solid var(--vien-hud); border-radius: 3px; cursor: pointer; }
.dtk button:hover { border-color: var(--chu-do); } .dtk button:focus-visible { outline: 2px solid var(--chu-do); outline-offset: 1px; }
.dtk-item { display: flex; align-items: center; gap: 9px; box-sizing: border-box; width: 100%; min-width: 0; min-height: 52px; padding: 6px 9px; text-align: left; border: 1px solid var(--vien-hud); border-radius: 3px; }
.dtk-item img { flex: none; width: 36px; height: 36px; object-fit: contain; }
.dtk-item span { flex: 1; min-width: 0; } .dtk-item b { display: block; font-weight: 600; }
.dtk-item small { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; font-size: 12px; line-height: 1.35; color: var(--muc-nhat); }
.dtk button.dtk-item[aria-pressed=true], .dtk button.ask { color: var(--giay); background: var(--chu-do); border-color: var(--chu-do); } .dtk-item[aria-pressed=true] small { color: inherit; }
.dtk-key { flex: none; min-width: 40px; padding: 4px 8px; } .dtk-drop { flex: none; padding: 4px 7px; font-size: 12px; } .dtk-item.off { border-style: dashed; } .dtk-item.off b, .dtk-item.off img { opacity: .55; }
.dtk-reset { justify-self: start; padding: 5px 12px; }`;

/** Dựng thẻ trong bảng Nhân vật. Trả về hàm dọn. */
export function mountKit(tt, data, box) {
  const { TRAN } = data, me = tt.src['core/combat/setup'].taoBenTa(tt.state().run.nhanVat, tt.content), kit = makeKit(tt, data, me.chieu);
  const picture = (name) => tt.assets.get('skill', `dang.${name}`) ?? `/img/chieu/dang/${name}.webp`;
  const binds = [
    ...me.chieu.map((skill) => ({ id: skill.id, name: skill.ten, note: kit.skillNote(skill), icon: kit.glyphOf(skill) ?? picture(kit.styleOf(skill).image) })),
    ...(me.rage ? [{ id: 'bao_no', name: 'Bạo nộ', note: 'Thủ đoạn', icon: picture(TRAN.tricks.bao_no.icon) }] : []),
    { id: 'thieu_dot', name: 'Thiêu đốt thọ nguyên', note: 'Thủ đoạn: linh lực đầy, đòn nặng hơn, tốn thọ', icon: picture(TRAN.tricks.thieu_dot.icon) },
  ];
  kit.dealKeys(binds);
  const root = el('div', 'dtk'), css = el('style', '', KIT_CSS); box.append(css, root);
  let wait = null, why = ''; // mục đang chờ bấm phím
  const face = (e, icon, name, note) => { const img = el('img'), text = el('span'); img.src = icon; img.alt = ''; img.onerror = () => img.remove(); text.append(el('b', '', name), el('small', '', note)); e.append(img, text); e.title = note; return e; };
  const draw = () => {
    const now = kit.basicNow(), ways = el('div', 'dtk-list'), list = el('div', 'dtk-list'), reset = el('button', 'dtk-reset', 'Trả về phím mặc định');
    for (const b of kit.basics) {
      const e = face(el('button', 'dtk-item'), b.icon ?? picture('quyen'), b.name, b.form.note);
      e.setAttribute('aria-pressed', String(b === now)); e.onclick = () => { kit.pickBasic(b.id); draw(); }; ways.append(e);
    }
    binds.forEach((k, i) => {
      const off = k.key === 'Esc', e = face(el('div', `dtk-item${off ? ' off' : ''}`), k.icon, k.name, wait === i && why ? why : k.note);
      const key = el('button', `dtk-key${wait === i ? ' ask' : ''}`, wait === i ? 'Bấm phím…' : off ? 'Gán phím' : k.label), drop = el('button', 'dtk-drop', 'Cất');
      key.onclick = () => { wait = wait === i ? null : i; why = ''; draw(); };
      drop.onclick = () => { wait = null; kit.dropKey(binds, i); draw(); }; drop.title = 'Bỏ khỏi thanh chiêu';
      e.append(key); if (!off) e.append(drop); list.append(e);
    });
    reset.onclick = () => { wait = null; kit.resetKeys(binds); draw(); };
    root.replaceChildren(el('h3', '', 'Vũ khí đánh thường, chuột trái'), ways,
      el('p', '', kit.basics.length < 2 ? 'Chưa mang pháp khí nào có chiêu. Đặt kiếm, đao hay pháp khí khác vào kinh mạch thì chọn được ở đây.' : 'Pháp khí chỉ đổi tầm, nhịp và hình. Sát thương mỗi hiệp như nhau.'),
      el('h3', '', 'Skill trên thanh chiêu'), list, el('p', '', 'Bấm vào phím rồi bấm phím mới, dùng được cả chuột phải và chuột giữa. Chiêu đã cất vẫn dùng được trong trận: Esc, thẻ Thủ đoạn.'), reset);
  };
  const take = (e, code) => {
    if (wait === null || !root.isConnected) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat) return;
    why = code === 'Escape' ? '' : kit.bindKey(binds, wait, code) ?? '';
    if (why) why += ', hãy bấm phím khác.'; else wait = null;
    draw();
  };
  const onKey = (e) => take(e, e.code), onMouse = (e) => { if (e.button) take(e, `Mouse${e.button}`); }, noMenu = (e) => { if (root.contains(e.target)) e.preventDefault(); };
  window.addEventListener('keydown', onKey, true); window.addEventListener('pointerdown', onMouse, true); window.addEventListener('contextmenu', noMenu, true);
  draw();
  return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('pointerdown', onMouse, true); window.removeEventListener('contextmenu', noMenu, true); css.remove(); root.remove(); };
}
