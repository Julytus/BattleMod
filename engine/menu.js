// Bảng chọn: chế độ, cài đặt, hình có sẵn, tạm dừng, kết quả.
import { IMAGES } from './images.js';
import { QUALITY, settings, saveSettings } from './settings.js';
import { el } from './util.js';

const INTRO = 'Bản thử đánh thời gian thực. Chỉ số lấy từ nhân vật của bạn, quái cùng cảnh giới. Thắng thua không ảnh hưởng tới kiếp đang chơi.';

export function makeMenu(c) {
  const { app, hud, game, keys, mouse, hooks, undo, close, resolution, sfx, urlOf, skills, layout, perf } = c;
  const { RULES, MODES } = c.data;

  const box = el('div', 'dt-box'), card = el('div', 'dt-card');
  box.append(card); hud.append(box);
  const choice = (label, options, key, apply) => {
    const row = el('div', 'dt-set'); row.append(el('span', '', label));
    const btns = options.map(([v, t]) => { const b = el('button', '', t); b.onclick = () => { settings[key] = v; saveSettings(); apply(); paint(); }; row.append(b); return [v, b]; });
    const paint = () => btns.forEach(([v, b]) => b.setAttribute('aria-pressed', String(settings[key] === v)));
    paint(); return row;
  };
  const menu = (title, text) => {
    card.replaceChildren(el('h2', '', title), el('p', '', text));
    if (game.playing) { const b = el('button', '', 'Đánh tiếp'); b.onclick = resume; b.style.marginBottom = '10px'; card.append(b); }
    const modes = el('div', 'dt-modes');
    for (const [id, m] of Object.entries(MODES)) { const b = el('button', '', m.name); b.append(el('small', '', m.note)); b.onclick = () => c.start(id); modes.append(b); }
    const keysList = el('ul', 'dt-keys');
    for (const t of ['WASD: di chuyển', 'Space: lướt né', ...skills.map((s) => `${s.label}: ${s.name}`), 'Esc: tạm dừng', 'R: nạp lại file', 'F9: thoát']) keysList.append(el('li', '', t));
    const quit = el('button', '', 'Thoát đấu trường'); quit.onclick = close;
    const pics = el('button', '', 'Xem hình có sẵn'); pics.onclick = gallery;
    const again = el('button', '', 'Nạp lại file (R)'); again.onclick = () => hooks.reload();
    const actions = el('div', 'dt-actions'); actions.append(quit, again, pics);
    card.append(modes,
      choice('Hình mỗi giây', [[30, '30'], [60, '60']], 'fps', () => { app.ticker.maxFPS = settings.fps; perf.reset(); }),
      choice('Hiệu ứng', Object.entries(QUALITY).map(([k, q]) => [k, q.name]), 'quality', () => { app.renderer.resolution = resolution(); app.resize(); layout(); }),
      keysList, actions);
    box.hidden = false;
  };
  /** Bảng hình có sẵn: bấm để chép tên. */
  const gallery = () => {
    const back = el('button', '', 'Quay lại'), grid = el('div', 'dt-gallery'), title = game.paused ? 'Tạm dừng' : 'Đấu trường';
    back.onclick = () => menu(title, INTRO);
    const tip = el('p', '', 'Bấm vào hình để chép tên, rồi dán vào file skills.js hoặc looks.js của hệ.');
    for (const n of IMAGES) {
      const b = el('button'), i = el('img'); i.src = urlOf(n); i.alt = ''; i.loading = 'lazy';
      b.append(i, n); b.onclick = () => { navigator.clipboard?.writeText(n).then(() => { tip.textContent = `Đã chép: ${n}`; }, () => { tip.textContent = `Tên hình: ${n}`; }); };
      grid.append(b);
    }
    back.style.marginBottom = '14px';
    card.replaceChildren(el('h2', '', 'Hình có sẵn'), tip, back, grid); card.scrollTop = 0;
  };
  const showMenu = () => { if (!game.playing || game.paused) return; game.paused = true; keys.clear(); mouse.down = false; menu('Tạm dừng', `Đã đánh ${Math.round(game.time)} giây.`); };
  const resume = () => { game.paused = false; box.hidden = true; game.acc = 0; perf.reset(); };
  const finish = (won) => {
    game.playing = false; keys.clear(); mouse.down = false; sfx(won ? 'combat-win' : 'combat-lose');
    const p = perf.read(), text = `${game.mode.name}: ${Math.round(game.time)} giây, bằng khoảng ${Math.max(1, Math.round(game.time / RULES.turn))} hiệp. Trung bình ${(perf.all / (perf.sum / 1000)).toFixed(0)} hình/giây, thấp nhất ${p.low.toFixed(0)}.`;
    const t = setTimeout(() => { if (!game.closed && !game.playing) menu(won ? 'Thắng' : 'Bại trận', text); }, 900);
    undo.push(() => clearTimeout(t));
  };
  return { box, home: () => menu('Đấu trường', INTRO), showMenu, resume, finish };
}
