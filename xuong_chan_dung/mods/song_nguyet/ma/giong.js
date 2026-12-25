// Phát giọng trong tieng/.
// Web Audio thay cho thẻ audio: hộp thoại tự mở, không nằm trong cú chạm nào, mà iPhone chỉ cho phát khi âm thanh đã mở khóa ở một lần chạm trước đó.
import { mod } from './chung.js';

const DUT = 0.06; // giây để câu cũ dứt hẳn trước khi câu mới cất lên
export let ac; let dangKeu, luotKeu = 0; const conVang = new Set(); // mọi câu chưa tắt hẳn, kể cả câu đang nhỏ dần
 const mauTieng = new Map();
export const moKhoa = () => { try { ac ??= new (window.AudioContext ?? window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { console.warn('[song_nguyet] máy không phát được tiếng', e); } };
export const napTieng = (tep) => { if (!mauTieng.has(tep)) mauTieng.set(tep, fetch(mod.assetUrl(`tieng/${tep}.mp3`)).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).catch((e) => { mauTieng.delete(tep); throw e; })); return mauTieng.get(tep); };
/** Cất một câu, theo âm lượng hiệu ứng của game nhân với tùy chọn của mod. */
export async function keu(tep) {
  if (mod.options.tieng === false) return;
  let g = {}; try { g = JSON.parse(localStorage.getItem('tu-tien.audio') ?? '{}') ?? {}; } catch { /* chưa có cài đặt thì dùng mặc định */ }
  const to = Math.min(1, (g.sfxOn === false ? 0 : typeof g.sfx === 'number' ? g.sfx : 1) * (Number(mod.options.am_luong ?? 45) / 100)); if (!(to > 0)) return;
  im(true); const luot = luotKeu; moKhoa(); if (!ac) return; window.songNguyet.tieng.push(tep); if (window.songNguyet.tieng.length > 20) window.songNguyet.tieng.shift();
  try {
    const mau = await napTieng(tep); if (luot !== luotKeu || ac.state !== 'running') return; // đã đóng hộp, hoặc chưa chạm vào trang lần nào
    const nguon = ac.createBufferSource(), ra = ac.createGain(); nguon.buffer = mau; ra.gain.value = to; nguon.connect(ra).connect(ac.destination);
    const vang = catHet(), cau = { tep, to, nguon, ra, luc: ac.currentTime }; conVang.add(cau); nguon.onended = () => conVang.delete(cau); nguon.start(vang ? ac.currentTime + DUT : 0);
    window.songNguyet.dangPhat = dangKeu = cau;
  } catch (e) { console.warn('[song_nguyet] không phát được giọng', tep, e.message); }
}
/** Dứt mọi câu còn vang trong DUT giây (nhỏ nhanh chứ không cắt phựt, kẻo có tiếng lụp bụp). Trả về có câu nào còn vang không. */
function catHet() {
  const t = ac?.currentTime; for (const a of conVang) { a.ra.gain.cancelScheduledValues(t); a.ra.gain.setTargetAtTime(0, t, DUT / 5); a.nguon.stop(t + DUT); }
  return conVang.size > 0;
}
/** Tắt câu đang nói. nhanh: sắp có câu khác, dứt ngay để hai câu không đè nhau; không thì nhỏ dần. */
export function im(nhanh) {
  luotKeu++; const a = dangKeu; dangKeu = undefined; if (nhanh) { catHet(); return; } if (!a) return;
  a.ra.gain.setTargetAtTime(0, ac.currentTime, 0.12); a.nguon.stop(ac.currentTime + 0.7);
}
