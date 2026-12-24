// Tác giả: Julytus
// Dấu của người đang có chuyện trên bản đồ: cùng kiểu dấu người chơi (map/playerPin) nhưng là mặt người ấy, thêm dấu "!". Bấm vào dấu thì như bấm vào chính nơi đó; ngoài màn thì có mũi tên ở mép, bấm mũi tên thì bản đồ tới chỗ ấy.
const CO = 46, DAY = -15, SON = '#a31d1d', GIAY = '#f3ead2', VANG = '#c8a45a', MUC = '#14191b'; // như dấu mặt người chơi của Quỷ Cốc Dị Dung (chan_dung/ghim.js)
const O = 58, VIEN = 34; // O: cạnh ô vẽ, thừa góc trên phải cho dấu "!"; VIEN: cỡ mặt trên mũi tên
/** Mặt trong khung, góc trên phải là "!". khung: phần mặt [x, y, cạnh] trong ảnh. */
function ve(im, khung, n, tron) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), k = n / O, y0 = O - 46; g.imageSmoothingQuality = 'high'; g.scale(k, k);
  const hinh = (t, bo) => { g.beginPath(); if (tron) g.arc(23, y0 + 23, 23 - t, 0, Math.PI * 2); else g.roundRect(t, y0 + t, 46 - t * 2, 46 - t * 2, bo); };
  for (const [t, bo, mau] of tron ? [[0, 0, MUC], [1, 0, VANG], [2.8, 0, MUC], [3.6, 0, GIAY]] : [[0, 5, GIAY], [1.4, 4, SON], [3.6, 2.5, VANG], [4.4, 2, GIAY]]) { hinh(t, bo); g.fillStyle = mau; g.fill(); }
  const t = tron ? 3.6 : 4.4; g.save(); hinh(t, 2); g.clip(); g.drawImage(im, khung[0], khung[1], khung[2], khung[2], t, y0 + t, 46 - t * 2, 46 - t * 2); g.restore();
  for (const [r, mau] of [[12, GIAY], [10.4, SON]]) { g.beginPath(); g.arc(45, 13, r, 0, Math.PI * 2); g.fillStyle = mau; g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(42.9, 6); g.lineTo(47.1, 6); g.lineTo(46.2, 15); g.lineTo(43.8, 15); g.fill(); g.beginPath(); g.arc(45, 18.2, 1.8, 0, Math.PI * 2); g.fill();
  return c;
}
/** hoi(): { slot, ten, khoa, anh: async () => [đường dẫn ảnh, khung mặt] } của người đang chờ ở nơi khác, hoặc undefined. */
export function dauNpc(tt, hoi) {
  const { PlayerPin } = tt.src['map/playerPin'], L = PlayerPin.prototype, { map } = tt, { Texture } = tt.pixi, ta = map.nodes.pin; if (!L.place || !L.hide || !L.animate || !ta?.root.parent || !map.cam?.worldToScreen || !map.nodeAt) throw new Error('game đổi lớp PlayerPin');
  const p = new PlayerPin(), goc = { place: L.place, hide: L.hide, animate: L.animate }; let cho, luc = 0, khoa, im, khung, vuong, vien, ti = 1, lech = 0, lan = 0;
  p.draw = () => {
    p.g.clear(); p.glyph.visible = p.edgeGlyph.visible = false; p.seal.visible = p.edgeSeal.visible = !!vuong; if (!vuong) return;
    p.g.moveTo(0, -2).lineTo(lech, DAY - 1).stroke({ color: SON, width: 2 }); const d = (O - 46) / 2;
    Object.assign(p.seal, { texture: vuong, tint: 0xffffff, width: O, height: O }); p.seal.position.set(lech + d, DAY - CO / 2 - d); p.name.position.set(lech, DAY - CO - 5); const v = VIEN * O / 46; Object.assign(p.edgeSeal, { texture: vien, tint: 0xffffff, width: v, height: v });
  };
  const anh = (c) => Texture.from({ resource: c, scaleMode: 'linear' }, true);
  const dung = () => { const n = (co) => Math.max(30, Math.round(co * O / 46 * ti * (map.app?.renderer?.resolution ?? devicePixelRatio))), cu = [vuong, vien]; vuong = anh(ve(im, khung, n(CO))); vien = anh(ve(im, khung, n(VIEN), true)); p.draw(); cu.forEach((t) => t?.destroy(true)); map.requestRender(); };
  async function doi(c) {
    const so = ++lan; khoa = c.khoa;
    try { const [u, k] = await c.anh(), i = new Image(); i.src = u; await i.decode(); if (so !== lan) return; im = i; khung = k ?? [0, 0, Math.min(i.naturalWidth, i.naturalHeight)]; dung(); } catch (e) { console.warn('[song_nguyet] không vẽ được dấu trên bản đồ', e); }
  }
  const xem = () => { if (Date.now() - luc < 300) return cho; luc = Date.now(); try { cho = hoi(); } catch (e) { cho = undefined; console.warn('[song_nguyet]', e); } if (cho && cho.khoa !== khoa) doi(cho); return cho; };
  const dat = ([man, x, y, co, mep]) => {
    const c = xem(); if (!c || !vuong) return; const s = tt.game.env.world.slot(c.slot); if (!s) return; if (Math.abs(co - ti) > 0.01) { ti = co; dung(); }
    const [sx, sy] = map.cam.worldToScreen(s.x, s.y), gan = Math.abs(sx - x) < (CO + 14) * co && Math.abs(sy - y) < (CO + 22) * co, moi = gan ? (sx < x ? -1 : 1) * 40 : 0; // đứng sát dấu người chơi thì nghiêng ra ngoài cho khỏi che nhau
    if (moi !== lech) { lech = moi; p.draw(); } p.setName(c.ten); goc.place.call(p, man, sx, sy, co, mep); p.edge.position.set(0, 0); if (!p.arrow) return;
    p.edgeSeal.position.set(p.arrow.sx + 4, p.arrow.sy - 4); const a = p.arrow, khac = [ta.arrow, map.nodes.sonMonArrow, ...(map.nodes.theCucArrows ?? [])].filter(Boolean); // cùng hướng với mũi tên khác: dời dọc theo mép tới chỗ trống
    const doc = Math.min(a.sx, man.width - a.sx) < Math.min(a.sy, man.height - a.sy) + 60, giua = doc ? a.sy > man.height / 2 : a.sx > man.width / 2, d = [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, 120].map((v) => (giua ? -v : v)).find((v) => khac.every((b) => Math.hypot(b.sx - a.sx - (doc ? 0 : v), b.sy - a.sy - (doc ? v : 0)) >= 38)) ?? 0, dx = doc ? 0 : d, dy = doc ? d : 0;
    p.edge.position.set(dx, dy); p.arrow = { sx: p.arrow.sx + dx, sy: p.arrow.sy + dy };
  };
  L.hide = function () { goc.hide.call(this); if (this === ta) goc.hide.call(p); };
  L.place = function (...a) { const r = goc.place.apply(this, a); if (this === ta) dat(a); return r; };
  L.animate = function (t) { goc.animate.call(this, t); if (this === ta) goc.animate.call(p, t); };
  const trong = (x, y) => p.at && Math.abs(x - p.at.sx - lech * ti) < (CO / 2 + 6) * ti && y < p.at.sy + 6 && y > p.at.sy + (DAY - CO - 8) * ti;
  const nodeAt = map.nodeAt, muiTen = map.theCucArrowAt;
  map.nodeAt = function (x, y, ...con) { return trong(x, y) && cho ? cho.slot : nodeAt.call(this, x, y, ...con); };
  if (muiTen) map.theCucArrowAt = function (x, y) { return muiTen.call(this, x, y) ?? (cho && p.arrow && Math.hypot(p.arrow.sx - x, p.arrow.sy - y) < 20 ? cho.slot : undefined); };
  const cha = ta.root.parent; cha.addChildAt(p.root, cha.getChildIndex(ta.root)); cha.addChild(p.edge); p.pulse && !p.pulse.parent && cha.addChildAt(p.pulse, 0); p.draw();
  tt.subscribe(() => { const cu = cho?.slot; luc = 0; if (xem()?.slot !== cu) map.requestRender(); }); map.requestRender();
  return { p, noi: () => cho?.slot };
}
