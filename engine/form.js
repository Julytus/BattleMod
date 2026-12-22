// Chiêu ra hình gì: nhóm hình, màu, cách ra đòn. Chỗ duy nhất quyết định việc này, dùng cho trận thật (tran.js), thẻ Mod (kit.js) và bảng duyệt chiêu của bản dev.
export function makeForm(tt, data) {
  const { TRAN_HE, TRAN_HERO, TRAN_FOE, TRAN_SKILL, CHAT } = data, art = tt.src['hud/art/combatArt'], dmg = tt.src['core/combat/damage'];
  const glyphOf = (skill) => { try { return art.skillGlyph(skill)?.url; } catch { return undefined; } };
  const nameIn = (url) => url?.match(/\/dang\/([\w-]+)\.webp$/)?.[1];
  const styleOf = (skill) => {
    const he = TRAN_HE[skill.he?.[0]] ?? TRAN_HE.vo_sac;
    return { color: he.color, image: nameIn(glyphOf(skill)) ?? he.image };
  };
  /** Chất liệu theo hệ. Hình mực của game chưa ghi color thì nhuộm màu chính của hệ. */
  const PICS = ['dan', 'vet', 'no', 'manh', 'khoi', 'nen'], chats = Object.fromEntries(Object.entries(CHAT).map(([he, m]) => [he, { ...m, ...Object.fromEntries(PICS.map((k) => [k, m[k].image.includes('.') ? m[k] : { color: m.mau, ...m[k] }])) }]));
  const chatOf = (skill) => chats[[skill.he].flat()[0]] ?? chats.vo_sac;
  /** Mọi hình một chiêu cần, để tải trước trận: [{ image, frames }]. */
  const picturesOf = (skill) => [{ image: styleOf(skill).image }, ...PICS.map((k) => chatOf(skill)[k])];
  /** Nhóm hình của chiêu theo cách xếp của game, '' nếu không có. Mã có 'dt.' ở đầu để game bỏ qua hình riêng của từng món. kiem_khi_3 → kiem_khi_, xich_c → xich. */
  const familyOf = (skill) => nameIn(glyphOf({ ...skill, id: `dt.${skill.id}`, he: [skill.he ?? []].flat() }))?.replace(/_[b-e]$/, '').replace(/_\d+$/, '_') ?? '';

  const scopeOf = (skill) => dmg.scopeCua(skill), isWide = (skill) => ['spread', 'all'].includes(scopeOf(skill));
  const isDirect = (skill) => !!skill.lenh || skill.dang === 'thu' || skill.dang === 'hoi_phuc'; // không cần ngắm: hộ thể, hồi phục, chiêu lệnh
  const formOf = (table, skill) => table[isWide(skill) ? scopeOf(skill) : skill.body ? 'body' : 'single'];
  const ownForm = (skill) => TRAN_SKILL[skill.id.split('#')[0]]; // công pháp có hình riêng, chỉ áp cho người chơi
  const heroForm = (skill) => ownForm(skill) ?? formOf(TRAN_HERO, skill), foeForm = (skill) => formOf(TRAN_FOE, skill);
  /** Hình của chiêu không cần ngắm. */
  const directLook = (skill) => ({ look: { cast: skill.dang === 'thu' ? 'shield_up' : skill.dang === 'hoi_phuc' ? 'mend' : 'war_cry' }, color: styleOf(skill).color });
  /** Chiêu lan trúng mỗi người một lúc (đạn xuyên, lao) thì đợi bấy nhiêu giây từ người đầu tiên rồi mới tính luật một lượt. */
  const gatherOf = (skill, { type, gather }) => (isWide(skill) ? gather ?? (['bolt', 'charge'].includes(type) ? 0.35 : 0) : 0);
  /** Đòn để đưa vào perform. land(mục tiêu gần nhất, mọi người trúng) do trận thật gọi khi trúng. */
  const makeAtk = (u, skill, form, land) => {
    const style = styleOf(skill), color = form.color ?? style.color, cast = { u, skill, land, hit: new Set(), color, gather: gatherOf(skill, form.shape) };
    const shape = { ...form.shape }; if (shape.type === 'bolt') shape.image ??= style.image;
    return { atk: { name: skill.ten, power: 1, pace: 1, color, look: form.look, cast, chat: chatOf(skill), evil: !(u.hero || u.ally) }, shape };
  };
  return { familyOf, chatOf, picturesOf, styleOf, glyphOf, scopeOf, isWide, isDirect, formOf, ownForm, heroForm, foeForm, directLook, makeAtk };
}
