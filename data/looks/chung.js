// HÌNH VÀ TIẾNG DÙNG CHUNG cho mọi hệ. Hình riêng của một hệ nằm ở data/he/<hệ>/looks.js. Mỗi mục là một công thức, chiêu gọi bằng tên. Đổi ở đây thì mọi chiêu dùng nó đổi theo.
//
// at = { x, y, angle, color, size, tier }     size: bán kính hoặc cỡ của đòn. tier: bậc thuần thục 0 tới 4, chỉ có ở chiêu có bảng tiers
// fx.image(tên, x, y, { color, angle, from, to, seconds, alpha, frames, stretch })   hình hiện ra, phóng từ cỡ from tới to rồi tan
//      tên: hình của game (bảng "Xem hình có sẵn" trong menu), hoặc file riêng 'img/<hệ>/ten.webp' đặt trong thư mục mod
//      bỏ color thì giữ màu gốc. frames: số khung nếu hình là dải hoạt ảnh nằm ngang
// fx.sparks(x, y, color, số hạt, { speed, seconds, size })
// fx.lightning(từ, tới, { color, width, seconds, sway, branches })   tia sét giật liên tục; sway: độ ngoằn ngoèo
// fx.beam(hình hoặc [các hình], từ, tới, { height, seconds, bend, color, shade })   kéo một dải hình ngang nối hai điểm
// fx.flash(x, y, color, cỡ, giây, alpha)   chớp sáng tròn
// fx.ring(x, y, color, { from, to, seconds, alpha })   vòng sóng nở ra, from và to là bán kính
// fx.sky(x, color, { power, seconds, size })   vùng mây trên trời quanh x đổi màu, trả về y của đáy mây
// fx.after(giây, hàm)   vẽ tiếp sau một lúc, để hình có nhịp
// fx.burst(tên hình, x, y, { count, color, size, speed, angle, spread, gravity, seconds, … })   ném ra nhiều hạt có hình
// fx.sheet(tên hình, x, y, { cols, rows, from, to, seconds, … })   hoạt ảnh dạng lưới
// fx.sweep(tên hình, x, y, { by, arc, mid, size, angle, flip, seconds, color, dark })   nét hiện dần rồi tan như mực
// fx.flow(tên hình, từ, tới, { height, seconds, speed, bend, color })   dải hình chảy từ điểm này tới điểm kia
// fx.decal(tên hình, x, y, { size, seconds, … })   vết để lại trên đất      fx.trail(người hoặc đạn, { … })   vệt kéo sau      fx.ghost(người, { … })   bóng mờ
// fx.camera({ kick, angle, zoom, dim, dimSeconds, freeze })   nhịp máy quay, chỉ dành cho đại chiêu
//      Đủ tham số của các hàm này: xem Fx trong types.d.ts
// fx.shake(độ rung 0-10)      fx.sound(tên)      fx.text(x, y, chữ, color, cỡ)
// Tiếng có sẵn: combat-hit, combat-hit-fire, combat-hit-qi, combat-heal, combat-shield, combat-block,
//      combat-control, combat-kill, combat-win, combat-lose, breakthrough, teleport, equip, notify

const PAPER_GREY = 0x6b6558, INK = 0x2b2b2b;

/** @type {Record<string, import('../../types').Look>} */
export const LOOKS = {
  slash(fx, at) {
    const flip = Math.random() < 0.5 ? Math.PI : 0;
    fx.image('chem_1', at.x + Math.cos(at.angle) * 58, at.y + Math.sin(at.angle) * 58, { color: at.color, angle: at.angle + flip, from: 70, to: 125, seconds: 0.18 });
  },
  // Như slash nhưng nét chém to theo tầm thật của đòn
  sweep(fx, at) {
    const flip = Math.random() < 0.5 ? Math.PI : 0, R = at.size;
    fx.image('chem_1', at.x + Math.cos(at.angle) * R * 0.55, at.y + Math.sin(at.angle) * R * 0.55, { color: at.color, angle: at.angle + flip, from: R * 0.6, to: R * 1.05, seconds: 0.2 });
  },
  whoosh(fx) { fx.sound('combat-hit-qi'); },
  hit(fx, at) { fx.sparks(at.x, at.y, at.color, 6, { speed: 150, seconds: 0.35 }); fx.sound('combat-hit'); },
  heavy_hit(fx, at) { fx.sparks(at.x, at.y, at.color, 14, { speed: 220 }); fx.shake(4); fx.sound('combat-hit'); },
  shield_up(fx, at) { fx.image('khien', at.x, at.y, { color: at.color, from: 60, to: 190, seconds: 0.45 }); fx.sound('combat-shield'); },
  // Hai mục dưới do lõi gọi, giữ nguyên tên
  dash(fx, at) { fx.sparks(at.x, at.y + 40, PAPER_GREY, 10, { speed: 120, seconds: 0.4 }); },
  death(fx, at) {
    fx.sparks(at.x, at.y, INK, 26, { speed: 220, seconds: 0.7, size: 14 });
    fx.image('no', at.x, at.y, { color: INK, from: 40, to: at.size * 1.2, seconds: 0.35, alpha: 0.5 });
    fx.sound('combat-kill');
  },
};
