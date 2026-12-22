// Điều khiển: chặn phím tắt của game khi đang ở đấu trường.
export function listenInput(c) {
  const { app, root, game, keys, mouse, view, cam, hooks, undo, close, box, dash, showMenu, resume } = c;
  const onKey = (e) => {
    if (e.key === hooks.key) return; // phím thoát xử lý bên ngoài
    const inMenu = !box.hidden;
    if (inMenu && e.type === 'keydown' && c.menuKey(e.code, e.repeat)) { e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (inMenu && ['Tab', 'Enter', ' '].includes(e.key)) { e.stopPropagation(); return; }
    e.stopImmediatePropagation(); if (!/^F\d+$/.test(e.key)) e.preventDefault();
    if (e.type === 'keyup') { keys.delete(e.code); return; }
    if (e.repeat) return;
    if (c.dev?.key(e.code)) return;
    if (e.key === 'Escape') { if (game.paused) resume(); else if (game.playing) showMenu(); else if (!c.tran) close(); return; }
    if (c.tran && e.code === 'KeyK') { if (game.paused) resume(); else showMenu('chieu'); return; } // như phím K của game: xem và chỉnh đồ đang mang
    if (inMenu || !game.playing) return;
    keys.add(e.code);
    if (e.code === 'Space') dash(); else c.tran?.key(e.code);
  };
  const onMove = (e) => { mouse.x = (e.clientX - app.screen.width / 2) / view.scale + cam.x; mouse.y = (e.clientY - app.screen.height / 2) / view.scale + cam.y; };
  const onDown = (e) => { if (e.button === 0 && game.playing && !game.paused) { onMove(e); mouse.down = true; } else if (e.button && c.tran && game.playing && !game.paused) { e.preventDefault(); onMove(e); keys.add(`Mouse${e.button}`); c.tran.key(`Mouse${e.button}`); } };
  const onUp = (e) => { if (e.button === 0) mouse.down = false; else keys.delete(`Mouse${e.button}`); };
  const onMenuDown = (e) => { if (e.button && c.menuKey(`Mouse${e.button}`)) e.preventDefault(); }; // gán chuột phải, chuột giữa cho chiêu
  const listen = (t, k, f, o) => { t.addEventListener(k, f, o); undo.push(() => t.removeEventListener(k, f, o)); };
  listen(window, 'keydown', onKey, true); listen(window, 'keyup', onKey, true);
  listen(root, 'pointermove', onMove); listen(app.canvas, 'pointerdown', onDown); listen(window, 'pointerup', onUp); listen(box, 'pointerdown', onMenuDown);
  listen(root, 'contextmenu', (e) => e.preventDefault());
  listen(window, 'blur', showMenu);
}
