'use strict';
/* 캠페인의 무대 그림: 2026년의 교실, 기억이 스러지는 어둠, 1592년의 마을.
   대사와 순서는 story.js 에 있고 여기서는 그리기만 한다. 전장과 같은 굵기의 도트를 쓴다. 자리의 단위는 도트 한 칸 */
const Scene = (() => {
  const { Buf, C, ramp, memo, hash, noise, mk } = Pix, INK = C('#1c1026'), DIM = C('#07040b'), SKIN = ramp('#c98f74'), FONT = '"Gowun Dodum","Malgun Gothic",sans-serif';
  const LOOK = {
    uniform: { hero: 1, kid: 1, robe: '#46527a', trim: '#d8d2c4', legs: '#575368', shoe: '#2c2430', hair: '#32263a', scale: .98 }, // 2026년의 나
    hemp: { hero: 1, kid: 2, robe: '#c9b48c', trim: '#8a7048', legs: '#d6c6a2', shoe: '#9c7a4c', hair: '#32263a', scale: .98 }, // 1592년의 나. 기운 베옷
    elder: { robe: '#ddd3bd', trim: '#8a5a3c', hat: 'band', beard: 4.5, hair: '#b9b0ae', legs: '#cfc4ac', shoe: '#8a6a44', scale: 1.02 }
  };
  const cl = v => v < 0 ? 0 : v > 1 ? 1 : v, un = v => [v & 255, v >> 8 & 255, v >> 16 & 255], up = (r, g, b) => (255 << 24 | Math.min(255, b) << 16 | Math.min(255, g) << 8 | Math.min(255, r)) >>> 0;
  /* 두 색 사이를 바둑판 무늬로 섞는 문턱 */
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), bay = (x, y) => BAY[(y & 3) << 2 | x & 3];
  /* 이음매 없이 이어 붙는 얼룩 한 장. 안개와 타는 글자가 함께 쓴다 */
  const TILE = (() => {
    const a = new Float32Array(65536), per = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const h = (u, v) => hash(u % p, v % p, s), A = h(i, j), B = h(i + 1, j), D = h(i, j + 1), E = h(i + 1, j + 1); return A + (B - A) * f + (D - A) * g + (A - B - D + E) * f * g; };
    let lo = 9, hi = -9; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = per(x / 32, y / 32, 8, 1) * .55 + per(x / 16, y / 16, 16, 2) * .28 + per(x / 8, y / 8, 32, 3) * .17; a[y << 8 | x] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < 65536; i++) a[i] = (a[i] - lo) / (hi - lo); return a;
  })(), tile = (x, y) => TILE[(y & 255) << 8 | x & 255];
  const layer = () => { const o = { w: 0, h: 0 }; return (w, h) => { if (o.w !== w || o.h !== h) { o.w = w; o.h = h; o.cv = mk(w, h); o.g = o.cv.getContext('2d'); o.im = o.g.createImageData(w, h); o.d = new Uint32Array(o.im.data.buffer); o.at = -1; } return o; }; };
  const fogL = layer(), vigL = layer(), mixL = layer(), put = (c, o) => { o.g.putImageData(o.im, 0, 0); c.drawImage(o.cv, 0, 0); };
  const spr = (b, ox, oy) => ({ img: b.canvas(), white: b.canvas(C('#ffffff')), dark: b.canvas(C('#120a1e')), ox, oy, d: b.d, w: b.w, h: b.h }), stamp = (c, o, x, y) => c.drawImage(o.img, Math.round(x) - o.ox, Math.round(y) - o.oy);

  /* ───────── 교실 ───────── */
  const RW = 460, RH = 350, COLS = [106, 168, 230, 292, 354], ROWS = [172, 216, 260, 304], ME = { x: 230, y: 216 }, SIR = { x: 262, y: 132 };
  /* 글자를 도트로 옮긴다 */
  const glyph = (s, px, fam = FONT) => memo('gl' + s + px, () => { const a = mk(8, 8), g = a.getContext('2d'), f = `${px}px ${fam}`; g.font = f; const w = Math.ceil(g.measureText(s).width) + 6, h = Math.ceil(px * 1.4); a.width = w; a.height = h; g.font = f; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, 3, h / 2 + 1); const q = g.getImageData(0, 0, w, h).data, m = new Uint8Array(w * h); for (let i = 0; i < m.length; i++) m[i] = q[i * 4 + 3] > 112 ? 1 : 0; return { w, h, m }; });
  const write = (b, s, px, x, y, col, wear = 0) => { const o = glyph(s, px); for (let v = 0; v < o.h; v++) for (let u = 0; u < o.w; u++) if (o.m[v * o.w + u] && hash(u + x, v + y, 7) >= wear) b.set(x + u, y + v, col); return o.w; };
  /* 왼쪽 창에서 드는 노을. 벽과 바닥에 밝고 어두운 여섯 단으로 앉는다 */
  function dusk(b) {
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
      const i = y * RW + x, p = b.d[i]; if (!p) continue; let k = .9 - x / RW * .34, warm = .16;
      if (y > 112) { const v = y - 112 - x * .36; for (const w of [-14, 52, 118]) { const q = v - w; if (x > 12 && q > 0 && q < 42 && !(q > 19 && q < 23) && (x - 12) % 58 > 3) { const f = 1 - x / 330; if (f > 0) { k += .5 * f; warm += .55 * f; } } } } else k += .1 * (1 - x / RW);
      k = Math.floor(k * 9 + bay(x, y)) / 9; warm = Math.floor(warm * 6 + bay(x + 1, y + 2)) / 6; const [r, g, a] = un(p); b.d[i] = up(r * k * (1 + .2 * warm), g * k * (1 - .02 * warm), a * k * (1.06 - .34 * warm));
    }
  }
  function shell(b) {
    const wall = ramp('#b3a596', .7), low = ramp('#8d7d78', .8), fl = ramp('#a58a76', .8), wood = ramp('#8a6a58'), wh = C('#ddd6c8');
    b.box(0, 0, RW, 96, wall[2]); b.box(0, 0, RW, 3, wall[1]); b.box(0, 92, RW, 20, (x, y) => y < 94 ? low[3] : y > 109 ? low[0] : x % 23 === 0 ? low[1] : low[2]);
    for (let y = 112; y < RH; y++) { const r = (y - 112) / 9 | 0; for (let x = 0; x < RW; x++) { const X = x + (r * 37) % 71, n = X / 71 | 0, e = hash(n, r, 4); b.d[y * RW + x] = (y - 112) % 9 === 0 ? fl[0] : X % 71 === 0 ? fl[1] : hash(x >> 3, y, 9) < .07 ? fl[1] : e < .3 ? fl[1] : e > .86 ? fl[3] : fl[2]; } }
    b.box(112, 112, 246, 14, (x, y) => y < 114 ? fl[3] : y > 123 ? fl[0] : (x % 41 ? wood[2] : wood[1])); // 교단
    // 칠판
    b.box(118, 38, 230, 54, wood[1]); b.box(118, 38, 230, 2, wood[3]); const G4 = ramp('#46605a', .7); b.box(122, 42, 222, 44, (x, y) => { const v = tile(x * 1.4, y * 4) + (bay(x, y) - .5) * .34; return v > .84 ? G4[3] : v < .2 ? G4[1] : G4[2]; }); b.box(122, 88, 222, 3, wood[3]); for (const [x, w, q] of [[150, 6, wh], [159, 4, C('#d8b26a')], [300, 13, C('#5a5566')]]) b.box(x, 86, w, 3, q);
    const ch = C('#e9e6da'), ch2 = C('#b9c4ba'), red = C('#e0a08c'); write(b, '임진왜란', 15, 126, 42, ch, .02); write(b, '1592', 15, 136, 60, red, .05); write(b, '병자호란', 15, 276, 42, ch, .02); write(b, '1636', 15, 287, 60, red, .05); for (let x = 180; x < 276; x++) if (hash(x, 3) > .12) b.set(x, 69 + (hash(x >> 3, 1) * 2 | 0), ch2); b.line(270, 65, 276, 69, 1, ch2); b.line(270, 74, 276, 70, 1, ch2); write(b, '44년', 11, 214, 54, ch2, .1);
    // 태극기, 시계 자리, 시간표, 게시판, 스피커
    b.box(221, 14, 24, 17, wood[0]); b.box(223, 16, 20, 13, wh); b.ell(233, 21.5, 3.6, 2, C('#b0504e')); b.ell(233, 23.5, 3.6, 2, C('#4a5c8c')); for (const [x, y] of [[225, 18], [238, 18], [225, 25], [238, 25]]) b.box(x, y, 3, 2, INK);
    b.box(268, 15, 15, 12, wood[1]); b.box(270, 17, 11, 8, INK); for (let i = 0; i < 9; i++) b.set(271 + i, 18 + i % 3 * 2, wood[2]);
    b.box(378, 36, 62, 46, wood[1]); b.box(381, 39, 56, 40, C('#a88e70')); for (const [x, y, w, h, q] of [[385, 43, 14, 18, wh], [403, 42, 18, 12, C('#c9b7a0')], [424, 46, 10, 14, C('#93a3a0')], [402, 58, 12, 16, C('#d6c9b4')], [418, 64, 15, 11, wh], [386, 65, 11, 9, C('#c79a86')]]) { b.box(x, y, w, h, q); for (let j = 2; j < h - 2; j += 2) b.box(x + 2, y + j, w - 4 - (j * 3) % 5, 1, wood[1]); }
    b.box(30, 42, 40, 32, wood[1]); b.box(32, 44, 36, 28, wh); for (let i = 1; i < 6; i++) b.box(32 + i * 6, 44, 1, 28, low[3]); for (let i = 1; i < 5; i++) b.box(32, 44 + i * 6, 36, 1, low[3]); b.box(32, 44, 36, 4, C('#8a90a4'));
    b.box(82, 52, 22, 58, wood[0]); b.box(83, 53, 20, 56, wood[2]); b.box(86, 57, 14, 18, INK); b.box(87, 58, 12, 16, C('#8f8878')); b.box(97, 82, 3, 3, C('#d8b26a')); // 앞문
    // 창이 난 왼쪽 벽, 복도 쪽 벽
    b.box(0, 0, 12, RH, low[0]); for (let y = 20; y < RH; y += 66) { b.box(2, y, 8, 48, C('#ffd9a4')); b.box(2, y + 22, 8, 3, low[1]); b.box(9, y, 1, 48, C('#fff2d2')); } b.box(RW - 12, 0, 12, RH, low[0]); b.box(RW - 12, 0, 2, RH, low[2]);
  }
  /* 책상. kind 1: 내 책상(펼친 역사책) */
  const desk = kind => memo('dsk' + kind, () => {
    const b = new Buf(40, 30), T = ramp('#c2a27c', .8), M = ramp('#6d6876'), w = C('#e4dccb'); for (const x of [5, 33]) b.box(x, 15, 2, 12, M[1]); b.box(3, 5, 34, 10, (x, y) => y < 6 ? T[3] : hash(x >> 2, y, 3) < .16 ? T[1] : T[2]); b.box(3, 15, 34, 3, T[0]); b.box(6, 18, 28, 2, M[0]);
    if (kind === 1) { b.poly([11, 7, 19.5, 6, 19.5, 13, 10, 13.6], w); b.poly([20.5, 6, 29, 7, 30, 13.6, 20.5, 13], w); for (const [x, n] of [[12, 6], [22, 6]]) for (let j = 0; j < 3; j++) b.box(x, 8 + j * 2, n - j % 2, 1, C('#a39c94')); b.box(24, 8, 4, 3, C('#a86a5a')); b.line(32, 7, 35, 12, 1, C('#d8b26a')); }
    else if (kind === 2) { b.box(9, 7, 12, 7, C('#7f8ca0')); b.box(10, 8, 10, 1, w); b.box(24, 8, 9, 3, C('#a07c88')); } else if (kind === 3) { b.box(12, 7, 14, 7, w); b.line(28, 8, 32, 12, 1, M[3]); } else b.box(8, 8, 9, 5, C('#8d9a86')); b.outline(INK); return spr(b, 20, 27);
  });
  /* 앞을 보고 앉은 뒷모습. 0 짧은 머리, 1 단발, 2 묶은 머리, 3 엎드려 잠, 4 갈색 머리, 5 나 */
  const pupil = v => memo('pup' + v, () => {
    const b = new Buf(34, 44), R = ramp('#46527a'), H = ramp(['#30283a', '#3a2c34', '#2c2636', '#4a3a3c', '#5a4440', '#32263a'][v]), W = ramp('#94775e'), x = 17, z = v === 3 ? 5 : 0;
    b.box(8, 38, 2, 5, W[0]); b.box(24, 38, 2, 5, W[0]); b.poly([x - 8.6, 33, x - 9.6, 25 + z * .4, x - 6, 21 + z * .4, x + 6, 21 + z * .4, x + 9.6, 25 + z * .4, x + 8.6, 33], R); b.line(x - 8, 26, x - 9, 32, 1, R[0]); b.line(x + 8, 26, x + 9, 32, 1, R[0]); b.line(x, 23, x, 32, 1, R[1]);
    if (v === 3) { b.ell(x - 9, 19, 4, 2.6, R); b.ell(x + 9, 19, 4, 2.6, R); b.ell(x + 1, 16.5, 6.6, 5.2, H); b.line(x - 2, 14, x + 3, 13, 1, H[3]); }
    else {
      b.box(x - 2.4, 18, 5, 4, SKIN[1]); b.box(x - 4, 20.6, 8, 1.6, C('#ded6c6')); b.box(x - 6.6, 12.6, 2, 3, SKIN[1]); b.box(x + 5, 12.6, 2, 3, SKIN[2]); b.ell(x, 11.6, 6.3, 6.6, H); b.line(x - 3, 7, x + 2, 6, 1, H[3]); b.line(x - 4.6, 10, x - 3.4, 8, 1, H[3]);
      if (v === 1) b.poly([x - 6.4, 11, x + 6.4, 11, x + 6.8, 19.4, x - 6.8, 19.4], H); if (v === 2) { b.line(x, 12, x + 1, 25, 3.6, H); b.box(x - 1, 17, 3.6, 1.6, C('#8f86a8')); } if (v === 5) { b.line(x + 1, 6, x + 4, 2.4, 1.5, H[2]); b.line(x + 9, 26, x + 7.4, 17, 2.6, R); b.box(x + 5.6, 14.6, 3, 3, SKIN[2]); } // 나는 턱을 괴고 있다
    }
    b.box(8, 33, 18, 7, (u, w) => W[w < 34 ? 3 : w > 38 ? 0 : 2]); b.outline(INK); return spr(b, x, 41);
  });
  /* 선생님. 교실 쪽을 보고 선 앞모습. m 입(0 다묾, 1, 2), a 팔(0 책을 듦, 1 칠판을 가리킴, 2 분필이 부러진 손) */
  const teacher = (m, a) => memo('sir' + m + a, () => {
    const b = new Buf(56, 60), x = 28, S = ramp('#d3cbbc', .8), K = ramp('#6d6478'), L = ramp('#4c4658'), H = ramp('#3a333e');
    for (const q of [-3.4, 3.4]) { b.line(x + q * .8, 40, x + q, 54, 4.4, L); b.box(x + q - 2.6, 53, 5.4, 3, C('#2c2430')); } b.poly([x - 7.4, 24, x + 7.4, 24, x + 7.8, 33, x + 6.8, 42, x - 6.8, 42, x - 7.8, 33], S); b.poly([x - 6, 24, x - 1.6, 24, x + .2, 31, x - .6, 41.6, x - 6.6, 41.6], K); b.poly([x + 6, 24, x + 1.8, 24, x + .4, 31, x + .8, 41.6, x + 6.6, 41.6], K); b.poly([x - 1, 24.4, x + 1.6, 24.4, x + 1.8, 32, x + .3, 34.6, x - 1.2, 32], C('#8a4444')); b.box(x - 6.6, 41, 13.4, 1.6, H[0]);
    // 왼팔에는 늘 책을 받쳐 든다
    b.line(x + 7.4, 26, x + 10, 34, 3.8, S); b.line(x + 10, 34, x + 4.6, 36.6, 3.4, S); b.poly([x + .6, 33.4, x + 7, 32, x + 8.4, 38, x + 1.8, 39.4], C('#a86a5a')); b.line(x + 1.4, 34, x + 7, 32.8, 1, C('#efe6d4')); b.box(x + 3, 38, 3, 2.4, SKIN[2]);
    if (!a) { b.line(x - 7.4, 26, x - 9.6, 34, 3.8, S); b.line(x - 9.6, 34, x - 8.6, 40, 3.2, S); b.box(x - 10, 40, 3, 3, SKIN[2]); } else { b.line(x - 7.4, 26, x - 13, 24, 3.8, S); b.line(x - 13, 24, x - 16.6, 15, 3.2, S); b.box(x - 18.4, 11.6, 3.4, 3.4, SKIN[2]); if (a === 1) b.line(x - 18, 11, x - 20, 7.6, 1.5, C('#f2eee2')); else b.box(x - 18.6, 9.6, 2, 2, C('#f2eee2')); }
    b.box(x - 2.4, 20, 5, 5, SKIN[1]); b.poly([x - 4, 23, x, 26.4, x + 4, 23, x + 2, 22, x - 2, 22], S[3]); b.ell(x, 13.6, 6.2, 7, SKIN); b.box(x - 7, 12, 1.8, 3.4, SKIN[1]); b.box(x + 5.4, 12, 1.8, 3.4, SKIN[2]);
    b.poly([x - 6.6, 12, x - 6.8, 7.6, x - 4, 5, x + 2, 4.4, x + 6, 6.6, x + 6.8, 12, x + 5.4, 9.6, x + 1, 8.6, x - 2.6, 9.8, x - 5.2, 9.4], H); b.line(x - 3, 6, x + 2, 5.4, 1, H[3]); // 단정한 가르마
    for (const q of [-5, 1]) { b.box(x + q, 12, 4, 1, INK); b.box(x + q, 15, 4, 1, INK); b.box(x + q, 12, 1, 4, INK); b.box(x + q + 3, 12, 1, 4, INK); b.box(x + q + 1, 13, 2, 2, C('#e6ddd0')); b.box(x + q + 1, 13, 1, 2, INK); } b.box(x - 1, 13, 2, 1, INK); b.box(x - .4, 15.6, 1.4, 1.4, SKIN[1]);
    if (m === 2) b.box(x - 1.6, 17.6, 4, 2.6, C('#4a1a22')); else if (m === 1) b.box(x - 1, 18, 2.6, 1.6, C('#4a1a22')); else b.box(x - 1.6, 18.4, 3.6, 1, C('#8a4a40')); b.outline(INK); return spr(b, x, 56);
  });
  const lectern = () => memo('lec', () => { const b = new Buf(44, 34), W = ramp('#8f6a52'); b.box(4, 8, 36, 23, (x, y) => W[x > 34 ? 0 : y < 10 ? 1 : 2]); b.box(8, 14, 28, 13, W[1]); b.box(2, 4, 40, 6, W[3]); b.box(2, 9, 40, 1, W[0]); b.box(8, 3, 10, 3, C('#e4dccb')); b.outline(INK); return spr(b, 22, 31); });
  const SEAT = [[0, 1, 4, 3, 2], [4, 2, 5, 0, 1], [3, 0, 1, 4, 0], [1, 4, 0, 2, 3]], BOOK = i => 2 + i % 3;
  /* 빈 교실 한 장. seats 를 주면 책상과 의자까지 그려 넣는다 */
  const room = () => memo('room', () => { const b = new Buf(RW, RH); shell(b); dusk(b); return { img: b.canvas(), d: b.d }; });

  /* 먹물 안개. (hx, hy) 를 가운데로 F 만큼 번진 흑백의 결 */
  const FOG = ['#0a070f', '#211d29', '#4b4654', '#9d97a0', '#ece6dc'].map(C);
  function fog(c, w, h, hx, hy, F, t) {
    const o = fogL(w, h), k = Math.floor(t * 18); if (o.at !== k) { o.at = k; t = k / 18; const d = o.d; let i = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
        const dx = x - hx, dy = (y - hy) * 1.5, r = Math.sqrt(dx * dx + dy * dy); if (r > F + 52) { d[i] = 0; continue; }
        const a = tile(x * .9 + t * 8, y * 1.3 - t * 5), n = tile(x * 1.1 + a * 74 - t * 4, y * 1.5 + a * 58 + t * 3), s = (F - r + (n - .5) * 104) / 46; if (s <= bay(x, y) * .95) { d[i] = 0; continue; }
        const m = tile(x * .8 + n * 66 + 90, y * 1.2 + a * 62 - t * 6 + 40), v = Math.abs(m - .56); d[i] = FOG[v < .009 ? 4 : v < .026 ? 3 : m < .42 ? 0 : m < .66 ? 1 : m < .74 ? 2 : 1];
      }
    } put(c, o);
  }
  /* 가장자리부터 어두워지는 시야. k 0 맑음, 1 캄캄함 */
  const NIGHT = [0, 58, 112, 162, 212, 255].map(a => (a << 24 | 11 << 16 | 4 << 8 | 7) >>> 0);
  function dim(c, w, h, k, t) {
    if (k <= .02) return; const o = vigL(w, h), z = Math.floor(t * 15); if (o.at !== z || o.k !== k) { o.at = z; o.k = k; t = z / 15; const d = o.d; let i = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = (x / w - .5) * 2, v = (y / h - .5) * 2, e = (Math.sqrt(u * u + v * v) - 1.62 + 1.72 * k) / .62 + (tile(x * .8 + t * 5, y - t * 2) - .5) * .5; d[i] = NIGHT[Math.floor(cl(e) * 4.94 + bay(x, y) * .98)]; }
    } put(c, o);
  }
  const grey = (c, w, h, a) => { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'saturation'; c.globalAlpha = Math.min(1, a); c.fillStyle = '#808080'; c.fillRect(0, 0, w, h); c.restore(); };

  function classroom(c, w, h, V) {
    const r = room(), ox = Math.round(w / 2 - V.cx), oy = Math.round(h / 2 - V.cy), T = V.still ? V.stillT : V.t; c.fillStyle = '#0b0810'; c.fillRect(0, 0, w, h); c.drawImage(r.img, ox, oy);
    { const X = ox + 372, Y = oy + 20; c.fillStyle = '#241726'; c.beginPath(); c.arc(X + .5, Y + .5, 9, 0, TAU); c.fill(); c.fillStyle = '#d8cfbd'; c.beginPath(); c.arc(X + .5, Y + .5, 7.4, 0, TAU); c.fill(); const hand = (a, l, col) => { c.fillStyle = col; for (let i = 0; i <= l; i++) c.fillRect(Math.round(X + Math.cos(a) * i), Math.round(Y + Math.sin(a) * i), 1, 1); }; hand(.5, 3, '#1c1026'); hand(-.4, 5, '#1c1026'); hand(Math.floor(T) * TAU / 60 - 1, 5, '#b0504e'); }
    const list = [[SIR.y, () => stamp(c, teacher(V.mouth, V.arm), ox + SIR.x, oy + SIR.y - (T * 1.4 % 2 < 1 ? 0 : 1) * (V.still ? 0 : 1))], [SIR.y + 3, () => stamp(c, lectern(), ox + 206, oy + 136)]];
    ROWS.forEach((y, j) => COLS.forEach((x, i) => { if (x === ME.x && y === ME.y) return; const v = SEAT[j][i], n = j * 5 + i; list.push([y - 16, () => stamp(c, desk(BOOK(n)), ox + x, oy + y - 16)], [y, () => stamp(c, pupil(v), ox + x, oy + y - (v !== 3 && (T * .7 + n * .37) % 3 < .5 ? 1 : 0))]); }));
    list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
    c.fillStyle = 'rgba(255,226,176,.55)'; for (let i = 0; i < 26; i++) { const x = 20 + (hash(i, 1) * 230 + T * (3 + hash(i, 2) * 5)) % 230, y = 120 + (hash(i, 3) * 190 + Math.sin(T * .6 + i) * 8 - T * 2 % 190 + 190) % 190; if (Math.abs((y - 112 - x * .36 + 14) % 66 - 20) < 22) c.fillRect(ox + x | 0, oy + y | 0, 1, 1); } // 빛 속의 먼지
    if (V.fog > 0) fog(c, w, h, ox + ME.x, oy + ME.y - 12, V.fog, V.t);
    stamp(c, desk(1), ox + ME.x, oy + ME.y - 16); stamp(c, pupil(5), ox + ME.x, oy + ME.y - (T * .55 % 2 < .3 ? 1 : 0));
    if (V.bit) { c.fillStyle = '#f6f2e6'; c.fillRect(ox + V.bit.x | 0, oy + V.bit.y | 0, 2, 2); }
    grey(c, w, h, V.grey); dim(c, w, h, V.vig, V.t);
  }

  /* ───────── 기억의 침식 ───────── */
  /* 두 바닥을 점마다 바꿔 치운다: 빛바랜 교실과, 그 아래에 깔려 있던 낡은 흙바닥 */
  const plots = () => memo('plots', () => {
    const a = mk(RW, RH), g = a.getContext('2d'); g.drawImage(room().img, 0, 0); ROWS.forEach((y, j) => COLS.forEach((x, i) => { if (x === ME.x && y === ME.y) return stamp(g, desk(1), x, y - 16); stamp(g, desk(BOOK(j * 5 + i)), x, y - 16); const o = pupil(0); g.drawImage(o.img, 0, 31, o.w, 13, x - o.ox, y - o.oy + 31, o.w, 13); })); grey(g, RW, RH, .86); // 앉아 있던 아이들은 없고 의자만 남았다
    const q = g.getImageData(0, 0, RW, RH), b = new Buf(RW, RH), D = ramp('#7a5f4a'), dk = C('#2e2026'), S = ramp('#b99c62'), r = rng(12);
    for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const n = tile(x * 1.3 + 40, y * 1.9) + (hash(x >> 1, y, 3) - .5) * .12; b.d[y * RW + x] = D[n < .3 ? 0 : n < .56 ? 1 : n < .9 ? 2 : 3]; }
    for (let i = 0; i < 46; i++) { let x = r() * RW, y = r() * RH, e = r() * TAU; for (let j = 0; j < 30; j++) { b.set(x, y, dk); b.set(x, y + 1, D[2]); e += r() - .5; x += Math.cos(e); y += Math.sin(e) * .7; } }
    for (let i = 0; i < 300; i++) { const x = r() * RW, y = r() * RH, e = r() * 3; b.line(x, y, x + Math.cos(e) * 6, y + Math.sin(e) * 3, 1, S[r() * 4 | 0]); } for (let i = 0; i < 90; i++) { const x = r() * RW, y = r() * RH, s = 1 + r() * 2.4; b.ell(x, y, s + 1, s, D[3]); b.box(x - s, y + s, s * 2, 1, dk); }
    return { A: new Uint32Array(q.data.buffer), B: b.d };
  });
  const EMBER = ['#fff0c0', '#ff9a4a', '#a83a28', '#1a0d14'].map(C);
  function floorMix(c, w, h, V) {
    const { A, B } = plots(), o = mixL(w, h), d = o.d, ox = Math.round(V.cx - w / 2), oy = Math.round(V.cy - h / 2), t = V.t, E = V.earth * 1.42; let i = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const X = x + ox, Y = y + oy, dx = X - ME.x, dy = (Y - ME.y) * 1.45, r = Math.sqrt(dx * dx + dy * dy), e = (V.light - r) / 60 + (tile(X * .9 + t * 6, Y * 1.2 - t * 4) - .5) * .7; if (e < bay(x, y) || X < 0 || Y < 0 || X >= RW || Y >= RH) { d[i] = DIM; continue; }
      const g = E - tile(X * 1.5 + 30, Y * 2.1) * .72 - r / 300, j = Y * RW + X; d[i] = g > .055 ? B[j] : g > .034 ? EMBER[3] : g > .02 ? EMBER[2] : g > .009 ? EMBER[1] : g > 0 ? EMBER[0] : A[j];
    } o.g.putImageData(o.im, 0, 0); c.drawImage(o.cv, 0, 0);
  }
  /* 교복 위에 베옷이 겹친다. 두 줄씩 다른 때에 뒤집히고, 뒤집히기 직전에 옆으로 떤다 */
  function me(c, w, h, V) {
    const f = Math.floor(V.t * 2.2), p = V.slump ? 'stag' : 'idle', a = Pix.body(LOOK.uniform, p, V.slump ? 0 : f), b = Pix.body(LOOK.hemp, p, V.slump ? 0 : f), X = Math.round(w / 2 + ME.x - V.cx), Y = Math.round(h / 2 + ME.y - V.cy), s = V.swap, k = Math.floor(V.t * 16), n = a.img.height;
    c.fillStyle = 'rgba(10,4,16,.55)'; for (let v = -2; v < 3; v++) c.fillRect(X - 9 + Math.abs(v) * 2, Y + v, 18 - Math.abs(v) * 4, 1);
    if (s <= 0 || s >= 1) { const o = s > 0 ? b : a; c.drawImage(o.img, X - o.ox, Y - o.oy); return; }
    for (let y = 0; y < n; y += 2) { const q = hash(y >> 1, k, 5) * .7 + y / n * .3, on = q < s, near = Math.abs(q - s) < .16, off = near ? Math.round((hash(y, k, 6) - .5) * 9) : 0, o = on ? b : a; c.globalAlpha = near ? .75 : 1; c.drawImage(o.img, 0, y, o.img.width, 2, X - o.ox + off, Y - o.oy + y, o.img.width, 2); if (near) { c.globalAlpha = .45; const z = on ? a : b; c.drawImage(z.img, 0, y, z.img.width, 2, X - z.ox - off, Y - z.oy + y, z.img.width, 2); } } c.globalAlpha = 1;
  }
  const ash = [];
  /* 떠올랐다가 타서 재가 되는 글자. q: { s 글, px 크기, t 지난 시간, T 전체, on 타기 시작하는 때 } */
  function word(c, w, h, q, dt) {
    if (q.t < 0 || q.t > q.T) return; const o = glyph(q.s, q.px), X = Math.round(w / 2 - o.w / 2), Y = Math.round(h * .33 - o.h / 2 - q.t * 2.4), p = (q.t - q.on) / (q.T - q.on), al = cl(q.t / .45), W = C('#f6eedb'), K = C('#120b18');
    if (!q.cv) { q.cv = mk(o.w + 2, o.h + 2); q.g = q.cv.getContext('2d'); q.im = q.g.createImageData(o.w + 2, o.h + 2); q.d = new Uint32Array(q.im.data.buffer); q.gone = new Uint8Array(o.w * o.h); } const d = q.d, n = o.w + 2; d.fill(0);
    const seed = q.px * 7 + q.s.length * 31, th = (x, y) => tile(x * 2.4 + seed, y * 3.4 + seed) * .62 + x / o.w * .3 + (1 - y / o.h) * .06;
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const i = y * o.w + x, v = o.m[i]; if (!v || q.gone[i]) continue; if (hash(x, y, 2) > al) continue; const e = p > 0 ? p * 1.12 - th(x, y) : -1; if (e > .13) { q.gone[i] = 1; if (dt && hash(x, y, 9) < .3) ash.push({ x: X + x, y: Y + y, vx: rnd(2, 20), vy: rnd(-26, -4), t: rnd(1.2, 2.8), col: ['#e2dbd0', '#a29c9c', '#5d565e', '#ff9a4a'][rnd(4) | 0], s: rnd(6) }); continue; }
      const j = (y + 1) * n + x + 1; d[j] = e > .075 ? EMBER[3] : e > .04 ? EMBER[2] : e > .016 ? EMBER[1] : e > 0 ? EMBER[0] : v === 2 ? K : W; for (const m of [j - 1, j + 1, j - n, j + n]) if (!d[m]) d[m] = K; }
    q.g.putImageData(q.im, 0, 0); c.drawImage(q.cv, X - 1, Y - 1);
  }
  function ashes(c, dt) { for (let i = ash.length - 1; i >= 0; i--) { const a = ash[i]; a.t -= dt; if (a.t <= 0) { ash.splice(i, 1); continue; } a.vx += dt * 14; a.vy -= dt * 5; a.x += (a.vx + Math.sin(a.t * 4 + a.s) * 12) * dt; a.y += a.vy * dt; c.globalAlpha = Math.min(1, a.t); c.fillStyle = a.col; c.fillRect(a.x | 0, a.y | 0, a.s > 4 ? 2 : 1, 1); } c.globalAlpha = 1; if (ash.length > 700) ash.splice(0, ash.length - 700); }
  function dream(c, w, h, V) {
    const dt = clamp(V.t - (V.was ?? V.t), 0, .1); V.was = V.t; floorMix(c, w, h, V); if (V.light > 24) me(c, w, h, V);
    if (V.rain > .01) { const n = V.rain * 190 | 0; c.fillStyle = 'rgba(176,190,214,.5)'; for (let i = 0; i < n; i++) { const s = 1 + hash(i, 4), x = (hash(i, 1) * (w + 60) - V.t * 26 * s % (w + 60) + w + 60) % (w + 60) - 30, y = (hash(i, 2) * h + V.t * 330 * s) % (h + 20) - 10, l = 4 * s | 0; c.fillRect(x | 0, y | 0, 1, l); c.fillRect((x | 0) - 1, (y | 0) + l, 1, l); } c.fillStyle = 'rgba(200,212,230,.45)'; for (let i = 0; i < n / 5; i++) { const k = Math.floor(V.t * 9 + i * .7), x = hash(i, k, 1) * w | 0, y = h * .35 + hash(i, k, 2) * h * .65 | 0; c.fillRect(x - 1, y, 3, 1); } }
    if (V.red > .01) { const f = V.red * (.75 + .25 * Math.sin(V.t * 9) * Math.sin(V.t * 5.3)); for (let y = 0; y < h * .5; y++) { const a = f * (1 - y / (h * .5)) ** 1.6; c.fillStyle = `rgba(206,52,34,${(Math.floor(a * 9) / 9 * .8).toFixed(2)})`; c.fillRect(0, y, w, 1); } }
    for (const q of V.words) word(c, w, h, q, dt); ashes(c, dt); dim(c, w, h, V.vig, V.t);
  }

  /* 족자 뒤의 어둠. 불티만 떠오른다 */
  function empty(c, w, h, V) { c.fillStyle = '#0a0610'; c.fillRect(0, 0, w, h); if (V.red <= 0) return; for (let y = h >> 1; y < h; y++) { c.fillStyle = `rgba(150,36,30,${(Math.floor((y / h * 2 - 1) ** 2 * 9) / 9 * .5 * V.red).toFixed(2)})`; c.fillRect(0, y, w, 1); } for (let i = 0; i < 46; i++) { const s = .5 + hash(i, 1), y = h - (hash(i, 2) * h + V.t * 26 * s) % (h + 10), x = (hash(i, 3) * w + Math.sin(V.t * s + i) * 9) % w; c.fillStyle = i % 3 ? '#ff8a4a' : '#ffd98a'; c.globalAlpha = Math.max(0, y / h - .1); c.fillRect(x | 0, y | 0, i % 5 ? 1 : 2, 1); } c.globalAlpha = 1; }

  /* ───────── 1592년의 마을 ───────── */
  const TH = ramp('#d6b06a'), MUD = ramp('#cfa67c'), LOG = ramp('#7d523f'), PLK = ramp('#a8795a');
  const thatch = (b, cx, cy, rx, ry, base) => { b.fill(cx - rx, cy - ry, cx + rx, base + 8, (x, y) => { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; return d < 1 && y < base + hash(x | 0, 3) * 5 - Math.abs(x - cx) / rx * 3; }, (x, y) => { const e = (y - cy + ry) / (base - cy + ry), k = hash(x, y >> 2, 6); return TH[e < .16 ? 3 : k < .26 ? 1 : e > .86 ? 0 : e < .5 && k > .7 ? 3 : 2]; }); for (let i = -4; i <= 4; i++) b.line(cx + i * rx * .16, cy - ry + 3 + i * i * .5, cx + i * rx * .245, base - 1, 1, TH[1]); for (const q of [.4, .68]) for (let x = cx - rx; x < cx + rx; x++) { const u = (x - cx) / rx, y = cy - ry * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - q) + (base - cy) * q; if (b.get(x | 0, y | 0)) b.set(x, y, TH[0]); } b.box(cx - rx * .4, cy - ry, rx * .8, 3, TH[1]); };
  /* 초가. open: 반쯤 열린 채 아무도 없는 방 */
  const cottage = (seed, open) => memo('cot' + seed + open, () => {
    const b = new Buf(164, 108), cx = 82, by = 102, P = ramp('#eee2c6', .8); b.box(26, 58, 112, 40, (x, y) => MUD[hash(x >> 1, y, seed) < .1 ? 1 : y > 90 ? 1 : 2]); for (let x = 26; x < 138; x += 8 + hash(x, seed) * 4 | 0) b.box(x, 94, 8, 6, ramp('#8d86a0')[hash(x, 1, seed) * 3 + .6 | 0]); for (const x of [26, 60, 98, 134]) b.box(x, 56, 4, 42, LOG);
    const door = (x, w) => { b.box(x - 1, 63, w + 2, 29, LOG[1]); b.box(x, 64, w, 27, P[2]); for (let i = 3; i < w; i += 4) b.box(x + i, 64, 1, 27, LOG[2]); for (let j = 68; j < 90; j += 5) b.box(x, j, w, 1, LOG[2]); b.box(x, 82, w, 9, P[1]); }; door(66, 13); if (open) { b.box(81, 63, 14, 29, C('#150c18')); b.box(93, 65, 5, 29, P[1]); b.box(93, 65, 1, 29, LOG[1]); } else door(82, 13);
    b.box(107, 68, 20, 14, LOG[1]); b.box(108, 69, 18, 12, seed % 2 ? C('#150c18') : P[1]); for (let i = 2; i < 18; i += 4) b.box(108 + i, 69, 1, 12, LOG[2]); b.box(56, 91, 48, 5, PLK[3]); b.box(56, 95, 48, 3, PLK[0]); for (let i = 0; i < 48; i += 9) b.box(56 + i, 91, 1, 4, PLK[1]); for (const x of [58, 100]) b.box(x, 98, 3, 4, LOG[0]); for (const x of [70, 86]) b.ell(x, 101, 4, 1.8, ramp('#8d86a0'));
    thatch(b, cx, 60, 78, 54, 60); if (seed % 2) for (let i = 0; i < 9; i++) { b.box(32 + i * 3, 64 + i % 3, 2, 5 + i % 2, C(i % 3 ? '#b8323a' : '#d8553f')); } else for (let i = 0; i < 6; i++) b.ell(33 + i * 4, 67 + i % 2 * 2, 1.8, 2.4, ramp('#e0c98a')); b.outline(INK); return spr(b, cx, by);
  });
  /* 창고. 문이 활짝 열려 있고 어둠 속에 연장이 걸려 있다 */
  const barn = () => memo('barn', () => {
    const b = new Buf(160, 108), cx = 80, by = 102, T = C('#6d5f62'), K = C('#160d1a'); b.box(22, 56, 116, 44, (x, y) => PLK[x % 9 === 0 ? 0 : hash(x, y >> 3, 2) < .2 ? 1 : x % 9 === 1 ? 3 : 2]); for (const x of [22, 52, 102, 134]) b.box(x, 54, 4, 46, LOG); b.box(56, 58, 46, 42, K); b.line(62, 60, 62, 84, 1.4, T); b.line(58, 84, 66, 84, 2, T); for (let i = 0; i < 4; i++) b.box(58 + i * 2.4, 85, 1, 4, T); b.line(72, 60, 72, 78, 1.4, T); b.poly([69, 78, 76, 78, 74, 85, 71, 85], T); b.line(82, 61, 82, 74, 1.4, T); b.line(82, 74, 88, 77, 1.8, T); b.ell(93, 90, 7, 8, ramp('#5b4650')); b.box(88, 80, 11, 3, T);
    b.poly([40, 60, 54, 58, 54, 98, 40, 100], PLK[1]); b.line(42, 66, 52, 65, 1.6, LOG[0]); b.line(42, 90, 52, 89, 1.6, LOG[0]); for (let i = 0; i < 26; i++) { const x = 106 + hash(i, 1) * 26, l = 9 + hash(i, 2) * 14; b.line(x, 101, x + (hash(i, 3) - .5) * 8, 101 - l, 1, TH[hash(i, 4) * 4 | 0]); } thatch(b, cx, 62, 76, 50, 58); b.outline(INK); return spr(b, cx, by);
  });
  const well = () => memo('well', () => { const b = new Buf(56, 46), S = ramp('#8a86a4'); b.fill(6, 14, 46, 42, (x, y) => y > 22 ? Math.abs(x - 26) < 20 && y < 35 + Math.sqrt(Math.max(0, 1 - ((x - 26) / 20) ** 2)) * 7 : ((x - 26) / 20) ** 2 + ((y - 22) / 8.4) ** 2 < 1, (x, y) => { const r = y / 6 | 0; return S[y % 6 === 0 || (x + r * 5) % 11 === 0 ? 0 : hash((x + r * 5) / 11 | 0, r, 1) * 2.2 + .9 | 0]; }); b.ell(26, 22, 20, 8.4, S[3]); b.ell(26, 22, 14, 5.4, C('#20182e')); b.ell(27, 24, 9, 2.6, C('#4a7488')); b.box(45, 32, 9, 9, PLK); b.box(45, 35, 9, 1, INK); b.ell(49.5, 32, 4.5, 1.6, C('#20182e')); b.outline(INK); return spr(b, 26, 40); });
  /* 장독대 */
  const crocks = v => memo('crk' + v, () => { const b = new Buf(76, 54), S = ramp('#98909e'), O = ramp('#8a4f3c'), D = ramp('#6a3f3c'); b.ell(38, 44, 34, 7, S[0]); b.ell(38, 42, 34, 7, S[2]); for (let i = 0; i < 9; i++) b.line(8 + i * 7.4, 46 - Math.abs(i - 4) * .5, 9 + i * 7.4, 49 - Math.abs(i - 4) * 1.1, 1, S[0]); const jar = (x, y, r, h, K) => { b.fill(x - r, y - h, x + r, y, (u, w) => { const e = (y - w) / h; return Math.abs(u - x) < r * (e < .55 ? .62 + e * .7 : 1 - (e - .55) ** 2 * 1.5); }, (u, w) => { const q = (u - x) / r; return K[q < -.62 ? 1 : q < -.18 ? 3 : q < .42 ? 2 : q < .74 ? 1 : 0]; }); b.line(x - r * .8, y - h * .5, x + r * .8, y - h * .5, 1, K[0]); b.ell(x, y - h - .5, r * .86, r * .34, K[0]); b.ell(x, y - h - 2, r * .86, r * .32, K[2]); b.ell(x - 1, y - h - 2.6, r * .5, r * .15, K[3]); b.box(x - 1, y - h - 4.6, 3, 2, K[1]); }; for (const [x, y, r, h, q] of v ? [[24, 36, 10, 22, 0], [48, 36, 11, 24, 1], [36, 43, 8, 14, 0], [57, 43, 6, 10, 1]] : [[20, 37, 9, 18, 1], [38, 35, 11, 26, 0], [57, 38, 9, 19, 0], [29, 44, 7, 12, 0], [47, 45, 6, 10, 1]]) jar(x, y, r, h, q ? D : O); b.outline(INK); return spr(b, 38, 47); });
  /* 마을 어귀의 종. i: 흔들린 쪽 */
  const belfry = i => memo('bel' + i, () => { const b = new Buf(76, 98), x = 38, B = ramp('#a08a48'); for (const q of [12, 64]) { b.line(q, 94, q + (q < 38 ? 3 : -3), 24, 4, LOG); b.ell(q, 94, 5, 2.4, ramp('#8d86a0')); } b.box(10, 28, 56, 4, LOG); b.poly([3, 24, 12, 13, 64, 13, 73, 24], TH); b.box(3, 23, 70, 3, TH[0]); const s = i * 5, X = (u, v) => x + u + s * (v - 32) / 28; b.line(x, 32, X(0, 38), 38, 2, INK); b.poly([X(-5, 38), 38, X(5, 38), 38, X(8, 46), 46, X(9, 58), 58, X(12, 63), 63, X(-12, 63), 63, X(-9, 58), 58, X(-8, 46), 46], B); b.line(X(-10, 60), 60, X(10, 60), 60, 1.4, B[0]); b.line(X(-7, 47), 47, X(7, 47), 47, 1.2, B[0]); b.box(X(-1, 64) - i * 3, 63, 3, 4, INK); b.line(X(0, 66) - i * 3, 66, X(2, 78) - i * 8, 80, 1.2, ramp('#d8c9a0')[2]); b.outline(INK); return spr(b, x, 93); });
  /* 볏단. cut 이면 베여 쓰러진 것 */
  const sheaf = (seed, cut) => memo('shf' + seed + cut, () => { const b = new Buf(46, 48), x = 23, r = rng(seed + 3); if (!cut) { b.poly([x - 9, 45, x - 5, 26, x + 5, 26, x + 9, 45], TH); b.poly([x - 5, 26, x - 13, 6, x - 5, 2, x + 6, 2, x + 13, 7, x + 5, 26], TH); for (let i = 0; i < 24; i++) { const q = r() - .5, k = r(); b.line(x + q * 8, 26, x + q * (k < .5 ? 24 : 17), k < .5 ? 3 + r() * 6 : 44, 1, TH[r() * 4 | 0]); } b.box(x - 6, 24, 12, 3, LOG[1]); } else { b.poly([x - 9, 45, x - 6, 31, x + 6, 27, x + 9, 45], TH); for (let i = 0; i < 12; i++) { const q = r() - .5; b.line(x + q * 10, 30 - q * 4, x + q * 17, 44, 1, TH[r() * 4 | 0]); } b.line(x - 6, 31, x + 6, 27, 1.4, C('#fbeab8')); for (let i = 0; i < 18; i++) { const u = x + 4 + r() * 14, v = 41 + r() * 5; b.line(u, v, u + 3 + r() * 6, v + r() * 3 - 1.5, 1, TH[r() * 4 | 0]); } } b.outline(INK); return spr(b, x, 45); });
  /* 바람 한 점 없이 늘어진 빨래 */
  const laundry = () => memo('lau', () => { const b = new Buf(124, 66), W = ramp('#efe8da', .7), K = ramp('#a9b4c4', .7); for (const x of [6, 116]) b.line(x, 63, x + (x < 60 ? 2 : -2), 6, 3, LOG); for (let x = 8; x < 115; x++) b.set(x, 9 + Math.sin((x - 8) / 107 * Math.PI) * 5, LOG[1]); b.poly([20, 12, 46, 13, 45, 20, 40, 20, 40, 36, 26, 36, 26, 20, 19, 20], W); b.line(33, 13, 36, 24, 1, W[0]); b.poly([54, 14, 72, 14, 73, 44, 65, 44, 63, 26, 61, 44, 53, 44], W); b.poly([82, 13, 106, 12, 106, 40, 82, 41], K); for (const x of [88, 95, 101]) b.line(x, 14, x, 39, 1, K[1]); b.outline(INK); return spr(b, 62, 62); });
  /* 평상과, 먹다 만 밥 */
  const dais = () => memo('dais', () => { const b = new Buf(84, 42); for (const x of [8, 72]) b.box(x, 24, 4, 14, LOG[0]); b.poly([10, 8, 74, 8, 80, 24, 4, 24], (x, y) => PLK[(x - (y - 8) * (x < 42 ? -.2 : .2) | 0) % 9 === 0 ? 1 : y < 10 ? 3 : 2]); b.box(4, 24, 76, 4, PLK[0]); b.poly([28, 11, 54, 11, 57, 20, 25, 20], LOG[2]); b.ell(35, 14, 5, 2.8, ramp('#e8e2d6', .6)); b.ell(35, 12.8, 3.6, 1.7, C('#fffaf0')); b.ell(47, 15, 4, 2.3, ramp('#e8e2d6', .6)); b.ell(47, 14, 2.8, 1.2, C('#7a8f5a')); b.line(51, 19, 60, 21, 1, C('#d8b26a')); b.outline(INK); return spr(b, 42, 37); });
  /* 장승 */
  const guard = v => memo('jang' + v, () => { const b = new Buf(34, 86), x = 17, W = ramp(v ? '#a5674a' : '#8f6a52'); b.poly([x - 7, 82, x - 8, 18, x + 8, 18, x + 7, 82], W); if (v) { b.poly([x - 12, 18, x - 8, 8, x + 8, 8, x + 12, 18], ramp('#4a3c50')); b.box(x - 5, 3, 10, 6, ramp('#4a3c50')); } else b.poly([x - 9, 18, x - 6, 9, x, 5, x + 6, 9, x + 9, 18], ramp('#4a3c50')); for (const q of [-4, 4]) { b.ell(x + q, 27, 3.6, 3.6, C('#f4ead2')); b.ell(x + q, 27.4, 1.5, 1.7, INK); b.line(x + q * 1.9, 21.6, x + q * .3, 23.4, 1.6, INK); } b.poly([x - 1.6, 27, x + 1.6, 27, x + 3.4, 36, x - 3.4, 36], W[3]); b.box(x - 6, 40, 12, 6, C('#7a2230')); for (let i = 0; i < 6; i++) b.box(x - 5.4 + i * 2, 40, 1.4, i % 5 ? 2.6 : 4.6, C('#f4ead2')); for (let i = 0; i < 4; i++) { b.box(x - 3, 52 + i * 7, 6, 1.4, W[0]); b.box(x - 1, 50 + i * 7, 1.6, 5, W[0]); } b.outline(INK); return spr(b, x, 82); });
  const lowWall = seed => memo('lw' + seed, () => { const b = new Buf(100, 34), S = ramp('#98909e'), M = ramp('#b98f6c'); b.box(2, 10, 96, 22, M[1]); for (let y = 11; y < 30; y += 6) for (let x = 3 + (y / 6 | 0) % 2 * 5; x < 92; x += 9 + (hash(x, y, seed) * 5 | 0)) b.ell(x + 4, y + 3, 4.4, 2.8, hash(x, y, seed + 1) < .3 ? M : S); b.poly([0, 11, 4, 3, 96, 3, 100, 11], TH); b.box(0, 10, 100, 2, TH[0]); b.outline(INK); return spr(b, 50, 31); });
  const stump = () => memo('stump', () => { const b = new Buf(34, 28), W = ramp('#94694e'); b.poly([5, 9, 29, 9, 31, 25, 3, 25], W); b.ell(17, 9, 12, 5, ramp('#dcb98a', .6)); b.ell(17, 9, 7, 2.8, W[3]); b.ell(17, 9, 3, 1.2, W[1]); b.line(9, 14, 8, 24, 1, W[0]); b.line(22, 14, 23, 24, 1, W[0]); b.outline(INK); return spr(b, 17, 23); });

  /* 마을의 땅: 풀밭 위로 흙길과 마당, 남서쪽에는 밭. 길은 [x, y, 반폭] 을 이은 줄 */
  const ROADS = [[[1060, -330, 60], [1064, 60, 56], [960, 300, 50], [760, 440, 62], [430, 570, 58], [230, 620, 80]], [[960, 300, 46], [1190, 560, 48], [1500, 650, 50], [1860, 690, 52]], [[760, 440, 40], [700, 210, 54]], [[620, 500, 30], [360, 230, 50]], [[1190, 560, 40], [1390, 260, 44]], [[760, 440, 38], [800, 760, 36], [850, 1300, 34]]];
  function* soil(W = 1500, H = 940, MX = World.MX, MY = World.MY) {
    const U = World.U, KY = World.KY, w = Math.ceil((W + MX * 2) / U), h = Math.ceil((H + MY * 2) * KY / U), b = new Buf(w, h), d = b.d, E = ramp('#d6b283', .7), G4 = [C('#5f8a5a'), C('#75a062'), C('#8cb56c'), C('#b9d684')], dk = C('#8a6650'), F = ramp('#a87a58', .8), r = rng(92);
    const near = (X, Y) => { let m = 1e9; for (const L of ROADS) for (let i = 0; i < L.length - 1; i++) { const [a, c, e] = L[i], [f, g, k] = L[i + 1], u = f - a, v = g - c, t = cl(((X - a) * u + (Y - c) * v) / (u * u + v * v)), q = Math.hypot(X - a - u * t, Y - c - v * t) - (e + (k - e) * t); if (q < m) m = q; } return m; };
    for (let y = 0; y < h; y++) { if (y % 4 === 3) yield; for (let x = 0; x < w; x++) {
      const X = x * U - MX, Y = y * U / KY - MY, n = tile(x * .9, y * 1.2), z = hash(x >> 1, y, 5), q = near(X, Y) + (n - .5) * 58 + (z - .5) * 12; let c;
      if (X > 44 + z * 14 - n * 16 && X < 548 + z * 14 + n * 22 && Y > 762 && Y < 985) { const f = (Y - 762) % 37; c = f < 4 ? F[0] : f < 14 ? F[1] : f < 28 ? F[2] : F[3]; if (z < .1) c = F[1]; } // 밭고랑
      else if (q < 0) c = E[q > -7 ? 1 : n + z * .2 < .4 ? 1 : n > .74 ? 3 : 2]; else if (q < 9) c = z < .5 ? dk : G4[0]; else c = G4[n + z * .16 < .36 ? 0 : n < .6 ? 1 : 2]; d[y * w + x] = c;
    } } yield;
    const isG = v => v === G4[0] || v === G4[1] || v === G4[2]; for (let i = 0; i < 5200; i++) { const x = r() * w | 0, y = r() * h | 0; if (!isG(b.get(x, y))) continue; const l = 2 + r() * 4, c = G4[r() < .3 ? 3 : r() < .5 ? 2 : 0]; b.line(x, y, x + (r() - .5) * 4, y - l, 1, c); }
    for (let i = 0; i < 90; i++) { const x = r() * w | 0, y = r() * h | 0; if (isG(b.get(x, y))) { b.box(x, y, 2, 2, C(['#ffffff', '#ffd98a', '#e7a9c0'][r() * 3 | 0])); b.set(x + 1, y + 2, G4[0]); } }
    for (let i = 0; i < 300; i++) { const x = r() * w | 0, y = r() * h | 0; if (isG(b.get(x, y))) continue; const q = 1 + r() * 2 | 0; b.ell(x, y, q + 1, q, E[3]); b.box(x - q, y + q, q * 2 + 1, 1, dk); }
    for (let j = 0; j < 6; j++) for (let i = 0; i < 22; i++) { const x = (58 + i * 23 + MX) / U, y = (778 + j * 37 + MY) * KY / U; for (let k = -1; k < 2; k++) b.line(x, y, x + k * 2.4, y - 4 - r() * 2, 1, G4[1 + (r() * 3 | 0)]); }
    return b.canvas();
  }
  const yard = () => Pix.land('yard', () => Pix.finish(soil()));
  /* 먼 하늘의 연기 기둥과 산 너머의 불빛. s.red 만큼 짙어진다 */
  function far(k, hz, s) {
    if (s.red <= .02) return; const c = k.c, w = k.size[0], a = s.red, T = k.T; for (let i = 0; i < 26; i++) { const f = a * (.5 + .2 * Math.sin(T * 6 + i)) * (1 - i / 26); c.fillStyle = `rgba(255,${120 - i * 2 | 0},56,${(f * .7).toFixed(2)})`; c.fillRect(0, hz - i, w, 1); }
    for (const [u, z] of [[.14, 1], [.33, .7], [.62, 1.2], [.86, .85]]) for (let j = 0; j < 84 * z * a; j++) { const y = hz - 8 - j * 1.5, q = (2 + j * .17) * z, X = u * w + Math.sin(j * .09 - T * .5 + u * 9) * (2 + j * .1) + j * .24, e = noise(j * .16 - T * .9, u * 20, 3); c.fillStyle = e > .55 ? 'rgba(74,34,48,.72)' : 'rgba(40,18,32,.78)'; c.fillRect(Math.round(X - q * (.7 + e * .6)), y | 0, Math.round(q * (1.4 + e * 1.2)), 2); }
  }

  return { LOOK, ME, SIR, classroom, dream, empty, ash, tile, bay, spr, warm() { room(); plots(); }, cottage, barn, well, crocks, belfry, sheaf, laundry, dais, guard, lowWall, stump, yard, soil, far, glyph, teacher, room, desk, pupil, lectern, stamp, SEAT, COLS, ROWS };
})();
