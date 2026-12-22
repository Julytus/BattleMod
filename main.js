// Đấu trường thời gian thực. File này chỉ lo mở sân và nạp lại file; nội dung ở data/, lõi ở engine/. Xem README.md.
// Bản dev và bản trong game dùng chung mã. tools/build.mjs xuất bản trong game, chỉ đổi dòng ID này.
const ID = 'dau_truong_dev';
const DEV = ID.endsWith('_dev'), KEY = DEV ? 'F10' : 'F9', TITLE = DEV ? 'Đấu trường (dev)' : 'Đấu trường';
const BASE = new URL(`/mods/${ID}/`, location.href).href;
const INDEX = 'data/index.js'; // danh sách file nội dung
const ENGINE = ['shapes', 'check', 'style', 'textures', 'view', 'block', 'map', 'fx', 'combat', 'units', 'player', 'foes', 'hud', 'menu', 'input', 'arena'].map((n) => `engine/${n}.js`)
  .concat(DEV ? ['dev/modes.js', 'dev/panel.js'] : []);

const readFile = async (f) => {
  const r = await fetch(BASE + f, { cache: 'no-store' });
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
  // Hình tải sẵn: tên trong fx.image và mọi file 'img/…' ở các file looks. Bỏ qua chú thích.
  const looks = texts.filter((_, i) => /^data\/.*looks/.test(files[i])).join('\n').replace(/^\s*\/\/.*$/gm, '');
  data.usedImages = [...new Set([...looks.matchAll(/(?:fx\.image\(\s*|(?=['"]img\/))['"]([^'"]+)['"]/g)].map((m) => m[1]))];
  return data;
}

(window.tuTienMods ??= []).push({
  id: ID,
  ready(tt, mod) {
    const style = document.head.appendChild(document.createElement('style'));
    let busy = false, known = '', timer, lastRead;
    const anyOpen = () => document.querySelector('.dt'); // có thể là sân của bản kia
    const current = () => document.querySelector(`.dt[data-mod=${ID}]`);
    const fail = (e) => {
      console.error(`[${ID}]`, e);
      const root = current();
      if (root?.notice) root.notice(e.message); else tt.ui.toast(`${TITLE}: ${e.message}`);
    };

    /** Mở sân, hoặc mở lại với file mới và giữ chế độ đang chơi. Lỗi thì sân cũ vẫn chạy tiếp. */
    const open = async () => {
      if (busy) return;
      busy = true;
      try {
        const read = !DEV && lastRead ? lastRead : lastRead = await readAll(); // bản trong game: file không đổi trong lúc chơi nên chỉ đọc một lần
        known = read.stamp;
        const data = await load(tt, read), old = current(), startMode = old?.arena?.playing ? old.arena.mode : undefined;
        old?.close();
        style.textContent = data.CSS + (data.DEV_CSS ?? '');
        data.beforeOpen?.(data);
        await data.openArena(tt, BASE, data, { id: ID, key: KEY, startMode, reload: open, onClosed: () => clearInterval(timer) });
        clearInterval(timer);
        if (DEV) timer = setInterval(watch, 1000);
      } catch (e) { fail(e); } finally { busy = false; }
    };
    /** Ở Bãi tập: lưu file là nạp lại. Chế độ khác không theo dõi để khỏi ngắt trận. */
    const watch = async () => {
      const arena = current()?.arena;
      if (busy || !arena?.playing || arena.mode !== 'training') return;
      const now = await readAll().then((r) => r.stamp, () => known);
      if (now !== known) open();
    };
    const toggle = () => {
      const root = current();
      if (root) { root.close(); return; }
      if (anyOpen()) return;
      const { run } = tt.state();
      if (!run || run.ketThuc) { tt.ui.toast('Vào một kiếp trước đã.'); return; }
      open();
    };

    mod.ui.addPanel({ id: 'main', title: TITLE, mount(box) {
      box.append(mod.ui.kit.button({ text: `Vào ${TITLE.toLowerCase()} (${KEY})`, kind: 'flat', block: true, onClick: toggle }));
    } });
    window.addEventListener('keydown', (e) => {
      if (e.key !== KEY || e.repeat) return;
      e.preventDefault();
      toggle();
    }, true);
  },
});
