// Xuất bản dùng trong game từ bản dev: node tools/build.mjs
// Chép data, engine, img, main.js sang ../dau_truong, bỏ dev/, tài liệu và công cụ. Đổi ID và tên cho khớp.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.resolve(ROOT, '../dau_truong');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const swap = (text, pairs) => pairs.reduce((t, [a, b]) => {
  if (t.split(a).length !== 2) throw new Error(`Cần đúng một chỗ "${a}"`);
  return t.replace(a, b);
}, text);

// Chuẩn bị xong hết rồi mới động vào thư mục đích
const main = swap(read('main.js'), [["const ID = 'dau_truong_dev';", "const ID = 'dau_truong';"]]);
const yaml = swap(read('mod.yaml'), [['id: dau_truong_dev', 'id: dau_truong'], ['name: Đấu trường (dev)', 'name: Đấu trường'], ['phím F10', 'phím F9']]);
if (fs.existsSync(OUT)) {
  // Chỉ ghi đè bản do chính lệnh này xuất ra
  if (!fs.existsSync(path.join(OUT, 'BUILD.txt'))) throw new Error(`${OUT} không phải bản xuất (thiếu BUILD.txt). Hãy tự chuyển nó đi chỗ khác rồi chạy lại.`);
  fs.rmSync(OUT, { recursive: true });
}
fs.mkdirSync(OUT, { recursive: true });
for (const d of ['data', 'engine', 'img']) fs.cpSync(path.join(ROOT, d), path.join(OUT, d), { recursive: true });
fs.writeFileSync(path.join(OUT, 'main.js'), main);
fs.writeFileSync(path.join(OUT, 'mod.yaml'), yaml);
fs.writeFileSync(path.join(OUT, 'BUILD.txt'), 'Bản xuất tự động từ dau_truong_dev. Đừng sửa ở đây, lần xuất sau sẽ ghi đè.\n');
console.log(`Đã xuất bản ${/^version: (.+)$/m.exec(yaml)[1].trim()} ra ${OUT}`);
