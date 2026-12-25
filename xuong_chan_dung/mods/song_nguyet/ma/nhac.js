// Bản mới: mở game thì đọc ban.json trên kho (số bản, một dòng có gì mới). Mới hơn bản đang chạy thì tự cài (cap_nhat.js) rồi hiện thẻ mời tải lại; không tự cài được hoặc đã tắt mục Tự cập nhật thì hiện thẻ nhắc có nút Mở Mods.
// Chỉ tải về, không gửi gì. Không có mạng hoặc tệp hỏng thì thôi. Bấm Để sau thì một ngày sau mới nhắc lại bản đó.
import { ID, el, mod, tt } from './chung.js';
import { layKho, moiHon, tuCai } from './cap_nhat.js';

const KHOA = 'song_nguyet:nhac', NGAY = 864e5, SO = /^\d+\.\d+\.\d+$/;
export async function nhacBan() {
  const tat = (k) => mod.options?.[k] === false, dang = tt.mods.find((m) => m.id === ID)?.version; if ((tat('tu_cap_nhat') && tat('nhac_ban')) || !SO.test(dang ?? '')) return;
  let moi; try { moi = await layKho('ban.json', (r) => r.json()); } catch { return; }
  if (!SO.test(moi?.ban ?? '') || !moiHon(moi.ban, dang)) return;
  let xong = false; if (!tat('tu_cap_nhat')) try { xong = await tuCai(moi); } catch (e) { console.info('[song_nguyet] không tự cập nhật được:', e.message); }
  if (!xong) { if (tat('nhac_ban')) return; try { const n = JSON.parse(localStorage.getItem(KHOA)); if (n?.ban === moi.ban && Date.now() - n.luc < NGAY) return; } catch { /* chưa nhắc lần nào */ } }
  const vi = /^vi\b/i.test(document.documentElement.lang || 'vi'), T = (a, b) => (vi ? a : b), gi = vi ? moi.vi : moi.en;
  const nut = (chu, lam) => el('button', { type: 'button', textContent: chu, onclick: lam }), dong = () => { clearInterval(xep); the.remove(); if (!xong) try { localStorage.setItem(KHOA, JSON.stringify({ ban: moi.ban, luc: Date.now() })); } catch { /* máy đầy: lần sau nhắc lại */ } };
  const lam = nut(xong ? T('Tải lại ngay', 'Reload now') : T('Mở Mods', 'Open Mods'), () => { dong(); if (xong) { location.reload(); return; } try { tt.hud.getState().moHopPhu('mods'); } catch { tt.ui.toast(T('Vào Cấu hình → Mods để cập nhật.', 'Open Settings → Mods to update.')); } }); lam.className = 'chinh';
  document.querySelector('.sn-nhac')?.remove();
  const the = el('section', { className: 'sn-nhac' }, el('b', { textContent: xong ? T(`Song Nguyệt đã lên bản ${moi.ban}`, `Song Nguyệt is now ${moi.ban}`) : T(`Song Nguyệt có bản mới ${moi.ban}`, `Song Nguyệt ${moi.ban} is out`) }), ...(typeof gi === 'string' && gi ? [el('p', { textContent: gi.slice(0, 200) })] : []),
    el('small', { textContent: xong ? T('Đã cài xong. Bản mới chạy từ lần mở game sau, hoặc tải lại ngay bây giờ. Kiếp đang chơi vẫn giữ nguyên.', 'Installed. It starts the next time you open the game, or reload now. Your current life is kept.') : T(`Bạn đang dùng ${dang}. Mở Mods, bấm vào mod rồi bấm Kiểm bản mới, xong thì tải lại game. Cài bằng tệp thì thay bằng tệp zip mới.`, `You have ${dang}. Open Mods, click the mod, press Check for updates, then reload the game. If you installed from a file, replace it with the new zip.`) }),
    el('div', {}, nut(T('Để sau', 'Later'), dong), lam)); the.setAttribute('role', 'status');
  const datCho = () => { const cd = document.querySelector('.cd-nhac')?.getBoundingClientRect(); the.style.top = cd ? `${cd.bottom + 10}px` : ''; }; datCho(); const xep = setInterval(datCho, 400); // Quỷ Cốc Dị Dung cũng đang báo bản mới: đứng dưới thẻ của nó
  document.body.append(the);
}
