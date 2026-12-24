let tt;
const V = { TD: ['nu', 'core_disciple', 0], KT: ['nu', 'elder', 1], MO: ['nam', 'elder', 0] };
function tao(ctx, a, h) {
  const F = tt.src['core/world/faction'], N = tt.src['core/character/npc'], d = {};
  for (const nhom of ['thuong', 'giu']) for (const [k, [gender, bac, khac]] of Object.entries(V)) {
    const slot = khac ? a.khac : a.nha, realm = Math.max(1, F.realmRange(F.sectInfo(ctx, slot), bac)[0]);
    const id = h.createNpc({ realm, gender, place: slot, name: k + ' ' + nhom }), n = ctx.run.npc[id];
    n.namSinh = ctx.run.nam - Math.max(k === 'TD' ? 25 : 45, N.npcMinAge(realm, n.phamChat, 0) + 1);
    d[k + '.' + nhom] = { id, o: slot, xep: F.placeInFaction(ctx, id, slot, bac), realm, tuoi: Math.round(ctx.run.nam - n.namSinh), tho: N.npcLifespan?.(n) };
    if (nhom === 'giu') n.extraLifespan = 2000; n.namSinh = ctx.run.nam - (k === 'TD' ? 25 : k === 'KT' ? 40 : 60); n.menhDo = []; if (nhom === 'giu') h.reserveNpc(id, { label: 'Song Nguyệt', until: ctx.run.nam + 1000 });
  }
  h.setData(d); return 'khong_tick';
}
function dat(ctx, a, h) { const d = JSON.parse(JSON.stringify(h.data())); d[a.k].khach = { to: a.to, until: ctx.run.nam + a.nam }; h.setData(d); const n = ctx.run.npc[h.data()[a.k].id]; n.trip = a.to ? { to: a.to, until: ctx.run.nam + a.nam, kind: 'viec' } : undefined; return 'khong_tick'; }
// Kéo lại: người chết không do người chơi thì sống lại, mất bậc thì xếp lại, khách về sớm thì ở tiếp tới hạn.
function giu(ctx, a, h) {
  const F = tt.src['core/world/faction'], d = JSON.parse(JSON.stringify(h.data() ?? {})); window.DEM ??= { song: 0, bac: 0, khach: 0, xepHong: 0 };
  for (const [k, v] of Object.entries(d)) {
    const n = ctx.run.npc[v.id], [, bac] = V[k.slice(0, 2)]; if (!n) continue;
    if (!n.song && !n.biGiet) { n.song = true; for (const x of ['namMat', 'deathCause', 'killedBy', 'trip', 'injuredUntil']) delete n[x]; n.namCapNhat = ctx.run.nam; n.menhDo = []; DEM.song++; }
    if (n.song && (!n.factionRank || !n.seat)) { DEM.bac++; if (!F.placeInFaction(ctx, v.id, v.o, bac)) DEM.xepHong++; }
    if (v.khach && ctx.run.nam < v.khach.until && (n.trip?.to !== v.khach.to)) { n.trip = { ...v.khach, kind: 'viec' }; DEM.khach++; }
  }
  h.setData(d); return 'khong_tick';
}
(window.tuTienMods ??= []).push({ id: 'song_nguyet', boot(a, b) { tt = a; b.addAction('tao', tao); b.addAction('dat', dat); b.addAction('giu', giu); window.THU = 1; }, ready() { let cho; tt.on('timePass', () => { window.SU_KIEN = (window.SU_KIEN ?? 0) + 1; clearTimeout(cho); cho = setTimeout(() => { try { if (tt.state().run?.modData?.song_nguyet) tt.game.modAction('song_nguyet', 'giu', {}); } catch (e) { window.LOI_GIU = e.message; } }, 0); }); } });
