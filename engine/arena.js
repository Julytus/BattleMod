// Mở sân và vòng lặp. File này chỉ ghép các phần lại; luật, hình, bảng thông tin nằm ở các file bên cạnh.
import { QUALITY, settings } from './settings.js';
import { el } from './util.js';

const STEP = 1 / 60;

/** data: mọi thứ export từ data/ và engine/. hooks: { id, key, onClosed, reload, startMode } */
export async function openArena(tt, base, data, hooks) {
  const { RULES, MODES } = data;
  const { width: W, height: H, view: VIEW } = { width: 3000, height: 1800, view: 950, ...RULES.arena };
  const PIXI = tt.pixi, core = tt.core.index, content = tt.content;
  const hero = tt.state().run.nhanVat, sheet = core.playerSheet(hero, content);
  const audio = tt.src['services/audio'], lastSound = {};
  const sfx = (id, gap = 70) => {
    const now = performance.now();
    if (now - (lastSound[id] ?? 0) < gap) return;
    lastSound[id] = now;
    try { audio?.playSfx?.(id); } catch { /* bản game khác: bỏ tiếng */ }
  };

  // --- khung giao diện ---
  const root = el('div', 'dt'), hud = el('div', 'dt-hud');
  root.dataset.mod = hooks.id; root.fight = hooks.tran; if (hooks.tran) root.classList.add('dev-closed');
  root.append(hud);
  document.body.append(root);
  document.activeElement?.blur?.();

  // Báo lỗi dữ liệu ngay trên sân, không làm dừng trận
  const note = el('div', 'dt-note'); note.hidden = true; root.append(note);
  let noteTimer;
  const notice = (text) => { note.textContent = text; note.hidden = false; clearTimeout(noteTimer); noteTimer = setTimeout(() => { note.hidden = true; }, 12000); };
  root.notice = notice;
  const guard = (what, f) => { try { return f(); } catch (e) { console.error('[dau_truong]', what, e); notice(`Lỗi ở ${what}: ${e.message}`); return undefined; } };

  /** Trạng thái trận, mọi phần cùng đọc và ghi. */
  const game = { closed: false, mode: null, playing: false, paused: false, time: 0, acc: 0, shake: 0, freeze: 0, me: undefined, foes: [], allies: [], bolts: [], zones: [], beams: [], timers: [], chief: null, speed: 1 };

  const undo = []; // việc dọn khi đóng, chạy ngược
  const close = () => {
    if (game.closed) return;
    game.closed = true;
    for (const f of undo.reverse()) try { f(); } catch (e) { console.error('[dau_truong] dọn', e); }
    root.remove();
    hooks.onClosed();
  };
  root.close = close;

  try {
    // Dừng vẽ bản đồ trong lúc đấu
    const mapTicker = tt.map?.app?.ticker;
    if (mapTicker?.started) { mapTicker.stop(); undo.push(() => mapTicker.start()); }

    const app = new PIXI.Application();
    const quality = () => QUALITY[settings.quality];
    const resolution = () => Math.min(window.devicePixelRatio || 1, quality().dpr);
    await app.init({ preference: 'webgl', resizeTo: root, backgroundAlpha: 0, antialias: false, resolution: resolution(), autoDensity: true, autoStart: false });
    undo.push(() => app.destroy({ removeView: true }, { children: true }));
    root.prepend(app.canvas);

    // --- ghép các phần ---
    // c là túi đồ chung. Mỗi phần nhận c, trả về những thứ phần sau cần. Phần dưới dùng được đồ của phần trên.
    const c = {
      tt, base, data, hooks, PIXI, core, content, hero, sheet, app, root, hud, undo, close, game, quality, resolution, sfx, notice, guard,
      origin: data.origin, W, H, VIEW, BOTTOM: H - 96, keys: new Set(), mouse: { x: W / 2, y: H / 2, down: false },
    };
    const add = (part) => {
      for (const k in part) if (k in c) throw new Error(`engine: tên "${k}" bị trùng giữa hai phần`);
      Object.assign(c, part);
    };
    add(await data.makeArt(c));
    if (game.closed) return;
    add(data.makeView(c));
    add(data.makeBlocks(c));
    add(data.makeMap(c));
    add(data.makeFx(c));
    add(data.makeCombat(c));
    add(data.makeUnits(c));
    add(data.makeTran(c)); // tran: null nếu là trận tập
    add(data.makePlayer(c));
    add(data.makeAi(c));
    add(await data.makeFoes(c));
    if (hooks.startMode && MODES[hooks.startMode]) game.mode = MODES[hooks.startMode]; // nạp lại giữa trận: dựng luôn map của chế độ đó
    await Promise.all([c.preload(), c.setMap()]);
    if (game.closed) return;
    add(data.makeHud(c));
    add(data.makeMenu(c));

    // --- một trận ---
    const clearField = () => {
      for (const f of [...game.foes, ...game.allies]) if (!f.gone) f.node.destroy({ children: true });
      game.foes = []; game.allies = [];
      c.clearShots(); c.clearFx();
    };
    const start = (id) => {
      if (c.tran) return;
      clearField(); game.chief = null; c.keys.clear(); c.mouse.down = false;
      game.mode = MODES[id]; game.mode.id = id; game.time = 0; game.shake = 0;
      c.setMap(); c.resetHero();
      c.spawnMode();
      c.box.hidden = true; game.paused = false; game.playing = true; c.perf.reset();
      root.focus?.();
    };
    /** Trận thật: người và quái lấy từ trận của kiếp đang chơi. */
    const startTran = () => {
      game.mode = { id: 'tran', name: 'Trận thật', foes: [] };
      c.resetHero(); game.playing = true; c.box.hidden = true; c.tran.begin(); c.perf.reset();
    };
    add({ start });
    if (data.makeDev && !c.tran) add({ dev: data.makeDev(c) }); // chỉ có ở bản dev, các phần khác gọi bằng c.dev?.
    data.listenInput(c);

    /** Một bước tính, cố định 1/60 giây. */
    const step = (dt) => {
      game.time += dt;
      c.stepHero(dt); c.stepFoes(dt); c.stepShots(dt);
      if (c.tran) c.tran.step(dt);
      game.foes = game.foes.filter((f) => !f.gone); game.allies = game.allies.filter((f) => !f.gone);
      if (c.tran) return; // thắng thua do luật gốc quyết định
      if (game.playing && game.me.hp <= 0) c.finish(false);
      else if (game.playing && !game.foes.length && !game.mode.training) c.finish(true);
    };
    const draw = (dt) => {
      c.drawUnits(dt);
      for (const b of game.bolts) b.s.position.set(b.x, b.y);
      for (const z of game.zones) { z.g.position.set(z.x, z.y); z.inner.scale.set(Math.max(0.01, Math.min(1, z.t / z.delay))); }
      c.drawAims(); c.drawFx(dt);
      const shake = game.shake = Math.max(0, game.shake - dt * 30);
      c.moveCamera(1 - Math.exp(-9 * dt)); c.drawProps(dt); c.drawSky(dt); c.drawHints();
      c.drawBeat(dt, shake);
    };

    // --- vòng lặp ---
    app.ticker.maxFPS = settings.fps;
    let idle = 0; // mili giây từ lần vẽ trước, lúc tạm dừng
    app.ticker.add((ticker) => {
      try {
        const t0 = performance.now(), dt = Math.min(0.1, ticker.elapsedMS / 1000) * game.speed;
        const still = game.freeze > 0 && !game.paused; // khựng hình: cả bước tính lẫn hình cùng dừng nên đồng hồ hiệp không lệch
        if (still) game.freeze -= dt;
        if (!game.paused && !still && game.me) {
          if (game.playing) { game.acc += dt; let n = 0; while (game.acc >= STEP - 1e-4 && n++ < 6 && game.playing) { step(STEP); game.acc -= STEP; } if (n >= 6) game.acc = 0; }
          draw(dt); c.drawHud(dt);
        }
        c.dev?.frame();
        // Tạm dừng thì hình đứng yên, vẽ 5 lần mỗi giây là đủ
        if (game.paused && (idle += ticker.elapsedMS) < 200) return;
        idle = 0;
        app.renderer.render(app.stage);
        if (game.playing && !game.paused) c.perf.add(ticker.elapsedMS, performance.now() - t0);
      } catch (e) { console.error('[dau_truong]', e); if (hooks.tran) hooks.tran.fail(e, c.tran?.s); else tt.ui.toast(`Đấu trường gặp lỗi nên đã đóng: ${e.message}`); close(); }
    });
    app.ticker.remove(app.render, app); // tự vẽ trong vòng lặp để đo được
    if (c.tran) startTran(); else c.resetHero();
    c.drawHud(1);
    if (c.tran) { /* đã vào trận */ } else if (hooks.startMode && MODES[hooks.startMode]) start(hooks.startMode); else c.home();
    app.ticker.start();
    // Cửa để thử tự động từ ngoài, xem CLAUDE.md
    root.arena = {
      size: { W, H }, cam: c.cam, mouse: c.mouse, keys: c.keys, perf: c.perf, api: c.api, skills: c.skills, start, useSkill: c.useSkill, dash: c.dash,
      get scale() { return c.view.scale; }, get arrows() { return c.arrows.filter((g) => g.visible).length; },
      get me() { return game.me; }, get foes() { return game.foes; }, get allies() { return game.allies; }, tran: c.tran, get time() { return game.time; }, get playing() { return game.playing; },
      get map() { return { id: c.mapNow(), layout: c.mapLayout(), blocks: c.blockList() }; },
      get mode() { return game.mode?.id; }, get paused() { return game.paused; },
      get counts() { return { bolts: game.bolts.length, sparks: c.sparkCount(), zones: game.zones.length, ...c.fxCount() }; },
      ...(c.dev && { dev: c.dev }), // chỉ có ở sân tập của bản dev
    };
  } catch (e) { close(); throw e; }
}
