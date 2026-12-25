// Nút "◀ sự kiện ▶" để chơi thử, choi_thu.mjs ghép vào cuối main.js của BẢN CHÉP. Không nằm trong mod, không phát hành.
// Bấm ◀: mở lại sự kiện đứng trước. Bấm ▶: sang sự kiện tiếp theo. Các sự kiện từ chỗ tới trở đi coi như chưa xem; các sự kiện trước giữ nút đã chọn, chưa chọn thì coi như nút đầu.
(() => {
  const cho = (ms) => new Promise((k) => setTimeout(k, ms)), S = () => window.songNguyet, g = () => window.tuTien.game, xong = () => (window.tuTien?.phase === 'ready' ? window.tuTien.state()?.run?.modData?.song_nguyet?.xong : undefined); // hỏi trước pha ready là game hiện bảng lỗi
  const ds = () => Object.keys(S().truyen).filter((k) => !S().truyen[k].lap); let nay = '1.1', ban = false;
  async function toi(sk) {
    if (ban || !xong()) return; ban = true;
    try {
      document.querySelector('.sn-hop .sn-dong')?.click(); for (let i = 0; i < 40 && document.querySelector('.sn-hop'); i++) await cho(50);
      const D = ds(), v = D.indexOf(sk), cu = { ...xong() };
      for (const k of D.slice(0, v)) if (cu[k] === undefined) g().modAction('song_nguyet', 'xong', { sk: k, chon: 0 });
      g().act((c) => { const d = c.run.modData.song_nguyet; for (const k of D.slice(v)) { delete d.xong[k]; delete d.luc?.[k]; } c.run.viTri = c.run.oNoi = c.run.flags.mon_phai; return 'khong_tick'; });
      nay = sk; await cho(120); if (document.querySelector('.sn-hop')?.dataset.canh !== sk) S().moTruyen(sk); ve();
    } finally { ban = false; }
  }
  const dangMo = () => { const k = document.querySelector('.sn-hop:not(.khuat)')?.dataset.canh; if (k && !ban && ds().includes(k)) nay = k; }, buoc = (n) => { dangMo(); const D = ds(), k = D[D.indexOf(nay) + n]; if (k) toi(k); };
  const thanh = document.createElement('div'), ten = document.createElement('span'), nut = (chu, n, noi) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = chu; b.title = noi; b.onclick = () => { b.blur(); buoc(n); }; b.style.cssText = 'all:unset;cursor:pointer;padding:6px 14px;color:#f0e3bd'; return b; }, lui = nut('◀', -1, 'Lùi một sự kiện'), tiep = nut('▶', 1, 'Sang sự kiện tiếp theo');
  thanh.id = 'sn-thanh-thu'; thanh.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;background:#2a231aee;border:1px solid #8a7440;border-radius:6px;color:#f0e3bd;font:14px "Segoe UI",sans-serif'; ten.style.cssText = 'min-width:190px;text-align:center'; thanh.append(lui, ten, tiep);
  for (const s of ['mousedown', 'pointerdown', 'pointerup', 'click', 'wheel', 'contextmenu', 'keydown']) thanh.addEventListener(s, (e) => e.stopPropagation());
  function ve() { const D = ds(), i = D.indexOf(nay); ten.textContent = `${i + 1}/${D.length} · ${S().truyen[nay].ten}`; lui.style.opacity = i > 0 ? 1 : .3; tiep.style.opacity = i < D.length - 1 ? 1 : .3; }
  setInterval(() => { if (!window.songNguyet || !xong()) { thanh.remove(); return; } if (!thanh.isConnected) document.body.append(thanh); dangMo(); ve(); }, 400);
  window.snThu = { ds, nay: () => nay, ban: () => ban, xong: () => ({ ...xong() }) };
})();
