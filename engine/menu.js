// Bảng chọn: chế độ, cài đặt, tạm dừng, kết quả.
import { QUALITY, settings, saveSettings } from './settings.js';
import { el } from './util.js';

const INTRO = 'Sân tập đánh thời gian thực. Chỉ số lấy từ nhân vật của bạn, quái cùng cảnh giới. Thắng thua ở đây không ảnh hưởng tới kiếp đang chơi.';

export function makeMenu(c) {
  const { app, hud, game, keys, mouse, hooks, undo, close, resolution, sfx, skills, layout, perf } = c;
  const { RULES, MODES, TIERS, TRAN } = c.data;

  const box = el('div', 'dt-box'), card = el('div', 'dt-card');
  box.append(card); hud.append(box);
  const choice = (label, options, key, apply) => {
    const row = el('div', 'dt-set'); row.append(el('span', '', label));
    const btns = options.map(([v, t]) => { const b = el('button', '', t); b.onclick = () => { settings[key] = v; saveSettings(); apply(); paint(); }; row.append(b); return [v, b]; });
    const paint = () => btns.forEach(([v, b]) => b.setAttribute('aria-pressed', String(settings[key] === v)));
    paint(); return row;
  };
  const choices = () => [
    choice('Hình mỗi giây', [[30, '30'], [60, '60']], 'fps', () => { app.ticker.maxFPS = settings.fps; perf.reset(); }),
    choice('Hiệu ứng', Object.entries(QUALITY).map(([k, q]) => [k, q.name]), 'quality', () => { app.renderer.resolution = resolution(); app.resize(); layout(); }),
    choice('Giảm chớp và rung', [[false, 'Tắt'], [true, 'Bật']], 'calm', () => {}),
  ];
  const keysOf = () => {
    const list = el('ul', 'dt-keys');
    for (const t of ['WASD: di chuyển', 'Space: lướt né', ...skills.map((s) => `${s.label}: ${s.name}${s.tier === undefined ? '' : ` (${TIERS[s.tier]})`}`), ...(c.tran?.specials ?? []).map((k) => `${k.label}: ${k.name}`), 'Esc: tạm dừng', ...(c.dev?.keys ?? []), ...(c.tran ? [`${TRAN.bagKeys.map((k) => k.slice(3)).join(' ')}: đan, phù`] : [`${hooks.key}: thoát`])]) list.append(el('li', '', t));
    return list;
  };
  const menu = (title, text) => {
    card.replaceChildren(el('h2', '', title), el('p', '', text));
    if (game.playing) { const b = el('button', '', 'Đánh tiếp'); b.onclick = resume; b.style.marginBottom = '10px'; card.append(b); }
    const modes = el('div', 'dt-modes');
    for (const [id, m] of Object.entries(MODES)) { const b = el('button', '', m.name); b.append(el('small', '', m.note)); b.onclick = () => c.start(id); modes.append(b); }
    const quit = el('button', '', 'Thoát đấu trường'); quit.onclick = close;
    const actions = el('div', 'dt-actions'); actions.append(quit);
    card.append(modes, ...choices(), keysOf(), actions);
    box.hidden = false;
  };
  /** tab: thẻ mở sẵn ở bảng của trận thật. Hàm này cũng nhận sự kiện blur, nên chỉ lấy khi là chữ. */
  const showMenu = (tab) => { if (!game.playing || game.paused) return; game.paused = true; keys.clear(); mouse.down = false; if (tranMenu) { tranMenu.open(typeof tab === 'string' ? tab : undefined); box.hidden = false; } else menu('Tạm dừng', `Đã đánh ${Math.round(game.time)} giây.`); };
  const resume = () => { game.paused = false; box.hidden = true; game.acc = 0; perf.reset(); };
  const finish = (won) => {
    game.playing = false; keys.clear(); mouse.down = false; sfx(won ? 'combat-win' : 'combat-lose');
    const text = `${game.mode.name}: ${Math.round(game.time)} giây, bằng khoảng ${Math.max(1, Math.round(game.time / RULES.turn))} hiệp.`;
    const t = setTimeout(() => { if (!game.closed && !game.playing) menu(won ? 'Thắng' : 'Bại trận', text); }, 900);
    undo.push(() => clearTimeout(t));
  };
  const tranMenu = c.tran && c.data.makeTranMenu(c, card, resume, { choices, keysList: keysOf });
  return { box, menuKey: (code, repeat) => tranMenu?.key(code, repeat), home: () => menu('Đấu trường', INTRO), showMenu, resume, finish };
}
