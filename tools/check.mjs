// Kiểm nhanh không cần mở game: node tools/check.mjs
// Cú pháp mọi file, danh sách file và mã trùng, dữ liệu theo engine/check.js, hình được nhắc tới có tồn tại.
// Không thay được việc chơi thử: món trong game (item.…) coi như luôn có, hình ảnh và nhịp trận phải xem bằng mắt.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const load = async (f) => import(`data:text/javascript,${encodeURIComponent(read(f).replace(/from '(\.[^']+)'/g, (_, p) => `from '${pathToFileURL(path.resolve(ROOT, path.dirname(f), p))}'`))}`);
const problems = [];

const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(`${d}/${e.name}`) : /\.m?js$/.test(e.name) ? [`${d}/${e.name}`] : []);
const code = ['main.js', ...['data', 'engine', 'dev', 'tools'].flatMap(walk)];
for (const f of code) {
  const r = spawnSync(process.execPath, ['--input-type=module', '--check', '-'], { input: read(f), encoding: 'utf8' });
  if (r.status) problems.push(`${f}: ${r.stderr.trim().split('\n').slice(0, 5).join(' | ')}`);
}

if (!problems.length) {
  const { FILES } = await load('data/index.js');
  for (const f of walk('data')) if (f !== 'data/index.js' && !FILES.includes(f)) problems.push(`${f}: chưa ghi trong data/index.js nên game không nạp`);
  const data = {}, from = {};
  for (const f of [...FILES, 'engine/shapes.js', 'engine/check.js', 'dev/modes.js']) {
    for (const [name, value] of Object.entries(await load(f))) {
      if (Object.getPrototypeOf(value) !== Object.prototype) { data[name] = value; continue; }
      const table = data[name] ??= {}, origins = from[name] ??= {};
      for (const id in value) {
        if (id in table) problems.push(`${f}: mã "${id}" trong ${name} trùng với ${origins[id]}`);
        table[id] = value[id]; origins[id] = f;
      }
    }
  }
  data.origin = (name, id) => from[name]?.[id] ?? name;
  problems.push(...data.check(data, { items: { get: (id) => id && { chieu: {} } } }));
  // Xếp nhóm hình của chiêu (engine/form.js), thử với bộ hình giả
  if (!fs.existsSync(path.join(ROOT, 'engine/form.js'))) problems.push('engine/form.js: chưa có');
  else {
    const { makeForm } = await load('engine/form.js'), glyph = (k) => { if (!k.id.startsWith('dt.')) throw new Error('mã phải có dt. ở đầu'); k.he.map(String); return k.ten && { url: `/img/chieu/dang/${k.ten}.webp` }; };
    const { familyOf } = makeForm({ content: { items: new Map() }, src: { 'hud/art/combatArt': { skillGlyph: glyph }, 'core/combat/damage': { scopeCua: (k) => k.scope ?? 'single' } } }, data);
    for (const [ten, want, he] of [['kiem_khi_3', 'kiem_khi_', ['kim']], ['xich_c', 'xich', ['kim']], ['trao', 'trao', ['kim']], ['trao_2', 'trao_', ['kim']], ['set', 'set', 'loi'], ['bang', 'bang', undefined], ['', '', 'kim']]) {
      const got = familyOf({ id: 'x', ten, he });
      if (got !== want) problems.push(`engine/form.js: familyOf("${ten}") ra "${got}", phải là "${want}"`);
    }
  }
  for (const f of code) for (const [, img] of read(f).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '').matchAll(/['"](img\/[^'"]+\.\w+)['"]/g)) if (!fs.existsSync(path.join(ROOT, img))) problems.push(`${f}: thiếu hình ${img}`);
}

console.log(problems.length ? problems.join('\n') : `Ổn: ${code.length} file mã, dữ liệu hợp lệ.`);
process.exitCode = problems.length ? 1 : 0;
