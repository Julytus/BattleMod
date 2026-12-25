// Tự cập nhật, cùng cách với Quỷ Cốc Dị Dung: tải gói mới về, đối chiếu mã băm trong ban.json, rồi nhờ chính màn Mods của game cài (hai nút Kiểm bản mới và Lên bản), vì game không cho mod gọi thẳng lệnh cài.
// Màn Mods mở ẩn chừng một giây. Bản mới chỉ chạy từ lần tải lại sau, không cắt ngang ván đang chơi. Chỉ làm khi mod được cài bằng link của kho; có gì khác thường thì thôi, để thẻ nhắc (nhac.js) lo.
import { ID, doi, tt } from './chung.js';

export const GOC = 'https://raw.githubusercontent.com/Julytus/Myriad-Fates-Mod/song-nguyet/', PHU = 'https://cdn.jsdelivr.net/gh/Julytus/Myriad-Fates-Mod@song-nguyet/'; // PHU: chép nguyên từ cùng nhánh, dùng khi GitHub hỏng; có khi chậm vài giờ
const GOI = 'song_nguyet.zip', CHO = 12000;
export const moiHon = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
/** Lấy một tệp của kho: GitHub trước, im quá lâu hoặc lỗi thì link dự phòng. Trả nội dung đã đọc bằng doc. */
export async function layKho(tep, doc, cho = CHO) {
  let loi; for (const noi of [GOC, PHU]) try { const r = await fetch(noi + tep, { cache: 'no-store', signal: AbortSignal.timeout(cho) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await doc(r); } catch (e) { loi = e; }
  throw loi;
}
const bam = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map((x) => x.toString(16).padStart(2, '0')).join('');
const toi = async (f, ms) => { for (const h = performance.now() + ms; ;) { const v = f(); if (v) return v; if (performance.now() > h) return undefined; await doi(30); } };

/** Mở ẩn màn Mods, mở dòng của mod này rồi giao cho viec. Lúc người chơi đang mở bảng, đang xem truyện hay đang đánh nhau thì chờ. */
async function trongMods(viec) {
  const hud = () => tt.hud.getState(), ban = () => { const s = hud(), r = tt.state()?.run; return s.hopPhu || s.cauHinhMo || r?.tran || r?.active || document.querySelector('[role=dialog],dialog[open],.sn-hop'); };
  if (!(await toi(() => !ban(), 6e5))) throw new Error('người chơi đang bận');
  const an = document.createElement('style'); an.dataset.sn = 'an'; an.textContent = 'body *:has(>.mod-ds),body *:has(>*>.mod-ds){opacity:0!important;pointer-events:none!important;animation:none!important;transition:none!important}'; document.head.append(an);
  const tieuDiem = document.activeElement;
  try {
    hud().moHopPhu('mods'); const ten = tt.mods.find((m) => m.id === ID).name;
    const dong = await toi(() => [...document.querySelectorAll('.mod-ds .mod-dong')].find((e) => e.querySelector('.ten')?.firstChild?.textContent === ten), 6000); if (!dong) throw new Error('không thấy dòng của mod');
    if (!dong.classList.contains('mo')) dong.querySelector('.giua').click();
    const ct = await toi(() => dong.parentElement.querySelector('.mod-ct .meta'), 2000); if (!ct) throw new Error('không mở được dòng của mod');
    return await viec(dong, ct);
  } finally { if (hud().hopPhu === 'mods') hud().moHopPhu(null); await doi(60); an.remove(); tieuDiem?.focus?.({ preventScroll: true }); }
}
/** Trả true khi game đã cài xong bản moi.ban. */
export async function tuCai(moi) {
  if (!document.documentElement.matches(':has(*)') || !globalThis.crypto?.subtle) return false; // không có :has thì không ẩn được màn Mods
  const link = await trongMods(async (_, ct) => (await toi(() => ct.querySelector('.mod-url'), 3000))?.textContent.trim()); if (link !== GOC + GOI && link !== PHU + GOI) throw new Error('mod không cài bằng link của kho');
  const [dai, ma] = moi.goi?.[GOI] ?? []; if (!ma) throw new Error('ban.json không có mã gói');
  const d = await layKho(GOI, async (r) => { const b = await r.arrayBuffer(); if (b.byteLength !== dai || (await bam(b)) !== ma) throw new Error('gói tải về không khớp ban.json'); return b; }, 12e4);
  return trongMods(async (dong, ct) => {
    // Gói đã có sẵn và đã đối chiếu: trong lúc game cài, đưa đúng gói này khi nó hỏi link ấy, mọi địa chỉ khác đi thẳng. Cài xong thì trả fetch lại như cũ.
    const cu = globalThis.fetch, thay = (vao, opt) => ((typeof vao === 'string' ? vao : vao?.href ?? vao?.url)?.split('?')[0] === link ? Promise.resolve(new Response(d, { status: 200, headers: { 'content-type': 'application/zip', 'content-length': String(dai) } })) : cu.call(globalThis, vao, opt)); globalThis.fetch = thay;
    try {
      const loi = () => { const e = ct.querySelector('.chu-do'); if (e) throw new Error(e.textContent); };
      const hoi = await toi(() => ct.querySelector('button.nut-nho'), 3000); if (!hoi) throw new Error('không có nút Kiểm bản mới'); hoi.click();
      const len = await toi(() => { loi(); return ct.querySelector('button.nut-chinh'); }, 15000); if (!len?.textContent.includes(moi.ban)) throw new Error('game không thấy bản mới'); const cho = () => !!document.querySelector('.mod-tai-lai'), truoc = cho(); len.click();
      if (!(await toi(() => { loi(); return dong.querySelector('.mod-nhan.cho') || dong.querySelector('.ten small')?.textContent === moi.ban || (!truoc && cho()); }, 20000))) throw new Error('game không báo đã cài xong');
      return true;
    } finally { if (globalThis.fetch === thay) globalThis.fetch = cu; }
  });
}
