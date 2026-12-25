// Tác giả: Julytus
// Hai nữ tu tìm đến khi người chơi gia nhập tông môn. Tệp này chỉ nối mod vào game; mã theo việc ở ma/, cốt truyện và lời ở truyen/, tiếng ở tieng/.
// Không đổi luật: chỉ dùng addAction, sự kiện và patch trong hud/. Đừng thêm setBalance, addContent, modifier luật: Tỉ thí sẽ bị khóa.
// Kiếp mới có cốt truyện (truyen/): run.modData.song_nguyet = { truyen: 1, tong: tông của Tuyết Dao, td: id, mo: id, xong: { '1.1': mã nút đã chọn }, luc: { '1.1': năm xem xong }, phu: { 'KT1.cam_on_muon': [mã nút phụ] }, tang: công pháp Khuynh Thành tặng, hen: 1 nếu ở 1.1 đã hẹn chờ Trúc Cơ }
// Kiếp bắt đầu từ bản beta 0.2 giữ hai người cũ: { suong: id, dao: id, da: { suong: 1, dao: 1 }, luot: { suong: n, dao: n } }
import { NGUOI } from './truyen/nhan_vat.js';
import { LOI } from './truyen/loi_beta.js';
import { TRUYEN } from './truyen/index.js';
import { ID, aiCua, coMat, duLieu, el, ganGame, goi, kiep, mod, nguoi, tt } from './ma/chung.js';
import { mo } from './ma/chay_beta.js';
import { moTruyen } from './ma/chay_truyen.js';
import { dauNpc } from './ma/dau.js';
import { moKhoa } from './ma/giong.js';
import { canCuu, hanhCuu, hanhGap, hanhNoi, hanhPhu, hanhXong } from './ma/hanh_dong.js';
import { hinhRieng, hinhTron, napHinhRieng } from './ma/hinh.js';
import { hop } from './ma/hop.js';
import { choGapLai, hang, them, xet } from './ma/luc_hien.js';
import { nhacBan } from './ma/nhac.js';
import { biDuoi, dangCho, dungCho, keTiep, tham, viecXa } from './ma/tien_trinh.js';

const DAU_HIEU = '#cd=', DONG = 'song_nguyet:', THAM = 'Thăm Mộ Tuyết Dao'; // DONG: đầu mã của dòng mod thêm vào cột Trước mắt

function boot(a, b) {
  ganGame(a, b); window.songNguyet = { mo, moTruyen, truyen: TRUYEN, coMat, viecXa, hinhRieng, tieng: [], loi: LOI, url: (f) => mod.assetUrl(f) };
  mod.addAction('gap', hanhGap); mod.addAction('noi', hanhNoi); mod.addAction('xong', hanhXong); mod.addAction('phu', hanhPhu); mod.addAction('cuu', hanhCuu);
  // Có hình trọn riêng thì mọi chỗ hiện mặt hai người (thẻ, Nhân mạch) dùng cùng hình với hộp thoại. Ảnh đã mang dấu của Quỷ Cốc Dị Dung thì mod ấy giữ nguyên.
  try {
    mod.patch('hud/place/placeGroups', 'activitiesOf', (goc) => (ds, loai) => { const cu = goc(ds, loai); if (loai !== 'su_kien') return cu; try { return [...dangCho().map(([ai, sk]) => ({ id: DONG + sk, ten: TRUYEN[sk].dong ?? `${NGUOI[ai].ten} có chuyện`, note: TRUYEN[sk].ten, loai })), ...cu, ...(biDuoi() && !keTiep('td') && coMat('td') ? [{ id: DONG + 'tham', ten: THAM, note: 'Cô không muốn gặp ai', loai: 'tham' /* khác su_kien thì game không gắn dấu "!": chỉ có chuyện mới thì mới giục */ }] : [])]; } catch (e) { console.warn('[song_nguyet] không thêm được dòng Trước mắt', e); return cu; } });
  } catch (e) { console.warn('[song_nguyet] không nối được vào cột Trước mắt, vẫn gặp được bằng Trò chuyện', e); }
  try {
    mod.patch('hud/art/combatArt', 'npcFace', (goc) => (id, ...con) => { const u = goc(id, ...con), ai = u && window.chanDung && aiCua(id), ct = ai && hinhTron(ai); return ct ? u.split('#')[0] + DAU_HIEU + ct : u; });
  } catch (e) { console.warn('[song_nguyet] không nối được vào ảnh NPC, thẻ người sẽ dùng mặt thường', e); }
}
function ready() {
  window.songNguyet.sanSang = napHinhRieng().catch((e) => console.warn('[song_nguyet] không nạp được hình riêng', e));
  try { window.songNguyet.dau = dauNpc(tt, viecXa); } catch (e) { console.warn('[song_nguyet] không thêm được dấu trên bản đồ', e); }
  // Dòng của mod không phải sự kiện của game: bấm (hoặc phím số) thì mở truyện, mọi dòng khác giữ nguyên đường cũ.
  const chon = tt.game.chooseActivity; tt.game.chooseActivity = function (id, ...con) { if (!String(id).startsWith(DONG)) return chon.call(this, id, ...con); const sk = String(id).slice(DONG.length); moTruyen(sk === 'tham' ? tham() : sk).catch((e) => console.error('[song_nguyet]', e)); };
  const css = el('style'); document.head.append(css); fetch(mod.assetUrl('ma/hop.css')).then((x) => x.text()).then((x) => { css.textContent = x; }).catch((e) => mod.log('Không nạp được hop.css:', e.message)); // chép vào style: trong app tệp là blob không có kiểu, thẻ link sẽ bỏ qua
  tt.on('sectRankChange', ({ rank }) => { const cu = ready.bac; ready.bac = rank; if (cu !== undefined && rank > cu && nguoi('suong')?.que === kiep()?.flags.mon_phai) them('suong', 'thang'); xet(700); });
  tt.on('breakthrough', ({ success }) => { if (success) them('dao', 'dot_pha'); });
  // Tới tận nơi, bấm vào người ấy rồi bấm Trò chuyện như với mọi NPC: hảo cảm và số lần do game tính, mod chỉ mở khung này thay cho dòng chữ trong thẻ.
  tt.on('notice', ({ text, kind }) => {
    if (kind !== 'say' || hop) return; const ai = Object.keys(NGUOI).find((k) => text?.startsWith(`${NGUOI[k].ten}:`));
    if (ai && !LOI[ai]) { if (ai === 'td' && duLieu()?.xong?.['1.1'] === undefined && coMat(ai)) { choGapLai(); xet(60); } else setTimeout(() => { const sk = !hop && !kiep()?.active && (keTiep(ai) ?? (ai === 'td' ? tham() : undefined)); if (sk && dungCho(sk)) moTruyen(sk).catch((e) => console.error('[song_nguyet]', e)); }, 60); return; } // người của cốt truyện: còn sự kiện thì mở, hết thì để câu của game
    if (ai) setTimeout(() => { if (!hop && !kiep()?.active && coMat(ai)) mo(ai, !duLieu().da?.[ai] ? 'gap' : nguoi(ai).haoCam < 0 && LOI[ai].ghet ? 'ghet' : nguoi(ai).haoCam >= 40 ? 'than' : 'chuyen').catch((e) => console.error('[song_nguyet]', e)); }, 60); // chờ game xong lượt của nó
  });
  for (const x of ['pointerup', 'touchend', 'keydown']) addEventListener(x, moKhoa, { capture: true, passive: true });
  let slot, noi; let cuu = 0; const soat = () => { const r = kiep(); if (canCuu(r).length && Date.now() - cuu > 1500) { cuu = Date.now(); setTimeout(() => goi('cuu'), 0); } const s = r && `${r.seed}|${r.kiep}|${r.flags?.mon_phai}`; if (s !== slot) { slot = s; ready.bac = r?.tongMon?.capBac; hang.length = 0; if (r) xet(900); } if (r?.oNoi !== noi) { noi = r?.oNoi; choGapLai(); if (noi) xet(900); } };
  // Màn nơi chốn của Quỷ Cốc Dị Dung gắn "!" cho mọi dòng Trước mắt: đánh dấu riêng dòng thăm để hop.css giấu đi.
  const danhDau = () => { for (const b of document.getElementsByClassName('truoc-mat')) b.toggleAttribute('data-sn-tham', b.textContent.includes(THAM)); }; new MutationObserver(danhDau).observe(document.body, { childList: true, subtree: true }); danhDau();
  tt.subscribe(soat); soat();
  nhacBan().catch((e) => console.warn('[song_nguyet] nhắc bản mới', e));
}
(window.tuTienMods ??= []).push({ id: ID, boot, ready });
