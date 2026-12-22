// Hàm nhỏ dùng chung. File này được import thẳng nên sửa xong phải mở lại game.
export const EDGE = 46, TOP = 118; // lề sân, chừa chỗ cho bảng thông tin khi đứng sát mép. Cỡ sân nằm ở RULES.arena
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const rand = (a, b) => a + Math.random() * (b - a);
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
export const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString('vi-VN');
