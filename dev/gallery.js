// DUYỆT CHIÊU: xem lần lượt mọi chiêu của game ở Bãi tập. Bảng dev gọi draw và frame; tools/soi.mjs gọi list, play, stats, spot qua arena.dev.gallery.
import { settings } from '../engine/settings.js';
import { el } from '../engine/util.js';

const FILTERS = [['nguon', 'Nguồn', { ta: 'Người chơi', dich: 'Địch' }], ['he', 'Hệ'], ['dang', 'Dạng', { cong: 'Công', khong_che: 'Khống chế', thu: 'Thủ', hoi_phuc: 'Hồi phục' }], ['pham', 'Phạm vi', { single: 'Đơn', spread: 'Lan', all: 'Cả phe địch', allies: 'Đồng đội', self: 'Bản thân', weakest: 'Người yếu nhất' }], ['nhom', 'Nhóm']];
const SHOWN = 120, WAIT = 1.3; // số dòng hiện trong bảng, giây giữa hai chiêu khi tự chạy

export function makeGallery(c) {
  const { game, content, api, mouse, perform, clearShots, clearFx } = c, form = c.data.makeForm(c.tt, c.data);
  const saved = settings.dev.gallery ??= { filter: {}, at: 0, auto: false };

  const heroSkill = (item) => ({ ...item.chieu, id: item.id, he: item.he, ...(item.tag?.includes('the') && item.chieu.dang === 'cong' ? { body: true } : {}) }); // body: đòn thể tu, xếp như luật gốc
  const all = [...[...content.items.values()].filter((i) => i.chieu && i.loai !== 'phu_luc').map((i) => ['ta', heroSkill(i)]), ...[...content.chieuDich.values()].map((k) => ['dich', { ...k, he: [k.he ?? 'vo_sac'].flat() }])]
    .map(([nguon, skill], i) => ({ i, nguon, skill, id: skill.id, ten: skill.ten, he: skill.he[0] ?? 'vo_sac', dang: skill.dang, pham: form.scopeOf(skill), nhom: form.familyOf(skill) }));
  const list = () => all.map(({ skill, ...rest }) => rest);

  let stand = {}; // chỗ đứng lúc đầu, để lần chụp nào cũng như nhau
  const reset = () => {
    const { me, foes } = game;
    if (stand.me !== me) stand = { me, at: [me, ...foes].map((u) => [u, u.x, u.y]) };
    clearShots(); clearFx(); game.shake = 0;
    for (const [u, x, y] of stand.at) Object.assign(u, { x, y, vx: 0, vy: 0, effects: {}, charge: null, flash: 0, safe: 0, immune: 0 });
  };
  const buildAtk = ({ skill, nguon }) => form.makeAtk(game.me, skill, nguon === 'ta' ? form.heroForm(skill) : form.foeForm(skill), () => {});
  /** Chờ hình đạn của chiêu thứ i tải xong, để lần chụp đầu không thiếu hình. */
  const ready = async (i) => { const { image, frames } = buildAtk(all[i]).shape; if (image) await c.picture(image, !image.includes('.'), frames).ready; };
  /** Nhân vật ra chiêu thứ i vào bù nhìn giữa. fresh: dọn sân và về chỗ cũ trước. */
  const play = (i, fresh) => {
    if (!game.playing || !game.mode.training) c.start('training');
    if (fresh) reset();
    const { me } = game, { skill } = all[i], foe = game.foes[Math.floor(game.foes.length / 2)];
    if (foe) { mouse.x = foe.x; mouse.y = foe.y; }
    if (form.isDirect(skill)) { api.look(form.directLook(skill), 'cast', { x: me.x, y: me.y, angle: 0, size: 90 }); return; }
    const { atk, shape } = buildAtk(all[i]);
    perform(me, atk, shape, `duyệt chiêu ${skill.id}`);
  };
  /** Số chiêu theo nhóm. lost: chiêu không có nhóm. old: chiêu còn dùng khuôn chung theo phạm vi. */
  const stats = () => Object.fromEntries(['ta', 'dich'].map((nguon) => {
    const own = all.filter((s) => s.nguon === nguon), families = {};
    for (const s of own) if (s.nhom) families[s.nhom] = (families[s.nhom] ?? 0) + 1;
    return [nguon, { count: own.length, families, lost: own.filter((s) => !s.nhom).map((s) => s.id), old: own.filter((s) => nguon === 'dich' || !form.ownForm(s.skill)).length }];
  }));
  /** Điểm giữa người chơi và bù nhìn, để chụp cho cân. */
  const spot = () => { const { x, y } = game.foes[Math.floor(game.foes.length / 2)] ?? game.me, me = stand.at?.[0] ?? [0, game.me.x, game.me.y]; return { x: (me[1] + x) / 2, y: (me[2] + y) / 2 }; };

  // --- thẻ trong bảng dev ---
  const matches = () => all.filter((s) => FILTERS.every(([k]) => !saved.filter[k] || s[k] === saved.filter[k]));
  let nextAt = 0;
  const go = (step) => {
    const found = matches();
    if (!found.length) return;
    saved.at = (saved.at + step + found.length) % found.length; nextAt = game.time + WAIT;
    play(found[saved.at].i);
  };
  const draw = (body, { button, row, show }) => {
    const found = matches(), now = found[saved.at = Math.min(saved.at, Math.max(0, found.length - 1))];
    for (const [k, name, words] of FILTERS) {
      const box = el('select'), values = [...new Set(all.map((s) => s[k]))].sort();
      box.append(new Option('Tất cả', ''), ...values.map((v) => new Option(words?.[v] ?? (v || 'không có'), v))); box.value = saved.filter[k] ?? '';
      box.onchange = () => { saved.filter[k] = box.value; saved.at = 0; box.blur(); show(); };
      body.append(row(name, box));
    }
    body.append(row('', button('Trước', () => { go(-1); show(); }), button('Ra lại', () => go(0)), button('Sau', () => { go(1); show(); }), button('Tự chạy', () => { saved.auto = !saved.auto; if (saved.auto) go(0); }, () => saved.auto)),
      el('p', '', now ? `${saved.at + 1}/${found.length}: ${now.ten} · ${now.nhom || 'không có nhóm'} · ${now.he} · ${now.id}` : 'Không có chiêu nào khớp'));
    const from = Math.floor(saved.at / SHOWN) * SHOWN;
    body.append(row('', ...found.slice(from, from + SHOWN).map((s, n) => button(s.ten, () => { saved.at = from + n; go(0); show(); }, () => saved.at === from + n))));
  };
  /** Tự chạy. Trả true khi vừa sang chiêu khác. */
  const frame = () => {
    if (game.time + WAIT < nextAt) nextAt = 0; // trận mới, giờ chạy lại từ đầu
    if (!saved.auto || !game.playing || game.paused || !game.mode.training || game.time < nextAt) return false;
    go(1);
    return true;
  };
  return { list, ready, play, stats, spot, draw, frame };
}
