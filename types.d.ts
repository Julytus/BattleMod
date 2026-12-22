// Chỉ để VS Code gợi ý và gạch đỏ khi gõ sai. Game không đọc file này.
export interface AppliedEffect { kind: string; seconds: number; ratio?: number; chance?: number; amount?: number }
export interface Unit { x: number; y: number; vx: number; vy: number; r: number; hp: number; maxHp: number; power: number; hero?: boolean; boss?: boolean; effects: Record<string, EffectState> }
export interface EffectState { left: number; stacks: number; ratio: number; amount: number; dps: number; from?: Unit }
export interface Api {
  addEffect(u: Unit, e: AppliedEffect, from?: Unit): boolean;
  removeEffect(u: Unit, kind: string): void;
  /** direct: false là sát thương theo thời gian, bỏ qua hộ thể và né. */
  hurt(u: Unit, amount: number, o?: { color?: number; direct?: boolean }): void;
  /** Chạy hàm sau một lúc, tính theo thời gian trong trận. */
  after(seconds: number, f: () => void): void;
  heal(u: Unit, amount: number): void;
  targets(u: Unit): Unit[];
  allies(u: Unit): Unit[];
  inCircle(u: Unit, x: number, y: number, r: number): Unit[];
  /** Giữa hai điểm có thông không. pad: bề ngang của thứ đi qua. */
  sees(a: Point, b: Point, pad?: number): boolean;
  /** Đi từ (x, y) theo góc được bao xa thì chạm vật cản, nhiều nhất là long. */
  reach(x: number, y: number, angle: number, long: number, pad?: number): number;
  fx: Fx;
}
export interface Point { x: number; y: number }
/** Một mục hình của chất liệu. frames: [cột, hàng]. thay: hình của game dùng khi thiếu file. dai: dải ngang kéo dài được. roi: các khung là hình rời, không phải hoạt ảnh. */
export interface Pic { image: string; frames?: [number, number]; thay?: string; color?: number; dai?: boolean; roi?: boolean }
/** Chất liệu của một hệ, ở data/he/<hệ>/chat.js. */
export interface Chat { mau: number; dam: number; sang: number; dan: Pic; vet: Pic; no: Pic; manh: Pic; khoi: Pic; nen: Pic; linh?: Pic; tuong?: Pic & { kieu: 'roi' | 'moc' }; hat: object; tieng: { ra: string; trung: string; dai: string } }
export interface Fx {
  image(name: string | Pic, x: number, y: number, o?: { color?: number; angle?: number; from?: number; to?: number; seconds?: number; alpha?: number; frames?: number; stretch?: number; /** Quay sang trái thì lật cho khỏi lộn ngược. */ flip?: boolean }): void;
  sparks(x: number, y: number, color: number, count: number, o?: { speed?: number; seconds?: number; size?: number }): void;
  lightning(from: Point, to: Point, o?: { color?: number; width?: number; seconds?: number; sway?: number; branches?: number }): void;
  beam(names: string | string[] | Pic, from: Point, to: Point, o?: { height?: number; seconds?: number; bend?: number; color?: number; shade?: number; shadeAlpha?: number; pinch?: number }): void;
  flash(x: number, y: number, color: number, size?: number, seconds?: number, alpha?: number): void;
  /** Vòng sóng nở ra. from, to: bán kính. */
  ring(x: number, y: number, color: number, o?: { from?: number; to?: number; seconds?: number; alpha?: number }): void;
  /** Vẽ tiếp sau một lúc. */
  after(seconds: number, f: () => void): void;
  /** Vùng mây trên trời quanh x đổi màu một lúc. Trả về y của đáy mây. Kiểu mây do map chọn; trời quang thì trả về mép trên màn hình. */
  sky(x: number, color: number, o?: { power?: number; seconds?: number; size?: number }): number;
  shake(power: number): void;
  /** Hạt có hình. name '' là chấm tròn. angle: radian, spread và spin: độ. face: quay theo hướng bay. add: cộng sáng. */
  burst(name: string | Pic, x: number, y: number, o?: { count?: number; speed?: number | [number, number]; angle?: number; spread?: number; gravity?: number; drag?: number; spin?: number; size?: number | [number, number]; seconds?: number; color?: number; color2?: number; alpha?: number; face?: boolean; area?: number; add?: boolean; frames?: number | [number, number] }): void;
  /** Bảng nhiều khung dạng lưới cols × rows. */
  sheet(name: string | Pic, x: number, y: number, o?: { cols?: number; rows?: number; count?: number; from?: number; to?: number; seconds?: number; loop?: number; angle?: number; color?: number; alpha?: number; add?: boolean }): void;
  /** Một hình đi thẳng từ a tới b. size: [đầu, cuối]. turn, spin: độ. ease: 2 nhanh dần, 0.5 chậm dần. */
  move(name: string | Pic, from: Point, to: Point, o?: { size?: number | [number, number]; seconds?: number; turn?: number; angle?: number; spin?: number; ease?: number; color?: number; alpha?: number; add?: boolean; flip?: boolean; frames?: number | [number, number] }): void;
  /** Nổ bằng chất liệu của hệ (at.chat). size: bán kính. core, smoke, shards, ground: nhân từng phần, 0 là bỏ. low: vết đất thấp hơn tâm. big: rung và nhịp máy quay cho đại chiêu. */
  blow(at: { x: number; y: number; size: number; chat: Chat; co?: number; evil?: boolean }, o?: { x?: number; y?: number; size?: number; core?: number; smoke?: number; shards?: number; ground?: number; low?: number; sound?: boolean; big?: boolean }): void;
  /** Hình hiện dần rồi tan như mực. by 'angle' quét theo góc (arc: số độ), 'length' chạy từ trái sang. dark: màu mép mực. */
  sweep(name: string | Pic, x: number, y: number, o?: { by?: 'angle' | 'length'; arc?: number; mid?: number; size?: number; grow?: number; angle?: number; flip?: boolean; seconds?: number; color?: number; dark?: number; alpha?: number; add?: boolean }): void;
  /** Dải hình nằm ngang chảy từ a tới b. */
  flow(name: string | Pic, from: Point, to: Point, o?: { height?: number; seconds?: number; speed?: number; bend?: number; color?: number; dark?: number; alpha?: number; add?: boolean }): void;
  /** Vết nằm trên đất, dưới chân. flat: ép dẹt theo chiều đứng. */
  decal(name: string | Pic, x: number, y: number, o?: { size?: number; angle?: number; color?: number; alpha?: number; seconds?: number; flat?: number }): void;
  /** Vệt bám theo đạn hoặc người tới khi vật đó mất. long: vệt dài bao nhiêu giây. */
  trail(thing: Point, o?: { color?: number; width?: number; long?: number; seconds?: number; alpha?: number; add?: boolean }): void;
  /** Tàn ảnh của người. */
  ghost(u: Unit, o?: { count?: number; every?: number; seconds?: number; alpha?: number; color?: number }): void;
  /** Nhịp máy quay, chỉ dành cho đại chiêu. kick: độ giật, dim: tối màn 0 tới 0.6, freeze: khựng tối đa 0.08 giây. */
  camera(o: { kick?: number; angle?: number; zoom?: number; dim?: number; paper?: number; dimSeconds?: number; freeze?: number }): void;
  /** Hình khí vẽ bằng shader, không dùng ảnh. kind: kiem (kiếm khí), no (cầu lửa), chem (vết chém), song (vòng sóng), tran (trận đồ), nut (đất nứt), cat (đường cắt), set (tia sét dọc), toe (vết mực bắn), guom (thanh kiếm lấy hình ở pic; bury: phần mũi cắm đất, tail: 0 là không vệt đuôi). */
  khi(kind: 'kiem' | 'no' | 'chem' | 'song' | 'tran' | 'nut' | 'cat' | 'guom' | 'set' | 'toe', at: object, o?: { x?: number; y?: number; w?: number; h?: number; angle?: number; seconds?: number; follow?: Point; path?(k: number, seconds: number): { x: number; y: number; angle?: number; size?: number }; pic?: string; bury?: number; tail?: number; ground?: boolean; flat?: number; arc?: number; grow?: number; seed?: number; alpha?: number; color?: number; deep?: number; hot?: number }): void;
  /** Rồng khí bám theo đạn, quấn quanh người trúng rồi gọi done. head: hình lấy dáng đầu. */
  rong(thing: Point, at: object, o?: { head?: string; width?: number; long?: number; size?: number; coil?: number; angle?: number; done?(x: number, y: number): void }): void;
  sound(id: string): void;
  text(x: number, y: number, text: string, color: number, size?: number): void;
}
export type Look = (fx: Fx, at: { x: number; y: number; angle: number; color: number; size: number; from: Point; to: Point; tier?: number; chat: Chat; co?: number; seed?: number; evil?: boolean; age?: number; thing?: Point & { life?: number }; stay?: number; wait?: number; on?: Unit[] }) => void;
export type Shape =
  | { type: 'arc'; range: number; angle: number; push?: number; lunge?: number }
  | { type: 'bolt'; image: string; flip?: boolean; /** Không vẽ viên đạn, để look.fly tự vẽ. */ hidden?: boolean; speed: number; size: number; turn?: number; radius?: number; seconds?: number; spin?: number; count?: number; spread?: number; pierce?: boolean; push?: number; frames?: number; grow?: number; seek?: number; gather?: number; upright?: boolean; still?: boolean }
  | { type: 'beam'; range: number; width: number; delay: number; pierce?: boolean; push?: number }
  | { type: 'charge'; speed: number; seconds: number; width: number; image?: string; turn?: number; push?: number; safe?: boolean }
  | { type: 'blast'; at: 'self' | 'aim'; radius: number; delay: number; push?: number; pull?: number; stay?: number }
  | { type: 'chain'; range: number; bounces: number; reach: number; falloff?: number; aimWidth?: number; gap?: number; push?: number; burst?: number; burstPower?: number; burstDelay?: number }
  | { type: 'buff'; effect: string; seconds: number; ratio?: number; part?: number }
  | { type: 'rally'; radius: number; heal?: number; effect?: string; seconds?: number; ratio?: number };
export interface Attack {
  shape: Shape | { type: string; [k: string]: unknown };
  look?: { cast?: string | Look; fly?: string | Look; end?: string | Look; hit?: string | Look; boom?: string | Look; link?: string | Look; gather?: string | Look };
  power?: number; pace?: number; stun?: number;
}
/** Một bậc thuần thục: scale nhân uy lực, các trường khác đè lên trường cùng tên của chiêu. */
export interface Tier { scale?: number; shape?: Record<string, unknown>; look?: Attack['look']; stun?: number; effects?: AppliedEffect[] }
export interface Skill extends Attack { /** true: hình đã làm thật. Bỏ trống: đang dùng hình tạm. */ done?: boolean; mastery?: string; tiers?: Tier[]; item?: string; name?: string; icon: string; color: number; cooldown: number; cost: number; effects?: AppliedEffect[] }
export interface FoeAttack extends Attack { power: number; windup: number; every: number; range?: number; hold?: number; lock?: boolean; dies?: boolean; color: number | 'element'; effects?: AppliedEffect[] | 'element' }
export interface Foe { height: number; radius: number; speed: number; keep?: number; boss?: boolean; parts?: number; dummy?: boolean; attacks: FoeAttack[] }
export interface Effect {
  name: string; color: number; tint?: number; max?: number; dot?: boolean; stops?: boolean; immune?: number; absorb?: boolean; ring?: boolean;
  taken?(e: EffectState): number; dealt?(e: EffectState): number; speed?(e: EffectState): number;
  onApply?(u: Unit, e: EffectState, api: Api): void; onSecond?(u: Unit, e: EffectState, api: Api): void;
  onFull?(u: Unit, e: EffectState, api: Api): void; onEnd?(u: Unit, e: EffectState, api: Api): void;
}
export interface Sky { name: string; images: string[]; width: [number, number]; gap: number; depth: number; alpha: number; speed: number; tint?: number }
export interface ArenaMap {
  name: string; sky?: string; paper?: string; grass?: boolean; scale?: number;
  when?: { diaHinh?: string[]; quocGia?: string[]; phe?: string[]; tocYeu?: string[] };
  floor?: { images: string[]; size?: number; alpha?: number }; flat?: { images: string[]; count?: number };
  /** Vật cản: tên hình → phần bề ngang chắn đường, hoặc [phần chắn, độ lệch của gốc cây so với giữa hình]. */
  solid?: Record<string, number | [number, number]>;
  edge?: { images: string[]; gap?: number }; inner?: { images: string[]; count?: number };
}
export interface Rules { map: string; barSeconds?: number; arena?: { width: number; height: number; view: number }; turn: number; tempo: number; spiritTurns: number; walk: number[]; dash: { time: number; speed: number; safe: number; every: number[] } }
export interface Mode { map?: string; name: string; note: string; foes: [string, number][]; mix?: { count: number; from: string[] }; rank: 'lau_la' | 'thuong' | 'tinh_anh' | 'boss'; hp: number; damage: number; tough?: number; hits?: number; safe?: boolean; training?: boolean }
