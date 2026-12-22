// Khí: hình vẽ hoàn toàn bằng shader, không dùng ảnh. Nét mực đậm ở mép, màu chính ở thân, lõi gần trắng, nên nổi trên nền giấy sáng.
// khi: một hình trong khung chữ nhật (kiếm khí, vết chém, vòng sóng, trận đồ, cầu lửa, đất nứt, đường cắt). rong: dải lửa có đầu, bám theo đạn rồi quấn quanh người trúng.
// Máy không dịch được shader thì khi vẽ chấm sáng thay, rong không hiện; chiêu vẫn đánh bình thường.
import { rand } from './util.js';

export const KHI = { kiem: 0, than: 1, no: 2, chem: 3, song: 4, tran: 5, dau: 6, nut: 7, cat: 8, guom: 9, set: 10, toe: 11 };
const VERTEX = /* glsl vertex */ `
in vec2 aPosition; in vec2 aUV; out vec2 vUV;
uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
void main() { vUV = aUV; gl_Position = vec4((uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix * vec3(aPosition, 1.0)).xy, 0.0, 1.0); }`;
// uK: 0 tới 1 là cả đời hình. uAspect: dài chia rộng. uArc: phần vòng tròn của vết chém. d ở mọi nhánh là mật độ khí: 0 là không có, 1 là lõi trắng.
const FRAGMENT = /* glsl fragment */ `
in vec2 vUV; out vec4 finalColor;
uniform sampler2D uTexture; uniform float uKind; uniform float uK; uniform float uTime; uniform float uSeed; uniform float uAlpha; uniform float uAspect; uniform float uArc; uniform float uTail; uniform float uWide; uniform vec3 uDeep; uniform vec3 uMain; uniform vec3 uHot;
const float TAU = 6.28318;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.03 + 7.1) * 0.29 + noise(p * 4.1 + 3.7) * 0.16; }
// Mực loang trên giấy: rìa là mực nhạt lẫn thớ giấy, vào trong là mực đặc, chỉ lõi mới lộ màu của hệ
const vec3 MUC = vec3(0.055, 0.058, 0.075);
vec4 ink(float d, float heat) {
  float g = noise(vUV * vec2(uWide, uWide / uAspect) * 0.11 + uSeed) * 0.6 + noise(vUV * vec2(uWide, uWide / uAspect) * 0.34) * 0.4, a = smoothstep(0.03, 0.3, d + (g - 0.5) * 0.2), h = d * heat + (g - 0.5) * 0.1;
  vec3 c = mix(MUC, uMain, smoothstep(0.46, 0.68, h)); c = mix(c, uHot, smoothstep(0.72, 0.92, h)); c = mix(c, vec3(1.0, 0.99, 0.96), smoothstep(0.94, 1.14, h));
  return vec4(c, 1.0) * a * mix(0.34, 0.96, smoothstep(0.08, 0.36, d));
}
vec3 tone(float g) { return g < 0.5 ? mix(MUC, uMain, smoothstep(0.08, 0.5, g)) : mix(uMain, mix(uHot, vec3(1.0, 0.99, 0.96), 0.6), smoothstep(0.5, 0.95, g)); } // 0 mực, 0.5 màu hệ, 1 giấy
float line(float x, float w) { return 1.0 - smoothstep(w * 0.4, w, abs(x)); }
void main() {
  float u = vUV.x, v = (vUV.y - 0.5) * 2.0, d = 0.0, heat = 1.0, fade = 1.0, soot = 0.0;
  vec2 p = (vUV - 0.5) * 2.0; float r = length(p), a = atan(p.y, p.x);
  if (uKind < 0.5) { // kiếm khí: mũi ở bên phải, đuôi mực tan về bên trái
    float w = 0.17 * min(1.0, (1.0 - u) / 0.26), blade = step(0.42, u) * (1.0 - abs(v) / max(w, 0.001));
    d = step(0.42, u) * step(0.0, blade) * (0.3 + pow(max(0.0, blade), 0.8) * 0.85);
    d = max(d, step(0.4, u) * step(u, 0.985) * 0.34 * exp(-max(abs(v) - w, 0.0) * 7.0) * smoothstep(1.0, 0.9, u));
    d = max(d, 0.95 * line(u - 0.42 - v * v * 0.07, 0.022) * smoothstep(0.62, 0.45, abs(v)));
    d = max(d, step(0.33, u) * step(u, 0.42) * line(v, 0.13) * 0.8);
    float tw = 0.1 + 0.5 * smoothstep(0.0, 0.4, u) * smoothstep(0.62, 0.3, u), n = fbm(vec2(u * 7.0 + uTime * 9.0, v * 3.2 + uSeed));
    if (u < 0.6) d = max(d, (1.0 - abs(v) / tw) * n * 1.25 * smoothstep(0.0, 0.42, u) * smoothstep(0.6, 0.42, u));
    fade = smoothstep(0.0, 0.1, uK) * (1.0 - smoothstep(0.82, 1.0, uK));
  } else if (uKind < 1.5) { // thân rồng nét bút: đầu ở u = 0, lưng ở v < 0. uArc: phần thân đã hiện ra, uTail: đã tan mấy phần
    float X = u * 2.0 * uAspect, w = 0.5 * mix(0.78, 1.0, smoothstep(0.0, 0.2, u)) * mix(1.0, 0.09, smoothstep(0.32, 0.97, u)), s = v / w, n = fbm(vec2(X * 1.6, v * 2.4 + uSeed)), dry = noise(vec2(X * 1.3 + uSeed, v * 21.0));
    float edge = 1.0 + (noise(vec2(X * 3.0, uSeed)) - 0.5) * 0.18, body = smoothstep(edge, edge - 0.09, abs(s));
    vec2 q = vec2(X * 5.2, (s + 1.0) * 2.7); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = fract(q) - vec2(0.5, 0.0);
    float scale = 1.0 - smoothstep(0.05, 0.17, abs(length(f * vec2(1.0, 0.85)) - 0.52)), plate = smoothstep(0.72, 0.9, fract(X * 3.4 + s * 0.35)), belly = smoothstep(0.34, 0.42, s);
    float g = mix(mix(0.16, 0.66, smoothstep(-0.9, 0.3, s)) - scale * 0.5, 0.86 - plate * 0.7, belly) + (n - 0.5) * 0.55 - smoothstep(0.72, 0.95, abs(s)) * 0.8 - (1.0 - smoothstep(0.0, 0.05, abs(s - 0.37))) * 0.6;
    float a1 = body * smoothstep(u * 0.8 - 0.32, u * 0.8 - 0.05, dry + 0.06), ft = fract(X * 1.55), high = 0.5 * mix(1.0, 0.35, u) * pow(ft, 1.7) * smoothstep(0.02, 0.1, u), fin = v < 0.0 ? smoothstep(0.03, 0.0, abs(v) - w - high) * (1.0 - body) * smoothstep(1.0, 0.96, ft) : 0.0;
    float tuft = smoothstep(0.86, 0.93, u) * smoothstep(1.0, 0.95, u) * step(abs(v), 0.06 + (u - 0.86) * 4.0) * smoothstep(0.45, 0.6, noise(vec2(X * 0.6, v * 12.0 + uSeed)));
    float mist = exp(-max(abs(v) - w, 0.0) * 6.0) * smoothstep(0.42, 0.75, fbm(vec2(X * 1.2 - uTime * 3.0, v * 2.0 + uSeed))) * 0.5 * smoothstep(1.0, 0.75, abs(v));
    vec4 o = vec4(tone(g), 1.0) * a1; o = mix(o, vec4(MUC, 1.0), fin); o = mix(o, vec4(MUC, 1.0), tuft); o += vec4(MUC, 1.0) * mist * (1.0 - o.a);
    float keep = smoothstep(uArc, uArc - 0.1, u + (dry - 0.5) * 0.12) * smoothstep(uTail * 1.3 - 0.25, uTail * 1.3, n + 0.05);
    finalColor = o * keep * uAlpha; return;
  } else if (uKind < 2.5) { // cầu lửa bung ra rồi nguội thành khói
    float R = 0.8 * (1.0 - pow(1.0 - min(uK * 1.9, 1.0), 3.0)), n = fbm(p * 2.7 - p / max(r, 0.08) * uTime * 1.3 + uSeed), m = fbm(p * 6.5 + uSeed * 1.7 + vec2(n * 1.6, uTime * 1.8));
    d = (1.0 - r / max(R, 0.01)) * 1.25 + (n - 0.46) * 1.9 + (m - 0.5) * 0.5 - uK * uK * 1.5; d *= smoothstep(1.0, 0.8, r);
    soot = smoothstep(0.3, 0.8, uK); heat = (1.3 - smoothstep(0.15, 0.8, uK) * 1.1) * clamp(0.35 + m * 1.25, 0.0, 1.25) * mix(1.0, 0.72, smoothstep(0.0, 0.15, uK));
  } else if (uKind < 3.5) { // vết chém lưỡi liềm quét theo góc, bụng nét kéo sợi mực
    float at = fract((a + uSeed) / TAU) / uArc, head = min(uK / 0.38, 1.0), back = (head - at);
    if (at < 1.0 && back > 0.0) {
      float th = 0.2 * pow(sin(3.14159 * clamp(at / max(head, 0.01), 0.0, 1.0)), 0.8), x = (0.94 - r) / max(th, 0.001), n = noise(vec2(r * 34.0, a * 2.6 + uSeed)), m = noise(vec2(r * 80.0, a * 5.0));
      if (x > 0.0) d = pow(max(0.0, 1.0 - x), 5.0) * 1.25 + step(x, 1.0) * (n * 0.75 + m * 0.5 - 0.5) * (1.0 - x) * 1.1;
      d *= smoothstep(0.0, 0.05, x); d -= smoothstep(0.38, 1.0, uK) * (0.35 + n * 1.1) + back * 0.12;
    }
  } else if (uKind < 4.5) { // vòng sóng
    float f = mix(0.15, 0.93, 1.0 - pow(1.0 - uK, 3.0)), n = noise(vec2(a * 9.0 + uSeed, r * 5.0)), m = noise(vec2(a * 26.0, r * 3.0 - uTime * 2.0));
    d = exp(-abs(r - f) * 60.0) * 0.95 + step(r, f) * smoothstep(f - 0.22, f, r) * (n * 0.45 + m * 0.4 - 0.34); d -= uK * uK * (0.5 + n * 0.7);
  } else if (uKind < 5.5) { // trận đồ: vẽ dần theo góc, hai lớp quay ngược nhau
    float show = step(fract(a / TAU + 0.25), uK * 6.0), s1 = a + uTime * 0.7, s2 = a - uTime * 0.5, w = 0.013;
    d = max(line(r - 0.94, w), max(line(r - 0.87, w * 0.6), max(line(r - 0.6, w * 0.8), line(r - 0.27, w * 0.8))));
    d = max(d, line(fract(s1 / TAU * 48.0) - 0.5, 0.14) * step(0.88, r) * step(r, 0.93) * 0.8);
    for (int i = 0; i < 2; i++) { float q = mod(s2 + float(i) * 0.7854, TAU / 4.0) - TAU / 8.0; d = max(d, line(r * cos(q) - 0.6, w * 0.8)); } // hai hình vuông lồng nhau
    vec2 g = vec2(fract(s1 / TAU * 8.0) - 0.5, (r - 0.735) * 1.35); float cell = floor(s1 / TAU * 8.0), n = 0.0; // tám chữ triện dựng từ nét ngang dọc
    for (int i = 0; i < 4; i++) { float h = hash(vec2(cell, float(i) + uSeed)); vec2 c = vec2((h - 0.5) * 0.24, (float(i) - 1.5) * 0.032); n = max(n, line(g.y - c.y, 0.012) * step(abs(g.x - c.x), 0.1 + h * 0.1)); }
    n = max(n, line(g.x + 0.02, 0.022) * step(abs(g.y), 0.06)); d = max(d, n) * 0.72 * show;
    d += 0.1 * smoothstep(0.95, 0.2, r) * fbm(p * 3.0 + uTime * 0.6); heat = 0.62; fade = 1.0 - smoothstep(0.72, 1.0, uK);
  } else if (uKind < 6.5) { // đầu linh thú: hình chỉ cho mật độ, lửa cho màu và chuyển động
    float n = fbm(vec2(u * 3.4 + uTime * 5.0, vUV.y * 4.2 + uSeed)); vec2 q = vUV + (vec2(n, fbm(vUV.yx * 5.0 - uTime * 3.0)) - 0.46) * mix(0.1, 0.006, smoothstep(0.1, 0.5, u)); // bờm phất phơ, mặt giữ yên
    vec4 t = texture(uTexture, q) * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); float g = dot(t.rgb, vec3(0.333)) / max(t.a, 0.01);
    finalColor = vec4(tone(g), 1.0) * t.a * smoothstep(uTail * 1.3 - 0.25, uTail * 1.3, fbm(vUV * 7.0 + uSeed) + 0.05) * uAlpha; return;
  } else if (uKind < 7.5) { // đất nứt: khe sáng nguội dần thành mực
    vec2 q = p * 5.2 + uSeed, c = floor(q), f = fract(q); float f1 = 9.0, f2 = 9.0;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = vec2(hash(c + g), hash(c + g + 31.7)); float l = length(g + o - f); if (l < f1) { f2 = f1; f1 = l; } else f2 = min(f2, l); }
    float n = fbm(p * 4.0 + uSeed), reach = min(1.0, uK * 9.0) * (0.72 + n * 0.45), w = 0.07 * smoothstep(reach, 0.0, r) + 0.015;
    d = line(f2 - f1, w) * smoothstep(reach, reach - 0.25, r) + 0.3 * smoothstep(0.55 * reach, 0.0, r) * n; heat = 1.5 * (1.0 - smoothstep(0.05, 0.55, uK)) + 0.12; fade = 1.0 - smoothstep(0.7, 1.0, uK);
  } else if (uKind > 10.5) { // giọt mực rơi xuống giấy: loang tròn không đều, mép đọng mực, giữa còn đặc, vài sợi và giọt nhỏ văng quanh
    vec2 q = p / max(r, 0.001); float grow = 1.0 - pow(1.0 - min(uK * 3.4, 1.0), 3.0), n = fbm(p * 3.2 + uSeed), m = fbm(p * 11.0 + uSeed * 1.3), R = (0.4 + (fbm(q * 1.7 + uSeed) - 0.45) * 0.62 + pow(noise(q * 8.0 + uSeed), 6.0) * 0.55 + (m - 0.5) * 0.1) * grow, in_ = smoothstep(R, R - 0.05, r);
    d = in_ * (0.03 + n * 0.17 + 0.17 * smoothstep(R - 0.1, R - 0.015, r) * m * 1.6 + 0.62 * smoothstep(0.62, 0.05, r / max(R, 0.01) + (n - 0.5) * 0.9)) + 0.07 * smoothstep(R * 1.4, R * 0.9, r) * n; heat = 0.3 + 1.1 * smoothstep(0.45, 0.0, r / max(R, 0.01)) * smoothstep(0.55, 0.05, uK);
    vec2 c = p * 9.0 + uSeed, i = floor(c), f = fract(c) - 0.5 - (vec2(hash(i), hash(i + 9.1)) - 0.5) * 0.5; float far = length((i + 0.5 - uSeed) / 9.0), drop = 0.05 + 0.2 * pow(hash(i + 3.3), 2.0);
    d = max(d, 0.5 * step(0.74, hash(i + 5.7)) * smoothstep(drop, drop * 0.6, length(f)) * step(far, 0.95 * grow) * step(0.24, far)); fade = 1.0 - smoothstep(0.5, 1.0, uK + (n - 0.5) * 0.3);
  } else if (uKind > 9.5) { // tia sét mực: đánh từ v = 0 xuống v = 1, ngoài là mực, lõi là màu
    float y = vUV.y, X = p.x, sd = uSeed + floor(uK * 3.2) * 7.0, open = smoothstep(uK * 11.0 + 0.02, uK * 11.0 - 0.1, y);
    float o1 = 0.0; for (int i = 0; i < 6; i++) { float fi = float(i), y0 = i == 0 ? 0.0 : 0.1 + 0.13 * fi + 0.08 * hash(vec2(fi, sd)), run = i == 0 ? 1.0 : 0.16 + 0.16 * hash(vec2(fi, sd + 2.0)), t = (y - y0) / run; if (t < 0.0 || t > 1.0) continue;
      float cut = i == 0 ? 11.0 : 5.0, z = y * cut, a0 = hash(vec2(floor(z), sd)), a1 = hash(vec2(floor(z) + 1.0, sd)), cx = (mix(a0, a1, fract(z)) - 0.5) * 0.5 * (1.0 - pow(y, 5.0));
      if (i > 0) { float z0 = y0 * 11.0, c0 = (mix(hash(vec2(floor(z0), sd)), hash(vec2(floor(z0) + 1.0, sd)), fract(z0)) - 0.5) * 0.5; cx = c0 + (hash(vec2(fi, sd + 4.0)) > 0.5 ? 1.0 : -1.0) * t * (0.3 + 0.35 * hash(vec2(fi, sd + 6.0))) + (noise(vec2(y * 26.0, fi + sd)) - 0.5) * 0.12 * t; }
      float th = (i == 0 ? mix(0.1, 0.075, y) : 0.05 * (1.0 - t)) * (0.55 + 0.95 * noise(vec2(y * 9.0, sd + fi))), e = abs(X - cx) / max(th, 0.001); o1 = max(o1, max(0.0, 1.0 - e) * (i == 0 ? 1.12 : 0.6) + 0.13 * exp(-e * 0.7) * (i == 0 ? 1.0 : 0.0)); }
    float dry = noise(vec2(X * 30.0, y * 5.0 + uSeed)); o1 *= 0.72 + 0.5 * dry; d = o1 * open - smoothstep(0.3, 1.0, uK) * (0.35 + dry * 1.0); d *= smoothstep(1.0, 0.75, abs(X));
  } else if (uKind > 8.5) { // thanh kiếm thật từ hình vẽ sẵn, quanh lưỡi có khí, đuôi kéo vệt. Hình nằm từ u = 0.36 tới 0.98, uArc là phần mũi đã cắm vào đất
    vec2 q = vec2((u - 0.36) / 0.62, (vUV.y - 0.5) / (0.126 * uAspect) + 0.5), px = vec2(1.0 / 0.62, 1.0 / 0.126) / uWide; float n = fbm(vec2(u * 7.0 - uTime * 0.6 + uTail * uTime * 9.0, v * 3.2 + uSeed));
    vec4 t = vec4(0.0); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -0.25 : 0.25, i == 0 || i == 2 ? -0.25 : 0.25), g = q + px * o; if (g.x > 0.0 && g.x < 1.0 - uArc && g.y > 0.0 && g.y < 1.0) t += texture(uTexture, g) * 0.25; }
    if (uArc > 0.0) t *= smoothstep(0.0, 0.1, 1.0 - uArc - q.x + (noise(vec2(q.y * 9.0, uSeed)) - 0.5) * 0.08);
    float body = smoothstep(0.2, 0.4, q.x) * smoothstep(1.06 - uArc, 0.86 - uArc, q.x), tw = 0.05 + 0.24 * smoothstep(0.0, 0.5, u), silk = smoothstep(0.42, 0.8, noise(vec2(u * 3.0 - uTime * 8.0, v * 17.0 + uSeed)));
    d = body * 0.2 * exp(-abs(q.y - 0.5) * 2.6) * (0.6 + n * 0.8) + uTail * max(0.0, 1.0 - abs(v) / tw) * silk * 0.95 * smoothstep(0.0, 0.42, u) * smoothstep(0.62, 0.46, u); d *= smoothstep(1.0, 0.7, abs(v));
    float gone = smoothstep(0.74, 1.0, uK), keep = smoothstep(gone * 1.3 - 0.25, gone * 1.3, n + 0.02) * smoothstep(0.0, 0.06, uK), shine = smoothstep(0.09, 0.0, abs(fract(uTime * 1.5 + uSeed) * 1.8 - 0.3 - q.x - (q.y - 0.5) * 0.12)) * step(0.33, q.x);
    t.rgb *= mix(vec3(1.0), uHot, 0.75); t.rgb += (vec3(t.a) - t.rgb) * shine * 0.9;
    vec4 o = ink(d, 1.0) * 0.85; finalColor = (o * (1.0 - t.a) + t) * keep * uAlpha; return;
  } else { // đường cắt: nét rất mảnh, lóe rồi khép lại
    float w = 0.55 * pow(max(sin(3.14159 * u), 0.0), 0.9) * (1.0 - smoothstep(0.15, 1.0, uK)), s = abs(v + (noise(vec2(u * 9.0, uSeed)) - 0.5) * 0.12);
    d = smoothstep(uK * 9.0, uK * 9.0 - 0.25, u) * (max(0.0, 1.0 - s / max(w, 0.001)) * 1.3 + 0.24 * exp(-max(s - w, 0.0) * 5.0) * sin(3.14159 * u) * (1.0 - uK)); d *= smoothstep(1.0, 0.8, abs(v));
  }
  vec4 o = ink(d, heat); o.rgb *= 1.0 - soot * 0.72; // nguội thành khói mực mờ dần
  finalColor = o * (1.0 - soot * 0.45) * fade * uAlpha;
}`;

export function makeKhi(c) {
  const { PIXI, app, art, picture, quality, take, give, undo, fx, soil, flash } = c, SEG = 56;
  let live = [], snakes = [];
  const made = [];
  let program = null;
  try {
    const { gl } = app.renderer; program = PIXI.GlProgram.from({ vertex: VERTEX, fragment: FRAGMENT, name: 'dau-truong-khi' });
    const s = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(s, program.fragment); gl.compileShader(s);
    const ok = gl.getShaderParameter(s, gl.COMPILE_STATUS) || gl.isContextLost(), why = ok ? '' : gl.getShaderInfoLog(s); gl.deleteShader(s);
    if (!ok) throw new Error(why);
  } catch (e) { program = null; console.warn('[dau_truong] không dùng được shader khí', e.message); }

  const num = (value) => ({ value, type: 'f32' }), rgb = () => ({ value: new Float32Array(3), type: 'vec3<f32>' });
  const paint = (to, color) => to.set([16, 8, 0].map((b) => ((color >> b) & 255) / 255));
  const makeMesh = (cols) => () => {
    const uvs = Array.from({ length: cols + 1 }, (_, i) => [i / cols, 0, i / cols, 1]).flat(), indices = Array.from({ length: cols }, (_, i) => [0, 1, 2, 1, 3, 2].map((n) => i * 2 + n)).flat();
    const geometry = new PIXI.MeshGeometry({ positions: new Float32Array(uvs.map((v) => v - 0.5)), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) });
    const ink = new PIXI.UniformGroup({ uKind: num(0), uK: num(0), uTime: num(0), uSeed: num(0), uAlpha: num(1), uAspect: num(1), uArc: num(1), uTail: num(1), uWide: num(100), uDeep: rgb(), uMain: rgb(), uHot: rgb() });
    const shader = new PIXI.Shader({ glProgram: program, resources: { uTexture: art.dot.source, uSampler: art.dot.source.style, ink } }), mesh = new PIXI.Mesh({ geometry, shader });
    mesh.ink = ink.uniforms; made.push([geometry, shader]);
    return mesh;
  };
  undo.push(() => { for (const [geometry, shader] of made) { geometry.destroy(); shader.destroy(); } });
  const mesh = (pool, layer, kind, { deep, color, hot, seed = rand(0, 40), alpha = 1 }) => {
    const s = take(pool, makeMesh(pool === 'khi' ? 1 : SEG));
    layer.addChild(s); Object.assign(s.ink, { uKind: KHI[kind], uK: 0, uTime: 0, uSeed: seed, uAlpha: alpha, uAspect: 1 }); paint(s.ink.uDeep, deep); paint(s.ink.uMain, color); paint(s.ink.uHot, hot);
    return s;
  };
  /**
   * Một hình khí. w, h: cỡ. follow: bám theo đạn tới khi đạn tắt. path(k, giây): trả { x, y, angle, size } để tự đi. at: {chat, color} lấy màu.
   * ground: nằm trên đất, dưới chân người, ép dẹt theo flat. arc: số độ của vết chém. guom: thanh kiếm lấy hình ở pic, dài khoảng 0,62 w; bury: phần mũi cắm trong đất, tail: 0 là không có vệt đuôi. grow: tới cuối đời to gấp mấy lần.
   */
  const khi = (kind, at, { x = at.x, y = at.y, w = 200, h = w, angle = 0, seconds = 0.5, follow, path, pic, bury = 0, tail = 1, ground = false, flat = ground ? 0.72 : 1, arc = 300, grow = 1, seed, alpha, color = at.color, deep = at.chat?.dam ?? 0x2b2b2b, hot = at.chat?.sang ?? 0xffffff } = {}) => {
    if (!program) { if (!ground) flash(x, y, color, Math.max(w, h) * 0.6, seconds, 0.5); return; }
    if (live.length >= quality().meshes * 3) return;
    const own = pic && picture(pic, false)?.list?.[0]; if (kind === 'guom' && !own) kind = 'kiem';
    const s = mesh('khi', ground ? soil : fx, kind, { deep, color, hot, seed, alpha });
    s.ink.uArc = own ? bury : arc / 360; s.ink.uTail = tail; s.ink.uWide = Math.max(w, 60); if (own) skin(s, own.source); s.ink.uAspect = w / h;
    const n = { s, own, x, y, w, h, angle, follow, path, flat, grow, t: 0, life: seconds }; live.push(n); lay(n, 0);
  };
  const skin = (s, source) => { s.shader.resources.uTexture = source; s.shader.resources.uSampler = source.style; };
  const lose = (n) => { if (n.own) skin(n.s, art.dot.source); give('khi', n.s); };
  const lay = (n, k) => {
    let { x, y, angle } = n, size = 1 + (n.grow - 1) * k;
    if (n.follow) { x = n.follow.x; y = n.follow.y; angle = n.follow.angle ?? angle; }
    if (n.path) { const p = n.path(k, n.t); x = p.x; y = p.y; angle = p.angle ?? angle; size *= p.size ?? 1; }
    if (n.flat !== 1) { n.s.setFromMatrix(new PIXI.Matrix().scale(n.w * size, n.h * size).rotate(angle).scale(1, n.flat).translate(x, y)); return; } // ép dẹt sau khi xoay
    n.s.position.set(x, y); n.s.rotation = angle; n.s.skew.set(0); n.s.scale.set(n.w * size, n.h * size);
  };

  /**
   * Rồng: đầu bám theo đạn, thân là đường đầu đã đi qua. Đạn trúng ai thì rồng quấn quanh người đó rồi lao vào tâm và gọi done(x, y). Không trúng ai thì tan.
   * head: hình cho dáng đầu, width: bề ngang thân, long: chiều dài thân, coil: giây quấn.
   */
  const rong = (thing, at, { head, width = 120, long = 430, size = 200, coil = 0.5, angle = 0, done } = {}) => {
    const pic = head && picture(head, false);
    if (!program || snakes.length >= 6) { if (done) snakes.push({ plain: true, thing, done }); return; }
    const color = { deep: at.chat.dam, color: at.color, hot: at.chat.sang }, body = mesh('khi_dai', fx, 'than', color), face = pic?.list ? mesh('khi', fx, 'dau', color) : null, x0 = thing.x, y0 = thing.y, path = [];
    if (face) skin(face, pic.list[0].source);
    for (let i = 0; i < 26; i++) { const k = i / 25, a = angle - k * 4.4; path.push([x0 - Math.cos(angle) * 10 + Math.sin(a) * 112 - Math.sin(angle) * 112, y0 + (-Math.cos(a) * 112 + Math.cos(angle) * 112) * 0.6]); } // lúc đầu thân cuộn quanh người ra chiêu
    snakes.push({ thing, body, face, path, width, long, size, coil, done, angle, x: x0, y: y0, tilt: angle, t: 0, step: 0, st: 0, tall: pic?.list ? pic.list[0].height / pic.list[0].width : 1 });
  };
  const crawl = (n, dt) => {
    n.t += dt; n.st += dt;
    const { thing } = n, px = n.x, py = n.y;
    if (n.step === 0) {
      if (thing.life > 0) { const sway = Math.sin(n.t * 17) * Math.min(1, n.t * 6) * n.width * 0.24; n.x = thing.x - Math.sin(n.angle) * sway; n.y = thing.y + Math.cos(n.angle) * sway; } else {
        const to = [...(thing.hit ?? [])].at(-1); n.to = to ? { x: to.x, y: to.y } : null; n.step = to ? 1 : 3; n.st = 0;
        if (to) { n.unit = to; n.vx = thing.vx; n.vy = thing.vy; n.side = Math.cos(n.angle) < -0.01 ? 1 : -1; n.from = Math.atan2((n.y - to.y) / 0.6, n.x - to.x); }
      }
    }
    if (n.step === 1) {
      if (!n.unit.gone) { n.to.x = n.unit.x; n.to.y = n.unit.y; }
      const k = Math.min(1, n.st / n.coil), a = n.from + Math.PI + (k * 7.4 - 0.5) * n.side, r = 128, soft = 1 - Math.exp(-dt * (7 + k * 9));
      n.vx += ((n.to.x + Math.cos(a) * r - n.x) * 13 - n.vx) * soft; n.vy += ((n.to.y + 20 + Math.sin(a) * r * 0.68 - k * 80 - n.y) * 13 - n.vy) * soft; n.x += n.vx * dt; n.y += n.vy * dt; // đuổi theo một điểm chạy vòng, nên lượn chứ không gãy góc
      if (k >= 1) { n.step = 2; n.st = 0; n.sx = n.x; n.sy = n.y; }
    } else if (n.step === 2) {
      const k = Math.min(1, n.st / 0.09); n.x = n.sx + (n.to.x - n.sx) * k; n.y = n.sy - Math.sin(k * 3.1416) * 40 + (n.to.y - n.sy) * k;
      if (k >= 1) { n.step = 3; n.st = 0; n.done?.(n.to.x, n.to.y); }
    }
    let have = 0; for (let q = 1; q < n.path.length && have < n.long; q++) have += Math.hypot(n.path[q][0] - n.path[q - 1][0], n.path[q][1] - n.path[q - 1][1]); // đường đi còn ngắn thì thân ngắn theo, đuôi không bị cụt
    const left = n.step === 3 ? 1 - n.st / 0.5 : 1;
    if (left <= 0) return false;
    if (n.x !== px || n.y !== py) { n.path.unshift([n.x, n.y]); const want = Math.atan2(n.y - py, n.x - px), off = Math.atan2(Math.sin(want - n.tilt), Math.cos(want - n.tilt)); n.tilt += off * Math.min(1, dt * 22); }
    // xếp các đốt cách đều dọc đường đã đi
    const v = n.body.geometry.positions, gap = n.long / SEG, pts = []; let i = 0, need = 0, total = 0;
    for (let q = 0; q < n.path.length - 1 && i <= SEG; q++) { const [ax, ay] = n.path[q], [bx, by] = n.path[q + 1], l = Math.hypot(bx - ax, by - ay); while (i <= SEG && need <= total + l) { const k = l ? (need - total) / l : 0; pts.push([ax + (bx - ax) * k, ay + (by - ay) * k]); i++; need += gap; } total += l; if (total > n.long + 60) n.path.length = Math.min(n.path.length, q + 3); }
    while (pts.length <= SEG) pts.push(pts.at(-1) ?? [n.x, n.y]);
    let nx = 0, ny = -1;
    for (let s = 0; s <= SEG; s++) { const p = pts[Math.max(0, s - 3)], q = pts[Math.min(SEG, s + 3)], dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy); if (l > 0.01) { nx = -dy / l; ny = dx / l; } const half = n.width, flip = Math.cos(n.angle) < -0.01 ? -1 : 1; v.set([pts[s][0] + nx * half * -flip, pts[s][1] + ny * half * -flip, pts[s][0] + nx * half * flip, pts[s][1] + ny * half * flip], s * 4); }
    n.body.geometry.getBuffer('aPosition').update(); n.body.position.set(0); n.body.rotation = 0; n.body.scale.set(1);
    Object.assign(n.body.ink, { uTime: n.t, uAspect: n.long / n.width / 2, uArc: Math.min(1.12, have / n.long), uTail: 1 - left });
    if (n.face) { const { face } = n, back = n.size * 0.07; face.position.set(n.x + Math.cos(n.tilt) * back, n.y + Math.sin(n.tilt) * back); face.rotation = n.tilt; face.skew.set(0); face.scale.set(n.size, n.size * n.tall * (Math.cos(n.tilt) < -0.01 ? -1 : 1)); Object.assign(face.ink, { uTime: n.t, uTail: 1 - left, uAlpha: Math.min(1, n.t * 9) }); }
    return true;
  };
  const drop = (n) => { if (n.plain) return; give('khi_dai', n.body); if (n.face) { skin(n.face, art.dot.source); give('khi', n.face); } };
  const draw = (dt) => {
    live = live.filter((n) => {
      const k = (n.t += dt) / n.life;
      if (k >= 1 || (n.follow && !(n.follow.life > 0))) { lose(n); return false; }
      n.s.ink.uK = k; n.s.ink.uTime = n.t; lay(n, k);
      return true;
    });
    const now = snakes; snakes = []; // done có thể gọi thêm rồng mới
    snakes = now.filter((n) => {
      if (n.plain) { if (n.thing.life > 0) return true; const to = [...(n.thing.hit ?? [])].at(-1); if (to) n.done(to.x, to.y); return false; }
      if (crawl(n, dt)) return true;
      drop(n); return false;
    }).concat(snakes);
  };
  const clear = () => { live.forEach(lose); snakes.forEach(drop); live = []; snakes = []; };
  return { api: { khi, rong }, draw, clear, count: () => live.length + snakes.length * 2, works: !!program };
}
