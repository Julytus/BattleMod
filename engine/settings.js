// Mức hiệu ứng và số hình mỗi giây người chơi đã chọn. Import thẳng nên sửa xong phải mở lại game.
// cap: số chấm sáng, puffs: hạt có hình, meshes: hình shader, stains: vết trên đất, trails: vệt bay
export const QUALITY = {
  low: { name: 'Thấp', particles: 0.25, cap: 150, puffs: 150, meshes: 6, stains: 8, trails: 8, trail: false, dpr: 1 },
  mid: { name: 'Vừa', particles: 0.6, cap: 500, puffs: 450, meshes: 14, stains: 18, trails: 24, trail: true, dpr: 1 },
  high: { name: 'Cao', particles: 1, cap: 1200, puffs: 900, meshes: 24, stains: 30, trails: 40, trail: true, dpr: 2 },
};
const SETTINGS_KEY = 'mod:dau_truong:settings';
export const settings = { fps: 60, quality: 'mid', calm: false, quick: [], skillKeys: {}, basic: 'quyen', tier: null }; // tier: bậc thử ở bản dev, null là theo nhân vật, không lưu lại
try {
  const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}');
  if (s.fps === 30 || s.fps === 60) settings.fps = s.fps;
  if (Array.isArray(s.quick)) settings.quick = s.quick.slice(0, 6).map((x) => (typeof x === 'string' ? x : undefined)); // món đan phù ở từng phím nhanh
  if (s.skillKeys && typeof s.skillKeys === 'object') settings.skillKeys = Object.fromEntries(Object.entries(s.skillKeys).filter(([, v]) => typeof v === 'string')); // mã chiêu → phím người chơi đã gán
  if (typeof s.basic === 'string') settings.basic = s.basic; // đánh thường ở trận thật: 'quyen' hoặc mã pháp khí
  settings.calm = s.calm === true; // giảm chớp và rung
  if (QUALITY[s.quality]) settings.quality = s.quality;
} catch { /* cấu hình hỏng: dùng mặc định */ }
export const saveSettings = () => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
