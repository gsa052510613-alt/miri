'use strict';
/* 도트 그림 공장. 인물, 무기, 지형, 배경을 픽셀 단위로 그려 캔버스로 돌려준다. 이미지 파일 없음. */
const TAU = Math.PI * 2;
/* 주인공. 얼굴은 언제나 갓 그늘에 묻혀 보이지 않는다 */
const PLAYER_LOOK = [
  { hero: 1, robe: '#77708f', trim: '#c4b8a8', hat: 'rag', scale: .94 },
  { hero: 1, robe: '#2f6377', trim: '#d8b070', hat: 'jeonrip' },
  { hero: 1, robe: '#2d5058', trim: '#d8b070', hat: 'jeonrip', armor: 1, beard: 3, hair: '#4b3a4c' },
  { hero: 1, robe: '#3a416e', trim: '#c9b27c', hat: 'jeonrip', armor: 1, beard: 4.5, hair: '#8d879e' },
  { hero: 1, robe: '#44345c', trim: '#c9b27c', hat: 'jeonrip', armor: 1, beard: 6.5, hair: '#e2dfee', bend: .07, fur: 1 },
  { hero: 1, robe: '#a9b4dc', trim: '#e6d9b8', hat: 'jeonrip', armor: 1, beard: 6.5, hair: '#ffffff', fur: 1 } // 광성 토벌: 다섯 나이가 한 몸에 선다
];
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const Pix = (() => {
  /* ───────── 색: 그늘은 보라로, 빛은 살구색으로 기운다 ───────── */
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mixA = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const u32 = a => (255 << 24 | a[2] << 16 | a[1] << 8 | a[0]) >>> 0, C = h => u32(hex(h));
  const ramp = (h, k = 1) => { const c = hex(h); return [u32(mixA(c, [38, 18, 58], .66 * k)), u32(mixA(c, [66, 34, 92], .36 * k)), u32(c), u32(mixA(c, [255, 222, 196], .4 * k))]; };
  const hash = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647 / 7 | 0); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
  const fbm = (x, y, s = 0) => noise(x, y, s) * .55 + noise(x * 2.1, y * 2.1, s + 1) * .28 + noise(x * 4.3, y * 4.3, s + 2) * .17;
  /* 다 쓴 도화지는 버리지 않고 접어 두었다가 되쓴다(fold). 수백 장을 한꺼번에 버리면 몇 초 뒤 브라우저가 그것을 치우느라 화면이 멎는다 */
  const spare = [], mk = (w, h) => { const c = spare.pop() || document.createElement('canvas'); c.width = w; c.height = h; if (c.tint) c.tint = null; return c; };

  /* ───────── 픽셀 버퍼 ───────── */
  class Buf {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
    set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
    /* c 가 배열이면 앞쪽 위에서 빛을 받는 4단 음영 */
    fill(x0, y0, x1, y1, test, c) {
      const w = x1 - x0 || 1, h = y1 - y0 || 1, arr = Array.isArray(c), fn = typeof c === 'function';
      for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (test(x + .5, y + .5)) {
        if (!arr) { this.set(x, y, fn ? c(x, y) : c); continue; }
        const t = (y + .5 - y0) / h * .62 + (1 - (x + .5 - x0) / w) * .38; this.set(x, y, c[t < .24 ? 3 : t < .58 ? 2 : t < .82 ? 1 : 0]);
      }
    }
    poly(p, c) {
      let a = 1e9, b = 1e9, e = -1e9, f = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); e = Math.max(e, p[i]); b = Math.min(b, p[i + 1]); f = Math.max(f, p[i + 1]); }
      this.fill(a, b, e, f, (x, y) => { let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > y !== p[j + 1] > y && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r; }, c);
    }
    ell(x, y, rx, ry, c) { this.fill(x - rx, y - ry, x + rx, y + ry, (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 <= 1, c); }
    box(x, y, w, h, c) { this.fill(x, y, x + w - .01, y + h - .01, () => true, c); }
    line(x0, y0, x1, y1, w, c) {
      const dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      if (w <= 1.2) { for (let i = 0; i <= n; i++) this.set(x0 + dx * i / n, y0 + dy * i / n, Array.isArray(c) ? c[2] : c); return; }
      const l = Math.hypot(dx, dy) || 1, a = -dy / l * w / 2, b = dx / l * w / 2; this.poly([x0 + a, y0 + b, x1 + a, y1 + b, x1 - a, y1 - b, x0 - a, y0 - b], c);
    }
    outline(c) { const s = this.d.slice(), w = this.w; for (let y = 0; y < this.h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!s[i] && (x && s[i - 1] || x < w - 1 && s[i + 1] || y && s[i - w] || y < this.h - 1 && s[i + w])) this.d[i] = c; } return this; }
    canvas(c) { const o = mk(this.w, this.h), x = o.getContext('2d'), m = x.createImageData(this.w, this.h), q = new Uint32Array(m.data.buffer); if (c === undefined) { q.set(this.d); o.tint = []; for (let i = 1; i < 40; i++) { const v = this.d[q.length * i / 40 + i * 7 % this.w | 0]; if (v) o.tint.push(v); } /* 이 그림의 색 몇 가지. 모래로 흩어질 때 쓴다(spring.js). 나중에 캔버스에서 되읽으면 화면이 멈칫한다 */ } else for (let i = 0; i < q.length; i++) q[i] = this.d[i] ? c : 0; x.putImageData(m, 0, 0); return o; }
  }
  const INK = C('#1c1026'), VOID = C('#0d0714'), IRON = ramp('#6d7390'), STEEL = ramp('#cfd8ea', .8), GOLD = ramp('#e0a648'), RED = ramp('#c8313c'), WOOD = ramp('#8a5348'), SKIN = ramp('#c98f74'), BOOT = ramp('#3a2a3c'), DARK = ramp('#3a3350');

  /* ───────── 인물: 머리가 큰 2.5등신 ───────── */
  const POSE = { idle: 4, run: 6, wind: 1, hit: 1, guard: 1, parry: 1, stag: 2, dodge: 1, recoil: 1, sweep: 1, mount: 1, mountb: 1, kneel: 2 };
  function man(L, pose, i) {
    const k = L.scale || 1, ride = L.horse ? 13 : 0, w = Math.ceil((L.horse ? 86 : 62) * k), h = Math.ceil((L.horse ? 66 : 50) * k), b = new Buf(w, h), ox = w / 2 | 0, oy = h - 4;
    const robe = ramp(L.robe), under = ramp(L.robe, 1.5), trim = ramp(L.trim), ph = i / 6 * TAU;
    let bob = 0, lean = L.bend || 0, f1 = [2.6, 0], f2 = [-2.6, 0], blow = 0;
    if (pose === 'idle') bob = i > 1 ? 1 : 0;
    else if (pose === 'run') { const s = Math.sin(ph), c = Math.cos(ph); f1 = [s * 5, Math.max(0, c) * 3]; f2 = [-s * 5, Math.max(0, -c) * 3]; bob = Math.abs(s) > .6 ? 1 : 0; lean += .16; blow = 1; }
    else if (pose === 'wind') { lean -= .2; f1 = [4, 0]; f2 = [-4, 0]; bob = 1; }
    else if (pose === 'hit') { lean += .36; f1 = [6, 0]; f2 = [-5, 0]; bob = 1; blow = 1; }
    else if (pose === 'guard') { lean -= .06; f1 = [4.5, 0]; f2 = [-4, 0]; bob = 2; }
    else if (pose === 'parry') { lean -= .3; f1 = [6, 0]; f2 = [-6, 0]; bob = 2; blow = 1.4; }
    else if (pose === 'stag') { lean += .4; bob = 3 + i; f1 = [4, 0]; f2 = [-3, 0]; }
    else if (pose === 'dodge') { lean += .75; f1 = [-3, 0]; f2 = [-7, 1]; bob = 4; blow = 1.6; }
    else if (pose === 'recoil') { lean -= .44; f1 = [7, 2]; f2 = [-6, 0]; bob = 1; blow = 1.5; }
    else if (pose === 'sweep') { lean -= .6; f1 = [13, 0]; f2 = [-3, 0]; bob = 7; blow = 1.7; }
    else if (pose === 'mount') { lean += .3; f1 = [6, 0]; f2 = [-6, 0]; bob = 4; blow = 1.1; }
    else if (pose === 'mountb') { lean -= .2; f1 = [6, 0]; f2 = [-6, 0]; bob = 4; blow = .7; }
    else if (pose === 'kneel') { lean += i ? .42 : .08; bob = 5 + i; } // 두 무릎을 꿇고 앉는다. 1 은 앞으로 숙인 것
    if (L.horse) { f1 = [2, 3]; f2 = [-1, 3]; bob = pose === 'run' ? i % 3 : bob ? 1 : 0; }
    const X = (x, y) => ox + (x + (y < -4 ? lean * (-y - 4) : 0)) * k, Y = y => oy - ride * k + y * k + (y < -4 ? bob : 0);
    const P = (p, c) => { const q = []; for (let n = 0; n < p.length; n += 2) q.push(X(p[n], p[n + 1]), Y(p[n + 1])); b.poly(q, c); };
    const E = (x, y, rx, ry, c) => b.ell(X(x, y), Y(y), rx * k, ry * k, c), Ln = (x, y, z, t, c, q = 1) => b.line(X(x, y), Y(y), X(z, t), Y(t), q * k, c);
    if (L.horse) horse(b, ox, oy, k, i, pose === 'run', trim);
    // 등 뒤로 날리는 붉은 천
    if (L.girl) { girl(b, L, X, Y, k, E, P, Ln, robe, trim, f1, f2, pose === 'run' ? ph : 0); return done(b, L, ox, oy); }
    const kid = L.kid; if (L.hero && !kid || L.cape) { const c = L.hero ? RED : ramp(L.cape), n = 7, len = L.hero ? 6 + blow * 9 : 5 + blow * 6, drop = (L.hero ? 9 : 11) * (1 - blow * .42), up = [], dn = []; for (let q = 0; q <= n; q++) { const s = q / n, wv = Math.sin(s * 5 - (pose === 'run' ? ph : i * 1.57)) * 1.6 * s; up.push(-2 - s * len, -14 + s * drop + wv); dn.unshift(-1 - s * len * .86, -11 + s * (drop + 2.5) + wv); } P([...up, ...dn], c); }
    if (L.fur) E(-3, -12, 4, 3, ramp('#a9a3bd'));
    // 다리와 장화
    if (pose === 'mount' || pose === 'mountb') for (const [h, n, t, c] of [[-1.5, [-4.5, -4], [-10, 1.6], 1], [1.8, [7.5, -5], [5.5, 3], 0]]) { const r = c ? ramp('#5d556e', 1.3) : ramp('#7a7189'); b.line(X(h, -4), Y(-5), X(n[0], 0), Y(n[1]), 3.4 * k, r); b.line(X(n[0], 0), Y(n[1]), X(t[0], 0), Y(t[1] - 2), 3 * k, r); b.box(X(t[0], 0) - 1.6 * k, Y(t[1] - 2.4), 4.4 * k, 2.4 * k, BOOT); } // 올라탄 다리: 앞은 세우고 뒤는 무릎을 꿇는다
    else if (pose === 'kneel') { const r = ramp(L.legs || '#7a7189'); b.box(X(-8.4, 0), Y(-3), 4 * k, 3 * k, L.shoe ? ramp(L.shoe) : BOOT); b.line(X(-5.6, 0), Y(-2.2), X(5, 0), Y(-2.2), 4.4 * k, r); b.ell(X(4.8, 0), Y(-2.4), 2.4 * k, 2.3 * k, r); }
    else for (const [f, c] of [[f2, 1], [f1, 0]]) { const r = ramp(L.legs || (c ? '#5d556e' : '#7a7189'), c ? 1.3 : 1); b.line(X(f[0] > 0 ? 1.8 : -1.8, -4), Y(kid ? -7 : -5), X(f[0], 0), Y(-f[1] - 2), (kid === 2 ? 3.8 : 3) * k, r); if (kid === 2) b.line(X(f[0], 0), Y(-f[1] - 4), X(f[0], 0), Y(-f[1] - 2), 2.6 * k, ramp(L.trim)); b.box(X(f[0], 0) - 1.6 * k, Y(-f[1] - 2.6), 4.4 * k, 2.6 * k, L.shoe ? ramp(L.shoe) : BOOT); }
    // 도포
    if (kid) coat(b, L, X, Y, k, P, Ln, robe, under, trim); else { P([-4, -14, 4.2, -14, 5, -9, 6.6 + Math.abs(f1[0]) * .22, -3, -6.4 - Math.abs(f2[0]) * .22, -3, -4.8, -9], robe);
    P([1.4, -14, 2.8, -14, 4.6, -3, 2.6, -3], under); Ln(-4.6, -9, 5, -9, trim[2], 1.6);
    for (const x of [-4, -1.4]) Ln(x * .8, -7, x * 1.2, -3.4, robe[1]); }
    if (L.armor) { P([-4.2, -13.6, 4.4, -13.6, 4.8, -10, -4.6, -10], IRON); for (let q = -3; q < 5; q += 2) b.set(X(q, -11), Y(-11), GOLD[3]); E(-4.2, -12.4, 2.7, 2.3, IRON); E(4.4, -12.4, 2.4, 2.1, IRON); Ln(-6, -11, -2.6, -11, GOLD[2]); for (let q = -4; q < 6; q += 3) b.set(X(q, -5.5), Y(-5.5), GOLD[2]); }
    if (L.hero && !kid) E(.3, -13.6, 5, 1.9, RED);
    head(b, L, X, Y, k, E, P, Ln, robe, trim);
    return done(b, L, ox, oy);
  }
  /* 모래(sand)를 뒤집어쓴 사람은 옷과 얼굴에 흙먼지가 점점이 앉는다 */
  const done = (b, L, ox, oy) => { if (L.sand) { const c = [C('#d8bf8a'), C('#b89a66')]; for (let i = 0; i < b.d.length; i++) if (b.d[i] && hash(i % b.w, i / b.w | 0, 61) < .13) b.d[i] = c[i & 1]; } b.outline(INK); return { b, ox, oy }; };
  /* 치마저고리를 입은 사람. 앞을 보고 땋은 머리를 등 뒤로 내렸다. shade 면 눈과 코가 그늘에 가려지고 턱으로 내려오며 살빛이 돌아온다(연인) */
  function girl(b, L, X, Y, k, E, P, Ln, robe, trim, f1, f2, ph) {
    const S = ramp(L.skirt), H = ramp(L.hair || '#2c2636'), w = Math.abs(f1[0]) * .34, sw = Math.sin(ph) * .8;
    Ln(-3.4, -17, -6, -11.6, H, 3); Ln(-6, -11.6, -6.4 - sw * .6, -6.4, H[1], 2.4); Ln(-6.4 - sw * .6, -6.6, -7 - sw, -3.4, ramp(L.ribbon || '#8f86a8')[2], 2.4);
    for (const f of [f2, f1]) b.box(X(f[0] * .7, 0) - 1.4 * k, Y(-f[1] * .5 - 2.2), 3.8 * k, 2.2 * k, ramp(L.shoe || '#e6d8c2'));
    P([-3.4, -10.6, 3.8, -10.6, 5.6 + w, -5.4, 6.6 + w, -1.8, -6.2 - w, -1.8, -5.2 - w, -5.4], S); for (const [x, q] of [[-2.2, 1], [.2, 0], [2.4, 1]]) Ln(x, -10, x * 1.9 + sw * .5, -2.4, S[q]); Ln(1.4, -9.6, 3.2 + w * .5, -2.6, S[3]);
    P([-4, -14.2, 4.2, -14.2, 5, -9.8, -4.6, -9.8], robe); Ln(-3.6, -13, -4.8, -9.4, robe[1], 2); Ln(-.4, -14.2, 2.8, -11.4, C('#ffffff'), 1.3); Ln(2.8, -11.4, 2.2, -6.6, trim[2], 1.3); Ln(3.2, -11.4, 4.2, -7.6, trim[3], 1.2);
    E(1, -18, 5, 4.7, L.shade ? veil(Y, k, -.16, DUSKY) : SKIN); if (L.shade) b.set(X(3.9, -14.9), Y(-14.9), C('#8a4048')); else { for (const x of [2.6, 5]) b.box(X(x, -18), Y(-18.2), Math.max(1, k), Math.max(1.6, 1.8 * k), INK); b.set(X(1.6, -15.8), Y(-15.8), C('#e08a80')); b.set(X(5.6, -15.8), Y(-15.8), C('#e08a80')); b.set(X(3.9, -14.9), Y(-14.9), C('#b0504e')); }
    P([-4.6, -14.6, -5.2, -19.8, -3.2, -22.8, 1.2, -23.9, 5, -22.4, 6.6, -18.8, 5.8, -17.6, 4.4, -20.4, 1.8, -21, -.8, -19.4, -2.2, -15], H); Ln(-2.4, -21.4, 1.6, -22.6, H[3]);
  }
  /* 캠페인의 짧은 웃옷. kid 1: 교복, 2: 기운 베옷 */
  function coat(b, L, X, Y, k, P, Ln, robe, under, trim) {
    P([-4.2, -14, 4.4, -14, 5.2, -9.4, 5.2, -5.8, -5.2, -5.8, -5.2, -9.4], robe); Ln(-3.4, -12.6, -4.4, -7, robe[1], 2);
    if (L.kid === 1) { P([.4, -14.4, 3.9, -14.4, 2.5, -9.4], ramp('#e4ddd0', .7)); Ln(2.3, -13.6, 2.4, -10.2, RED[1], 1.3); Ln(.2, -14, 2.4, -9, under[1]); b.set(X(1.6, -7.4), Y(-7.4), GOLD[2]); return; }
    if (L.kid === 3) { P([-4.4, -14, 4.6, -14, 5.8, -8.6, 6.2, -3.6, -6, -3.6, -5.4, -8.6], robe); Ln(-3.4, -12.6, -4.6, -6.6, robe[1], 2); P([-4.2, -14, -.8, -14, 1.2, -9, 1.4, -5.4, -5.2, -5.4, -5, -9], trim); P([4.4, -14, 2.8, -14, 3.6, -9, 3.8, -5.4, 5.6, -5.4, 5.2, -9], trim); Ln(-.6, -14.2, 2.6, -10, C('#fffaf0'), 1.5); Ln(1.8, -9.6, 3.6, -5, robe[3], 1.4); return; } // 스무 살 무렵: 배자를 덧입고 품이 길다
    Ln(-.6, -14.2, 3.4, -9.6, trim[3], 1.6); Ln(4.2, -14, 2.8, -11, trim[2], 1.4); Ln(3, -9.8, 4, -6.4, trim[1], 1.2); Ln(-5, -7.6, 5.2, -7.6, trim[1], 1.5); b.box(X(-2.6, -10), Y(-10.4), 2.4 * k, 2 * k, under[2]); b.box(X(-2, -6.6), Y(-6.6), 2 * k, 1.2 * k, robe[3]);
  }
  /* 얼굴에 진 그늘. 눈에서 코까지는 짙고, 턱으로 내려오며 살빛이 돌아온다. deep 이 클수록 그늘이 아래로 내려온다. tone 은 짙은 데서 옅은 데로 가는 여섯 빛깔 */
  const veil = (Y, k, deep, tone = [VOID, ...GLOOM, ...SKIN]) => (x, y) => { const v = (y + .5 - Y(-17.8)) / (4.6 * k) - deep; return tone[v < .16 ? 0 : v < .4 ? 1 : v < .62 ? 2 : v < .84 ? 3 : v < 1.25 ? 4 : 5]; };
  const DUSKY = ['#472a3a', '#5c3842', '#7c4d50', '#a06a60', '#bd8470', '#c98f74'].map(h => C(h)); // 연인의 얼굴에 지는 옅은 그늘
  /* 앞머리가 눈을 가린다. 캠페인에서도 주인공의 눈은 보이지 않는다. kid 2 는 등 뒤로 머리를 땋아 내렸다 */
  function bangs(b, L, X, Y, k, E, P, Ln, hair) {
    if (L.kid === 2) { Ln(-3.6, -17.6, -6.2, -12.4, hair, 2.6); Ln(-6.2, -12.4, -6.6, -8.6, hair[1], 2); Ln(-6.5, -9.4, -7.2, -6.6, ramp('#8a3040')[2], 1.8); }
    const deep = (L.hat ? .3 : 0) - (L.soft || 0) * .45 + (L.gloom || 0) * .24; /* gloom 1~3 은 그늘을 더 짙게 내린다 */ // soft 1, 2 는 그늘을 그만큼 걷는다
    E(1.2, -17.8, 5, 4.6, veil(Y, k, deep)); if (L.soft > 1) for (const x of [2.6, 5]) b.box(X(x, -17), Y(-17), Math.max(1, k), Math.max(1.2, 1.4 * k), C('#5a3038')); P([-4.9, -15.6, -5.4, -20.4, -3, -23.2, 1.6, -24, 5.4, -22.4, 7, -18.8, 6.4, -16.6, 5.2, -17.9, 4.2, -16.1, 2.8, -17.7, 1.5, -15.9, .2, -17.5, -1.4, -15.2, -3, -14.4], hair); Ln(-2.2, -21.8, 1.8, -22.8, hair[3]); if (L.kid === 1) Ln(.4, -23.4, 2.4, -26, hair[2], 1.4); else Ln(-4.4, -20.6, 6.2, -20.8, ramp(L.kid === 3 ? '#e8dcc4' : L.trim)[3], 1.5); if (L.kid === 3 && !L.hat) { E(-.4, -24.4, 2, 2, hair); Ln(-2.2, -23.4, 1.6, -23.6, hair[3]); }
    const G2 = C('#d5d8e2'); [[-3.6, -19, -4.3, -15.8], [-2.6, -22.6, -1, -23.4], [3.4, -21.4, 4.2, -18], [.2, -21, .4, -18.4], [-1.6, -20, -1.8, -16.8], [5.4, -20.4, 6, -18]].slice(0, (L.gray || 0) * 2).forEach(q => Ln(...q, G2)); // 새치
  }
  /* 삿갓: 어깨까지 덮는 넓은 고깔. 챙 밑은 짙은 그늘이다 */
  function satgat(P, Ln, torn) {
    const r = ramp('#c9a468'); P([1, -29.4, 4.6, -25.4, 14.4, -18.4, 8, -17, -5.4, -17, -12.4, -18.4, -2.6, -25.4], r); for (const x of [-9, -5, -1.2, 3.2, 7.2, 11.2]) Ln(1, -28.6, x, -17.8, r[1]);
    Ln(-6.6, -21.4, 8.8, -21.4, r[3]); Ln(-11.6, -17.9, 13.6, -17.9, r[0], 1.3); Ln(0, -29.6, 2, -29.6, r[0], 1.4);
    if (torn) { const k = C('#4a3436'), s = C('#e2c48c'); for (const [a, e, f, g] of [[-8.6, -20.4, -7.2, -18], [5.4, -22.6, 6.8, -19.8], [10.4, -20, 11, -18.2], [-1.2, -26, -.2, -24]]) Ln(a, e, f, g, k, 1.4); for (const [a, e, f, g] of [[-12, -18, -14.4, -15.6], [-10, -17.4, -11, -14.8], [13.6, -18, 15.6, -15], [9.4, -17, 10.2, -14.6], [3, -29.4, 5, -31]]) Ln(a, e, f, g, s); } // 50대의 삿갓은 해지고 지푸라기가 비어져 나온다
  }
  const GLOOM = ['#1d0f1e', '#46263a'].map(h => C(h));
  /* 갓 그늘에 가린 얼굴이 총구의 불빛에만 드러난다. 빛은 아래에서 올라온다 */
  const GLOWF = ['#ffe0a8', '#f58f56', '#b03c3c', '#521a2a'].map(h => C(h));
  function face(b, X, Y, k, E, Ln) {
    E(2.4, -16.9, 3.9, 3.5, GLOWF); Ln(1.6, -18.9, 6.2, -18.9, VOID, 1.4); for (const x of [2.5, 5.1]) b.box(X(x, -17.8), Y(-18), Math.max(1, 1.3 * k), Math.max(1, 1.1 * k), C('#fff6d8'));
    b.set(X(4.3, -16.6), Y(-16.6), GLOWF[0]); Ln(2.6, -14.9, 5, -14.9, GLOWF[2]);
  }
  function head(b, L, X, Y, k, E, P, Ln, robe, trim) {
    const hair = ramp(L.lit ? '#d98a62' : L.hair || '#2c1f30');
    if (L.kid) { bangs(b, L, X, Y, k, E, P, Ln, hair); if (L.beard) { const n = L.beard; P([-1, -15.8, 5.8, -15.8, 5, -14, 3.6, -14.8 + n, 1.6, -14.6 + n * .8, 0, -14], hair); if (L.gray > 1) { Ln(1.4, -14.6, 1.8, -14.6 + n * .6, C('#d5d8e2')); Ln(3.8, -14.8, 3.6, -15 + n * .7, C('#d5d8e2')); } } if (L.hat !== 'jeonrip') { if (L.hat === 'satgat') satgat(P, Ln, L.torn); return; } } else
    if (L.hero || L.shade) { E(1, -18, 5.4, 4.9, VOID); if (L.lit) face(b, X, Y, k, E, Ln); }
    else { E(1, -18, 5.2, 4.7, SKIN); P([-4.4, -19.4, 6.4, -19.4, 6.2, -21.5, -4, -22], ramp('#8f5a58')); for (const x of [2.4, 5]) { b.box(X(x, -18), Y(-18.4), Math.max(1, k), Math.max(1.6, 1.9 * k), INK); } Ln(1.6, -19.6, 6, -19.2, INK); }
    if (L.beard) { const n = L.beard; P([-1, -15.8, 5.8, -15.8, 5, -14, 3.6, -14.8 + n, 1.6, -14.6 + n * .8, 0, -14], hair); }
    switch (L.hat) {
      case 'satgat': satgat(P, Ln, L.torn); break;
      case 'jeonrip': P([-3.4, -20.6, -2.8, -25, -1, -26.8, 3, -26.8, 4.8, -25, 5.4, -20.6], DARK); Ln(-3.2, -21.8, 5.4, -21.8, RED[2], 1.6); E(1, -20.2, 10, 1.9, DARK); Ln(-7, -21, 8.6, -21, DARK[3]); b.line(X(-1, -27), Y(-27), X(-5.5, -30), Y(-30), 2 * k, RED); b.line(X(-5.5, -30), Y(-30), X(-9.5, -27.6), Y(-27.6), 1.6 * k, RED); b.box(X(.6, -27.4), Y(-28), 1.6 * k, 1.6 * k, GOLD[3]); break;
      case 'rag': { const r = ramp('#a7946f'); P([1, -27.5, 10.4, -19.6, 5, -18.9, -3, -18.9, -8.4, -19.6], r); for (const x of [-5, -1.5, 3, 6.6]) Ln(1, -27, x, -19.4, r[1]); Ln(-8.4, -19.3, 10.4, -19.3, r[0]); break; }
      case 'band': E(.6, -21, 5, 3, hair); E(0, -25, 1.9, 1.9, hair); Ln(-4.6, -20.4, 6, -20.4, trim[2], 1.8); Ln(-4.6, -20, -9, -18.4, trim[2], 1.4); Ln(-4.6, -19.6, -8, -16, trim[1], 1.2); break;
      case 'jingasa': P([1, -26, 9, -19.8, -7, -19.8], ramp('#403a5c')); Ln(-7, -20, 9, -20, DARK[0]); E(2.6, -22.6, 1.4, 1.2, trim); break;
      case 'manchu': P([-3.6, -21, -1, -26, 1, -27.4, 3, -26, 5.4, -21], trim); E(1, -20.8, 6.6, 2.1, ramp('#5b3a3c')); b.box(X(.4, -28), Y(-28.6), 1.8 * k, 1.8 * k, RED[2]); b.line(X(0, -27.4), Y(-27.4), X(-6, -24.5), Y(-24.5), 1.6 * k, RED); break;
      case 'kabuto': P([-4.8, -19.6, -4, -24, 0, -26.4, 3, -26, 6.2, -23, 6.6, -19.6], IRON); P([-4.8, -20, -7.6, -14.6, -3.4, -15.6, -2.6, -19.6], robe); b.line(X(4, -23), Y(-23), X(8.4, -30), Y(-30), 2 * k, GOLD); b.line(X(1, -24), Y(-24), X(-2.6, -31), Y(-31), 2 * k, GOLD); P([1.6, -17.4, 6.8, -17.4, 6, -14, 2, -14.4], ramp('#a82a34')); break;
      case 'helm': P([-4.6, -19.6, -3.8, -23.6, 0, -26.6, 1, -30, 2, -26.6, 5.6, -23.6, 6.4, -19.6], IRON); Ln(-4.6, -20, 6.4, -20, GOLD[2], 1.8); P([-4.6, -20, -7, -13.8, -3, -14.6, -2.4, -19], robe); b.line(X(1, -30), Y(-30), X(-4.6, -32), Y(-32), 2.2 * k, RED); b.line(X(-4.6, -32), Y(-32), X(-8, -28), Y(-28), 1.7 * k, RED); break;
    }
  }
  function horse(b, ox, oy, k, i, run, cloth) {
    const H = ramp('#6d4048'), M = ramp('#33213c'), t = i / 6 * TAU, X = x => ox + x * k, Y = y => oy + y * k, bob = run ? Math.sin(t) * 1.3 : 0;
    b.line(X(-14), Y(-15), X(-21 - (run ? 3 : 0)), Y(-8 - (run ? 5 : 0)), 3.6 * k, M);
    for (const [x, q, c] of [[-10, 0, 1], [10, .8, 1], [-12, 3, 0], [8, 3.8, 0]]) { const s = run ? Math.sin(t + q) * 6 : 0, l = run ? Math.max(0, Math.cos(t + q)) * 3 : 0; b.line(X(x), Y(-10), X(x + s), Y(-l - 2), 3.4 * k, c ? H[0] : H); b.box(X(x + s) - 2 * k, Y(-l - 2.4), 4 * k, 2.4 * k, M[0]); }
    b.ell(X(0), Y(-13 + bob), 15.5 * k, 6 * k, H); b.poly([X(9), Y(-16 + bob), X(17), Y(-27 + bob), X(22), Y(-25 + bob), X(15), Y(-10 + bob)], H); b.poly([X(16), Y(-29 + bob), X(21), Y(-29 + bob), X(29), Y(-21 + bob), X(27), Y(-18 + bob), X(18), Y(-22 + bob)], H);
    b.line(X(17), Y(-29 + bob), X(10), Y(-17 + bob), 3 * k, M); b.line(X(18), Y(-29 + bob), X(18), Y(-32 + bob), 1.6 * k, H); b.box(X(21), Y(-26 + bob), 1.6 * k, 1.6 * k, INK); b.line(X(20), Y(-28 + bob), X(25), Y(-19 + bob), 1, cloth[2]);
    b.poly([X(-6), Y(-19 + bob), X(6), Y(-19 + bob), X(8), Y(-9 + bob), X(-8), Y(-9 + bob)], cloth); b.line(X(-8), Y(-9.6 + bob), X(8), Y(-9.6 + bob), 1.6 * k, RED[2]);
  }
  /* 주인을 잃고 달아나는 빈 말. i 는 달리는 걸음 0..5 */
  const steed = (i, k, trim) => memo('steed' + i + k + trim, () => { const w = Math.ceil(86 * k), h = Math.ceil(60 * k), b = new Buf(w, h), ox = w / 2 | 0, oy = h - 4; horse(b, ox, oy, k, i, true, ramp(trim)); b.outline(INK); return { img: b.canvas(), ox, oy }; });
  /* 그림 보관함. n 은 마지막으로 쓰인 장면의 차례(turn), slow 는 그리는 데 오래 걸린 것.
     넘치면 지난 장면에서도 안 쓴 것을 골라, 금방 다시 그릴 수 있는 것부터 한 장에 몇 개씩 비운다(clear 가 고르고 sweep 이 비운다) */
  const cache = new Map(), CAP = 2600, KEEP = 1700; let turn = 0, worn = [];
  const memo = (k, f) => { let e = cache.get(k); if (e) e.n = turn; else { const t = performance.now(), v = f(); cache.set(k, e = { v, n: turn, slow: performance.now() - t > 2 ? 1 : 0 }); const c = v && (v.img || v); if (c instanceof HTMLCanvasElement) c.held = (c.held || 0) + 1; } return e.v; };
  const clear = () => { turn++; worn = cache.size > CAP ? [...cache].filter(q => q[1].n < turn - 1).sort((a, b) => a[1].slow - b[1].slow || a[1].n - b[1].n).slice(0, cache.size - KEEP).reverse() : []; };
  const fold = c => { if (c instanceof HTMLCanvasElement && !c.isConnected && spare.length < 4000) { c.width = c.height = 0; spare.push(c); } };
  const sweep = () => { for (let i = 0; i < 5 && worn.length; i++) { const [k, e] = worn.pop(), v = e.v; if (e.n >= turn - 1 || cache.get(k) !== e) continue; cache.delete(k); const c = v && (v.img || v); if (!(c instanceof HTMLCanvasElement) || --c.held > 0) continue; /* 다른 이름으로도 쓰이는 그림은 그대로 둔다 */ fold(c); for (const s of ['white', 'dark']) { const d = Object.getOwnPropertyDescriptor(v, s); if (d && d.value) fold(d.value); } } };
  /* 땅은 만드는 데 오래 걸려 따로 붙들어 둔다. 여섯까지만 */
  const lands = new Map(), land = (k, f) => { let v = lands.get(k); if (v) lands.delete(k); else v = f(); lands.set(k, v); if (lands.size > 6) lands.delete(lands.keys().next().value); return v; };
  /* 오래 걸리는 그림(땅과 하늘)은 몇 줄씩 그리고 쉬는 제너레이터로 만든다. finish 는 그 자리에서 끝내고, ahead 는 부를 때마다 조금씩 나아가다 다 되면 참을 준다.
     장면이 바뀌는 한 장에서 통째로 그리면 게임이 멈춘 듯 보이므로, 다음 장면의 것은 앞 장면에서 ahead 로 미리 그려 둔다 */
  const backs = new Map(), finish = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } }, ahead = (has, g, keep) => () => { if (has()) return true; const r = g.next(); if (r.done) keep(r.value); return r.done; };
  const landAhead = (k, g) => ahead(() => lands.has(k), g, v => land(k, () => v)), backAhead = st => ahead(() => backs.has(st), skyline(st), v => backs.set(st, v));
  /* 한 색으로 칠한 그림자 그림. 처음 쓸 때 한 번만 만든다 */
  const flatOf = (o, k, col) => Object.defineProperty(o, k, { configurable: true, enumerable: true, get() { const n = mk(o.img.width, o.img.height), g = n.getContext('2d'); g.drawImage(o.img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, n.width, n.height); Object.defineProperty(o, k, { value: n, configurable: true, enumerable: true, writable: true }); return n; } });
  const lookKey = L => L.key || Object.defineProperty(L, 'key', { value: JSON.stringify([L.robe, L.trim, L.hat, L.armor, L.beard, L.scale, L.horse, L.bend, L.hero, L.fur, L.hair, L.cape, L.lit, L.kid, L.legs, L.shoe, L.shade, L.soft, L.girl, L.skirt, L.sand, L.gray, L.gloom]) }).key;
  /* 한 장면: 본 그림, 흰 번쩍임, 그림자 */
  function body(L, pose, i) { if (L.rig) return L.rig === 'oni' ? Oni.body(pose, i) : Sir.body(pose, i); i = Math.floor(i) % POSE[pose]; return memo(lookKey(L) + pose + i, () => { const m = man(L, pose, i); return flatOf(flatOf({ img: m.b.canvas(), ox: m.ox, oy: m.oy }, 'white', '#ffffff'), 'dark', '#120a1e'); }); }

  /* ───────── 무기: 각도마다 새로 찍어 회전해도 뭉개지지 않는다 ───────── */
  const gun = (A, B) => { A = ramp(A); B = ramp(B); const W = ramp('#6b2a30'), R = ramp('#b82c3e'); return (l, p) => { l(-11, 0, 4, 0, 2.8, W); l(-11.4, 0, -9.4, 0, 3.4, GOLD); p([3, -2.6, 14, -2.6, 14, 2.8, 3, 2.8], A); p([13, -2.6, 19, -2.7, 24, -4, 24, 4.2, 19, 2.9, 13, 2.8], B); for (const u of [5, 9.6, 14.2]) l(u, -3.6, u, 3.8, 1.8, R); l(23.6, -4.4, 23.6, 4.6, 1.9, GOLD); }; };
  const WEAP = {
    hwando(l, p) { l(-6, 0, 1, 0, 2.4, ramp('#2c7a72')); l(1.6, -2.6, 1.6, 2.6, 1.8, GOLD); p([3, -1.2, 14, -1.6, 20, -3, 23, -4.6, 21, -1, 14, 1.2, 3, 1.4], STEEL); l(4, .4, 18, -.6, 1, STEEL[3]); },
    katana(l, p) { l(-6, 0, 1, 0, 2.4, DARK); l(1.6, -2.2, 1.6, 2.2, 1.8, GOLD); p([3, -1.2, 14, -1.5, 22, -3.4, 24, -4.6, 21.5, -1, 14, 1, 3, 1.2], STEEL); l(4, .2, 19, -.9, 1, STEEL[3]); },
    nodachi(l, p) { l(-9, 0, 1, 0, 2.4, ramp('#8a2030')); for (const u of [-7, -4.4, -1.8]) l(u, -.8, u + 1, .8, 1, GOLD[3]); l(-9.6, 0, -8.4, 0, 2.8, GOLD); l(1.8, -2.9, 1.8, 2.9, 2, GOLD); p([3, -1.4, 16, -1.9, 25, -3.6, 31, -6.8, 28.6, -1.8, 18, 1.2, 3, 1.5], STEEL); l(4, .4, 24, -1.4, 1, STEEL[3]); },
    cheolpyeon(l, p) { l(-7, 0, 2, 0, 2.6, ramp('#8a2c3a')); l(2.4, -3.2, 2.4, 3.2, 2.2, GOLD); p([4, -2, 12, -2.6, 24, -3, 26.5, 0, 24, 3.2, 12, 2.8, 4, 2.2], ramp('#4b4a63')); for (let u = 7; u < 25; u += 4) l(u, -3.4, u, 3.6, 1.7, GOLD); },
    chongtong: gun('#453d52', '#4e4058'), chongtong1: gun('#57384a', '#a83238'), chongtong2: gun('#8c3038', '#ff8a4a'), // 쏠수록 총열이 달아오른다
    musket(l, p) { l(-9, 1, 6, 1, 3, WOOD); l(4, 0, 24, 0, 2, IRON); l(4, 2, 16, 2, 1, WOOD[1]); l(6, -2, 7, -2, 1.6, GOLD); },
    woldo(l, p) { l(-17, 0, 19, 0, 2, ramp('#8a2c3a')); l(18, -2.4, 18, 2.4, 2.2, GOLD); p([19, -1.6, 27, -2, 34, -7.6, 35.5, -8, 34, -1, 29, 3.4, 24, 4.6, 25, 2.4, 19, 1.8], STEEL); l(21, 0, 32, -4, 1, STEEL[3]); l(17, 2, 13, 5.6, 1.8, RED); },
    glaive(l, p) { l(-17, 0, 19, 0, 2, DARK); l(18, -2.4, 18, 2.4, 2.2, GOLD); p([19, -1.6, 27, -2, 34, -7.6, 35.5, -8, 34, -1, 29, 3.4, 24, 4.6, 25, 2.4, 19, 1.8], STEEL); l(21, 0, 32, -4, 1, STEEL[3]); l(17, 2, 13, 5.6, 1.8, ramp('#3f64a8')); },
    spear(l, p) { l(-16, 0, 22, 0, 1.8, WOOD); p([22, -2.2, 25, -2, 31, 0, 25, 2.2, 22, 2], STEEL); l(21, -2, 18, 3.4, 2, RED); l(21, 2, 17, 0, 1.6, RED); },
    axe(l, p) { l(-19, 0, 21, 0, 2.6, WOOD); l(-19, 0, -16, 0, 3.4, GOLD); l(10, 0, 13, 0, 3.2, GOLD); p([14, -2, 16, -7, 20, -13, 27, -13.6, 31.5, -8, 33, 0, 31.5, 7, 28, 11, 25, 5, 20, 2.4, 14, 2], STEEL); l(28, -11, 31.4, -2, 1.2, STEEL[3]); p([14, 2, 20, 2, 17.6, 8, 15, 5], IRON); l(12, 2, 8, 6.4, 1.8, RED); }, // 후금 선봉장의 큰 도끼
    mace(l, p, e) { l(-7, 0, 14, 0, 2.4, WOOD); for (const [u, v] of [[17, -6], [23, -3], [23, 3], [17, 6], [12, -4], [12, 4]]) l(17, 0, u, v, 1.8, STEEL); e(17, 0, 4.2, IRON); },
    bomb(l, p, e) { l(5, -3, 8, -7, 1, WOOD[3]); e(4, 0, 3.6, DARK); l(8, -7, 9, -8, 1.6, GOLD); },
    gakgung(l, p) { const R = ramp('#e8dabb', .8), H = ramp('#fbf3df', .5); l(3.6, -10, 3.4, -3, 2.4, R); l(3.4, 3, 3.6, 10, 2.4, R); l(1.4, -14.5, 3.8, -9.6, 2.2, H); l(3.8, 9.6, 1.4, 14.5, 2.2, H); l(2.6, -3.2, 2.6, 3.2, 3, ramp('#6a4a46')); l(2, -8, 5, -8, 1.4, RED); l(2, 8, 5, 8, 1.4, RED); }, // 뿔과 자작나무 껍질을 댄 쌀빛 활
    nat(l, p) { const H = ramp('#b9854f'); l(-10, 0, 10.6, 0, 2.8, H); l(-10.4, 0, -8.4, 0, 3.6, ramp('#8a5636')); l(9.2, -2.2, 9.2, 2.2, 2, IRON); p([10, 2.4, 14.6, 2.2, 18.4, -1, 20.4, -6.4, 20, -12.6, 16.8, -18.4, 12.4, -21.6, 15.4, -16.4, 16.2, -11.4, 15.4, -6.6, 13.2, -3, 10, -1.6], STEEL); l(16, .6, 19, -4.4, 1, STEEL[3]); l(19, -4.4, 18.8, -12, 1, STEEL[3]); l(13.8, -3.6, 15.8, -8.4, 1, STEEL[0]); }, // 낫: 나무 자루 끝에서 ㄱ자로 꺾여 휘어 드는 은빛 날. 캠페인의 마을에서 처음 쥔다
    bow(l) { l(0, -13, 4, -8, 2, WOOD); l(4, -8, 4, 8, 2.2, WOOD); l(4, 8, 0, 13, 2, WOOD); }
  };
  const TIP = { hwando: 22, katana: 23, cheolpyeon: 25, chongtong: 24, chongtong1: 24, chongtong2: 24, musket: 25, woldo: 33, glaive: 33, axe: 32, spear: 30, mace: 21, bomb: 6, gakgung: 5, bow: 5, nat: 18 };
  /* a 화면 각도, l 원근으로 짧아진 비율, f 날 방향, k 크기 */
  function weapon(kind, a, l, f, k = 1) {
    const N = 56, qa = Math.round(a / TAU * N), ql = Math.max(2, Math.round(l * 6)), key = kind + (qa % N + N) % N + '_' + ql + (f < 0 ? 'm' : '') + k;
    return memo(key, () => { const s = Math.ceil(84 * k), b = new Buf(s, s), c = s / 2, t = qa / N * TAU, co = Math.cos(t), si = Math.sin(t), q = ql / 6, T = (u, v) => { u *= q * k; v *= f * k; return [c + co * u - si * v, c + si * u + co * v]; };
      WEAP[kind]((u, v, m, n, w, r) => b.line(...T(u, v), ...T(m, n), w * (w > 1.2 ? k : 1), r), (p, r) => { const o = []; for (let i = 0; i < p.length; i += 2) o.push(...T(p[i], p[i + 1])); b.poly(o, r); }, (u, v, r, z) => b.ell(...T(u, v), r * k, r * k, z)); b.outline(INK); return flatOf({ img: b.canvas(), c }, 'white', '#fff2c0'); });
  }

  /* ───────── 자연물 ───────── */
  function leaves(b, cx, cy, rx, ry, R, r, dens = 1) {
    b.fill(cx - rx - 3, cy - ry - 3, cx + rx + 3, cy + ry + 3, (x, y) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); return d < .86 + hash(x >> 1, y >> 1, cx) * .3; }, R[0]);
    const n = rx * ry * .32 * dens; for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .98, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q, t = (y - cy) / ry * .7 + (x - cx) / rx * .3 + (r() - .5) * .7, c = R[t < -.38 ? 3 : t < .12 ? 2 : t < .6 ? 1 : 0], l = 2 + r() * 3; for (let j = 0; j < 3; j++) b.box(x + j * 1.4 - 1, y + j, l - j * .8, 1, c); }
  }
  const tree = (seed, leaf, bark, big = 1) => memo(`tree${seed}${leaf}${big}`, () => {
    const r = rng(seed * 31 + 7), w = Math.ceil(92 * big), h = Math.ceil(104 * big), b = new Buf(w, h), B = ramp(bark), L = ramp(leaf), cx = w / 2, by = h - 5, s = big, sw = (r() - .5) * 14 * s;
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([cx + Math.sin(t * 3 + seed) * 4 * s + sw * t, by - t * 52 * s, (9.5 - t * 5.5 + (t < .15 ? (1 - t / .15) * 5 : 0)) * s]); }
    for (let i = 0; i < 12; i++) { const [x, y, q] = pts[i], [u, v, z] = pts[i + 1]; b.poly([x - q, y + .6, x + q, y + .6, u + z, v, u - z, v], B[1]); for (let j = 0; j < 5; j++) { const o = (j / 4 - .5) * 1.7; b.line(x + o * q, y, u + o * z, v, 1, B[[3, 2, 1, 2, 0][(j + (i >> 2)) % 5]]); } }
    for (const [d, y, l] of [[-1, 34, 26], [1, 42, 24], [-1, 48, 16]]) b.line(cx + sw * .6, by - y * s, cx + d * l * s, by - (y + 20) * s, 4 * s, B);
    for (const [x, y, q, z] of [[0, 74, 30, 17], [-24, 62, 19, 12], [25, 60, 18, 12], [-10, 54, 18, 9], [14, 86, 19, 10]]) leaves(b, cx + x * s + sw * .4, by - y * s, q * s, z * s, L, r); b.outline(INK);
    return { img: b.canvas(), ox: cx, oy: by };
  });
  const rock = (seed, base, top, R = 20) => memo(`rock${seed}${base}${R}`, () => {
    const r = rng(seed * 17 + 3), w = Math.ceil(R * 2.7), h = Math.ceil(R * 2.2), b = new Buf(w, h), cx = w / 2, by = h - 3, C1 = ramp(base), T = ramp(top), n = 9, p = []; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, q = .82 + r() * .3; p.push(cx + Math.cos(a) * R * 1.08 * q, by - 3 + Math.sin(a) * R * 1.55 * q); } p.push(cx + R * .9, by, cx - R * .9, by);
    b.poly(p, C1[1]); const pk = [cx - R * .2 + r() * 5, by - R * 1.1]; for (let i = 0; i < n; i++) { const a = [p[i * 2], p[i * 2 + 1]], c = [p[i * 2 + 2], p[i * 2 + 3]], m = [pk[0] + (r() - .5) * 5, pk[1] + R * .5 + r() * 5]; b.poly([...a, ...c, ...m], i < 3 ? C1[2] : i < 5 ? T[2] : i < 6 ? C1[2] : C1[1]); }
    b.poly([...p.slice(4, 14), pk[0] + 4, pk[1] + R * .34, pk[0] - 5, pk[1] + R * .42], T[2]); for (let i = 0; i < R * 2; i++) { const x = cx + (r() - .5) * R * 1.8, y = by - r() * R * 1.4; if (b.get(x | 0, y | 0)) b.box(x, y, 1 + r() * 3, 1, r() < .5 ? C1[1] : y < by - R * .8 ? T[3] : C1[0]); }
    b.fill(cx - R, by - 5, cx + R, by, (x, y) => b.get(x | 0, y | 0) && hash(x | 0, y | 0) < .6, C1[0]); b.outline(INK); return { img: b.canvas(), ox: cx, oy: by - 2 };
  });
  /* 내려찍은 자리에서 일어서는 땅조각. 위쪽 가장자리에는 그 전장의 흙과 풀이 붙어 있다. side: 기운 쪽 */
  const slab = (seed, turf, side) => memo(`slab${seed}${turf}${side}`, () => {
    const r = rng(seed * 41 + 9), w = 15 + r() * 11, h = 15 + r() * 15, W2 = Math.ceil(w + 26), H2 = Math.ceil(h + 9), b = new Buf(W2, H2), cx = W2 / 2, by = H2 - 2, l = side * (4 + r() * 6), R = ramp('#7a5b4a'), T = ramp(turf);
    const p = [cx - w * .5, by, cx - w * (.42 + r() * .1) + l * .6, by - h * (.62 + r() * .2), cx - w * .1 + l, by - h, cx + w * (.3 + r() * .1) + l * .9, by - h * (.7 + r() * .16), cx + w * .5, by - h * .1, cx + w * .42, by];
    b.poly(p, R); b.poly([p[4], p[5], p[6], p[7], p[8], p[9], p[10], p[11], cx + w * .08, by - h * .12], R[0]); b.line(p[4], p[5] + 1, cx + w * .06, by - h * .2, 1, R[3]);
    for (let i = 0; i < 5; i++) { const x = cx + (r() - .6) * w * .7 + l * .3, y = by - r() * h * .6; b.line(x, y, x + 3 - r() * 6, y + 2 + r() * 4, 1, R[r() < .5 ? 0 : 1]); }
    for (let i = 2; i < 6; i += 2) b.line(p[i], p[i + 1] + 1, p[i + 2], p[i + 3] + 1, 3.4, T); b.outline(INK); return { img: b.canvas(), ox: cx, oy: by };
  });
  const jars = seed => memo('jar' + seed, () => { const b = new Buf(56, 44); for (const [x, y, s, c] of [[17, 32, .85, '#7a3f3c'], [39, 33, .78, '#8a4a3e'], [28, 40, 1, '#8f4b42']]) { const R = ramp(c); b.ell(x, y - 12 * s, 10 * s, 11 * s, R); b.box(x - 6 * s, y - 24 * s, 12 * s, 4 * s, R[1]); b.ell(x, y - 24 * s, 7.4 * s, 2.4 * s, R[2]); b.ell(x, y - 25.4 * s, 6 * s, 1.6 * s, R[3]); for (let i = 0; i < 9; i++) b.set(x - 5 * s, y - (9 + i) * s, R[3]); b.line(x - 8 * s, y - 9 * s, x + 8 * s, y - 9 * s, 1, R[0]); b.outline(INK); } return { img: b.canvas(), ox: 28, oy: 38 }; });
  const blocks = seed => memo('blk' + seed, () => { const b = new Buf(60, 46), S = ramp('#77739f'), bx = (x, y, w, h, d) => { b.box(x, y, w, h, (u, v) => S[v < y + 2 ? 2 : u > x + w - 4 ? 0 : hash(u >> 2, v >> 1, seed) < .2 ? 0 : 1]); b.box(x, y - d, w, d, (u, v) => S[v === y - d ? 3 : hash(u >> 1, v, seed) < .25 ? 2 : 3 - (u > x + w - 6)]); }; bx(5, 27, 24, 14, 6); b.outline(INK); bx(30, 28, 24, 13, 6); b.outline(INK); bx(15, 13, 28, 11, 6); b.outline(INK); return { img: b.canvas(), ox: 30, oy: 37 }; });
  const brazier = () => memo('brz', () => { const b = new Buf(26, 22); b.line(6, 12, 3, 21, 1.8, IRON); b.line(20, 12, 23, 21, 1.8, IRON); b.line(13, 12, 13, 21, 1.8, IRON); b.poly([2, 6, 24, 6, 20, 13, 6, 13], IRON); b.ell(13, 6, 11, 2.4, C('#5a2230')); b.outline(INK); return { img: b.canvas(), ox: 13, oy: 20 }; });
  const tuft = (seed, c) => memo('tf' + seed + c, () => { const r = rng(seed + 99), b = new Buf(22, 15), R = ramp(c); for (let i = 0; i < 11; i++) { const x = 4 + r() * 14, l = 5 + r() * 7; b.line(x, 14, x + (r() - .5) * 8, 14 - l, 1, R[r() * 4 | 0]); } return { img: b.canvas(), ox: 11, oy: 14 }; });
  /* 솟대: 장대 위의 새 */
  const sotdae = seed => memo('sot' + seed, () => { const b = new Buf(40, 76), W = ramp('#7a4a52'), x = 18; b.line(x, 74, x + 2, 40, 3, W); b.line(x + 2, 40, x - 1, 14, 2.4, W); b.line(x - 1, 14, x + (seed % 2 ? 9 : -9), 11, 2.2, W); b.poly([x - 11, 9, x - 2, 12, x + 8, 11, x + 5, 15, x - 4, 15], W); b.line(x + 6, 11, x + 8, 4, 2, W); b.line(x + 8, 4, x + 15, 6, 1.6, W); b.outline(INK); return { img: b.canvas(), ox: x, oy: 74 }; });
  const flag = (c, i) => { i = i % 6; return memo('fl' + c + i, () => { const b = new Buf(44, 80), R = ramp(c), t = i / 6 * TAU; b.line(5, 78, 5, 3, 2.4, WOOD); for (let x = 0; x < 30; x++) { const y = 6 + Math.sin(x * .22 - t) * 2.4 * x / 20, e = 24 - (x > 20 ? hash(x >> 1, 5) * 12 : 0), s = Math.cos(x * .22 - t); b.box(7 + x, y, 1, e, (u, v) => R[(v > y + e - 3 ? 1 : 2) + (s > .45 ? 1 : 0) - (s < -.5 ? 1 : 0)]); } b.outline(INK); return { img: b.canvas(), ox: 5, oy: 78 }; }); };

  /* ───────── 둘레: 목책, 성벽, 문루 ───────── */
  const palisade = (c, n = 22) => memo('pal' + c, () => { const r = rng(9), b = new Buf(n * 7, 38), R = ramp(c); for (let i = 0; i < n; i++) { const x = i * 7, t = 3 + r() * 7; b.poly([x, t + 6, x + 3.5, t, x + 7, t + 6], R[3]); b.box(x, t + 5, 7, 40, u => R[[3, 2, 2, 1, 1, 0, 0][u - x]]); for (let j = 0; j < 3; j++) b.box(x + 1 + r() * 4, t + 9 + r() * 18, 1, 3, R[0]); } b.box(0, 17, n * 7, 3, R[1]); b.box(0, 17, n * 7, 1, R[2]); return b.canvas(); });
  const wall = snow => memo('wall' + snow, () => {
    const w = 208, b = new Buf(w, 48), S = ramp('#6a659c'), P1 = ramp('#8f7fc0'), r = rng(5); b.box(0, 8, w, 40, S[0]);
    for (let y = 12; y < 47; y += 6) for (let x = (y / 6 % 2) * 6; x < w; x += 9 + (hash(x, y) * 7 | 0)) { const rw = 7 + hash(x, y, 1) * 5, c = hash(x, y, 2), R = c < .25 ? P1 : S; b.fill(x, y, x + rw, y + 4.6, (u, v) => !((u < x + 1 || u > x + rw - 1) && (v < y + 1 || v > y + 4)), (u, v) => R[v < y + 1 ? 3 : v > y + 3 ? 1 : 2]); }
    for (let x = 0; x < w; x += 26) { b.box(x + 3, 0, 18, 12, S[1]); b.box(x + 3, 0, 18, 3, snow ? C('#eef0ff') : S[3]); b.box(x + 10, 5, 4, 5, INK); b.box(x + 2, 0, 1, 12, INK); b.box(x + 21, 0, 1, 12, INK); }
    b.box(0, 11, w, 2, snow ? C('#dfe4fb') : P1[2]); return b.canvas();
  });
  /* 하늘 제단의 난간과, 별을 재던 돌탑 */
  const rail = () => memo('rail', () => { const w = 192, b = new Buf(w, 30), S = ramp('#4c5196'); b.box(0, 24, w, 6, S[0]); b.box(0, 23, w, 2, S[3]); for (let x = 0; x < w; x += 32) { b.box(x + 2, 5, 7, 20, (u, v) => S[u < x + 4 ? 3 : u > x + 6 ? 0 : 2]); b.ell(x + 5.5, 4, 4.4, 3.6, S); b.box(x + 9, 11, 25, 3, S); for (let k = 0; k < 3; k++) b.box(x + 13 + k * 7, 14, 3, 10, S[k % 2 ? 0 : 1]); } b.outline(INK); return b.canvas(); });
  const tower = () => memo('twr', () => { const b = new Buf(74, 108), S = ramp('#5b61a8'), cx = 37; for (let y = 14; y < 104; y += 5) { const t = (y - 14) / 90, w = 15 + 13 * Math.pow(t, 1.8); b.box(cx - w, y, w * 2, 5, (u, v) => S[v === y ? 3 : v > y + 3 ? 0 : hash((u + (y % 10)) / 9 | 0, y, 3) < .3 ? 1 : u < cx ? 2 : 1]); } b.box(cx - 19, 8, 38, 4, S); b.box(cx - 17, 3, 34, 4, S); b.box(cx - 5, 50, 11, 13, INK); b.box(cx - 4, 52, 9, 10, C('#9fe4ff')); b.outline(INK); return { img: b.canvas(), ox: cx, oy: 105 }; });
  /* 단청 띠: 초록 바탕에 붉은 꽃과 색동 마구리 */
  const DAN = ['#1f8a78', '#e8f0e0', '#d8433c', '#f2b23c', '#2f56b8', '#1c1026'].map(C);
  function dancheong(b, x, y, w, h) { b.box(x, y, w, h, DAN[0]); for (let i = 0; i < w; i++) { const u = i % 32, X = x + i; if (u < 8) b.box(X, y, 1, h, DAN[[2, 1, 4, 1, 3, 1, 2, 5][u]]); else { const q = Math.hypot(u - 20, 0); for (let v = 0; v < h; v++) { const d = Math.hypot(u - 20, (v - h / 2 + .5) * 1.5); if (d < 1.6) b.set(X, y + v, DAN[3]); else if (d < 3.4) b.set(X, y + v, DAN[2]); else if (d < 4.6) b.set(X, y + v, DAN[1]); else if (q > 9) b.set(X, y + v, DAN[4]); } } } }
  function roof(b, cx, y, w, h, snow) { const R = ramp(snow ? '#d5daf4' : '#4d4a7c'); b.fill(cx - w, y, cx + w, y + h, (x, v) => { const t = (v - y) / h, half = w * (.62 + .38 * Math.pow(t, 1.7)), lift = Math.pow(Math.abs(x - cx) / w, 4) * 7; return Math.abs(x - cx) < half && v < y + h - lift; }, (x, v) => { const t = (v - y) / h; return v < y + 3 ? R[3] : R[(x + 400) % 5 < 2 ? t < .4 ? 3 : 2 : t > .75 ? 0 : 1]; }); }
  const gate = snow => memo('gate' + snow, () => {
    const b = new Buf(190, 120), S = ramp('#6a659c'), W = ramp('#a8353c'), cx = 95; b.box(18, 72, 154, 48, (x, y) => { const e = hash((x + (y / 7 | 0) % 2 * 5) / 11 | 0, y / 7 | 0); return S[y % 7 === 0 || (x + (y / 7 | 0) % 2 * 5) % 11 === 0 ? 0 : e < .3 ? 3 : e < .7 ? 2 : 1]; });
    b.fill(cx - 17, 82, cx + 17, 120, (x, y) => y > 98 || Math.hypot(x - cx, y - 99) < 17, INK); b.outline(INK); b.box(34, 48, 122, 24, C('#3a1a34')); for (let x = 36; x < 156; x += 20) b.box(x, 46, 4, 26, W); for (let x = 43; x < 150; x += 20) { b.box(x, 53, 8, 14, C('#ffb05e')); b.box(x + 4, 53, 1, 14, INK); b.box(x, 59, 8, 1, INK); } dancheong(b, 28, 41, 134, 7); roof(b, cx, 21, 86, 23, snow); b.box(56, 12, 78, 10, C('#3a1a34')); for (let x = 58; x < 134; x += 18) b.box(x, 11, 3, 11, W); dancheong(b, 52, 8, 86, 5); b.outline(INK); return { img: b.canvas(), ox: 95, oy: 118 };
  });
  /* 문루의 윗지붕은 따로 얹는다 */
  const gateTop = snow => memo('gt' + snow, () => { const b = new Buf(150, 26); roof(b, 75, 2, 62, 20, snow); b.box(45, 0, 60, 3, ramp(snow ? '#d5daf4' : '#4d4a7c')[3]); b.outline(INK); return b.canvas(); });
  const hut = () => memo('hut', () => { const b = new Buf(130, 72), T = ramp('#9c7348'), W = ramp('#7a4a4e'); b.box(22, 40, 86, 32, W); b.box(58, 48, 14, 24, INK); b.box(32, 48, 14, 10, C('#ff9a4a')); b.box(84, 48, 14, 10, C('#ff9a4a')); b.fill(4, 6, 126, 48, (x, y) => { const d = ((x - 65) / 61) ** 2 + ((y - 46) / 40) ** 2; return d < 1 && y < 47 + hash(x, 3) * 5 - 2; }, (x, y) => T[hash(x, y >> 2) < .35 ? 1 : y < 22 ? 3 : hash(x >> 1, y >> 1) < .2 ? 0 : 2]); b.outline(INK); return { img: b.canvas(), ox: 65, oy: 71 }; });
  const ger = () => memo('ger', () => { const b = new Buf(96, 60), F = ramp('#e6d3c4'); b.box(8, 28, 80, 30, (x, y) => F[(x < 26 ? 3 : x < 62 ? 2 : 1) - (y % 9 === 0)]); b.poly([8, 28, 40, 7, 56, 7, 88, 28], F); b.box(8, 28, 80, 3, RED[2]); b.box(40, 34, 16, 24, ramp('#a8353c')); b.box(43, 4, 10, 4, INK); b.outline(INK); return { img: b.canvas(), ox: 48, oy: 58 }; });

  /* ───────── 전장마다의 색 ───────── */
  const ENV = [
    { sky: ['#2a1a4c', '#6b2c62', '#d2546a', '#ff9a6a'], cloud: ['#8a3c6a', '#c65a72', '#f08a78'], hill: ['#5a2a5c', '#401f4e'], g: ['#6f4657', '#5a3850', '#87566a', '#a46a6c'], amb: [.8, .7, .86], tint: [1.05, .93, .98] },
    { sky: ['#f39ab4', '#f7b6bd', '#fbd0c0', '#ffe6c8'], cloud: ['#f6cdbb', '#fbe3d2', '#ffffff'], hill: ['#b98ab8', '#9a74a8'], g: ['#d79c80', '#c58876', '#e6b592', '#f3d2a4'], amb: [1, .97, .96], tint: [1, 1, 1] },
    { sky: ['#ee94b6', '#f5afc0', '#f9cbc4', '#fde4d2'], cloud: ['#f2c5bc', '#f9ddd0', '#ffffff'], hill: ['#a884b4', '#866b9e'], g: ['#2f8579', '#266c70', '#4aa283', '#9fd48e'], amb: [.96, .97, 1], tint: [1, 1, 1] },
    { sky: ['#201848', '#33276c', '#5a3f94', '#9a5cae'], cloud: ['#4a3a86', '#6a509e', '#9470b4'], hill: ['#322a6a', '#28215a'], g: ['#5f5b96', '#484583', '#7a74b0', '#a79ad0'], amb: [.74, .74, .94], tint: [.96, .96, 1.06] },
    { sky: ['#48508e', '#7a78b4', '#c79ac0', '#f4c2c4'], cloud: ['#a99cca', '#d5c0dc', '#f7e6ec'], hill: ['#6f76b0', '#585f9c'], g: ['#c3c9ea', '#a9b0db', '#dde2f8', '#ffffff'], amb: [.84, .87, 1], tint: [1, 1, 1.03] },
    { sky: ['#0b0a28', '#17164a', '#2c2a78', '#5a55ae'], cloud: ['#211f5e', '#34318a', '#6a66c2'], hill: ['#1c1a52', '#131140'], g: ['#2a2d60', '#20224c', '#363b78', '#7f90dc'], amb: [.84, .86, 1], tint: [1, 1, 1.04] },
    /* 캠페인의 마을: 지나치게 맑은 낮과, 붉게 물든 하늘 */
    { sky: ['#5aa6d4', '#86c3de', '#bcdedc', '#f6ecd0'], cloud: ['#c6d9e0', '#ecf3f1', '#ffffff'], hill: ['#a3c8ca', '#6a9a8c'], g: ['#cda978', '#b98f66', '#dfc08f', '#f0dcae'], amb: [1.09, 1.07, 1], tint: [1, 1, .98] },
    { sky: ['#2b0f22', '#6e1a2c', '#c4382e', '#ff8a42'], cloud: ['#3c1422', '#7d2430', '#d2523a'], hill: ['#4a1c30', '#331426'], g: ['#cda978', '#b98f66', '#dfc08f', '#f0dcae'], amb: [.86, .65, .67], tint: [1.07, .95, .93] },
    /* 1장: 연기에 가린 넓은 전장과, 노을 진 적의 본진 */
    { sky: ['#66667c', '#8f838c', '#c2a392', '#ecc89c'], cloud: ['#857b88', '#ab9998', '#d6bea9'], hill: ['#8a7a82', '#6a5a68'], g: ['#a58a64', '#8d7354', '#bb9f76', '#d9c296'], amb: [.95, .9, .87], tint: [1.03, .99, .95] },
    { sky: ['#38153a', '#8a2a40', '#e0553a', '#ffb254'], cloud: ['#5a1f3e', '#a63c44', '#f0804a'], hill: ['#5c2440', '#3c1832'], g: ['#8e5f56', '#754a4a', '#a87664', '#cf9a76'], amb: [.92, .72, .7], tint: [1.07, .95, .92] },
    // 10 봄날의 마을, 11 흙먼지가 든 마을, 12 모래벌판(사르후), 13 모래벌판의 돌풍, 14 봄날의 노을, 15 모래가 걷힌 벌판
    { sky: ['#4fa8e6', '#86cdf2', '#c4e9f2', '#fff0d6'], cloud: ['#d3e8f2', '#f4fafb', '#ffffff'], hill: ['#a9d2c4', '#7dba8c'], g: ['#dcb079', '#c79664', '#eac48c', '#f8e4b0'], amb: [1.16, 1.11, 1.04], tint: [1.04, 1.02, 1] },
    { sky: ['#8d8168', '#a8987a', '#c4b08a', '#dcc79c'], cloud: ['#a39478', '#bdac8a', '#d3c29c'], hill: ['#a08f70', '#857559'], g: ['#aa9b7c', '#93866c', '#bcae8d', '#d4c7a6'], amb: [.88, .81, .69], tint: [1, .97, .9] },
    { sky: ['#8d8168', '#a8987a', '#c4b08a', '#dcc79c'], cloud: ['#a39478', '#bdac8a', '#d3c29c'], hill: ['#a08f70', '#857559'], g: ['#aa9b7c', '#93866c', '#bcae8d', '#d4c7a6'], amb: [.95, .93, .88], tint: [1, .99, .96] },
    { sky: ['#6f6248', '#8a7a58', '#a8946a', '#c0aa7a'], cloud: ['#85765a', '#9d8c69', '#b5a37c'], hill: ['#87775a', '#6c5e45'], g: ['#aa9b7c', '#93866c', '#bcae8d', '#d4c7a6'], amb: [.84, .79, .69], tint: [1.03, .98, .89] },
    { sky: ['#6d6bb0', '#c98ab4', '#f7a88c', '#ffdc98'], cloud: ['#b684b0', '#f0a894', '#ffd9a8'], hill: ['#b487a4', '#8a6a8e'], g: ['#dcb079', '#c79664', '#eac48c', '#f8e4b0'], amb: [1.06, .9, .84], tint: [1.07, .98, .92] },
    { sky: ['#7f8794', '#a9a9a4', '#cfc2a4', '#ecd9ae'], cloud: ['#a5a49e', '#c4bba6', '#e2d6ba'], hill: ['#a59a86', '#8a7f6e'], g: ['#aa9b7c', '#93866c', '#bcae8d', '#d4c7a6'], amb: [.98, .96, .92], tint: [1.01, 1, .97] },
    // 16 등불이 켜진 마을의 밤, 17 안현의 불타는 밤, 18 불이 잦아드는 새벽, 19 창백한 겨울 새벽, 20 눈 내리는 낮, 21 산성의 눈 내리는 밤(돌바닥). igwal.js, jeongmyo.js
    { sky: ['#141b40', '#26366e', '#46568e', '#8a7da4'], cloud: ['#2c3868', '#475694', '#7680b0'], hill: ['#2b3764', '#1e274a'], g: ['#dcb079', '#c79664', '#eac48c', '#f8e4b0'], amb: [.5, .56, .86], tint: [1, .98, 1.05] },
    { sky: ['#0d0a1c', '#2a1026', '#7a2226', '#e2682e'], cloud: ['#241022', '#4e1a28', '#a8402e'], hill: ['#331424', '#1e0e1c'], g: ['#7a6058', '#66504e', '#8e7264', '#b0927a'], amb: [.86, .7, .76], tint: [1.05, .96, .97] },
    { sky: ['#4a5684', '#8e86a8', '#dba49a', '#f8dcb6'], cloud: ['#7a7ba0', '#bd9fae', '#f0c8b0'], hill: ['#7c7698', '#5c5878'], g: ['#6e5650', '#5a4444', '#83685c', '#a88a72'], amb: [.98, .93, .94], tint: [1.01, .99, 1] },
    { sky: ['#33476f', '#6b88ae', '#aec6d8', '#e8eff0'], cloud: ['#8ea6c2', '#b9ccdc', '#e6eef3'], hill: ['#8ca3c0', '#6b85a7'], g: ['#c3cfe2', '#a8b8d1', '#dbe4ef', '#ffffff'], amb: [.8, .88, 1.05], tint: [.96, 1, 1.05], snow: 1 },
    { sky: ['#8ba4c0', '#b4c6d6', '#d8e0e4', '#f0efe8'], cloud: ['#a9bccd', '#cdd9e1', '#f2f5f5'], hill: ['#a7b9cb', '#8299b2'], g: ['#ccd6e4', '#b2c0d4', '#e2e9f1', '#ffffff'], amb: [.96, 1, 1.05], tint: [.99, 1, 1.02], snow: 1 },
    { sky: ['#141c3a', '#25335e', '#4a5d84', '#93a4b6'], cloud: ['#26345c', '#43567e', '#7487a4'], hill: ['#33466c', '#222f50'], g: ['#7f8cab', '#66738f', '#97a4c0', '#dfe8f6'], amb: [.7, .77, 1], tint: [.98, 1, 1.05], paved: 1 },
    // 22 칠흑 같은 겨울밤의 성벽 위, 23 노을과 조선과 교실이 뒤섞인 하늘. byeongja.js
    { sky: ['#060815', '#0d132c', '#182242', '#2c3b5e'], cloud: ['#0f1630', '#1a2548', '#2c3a62'], hill: ['#141d3a', '#0c1228'], g: ['#7f8cab', '#66738f', '#97a4c0', '#dfe8f6'], amb: [.34, .41, .68], tint: [.98, 1, 1.05], paved: 1 },
    { sky: ['#1a0d36', '#7c2044', '#e2532f', '#ffc474'], cloud: ['#3a184a', '#b23e4a', '#f79c5a'], hill: ['#57254a', '#301434'], g: ['#7f8cab', '#66738f', '#97a4c0', '#dfe8f6'], amb: [.96, .82, .86], tint: [1.05, .97, .98], paved: 1 }
  ];
  /* 뭉게구름과 능선이 겹치는 하늘. 층마다 따로 움직인다 */
  const backdrop = st => { let v = backs.get(st); if (!v) backs.set(st, v = finish(skyline(st))); return v; };
  function* skyline(st) {
    const E = ENV[st], w = 720, h = 190, sky = new Buf(8, h), S = E.sky.map(hex); for (let y = 0; y < h; y++) for (let x = 0; x < 8; x++) { const t = Math.min(2.999, y / h * 3 + (hash(x, y) - .5) * .16), i = Math.max(0, t) | 0; sky.set(x, y, u32(mixA(S[i], S[i + 1], Math.floor(Math.max(0, t - i) * 5) / 5))); }
    const cl = new Buf(w, h), Q = E.cloud.map(C); for (let y = 0; y < h; y++) { if (y % 2) yield; for (let x = 0; x < w; x++) { const wx = Math.min(1, x / 60, (w - x) / 60), v = fbm(x * .017, y * .034, st + 3) + (y / h - .55) * .42 + (hash(x >> 1, y) - .5) * .035 - (1 - wx) * .3, up = fbm(x * .017, (y - 6) * .034, st + 3) + (y / h - .55) * .42; if (v > .56) cl.set(x, y, Q[up < .56 ? 2 : v < .64 ? 1 : 0]); } } yield;
    const ridge = (base, amp, f, c, sd) => { const b = new Buf(w, h), R = [mixA(hex(c), [255, 210, 220], .26), hex(c), mixA(hex(c), [40, 20, 70], .25)].map(u32); let pk = 0; for (let x = 0; x < w; x++) { const n = u => Math.abs(noise(u * f, 1, sd) * 2 - 1), e = Math.min(1, x / 40, (w - x) / 40), t = h - base - (1 - n(x)) * amp * e, t2 = h - base - (1 - n(x + 3)) * amp * e, lit = t2 < t; pk = lit ? pk + 1 : 0; for (let y = t | 0; y < h; y++) b.set(x, y, R[(lit ? 0 : 1) + (y - t > amp * .5 + noise(x * .1, y * .1, sd) * 20 ? 1 : 0)]); } return b.canvas(); };
    const far = ridge(16, 96, .018, E.hill[0], st * 5 + 1); yield; const near = ridge(0, 56, .03, E.hill[1], st * 5 + 2); yield; return { sky: sky.canvas(), cloud: cl.canvas(), far, near, w, h };
  }

  /* ───────── 땅 ───────── */
  const ground = (...a) => finish(soil(...a));
  function* soil(st, seed, W, H, mx, my, ux, uy) {
    const w = Math.ceil((W + mx * 2) / ux), h = Math.ceil((H + my * 2) / uy), b = new Buf(w, h), E = ENV[st], G4 = E.g.map(C), dk = u32(mixA(hex(E.g[1]), [40, 20, 60], .4)), r = rng(seed), d = b.d;
    for (let y = 0; y < h; y++) { if (y % 4 === 3) yield; for (let x = 0; x < w; x++) {
      const n = fbm(x * .02, y * .028, seed) + (hash(x >> 1, y, seed) - .5) * .05; let c = n < .42 ? 1 : n < .6 ? 0 : 2;
      if (st === 3 || E.paved) { // 돌바닥
        const row = Math.floor(y / 15), X = x + (row % 2) * 17 + (hash(row, 1, seed) * 9 | 0), cl = Math.floor(X / 34), u = X - cl * 34, v = y - row * 15, t = hash(cl, row, seed); c = t < .3 ? 1 : t < .78 ? 0 : 2; if (v === 0 || u === 0) { d[y * w + x] = dk; continue; } if (v === 1 || u === 1) c = Math.min(3, c === 1 ? 0 : 2); if (v === 14 || u === 33) c = 1; if (hash(x >> 1, y, seed + 5) < .035) c = 1; if (n > .66 && v > 2) { d[y * w + x] = G4[hash(x >> 2, y, 3) < .18 ? 3 : 2]; continue; }
      }
      if (st === 5) { // 하늘 제단: 가운데를 둘러싼 둥근 돌 테와 스물여덟 칸
        const X = x * ux - mx - W / 2, Y = y * uy - my - H / 2, q = Math.hypot(X, Y), R = [70, 150, 250, 370, 510, 670, 850, 1100, 1500], k = R.findIndex(v => q < v), n8 = k < 1 ? 1 : k < 3 ? 14 : 28, t = (Math.atan2(Y, X) / TAU + 1) * n8 + (k % 2) * .5, cl = Math.floor(t), e = (t - cl) * TAU / n8 * q, s = hash(cl % n8, k, seed);
        c = s < .3 ? 1 : s < .82 ? 0 : 2; if (R[k] - q < 3 || k && e < 2.4) c = 1; else if (R[k] - q < 6 || k && e < 5) c = 2; if (hash(x >> 1, y, seed + 5) < .03) c = 1; d[y * w + x] = R[k] - q < 3 && k % 2 ? u32(mixA(hex(E.g[2]), hex(E.g[3]), .5)) : c === 1 && (R[k] - q < 3 || e < 2.4) ? dk : G4[c]; continue;
      }
      d[y * w + x] = G4[c];
    } } yield;
    const put = (n, f) => { for (let i = 0; i < n; i++) f(r() * w | 0, r() * h | 0); }, S = st === 4 || E.snow;
    if (st === 2) { put(3600, (x, y) => { const l = 2 + r() * 4, c = G4[r() < .3 ? 3 : r() < .5 ? 2 : 1]; b.line(x, y, x + (r() - .5) * 4, y - l, 1, c); }); put(110, (x, y) => { for (let i = 0; i < 9; i++) { const X = x + (r() - .5) * 13, c = G4[i % 3 ? 3 : 2]; b.line(X, y, X + (r() - .5) * 5, y - 3 - r() * 5, 1, c); } }); put(70, (x, y) => { b.box(x, y, 2, 2, C(['#ffd4a8', '#ffffff', '#f79ab8'][r() * 3 | 0])); b.set(x + 1, y + 2, G4[1]); }); }
    if (st < 2) { put(1000, (x, y) => b.box(x, y, 2 + r() * 6, 1, G4[r() < .5 ? 1 : 2])); put(st ? 420 : 150, (x, y) => { const c = st ? ramp('#6fae92') : ramp('#8a5a72'); for (let i = 0; i < 4; i++) b.line(x + i * 1.5, y, x + i * 1.5 + (r() - .5) * 4, y - 2 - r() * 4, 1, c[r() * 4 | 0]); }); put(st ? 34 : 60, (x, y) => { let a = r() * TAU, X = x, Y = y; for (let i = 0; i < 26; i++) { b.set(X, Y, dk); b.set(X, Y + 1, G4[2]); a += (r() - .5); X += Math.cos(a); Y += Math.sin(a) * .7; } }); }
    if (!st) put(18, (x, y) => b.fill(x - 20, y - 9, x + 20, y + 9, (u, v) => Math.hypot((u - x) / 20, (v - y) / 9) < .7 + hash(u >> 1, v, 4) * .35, (u, v) => hash(u, v, 8) < .12 ? dk : u32(mixA(hex(E.g[1]), [40, 20, 50], .5))));
    if (S) { put(260, (x, y) => { const l = 7 + r() * 22; b.box(x, y, l, 1, G4[1]); b.box(x + 2, y - 1, l - 5, 1, G4[3]); }); put(300, (x, y) => b.set(x, y, G4[3])); put(46, (x, y) => { const c = ramp('#7a6a98'); for (let i = 0; i < 4; i++) b.line(x + i * 2, y, x + i * 2 + (r() - .5) * 5, y - 3 - r() * 4, 1, c[i]); }); }
    if (st === 5) { // 별자리: 은하수는 옅게, 큰 별은 십자로, 사이는 가는 금으로 잇는다
      const mid = u32(mixA(hex(E.g[2]), hex(E.g[3]), .34)), hi = u32(mixA(hex(E.g[3]), [255, 255, 255], .35)), star = (x, y, b2) => { b.box(x, y, 2, 2, hi); if (b2) { b.set(x - 1, y, G4[3]); b.set(x + 2, y + 1, G4[3]); b.set(x, y - 1, G4[3]); b.set(x + 1, y + 2, G4[3]); } };
      for (let i = 0; i < w * 9; i++) { const x = r() * w, g = (r() + r() + r() - 1.5) * h * .34, y = h * .5 + (x - w / 2) * .34 + g; b.set(x, y, r() < .2 ? G4[3] : mid); } put(420, (x, y) => b.set(x, y, r() < .3 ? hi : G4[3]));
      for (let i = 0; i < 26; i++) { let x = r() * w, y = r() * h, a = r() * TAU; const n = 3 + r() * 4 | 0; for (let j = 0; j < n; j++) { const l = 14 + r() * 26, u = x + Math.cos(a) * l, v = y + Math.sin(a) * l * .8; if (j < n - 1) b.line(x + 1, y + 1, u + 1, v + 1, 1, mid); star(x | 0, y | 0, j % 2 === 0); x = u; y = v; a += (r() - .5) * 2.4; } } return b.canvas();
    }
    put(st === 2 ? 60 : 170, (x, y) => { const q = 1 + r() * 3 | 0, c = ramp(E.g[0]); b.ell(x, y, q + 1.2, q, S ? c[3] : c[2]); b.box(x - q, y + q, q * 2 + 1, 1, dk); b.box(x - q + 1, y - q, q, 1, G4[3]); });
    return b.canvas();
  }

  /* 아이콘과 초상 (메뉴용) */
  const url = (c, s, cw, ch, x, y) => { const o = mk(cw * s, ch * s), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, x, y, cw, ch, 0, 0, cw * s, ch * s); return o.toDataURL(); };
  const signs = {}, icon = k => signs[k] || (signs[k] = (() => { const w = weapon(k, -Math.PI / 4, k === 'woldo' ? .7 : 1, 1), n = w.img.width, d = w.img.getContext('2d').getImageData(0, 0, n, n).data; let a = n, b = n, c = 0, e = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % n, y = (i >> 2) / n | 0; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } const s = Math.max(c - a, e - b) + 3; return url(w.img, 2, s, s, a - (s - c + a - 1 >> 1), b - (s - e + b - 1 >> 1)); })());
  const portrait = st => memo('pt' + st, () => { const o = body(PLAYER_LOOK[st], 'idle', 0), w = weapon(WEAPON_ORDER[st] || 'woldo', -1.1, .9, 1), a = mk(52, 48), g = a.getContext('2d'); g.drawImage(w.img, 33 - w.c, 34 - w.c); g.drawImage(o.img, 24 - o.ox, 44 - o.oy); g.fillStyle = '#c98f74'; g.fillRect(31, 33, 3, 3); return url(a, 4, 52, 48, 0, 0); });
  /* 단청 테두리 한 벌: 모서리는 꺾쇠, 변은 연꽃과 녹청 띠 */
  const frame = () => memo('frame', () => {
    const e = ['kkkkkkkk', 'gggggggg', 'tttrrttt', 'ttrwwrtt', 'ttcrrctt', 'dddccddd', 'gggggggg', 'kkkkkkkk'], c = ['kkkkkkkk', 'kgggggkg', 'kgrrrgkg', 'kgrwrgkg', 'kgrrrgkg', 'kgggggkg', 'kkkkkkkg', 'kggggggg'], M = { k: '#241726', g: '#d99a3a', t: '#2f8f86', d: '#1c5f66', r: '#c8323c', w: '#fff0d2', c: '#7fd0b4' };
    const a = mk(24, 24), g = a.getContext('2d'), put = (A, X, Y, f) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const [u, v] = f(x, y); g.fillStyle = M[A[y][x]]; g.fillRect(X + u, Y + v, 1, 1); } };
    put(e, 8, 0, (x, y) => [x, y]); put(e, 8, 16, (x, y) => [x, 7 - y]); put(e, 0, 8, (x, y) => [y, x]); put(e, 16, 8, (x, y) => [7 - y, x]);
    put(c, 0, 0, (x, y) => [x, y]); put(c, 16, 0, (x, y) => [7 - x, y]); put(c, 0, 16, (x, y) => [x, 7 - y]); put(c, 16, 16, (x, y) => [7 - x, 7 - y]); return url(a, 3, 24, 24, 0, 0);
  });
  /* 고르는 화면에 쓰는 보스 얼굴 */
const mug = st => memo('fc' + st, () => { const L = Duel.foe(st).look, a = mk(52, 48), g = a.getContext('2d'); if (L.rig === 'sir' || L.rig === 'god') Sir.mug(g, L.rig === 'god'); else if (L.drake) { g.fillStyle = '#20224c'; g.fillRect(0, 0, 52, 48); for (const [x, y, r] of [[26, 24, 9], [10, 12, 1], [42, 10, 1], [44, 34, 1], [9, 36, 1], [18, 6, 1], [33, 42, 1]]) for (let i = -r; i <= r; i++) { const h = r > 1 ? Math.max(0, Math.round(3 / (Math.abs(i) + .7) - .3)) : 0; g.fillStyle = r > 1 ? '#fff4c8' : '#aebcff'; g.fillRect(x + i, y - h, 1, h * 2 + 1); g.fillRect(x - h, y + i, h * 2 + 1, 1); } } else { const o = body(L, 'idle', 0); g.fillStyle = '#3a2748'; g.fillRect(0, 0, 52, 48); g.drawImage(o.img, (L.rig ? 25 : 26) - o.ox, (L.rig ? 83 : L.horse ? 54 : 46) - o.oy); } return url(a, 4, 52, 48, 0, 0); });
return { frame, mug, body, steed, weapon, TIP, Buf, C, ramp, memo, land, rail, tower, tree, rock, slab, jars, blocks, brazier, tuft, sotdae, flag, palisade, wall, gate, gateTop, hut, ger, backdrop, ground, soil, finish, landAhead, backAhead, ENV, hash, noise, icon, portrait, mk, POSE, clear, sweep, get held() { return cache.size; } };
})();
