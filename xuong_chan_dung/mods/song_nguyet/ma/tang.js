// Khuynh Thành tặng công pháp lúc chia tay (CT): chọn một tâm pháp CÓ SẴN của game hợp với người chơi rồi bỏ vào túi. Không tạo món mới, không sửa số: làm vậy thì Tỉ thí bị khóa.
import { tt } from './chung.js';

const HIEM = /^(chi_|rieng|di_bao)/; // món riêng của bí cảnh, dị bảo: không tặng
/** Tâm pháp luyện được ngay ở cảnh giới đang có, đúng linh căn, chưa có, không phải tà công khi theo chính đạo; ưu tiên phẩm cao, rồi hợp phái đang theo. Không còn món nào thì nới dần. */
export function chonCongPhap(ctx, h) {
  const p = ctx.run.nhanVat, S = tt.src, ta = p.path === 'ta', he = new Set(p.linhCan?.he ?? []), phai = new Set(S['core/character/playerSchool'].playerSchools(ctx).all);
  const cua = (x) => S['core/encounter/encounter'].phaiCuaVat(ctx, x), co = (id) => S['core/character/heirloom'].playerHolds(ctx.run, id) || S['core/progress/tong_mon'].coManh(ctx, id);
  const ds = [...ctx.content.items.values()].filter((x) => x.loai === 'cong_phap' && !x.chieu && !x.thuoc && !x.id.includes('~') && !(x.tag ?? []).some((t) => HIEM.test(t)) && (ta || !S['core/character/evilSchool'].evilSchoolOf(x)) && !co(x.id));
  const dung = (x) => x.he?.length && x.he.every((e) => he.has(e)), diem = (x) => { const c = cua(x); return x.pham_cap * 100 + (c.some((k) => phai.has(k)) ? 30 : c.length || x.tag?.length ? 0 : 20) + (x.he.includes('vo_sac') ? 0 : 5); };
  for (let cg = Math.min(p.canhGioi, 5); cg >= 0; cg--) for (const vua of [dung, (x) => x.he?.includes('vo_sac'), (x) => x.he?.some((e) => he.has(e))]) {
    const nhom = ds.filter((x) => x.canh_gioi === cg && vua(x)); if (!nhom.length) continue;
    const cao = Math.max(...nhom.map(diem)), nhat = nhom.filter((x) => diem(x) === cao); return nhat[Math.floor(h.random() * nhat.length)].id;
  }
  return undefined;
}
/** Bỏ vào túi như mọi món nhặt được; túi đầy thì game để vào chỗ chờ cất. */
export const boVaoTui = (ctx, id) => tt.src['core/character/tui_do'].nhanVaoTui(ctx, id, 1, 'mod');
export const tenVat = (id) => tt.game.env.content.items.get(id)?.ten;
