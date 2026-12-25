// Kịch bản: chương 5. KT5, KT6 rồi KT4 (chỉ khi đủ thân) mở đúng ngày, đúng lời từng ngả; Khuynh Thành mặc áo hồng chỉ ở KT5. PHAN=1: chọn nút đầu; PHAN=2: chọn nút sau. DT=1: điện thoại. LE=1: không có Quỷ Cốc Dị Dung.
export default async ({ chay, chup, sleep, gui }) => {
  let hong = 0; const kiem = (t, ok, x) => { if (!ok) hong++; console.log(ok ? 'đạt' : 'HỎNG', t, ok ? '' : JSON.stringify(x)); };
  if (process.env.DT) await gui('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const doi = async (f, ms = 12000) => { for (const h = Date.now() + ms; Date.now() < h; await sleep(80)) { const v = await chay(f).catch(() => 0); if (v) return v; } };
  const xong = () => chay(() => window.tuTien.state().run.modData.song_nguyet.xong);
  /** Đi hết một cảnh, chọn nút thứ i ở chỗ có nhiều nút. Mỗi bước: "tranh:lời kể" hoặc "người:câu". */
  const di = async (i, anh) => { const ra = []; for (let n = 0; n < 30; n++) {
    const x = await doi(() => { const h = document.querySelector('.sn-hop:not(.khuat)'); if (!h) return { het: 1 }; const t = [...h.querySelectorAll('.sn-tranh:not(.khuat)')].at(-1), gon = (e) => { const q = e.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth && q.top >= 0 && q.bottom <= innerHeight; };
      if (h.classList.contains('co-tranh')) { const b = t?.querySelector('button'); return b && !b.disabled && { k: 'tranh:' + t.querySelector('p').textContent, nut: [...t.querySelectorAll('button')].map((b) => b.textContent), w: t.querySelector('img').naturalWidth, gon: gon(t) }; }
      const nut = [...h.querySelectorAll('.sn-nut button')]; if (!nut.length) { h.querySelector('.sn-khung').click(); return 0; }
      const ai = h.querySelector('.sn-ten.ai'), hien = getComputedStyle(ai).visibility !== 'hidden'; return { k: (h.dataset.noi === 'ta' ? 'ta' : h.dataset.vai ?? h.dataset.ai) + ':' + h.querySelector('.sn-loi').textContent, nut: nut.map((b) => b.textContent), ten: hien && ai.textContent, hinh: h.dataset.hinhAi, an: getComputedStyle(h.querySelector('.sn-hinh.ai')).visibility === 'hidden', w: 1120, gon: gon(h.querySelector('.sn-khung')) }; });
    if (!x || x.het) break; ra.push(x); if (anh) { await sleep(500); await chup(`${anh}_${n}`); }
    await chay((k) => { const h = document.querySelector('.sn-hop:not(.khuat)'), t = [...h.querySelectorAll('.sn-tranh:not(.khuat)')].at(-1); (t ? [...t.querySelectorAll('button')].slice(0, k + 1).at(-1) : [...h.querySelectorAll('.sn-nut button')].slice(0, k + 1).at(-1)).click(); }, x.nut.length > 1 ? i : 0); await sleep(320); } await sleep(400); return ra; };
  const loi = (r) => r.map((x) => x.k).join('|'), gon = (r) => r.length > 0 && r.every((x) => x.gon && x.w === 1120);
  const dong = () => chay(() => [...new Set([...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && /có chuyện|Thư phòng|Tới phòng|Thăm Mộ/.test(b.textContent)).map((b) => b.textContent))]), bam = (c) => chay((c) => { [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && b.textContent.includes(c)).at(-1)?.click(); }, c), mo = async (sk, i, anh) => { await chay((s) => { window.songNguyet.moTruyen(s); }, sk); return di(i, anh); };
  await chay(() => { const t = window.tuTien, g = t.game, w = g.env.world, s = w.slots.find((s) => !s.an && w.info(s.id).diaDanh?.loai === 'tong_mon'); g.act((c) => { t.src['core/progress/tong_mon'].vaoTongMon(c, s.id); c.run.viTri = c.run.oNoi = s.id; return 'khong_tick'; }); });
  await doi(() => document.querySelector('.sn-hop')?.dataset.canh === '1.1'); await sleep(process.env.LE ? 300 : 3000);
  await chay(() => { document.querySelector('.sn-dong')?.click(); for (const sk of ['1.1', 'LL1', 'LL2', 'LL3', 'TD2', 'MO1', 'TD4', '2.1', '2.2', '3.1', '3.2', 'KT1', 'TD5', '4.1', '4.2', 'KT2', 'KT3']) window.tuTien.game.modAction('song_nguyet', 'xong', { sk, chon: 0 }); });
  const qua = async (ngay) => { await chay((n) => { window.tuTien.game.act((c) => { c.run.nam += n / 365; c.run.viTri = c.run.oNoi = c.run.flags.mon_phai; return 'khong_tick'; }); }, ngay); await sleep(900); };
  /** Chưa đủ ngày thì chưa có dòng; đủ rồi thì mở bằng dòng ấy. */
  const DONG = /có chuyện|Thư phòng/, toi = async (ten, ngay, i, anh) => { if (ngay) { await qua(ngay - 1); const d = await dong(); kiem(`${ten}: thiếu một ngày thì chưa mở`, !d.some((x) => DONG.test(x)), d); await qua(1.1); } else await sleep(900); const d = (await dong()).filter((x) => DONG.test(x)); kiem(`${ten}: có đúng một dòng`, d.length === 1 && d[0].includes(ten), d); await bam(ten); return di(i, anh); };
  const la = (ten, r, chu) => kiem(ten, loi(r) === chu && gon(r), r);
  const i = process.env.PHAN === '2' ? 1 : 0, a = i ? undefined : (t) => t;
  const hinhKt = () => chay(() => document.querySelector('.sn-hop')?.dataset.hinh); let ao; setTimeout(async () => { ao = await hinhKt(); }, 0);
  const canh = setInterval(async () => { ao = (await hinhKt().catch(() => 0)) || ao; }, 300), hong5 = await toi('Áo hồng', 30, i, a?.('hong')); clearInterval(canh);
  la('KT5', hong5, 'kt:Nhìn gì? Tiện tay lấy đại thôi.|hau:Đại trưởng lão đứng trước gương cả buổi sáng rồi ạ.|kt:…Lui ra.|' + (i ? 'ta:Sao hôm nay người mặc khác?|kt:Áo kia đem giặt.' : 'ta:Đẹp lắm. Ta quên mất mình tới làm gì rồi.|kt:…Dẻo miệng.|ta:Trà tràn rồi kìa.|kt:Ta biết.').replace(/^ta:[^|]*\|/, ''));
  if (!process.env.LE) kiem('KT5 mặc áo hồng, sau người hầu vẫn áo hồng', ao?.includes('226454075') && hong5[2]?.hinh?.includes('226454075'), [ao, hong5[2]?.hinh]);
  kiem('người hầu: chỉ có tiếng, không hiện hình', hong5[1]?.ten === 'Người hầu' && !hong5[1].hinh, hong5[1]);
  ao = undefined; const canh2 = setInterval(async () => { ao = (await hinhKt().catch(() => 0)) || ao; }, 300), co = await toi('Ván cờ bỏ dở', 30, i, a?.('co')); clearInterval(canh2);
  la('KT6', co, 'kt:' + (await chay(() => window.songNguyet.truyen.KT6.buoc[0].noi[1])) + '|tranh:Bà chỉ còn một nước là thắng. Bà cầm quân cờ lên, rồi lại đặt vào hộp.|kt:Muộn rồi. Hôm khác đánh tiếp.|' + (i ? 'kt:Ngươi đúng là không hiểu gì cả.' : 'kt:Mồng ba…|kt:Được. Không được tới muộn.'));
  if (!process.env.LE) kiem('KT6 mặc lại áo viền lam', ao?.includes('226454076'), ao);
  const datKt1 = (n) => chay((n) => { window.tuTien.game.act((c) => { c.run.modData.song_nguyet.xong.KT1 = n; return 'khong_tick'; }); }, n);
  if (i) { await datKt1(2); await qua(31); const d = await dong(); kiem('chưa đủ thân: Chén trà rơi không mở dù đủ ngày', !d.some((x) => DONG.test(x)), d); await datKt1(0); }
  la('KT4', await toi('Chén trà rơi', i ? 0 : 30, i, a?.('chen')), 'ta:Chén vỡ rồi. Tay người sao vậy?|kt:Trượt tay thôi.|' + (i ? 'kt:Để đó. Lát nữa có người dọn.' : 'tranh:Mấy ngón tay bà cứng đờ, không gập lại được.|kt:Buông ra. Ngươi cũng bị lạnh đấy.|ta:Ta biết.|kt:Đừng kể với ai. Người ta sợ ta thì ta quen rồi. Còn như thế này… ta chưa quen.'));
  const g = await chay(async () => { const gom = (ds) => ds.flatMap((b) => [...(b.noi ? [b] : []), ...(b.hoi ?? []).flatMap((n) => gom(n.roi))]), ds = ['KT5', 'KT6', 'KT4'].flatMap((k) => gom(window.songNguyet.truyen[k].buoc)), ac = new OfflineAudioContext(1, 44100, 44100), hong = []; for (const { noi: n } of ds) if (n[2]) { try { if ((await ac.decodeAudioData(await (await fetch(window.songNguyet.url(`tieng/${n[2]}.mp3`))).arrayBuffer())).duration < 0.4) hong.push(n[2]); } catch { hong.push(n[2]); } } return { hong, thieu: ds.filter((b) => b.thieu).map((b) => b.thieu), loi: window.tuTien.state().error ?? null, dev: window.tuTien.state().run.devUsed ?? null }; });
  kiem('tệp giọng giải mã được, không lỗi, không cờ Dev', !g.hong.length && !g.loi && !g.dev, g); console.log('còn thiếu giọng:', g.thieu.join(' ') || 'không');
  console.log(hong ? `HỎNG ${hong}` : 'TẤT CẢ ĐẠT');
};
