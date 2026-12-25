// Hình nhân vật: hình trọn riêng trong hinh/, hình ghép của Quỷ Cốc Dị Dung, hoặc mặt của game.
import { NGUOI } from '../truyen/nhan_vat.js';
import { doi, duLieu, kiep, mod, tt } from './chung.js';

export const hinhRieng = {};
/** Công thức hình cả người nếu có mod Quỷ Cốc Dị Dung: hình trọn riêng, không có thì hình ghép của chính người ấy. */
const aoCua = (ai, canh) => NGUOI[ai].ao?.find((a) => (a.canh ? a.canh.includes(canh) : a.sau !== canh && duLieu()?.xong?.[a.sau] !== undefined)) ?? NGUOI[ai];
export const hinhTron = (ai, canh) => { const a = aoCua(ai, canh); return hinhRieng[a.rieng] ?? window.hinhTron?.ds?.find((x) => x.k === a.hinh)?.ct; };
/** Giao hình riêng của mod (hinh/) cho Quỷ Cốc Dị Dung vẽ, như mods/hinh_tron vẫn làm. */
export async function napHinhRieng() {
  for (let i = 0; !window.chanDung?.sanSang; i++) { if (i > 200) return; await doi(50); } // không có Quỷ Cốc Dị Dung thì thôi, dùng mặt của game
  const CD = window.chanDung; await CD.sanSang; if (!CD.menu?.themKho || !CD.themLop) return;
  for (const { hinh, rieng } of Object.values(NGUOI).flatMap((n) => [n, ...(n.ao ?? [])])) if (rieng) {
    const lay = async (f) => { const x = await fetch(mod.assetUrl(`hinh/${f}`)); if (!x.ok) throw new Error(`${f}: HTTP ${x.status}`); return x; }, [bang, kho] = await Promise.all([lay(`${rieng}.json`).then((x) => x.json()), lay(`${rieng}.bin`).then((x) => x.blob())]), [a, b, tu, dai] = bang.lop[hinh], p = hinh.split('/');
    CD.themLop(hinh, [a, b, tu, dai, 0, kho]); CD.menu.themKho(bang, kho); hinhRieng[rieng] = `${p[0]}~body.${p[2]}`;
  }
}
export function congThuc(ai, id = duLieu()[ai], canh) {
  const C = window.chanDung, r = kiep(); if (!C?.menu?.chay) return;
  try { const rieng = NGUOI[ai] && hinhTron(ai, canh); if (rieng || !r.npc[id]) return rieng; return C.matNpc(id, r.npc[id]); } catch (e) { console.warn('[song_nguyet]', e); return undefined; }
}
export function anhGoc(ai, id = duLieu()[ai]) {
  const r = kiep(), n = r.npc[id]; if (!n) return undefined; const c = tt.src['core/character/appearance'], tuoi = r.nam - n.namSinh;
  return tt.src['hud/art/combatArt'].npcFace(c.npcFaceKey(id, n), n.gioiTinh, c.npcFaceAge(n, tuoi), n.danhPhan, c.npcFaceGroup(n, tuoi), c.npcFaceTribe(tt.content, n))?.split('#')[0];
}

/** Người chơi: hình cả người nếu có Quỷ Cốc Dị Dung, không thì mặt của game. */
export const ctTa = () => { try { return window.chanDung?.menu?.chay && window.chanDung.matTa(); } catch (e) { console.warn('[song_nguyet]', e); return undefined; } };
export function anhTa() {
  const run = kiep(), nv = run.nhanVat;
  try { return tt.src['hud/art/combatArt'].playerPortrait(nv.canhGioi, nv.gioiTinh, tt.src['core/character/path'].styleOf(nv), { school: tt.src['core/character/playerSchool'].playerSchools({ run, content: tt.content }).combat, he: nv.linhCan.he })?.split('#')[0]; } catch (e) { console.warn('[song_nguyet]', e); return undefined; }
}
