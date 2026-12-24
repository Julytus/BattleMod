export default async ({ chay }) => {
  for (const seed of process.env.SEEDS.split(',')) {
    const dau = await chay(async (seed) => {
      const t = window.tuTien, g = t.game; await g.newRun({ difficulty: 'normal', seed });
      const W = g.env.world, xa = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), loai = (s) => W.info(s.id).diaDanh?.loai, F = t.src['core/world/faction'];
      const ts = W.slots.filter((s) => !s.an && loai(s) === 'tong_mon' && F.sectInfo(g.readCtx(), s.id)?.home === s.id), nha = ts[(seed.charCodeAt(0) * 7) % ts.length];
      const khac = ts.filter((s) => s !== nha).sort((a, b) => xa(a, nha) - xa(b, nha))[0], thanh = W.slots.filter((s) => !s.an && ['thanh', 'kinh_do'].includes(loai(s))).sort((a, b) => xa(a, nha) - xa(b, nha))[0];
      g.act((c) => { t.src['core/progress/tong_mon'].vaoTongMon(c, nha.id); c.run.nhanVat.thoNguyenThem = 5000; c.run.viTri = c.run.oNoi = nha.id; return 'khong_tick'; });
      g.modAction('song_nguyet', 'tao', { nha: nha.id, khac: khac.id });
      g.modAction('song_nguyet', 'dat', { k: 'KT.giu', to: nha.id, nam: 30 });
      g.act((c) => { c.run.viTri = thanh.id; t.src['core/encounter/director'].enterPlace(c, thanh.id); return 'khong_tick'; });
      let cong = null; if (t.state().run.gateAsk) { g.act((c) => { c.run.nhanVat.linhThach = 1e6; return 'khong_tick'; }); try { g.passGate('fee'); } catch (e) { cong = e.message; } } const r = t.state().run; window.K = { nha: nha.id, khac: khac.id, thanh: thanh.id };
      const items = [...g.env.content.items.values()], hoa = items.filter((x) => x.loai === 'di_hoa').map((x) => x.id);
      g.act((c) => { c.run.nhanVat.tuiDo[hoa[0]] = 1; c.run.nhanVat.theChat = 'the_chat.liet_duong'; return 'khong_tick'; }); const q = t.state().run.nhanVat;
      return { seed, thanh: W.info(thanh.id).diaDanh.ten, vao: r.oNoi === thanh.id, loiCong: cong, soDiHoa: hoa.length, coDiHoa: Object.keys(q.tuiDo).some((i) => g.env.content.items.get(i)?.loai === 'di_hoa'), theChat: q.theChat, dev: r.devUsed ?? null, d: Object.values(r.modData.song_nguyet).map((x) => x.xep).join() };
    }, seed); console.log(JSON.stringify(dau));
    console.log(await chay(async () => {
      const t = window.tuTien, g = t.game, P = t.src['core/character/npc_place'], K = window.K, ra = {};
      for (let i = 1; i <= 60; i++) {
        g.act((c) => { c.run.active = undefined; t.src['core/kernel/time'].passTime(c, 2); return 'khong_tick'; }); await new Promise((k) => setTimeout(k, 4)); const r = t.state().run;
        for (const [k, v] of Object.entries(r.modData.song_nguyet)) { const n = r.npc[v.id], l = n?.song && P.npcLocation(g.readCtx(), n); const s = !n ? 'DỌN' : !n.song ? `CHẾT ${n.deathCause} ${Math.round(n.namMat)}` : (l === K.nha ? 'nhà' : l === K.khac ? 'khác' : 'đi') + (n.factionRank ? '' : ' MẤT BẬC') + ' cg' + n.canhGioi; const x = ra[k] ??= []; if (x.at(-1)?.[1] !== s) x.push([Math.round(r.nam - 1000), s]); }
        if (r.ketThuc) { ra.NGUOI_CHOI = 'chết ' + r.nam; break; }
      }
      const p = await t.pvp.openRoom({ role: 'host', transport: { send() {}, onMessage() {}, onClose() {}, close() {} } }); const st = p.status; p.leave(); return JSON.stringify(ra) + ' DEM=' + JSON.stringify(window.DEM) + ' sựKiện=' + window.SU_KIEN + ' lỗiGiữ=' + window.LOI_GIU + ' tỉThí=' + st + ' dev=' + (t.state().run.devUsed ?? null) + ' lỗi=' + (t.state().error ?? null);
    }));
  }
};
