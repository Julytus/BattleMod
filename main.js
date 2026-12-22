// Đấu trường thời gian thực. File này chỉ lo mở sân và nạp lại file; nội dung ở data/, lõi ở engine/. Xem README.md.
const BASE = new URL('/mods/dau_truong/', location.href).href;
const INDEX = 'data/index.js'; // danh sách file nội dung
const ENGINE = ['shapes', 'check', 'style', 'textures', 'view', 'fx', 'combat', 'units', 'player', 'foes', 'hud', 'menu', 'input', 'arena'].map((n) => `engine/${n}.js`);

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

/** Nạp mọi file bản mới nhất và kiểm tra dữ liệu. Sai thì ném lỗi có tên file. */
async function load(tt, { files, texts }) {
  const version = Date.now(), data = merge(files, await Promise.all(files.map((f) => importFile(f, version))));
  data.version = version;
  const problems = data.check(data, tt.content);
  if (problems.length) throw new Error(problems.slice(0, 6).join('\n') + (problems.length > 6 ? `\n… và ${problems.length - 6} lỗi nữa` : ''));
  // Hình tải sẵn: tên trong fx.image và mọi file 'img/…' ở các file looks. Bỏ qua chú thích.
  const looks = texts.filter((_, i) => /^data\/.*looks/.test(files[i])).join('\n').replace(/^\s*\/\/.*$/gm, '');
  data.usedImages = [...new Set([...looks.matchAll(/(?:fx\.image\(\s*|(?=['"]img\/))['"]([^'"]+)['"]/g)].map((m) => m[1]))];
  return data;
}

(window.tuTienMods ??= []).push({
  id: 'dau_truong',
  ready(tt, mod) {
    const style = document.head.appendChild(document.createElement('style'));
    let busy = false, known = '', timer;
    const current = () => document.querySelector('.dt');
    const fail = (e) => {
      console.error('[dau_truong]', e);
      const root = current();
      if (root?.notice) root.notice(e.message); else tt.ui.toast(`Đấu trường: ${e.message}`);
    };

    /** Mở sân, hoặc mở lại với file mới và giữ chế độ đang chơi. Lỗi thì sân cũ vẫn chạy tiếp. */
    const open = async () => {
      if (busy) return;
      busy = true;
      try {
        const read = await readAll();
        known = read.stamp;
        const data = await load(tt, read), old = current(), startMode = old?.arena?.playing ? old.arena.mode : undefined;
        old?.close();
        style.textContent = data.CSS;
        await data.openArena(tt, BASE, data, { startMode, reload: open, onClosed: () => clearInterval(timer) });
        clearInterval(timer);
        timer = setInterval(watch, 1000);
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
      const { run } = tt.state();
      if (!run || run.ketThuc) { tt.ui.toast('Vào một kiếp trước đã.'); return; }
      open();
    };

    mod.ui.addPanel({ id: 'main', title: 'Đấu trường', mount(box) {
      box.append(mod.ui.kit.button({ text: 'Vào đấu trường (F9)', kind: 'flat', block: true, onClick: toggle }));
    } });
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'F9' || e.repeat) return;
      e.preventDefault();
      toggle();
    }, true);
  },
});
