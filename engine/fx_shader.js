// Hình vẽ bằng shader: sweep (hiện dần theo góc hoặc chiều dài rồi tan như mực) và flow (dải hình chảy dọc tia). Dùng chung một chương trình.
// Máy không dịch được shader thì hai hàm tự chuyển sang image và beam.
import { rand } from './util.js';

const COLS = 16;
const VERTEX = /* glsl vertex */ `
in vec2 aPosition; in vec2 aUV; out vec2 vUV;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main() { vUV = aUV; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`;
// uMode: 0 hiện theo góc, 1 hiện theo chiều dài, 2 chảy. uK: 0 tới 1 là cả đời hình. uDark: màu mép mực lúc tan. uBox: khung đang dùng trong bảng khung. uColor (màu nhuộm, độ mờ) do PIXI đưa vào.
const FRAGMENT = /* glsl fragment */ `
in vec2 vUV; out vec4 finalColor;
uniform sampler2D uTexture; uniform vec4 uColor; uniform vec4 uBox; uniform vec3 uDark; uniform float uK; uniform float uMode; uniform float uArc; uniform float uMid; uniform float uFlip; uniform float uSeed; uniform float uSpan; uniform float uSpeed; uniform float uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec2 uv = vUV; float at = vUV.x, show, k;
  if (uMode < 0.5) { vec2 d = vUV - 0.5; at = (fract(atan(d.y, d.x) / 6.28318 - uMid + 0.5) - 0.5 + uArc * 0.5) / uArc; if (uFlip > 0.5) at = 1.0 - at; at = clamp(at, 0.0, 1.0); }
  if (uMode > 1.5) { uv.x = fract(vUV.x * uSpan - uTime * uSpeed); show = smoothstep(0.0, 0.08, vUV.x) * smoothstep(0.0, 0.08, 1.0 - vUV.x) * smoothstep(vUV.x - 0.1, vUV.x, uK * 8.0); }
  else show = smoothstep(at, at + 0.3, uK / 0.4 * 1.3 + (noise(vUV * 14.0 + uSeed) - 0.5) * 0.16 * step(uK, 0.4));
  k = clamp((uK - 0.45) / 0.55, 0.0, 1.0);
  float n = noise(vUV * 7.0 + uSeed) * 0.65 + noise(vUV * 21.0 + uSeed) * 0.35, left = smoothstep(k * 1.15 - 0.12, k * 1.15, n), rim = left * (1.0 - smoothstep(k * 1.15, k * 1.15 + 0.16, n)) * step(0.001, k);
  vec4 t = texture(uTexture, uBox.xy + uv * uBox.zw) * uColor;
  finalColor = vec4(mix(t.rgb, uDark * t.a, rim * 0.8), t.a) * show * left;
}`;

export function makeShaders(c) {
  const { PIXI, app, art, picture, quality, take, give, undo, fx, glow, image, beam } = c;
  let live = [];
  const made = [];
  /** Dịch thử ngay lúc mở sân, để máy không hỗ trợ thì biết mà dùng cách vẽ cũ. */
  const compile = () => {
    const { gl } = app.renderer, program = PIXI.GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: 'dau-truong' });
    if (!gl) throw new Error('không phải WebGL');
    const out = gl.createProgram(), parts = [[gl.VERTEX_SHADER, program.vertex], [gl.FRAGMENT_SHADER, program.fragment]].map(([kind, text]) => { const s = gl.createShader(kind); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(out, s); return s; });
    gl.linkProgram(out);
    const why = gl.getProgramParameter(out, gl.LINK_STATUS) || gl.isContextLost() ? '' : parts.map((s) => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(out);
    for (const s of parts) gl.deleteShader(s);
    gl.deleteProgram(out);
    if (why) throw new Error(why);
    return program;
  };
  let program = null;
  try { program = compile(); } catch (e) { console.warn('[dau_truong] không dùng được shader, vẽ theo cách cũ', e.message); }

  const num = (value) => ({ value, type: 'f32' });
  const makeMesh = (cols) => () => {
    const uvs = Array.from({ length: cols + 1 }, (_, i) => [i / cols, 0, i / cols, 1]).flat(), indices = Array.from({ length: cols }, (_, i) => [0, 1, 2, 1, 3, 2].map((n) => i * 2 + n)).flat();
    const geometry = new PIXI.MeshGeometry({ positions: new Float32Array(uvs.map((v) => v - 0.5)), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) });
    const ink = new PIXI.UniformGroup({ uK: num(0), uMode: num(0), uArc: num(1), uMid: num(0), uFlip: num(0), uSeed: num(0), uSpan: num(1), uSpeed: num(0), uTime: num(0), uDark: { value: new Float32Array(3), type: 'vec3<f32>' }, uBox: { value: new Float32Array([0, 0, 1, 1]), type: 'vec4<f32>' } });
    const shader = new PIXI.Shader({ glProgram: program, resources: { uTexture: art.dot.source, uSampler: art.dot.source.style, ink } }), mesh = new PIXI.Mesh({ geometry, shader });
    mesh.ink = ink.uniforms; made.push([geometry, shader]);
    return mesh;
  };
  undo.push(() => { for (const [geometry, shader] of made) { geometry.destroy(); shader.destroy(); } }); // hình thuộc về sân, còn hai thứ này PIXI không tự dọn
  /** Bảng khung: đổi khung 20 lần mỗi giây. */
  const setFrame = (w) => { const { frame, source } = w.tex = w.list[Math.floor(w.t * 20) % w.list.length]; w.s.ink.uBox.set([frame.x / source.width, frame.y / source.height, frame.width / source.width, frame.height / source.height]); };
  const start = (kind, name, { color, dark = 0x2b2b2b, alpha = 1, seconds, add, frames = 1 }, more) => {
    const p = picture(name, !name.includes('.'), frames);
    if (!p.list || live.length >= quality().meshes) return undefined;
    const s = take(kind, makeMesh(kind === 'flow' ? COLS : 1)), { source } = p.list[0];
    (add ? glow : fx).addChild(s); s.blendMode = add ? 'add' : 'normal'; s.tint = color ?? 0xffffff; s.alpha = alpha;
    s.shader.resources.uTexture = source; s.shader.resources.uSampler = source.style;
    Object.assign(s.ink, { uK: 0, uTime: 0, uSeed: rand(0, 50), ...more }); s.ink.uDark.set([16, 8, 0].map((b) => ((dark >> b) & 255) / 255));
    const w = { kind, s, list: p.list, tex: p.list[0], t: 0, life: seconds }; setFrame(w); live.push(w);
    return w;
  };
  /**
   * Hình hiện dần rồi tan như mực. by: 'angle' quét theo góc quanh tâm hình (arc: số độ của cung, mid: giữa nét nằm ở hướng nào trong hình, tính bằng độ, 0 là bên phải, 90 là phía dưới), 'length' chạy từ trái sang phải.
   * size: bề ngang, angle: góc quay, flip: quét ngược chiều, dark: màu mép mực lúc tan.
   */
  const sweep = (name, x, y, o = {}) => {
    const { by = 'angle', arc = 360, mid = 0, size = 200, grow = 1.08, angle = 0, flip = false, seconds = 0.45 } = o;
    if (!program) { image(name, x, y, { frames: o.frames, color: o.color, angle, from: size * 0.9, to: size * grow, seconds, alpha: o.alpha }); return; }
    const w = start('sweep', name, { ...o, seconds }, { uMode: by === 'angle' ? 0 : 1, uArc: Math.max(0.05, arc / 360), uMid: mid / 360, uFlip: flip ? 1 : 0 });
    if (!w) return;
    w.size = size; w.grow = grow; w.s.position.set(x, y); w.s.rotation = angle; w.s.scale.set(size, size * w.tex.height / w.tex.width);
  };
  /** Dải hình nằm ngang chảy từ a tới b (điểm hoặc người, người di chuyển thì dải bám theo). height: bề ngang dải, speed: số vòng hình chạy mỗi giây, bend: độ cong. */
  const flow = (name, a, b, o = {}) => {
    const { height = 80, seconds = 0.4, speed = 2.5, bend = 0 } = o;
    if (!program) { beam(name, a, b, { height, seconds, bend, color: o.color, shade: o.dark }); return; }
    const w = start('flow', name, { ...o, seconds }, { uMode: 2, uSpeed: speed });
    if (!w) return;
    Object.assign(w, { a, b, ax: a.x, ay: a.y, bx: b.x, by: b.y, height, bend }); w.s.position.set(0); w.s.rotation = 0; w.s.scale.set(1); layFlow(w);
  };
  const layFlow = (w) => {
    if (!w.a.gone) { w.ax = w.a.x; w.ay = w.a.y; }
    if (!w.b.gone) { w.bx = w.b.x; w.by = w.b.y; }
    if (w.b.life <= 0) w.t = Math.max(w.t, w.life * 0.7); // đầu kia là viên đạn vừa tắt: tan sớm
    const dx = w.bx - w.ax, dy = w.by - w.ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, v = w.s.geometry.positions;
    for (let i = 0; i <= COLS; i++) { const k = i / COLS, off = Math.sin(k * Math.PI) * w.bend * len, x = w.ax + dx * k + nx * off, y = w.ay + dy * k + ny * off, h = w.height / 2; v.set([x - nx * h, y - ny * h, x + nx * h, y + ny * h], i * 4); }
    w.s.geometry.getBuffer('aPosition').update(); w.s.ink.uSpan = Math.max(0.2, len / (w.height * w.tex.width / w.tex.height));
  };
  const draw = (dt) => {
    live = live.filter((w) => {
      const k = (w.t += dt) / w.life;
      if (k >= 1) { give(w.kind, w.s); return false; }
      w.s.ink.uK = k; w.s.ink.uTime = w.t; if (w.list.length > 1) setFrame(w);
      if (w.kind === 'flow') layFlow(w); else { const size = w.size * (1 + (w.grow - 1) * k); w.s.scale.set(size, size * w.tex.height / w.tex.width); }
      return true;
    });
  };
  const clear = () => { for (const w of live) give(w.kind, w.s); live = []; };
  const api = {
    sweep, flow,
  };
  return { api, draw, clear, count: () => live.length, works: !!program };
}
