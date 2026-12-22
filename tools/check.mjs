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
const problems = [], warnings = []; // cảnh báo không làm hỏng lượt kiểm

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
  // Kiểu beam với api giả: người ra đòn ở (0, 0) bắn sang phải, tầm 500
  const beam = (shape, folk, wall = 9999) => {
    const struck = [], waits = [], links = [], api = {
      aim: () => 0, targets: () => folk, reach: (x, y, a, long) => Math.min(long, wall), sees: (a, b) => b.x < wall, strike: (u, t) => struck.push(t.n), after: (s, f) => waits.push([s, f]),
      beam: (u, a, s, color, f) => waits.push([s.delay, f]), look: (atk, when, at) => { if (when === 'link') links.push(Math.round(at.to.x)); },
    };
    data.SHAPES.beam({ ...api }, { x: 0, y: 0, r: 30, hp: 1 }, {}, { type: 'beam', range: 500, width: 20, delay: 0, ...shape });
    const early = struck.length;
    for (const [, f] of waits) f();
    return { hit: struck.join(''), early, delay: waits[0]?.[0] ?? 0, end: links[0] };
  };
  if (!data.SHAPES.beam) problems.push('engine/shapes.js: chưa có kiểu beam');
  else {
    const at = (n, x, y) => ({ n, x, y, r: 20, hp: 1 }), row = [at('b', 300, 0), at('a', 150, 10), at('x', 200, 60), at('s', -100, 0), at('c', 450, 0), at('q', 600, 0)];
    for (const [what, got, want] of [
      ['không xuyên thì trúng người gần nhất', beam({}, row).hit, 'a'], ['xuyên thì trúng cả hàng, theo thứ tự', beam({ pierce: true }, row).hit, 'abc'],
      ['dừng ở vật cản', beam({ pierce: true }, row, 250).hit, 'a'], ['không ai trên đường thì tia dài hết tầm', beam({}, [row[2]]).end, 500], ['tia vẽ tới vật cản', beam({}, [], 250).end, 250],
      ['delay: chưa hết giờ thì chưa trúng', beam({ delay: 0.2 }, row).early, 0], ['delay: hết giờ thì trúng', beam({ delay: 0.2 }, row).hit, 'a'],
    ]) if (got !== want) problems.push(`engine/shapes.js, beam: ${what}: ra "${got}", phải là "${want}"`);
  }
  // Shader: đặt sai tên biến ra thì PIXI không vẽ mà cũng không báo lỗi
  let shaders = 0;
  for (const f of walk('engine')) for (const [, text] of read(f).matchAll(/\/\* glsl fragment \*\/\s*`([^`]*)`/g)) { shaders++; if (!/\bfinalColor\b|#version 300 es/.test(text)) problems.push(`${f}: shader fragment phải ghi ra finalColor`); }
  if (!shaders) problems.push('engine: không thấy shader nào có dấu /* glsl fragment */');
  // Hàm vẽ nào đưa vào fxApi cũng phải khai báo ở Fx trong types.d.ts
  const typed = /export interface Fx \{([\s\S]*?)\n\}/.exec(read('types.d.ts'))[1], drawers = new Set();
  for (const f of ['engine/fx.js', 'engine/fx_particles.js', 'engine/fx_shader.js']) {
    if (!fs.existsSync(path.join(ROOT, f))) { problems.push(`${f}: chưa có`); continue; }
    for (const [, body] of read(f).matchAll(/const (?:fxApi|api) = \{([\s\S]*?)\n  \};/g)) for (const [, name] of body.replace(/\([^()]*\) => .*$/gm, '').replace(/\.\.\.[^,\n]*|:[^,\n]*/g, '').matchAll(/(?:^|[\s,])([a-z]\w*)(?=\s*[,:]|\s*$)/gim)) drawers.add(name);
  }
  for (const n of ['burst', 'sheet', 'sweep', 'flow', 'decal', 'trail', 'ghost', 'camera', 'move', 'blow']) if (!drawers.has(n)) problems.push(`engine/fx: chưa có hàm vẽ ${n}`);
  for (const n of drawers) if (!new RegExp(`^  ${n}\\(`, 'm').test(typed)) problems.push(`types.d.ts: Fx thiếu ${n}`);
  // Xếp nhóm hình của chiêu (engine/form.js), thử với bộ hình giả
  if (!fs.existsSync(path.join(ROOT, 'engine/form.js'))) problems.push('engine/form.js: chưa có');
  else {
    const { makeForm } = await load('engine/form.js'), glyph = (k) => { if (!k.id.startsWith('dt.')) throw new Error('mã phải có dt. ở đầu'); k.he.map(String); return k.ten && { url: `/img/chieu/dang/${k.ten}.webp` }; };
    const { familyOf, chatOf, picturesOf } = makeForm({ content: { items: new Map() }, src: { 'hud/art/combatArt': { skillGlyph: glyph }, 'core/combat/damage': { scopeCua: (k) => k.scope ?? 'single' } } }, data);
    for (const [ten, want, he] of [['kiem_khi_3', 'kiem_khi_', ['kim']], ['xich_c', 'xich', ['kim']], ['trao', 'trao', ['kim']], ['trao_2', 'trao_', ['kim']], ['set', 'set', 'loi'], ['bang', 'bang', undefined], ['', '', 'kim']]) {
      const got = familyOf({ id: 'x', ten, he });
      if (got !== want) problems.push(`engine/form.js: familyOf("${ten}") ra "${got}", phải là "${want}"`);
    }
    // Chất liệu theo hệ đầu của chiêu, và danh sách hình phải tải trước trận
    if (!chatOf || !picturesOf) problems.push('engine/form.js: chưa có chatOf, picturesOf');
    else for (const [he, want] of [[['hoa', 'kim'], 'hoa'], ['loi', 'loi'], [undefined, 'vo_sac'], [['la'], 'vo_sac']]) {
      const skill = { id: 'x', ten: 'set', he }, got = chatOf(skill), names = picturesOf(skill).map((p) => p.image);
      if (got?.mau !== data.CHAT?.[want]?.mau) problems.push(`engine/form.js: chatOf hệ "${he}" phải ra ${want}`);
      for (const k of ['dan', 'vet', 'no', 'manh', 'khoi', 'nen']) if (!names.includes(data.CHAT?.[want]?.[k]?.image)) problems.push(`engine/form.js: picturesOf hệ "${he}" thiếu hình ${k}`);
    }
  }
  // Mọi nhóm hình chiêu của game phải có lối diễn. Tên hình lấy từ phần đầu file app.asar của game, chỉ đọc
  const ASAR = path.resolve(ROOT, '../../resources/app.asar'), groupOf = (n) => n.replace(/_[b-e]$/, '').replace(/_\d+$/, '_');
  if (!data.HO || !data.DIEN) problems.push('data/ho.js, data/dien.js: chưa có HO, DIEN');
  else {
    let glyphs = [];
    if (fs.existsSync(ASAR)) {
      const file = fs.openSync(ASAR, 'r'), head = Buffer.alloc(16); fs.readSync(file, head, 0, 16, 0);
      const text = Buffer.alloc(head.readUInt32LE(12)); fs.readSync(file, text, 0, text.length, 16); fs.closeSync(file);
      const tree = JSON.parse(text.toString('utf8')), dang = 'dist/img/chieu/dang'.split('/').reduce((n, k) => n?.files?.[k], tree);
      glyphs = Object.keys(dang?.files ?? {}).filter((n) => n.endsWith('.webp')).map((n) => n.slice(0, -5));
      if (!glyphs.length) problems.push('app.asar: không thấy dist/img/chieu/dang, game đã đổi chỗ để hình chiêu');
    } else warnings.push('không có ../../resources/app.asar nên chưa đối chiếu nhóm hình với game');
    for (const g of new Set(glyphs.map(groupOf))) if (!data.HO[g] && !data.HO_TAM?.[g]) problems.push(`data/ho.js: nhóm "${g}" của game chưa có lối diễn`);
    const temp = Object.keys(data.HO_TAM ?? {}); if (temp.length) warnings.push(`HO_TAM còn ${temp.length} nhóm đi tạm lối khác: ${temp.join(', ')}`);
  }
  // Hình của chất liệu: hình mực phải có trong game. img/qcbh không nằm trong git nên thiếu thì chỉ nhắc, sân dùng hình thay
  const { IMAGES } = await load('dev/images.js');
  for (const [he, m] of Object.entries(data.CHAT ?? {})) for (const k of ['dan', 'vet', 'no', 'manh', 'khoi', 'nen']) for (const n of [m[k]?.image, m[k]?.thay]) if (n && !n.includes('.') && !IMAGES.includes(n)) problems.push(`data/he/${he}/chat.js: ${k} dùng hình "${n}", game không có`);
  const QCBH = path.join(ROOT, 'img/qcbh'), weigh = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? weigh(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0), mb = fs.existsSync(QCBH) ? weigh(QCBH) / 1048576 : 0;
  if (mb > 6) problems.push(`img/qcbh: ${mb.toFixed(1)} MB, tối đa 6 MB`);
  for (const f of code) for (const [, img] of read(f).replace(/^\s*(\/\/|\*|\/\*).*$/gm, '').matchAll(/['"](img\/[^'"]+\.\w+)['"]/g)) if (!fs.existsSync(path.join(ROOT, img))) (img.startsWith('img/qcbh/') ? warnings : problems).push(`${f}: thiếu hình ${img}`);
}

for (const w of warnings.slice(0, 8)) console.log(`Nhắc: ${w}`);
if (warnings.length > 8) console.log(`Nhắc: … và ${warnings.length - 8} hình nữa`);
console.log(problems.length ? problems.join('\n') : `Ổn: ${code.length} file mã, dữ liệu hợp lệ.`);
process.exitCode = problems.length ? 1 : 0;
