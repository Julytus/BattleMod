// DUYỆT CHIÊU: xem lần lượt mọi chiêu của game ở Bãi tập. Bảng dev gọi draw và frame; tools/soi.mjs gọi list, play, stats, spot qua arena.dev.gallery.
import { settings } from '../engine/settings.js';
import { el } from '../engine/util.js';

const FILTERS = [['nguon', 'Nguồn', { ta: 'Người chơi', dich: 'Địch' }], ['he', 'Hệ'], ['dang', 'Dạng', { cong: 'Công', khong_che: 'Khống chế', thu: 'Thủ', hoi_phuc: 'Hồi phục' }], ['pham', 'Phạm vi', { single: 'Đơn', spread: 'Lan', all: 'Cả phe địch', allies: 'Đồng đội', self: 'Bản thân', weakest: 'Người yếu nhất' }], ['nhom', 'Nhóm'], ['loi', 'Lối diễn']];
const SHOWN = 120, WAIT = 1.3; // số dòng hiện trong bảng, giây giữa hai chiêu khi tự chạy

export function makeGallery(c) {
  const { game, content, api, mouse, perform, clearShots, clearFx } = c, form = c.data.makeForm(c.tt, c.data);
  const saved = settings.dev.gallery ??= { filter: {}, at: 0, auto: false };

  const heroSkill = (item) => ({ ...item.chieu, id: item.id, he: item.he, ...(item.tag?.includes('the') && item.chieu.dang === 'cong' ? { body: true } : {}) }); // body: đòn thể tu, xếp như luật gốc
  const all = [...[...content.items.values()].filter((i) => i.chieu && i.loai !== 'phu_luc').map((i) => ['ta', heroSkill(i)]), ...[...content.chieuDich.values()].map((k) => ['dich', { ...k, he: [k.he ?? 'vo_sac'].flat() }])]
    .map(([nguon, skill], i) => ({ i, nguon, skill, id: skill.id, ten: skill.ten, he: skill.he[0] ?? 'vo_sac', dang: skill.dang, pham: form.scopeOf(skill), nhom: form.familyOf(skill), loi: form.loiOf(skill) }));
  const list = () => all.map(({ skill, ...rest }) => rest);

  let turn = 0; // xoay hàng bù nhìn quanh mình bấy nhiêu radian, để xem chiêu bắn ngang
  let stand = {}; // chỗ đứng lúc đầu, để lần chụp nào cũng như nhau
  const reset = () => {
    const { me, foes } = game;
    if (stand.me !== me) stand = { me, at: [me, ...foes].map((u) => [u, u.x, u.y]) };
    clearShots(); clearFx(); game.shake = 0;
    const [, mx, my] = stand.at[0], cos = Math.cos(turn), sin = Math.sin(turn);
    for (const [u, x, y] of stand.at) Object.assign(u, { x: mx + (x - mx) * cos - (y - my) * sin, y: my + (x - mx) * sin + (y - my) * cos, vx: 0, vy: 0, effects: {}, charge: null, flash: 0, safe: 0, immune: 0 });
  };
  const buildAtk = ({ skill, nguon }) => form.makeAtk(game.me, skill, nguon === 'ta' ? form.heroForm(skill) : form.foeForm(skill), () => {});
  const load = ({ image, frames }) => c.picture(image, !image.includes('.'), frames).ready; // sân tập không có trận nên không ai tải trước hình của chất liệu
  /** Chờ hình của chiêu thứ i tải xong, để lần chụp đầu không thiếu hình. */
  const ready = async (i) => { const { image, frames } = buildAtk(all[i]).shape; await Promise.all([...(image ? [{ image, frames }] : []), ...form.picturesOf(all[i].skill)].map(load)); };
  /** Ra một chiêu vào bù nhìn giữa. */
  const cast = (skill, atk, shape) => {
    const { me } = game;
    if (!form.isDirect(skill)) { perform(me, atk, shape, `duyệt chiêu ${skill.id}`); return; }
    const on = ['allies', 'weakest'].includes(form.scopeOf(skill)) ? [me, ...game.foes.slice(1, 4)] : [me]; // sân tập không có đồng đội nên mượn bù nhìn
    api.look(form.directLook(me, skill), 'cast', { x: me.x, y: me.y, angle: 0, size: 90, from: me, on });
  };
  const aimAt = (foe) => { if (foe) { mouse.x = foe.x; mouse.y = foe.y; } };
  /** Nhân vật ra chiêu thứ i vào bù nhìn giữa. fresh: dọn sân và về chỗ cũ trước. */
  const play = (i, fresh) => {
    if (!game.playing || !game.mode.training) c.start('training');
    if (fresh) reset();
    const { skill } = all[i], { atk, shape } = buildAtk(all[i]);
    aimAt(game.foes[Math.floor(game.foes.length / 2)]);
    cast(skill, atk, shape);
  };
  /** Số chiêu theo nhóm. lost: chiêu không có nhóm. old: chiêu không ra lối diễn nào. temp: chiêu đi tạm lối khác vì nhóm chưa có lối riêng. */
  const stats = () => Object.fromEntries(['ta', 'dich'].map((nguon) => {
    const own = all.filter((s) => s.nguon === nguon), families = {};
    for (const s of own) if (s.nhom) families[s.nhom] = (families[s.nhom] ?? 0) + 1;
    return [nguon, { count: own.length, families, lost: own.filter((s) => !s.nhom).map((s) => s.id), old: own.filter((s) => !(nguon === 'ta' && form.ownForm(s.skill)) && !c.data.DIEN[s.loi]).length, temp: own.filter((s) => c.data.HO_TAM[s.nhom]).length }];
  }));
  /** Điểm giữa người chơi và bù nhìn, để chụp cho cân. */
  const spot = () => { const { x, y } = game.foes[Math.floor(game.foes.length / 2)] ?? game.me, me = stand.at?.[0] ?? [0, game.me.x, game.me.y]; return { x: (me[1] + x) / 2, y: (me[2] + y) / 2 }; };

  // --- thử từng hàm vẽ ---
  const PICS = ['chem_1', 'nen', 'manh_vo', 'img/ngoai/hoa/no.webp', 'img/loi/set_tim_1.webp'];
  const TRIES = {
    burst: (fx, me, foe) => fx.burst('manh_vo', foe.x, foe.y, { count: 22, speed: [120, 420], gravity: 500, spin: 360, size: [34, 12], seconds: 0.9, color: 0x7d5a2a, color2: 0x2b2b2b }),
    sheet: (fx, me, foe) => fx.sheet('img/ngoai/hoa/no.webp', foe.x, foe.y, { cols: 5, rows: 5, from: 230, seconds: 0.8 }),
    sweep: (fx, me, foe) => fx.sweep('chem_1', foe.x, foe.y, { arc: 250, mid: 135, size: 260, seconds: 0.9, color: 0x2f6fa8 }),
    flow: (fx, me, foe) => fx.flow('img/loi/set_tim_1.webp', me, foe, { height: 90, seconds: 0.9 }),
    decal: (fx, me, foe) => fx.decal('nen', foe.x, foe.y + 50, { size: 240, color: 0x2b2b2b }),
    trail: (fx, me, foe) => { const p = { x: me.x, y: me.y, life: 1 }, go = () => { p.x += (foe.x - me.x) / 16 + 6; p.y += (foe.y - me.y) / 16; p.life -= 1 / 24; if (p.life > 0) fx.after(0.02, go); }; go(); fx.trail(p, { color: 0xc2401c, width: 44, long: 0.4 }); },
    ghost: (fx, me) => { me.vx = 1500; fx.ghost(me, { count: 6, every: 0.04, seconds: 0.6 }); },
    camera: (fx, me, foe) => { fx.camera({ kick: 22, zoom: 0.08, dim: 0.5, dimSeconds: 0.6, freeze: 0.08 }); fx.flash(foe.x, foe.y, 0xc2401c, 200); },
  };
  /** Bắn một hàm vẽ ngay tại quái gần giữa, không đổi chế độ. */
  const fire = (name) => { const foe = game.foes[Math.floor(game.foes.length / 2)]; if (foe && name !== 'ghost') TRIES[name](api.fx, game.me, foe); else if (foe) api.fx.ghost(foe, { count: 2 }); };
  const chats = Object.keys(c.data.CHAT).map((he) => `chat:${he}`);
  // Mỗi lối diễn trên đủ mười hệ, mọi phạm vi, kể cả hệ mà game chưa có chiêu nào: để so các hệ cạnh nhau
  const SCOPES = { direct: ['self', 'allies'], look: ['single', 'body', 'spread', 'all'] };
  const DANG = Object.fromEntries(Object.entries(c.data.HO_DANG).map(([dang, loi]) => [loi, dang]));
  const styles = Object.entries(c.data.DIEN).flatMap(([loi, d]) => SCOPES[d.direct ? 'direct' : 'look'].flatMap((pham) => Object.keys(c.data.CHAT).map((he) => ({ i: `dien:${loi}:${pham}:${he}`, ten: `${loi} ${he}`, nguon: 'ta', loi, dien: loi, pham, he }))));
  const tryStyle = async (name) => {
    const [, loi, pham, he] = name.split(':'), dien = c.data.DIEN[loi], body = pham === 'body', scope = body ? 'single' : pham;
    // chiêu giả mang tên hệ và phạm vi; lối thì ép thẳng, không qua nhóm hình
    const skill = { id: `thu.${loi}.${he}`, ten: 'Thử', dang: dien.direct ? DANG[loi] ?? 'thu' : 'cong', lenh: DANG[loi] === 'lenh', scope, he: [he], hoi: 2, phi: 6, body, loi };
    await Promise.all(form.picturesOf(skill).map(load));
    const { atk, shape } = form.makeAtk(game.me, skill, form.heroForm(skill), () => {});
    if (shape.image) await load({ image: shape.image, frames: shape.frames });
    return { atk, shape, go: () => { aimAt(game.foes[Math.floor(game.foes.length / 2)]); cast(skill, atk, shape); } };
  };
  /** Thử một hàm vẽ, hoặc cả chất liệu của một hệ (tên có 'chat:' ở đầu). */
  const tryFx = async (name, fresh) => {
    if (!game.playing || !game.mode.training) c.start('training');
    if (name.startsWith('dien:')) { const { go } = await tryStyle(name); if (fresh) reset(); go(); return; }
    const he = name.startsWith('chat:') ? [name.slice(5)] : null;
    await Promise.all(he ? form.picturesOf({ id: 'thu', he }).map(load) : PICS.map((image) => load({ image })));
    if (fresh) reset();
    if (he) { const { me, foes } = game, foe = foes[Math.floor(foes.length / 2)], from = { x: me.x, y: me.y }, to = { x: foe.x, y: foe.y }, chat = form.chatOf({ he }); api.look({ look: { cast: 'thu_chat' }, color: chat.mau, chat }, 'cast', { ...from, from, to, angle: Math.atan2(to.y - from.y, to.x - from.x), size: 90 }); return; }
    TRIES[name](api.fx, game.me, game.foes[Math.floor(game.foes.length / 2)]);
  };

  // --- chiêu mẫu: chọn một chiêu, rồi chuột trái ở Bãi tập bắn chiêu đó theo hướng ngắm ---
  const SAMPLES = { 'dien:kiem_phi:all:kim': ['Vạn Kiếm Trận', 'Kim, cả phe: kiếm khí tụ thành vòng, xoay nhanh dần rồi tỏa ra, vòng chém quét hết vùng'], 'dien:no_bao:single:hoa': ['Hỏa Long', 'Hỏa, một mục tiêu: rồng lửa bay tới, quấn quanh địch rồi nổ'], 'dien:loi_giang:all:loi': ['Vạn Lôi Giáng', 'Lôi, cả phe: trời tối, sét đuổi từ ngoài vào, tia lớn chốt ở giữa'] };
  const SAMPLE_WAIT = 1.4; // giây giữa hai lần ra chiêu mẫu khi giữ chuột
  let held = null, lastCd = 0; // held: đòn đang giữ; false là đang dựng
  const build = (name) => { held = false; return tryStyle(name).then((h) => { if (saved.sample === name) held = h; }); };
  const pick = async (name) => {
    saved.sample = name; held = null;
    if (!name) { c.applyTiers(); return; }
    if (!game.playing || !game.mode.training) c.start('training');
    await build(name);
  };
  /** Mỗi khung hình: giữ chiêu mẫu ở chuột trái, vì đổi bậc hay vào lại sân thì lõi dựng lại chiêu gốc. */
  const holdSample = () => {
    const i = c.skills.findIndex((s) => s.key === 'mouse'), s = c.skills[i];
    if (!saved.sample || !s || !game.me || !game.playing || !game.mode.training) return;
    if (!held) { if (held === null) build(saved.sample); return; }
    if (s.atk !== held.atk) Object.assign(s, { atk: held.atk, shape: held.shape });
    if (game.me.cds[i] > lastCd) game.me.cds[i] = SAMPLE_WAIT;
    lastCd = game.me.cds[i];
  };
  const drawSamples = (body, { button, row, show, note }) => {
    body.append(row('', ...Object.entries(SAMPLES).map(([name, [title]]) => button(title, () => { pick(name).then(show); }, () => saved.sample === name)), button('Chiêu cũ', () => { pick(null).then(show); }, () => !saved.sample)),
      note(SAMPLES[saved.sample]?.[1] ?? 'Chọn một chiêu ở trên.'), note('Bấm hoặc giữ chuột trái trong sân để bắn theo hướng ngắm. Muốn xem kỹ thì chỉnh Tốc độ.'));
  };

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
    body.append(row('Hàm vẽ', ...Object.keys(TRIES).map((n) => button(n, () => tryFx(n)))), row('Chất liệu', ...chats.map((n) => button(n.slice(5), () => tryFx(n)))));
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
    holdSample();
    if (game.time + WAIT < nextAt) nextAt = 0; // trận mới, giờ chạy lại từ đầu
    if (!saved.auto || !game.playing || game.paused || !game.mode.training || game.time < nextAt) return false;
    go(1);
    return true;
  };
  return { face: (deg) => { turn = deg * Math.PI / 180; }, list, tries: Object.keys(TRIES), chats, styles, tryFx, fire, ready, play, stats, spot, draw, drawSamples, pick, frame };
}
