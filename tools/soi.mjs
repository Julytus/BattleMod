// Soi chiêu và đo trận bằng game thật trên save tạm, trình duyệt chạy ngầm. Không đụng save của người chơi.
//   node tools/soi.mjs --dem                  đếm chiêu theo nhóm, chiêu còn dùng khuôn cũ
//   node tools/soi.mjs --chup nguon=ta,he=loi chụp mỗi chiêu ba nhịp, ghép thành trang HTML. Lọc: nguon (ta, dich), he, dang, pham, nhom, loi; moi=1: mỗi nhóm một chiêu; luc=1.1|1.3|1.6: chụp ở giây khác (mặc định 0.12|0.42|0.62); xoay=90: địch đứng bên phải, -90: bên trái
//   node tools/soi.mjs --chup dien=kiem_phi,pham=single chụp một lối diễn trên đủ 10 hệ. pham: single, body, spread, all, self, allies
//   node tools/soi.mjs --chup ham=1           chụp từng hàm vẽ của fx. chat=1: chụp chất liệu của 10 hệ
//   node tools/soi.mjs --toc                  đo hình/giây trong cửa sổ game thật: 50 quái, bắn mọi hàm vẽ 30 giây.
//   node tools/soi.mjs --luat                 dựng tình huống trong trận: mỗi lần ra chiêu gọi luật mấy lần, vật cản có chặn, quái có né
//   node tools/soi.mjs --do                   10 trận ở mỗi mức cảnh giới, né theo kịch bản cố định
// Thêm --ten <tên> để đặt tên kết quả, --giu để lần sau dùng lại game đang mở, --tat để tắt game đã giữ.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), GAME = path.resolve(ROOT, '../..'), OUT = path.join(GAME, 'harness/data/soi'), KEEP = path.join(OUT, 'phien.json');
const PAGE = 'http://127.0.0.1:38317/', CDP = 'http://127.0.0.1:9334', LIMIT = 25000, TABS = 3; // TABS: số trang chạy song song
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => f && fs.existsSync(f));
const args = process.argv.slice(2), has = (n) => args.includes(n), valueOf = (n) => { const v = args[args.indexOf(n) + 1]; return has(n) && v && !v.startsWith('--') ? v : undefined; };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), alive = (url) => fetch(url, { signal: AbortSignal.timeout(1500) }).then((r) => r.ok, () => false);
const until = async (what, f, ms = LIMIT) => { for (const end = Date.now() + ms; Date.now() < end; await sleep(100)) { const v = await f(); if (v) return v; } throw new Error(`Hết giờ: ${what}`); };

// --- mở và tắt ---
const stop = ({ pids, dirs }) => {
  for (const pid of pids) spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); // chỉ hai tiến trình do lệnh này bật
  for (const d of dirs) try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }); } catch { /* còn bị khóa: để hệ điều hành dọn */ }
  fs.rmSync(KEEP, { force: true });
};
async function launch() {
  const kept = fs.existsSync(KEEP) && JSON.parse(fs.readFileSync(KEEP, 'utf8')), game = await alive(PAGE), chrome = await alive(`${CDP}/json/version`);
  if (kept && game && chrome) return kept;
  if (kept) throw new Error(`Phiên đã giữ không còn đủ (${KEEP}). Chạy --tat rồi thử lại.`);
  if (game) throw new Error('Game đang mở sẵn (cổng 38317). Đóng game rồi chạy lại, để không thử trên save thật.');
  if (chrome) throw new Error('Cổng 9334 đang có trình duyệt khác dùng.');
  if (!CHROME) throw new Error('Không thấy Chrome. Đặt biến môi trường CHROME trỏ tới chrome.exe.');
  const dirs = ['game', 'chrome'].map((n) => fs.mkdtempSync(path.join(os.tmpdir(), `soi-${n}-`)));
  const run = (exe, list, env) => { const p = spawn(exe, list, { env: { ...process.env, ...env }, detached: true, stdio: 'ignore' }); p.unref(); return p.pid; };
  const session = { dirs, pids: [
    run(path.join(GAME, 'MyriadFates.exe'), ['--remote-debugging-port=9333', '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'], { TUTIEN_USER_DATA: dirs[0] }),
    run(CHROME, ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${dirs[1]}`, '--window-size=1600,900', '--mute-audio', '--no-first-run', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Electron/38.0.0 Safari/537.36', 'about:blank']),
  ] };
  fs.writeFileSync(KEEP, JSON.stringify(session));
  try { await until('mở game', () => alive(PAGE)); await until('mở Chrome', () => alive(`${CDP}/json/version`)); } catch (e) { stop(session); throw e; }
  return session;
}

/** Mỗi trang một cửa sổ riêng: trang bị trang khác che thì trình duyệt không giải mã hình, sân không mở được. */
async function newWindow() {
  const ws = new WebSocket((await (await fetch(`${CDP}/json/version`)).json()).webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  const id = await new Promise((ok, no) => {
    ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.error) no(new Error(d.error.message)); else ok(d.result.targetId); };
    ws.send(JSON.stringify({ id: 1, method: 'Target.createTarget', params: { url: PAGE, newWindow: true } }));
  });
  ws.close();
  return (await (await fetch(`${CDP}/json`)).json()).find((t) => t.id === id);
}

/** Một trang của game. run(hàm, đồ truyền vào) chạy hàm trong trang; mọi lệnh có giới hạn giờ. */
async function openTab(real) {
  const target = real ? await until('cửa sổ game', async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page' && t.url.startsWith(PAGE))) : await newWindow(), ws = new WebSocket(target.webSocketDebuggerUrl), waits = new Map();
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = (m) => { const d = JSON.parse(m.data); waits.get(d.id)?.(d); waits.delete(d.id); };
  let id = 0;
  const send = (method, params = {}) => new Promise((ok, no) => {
    const n = ++id, timer = setTimeout(() => no(new Error(`Quá ${LIMIT / 1000} giây: ${method}`)), LIMIT);
    waits.set(n, (d) => { clearTimeout(timer); if (d.error) no(new Error(d.error.message)); else ok(d.result); });
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const run = async (f, ...given) => {
    const r = await send('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(given)})`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  await until('trang game', () => run(() => location.protocol === 'http:' && document.readyState === 'complete').catch(() => false));
  await run(() => {
    localStorage.lang = 'vi';
    localStorage['tu-tien:mods'] = JSON.stringify({ order: [], enabled: { dau_truong_dev: true, dau_truong: false, trainer: false }, options: {} });
    localStorage['mod:dau_truong:settings'] = JSON.stringify({ fps: 60, quality: 'high' });
    setTimeout(() => location.reload(), 0); window.stale = true;
  });
  await until('nạp game', () => run(() => {
    if (window.stale) return false;
    [...document.querySelectorAll('button')].find((b) => /Vào game/.test(b.textContent))?.click();
    return window.tuTien?.phase === 'ready' && !!window.dauTruongDev;
  }).catch(() => false));
  if (real) { await send('Emulation.setFocusEmulationEnabled', { enabled: true }); await run(async () => { if (!window.tuTien.state().run) await window.tuTien.game.newRun({ difficulty: 'normal', seed: 'soi' }); }); return { run, close: () => ws.close() }; } // đồng hồ thật
  await run(inPage);
  return { run, close: () => { ws.close(); return fetch(`${CDP}/json/close/${target.id}`).catch(() => {}); } };
}

/** Chạy trong trang: đồng hồ ảo, mở sân, một trận đo, chụp một chiêu. */
async function inPage() {
  const tt = window.tuTien, wait = async (what, f) => { for (const end = Date.now() + 20000; Date.now() < end; await new Promise((ok) => setTimeout(ok, 20))) { const v = f(); if (v) return v; } throw new Error(`Hết giờ: ${what}`); };
  if (!tt.state().run) await tt.game.newRun({ difficulty: 'normal', seed: 'soi' });
  await wait('tạo kiếp', () => tt.state().run);
  // Đồng hồ ảo: sân không tự chạy, soi bơm từng khung 20 ms. Kết quả không phụ thuộc máy nhanh hay chậm.
  const { Ticker, AbstractRenderer } = tt.pixi, start = Ticker.prototype.start, update = Ticker.prototype.update, render = AbstractRenderer.prototype.render;
  let clock, now = 0, drawing = false;
  Ticker.prototype.start = function () { if (document.querySelector('.dt') && this !== tt.map?.app?.ticker) { clock = this; now = Math.max(0, this.lastTime); } else start.call(this); };
  AbstractRenderer.prototype.render = function (...a) { if (drawing || !document.querySelector('.dt')) render.apply(this, a); };
  const tick = (n = 1, show = false) => { for (let i = 0; i < n; i++) { drawing = show && i === n - 1; try { update.call(clock, now += 20); } finally { drawing = false; } } };
  const random = Math.random, seed = (n) => { Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const root = () => document.querySelector('.dt'), arena = () => root()?.arena;
  const open = async () => { if (!root()) { clock = null; window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', code: 'F10' })); } await wait('mở sân', () => arena() && clock); return arena(); };
  const errorOf = () => { const n = document.querySelector('.dt-note'); return n && !n.hidden ? n.textContent : ''; };

  // --- trận đo ---
  const state = tt.state;
  const heroes = new Map();
  /** Nhân vật thử: cảnh giới chọn sẵn, mỗi loại chiêu một công pháp cùng cảnh giới, đặt vào ô nào kinh mạch nhận là được. */
  const heroAt = (realm) => {
    if (heroes.has(realm)) return heroes.get(realm);
    const hero = structuredClone(state().run.nhanVat), k = hero.kinhMach, { taoBenTa } = tt.src['core/combat/setup'], wide = (i) => i.chieu.scope ?? 'single', skills = () => taoBenTa(hero, tt.content).chieu.length;
    const all = [...tt.content.items.values()].filter((i) => i.loai === 'cong_phap' && i.chieu && !i.chieu.lenh && i.canh_gioi === realm).sort((a, b) => (a.id < b.id ? -1 : 1));
    hero.canhGioi = realm; hero.tieuCanhGioi = 1; k.trangThai = k.trangThai.map(() => 'thong'); k.manh = []; k.daLinhNgo = all.map((i) => i.id);
    const fit = (item) => {
      const had = skills();
      for (let n = 0; n < 81; n++) { k.manh.push({ item: item.id, x: n % 9, y: Math.floor(n / 9), xoay: 0 }); if (skills() > had) return true; k.manh.pop(); }
      return false;
    };
    for (const kind of [(i) => i.chieu.dang === 'cong' && wide(i) === 'single', (i) => i.chieu.dang === 'cong' && wide(i) === 'spread', (i) => i.chieu.dang === 'cong' && wide(i) === 'all', (i) => i.chieu.dang === 'thu', (i) => i.chieu.dang === 'khong_che']) all.filter(kind).slice(0, 6).some(fit);
    heroes.set(realm, hero);
    return hero;
  };
  const match = async ({ realm, trial, id }) => {
    const hero = heroAt(realm);
    tt.state = () => ({ ...state(), run: { ...state().run, nhanVat: hero } });
    try {
      seed(id); root()?.close(); await open(); seed(id);
      const old = root(); clock = null;
      [...old.querySelectorAll('.dt-dev button')].find((b) => b.textContent === trial).click();
      await wait('vào trận', () => root() !== old && arena()?.tran && clock);
      const a = arena(), { tran, keys, mouse } = a, spent = () => a.time;
      seed(id * 7919);
      let used = 0, dashed = 0;
      while (!tran.over && spent() < 240) {
        const { me } = a, foe = a.foes.filter((f) => f.hp > 0).sort((x, y) => Math.hypot(x.x - me.x, x.y - me.y) - Math.hypot(y.x - me.x, y.y - me.y))[0], t = spent();
        keys.clear();
        if (foe) { // đi vòng quanh con gần nhất, đổi chiều mỗi 1,6 giây, giữ khoảng 300
          const dx = foe.x - me.x, dy = foe.y - me.y, d = Math.hypot(dx, dy) || 1, side = Math.floor(t / 1.6) % 2 ? 1 : -1, near = d > 340 ? 0.8 : d < 260 ? -0.8 : 0, x = -dy / d * side + dx / d * near, y = dx / d * side + dy / d * near;
          if (Math.abs(x) > 0.38) keys.add(x > 0 ? 'KeyD' : 'KeyA');
          if (Math.abs(y) > 0.38) keys.add(y > 0 ? 'KeyS' : 'KeyW');
          mouse.x = foe.x; mouse.y = foe.y; mouse.down = true;
          if (t - dashed > 2.4) { dashed = t; a.dash(); }
          if (t - used > 0.4) { used = t; for (let i = 1; i < a.skills.length; i++) if (tran.slotState(i).kind === '') { a.useSkill(i); break; } }
        }
        tick();
      }
      const { s, count } = tran;
      return { realm, trial, id, skills: s.ta.chieu.length, end: s.ketThuc ?? 'het_gio', seconds: Math.round(spent() * 100) / 100, rounds: s.hiep, hp: Math.round(s.ta.khiHuyet / s.ta.khiHuyetToiDa * 1000) / 1000, ...count, error: errorOf() };
    } finally { tt.state = state; Math.random = random; root()?.close(); }
  };

  // --- duyệt chiêu ---
  const training = async () => {
    if (!root()) seed(7); // trang nào cũng ra cùng bù nhìn, cùng bố cục
    const a = await open();
    if (!a.dev?.gallery) throw new Error('Sân chưa có arena.dev.gallery');
    if (a.mode !== 'training') { a.start('training'); await new Promise((ok) => setTimeout(ok, 300)); tick(60); }
    Math.random = random;
    return a;
  };
  const paper = document.createElement('canvas'); paper.width = 480; paper.height = 312;
  /** Chụp chiêu thứ i, hoặc hàm vẽ có tên i, ở các mốc (giây sau khi ra chiêu). */
  const shoot = async (i, beats, turn = 0) => {
    const a = await training(), g = paper.getContext('2d'), out = [];
    let at = 0;
    if (typeof i === 'number') await a.dev.gallery.ready(i); // đồng hồ ảo chạy nhanh hơn lúc hình kịp tải
    seed(i + 1); a.dev.gallery.face(turn);
    try {
      if (typeof i === 'number') a.dev.gallery.play(i, true); else await a.dev.gallery.tryFx(i, true);
      for (const b of beats) {
        tick(Math.round((b - at) * 50), true); at = b;
        const view = root().querySelector('canvas'), k = view.width / view.clientWidth * a.scale, w = 860 * k, h = w * paper.height / paper.width, spot = a.dev.gallery.spot();
        g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, paper.width, paper.height);
        g.drawImage(view, view.width / 2 + (spot.x - a.cam.x) * k - w / 2, view.height / 2 + (spot.y - a.cam.y) * k - h / 2, w, h, 0, 0, paper.width, paper.height);
        out.push(paper.toDataURL('image/webp', 0.82));
      }
    } finally { Math.random = random; }
    return { shots: out, error: errorOf() };
  };
  // --- tình huống ---
  /** Trận thử với bốn quái đứng yên. set(foes, me) xếp chỗ, rồi run(skill, shape, u) ra một đòn và trả về số người ở mỗi lần gọi luật. */
  const scene = async (id) => {
    seed(id); root()?.close(); await open(); seed(id);
    const old = root(); clock = null;
    [...old.querySelectorAll('.dt-dev button')].find((b) => b.textContent === 'Thường ×4').click();
    await wait('vào trận', () => root() !== old && arena()?.tran && clock);
    const base = '/mods/dau_truong_dev/', load = (f) => import(base + f), { FILES } = await load('data/index.js'), data = {};
    for (const m of await Promise.all(FILES.map(load))) for (const [k, v] of Object.entries(m)) data[k] = v && Object.getPrototypeOf(v) === Object.prototype ? { ...data[k], ...v } : v;
    const a = arena(), form = (await load('engine/form.js')).makeForm(tt, data), { SHAPES } = await load('engine/shapes.js'), dull = { dodge: -9, react: 9, every: 99, guess: 0, stroll: 0, flank: 0, wary: 1 };
    const still = (u) => Object.assign(u, { run: 0, queue: [], wit: dull, vx: 0, vy: 0, act: null, next: 99, charge: null });
    const skill = (scope) => ({ id: `soi.${scope}`, ten: 'Thử', dang: 'cong', scope, he: ['hoa'], uy: 1, phi: 0, hoi: 0 });
    return { a, still, run: (scope, shape, u = a.me, ticks = 60, each) => {
      const calls = [], { atk, shape: s } = form.makeAtk(u, skill(scope), { shape, look: {} }, (t, all) => calls.push(all.length));
      SHAPES[s.type]?.(a.api, u, atk, s);
      for (let i = 0; i < ticks; i++) { for (const f of a.foes) if (f.wit === dull) still(f); each?.(i); tick(); }
      return SHAPES[s.type] ? { calls, touched: atk.cast.hit.size } : { calls: `chưa có kiểu ${s.type}` };
    } };
  };
  const law = async (id) => {
    const { a, still, run } = await scene(id), { me } = a, foes = [...a.foes], out = [], say = (what, got, ok) => out.push({ what, got: JSON.stringify(got), ok }), is = (r, want) => JSON.stringify(r.calls) === JSON.stringify(want);
    // chỗ trống quanh giữa sân, không vướng vật cản
    const free = (() => { for (let y = 500; y < 1500; y += 40) for (let x = 400; x < 2000; x += 40) if (a.map.blocks.every((b) => Math.hypot(Math.max(0, Math.abs(b.x - x - 300) - b.half - 420), b.y - y) > b.r + 130)) return { x, y }; throw new Error('Không có chỗ trống'); })();
    const put = (u, x, y) => Object.assign(u, { x, y, vx: 0, vy: 0, goX: 0, goY: 0 }), line = (gap = 80) => { put(me, free.x, free.y); foes.forEach((f, i) => { still(f); put(f, free.x + 170 + i * gap, free.y); }); a.mouse.x = free.x + 600; a.mouse.y = free.y; a.keys.clear(); };
    const hold = () => put(me, me.x, me.y);
    line(); let r = run('spread', { type: 'bolt', image: 'song', speed: 800, size: 60, radius: 20, seconds: 0.8, pierce: true }); say('Chiêu lan bay xuyên bốn con lệch nhau 0,1 giây: gọi luật một lần, đủ bốn', r, is(r, [4]));
    line(); r = run('single', { type: 'bolt', image: 'song', speed: 800, size: 60, radius: 20, seconds: 0.8, pierce: true }); say('Chiêu đơn bay xuyên bốn con: một người mất máu', r, is(r, [1]) && r.touched === 4);
    line(); { // con thứ tư lao qua người chơi và một đồng minh
      const ally = foes[0], u = foes.at(-1); foes.shift(); a.foes.splice(a.foes.indexOf(ally), 1); ally.ally = true; a.allies.push(ally); put(ally, free.x + 90, free.y); put(u, free.x + 420, free.y); u.target = me; foes.slice(0, -1).forEach((f, i) => put(f, free.x + 200 + i * 90, free.y + 120));
      const free2 = u.wit; u.wit = null; Object.assign(u, { act: { aim: Math.PI } });
      r = run('single', { type: 'charge', speed: 820, seconds: 0.85, width: 40 }, u, 50, () => { Object.assign(u, { act: null, queue: [], next: 99 }); still(ally); hold(); }); say('Địch lao qua người chơi và đồng minh, đòn đơn: một người mất máu', r, is(r, [1]) && r.touched === 2);
      u.wit = free2; a.allies.splice(a.allies.indexOf(ally), 1); ally.ally = false; foes.unshift(ally); a.foes.unshift(ally);
    }
    line(); r = run('spread', { type: 'beam', range: 700, width: 30, delay: 0.2, pierce: true }); say('Tia xuyên: bốn con, một lần', r, is(r, [4]));
    line(); r = run('single', { type: 'beam', range: 700, width: 30, delay: 0.2 }); say('Tia không xuyên: con đầu', r, is(r, [1]));
    line(); r = run('spread', { type: 'bolt', image: 'song', speed: 800, size: 120, radius: 40, seconds: 0.9, pierce: true, grow: 3 }); say('Sóng nở rộng, nhanh đủ để qua bốn con trong 0,35 giây: một lần', r, is(r, [4]));
    // vật cản đứng giữa
    const rock = a.map.blocks.filter((b) => b.y > 420 && b.y < 1450 && a.map.blocks.every((o) => o === b || Math.hypot(o.x - b.x, o.y - b.y) > b.r + o.r + o.half + 200)).sort((x, y) => y.half + y.r - x.half - x.r)[0] ?? a.map.blocks[0];
    const behind = () => { put(me, rock.x, rock.y - rock.r - 170); foes.forEach((f, i) => { still(f); put(f, rock.x + (i ? 700 + i * 90 : 0), i ? rock.y : rock.y + rock.r + 75); }); a.mouse.x = rock.x; a.mouse.y = rock.y + 500; };
    for (const [what, shape] of [['tia', { type: 'beam', range: 700, width: 30, delay: 0.2, pierce: true }], ['sóng', { type: 'bolt', image: 'song', speed: 520, size: 120, radius: 40, seconds: 0.9, pierce: true, grow: 3 }]]) { behind(); r = run('spread', shape); say(`Vật cản chặn ${what}`, r, is(r, [])); }
    // bẻ hướng: bắn lệch 25 độ vẫn tới
    line(); foes.forEach((f, i) => put(f, free.x + 480, free.y + (i ? 260 + i * 90 : 0))); { const u = a.me, aim = () => { a.mouse.x = free.x + 480; a.mouse.y = free.y; }; a.mouse.y = free.y - 220; r = run('single', { type: 'bolt', image: 'song', speed: 520, size: 60, radius: 16, seconds: 1.3, seek: 160 }, u, 70, aim); say('Đạn bẻ hướng (seek) bắn lệch 25 độ vẫn trúng', r, is(r, [1])); }
    // kéo vào tâm
    line(); { const f = foes[0]; foes.forEach((x, i) => put(x, i ? free.x + 900 : free.x + 400 + 130, i ? free.y + i * 90 - 200 : free.y)); a.mouse.x = free.x + 400; const x0 = f.x; r = run('spread', { type: 'blast', at: 'aim', radius: 160, delay: 0.5, pull: 180 }, me, 26); const moved = Math.round(x0 - f.x); say('Vùng nổ kéo vào tâm (pull)', { ...r, moved }, moved > 40 && is(r, [1])); }
    // quái né: cùng một đòn, quái khôn phải dính ít hơn hẳn quái đứng yên
    const wit = { dodge: 1, react: 0.12, every: 0.2, guess: 0, stroll: 0.5, flank: 0, wary: 1, nimble: true }, speed = foes.map(() => 210);
    for (const [what, shape, far] of [['sóng nở rộng', { type: 'bolt', image: 'song', speed: 520, size: 120, radius: 40, seconds: 0.9, pierce: true, grow: 3 }, 330], ['tia', { type: 'beam', range: 700, width: 30, delay: 0.35, pierce: true }, 330], ['vùng kéo', { type: 'blast', at: 'aim', radius: 150, delay: 0.8, pull: 120 }, 330]]) {
      let hit = 0, sure = 0; const TIMES = 8;
      for (let n = 0; n < TIMES * 2; n++) { const smart = n < TIMES; line(); foes.forEach((f, i) => { put(f, i ? free.x + 1100 : free.x + far, i ? free.y + i * 90 - 180 : free.y + (n % TIMES - 4) * 6); if (!i && smart) Object.assign(f, { wit, run: speed[i], next: 9, dodgeAt: 0 }); }); a.mouse.x = free.x + far; const got = run('spread', shape, me, 60, hold).touched ?? 1; if (smart) hit += got; else sure += got; }
      say(`Quái né ${what}: số lần dính trong ${TIMES}, và khi đứng yên`, [hit, sure], hit <= TIMES * 0.4 && sure === TIMES);
    }
    const error = errorOf(); root()?.close(); Math.random = random;
    return { out, error };
  };
  window.soi = { match, training, shoot, law };
}

/** Chia việc cho nhiều trang. Kết quả giữ đúng thứ tự. */
async function spread(jobs, work) {
  const out = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(TABS, jobs.length) }, async () => {
    const tab = await openTab();
    try { while (next < jobs.length) { const i = next++; out[i] = await work(tab, jobs[i]); } } finally { await tab.close(); }
  }));
  return out;
}

// --- ba việc ---
const say = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', ');
async function countSkills() {
  const tab = await openTab();
  try {
    const { stats, error } = await tab.run(async () => { const a = await window.soi.training(); return { stats: a.dev.gallery.stats(), error: document.querySelector('.dt-note:not([hidden])')?.textContent }; });
    for (const [n, k] of [['Người chơi', stats.ta], ['Địch', stats.dich]]) console.log(`${n}: ${k.count} chiêu, ${Object.keys(k.families).length} nhóm, ${k.lost.length} không có nhóm, ${k.old} dùng khuôn cũ, ${k.temp} đi tạm lối khác\n  ${say(k.families)}`);
    const lost = [...stats.ta.lost, ...stats.dich.lost];
    if (lost.length) console.log(`Không có nhóm: ${lost.join(', ')}`);
    if (error) console.log(`Lỗi trên sân: ${error}`);
    return !lost.length && !error;
  } finally { await tab.close(); }
}
async function takeShots(name, filter) {
  const { moi, luc, xoay, ...rest } = Object.fromEntries((filter ?? '').split(',').filter(Boolean).map((p) => p.split('='))), BEATS = luc ? luc.split('|').map(Number) : [0.12, 0.42, 0.62], first = new Set(), tab = await openTab();
  let list;
  try { list = await tab.run(async (fx) => { const { gallery } = (await window.soi.training()).dev; return fx === 'dien' ? gallery.styles : fx ? gallery[fx === 'ham' ? 'tries' : 'chats'].map((i) => ({ i, ten: fx === 'ham' ? `fx.${i}` : i, nguon: 'ta', [fx]: '1' })) : gallery.list(); }, ['ham', 'chat', 'dien'].find((k) => k in rest)); } finally { await tab.close(); }
  for (const k in rest) if (!(k in list[0])) throw new Error(`Không lọc được theo "${k}". Có: ${Object.keys(list[0]).join(', ')}, moi`);
  const jobs = list.filter((s) => Object.entries(rest).every(([k, v]) => v.split('|').includes(String(s[k]))) && (!moi || (!first.has(s.nguon + s.nhom) && first.add(s.nguon + s.nhom))));
  if (!jobs.length) throw new Error('Không có chiêu nào khớp bộ lọc');
  const shots = await spread(jobs, (t, s) => t.run((i, beats, turn) => window.soi.shoot(i, beats, turn), s.i, BEATS, Number(xoay ?? 0))), dir = path.join(OUT, name), text = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  if (fs.existsSync(dir) && !fs.existsSync(path.join(dir, 'index.html'))) throw new Error(`${dir} không phải kết quả của soi, hãy chọn --ten khác`);
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const cards = jobs.map((s, n) => {
    const files = shots[n].shots.map((d, b) => { const f = `${String(s.i).replaceAll(':', '-')}-${b + 1}.webp`; fs.writeFileSync(path.join(dir, f), Buffer.from(d.split(',')[1], 'base64')); return f; });
    return `<figure><figcaption><b>${text(s.ten)}</b> ${text([s.nguon === 'ta' ? 'người chơi' : 'địch', s.nhom, s.he, s.dang, s.pham, s.id].filter(Boolean).join(' · '))}${shots[n].error ? ` <em>${text(shots[n].error)}</em>` : ''}</figcaption>${files.map((f) => `<img loading="lazy" src="${f}" alt="">`).join('')}</figure>`;
  });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Soi chiêu: ${text(name)}</title><style>body{font:14px system-ui;background:#ece5d6;color:#2b2b2b;margin:16px}figure{margin:0 0 14px}img{width:32.5%;margin-right:.6%;border:1px solid #b9ad95}figcaption{margin-bottom:4px}em{color:#9b1c1c}</style><h1>${text(name)}: ${jobs.length} chiêu, chụp ở ${BEATS.join(', ')} giây</h1>${cards.join('\n')}`);
  const bad = jobs.map((s, n) => [s, shots[n].error]).filter(([, e]) => e);
  console.log(`${jobs.length} chiêu, ${bad.length} lỗi: ${path.join(dir, 'index.html')}`);
  for (const [s, e] of bad.slice(0, 10)) console.log(`  ${s.id}: ${e}`);
  return !bad.length;
}
/** Cửa sổ game bị thu nhỏ thì ngừng vẽ: hiện lại mà không giành tiêu điểm. Chỉ đụng cửa sổ của tiến trình do soi bật. */
const showGame = (pid) => spawnSync('powershell', ['-NoProfile', '-Command', `Add-Type -Name W -Namespace S -MemberDefinition '[DllImport("user32.dll")] public static extern bool ShowWindow(System.IntPtr h, int n);'; [void][S.W]::ShowWindow((Get-Process -Id ${Number(pid)}).MainWindowHandle, 4)`], { stdio: 'ignore' });
/** Hình mỗi giây và rò hình. Trình duyệt chạy ngầm cho số sai nên phải đo trong cửa sổ game. */
async function speed() {
  showGame(session.pids[0]);
  const tab = await openTab(true), SECONDS = 30;
  try {
    const texts = [], opens = [];
    await until('cửa sổ game hiện lên (đang bị thu nhỏ, hoặc màn hình đang khóa)', () => tab.run(() => document.visibilityState === 'visible'), 5000);
    const cycle = async (last) => {
      const press = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'F10', code: 'F10' })), wait = async (f) => { for (let i = 0; i < 400; i++) { if (f()) return; await new Promise((ok) => setTimeout(ok, 25)); } throw new Error('Hết giờ mở sân'); }, arena = () => document.querySelector('.dt')?.arena;
      const from = performance.now();
      if (!arena()) press();
      await wait(arena); const a = arena(), opened = Math.round(performance.now() - from);
      if (!last) {
        a.start('training');
        for (const n of a.dev.gallery.tries) await a.dev.gallery.tryFx(n);
        await new Promise((ok) => setTimeout(ok, 700)); const n = a.dev.textures(); document.querySelector('.dt').close(); return [n, opened];
      }
      a.start('stress'); a.perf.reset(); window.soiSpeed = { visible: document.visibilityState };
      window.soiTimer = setInterval(() => { if (a.playing) for (const n of a.dev.gallery.tries) a.dev.gallery.fire(n); a.useSkill(0); }, 120);
    };
    for (let i = 0; i < 5; i++) { const [n, ms] = await tab.run(cycle, false); texts.push(n); opens.push(ms); } // mỗi lần dùng hết các hàm vẽ rồi đếm hình
    await tab.run(cycle, true);
    const reads = [];
    for (let i = 0; i < SECONDS / 2; i++) { await sleep(2000); reads.push(await tab.run(() => { const a = document.querySelector('.dt').arena; return { ...a.perf.read(), all: a.perf.all * 1000 / a.perf.sum, playing: a.playing, paused: a.paused, ...a.counts, note: document.querySelector('.dt-note:not([hidden])')?.textContent }; })); }
    const { visible } = await tab.run(() => { clearInterval(window.soiTimer); document.querySelector('.dt').close(); return window.soiSpeed; }), end = reads.at(-1), low = Math.min(...reads.map((r) => r.fps)), cpu = Math.max(...reads.map((r) => r.cpu)), errors = [...new Set(reads.map((r) => r.note).filter(Boolean))];
    console.log(`${SECONDS} giây, cửa sổ ${visible}: trung bình ${end.all.toFixed(1)} hình/giây, đoạn thấp nhất ${low.toFixed(1)}; tính và vẽ cao nhất ${cpu.toFixed(1)} ms; shader ${end.shader ? 'chạy' : 'KHÔNG chạy'}`);
    console.log(`Hình trên sân nhiều nhất: ${['puffs', 'sheets', 'stains', 'trails', 'meshes', 'sparks'].map((k) => `${k} ${Math.max(...reads.map((r) => r[k]))}`).join(', ')}`);
    console.log(`Đóng mở 5 lần, số texture mỗi lần: ${texts.join(', ')}; mở mất ${opens.join(', ')} ms`);
    for (const e of errors) console.log(`Lỗi trên sân: ${e}`);
    if (reads.some((r) => r.paused || !r.playing)) console.log('Sân bị tạm dừng giữa chừng, số đo không dùng được.');
    return end.all >= 57 && !errors.length && !reads.some((r) => r.paused || !r.playing) && texts.at(-1) <= texts[0];
  } finally { tab.close(); }
}
async function checkLaw() {
  const tab = await openTab();
  try {
    const { out, error } = await tab.run(() => window.soi.law(11));
    for (const { what, got, ok } of out) console.log(`${ok ? 'đạt ' : 'HỎNG'}  ${what}: ${got}`);
    if (error) console.log(`Lỗi trên sân: ${error}`);
    return !error && out.every((o) => o.ok);
  } finally { await tab.close(); }
}
async function measure(name) {
  const plan = ['Thường ×4', 'Thường ×4', 'Thường ×4', 'Thường ×4', 'Tinh anh', 'Tinh anh', 'Tinh anh', 'Boss', 'Boss', 'Boss'], REALMS = [1, 3, 5];
  const rows = await spread(REALMS.flatMap((realm) => plan.map((trial, i) => ({ realm, trial, id: realm * 100 + i }))), (t, job) => t.run((j) => window.soi.match(j), job));
  fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(rows, null, 1));
  const mean = (l, k) => (l.reduce((n, r) => n + r[k], 0) / l.length).toFixed(1);
  for (const realm of REALMS) { const l = rows.filter((r) => r.realm === realm); console.log(`Cảnh giới ${realm}: thắng ${l.filter((r) => r.end === 'thang').length}/${l.length}, trung bình ${mean(l, 'seconds')} giây, ${mean(l, 'rounds')} hiệp; đòn địch định ${mean(l, 'planned')}, ra ${mean(l, 'done')}, trúng ${mean(l, 'hit')}`); }
  for (const r of rows.filter((x) => x.error || x.end === 'het_gio')) console.log(`  trận ${r.id} (${r.trial}): ${r.error || 'quá 240 giây chưa xong'}`);
  console.log(path.join(OUT, `${name}.json`));
  return !rows.some((r) => r.error);
}

fs.mkdirSync(OUT, { recursive: true });
if (has('--tat')) { if (fs.existsSync(KEEP)) stop(JSON.parse(fs.readFileSync(KEEP, 'utf8'))); process.exit(0); }
if (!['--dem', '--chup', '--do', '--toc', '--luat'].some(has)) { console.log('Cách dùng: node tools/soi.mjs --dem | --chup <bộ lọc> | --do | --toc | --luat   [--ten <tên>] [--giu] [--tat]'); process.exit(1); }
const session = await launch();
let ok = true;
try {
  if (has('--dem')) ok = await countSkills() && ok;
  if (has('--chup')) ok = await takeShots(valueOf('--ten') ?? 'chup', valueOf('--chup')) && ok;
  if (has('--luat')) ok = await checkLaw() && ok;
  if (has('--toc')) ok = await speed() && ok;
  if (has('--do')) ok = await measure(valueOf('--ten') ?? 'do') && ok;
} catch (e) { console.error(e.message); ok = false; } finally { if (!has('--giu')) stop(session); }
process.exit(ok ? 0 : 1);
