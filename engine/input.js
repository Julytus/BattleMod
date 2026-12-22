// Điều khiển: chặn phím tắt của game khi đang ở đấu trường.
export function listenInput(c) {
  const { app, root, game, keys, mouse, view, cam, hooks, undo, close, box, dash, showMenu, resume } = c;
  const onKey = (e) => {
    if (e.key === 'F9') return; // phím thoát xử lý bên ngoài
    const inMenu = !box.hidden;
    if (inMenu && ['Tab', 'Enter', ' '].includes(e.key)) { e.stopPropagation(); return; }
    e.stopImmediatePropagation(); if (!/^F\d+$/.test(e.key)) e.preventDefault();
    if (e.type === 'keyup') { keys.delete(e.code); return; }
    if (e.repeat) return;
    if (e.code === 'KeyR') { hooks.reload(); return; }
    if (e.key === 'Escape') { if (game.paused) resume(); else if (game.playing) showMenu(); else close(); return; }
    if (inMenu || !game.playing) return;
    keys.add(e.code);
    if (e.code === 'Space') dash();
  };
  const onMove = (e) => { mouse.x = (e.clientX - app.screen.width / 2) / view.scale + cam.x; mouse.y = (e.clientY - app.screen.height / 2) / view.scale + cam.y; };
  const onDown = (e) => { if (e.button === 0 && game.playing && !game.paused) { onMove(e); mouse.down = true; } };
  const onUp = (e) => { if (e.button === 0) mouse.down = false; };
  const listen = (t, k, f, o) => { t.addEventListener(k, f, o); undo.push(() => t.removeEventListener(k, f, o)); };
  listen(window, 'keydown', onKey, true); listen(window, 'keyup', onKey, true);
  listen(root, 'pointermove', onMove); listen(app.canvas, 'pointerdown', onDown); listen(window, 'pointerup', onUp);
  listen(root, 'contextmenu', (e) => e.preventDefault());
  listen(window, 'blur', showMenu);
}
