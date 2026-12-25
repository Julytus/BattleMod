// Chọn lúc tự mở khung: vào tông thì gặp mặt, và hàng chờ lời của hai người bản beta.
import { ID, coMat, doi, duLieu, goi, kiep, mod, nguoi, tongTruyen } from './chung.js';
import { mo } from './chay_beta.js';
import { moTruyen } from './chay_truyen.js';
import { hop } from './hop.js';

export const hang = []; // [người, cảnh] đang chờ người chơi tới nơi
/** Chỉ hiện khi người chơi đang rảnh: không trận, không sự kiện, không bảng lớn nào mở. */
const ranh = (r) => r && !r.ketThuc && !r.active && !r.tran && !r.enc && !document.querySelector('.hud-man, .ppl-card-pop, .ui-auction, dialog[open]');
let hen = 0, dangChay = false, boQua; // boQua: vừa đóng truyện giữa chừng, chờ lần tới vào tông
export const xet = (ms = 500) => { clearTimeout(hen); hen = setTimeout(() => chayHang().catch((e) => { console.error('[song_nguyet]', e); mod.log('Lỗi hộp thoại:', e.message); }), ms); };
async function chayHang() {
  if (dangChay || hop) return;
  const r = kiep(); if (!ranh(r)) { if (r && (canGap(r) || hang.some((x) => coMat(x[0])))) xet(1200); return; }
  dangChay = true;
  try {
    if (duLieu(r)?.truyen && duLieu(r).xong?.['1.1'] !== undefined && !r.npc[duLieu(r).mo] && r.oNoi === r.flags?.mon_phai) goi('gap'); // kiếp bắt đầu từ trước khi có Mộ trưởng lão
    if (canGap(r)) {
      if (!duLieu(r) || (duLieu(r).truyen && (tongTruyen(r) !== r.flags.mon_phai || !nguoi('td', r) || !nguoi('mo', r)))) goi('gap');
      if (duLieu()?.truyen) { await moTruyen('1.1'); boQua = duLieu()?.xong?.['1.1'] === undefined; return; }
      for (const ai of ['suong', 'dao']) if (duLieu()?.[ai] && !duLieu().da?.[ai] && nguoi(ai)) { while (!ranh(kiep())) { if (!kiep() || kiep().ketThuc) return; await doi(800); } await mo(ai, 'gap'); await doi(900); }
      hang.length = 0; return;
    }
    const i = hang.findIndex((x) => coMat(x[0])); if (i >= 0) await mo(...hang.splice(i, 1)[0]); // chưa tới chỗ người ấy thì để dành
  } finally { dangChay = false; if (hang.some((x) => coMat(x[0]))) xet(1500); }
}
/** Đang đứng trong tông của mình (không phải tông tự lập) mà chưa gặp đủ hai người. */
function canGap(r) {
  if (!r.oNoi || r.oNoi !== r.flags?.mon_phai) return false;
  const slot = r.flags?.mon_phai, d = r.modData?.[ID]; if (d?.truyen) return !boQua && d.xong?.['1.1'] === undefined && !r.npc[d.td]?.biGiet && !r.admin?.[slot]; if (d?.suong) return ['suong', 'dao'].some((ai) => d[ai] && !d.da?.[ai] && r.npc[d[ai]]?.song);
  return typeof slot === 'string' && !r.admin?.[slot];
}
export const them = (ai, canh) => { if (mod.options.ghe_tham !== false && duLieu()?.da?.[ai] && !hang.some((x) => x[0] === ai)) { hang.push([ai, canh]); xet(1200); } };
/** Người chơi vào nơi khác, hoặc tự bấm vào người ấy: lại được gặp cảnh đã đóng giữa chừng. */
export const choGapLai = () => { boQua = false; };
