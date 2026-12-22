// Mức hiệu ứng và số hình mỗi giây người chơi đã chọn. Import thẳng nên sửa xong phải mở lại game.
export const QUALITY = {
  low: { name: 'Thấp', particles: 0.25, cap: 150, trail: false, dpr: 1 },
  mid: { name: 'Vừa', particles: 0.6, cap: 500, trail: true, dpr: 1 },
  high: { name: 'Cao', particles: 1, cap: 1200, trail: true, dpr: 2 },
};
const SETTINGS_KEY = 'mod:dau_truong:settings';
export const settings = { fps: 60, quality: 'mid', tier: null }; // tier: bậc thử ở bản dev, null là theo nhân vật, không lưu lại
try {
  const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
  if (s.fps === 30 || s.fps === 60) settings.fps = s.fps;
  if (QUALITY[s.quality]) settings.quality = s.quality;
} catch { /* cấu hình hỏng: dùng mặc định */ }
export const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
