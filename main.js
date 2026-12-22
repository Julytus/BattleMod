// Đấu trường thời gian thực. File này chỉ lo mở sân và nạp lại file; nội dung ở data/, lõi ở engine/. Xem README.md.
// Bản dev và bản trong game dùng chung mã. tools/build.mjs xuất bản trong game, chỉ đổi dòng ID này.
const ID = 'dau_truong_dev';
const DEV = ID.endsWith('_dev'), KEY = DEV ? 'F10' : 'F9', TITLE = DEV ? 'Đấu trường (dev)' : 'Đấu trường';
const BASE = new URL(`/mods/${ID}/`, location.href).href;
const FIGHT_SCREEN = '.tran-than'; // màn đánh theo lượt của game
const INDEX = 'data/index.js'; // danh sách file nội dung
const ENGINE = ['shapes', 'check', 'style', 'textures', 'view', 'block', 'map', 'fx_particles', 'fx_shader', 'fx_khi', 'fx', 'combat', 'units', 'form', 'kit', 'tran', 'tran_menu', 'player', 'ai', 'foes', 'hud', 'menu', 'input', 'arena'].map((n) => `engine/${n}.js`)
  .concat(DEV ? ['dev/modes.js', 'dev/trial.js', 'dev/gallery.js', 'dev/panel.js'] : []);

if (DEV) window.dauTruongDev = true; // có bản dev thì bản dev giữ trận thật, bản trong game nhường

/** Đọc hụt thì thử lại hai lần: một file rớt không đáng để cả trận quay về đánh theo lượt. */
const readFile = async (f) => {
  let r;
  for (let n = 0; !r; n++) try { r = await fetch(BASE + f, { cache: 'no-store' }); } catch (e) { if (n > 1) throw e; await new Promise((ok) => setTimeout(ok, 250 * (n + 1))); }
  if (!r.ok) throw new Error(`Thiếu file ${f}`);
  return r.text();
};
const importFile = (f, version) => import(`${BASE}${f}?v=${version}`).catch((e) => { throw new Error(`${f}: ${e.message}`); });

const list = { text: null, files: [] }; // chỉ nạp lại danh sách khi file đó đổi

/** Đọc danh sách và chữ của mọi file: { files, texts, stamp }. stamp đổi nghĩa là có file vừa được sửa. */
async function readAll() {
  const index = await readFile(INDEX);
  if (index !== list.text) { list.files = (await importFile(INDEX, Date.now())).FILES; list.text = index; }
  const files = [...list.files, ...ENGINE];
  const texts = await Promise.all(files.map(readFile));
  return { files, texts, stamp: [index, ...texts].join('\0') };
}

const isTable = (v) => !!v && Object.getPrototypeOf(v) === Object.prototype;

/** Gộp mọi export vào một object. Bảng cùng tên ở nhiều file (SKILLS, LOOKS…) thì gộp mục, trùng mã thì ném lỗi. */
function merge(files, parts) {
  const data = {}, from = {};
  parts.forEach((part, i) => {
    for (const [name, value] of Object.entries(part)) {
      if (!isTable(value)) {
        if (name in data) throw new Error(`${files[i]}: "${name}" đã có ở ${from[name]['']}`);
        data[name] = value; from[name] = { '': files[i] };
        continue;
      }
      if (name in data && !isTable(data[name])) throw new Error(`${files[i]}: "${name}" đã có ở ${from[name]['']}`);
      const table = data[name] ??= {}, origins = from[name] ??= { '': files[i] };
      for (const id in value) {
        if (id in table) throw new Error(`${files[i]}: mã "${id}" trong ${name} trùng với ${origins[id]}`);
        table[id] = value[id]; origins[id] = files[i];
      }
    }
  });
  /** File khai báo một mục, để báo lỗi đúng chỗ. */
  data.origin = (name, id) => from[name]?.[id] ?? name;
  return data;
}

const loaded = { stamp: null, version: 0, parts: null }; // mã đã nạp. Trình duyệt giữ mãi mọi bản từng nạp, nên chỉ nạp lại khi có file đổi

/** Nạp mọi file bản mới nhất và kiểm tra dữ liệu. Sai thì ném lỗi có tên file. */
async function load(tt, { files, texts, stamp }) {
  if (stamp !== loaded.stamp) {
    const version = Date.now(), parts = await Promise.all(files.map((f) => importFile(f, version)));
    Object.assign(loaded, { stamp, version, parts });
  }
  const data = merge(files, loaded.parts);
  data.version = DEV ? Date.now() : loaded.version; // gắn vào địa chỉ hình: bản dev luôn lấy hình mới, bản trong game dùng lại hình đã tải
  const problems = data.check(data, tt.content);
  if (problems.length) throw new Error(problems.slice(0, 6).join('\n') + (problems.length > 6 ? `\n… và ${problems.length - 6} lỗi nữa` : ''));
  // Hình tải sẵn: tên ở đầu mọi hàm vẽ có hình (fx.image, fx.burst…) và mọi file 'img/…' ở các file looks. Bỏ qua chú thích.
  const looks = texts.filter((_, i) => /^data\/.*looks/.test(files[i])).join('\n').replace(/^\s*\/\/.*$/gm, '');
  data.usedImages = [...new Set([...looks.matchAll(/(?:fx\.(?:image|burst|sheet|sweep|flow|decal|beam|move)\(\s*|(?=['"]img\/))['"]([^'"]+)['"]/g)].map((m) => m[1]))].filter((n) => !n.startsWith('img/qcbh/')); // img/qcbh nặng, chỉ tải hình của chiêu có trong trận (picturesOf)
  return data;
}

(window.tuTienMods ??= []).push({
  id: ID,
  ready(tt, mod) {
    const style = document.head.appendChild(document.createElement('style'));
    let busy = false, known = '', timer, lastRead, good; // good: lần đọc file gần nhất mở được sân
    const anyOpen = () => document.querySelector('.dt'); // có thể là sân của bản kia
    const current = () => document.querySelector(`.dt[data-mod=${ID}]`);
    const fail = (e) => {
      console.error(`[${ID}]`, e);
      const root = current();
      if (root?.notice) root.notice(e.message); else tt.ui.toast(`${TITLE}: ${e.message}`);
    };

    /** Mở sân, hoặc mở lại với file mới và giữ chế độ đang chơi. Lỗi thì sân cũ vẫn chạy tiếp. */
    const open = async (fight) => {
      if (busy) return;
      busy = true;
      try {
        const read = !DEV && lastRead ? lastRead : lastRead = await readAll(); // bản trong game: file không đổi trong lúc chơi nên chỉ đọc một lần
        known = read.stamp;
        const data = await load(tt, read).catch((e) => {
          // File vừa được cập nhật lúc game đang chạy, bản mới lẫn bản cũ không khớp: trận thật dùng tiếp bản cũ
          if (!fight || !good) throw e;
          console.warn(`[${ID}] dùng tiếp bản đang chạy`, e.message);
          tt.ui.toast('Mod vừa được cập nhật. Trận này dùng bản cũ, tải lại game (F5) để dùng bản mới.');
          return load(tt, good);
        }), old = current(), startMode = old?.arena?.playing ? old.arena.mode : undefined;
        good = read.stamp === loaded.stamp ? read : good;
        if (old?.fight) return; // đang trận thật thì không nạp lại giữa chừng
        old?.close();
        style.textContent = data.CSS + (data.DEV_CSS ?? '');
        data.beforeOpen?.(data);
        await data.openArena(tt, BASE, data, { id: ID, key: KEY, startMode, tran: fight, reload: () => open(), trial: DEV ? trial : undefined, onClosed: () => clearInterval(timer) });
        clearInterval(timer);
        if (DEV && !fight) timer = setInterval(watch, 1000);
      } catch (e) { if (fight) fight.fail(e); else fail(e); } finally { busy = false; }
    };
    /** Trận thử của bản dev: đánh theo luật thật nhưng không ghi gì vào kiếp, xong thì về bảng chọn. */
    const trial = (state) => open({ state, trial: true, finish() { current()?.close(); open(); }, fail });
    /** Ở Bãi tập: lưu file là nạp lại. Chế độ khác không theo dõi để khỏi ngắt trận. */
    const watch = async () => {
      const arena = current()?.arena;
      if (busy || !arena?.playing || arena.mode !== 'training') return;
      const now = await readAll().then((r) => r.stamp, () => known);
      if (now !== known) open();
    };
    const toggle = () => {
      const root = current();
      if (root?.fight && !root.fight.trial) { tt.ui.toast('Đang trong trận thật. Bấm Esc để xem cách rời trận.'); return; }
      if (root) { root.close(); return; }
      if (anyOpen()) return;
      const { run } = tt.state();
      if (!run || run.ketThuc) { tt.ui.toast('Vào một kiếp trước đã.'); return; }
      open();
    };

    // --- trận thật: thay màn đánh theo lượt của game ---
    // Tỉ thí với bạn và trận xem đồ đệ đấu có luật mạng, luật xem riêng nên giữ nguyên.
    const usable = (t) => !!t && !t.ketThuc && !t.pvp && !t.spectate && !t.req.xem;
    const mine = () => DEV || !window.dauTruongDev;
    const turnAction = tt.game.hanhDongTran.bind(tt.game);
    let gaveUp = false, live = null; // gaveUp: sân hỏng ở trận này, để nó đánh nốt theo lượt
    mod.addAction('ghi_tran', (ctx, tran) => {
      if (!ctx.run.tran || ctx.run.tran.ketThuc) throw new Error('Không còn trận nào để ghi');
      ctx.run.tran = tran;
      tt.src['core/combat/modGlue'].drainTranEvents(ctx);
      return 'khong_tick';
    });
    const save = (state) => tt.state().run?.tran?.ketThuc || tt.game.modAction(ID, 'ghi_tran', structuredClone(state));
    const enter = async () => {
      const { tran } = tt.state().run, cover = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'dt-cover', textContent: 'Đang vào trận…' }));
      const fight = {
        state: structuredClone(tran),
        finish(s) { live = null; save(s); current()?.close(); },
        fail(e, s) {
          console.error(`[${ID}]`, e); gaveUp = true; live = null;
          tt.ui.toast(`${TITLE} gặp lỗi, trận này đánh tiếp theo lượt: ${e.message}`);
          if (s) save(s); else if (!tt.state().run.tran.daGiaoChien) turnAction({ loai: 'giao_chien' });
        },
      };
      live = fight;
      try { await open(fight); } finally { cover.remove(); }
      if (live === fight && !current()?.arena) fight.fail(new Error('sân không mở được'));
    };
    tt.game.hanhDongTran = (a) => {
      const { tran } = tt.state().run ?? {};
      if (a?.loai !== 'giao_chien' || !mine() || gaveUp || !usable(tran) || tran.daGiaoChien || anyOpen() || busy) return turnAction(a);
      enter();
      return undefined;
    };
    /** Trận đã vào mà sân chưa mở: chơi tiếp sau khi tải lại game, hoặc bỏ chạy hụt ở màn vào trận. */
    setInterval(() => {
      const tran = tt.state().run?.tran;
      if (!tran) { gaveUp = false; return; }
      if (mine() && !gaveUp && !busy && !live && usable(tran) && tran.daGiaoChien && !anyOpen() && document.querySelector(FIGHT_SCREEN)) enter();
    }, 400);
    // Tắt game giữa trận: ghi trận đang dở để mở lại đánh tiếp, không đánh lại từ đầu
    const keep = () => { const s = current()?.arena?.tran?.s; if (live && s && !s.ketThuc) save(s); else if (live && s) { live = null; save(s); } };
    window.addEventListener('beforeunload', keep, true); window.addEventListener('pagehide', keep, true);

    mod.ui.addPanel({ id: 'main', title: TITLE, mount(box) {
      box.append(mod.ui.kit.button({ text: `Vào ${TITLE.toLowerCase()} (${KEY})`, kind: 'flat', block: true, onClick: toggle }));
    } });
    // Thẻ Mod trong bảng Nhân vật (phím K của game): chọn vũ khí đánh thường, gán phím chiêu
    if (mine()) mod.ui.addSlot('characterTab', { id: 'kit', title: 'Đấu trường', mount(box) {
      let clean, gone = false;
      (async () => {
        const read = !DEV && lastRead ? lastRead : lastRead = await readAll(), data = await load(tt, read);
        if (!gone) clean = data.mountKit(tt, data, box);
      })().catch((e) => { console.error(`[${ID}]`, e); box.textContent = `${TITLE}: ${e.message}`; });
      return () => { gone = true; clean?.(); };
    } });
    window.addEventListener('keydown', (e) => {
      if (e.key !== KEY || e.repeat) return;
      e.preventDefault();
      toggle();
    }, true);
  },
});
