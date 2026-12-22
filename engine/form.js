// Chiêu ra hình gì: nhóm hình, màu, cách ra đòn. Chỗ duy nhất quyết định việc này, dùng cho trận thật (tran.js), thẻ Mod (kit.js) và bảng duyệt chiêu của bản dev.
export function makeForm(tt, data) {
  const { TRAN_HERO, TRAN_FOE, CHAT, HO, HO_DANG, CO, DIEN, RIENG } = data, art = tt.src['hud/art/combatArt'], dmg = tt.src['core/combat/damage'];
  const glyphOf = (skill) => { try { return art.skillGlyph(skill)?.url; } catch { return undefined; } };
  const nameIn = (url) => url?.match(/\/dang\/([\w-]+)\.webp$/)?.[1];
  /** Chất liệu theo hệ. Hình mực của game chưa ghi color thì nhuộm màu chính của hệ. */
  const PICS = ['dan', 'vet', 'no', 'manh', 'khoi', 'nen', 'linh', 'tuong'], chats = Object.fromEntries(Object.entries(CHAT).map(([he, m]) => [he, { ...m, ...Object.fromEntries(PICS.filter((k) => m[k]).map((k) => [k, m[k].image.includes('.') ? m[k] : { color: m.mau, ...m[k] }])) }]));
  const chatOf = (skill) => chats[[skill.he].flat()[0]] ?? chats.vo_sac;
  /** Màu của chiêu, và hình mực của nó để làm biểu tượng. */
  const styleOf = (skill) => ({ color: chatOf(skill).mau, image: nameIn(glyphOf(skill)) ?? chatOf(skill).dan.thay ?? 'no' });
  /** Nhóm hình của chiêu theo cách xếp của game, '' nếu không có. Mã có 'dt.' ở đầu để game bỏ qua hình riêng của từng món. kiem_khi_3 → kiem_khi_, xich_c → xich. */
  const familyOf = (skill) => nameIn(glyphOf({ ...skill, id: `dt.${skill.id}`, he: [skill.he ?? []].flat() }))?.replace(/_[b-e]$/, '').replace(/_\d+$/, '_') ?? '';

  const scopeOf = (skill) => dmg.scopeCua(skill), isWide = (skill) => ['spread', 'all'].includes(scopeOf(skill));
  const isDirect = (skill) => !!skill.lenh || skill.dang === 'thu' || skill.dang === 'hoi_phuc'; // không cần ngắm: hộ thể, hồi phục, chiêu lệnh
  /** Lối diễn của chiêu. Nhóm không có trong HO, hoặc lối của nhóm không hợp (chiêu thủ mang hình kiếm) thì theo dạng chiêu. skill.loi: ép lối, chỉ bảng duyệt chiêu dùng. */
  const loiOf = (skill) => { if (skill.loi) return skill.loi; const own = HO[familyOf(skill)]; return own && DIEN[own][isDirect(skill) ? 'direct' : 'look'] ? own : HO_DANG[skill.lenh ? 'lenh' : skill.dang] ?? HO_DANG.cong; };
  /** Cách ra đòn và hình theo lối diễn và phạm vi của chiêu. */
  const formOf = (skill, side, usual) => {
    const { look, [side]: forms } = DIEN[loiOf(skill)], k = isWide(skill) ? scopeOf(skill) : skill.body ? 'body' : 'single', own = forms?.[k];
    return { ...usual[k], ...own, look: { ...look, ...own?.look } };
  };
  const ownForm = (skill) => RIENG[skill.id.split('#')[0]]; // chiêu làm riêng, chỉ áp cho người chơi
  const heroForm = (skill) => ownForm(skill) ?? formOf(skill, 'hero', TRAN_HERO), foeForm = (skill) => formOf(skill, 'foe', TRAN_FOE);
  /** Cỡ chiêu 0, 1, 2 theo hồi chiêu và linh lực. */
  const sizeOf = ({ hoi = 0, phi }) => { const n = phi === undefined ? hoi * CO.foe : hoi + phi / CO.spirit; return n >= CO.big ? 2 : n >= CO.mid ? 1 : 0; };
  /** Số riêng của từng chiêu, băm từ mã: hai chiêu cùng lối cùng hệ nhờ vậy lệch nhau đôi chút. */
  const seedOf = (skill) => [...String(skill.id).split('#')[0]].reduce((n, ch) => (Math.imul(n, 31) + ch.charCodeAt(0)) >>> 0, 7);
  /** Những thứ hàm hình nào cũng nhận: màu, chất liệu, cỡ, số riêng, phe. */
  const dressOf = (u, skill) => ({ color: chatOf(skill).mau, chat: chatOf(skill), co: sizeOf(skill), seed: seedOf(skill), evil: !(u.hero || u.ally) });
  /** Hình của chiêu không cần ngắm. */
  const directLook = (u, skill) => ({ look: { cast: DIEN[loiOf(skill)].direct }, ...dressOf(u, skill) });
  /** Mọi hình một chiêu cần, để tải trước trận: [{ image, frames }]. */
  const picturesOf = (skill) => [...(DIEN[loiOf(skill)].hinh ?? []).map((image) => ({ image })), ...PICS.map((k) => chatOf(skill)[k]).filter(Boolean)];
  /** Chiêu lan trúng mỗi người một lúc (đạn xuyên, lao) thì đợi bấy nhiêu giây từ người đầu tiên rồi mới tính luật một lượt. */
  const gatherOf = (skill, { type, gather }) => (isWide(skill) ? gather ?? (['bolt', 'charge'].includes(type) ? 0.35 : 0) : 0);
  /** Đòn để đưa vào perform. land(mục tiêu gần nhất, mọi người trúng) do trận thật gọi khi trúng. */
  const makeAtk = (u, skill, form, land) => {
    const dress = dressOf(u, skill), color = form.color ?? dress.color, { dan } = dress.chat, cast = { u, skill, land, hit: new Set(), color, gather: gatherOf(skill, form.shape) };
    const shape = { ...form.shape }; if (shape.type === 'bolt' && !shape.image) Object.assign(shape, { image: dan.image, frames: dan.frames, still: dan.roi });
    return { atk: { name: skill.ten, power: 1, pace: 1, ...dress, color, look: form.look, cast }, shape };
  };
  return { familyOf, loiOf, sizeOf, seedOf, chatOf, picturesOf, styleOf, glyphOf, scopeOf, isWide, isDirect, formOf, ownForm, heroForm, foeForm, directLook, makeAtk };
}
