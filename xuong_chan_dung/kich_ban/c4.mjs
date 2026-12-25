// Kịch bản: chương 4 Lò than. 4.1, 4.2, KT2, KT3, KT4 mở đúng ngày, đúng thứ tự, đúng lời từng ngả; chạy đi gọi người thì KT2 không mở mà KT3 vẫn tới. PHAN=1: ngả ở lại; PHAN=2: ngả chạy đi. DT=1: điện thoại. LE=1: không có Quỷ Cốc Dị Dung.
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
  const dong = () => chay(() => [...new Set([...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && /có chuyện|Tới phòng|Thăm Mộ/.test(b.textContent)).map((b) => b.textContent))]), bam = (c) => chay((c) => { [...document.querySelectorAll('button')].filter((b) => b.getClientRects().length && b.textContent.includes(c)).at(-1)?.click(); }, c), mo = async (sk, i, anh) => { await chay((s) => { window.songNguyet.moTruyen(s); }, sk); return di(i, anh); };
  await chay(() => { const t = window.tuTien, g = t.game, w = g.env.world, s = w.slots.find((s) => !s.an && w.info(s.id).diaDanh?.loai === 'tong_mon'); g.act((c) => { t.src['core/progress/tong_mon'].vaoTongMon(c, s.id); c.run.viTri = c.run.oNoi = s.id; return 'khong_tick'; }); });
  await doi(() => document.querySelector('.sn-hop')?.dataset.canh === '1.1'); await sleep(process.env.LE ? 300 : 3000);
  await chay(() => { document.querySelector('.sn-dong')?.click(); for (const sk of ['1.1', 'LL1', 'LL2', 'LL3', 'TD2', 'MO1', 'TD4', '2.1', '2.2', '3.1', '3.2', 'KT1', 'TD5']) window.tuTien.game.modAction('song_nguyet', 'xong', { sk, chon: 0 }); });
  const qua = async (ngay) => { await chay((n) => { window.tuTien.game.act((c) => { c.run.nam += n / 365; c.run.viTri = c.run.oNoi = c.run.flags.mon_phai; return 'khong_tick'; }); }, ngay); await sleep(900); };
  /** Chưa đủ ngày thì chưa có dòng; đủ rồi thì mở bằng dòng ấy. */
  const toi = async (ten, ngay, i, anh) => { if (ngay) { await qua(ngay - 1); const d = await dong(); kiem(`${ten}: thiếu một ngày thì chưa mở`, !d.some((x) => x.includes('có chuyện')), d); await qua(1.1); } else await sleep(900); const d = (await dong()).filter((x) => x.includes('có chuyện')); kiem(`${ten}: có đúng một dòng`, d.length === 1 && d[0].includes('Cơ Khuynh Thành') && d[0].includes(ten), d); await bam(ten); return di(i, anh); };
  const la = (ten, r, chu) => kiem(ten, loi(r) === chu && gon(r), r);
  const D1 = 'tranh:Nửa đêm, người hầu bỏ chạy hết. Trong phòng bà, tuyết đang rơi.|kt:Ra ngoài. Ai cũng chạy rồi, ngươi còn đứng đó làm gì?|', D2 = 'tranh:Tay áo bà trượt xuống. Vân băng trên cổ tay giống hệt của sư tỷ.|kt:Sao? Ngươi nhìn đủ chưa?|', D2c = 'kt:Trước kia ta có một thứ trấn được nó. Hai mươi năm trước bị người ta trộm mất.|kt:Đại sư tỷ của ngươi có đeo vật gì bên người không?|ta:…Ta không biết.|ta:(Nếu món đó ở chỗ sư tỷ, lấy lại rồi thì tỷ ấy sẽ ra sao?)';
  const D2k = 'ta:Sao người còn giữ cái lò than này?|kt:Để hâm trà.|ta:Trong phòng đâu có ấm.|', D3 = 'kt:Hôm nay tới muộn. Hay là giữa đường gặp cô nương nào giữ lại…|tranh:Bà quay đi. Trên tóc đọng một lớp sương mỏng.|', D4 = 'ta:Chén vỡ rồi. Tay người sao vậy?|kt:Trượt tay thôi.|';
  if (process.env.PHAN !== '2') {
    la('4.1 ở lại', await toi('Đêm phát bệnh', 30, 0, 'benh'), D1 + 'kt:Lửa ấy không ấm được ta đâu.|ta:Vậy thì ấm ta. Ta ngồi đây.');
    la('4.2 hỏi bệnh', await toi('Vân băng', 10, 0, 'van'), D2 + 'kt:Hàn thể bẩm sinh. Trong họ ta có vài người mắc, phần lớn chết yểu.|kt:Ngươi có sợ không?|ta:Có. Nhưng mai ta vẫn mang trà tới.|' + D2c);
    la('KT2 mang ấm', await toi('Lò than còn đỏ', 15, 0, 'lo'), D2k + 'kt:Vạch trần người ta mà còn mang theo tang vật. Đặt đó đi.');
    const suong = await toi('Sương trên tóc', 30, 0, 'suong'); kiem('KT3: hai lựa chọn nằm trên thẻ tranh, có ghi lại', suong[1]?.nut.length === 2 && (await xong()).KT3 === 0, suong);
    la('KT3 phủi sương', suong, D3 + 'kt:…Ta vừa nói tới đâu rồi?');
    la('KT4 cầm tay', await toi('Chén trà rơi', 30, 0, 'chen'), D4 + 'tranh:Mấy ngón tay bà cứng đờ, không gập lại được.|kt:Buông ra. Ngươi cũng bị lạnh đấy.|ta:Ta biết.|kt:Đừng kể với ai. Người ta sợ ta thì ta quen rồi. Còn như thế này… ta chưa quen.');
  }
  if (process.env.PHAN !== '1') {
    if (process.env.PHAN !== '2') await chay(() => { window.tuTien.game.act((c) => { const d = c.run.modData.song_nguyet; for (const k of ['4.1', '4.2', 'KT2', 'KT3', 'KT4']) { delete d.xong[k]; delete d.luc[k]; } d.luc.KT1 = c.run.nam; return 'khong_tick'; }); });
    la('4.1 chạy đi', await toi('Đêm phát bệnh', 30, 1), D1 + 'kt:Quay lại à? Ta tưởng ngươi cũng chạy rồi.');
    la('4.2 im lặng', await toi('Vân băng', 10, 1), D2 + 'kt:Ngươi nhìn thứ này không giống người mới thấy lần đầu.|kt:Thôi. Khi nào muốn nói thì nói.|' + D2c);
    la('chạy đi: bỏ qua KT2, tới thẳng KT3', await toi('Sương trên tóc', 30, 1), D3 + 'kt:Vậy à.');
    la('KT4 nhặt mảnh chén', await toi('Chén trà rơi', 30, 1), D4 + 'kt:Để đó. Lát nữa có người dọn.');
    const x = await xong(); kiem('KT2 không được ghi là đã xem', x.KT2 === undefined && x.KT4 === 1 && x.KT3 === 1, x); la('KT2 không nói gì', await mo('KT2', 1), D2k + 'kt:Nhìn cái gì. Uống trà đi.');
  }
  const g = await chay(async () => { const gom = (ds) => ds.flatMap((b) => [...(b.noi ? [b] : []), ...(b.hoi ?? []).flatMap((n) => gom(n.roi))]), ds = ['4.1', '4.2', 'KT2', 'KT3', 'KT4'].flatMap((k) => gom(window.songNguyet.truyen[k].buoc)), ac = new OfflineAudioContext(1, 44100, 44100), hong = []; for (const { noi: n } of ds) if (n[2]) { try { if ((await ac.decodeAudioData(await (await fetch(window.songNguyet.url(`tieng/${n[2]}.mp3`))).arrayBuffer())).duration < 0.4) hong.push(n[2]); } catch { hong.push(n[2]); } } return { hong, thieu: ds.filter((b) => b.thieu).map((b) => b.thieu), loi: window.tuTien.state().error ?? null, dev: window.tuTien.state().run.devUsed ?? null }; });
  kiem('tệp giọng giải mã được, không lỗi, không cờ Dev', !g.hong.length && !g.loi && !g.dev, g); console.log('còn thiếu giọng:', g.thieu.join(' ') || 'không');
  console.log(hong ? `HỎNG ${hong}` : 'TẤT CẢ ĐẠT');
};
