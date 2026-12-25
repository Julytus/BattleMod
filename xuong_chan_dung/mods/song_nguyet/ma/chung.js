// Tay cầm dùng chung: game (tt), mod, kiếp đang chơi, người của mod. main.js gọi ganGame ở pha boot; các tệp khác chỉ đọc tt và mod.
import { NGUOI } from '../truyen/nhan_vat.js';

export const ID = 'song_nguyet';
export let tt, mod;
export const ganGame = (a, b) => { tt = a; mod = b; };
export const el = (ten, them, ...con) => { const e = Object.assign(document.createElement(ten), them); e.append(...con); return e; };
export const kiep = () => { try { return tt.state()?.run; } catch { return undefined; } }; // trước pha ready game chưa cho hỏi
export const duLieu = (r = kiep()) => r?.modData?.[ID];
export const nguoi = (ai, r = kiep()) => { const id = duLieu(r)?.[ai], n = id && r.npc[id]; return n?.song ? n : undefined; };
export const aiCua = (id) => { const d = duLieu(); return d && Object.keys(NGUOI).find((k) => d[k] === id); };
/** Tông của cốt truyện: tông của Tuyết Dao, KHÔNG phải tông người chơi đang theo. Người chơi rời tông, bị đuổi hay sang tông khác thì truyện vẫn ở đây. */
export const tongTruyen = (r = kiep()) => { const d = duLieu(r); return d?.tong ?? r?.npc?.[d?.td]?.que ?? r?.flags?.mon_phai; };
/** Tông của cốt truyện còn đứng. Bị diệt thì truyện dừng. */
export function tongCon(ctx) { try { const F = tt.src['core/world/faction'], t = tongTruyen(ctx.run); return !t || F.destroyedYear(ctx, F.canonKey(ctx, t)) === undefined; } catch { return true; } }
/** Người chơi đang ở trong đúng nơi người ấy đang ở. */
export function coMat(ai) {
  const r = kiep(), n = nguoi(ai, r); if (!n || !r.oNoi) return false;
  try { return tt.src['core/character/npc_place'].npcLocation(tt.game.readCtx(), n) === r.oNoi; } catch (e) { console.warn('[song_nguyet] không hỏi được chỗ của NPC', e); return false; }
}
/** Gọi hành động của mod mà không làm mất dòng thông báo game đang hiện. */
export const goi = (ten, a = {}) => tt.game.modAction(ID, ten, { ...a, thongBao: kiep()?.thongBao });
export const giuThongBao = (ctx, a) => { if (a.thongBao !== undefined) ctx.run.thongBao = a.thongBao; return 'khong_tick'; };
export const doi = (ms) => new Promise((k) => setTimeout(k, ms));
export function tenTong(r, slot) { try { return tt.game.env.world.info(slot).diaDanh?.ten; } catch { return undefined; } }
