// Bảng tạm dừng của trận thật: năm thẻ, mỗi thẻ một việc. Số liệu và việc cần làm lấy từ c.tran.lists, ở đây chỉ dựng hình.
import { settings, saveSettings } from './settings.js';
import { el } from './util.js';

let lastTab = 'tui'; // mở lại thì về đúng thẻ vừa xem

/** keysList, choices: phần cài đặt dùng chung với sân tập. */
export function makeTranMenu(c, card, resume, { choices, keysList }) {
  const { TRAN } = c.data, { lists } = c.tran;
  const quickKeys = TRAN.bagKeys.map((k) => k.slice(3));
  let hovered = null, catching = null, draw = () => {};

  /** Một dòng bấm được: hình, tên, công dụng, số bên phải. why: vì sao chưa dùng được. ask: việc không lấy lại được, bấm hai lần. */
  const row = ({ id, icon, name, note, side, tag, why, ask, run }) => {
    const b = el('button', 'dt-row'), pic = el('span', 'dt-row-pic'), text = el('span', 'dt-row-text'), info = el('small', '', why || note || '');
    if (icon) { const img = el('img'); img.src = icon; img.alt = ''; img.onerror = () => img.remove(); pic.append(img); }
    if (tag) pic.append(el('kbd', '', tag));
    text.append(el('b', '', name), info); b.append(pic, text);
    if (side) b.append(el('span', 'dt-row-side', side));
    if (!icon && !tag) pic.remove();
    b.classList.toggle('risky', !!ask); b.title = why ? `${name}: ${why}` : note ?? '';
    if (why) { b.setAttribute('aria-disabled', 'true'); b.classList.add('off'); }
    let asked = !ask;
    b.onclick = () => {
      if (why) return;
      if (!asked) { asked = true; info.textContent = ask; b.classList.add('ask'); return; }
      resume(); run();
    };
    if (id) { b.onpointerenter = () => { hovered = id; }; b.onpointerleave = () => { if (hovered === id) hovered = null; }; }
    return b;
  };
  const group = (box, title, list, hint) => {
    if (!list.length) return;
    const head = el('h3', '', title); if (hint) head.append(el('small', '', hint));
    const grid = el('div', 'dt-rows'); grid.append(...list.map(row)); box.append(head, grid);
  };
  const empty = (box, text) => { if (!box.childElementCount) box.append(el('p', 'dt-none', text)); };

  const TABS = [
    ['tui', 'Đan, phù', (box) => {
      for (const [title, list] of lists.bag()) group(box, title, list);
      if (box.childElementCount) box.prepend(el('p', 'dt-tip', `Bấm vào món để dùng ngay. Rê chuột lên món rồi bấm ${quickKeys.join(' ')} để đổi phím nhanh.`));
      empty(box, 'Trong túi không có món nào dùng được khi đánh.');
    }],
    ['chieu', 'Đánh thường, chiêu', (box) => {
      const ways = lists.basics(), pick = el('div', 'dt-rows');
      for (const k of ways) { const b = row(k); b.setAttribute('aria-pressed', String(k.on)); b.onclick = () => { k.run(); draw(); }; pick.append(b); }
      box.append(el('h3', '', 'Đánh thường, chuột trái'), pick);
      if (ways.length < 2) box.append(el('p', 'dt-tip', 'Chưa mang pháp khí nào có chiêu. Đặt kiếm, đao hay pháp khí khác vào kinh mạch thì chọn được ở đây.'));
      const tip = el('p', 'dt-tip', 'Bấm vào chiêu rồi bấm phím muốn gán, dùng được cả chuột phải và chuột giữa. Phím đang có chủ thì hai chiêu đổi phím cho nhau. Bấm Delete để cất chiêu khỏi thanh.');
      box.append(tip);
      for (const [title, list] of lists.skills()) {
        if (!list.length) continue;
        const grid = el('div', 'dt-rows');
        for (const k of list) {
          const b = row({ ...k, side: k.key }), cap = b.querySelector('.dt-row-side');
          cap.classList.add('dt-cap'); b.classList.toggle('nokey', k.off); b.title = k.note;
          b.onclick = () => { const same = catching?.at === k.at; draw(); if (same) return; wait(k.at); };
          b.dataset.at = k.at; grid.append(b);
        }
        box.append(el('h3', '', title), grid);
      }
      const reset = el('button', 'dt-reset', 'Trả về phím mặc định'); reset.onclick = () => { c.tran.resetKeys(); draw(); }; box.append(reset);
    }],
    ['thu_doan', 'Thủ đoạn', (box) => { for (const [title, list, hint] of lists.tricks()) group(box, title, list, hint); empty(box, 'Chưa có thủ đoạn nào.'); }],
    ['roi', 'Rời trận', (box) => { const { why, list } = lists.leave(); if (why) box.append(el('p', 'dt-tip', why)); group(box, 'Chọn cách rời trận', list, 'Chạy hụt thì mất hết lượt này'); empty(box, 'Không có cách nào.'); }],
    ['cai_dat', 'Cài đặt, phím', (box) => { box.append(...choices(), el('h3', '', 'Phím'), keysList()); }],
  ];

  /** Chờ người chơi bấm phím cho chiêu thứ at. */
  const wait = (at) => { catching = { at }; const b = card.querySelector(`[data-at="${at}"]`); b.classList.add('ask'); b.querySelector('.dt-cap').textContent = 'Bấm phím…'; };
  const redraw = () => { const body = card.querySelector('.dt-body'), at = body.scrollTop; draw(); card.querySelector('.dt-body').scrollTop = at; };
  const open = (tab) => {
    if (tab) lastTab = tab;
    if (lastTab === 'roi') lastTab = 'tui'; // không mở sẵn thẻ này, dễ bấm nhầm mà mất đồ
    const head = el('div', 'dt-head'), title = el('div'), go = el('button', 'dt-go', 'Đánh tiếp (Esc)'), tabs = el('div', 'dt-tabs'), body = el('div', 'dt-body');
    title.append(el('h2', '', 'Tạm dừng'), el('p', '', lists.summary())); go.onclick = resume; head.append(title, go);
    draw = () => {
      hovered = catching = null; body.replaceChildren(); body.scrollTop = 0;
      TABS.find(([id]) => id === lastTab)[2](body);
      for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.tab === lastTab));
    };
    TABS.forEach(([id, name], i) => { const b = el('button'); b.dataset.tab = id; b.append(el('kbd', '', String(i + 1)), name); b.onclick = () => { lastTab = id; draw(); }; tabs.append(b); });
    card.classList.add('dt-wide'); card.replaceChildren(head, tabs, body); draw();
  };
  /** Phím khi bảng đang mở: 1 tới 5 đổi thẻ, phím nhanh thì gán cho món đang rê chuột, đang chờ gán chiêu thì nhận mọi phím. Trả true nếu đã dùng phím này. */
  const key = (code, repeat) => {
    if (catching) {
      if (repeat || /^F\d+$/.test(code)) return !!repeat;
      const { at } = catching, why = code === 'Escape' ? '' : ['Delete', 'Backspace'].includes(code) ? c.tran.dropKey(at) : c.tran.bindKey(at, code);
      redraw(); if (why) { wait(at); card.querySelector(`[data-at="${at}"] small`).textContent = `${why}, hãy bấm phím khác.`; }
      return true;
    }
    if (repeat) return false;
    const tab = TABS[+code.replace('Digit', '') - 1], slot = TRAN.bagKeys.indexOf(code);
    if (code.startsWith('Digit') && tab) { lastTab = tab[0]; draw(); return true; }
    if (slot >= 0 && hovered && lastTab === 'tui') { settings.quick = c.tran.setQuick(slot, hovered); saveSettings(); redraw(); return true; }
    return false;
  };
  return { open, key };
}
