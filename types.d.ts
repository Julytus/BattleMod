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
  inCircle(u: Unit, x: number, y: number, r: number): Unit[];
  fx: Fx;
}
export interface Point { x: number; y: number }
export interface Fx {
  image(name: string, x: number, y: number, o?: { color?: number; angle?: number; from?: number; to?: number; seconds?: number; alpha?: number; frames?: number }): void;
  sparks(x: number, y: number, color: number, count: number, o?: { speed?: number; seconds?: number; size?: number }): void;
  lightning(from: Point, to: Point, o?: { color?: number; width?: number; seconds?: number; sway?: number; branches?: number }): void;
  beam(names: string | string[], from: Point, to: Point, o?: { height?: number; seconds?: number; bend?: number; color?: number; shade?: number; shadeAlpha?: number; pinch?: number }): void;
  flash(x: number, y: number, color: number, size?: number, seconds?: number, alpha?: number): void;
  shake(power: number): void;
  sound(id: string): void;
  text(x: number, y: number, text: string, color: number, size?: number): void;
}
export type Look = (fx: Fx, at: { x: number; y: number; angle: number; color: number; size: number; from: Point; to: Point }) => void;
export type Shape =
  | { type: 'arc'; range: number; angle: number; push?: number; lunge?: number }
  | { type: 'bolt'; image: string; speed: number; size: number; turn?: number; radius?: number; seconds?: number; spin?: number; count?: number; spread?: number; pierce?: boolean; push?: number; frames?: number }
  | { type: 'charge'; speed: number; seconds: number; width: number; image?: string; turn?: number; push?: number; safe?: boolean }
  | { type: 'blast'; at: 'self' | 'aim'; radius: number; delay: number; push?: number }
  | { type: 'chain'; range: number; bounces: number; reach: number; falloff?: number; aimWidth?: number; gap?: number; push?: number }
  | { type: 'buff'; effect: string; seconds: number; ratio?: number };
export interface Attack {
  shape: Shape | { type: string; [k: string]: unknown };
  look?: { cast?: string | Look; hit?: string | Look; boom?: string | Look; link?: string | Look };
  power?: number; pace?: number; stun?: number;
}
export interface Skill extends Attack { item?: string; name?: string; icon: string; color: number; cooldown: number; cost: number; effects?: AppliedEffect[] }
export interface FoeAttack extends Attack { power: number; windup: number; every: number; range?: number; hold?: number; color: number | 'element'; effects?: AppliedEffect[] | 'element' }
export interface Foe { height: number; radius: number; speed: number; keep?: number; boss?: boolean; parts?: number; dummy?: boolean; attacks: FoeAttack[] }
export interface Effect {
  name: string; color: number; tint?: number; max?: number; dot?: boolean; stops?: boolean; immune?: number; absorb?: boolean; ring?: boolean;
  taken?(e: EffectState): number; dealt?(e: EffectState): number; speed?(e: EffectState): number;
  onApply?(u: Unit, e: EffectState, api: Api): void; onSecond?(u: Unit, e: EffectState, api: Api): void;
  onFull?(u: Unit, e: EffectState, api: Api): void; onEnd?(u: Unit, e: EffectState, api: Api): void;
}
export interface Rules { barSeconds?: number; arena?: { width: number; height: number; view: number }; turn: number; tempo: number; spiritTurns: number; walk: number[]; dash: { time: number; speed: number; safe: number; every: number[] } }
export interface Mode { name: string; note: string; foes: [string, number][]; rank: 'lau_la' | 'thuong' | 'tinh_anh' | 'boss'; hp: number; damage: number; safe?: boolean; training?: boolean }
