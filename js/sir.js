'use strict';
/* 5장의 마지막 보스: 동역기 이장근(BOSS.sir)과 슈퍼 장근(BOSS.god)
     그림    관절을 잡아 그린다. fig 가 한 자세를 그리고, DANCE 는 춤, GRAND 는 거대한 상반신의 자세다
     탄막    ball, ring 이 탄을 내보낸다. 탄은 모두 금빛이라 쳐낼 수 있고, 사이로 걸어서 지날 수 있다
     옛 보스  summon 이 지난 장의 보스를 불러 동작 하나만 시키고 돌려보낸다. 그 칼을 쳐내면 장근쌤의 자세가 깎인다
     기믹    TRIAL.sir 깜짝 퀴즈, TRIAL.god 되찾는 기억
   보스의 말은 CHAT 과 아래의 SIR, GOD 에 모여 있다 */
const Sir = (() => {
  const { Buf, C, ramp, memo } = Pix, INK = C('#1c1026'), SKIN = ramp('#c98f74'), SH = ramp('#d3cbbc', .8), VEST = ramp('#6d6478'), PANT = ramp('#4c4658'), HAIR = ramp('#3a333e'), TIE = ramp('#8a4444'), PAGE = C('#efe6d4'), BOOK = ramp('#a86a5a'), ROBE = ramp('#2b2f56'), HEM = ramp('#d9c892');

  /* ───────── 그림 ─────────
     발끝이 (0, 0), 위가 음수다. la, ra 는 어깨에서 [팔꿈치 x, y, 손 x, y], ll, rl 은 땅에서 [무릎 x, y, 발 x, y] */
  const BASE = { hip: 0, ln: 0, drop: 0, sq: 0, hd: 0, nod: 0, la: [-3, 10, -2, 19], ra: [3, 10, 2, 19], ll: [-3.8, -13, -4.4, 0], rl: [3.8, -13, 4.4, 0] };
  const pose = o => Object.assign({}, BASE, o), neg = a => a.map((v, i) => i % 2 ? v : -v), flip = p => Object.assign({}, p, { hip: -p.hip, ln: -p.ln, hd: -p.hd, la: neg(p.ra), ra: neg(p.la), ll: neg(p.rl), rl: neg(p.ll), it: 0, li: p.it });
  const sway = pose({ hip: -2, ln: 1.6, drop: 2, sq: -1, hd: 1, la: [-8, -1, -13, -10], ra: [8, 4, 15, 1], ll: [-6, -12, -5, 0], rl: [4, -13, 6, 0] }), wide = pose({ sq: 1, la: [-9, 1, -16, 3], ra: [9, 1, 16, 3] }), dip = pose({ drop: 3, la: [-8, 5, -14, 9], ra: [8, 5, 14, 9], ll: [-6, -11, -5, 0], rl: [6, -11, 5, 0] });
  const star = pose({ hip: 3, ln: -2, hd: 1, la: [-6, 7, 0, 13], ra: [6, -8, 12, -21], ll: [-3, -13, -7, 0], rl: [6, -12, 6, 0] }), low = pose({ hip: -2, ln: 2, drop: 1, la: [-6, 7, 0, 13], ra: [1, 8, -9, 14], ll: [-6, -12, -6, 0], rl: [4, -13, 7, 0] });
  const kick = pose({ hip: -1, ln: -1, la: [-9, 2, -15, -5], ra: [9, -2, 15, -9], rl: [9, -18, 16, -11] }), clap0 = pose({ la: [-4, 8, 6, 4], ra: [4, 8, -6, 4], drop: 1 }), clap1 = pose({ la: [-8, 3, -14, -4], ra: [8, 3, 14, -4], sq: 1 });
  const SET = {
    groove: [sway, wide, flip(sway), dip], point: [star, low, flip(star), flip(low)], kick: [kick, dip, flip(kick), dip], clap: [clap0, clap1, clap0, clap1],
    talk: [pose({ la: [-3, 9, 5, 8], ra: [6, 6, 10, -6], li: 'open' }), pose({ la: [-3, 9, 5, 8], ra: [7, 5, 12, -3], li: 'open', hd: 1 })],
    wind: [pose({ ln: -3, hip: 1, la: [-5, 8, 1, 12], ra: [8, -7, 11, -18], it: 'roll' })], hit: [pose({ ln: 5, drop: 3, hip: -1, la: [-7, 5, -13, 9], ra: [6, 5, 17, 9], it: 'roll', ll: [-7, -12, -9, 0], rl: [7, -11, 8, 0] })], guard: [pose({ la: [-4, 8, 6, 6], ra: [4, 8, -6, 8], hd: 0 })],
    limp: [pose({ drop: 6, ln: 4, hd: 1, nod: 3, la: [-1, 9, 1, 18], ra: [3, 9, 6, 18], ll: [-7, -9, -5, 0], rl: [6, -9, 6, 0] }), pose({ drop: 7, ln: 4, hd: 2, nod: 4, la: [-1, 9, 2, 18], ra: [3, 9, 7, 18], ll: [-7, -9, -5, 0], rl: [6, -9, 6, 0] })], still: [pose({ la: [-3, 9, 5, 9], li: 'shut' })], snap: [pose({ la: [-3, 9, 5, 9], li: 'shut', ra: [7, 1, 11, -11] })]
  };
  const KEYS = Object.keys(SET), W1 = 76, H1 = 88, OX = 38, OY = 82;
  /* 한 사람. k 는 크기. god 이면 허리 위만, 소매 넓은 겉옷을 걸친 모습으로 그린다 */
  function fig(b, p, k, ox, oy, m = 0, god = false) {
    const X = x => ox + x * k, Y = y => oy + y * k, L = (x0, y0, x1, y1, w, c) => b.line(X(x0), Y(y0), X(x1), Y(y1), w * k, c), Q = (a, c) => b.poly(a.map((v, i) => i % 2 ? Y(v) : X(v)), c), E = (x, y, u, v, c) => b.ell(X(x), Y(y), u * k, v * k, c), B = (x, y, w, h, c) => b.box(X(x), Y(y), Math.max(1, w * k), Math.max(1, h * k), c);
    const hx = p.hip, hy = -25 + p.drop, sx = hx + p.ln, sy = hy - 19 - p.sq, nx = sx + p.hd, ny = sy - 9.4 + p.nod, cloth = god ? ROBE : SH;
    if (!god) for (const [q, s] of [[p.ll, -1], [p.rl, 1]]) { L(hx + s * 3, hy, q[0], q[1], 4.6, PANT); L(q[0], q[1], q[2], q[3] - 2, 4, PANT); B(q[2] - 2.8 + s * .6, q[3] - 2.6, 6, 3, C('#2c2430')); }
    else { Q([sx - 9, sy + 1, sx + 9, sy + 1, hx + 15, hy + 12, hx - 15, hy + 12], ROBE); Q([sx - 9, sy + 1, sx - 5, sy, hx - 9, hy + 12, hx - 15, hy + 12], ROBE[1]); }
    // 몸통: 흰 셔츠, 조끼, 넥타이
    Q([sx - 7.6, sy, sx + 7.6, sy, hx + 7, hy + 2, hx - 7, hy + 2], SH); Q([sx - 6.2, sy, sx - 1.7, sy, hx + .1, hy - 10, hx - .6, hy + 2, hx - 6.8, hy + 2], VEST); Q([sx + 6.2, sy, sx + 1.9, sy, hx + .4, hy - 10, hx + .8, hy + 2, hx + 6.8, hy + 2], VEST); Q([sx - 1.2, sy + .4, sx + 1.4, sy + .4, sx + 1.6, sy + 8, sx + .2, sy + 11, sx - 1.3, sy + 8], TIE); if (!god) B(hx - 6.8, hy + 1, 13.6, 1.8, HAIR[0]);
    if (god) { for (const s of [-1, 1]) { Q([sx + s * 8.6, sy, sx + s * 4.4, sy - 1, hx + s * 6.4, hy + 12, hx + s * 14, hy + 12], ROBE); L(sx + s * 4.6, sy - .6, hx + s * 6.4, hy + 12, 1.5, HEM); E(sx + s * 8.4, sy + 1.6, 4, 3.2, ROBE); } for (let i = 0; i < 3; i++) B(hx - 1 + i * .2, sy + 13 + i * 2.6, 1.1, 1.1, HEM[3]); }
    // 팔
    for (const [a, s] of [[p.la, -1], [p.ra, 1]]) {
      const ax = sx + s * 7.2, ay = sy + 2, ex = ax + a[0], ey = ay + a[1], tx = ax + a[2], ty = ay + a[3]; L(ax, ay, ex, ey, 4, cloth); if (god) { const nx = -(ty - ey), ny = tx - ex, l = Math.hypot(nx, ny) || 1, u = nx / l, v = ny / l, f = v < 0 ? -1 : 1; Q([ex - u * 2.2, ey - v * 2.2, tx - u * 2, ty - v * 2, tx + u * 2 * f, ty + 8, ex + u * 2.2 * f, ey + 6], ROBE); L(tx - u * 2, ty - v * 2, tx + u * 2 * f, ty + 8, 1.4, HEM); L(ex, ey, tx, ty, 2.8, SH); } else L(ex, ey, tx, ty, 3.4, SH);
      const it = s > 0 ? p.it : p.li; E(tx, ty, god ? 2.4 : 2, god ? 2.4 : 2, SKIN); if (god) { const q = Math.atan2(ty - ey, tx - ex); for (const d of [-.7, -.25, .2, .62]) L(tx, ty, tx + Math.cos(q + d) * 4, ty + Math.sin(q + d) * 4, 1.1, SKIN[2]); }
      if (it === 'open') { Q([tx - 7, ty - 4, tx, ty - 2.4, tx, ty + 3, tx - 7, ty + 1.4], BOOK); Q([tx + 7, ty - 4, tx, ty - 2.4, tx, ty + 3, tx + 7, ty + 1.4], BOOK); Q([tx - 6, ty - 4.4, tx, ty - 3, tx, ty + 1.8, tx - 6, ty + .4], () => PAGE); Q([tx + 6, ty - 4.4, tx, ty - 3, tx, ty + 1.8, tx + 6, ty + .4], () => PAGE); } else if (it === 'shut') { Q([tx - 4, ty - 3.4, tx + 3, ty - 4.4, tx + 4, ty + 2.6, tx - 3, ty + 3.6], BOOK); L(tx - 3, ty + 3, tx + 4, ty + 2, 1, PAGE); } else if (it === 'roll') { const q = Math.atan2(ty - ey, tx - ex); L(tx, ty, tx + Math.cos(q) * 12, ty + Math.sin(q) * 12, 3.4, ramp('#3f64a8')); L(tx + Math.cos(q) * 3, ty + Math.sin(q) * 3, tx + Math.cos(q) * 5, ty + Math.sin(q) * 5, 3.4, PAGE); }
      else if (!god && a[3] < -8) L(tx, ty, tx + s * .8, ty - 4, 1.4, SKIN[2]); // 치켜든 손끝
    }
    // 머리: 단정한 가르마와 안경
    B(nx - 2.4, ny + 5.6, 5, 5, SKIN[1]); Q([sx - 4, sy + .2, nx, sy + 3.2, sx + 4, sy + .2, nx + 2, sy - 1.6, nx - 2, sy - 1.6], SH[3]); E(nx, ny, 6.2, 7, SKIN); B(nx - 7, ny - 1.6, 1.8, 3.4, SKIN[1]); B(nx + 5.4, ny - 1.6, 1.8, 3.4, SKIN[2]);
    Q([nx - 6.6, ny - 1.6, nx - 6.8, ny - 6, nx - 4, ny - 8.6, nx + 2, ny - 9.2, nx + 6, ny - 7, nx + 6.8, ny - 1.6, nx + 5.4, ny - 4, nx + 1, ny - 5, nx - 2.6, ny - 3.8, nx - 5.2, ny - 4.2], HAIR); L(nx - 3, ny - 7.6, nx + 2, ny - 8.2, 1, HAIR[3]); const lens = god ? C('#dff6ff') : C('#e6ddd0');
    for (const q of [-5, 1]) { B(nx + q, ny - 1.6, 4, 1, INK); B(nx + q, ny + 1.4, 4, 1, INK); B(nx + q, ny - 1.6, 1, 4, INK); B(nx + q + 3, ny - 1.6, 1, 4, INK); B(nx + q + 1, ny - .6, 2, 2, lens); if (!god) B(nx + q + 1, ny - .6, 1, 2, INK); } B(nx - 1, ny - .6, 2, 1, INK); B(nx - .4, ny + 2, 1.4, 1.4, SKIN[1]);
    if (m === 2) B(nx - 1.6, ny + 4, 4, 2.4, C('#4a1a22')); else if (m === 1) B(nx - 1, ny + 4.2, 2.6, 1.5, C('#4a1a22')); else B(nx - 1.6, ny + 4.8, 3.6, 1, C('#8a4a40')); b.outline(INK);
  }
  const pack = (b, ox, oy) => ({ img: b.canvas(), white: b.canvas(C('#ffffff')), dark: b.canvas(C('#120a1e')), ox, oy });
  const teach = (k, i, m = 0) => memo('dance' + k + i + m, () => { const b = new Buf(W1, H1); fig(b, SET[k][i], 1.18, OX, OY, m); return pack(b, OX, OY); });
  /* 거대한 상반신. e.y 아래는 안개에 묻힌다 */
  const GRAND = { still: [pose({ la: [-8, 9, -13, 16], ra: [8, 9, 13, 16] }), pose({ sq: .5, la: [-8.4, 8.6, -13.6, 15.6], ra: [8.4, 8.6, 13.6, 15.6] })], raise: [pose({ sq: .8, nod: -.5, la: [-11, -2, -15, -15], ra: [11, -2, 15, -15] })], left: [pose({ ln: -1, la: [-12, 4, -20, 12], ra: [9, 8, 12, 14] })], right: [pose({ ln: 1, la: [-9, 8, -12, 14], ra: [12, 4, 20, 12] })], press: [pose({ nod: 1.4, la: [-10, 8, -11, 19], ra: [10, 8, 11, 19] })], cross: [pose({ la: [-4, 9, 7, 8], ra: [4, 9, -7, 8] })], limp: [pose({ ln: 2, hd: 1, nod: 3.4, la: [-7, 10, -9, 20], ra: [7, 10, 9, 20] })] };
  const GK = 3.6, GW = 226, GH = 250, GX = 113, GY = 264, colossus = (k, i = 0, m = 0) => memo('god' + k + i + m, () => { const b = new Buf(GW, GH); fig(b, GRAND[k][i], GK, GX, GY - 20, m, true); /* 옷자락은 점점이 풀려 안개로 이어진다 */ for (let y = 164; y < GH; y++) for (let x = 0; x < GW; x++) if (Scene.bay(x, y) < (y - 164) / 34) b.set(x, y, 0); return pack(b, GX, 200); });
  const word = (s, px, col) => memo('word' + s + px + col, () => { const g = Scene.glyph(s, px), b = new Buf(g.w + 2, g.h + 2), q = C(col); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.m[y * g.w + x]) b.set(x + 1, y + 1, q); b.outline(INK); return { img: b.canvas(), ox: g.w >> 1, oy: g.h >> 1 }; });
  /* 등 뒤에서 도는 연표의 고리 */
  const wheel = () => memo('wheel', () => { const R = 104, b = new Buf(R * 2 + 24, R * 2 + 24), c = R + 12, A = C('#cfe9f6'), D = C('#7f93c8'); for (let i = 0; i < 720; i++) { const a = i / 720 * TAU; b.set(c + Math.cos(a) * R, c + Math.sin(a) * R, A); if (i % 3) b.set(c + Math.cos(a) * (R - 22), c + Math.sin(a) * (R - 22), D); } for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, l = i % 11 ? 5 : 11; b.line(c + Math.cos(a) * (R - 1), c + Math.sin(a) * (R - 1), c + Math.cos(a) * (R - l), c + Math.sin(a) * (R - l), 1, i % 11 ? D : A); } ['1592', '1619', '1624', '1627', '1636'].forEach((s, i) => { const g = Scene.glyph(s, 13), a = i / 5 * TAU - Math.PI / 2, x = c + Math.cos(a) * (R - 13) - g.w / 2, y = c + Math.sin(a) * (R - 13) - g.h / 2; for (let v = 0; v < g.h; v++) for (let u = 0; u < g.w; u++) if (g.m[v * g.w + u]) b.set(x + u, y + v, A); }); return { img: b.canvas(), o: c }; });
  /* 하늘에서 내려오는 큰 손 */
  const palm = s => memo('palm' + s, () => { const b = new Buf(104, 150), x = 52, y = 116; b.poly([x - 22, 0, x + 22, 0, x + 28, y - 34, x - 28, y - 34], ROBE); b.box(x - 29, y - 38, 58, 7, HEM); b.box(x - 17, y - 32, 34, 9, SH); b.ell(x, y - 6, 27, 21, SKIN); for (const [u, l, w] of [[-20, 17, 9], [-7, 23, 10], [7, 22, 10], [20, 15, 9]]) b.line(x + u, y + 4, x + u * 1.12, y + 4 + l, w, SKIN); b.line(x + s * 24, y - 8, x + s * 40, y + 6, 10, SKIN); for (const u of [-13, 0, 13]) b.line(x + u, y + 6, x + u * 1.05, y + 16, 1, SKIN[0]); b.line(x - 16, y - 4, x + 14, y - 8, 1.4, SKIN[1]); b.outline(INK); /* 소매는 위로 갈수록 풀린다 */ for (let v = 0; v < 74; v++) for (let u = 0; u < 104; u++) if (Scene.bay(u, v) > (v - 26) / 46) b.set(u, v, 0); return { img: b.canvas(), ox: x, oy: y + 16 }; });
  /* 보스전 체험에서 고르는 얼굴(52x48). 슈퍼 장근은 얼굴만으로 칸이 찬다 */
  const mug = (g, big) => { g.fillStyle = big ? '#20224c' : '#54695e'; g.fillRect(0, 0, 52, 48); const o = big ? colossus('still') : teach('still', 0); if (big) { g.fillStyle = '#8fb4ff'; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; g.fillRect(Math.round(26 + Math.cos(a) * 25), Math.round(24 + Math.sin(a) * 22), 1, 1); } g.drawImage(o.img, 26 - GX, -23); } else g.drawImage(o.img, 26 - OX, -2); };
  const talking = e => G.says && G.says.some(q => q.o === e && q.t > 0), mouthOf = (e, T) => e.mouth !== undefined ? e.mouth : talking(e) ? [0, 1, 2, 1, 0, 2][(T * 9 | 0) % 6] : 0;
  function body(p, i) { return teach(p === 'stag' ? 'limp' : p === 'hit' ? 'hit' : p === 'wind' ? 'wind' : p === 'kneel' ? 'limp' : 'still', 0); }

  /* ───────── 무대에 선 모습 ───────── */
  const mem = new WeakMap(), BEAT = 126 / 60;
  function draw(c, e, dt, V) {
    const { px, py, T, lights } = V; let m = mem.get(e); if (!m) mem.set(e, m = { t: 0, up: 0 }); m.t += dt; const down = e.stag > 0 || e.flinch > 0 || e.kneel, X = Math.round(px(e.x)), jig = e.flash > 0 ? Math.round(rnd(-2, 2)) : 0;
    if (e.look.rig === 'god') return grand(c, e, dt, V, m, X + jig, down);
    const st = e.act || (down ? 'limp' : e.pose === 'hit' ? 'hit' : e.pose === 'wind' && e.cue ? 'wind' : e.counter > 0 ? 'guard' : e.dance || (talking(e) && (m.t * .25 | 0) % 2 ? 'talk' : ['groove', 'point', 'groove', 'kick'][(m.t * BEAT / 8 | 0) % 4])), L = SET[st] || SET.groove, u = m.t * BEAT * (st === 'groove' ? 2 : 1.5), i = down ? (T * 5 | 0) % L.length : (u | 0) % L.length, o = teach(SET[st] ? st : 'groove', i, mouthOf(e, T)), hop = !down && !e.act && L.length > 2 ? Math.round(Math.abs(Math.sin(u * Math.PI)) * 2) : 0, Y = Math.round(py(e.y)) - hop;
    c.fillStyle = 'rgba(20,8,34,.38)'; for (let v = -3; v <= 3; v++) c.fillRect(X - 17 + Math.abs(v), Math.round(py(e.y)) + v, 34 - Math.abs(v) * 2, 1); if (V.rim) c.drawImage(V.halo(o, V.rim), X + jig - o.ox - 2, Y - o.oy - 2); c.drawImage(e.flash > 0 ? o.white : o.img, X + jig - o.ox, Y - o.oy);
    if (!e.act) { const q = m.t * BEAT, D = [[.62, .5, 1], [.36, .85, .95], [.95, .5, .9]]; for (let i = 0; i < 2; i++) lights.push({ x: e.x + Math.cos(q * .8 + i * 3.14) * 130, y: e.y + 60 + Math.sin(q * .8 + i * 3.14) * 60, h: 8, r: 230, c: D[((q / 4 | 0) + i) % 3], i: .55 }); }
    if (e.stag > 0) for (let i = 0; i < 3; i++) { const a = T * 6 + i * TAU / 3, x = Math.round(X + Math.cos(a) * 12), y = Math.round(Y - 72 + Math.sin(a) * 3); c.fillStyle = '#ffd35a'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
  }
  function grand(c, e, dt, V, m, X, down) {
    const { py, T, lights } = V, k = e.act || (down ? 'limp' : e.big || 'still'), L = GRAND[k] || GRAND.still, i = (T * .8 | 0) % L.length, o = colossus(GRAND[k] ? k : 'still', i, mouthOf(e, T)), rise = e.rise ?? 1, Y = Math.round(py(e.y)) + Math.round(Math.sin(T * .9) * 3 + (down ? 12 : 0) + (1 - rise) * 170), w = wheel();
    c.save(); c.globalAlpha = .75 * rise; c.translate(X, Y - 104); c.rotate(T * .07); c.drawImage(w.img, -w.o, -w.o); c.restore(); if (V.rim) c.drawImage(V.halo(o, V.rim), X - o.ox - 2, Y - o.oy - 2); c.drawImage(e.flash > 0 ? o.white : o.img, X - o.ox, Y - o.oy);
    // 허리 아래를 덮는 안개와 흩날리는 책장
    const y0 = Math.round(py(e.y)); for (let j = 0; j < 26; j++) { const n = Pix.noise(j * .4, T * .35, 5), w0 = 24 + n * 46, x = X - 96 + j * 7.6 + Math.sin(T * .6 + j) * 6; c.globalAlpha = .34 + n * .3; c.fillStyle = j % 3 ? '#c9d4ee' : '#8f9ac8'; c.fillRect(Math.round(x - w0 / 2), y0 + 10 + Math.round(n * 26 - 8 + (j % 4) * 6), Math.round(w0), 3 + (j % 3)); } c.globalAlpha = 1;
    for (let j = 0; j < 9; j++) { const a = T * .5 + j * TAU / 9, x = Math.round(X + Math.cos(a) * (92 + j % 3 * 12)), y = Math.round(Y - 80 + Math.sin(a) * 34 + Math.sin(T * 2 + j) * 5); if (Math.sin(a) < -.1) continue; c.fillStyle = '#1c1026'; c.fillRect(x - 4, y - 3, 8, 7); c.fillStyle = '#f2ead6'; c.fillRect(x - 3, y - 2, 6, 5); c.fillStyle = '#a39c94'; c.fillRect(x - 2, y - 1, 4, 1); c.fillRect(x - 2, y + 1, 3, 1); }
    lights.push({ x: e.x, y: e.y + 60, h: 90, r: 520, c: [.7, .86, 1], i: .8 * rise }); if (e.stag > 0) for (let i = 0; i < 5; i++) { const a = T * 5 + i * TAU / 5, x = Math.round(X + Math.cos(a) * 34), y = Math.round(Y - 186 + Math.sin(a) * 6); c.fillStyle = '#ffd35a'; c.fillRect(x - 2, y, 5, 1); c.fillRect(x, y - 2, 1, 5); }
  }
  /* 미리 그려 둘 것. 장면이 시작되기 전에 조금씩 부른다. 불려 나올 옛 보스들의 몸도 넣는다(겐조는 한 장에 0.02초씩 걸려, 싸우다 처음 그리면 끊긴다) */
  const old = () => [...STAGES.slice(1, 5).flatMap(s => Object.keys(Pix.POSE).flatMap(k => Array.from({ length: Pix.POSE[k] }, (_, i) => () => Pix.body(s.boss.look, k, i)))), ...Oni.warm()];
  const warm = big => [...(big ? [...Object.keys(GRAND).flatMap(k => GRAND[k].map((_, i) => () => colossus(k, i))), () => colossus('still', 0, 1), () => colossus('still', 0, 2), () => colossus('still', 1, 1), () => colossus('still', 1, 2), () => wheel(), () => palm(1), () => palm(-1)] : KEYS.flatMap(k => SET[k].flatMap((_, i) => [0, 1, 2].map(m => () => teach(k, i, m))))), ...old()];

  /* ───────── 탄막 ───────── */
  const ball = (e, x, y, a, v, o) => G.shots.push(Object.assign({ x, y: y - 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg: 10, foe: true, src: e, life: 7, k: 'ball', cue: false }, o));
  const ring = (e, n, v, a0, r = 34, o) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; ball(e, e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, a, v, o); } };
  const aimed = (e, n, sp, v, o) => { const a = angTo(e, P); for (let i = 0; i < n; i++) ball(e, e.x + Math.cos(a) * 34, e.y + Math.sin(a) * 34, a + (i - (n - 1) / 2) * sp, v, Object.assign({ cue: i === n >> 1 }, o)); };
  const ways = (e, v) => Math.max(0, dist(e, P) - 40) / v;

  /* ───────── 옛 보스 ─────────
     동작 하나를 하고 사라진다. 장근쌤이 무너지면 함께 사라진다. 쳐낸 만큼 장근쌤의 자세가 깎이고, 베어 쓰러뜨리면 더 깎인다 */
  const PAST = [
    { year: '1592', who: 0, moves: ['trine', 'waves', 'drop', 'rush', 'chest'], quick: b => skim(b, 2, { dmg: 13 }) },
    { year: '1619', who: 1, moves: ['charges', 'leap', 'thrusts', 'pass'], quick: b => ram(b, { T: .62, len: 1000, dmg: 18 }) },
    { year: '1624', who: 2, moves: ['feint', 'chain', 'cross', 'offbeat'], quick: function* (b) { for (let i = 0; i < 2; i++) { vanish(b, rnd(TAU), 128); yield .06; yield* strike(b, { lead: .54, dmg: 13, range: 112, step: 80 }); } } },
    { year: '1627', who: 3, moves: ['slam', 'crush', 'mace', 'charge'], quick: b => leapAt(b, { r: 145, rings: 1, dmg: 18 }) },
    { year: '1636', who: 4, moves: ['glaive', 'dive', 'moon', 'gust'], quick: b => string(b, [{ lead: .54, step: 240 }, { lead: .44 }], { range: 138, arc: 2.4, dmg: 15 }) }
  ];
  function summon(e, n, run, T = .5, far) {
    const p = PAST[n], S = STAGES[p.who].boss, r = S.look.horse ? 34 : 27; let x = 0, y = 0, best = -1; for (let i = 0; i < 24; i++) { const a = rnd(TAU), d = rnd(230, 300), u = clamp(P.x + Math.cos(a) * d, 80, W - 80), v = clamp(P.y + Math.sin(a) * d, 120, H - 80), q = Math.min(dist({ x: u, y: v }, P), 230) + Math.min(180, dist({ x: u, y: v }, e)) * .6 + (far ? Math.min(420, dist({ x: u, y: v }, far)) : 0); if (q > best) { best = q; x = u; y = v; } }
    const b = baseFoe({ isBoss: true, ghost: true, key: S.key, name: S.name, x, y, r, hp: e.hpMax * .07, hpMax: e.hpMax * .07, postMax: 1e9, speed: 150, pace: 150, dmg: 15, look: S.look, weapon: S.look.weapon, phase: Math.min(2, e.phase), lives: 1, livesMax: 1, own: S, talk: {}, sore: 0, spawn: T, gimAt: 1e9 });
    Object.defineProperty(b, 'post', { get: () => 0, set: v => { if (v > 0 && !e.dead) addPosture(e, v * .8); } }); b.fate = () => { if (!b.dead) { leave(b, true); addPosture(e, e.postMax * .16, true); } return true; };
    b.gen = (function* () { const g = run(b); for (;;) { if (e.dead || e.turning || e.stag > 0 || !G.foes.includes(e)) break; const q = g.next(); if (q.done) break; yield q.value; } leave(b, e.stag > 0 || e.turning); })();
    G.foes.push(b); text(x, y - 110, p.year, '#e9f2f6', true); Sound.play('star'); if (e.look.rig === 'god') G.fx.push({ k: 'shaft', x, y, t: 0, T: .6 }); for (let i = 0; i < 14; i++) World.bit(x + rnd(-24, 24), y, rnd(4, 80), rnd(-20, 20), 0, rnd(20, 70), '#eef3f6', rnd(.4, 1), 1 + (i & 1), 10); return b;
  }
  function leave(b, cut) {
    if (b.dead) return; unpair(b); b.dead = true; b.cue = null; b.dash = null; if (cut) G.zones = G.zones.filter(z => z.src !== b || z.fired); for (const z of G.zones) if (z.on === b) z.on = null; for (const s of G.shots) if (s.src === b) s.src = G.boss;
    G.fx.push({ k: 'ghostfoe', x: b.x, y: b.y, t: 0, T: .5, e: b }); for (let i = 0; i < 18; i++) World.bit(b.x + rnd(-26, 26), b.y, rnd(4, 90), rnd(-50, 50), rnd(-10, 10), rnd(10, 90), '#eef3f6', rnd(.4, 1.1), 1 + (i & 1), 30);
  }
  function* recall(e, n, run, T, side) { const b = summon(e, n, run, T); if (side && lv().twin && Math.random() < .8) pair(b, { side }); yield* until(() => b.dead, 16); if (!b.dead) leave(b, true); }
  /* 두 시대가 한꺼번에 덤빈다. 둘은 서로의 짝(ally)이라 닿는 순간이 겹치지 않는다(boss.js 의 clear). L 은 [누구, 동작] 둘 */
  function* duo(e, L, T = .42) {
    let last = null; const G2 = L.map(([n, run]) => { const b = summon(e, n, run, T, last); b.book = []; last = b; return b; }); G2[0].ally = G2[1]; G2[1].ally = G2[0]; G2[1].wait = Math.max(G2[1].wait || 0, human(.35)); yield* until(() => G2.every(b => b.dead), 18); for (const b of G2) if (!b.dead) leave(b, true);
  }
  /* 협공에서 쓰는 동작. 하나하나가 clear 를 거쳐, 짝의 공격과 어긋나게 닿는다 */
  const PACT = [
    function* (b) { for (let i = 0; i < 3; i++) { const v = 540, far = Math.max(0, dist(b, P) - 46) / v; b.mode = 'hold'; b.lock = false; b.pose = 'wind'; b.mv = 'cut'; b.mvBig = i === 2; yield* clear(b, .56 + far, GAP, .56 + far, 0); tell(b); yield .56; b.pose = 'hit'; b.sd = -(b.sd || 1); crescent(b, angTo(b, P), i % 2 ? 7 : 9, v, 'wave'); yield .3; } b.pose = ''; yield* strike(b, { lead: .54, arc: 2.2, step: 230, dmg: 13 }); }, // 겐조: 칼바람 셋과 한 칼
    function* (b) { yield* ram(b, { T: .66, len: 1000, dmg: 17 }); yield* skim(b, 2, { dmg: 12 }); yield* ram(b, { T: .62, len: 1000, dmg: 17 }); }, // 하르가: 돌진과 스쳐 베기
    function* (b) { for (let i = 0; i < 4; i++) { vanish(b, rnd(TAU), 128); yield .06; yield* strike(b, { lead: .56, dmg: 12, range: 112, step: 80, arc: 2 }); } }, // 곽무진: 사방에서 네 칼
    function* (b) { for (let i = 0; i < 3; i++) yield* leapAt(b, { r: 138, rings: i === 2 ? 1 : 0, dmg: 17, T: .92 }); }, // 부얀투: 세 번 내려찍기
    function* (b) { yield* string(b, [{ lead: .56, step: 240 }, { lead: .44 }], { range: 138, arc: 2.4, dmg: 14 }); yield* sweepRed(b, { r: 190, T: .56, dmg: 17 }); yield* string(b, [{ lead: .54, step: 240 }, { lead: .44 }], { range: 138, arc: 2.4, dmg: 14 }); } // 아르순: 월도 둘, 쓸기, 다시 둘
  ], PAIRS = [[0, 3], [1, 4], [2, 3], [0, 1], [4, 0], [2, 1]];

  /* ───────── 수다 ─────────
     보스의 말은 쉬지 않고 이어진다. 국면마다 다른 줄을 섞어 쓰고, 다 쓰면 다시 섞는다 */
  const CHAT = {
    sir: [[
      '오늘 진도는 1592년부터 1636년까지예요.', '필기 안 해도 돼요. 몸으로 하면 되니까.', '졸지 말고. 아까도 졸았잖아.', '박자 타야지. 덩, 덕, 쿵덕.', '선생님이 이래 봬도 춤은 좀 춰요.', '책으로 읽으면 세 줄이에요. 딱 세 줄.', '거기, 창밖 보지 말고 여기 봐요.', '피하는 건 잘하네. 시험도 이렇게 보면 좋을 텐데.', '이건 이야깃거린데. 아 외울 필요 없어요.', '다들 앉아 보세요. 아, 너밖에 없구나.', '이 사람들 다 기억나죠? 방금 만났잖아.', '질문 있으면 손 들어요. 칼 말고 손.'
    ], [
      '직접 살아 보니까 어때. 말이 안 나오지?', '어, 방금 그거 맞았으면 감점이에요.', '객관식이에요. 발로 찍어요.', '찍어도 맞으면 맞는 거예요.', '누가 언제 졌는지는 책에 다 나와요. 누가 무서웠는지는 안 나오고.', '이름이 안 남은 사람이 훨씬 많아요. 너처럼.', '자, 여기 밑줄. 다음 사람 나와요.', '1619년에는 모래가 정말 많았대요. 뭐, 너도 알겠지만.', '칠판 봐요. 선생님 말고 칠판.'
    ], [
      '종 치려면 아직 멀었어.', '힘들지? 그 사람들은 그걸 44년을 했어.', '박수. 자, 박수.', '한 번 더. 1592년부터.', '다리 아프면 서서 해도 돼요. 아, 서 있구나.', '너무 잘하는데? 이거 수행평가에 넣어 줄까?', '오늘 배운 거 까먹어도 괜찮아. 다들 그래.', '자, 마지막 줄. 집중.'
    ]],
    god: [[
      '고개를 들어라. 반세기가 너를 내려다본다.', '역사는 묻지 않는다. 지나갈 뿐이다.', '네가 넘긴 책장 한 장에 몇 사람이 누워 있는지 아느냐.', '연도는 외웠느냐. 얼굴은 외웠느냐.'
    ], [
      '외울 필요 없다. 이제 잊을 수 없을 테니.', '한 줄로 줄인 것은 붓이 아니다. 읽는 눈이다.', '도망친 자도, 남은 자도, 같은 줄에 적힌다.'
    ], [
      '네가 묻은 이름들이 너를 부르고 있다.', '그 삿갓을 씌워 준 손을 기억하느냐.', '돌아갈 집이 있던 날을 기억하느냐.'
    ], [
      '이름 없는 자여. 그래서 네가 모두다.', '버텨라. 그들도 그랬다.', '이 무게를 들고 교실로 돌아갈 수 있겠느냐.'
    ]]
  };
  /* 제자리를 지킨다. 밀려나거나 옮겨 다니는 동작을 써도 선 자리로 돌아온다 */
  function stay(e, dt) { const h = e.home || (e.home = { x: e.x, y: e.y }), u = Math.min(1, dt * 4); if (e.mode === 'strafe' || e.mode === 'seek') e.mode = 'hold'; e.x += (h.x - e.x) * u; e.y += (h.y - e.y) * u; }
  function chatter(e, dt, pool, gap) { if ((e.chatT = (e.chatT ?? 3.4) - dt / tempo()) > 0 || talking(e)) return; e.chatT = rnd(...gap); const L = pool[Math.min(pool.length, e.phase) - 1], k = 'chat' + e.phase; if (!e[k] || !e[k].length) e[k] = L.slice().sort(() => Math.random() - .5); say(e, e[k].pop(), 2.7); }

  /* ───────── 전장을 덮는 공격 ─────────
     전장이 통째로 붉게 잠기고 좁은 틈만 남는다. 예고는 가장 가까운 틈까지의 거리로 정한다: 보고(0.34초) 걷거나 굴러서 닿는 시간에 조금의 여유만 더한다.
     그래서 아슬아슬하지만 언제나 닿는다. 이 시간은 사람의 몸이 정하는 것이라 human 을 거친다. 쉬움과 보통에서는 틈이 넓고 예고가 길다.
     틈은 한 걸음씩 보스 쪽으로 옮겨 간다. 틈을 따라가다 보면 때릴 자리에 서 있다 */
  const roomy = () => [1.4, 1.2, 1][G.level], flee = d => human((.46 + Math.min(d / P.s.speed, .34 + Math.max(0, d - 140) / P.s.speed)) * [1.35, 1.15, 1][G.level]);
  const offOf = h => h.k === 'circle' ? Math.max(0, dist(h, P) - h.r + 8) : h.k === 'fan' ? Math.max(0, (Math.abs(angDiff(angTo(h, P), h.a)) - h.arc / 2) * dist(h, P) + 8) : Math.hypot(Math.max(0, Math.abs(P.x - h.x) - h.w / 2 + 8), Math.max(0, Math.abs(P.y - h.y) - h.h / 2 + 8));
  /* make 가 돌려주는 빈 곳만 남기고 덮는다. hands 는 내려찍는 큰 손의 자리들 [왼오른, x, y] */
  function* drown(e, make, o = {}) {
    if (!UI.gapTold) { UI.gapTold = 1; UI.hint('전장이 붉게 잠긴다. 밝게 남은 틈으로 들어가라', 5); }
    yield* clear(e, human(.8)); const L = [].concat(make()), T = Math.max(flee(Math.min(...L.map(offOf))), human(.6)) + (o.wait || 0) + (G.shots.some(b => b.foe) ? human(.14) : 0); // 날아오는 탄을 쳐내면 몇 걸음 밀려나므로 그만큼 더 준다
    const z = zone({ k: 'flood', x: W / 2, y: H / 2, holes: L, grow: o.grow, T, dmg: o.dmg || 17, src: e, who: e, boom: false, fire0: () => { shake(o.jolt || 13); Sound.play(o.snd || 'crushbig'); for (let i = 0, n = 0; i < 12 && n < 3; i++) { const q = { x: rnd(80, W - 80), y: rnd(90, H - 40) }; if (L.some(h => inHole(h, q, 60)) || dist(q, P) < 110) continue; n++; World.crack(q.x, q.y, 5, 18, true); World.dust(q.x, q.y, 6, 170); } } });
    Sound.pitch = .85 + (o.n || 0) * .07; Sound.play('surge'); if (o.hands) for (const [s, x, y] of o.hands(L[0])) slam(z, s, { x, y }); yield T + .05; return L[0];
  }
  /* 다음 틈의 자리. 보스에게서 멀면 보스 쪽으로, 가까우면 아무 쪽으로나 옮긴다 */
  function step(e, d0, d1, m = 70) {
    const near = dist(e, P) < e.r + 150, a0 = angTo(P, e); for (let i = 0; i < 60; i++) { const a = near || i > 30 ? rnd(TAU) : a0 + rnd(-.95, .95), d = rnd(d0, d1), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d; if (x > m && x < W - m && y > m + 20 && y < H - m && dist({ x, y }, e) > e.r + 62) return { x, y }; }
    return { x: clamp(P.x, m, W - m), y: clamp(P.y, m + 20, H - m) };
  }
  /* 한 줄만 남긴다. v 면 세로줄, 아니면 가로줄 */
  function slot(e, v, w) { const p = v ? P.x : P.y, M = v ? W : H, q = v ? e.x : e.y + e.r + 90, s = Math.abs(q - p) > 150 ? Math.sign(q - p) : Math.random() < .5 ? 1 : -1, d = w / 2 + rnd(26, 82), lo = (v ? 20 : e.r + 46) + w / 2, hi = M - 16 - w / 2; let g = p + s * d; if (g < lo || g > hi) g = p - s * d; g = clamp(g, lo, hi); return v ? { k: 'box', x: g, y: H / 2, w, h: H + 40 } : { k: 'box', x: W / 2, y: g, w: W + 40, h: w }; }
  /* 모눈: 작은 칸만 띄엄띄엄 남는다. 나는 늘 네 칸의 한가운데쯤에 있다 */
  function cells(q, w) { const s = [Math.random() < .5 ? -1 : 1, Math.random() < .5 ? -1 : 1], ox = P.x + s[0] * q / 2 + rnd(-12, 12), oy = P.y + s[1] * q / 2 + rnd(-12, 12), L = []; for (let i = -9; i < 10; i++) for (let j = -6; j < 7; j++) { const x = ox + i * q, y = oy + j * q; if (x > 34 && x < W - 34 && y > 50 && y < H - 34) L.push({ k: 'box', x, y, w, h: w }); } return L; }
  /* 부채꼴: 보스에게서 뻗은 한 갈래만 남는다 */
  function wedge(e, px) { const d = Math.max(150, dist(e, P)), arc = clamp(px / d, .26, .9), a = angTo(e, P), s = Math.random() < .5 ? 1 : -1, q = arc / 2 + rnd(36, 80) / d, ok = b => b > .3 && b < Math.PI - .3, b = [a + s * q, a - s * q].find(ok) ?? clamp(a, .3 + arc / 2, Math.PI - .3 - arc / 2); return { k: 'fan', x: e.x, y: e.y, a: b, arc }; }
  /* 겨눈 탄 하나. 가까울수록 느리게 날아, 어디에 서 있든 보고 쳐낼 틈이 있다 */
  const pinV = o => clamp(Math.max(20, dist(o, P) - 50) / human(.5), 110, 430), pin = (o, n = 1, sp = .3) => { aimed(o, n, sp, pinV(o)); Sound.play('swing'); };
  /* 틈과 틈 사이의 금빛 탄. 뛰어들고, 쳐내고, 다시 뛰어드는 박자를 만든다. 쳐내면 기력이 돌아오므로, 몰아쳐도 숨이 바닥나지 않는다 */
  function* tap(e, n = 1) { for (let i = 0; i < n; i++) { const t = Math.max(20, dist(e, P) - 50) / pinV(e); yield* clear(e, t, GAP, t, 0); if (e.stag > 0) return; pin(e); yield human(n > 1 ? .44 : .3); } }
  /* 틈 n 개를 잇는다. 셋째 국면부터는 틈마다, 그 전에는 두 번에 한 번 탄이 끼어든다 */
  function* rally(e, n, make, o = {}) { for (let i = 0; i < n; i++) { yield* drown(e, () => make(i), Object.assign({ n: i }, typeof o === 'function' ? o(i) : o)); if (e.stag > 0) return; if (e.phase > 2 ? i < n - 1 : i % 2) yield* tap(e); } }
  /* 책에서 뿜는 빛. (x, y) 에서 a 쪽으로 폭 w. 예고 T 동안 책이 펼쳐지고 붉은 줄이 차오른다 */
  function ray(e, x, y, a, w, T, o = {}) {
    const z = zone(Object.assign({ k: 'rect', x, y, a, len: 2300, w, T, live: human(.1), dmg: 15, src: e, who: e, boom: false, holy: 1, fire0: () => { Sound.pitch = 1 + (o.n || 0) * .05; Sound.play('beam'); shake(o.jolt || 7); if (!R3 || !R3.holy) G.fx.push({ k: 'thrust', by: e, red: 1, line: 1, x, y: y - 18, a, s: 2300, t: 0, T: .2, c: '#ffd98a' }); } }, o)); if (!o.bare) tome(z); return z;
  }
  /* 내 둘레 b 쪽에 책을 펴고 나를 겨눈다. lead 는 내가 가는 쪽을 앞질러 겨누는 거리 */
  function aimRay(e, b, T, o = {}) { const X = P.x + input.x * (o.lead || 0), Y = P.y + input.y * (o.lead || 0); let d = 350; while (d > 150 && (X + Math.cos(b) * d < 16 || X + Math.cos(b) * d > W - 16 || Y + Math.sin(b) * d < 40 || Y + Math.sin(b) * d > H - 6)) d -= 12; const x = X + Math.cos(b) * d, y = Y + Math.sin(b) * d; return ray(e, x, y, Math.atan2(Y - y, X - x), o.w || 58, T, o); }
  /* 펼친 책의 그림. 떠올라 펼쳐지고, 쏘고 나면 뒤로 튕겨 흩어진다 */
  const leafs = i => memo('tome' + i, () => { const b = new Buf(46, 34), x = 23, y = 18, w = [5, 12, 18][i], u = [9, 5, 2][i]; for (const s of [-1, 1]) { b.poly([x, y - 8, x + s * w, y - 9 - u, x + s * w, y + 7 - u, x, y + 9], BOOK); b.poly([x, y - 8, x + s * (w - 2), y - 8 - u, x + s * (w - 2), y + 4 - u, x, y + 6], () => PAGE); if (i) for (let j = 0; j < 3; j++) b.line(x + s * 3, y - 4 + j * 3, x + s * (w - 4), y - 5 - u + j * 3, 1, C('#8f8a94')); } b.outline(INK); return { img: b.canvas(), white: b.canvas(C('#ffffff')), ox: x, oy: y }; });
  function tome(z) { const L = G.scene && G.scene.cast; if (!L) return; let off = 0; const s = rnd(TAU), q = { y: z.y + 2, draw(k, o, dt) { if (z.fired) off += dt; else if (!G.zones.includes(z)) off = 9; if (off > .34) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); return; } const u = clamp(z.t / z.T, 0, 1), f = leafs(u < .18 ? 0 : u < .34 ? 1 : 2), r = off * 60, c = k.c, X = Math.round(k.px(z.x - Math.cos(z.a) * r)), Y = Math.round(k.py(z.y - Math.sin(z.a) * r, 26 + Math.sin(k.T * 7 + s) * 3 + off * 70)); c.globalAlpha = Math.min(1, u * 7) * (off ? 1 - off / .34 : 1); c.drawImage(u > .86 && k.T * 20 % 2 < 1 ? f.white : f.img, X - f.ox, Y - f.oy); c.globalAlpha = 1; } }; L.push(q); }
  /* 틈이 있던 자리가 이어서 터진다 */
  function* burst(e, h, more = 62) { const r = h.r + more, T = flee(Math.max(0, r - dist(h, P)) + 8); yield* clear(e, T); const z = zone({ k: 'circle', x: h.x, y: h.y, r, T, dmg: 17, src: e, fire0: q => { World.crack(q.x, q.y, 9, 26, true); World.dust(q.x, q.y, 14, 230); shake(14); } }); yield T + .05; return z; }

  /* ───────── 동역기 이장근 ─────────
     가만히 서서 춤춘다. 제 탄막과 옛 보스의 동작 하나를 번갈아 쓴다. 옛 보스는 역사의 차례대로 나온다 */
  /* 장구 장단. 덩, 덕, 쿵덕 */
  const JANG = [[{ lead: .6 }, { lead: .5 }, { lead: .42, tail: .06 }, { pre: .26, lead: .56 }], [{ lead: .56 }, { lead: .44, tail: .06 }, { pre: .3, lead: .5 }, { lead: .42, tail: .06 }, { lead: .42 }], [{ lead: .54 }, { lead: .42, tail: .06 }, { lead: .42, tail: .06 }, { pre: .34, lead: .5 }, { lead: .42, tail: .06 }, { pre: .2, lead: .54, arc: 3 }]];
  Object.assign(BOSS, {
    sir: {
      still: true, trialAt: 6, tick(e, dt) { stay(e, dt); chatter(e, dt, CHAT.sir, [3.2, 5.4]); },
      form: [
        { near: ['rhythm', 'lesson', 'stamp', 'petals', 'lesson', 'applause'], far: ['chalks', 'lesson', 'petals', 'stamp', 'lesson', 'curtain'], chase: ['chalks', 'stamp'], rest: .34, sore: 11, link: .3 },
        { name: '쪽지 시험', near: ['rhythm', 'floor', 'lesson', 'ask', 'stamp', 'lesson', 'applause'], far: ['curtain', 'floor', 'lesson', 'spiral', 'stamp', 'lesson', 'chalks'], chase: ['chalks', 'curtain'], rest: .27, sore: 10, link: .4, open: 'omr' },
        { name: '보충 수업', near: ['rhythm', 'floor', 'lesson', 'pointer', 'ask', 'applause', 'stamp'], far: ['spiral', 'floor', 'lesson', 'curtain', 'pointer', 'chalks', 'stamp'], chase: ['curtain', 'stamp'], big: 'exam', every: 6, rest: .22, sore: 9, link: .5, open: 'parade' }
      ],
      /* 어려움에서 겹치는 둘째 패턴. 출석부에는 분필 고리가, 바닥을 덮는 것에는 겨눈 분필 하나가 겹친다 */
      mate: (e, k) => ({ rhythm: ['chalk'], stamp: ['pins', 'chalk'], applause: ['pins'], floor: e.phase > 2 ? ['pins'] : null })[k],
      /* 지난 장의 보스 하나가 나와 동작 하나를 하고 들어간다 */
      *lesson(e) { const n = e.les = ((e.les ?? -1) + 1) % 5, p = PAST[n], q = e.les2 || (e.les2 = [0, 0, 0, 0, 0].map(() => rnd(9) | 0)), k = p.moves[q[n]++ % p.moves.length]; e.mode = 'hold'; e.dance = 'point'; yield* clear(e, .5); yield* recall(e, n, b => BOSS[STAGES[p.who].boss.key][k](b), .55, BODY.has(k) ? ['chalk', 'lanes', 'shells'] : null); e.dance = ''; yield .1; },
      /* 출석부 장단: 박자에 맞춰 쳐낸다. 하나도 놓치지 않으면 자세가 크게 흔들린다. 떨어져 있으면 같은 박자로 분필이 날아온다 */
      *rhythm(e) {
        const L = JANG[Math.min(3, e.phase) - 1], was = G.run.parry; let far = 0; for (const o of L) { if (dist(e, P) < 225) yield* strike(e, Object.assign({ range: 150, arc: 2.4, dmg: 13, step: 0 }, o)); else { far++; e.dance = 'point'; if (o.pre) yield human(o.pre); yield* clear(e, human(.5), GAP, human(.5), 0); pin(e); yield human(.46); e.dance = ''; } }
        if (far < 2 && G.run.parry - was >= L.length) { text(e.x, e.y - 150, '얼쑤!', '#ffd35a', true); Sound.play('ready'); addPosture(e, e.postMax * .12, true); if (e.stag > 0) return; }
        if (e.phase > 1) yield* sweepRed(e, { r: 205, T: .54 }); yield .15;
      },
      /* 분필: 하나, 하나, 셋. 박자를 타고 날아온다 */
      *chalks(e) { e.dance = 'point'; e.mode = 'hold'; const v = 500, L = [1, 1, 3, 1, 3, 1, 1, 5].slice(0, 5 + e.phase); yield* clear(e, .5 + ways(e, v), GAP, .5 + ways(e, v), 0); tell(e); yield .5; for (let i = 0; i < L.length; i++) { const q = Math.min(v, pinV(e) * 1.3); aimed(e, L[i], .26, q); Sound.pitch = 1 + i % 3 * .12; Sound.play('swing'); yield human(L[i] > 1 ? .86 : .52) + late() * .5; } e.dance = ''; yield .2; },
      /* 꽃잎: 둥글게 퍼지는 탄. 사이로 걸어 지나고, 다음 고리는 반 칸 돌아 나온다 */
      *petals(e) { e.dance = 'groove'; e.mode = 'hold'; const n = 16, v = 250; let a = rnd(TAU); yield* clear(e, .5 + ways(e, v), GAP, .5 + ways(e, v), 0); tell(e); yield .5; for (let i = 0; i < 4 + e.phase; i++) { ring(e, n, v, a); a += TAU / n / 2; Sound.pitch = 1 + i * .1; Sound.play('star'); shake(2); yield human(.76); } e.dance = ''; yield .2; },
      /* 소용돌이: 갈래진 탄 줄기가 돌며 훑고 지나간다. 줄기가 닿을 때 굴러 넘거나 쳐낸다. 도중에 거꾸로 돈다 */
      *spiral(e) {
        e.dance = 'groove'; e.mode = 'hold'; const v = 245, arms = e.phase > 2 ? 4 : 3; let s = Math.random() < .5 ? 1 : -1, a = angTo(e, P) + Math.PI / arms; yield* clear(e, .5 + ways(e, v), GAP, .5 + ways(e, v), 0); tell(e); yield .5;
        for (let r = 0; r < 2; r++, s = -s) { for (let i = 0; i < 30; i++) { for (let j = 0; j < arms; j++) { const q = a + j * TAU / arms; ball(e, e.x + Math.cos(q) * 34, e.y + Math.sin(q) * 34, q, v); } a += s * .092; if (i % 6 === 0) { Sound.pitch = 1 + i * .02; Sound.play('star'); } yield .1; } e.dance = 'kick'; yield human(.62); e.dance = 'groove'; }
        e.dance = ''; yield .2;
      },
      /* 줄 맞춘 탄이 밀려온다. 한 칸이 비어 있고, 빈칸은 줄마다 옆으로 옮겨 간다. 위에서도, 옆에서도 온다 */
      *curtain(e) {
        e.dance = 'clap'; e.mode = 'hold'; const v = 300, half = 88 * roomy(), sd = e.phase > 1 && Math.random() < .55, left = P.x > W / 2, M = sd ? H : W, L = ((sd ? left ? P.x : W - P.x : P.y) + 10) / v; yield* clear(e, L, GAP, L, 0); let g = sd ? P.y : P.x;
        for (let i = 0; i < 3 + e.phase; i++) { const lo = half + 40; g = clamp(g + (g < lo + 120 ? 1 : g > M - lo - 120 ? -1 : Math.random() < .5 ? 1 : -1) * rnd(80, 150), lo, M - lo); for (let u = 24; u < M - 8; u += 50) if (Math.abs(u - g) > half) sd ? ball(e, left ? 8 : W - 8, u + 8, left ? 0 : Math.PI, v) : ball(e, u, 8, Math.PI / 2, v); Sound.pitch = 1 + i * .08; Sound.play('surge'); yield human(1.02); } e.dance = ''; yield .3;
      },
      /* 도장: 작은 도장이 뒤를 쫓다가, 마지막에 종이만 한 도장이 전장을 통째로 찍는다. 동그라미 안만 무사하다 */
      *stamp(e) {
        e.dance = 'kick'; e.mode = 'hold'; for (let i = 0; i < 3 + e.phase; i++) { const q = i % 3 === 2 ? 100 : 0, x = clamp(P.x + rnd(-q, q) + input.x * 50, 40, W - 40), y = clamp(P.y + rnd(-q, q) + input.y * 50, 50, H - 40); zone({ k: 'circle', x, y, r: 92, T: 1.25, dmg: 14, src: e, fire0: z => { World.crack(z.x, z.y, 6, 16, true); } }); yield .42; }
        yield .5; const h = yield* drown(e, () => ({ k: 'circle', ...step(e, 120, 180), r: 88 * roomy() })); text(h.x, h.y - 60, '참 잘했어요', '#ff8a7a', true); e.dance = ''; yield .2;
      },
      /* 무대 바닥: 불 들어온 칸이 박자마다 뒤집힌다. 어두운 칸으로 한 칸씩 옮겨 밟는다. 가끔 세로줄, 가로줄로 바뀐다 */
      *floor(e) {
        e.dance = 'clap'; const C = 8, R = 5, w = W / C, h = H / R, n = 4 + e.phase; for (let i = 0; i < n; i++) {
          e.dance = ['clap', 'kick', 'point'][i % 3]; const how = i % 4 === 2 ? 1 + (Math.random() * 2 | 0) : 0; yield* drown(e, () => { const cx = clamp(P.x / w | 0, 0, C - 1), cy = clamp(P.y / h | 0, 0, R - 1), key = (x, y) => (how === 1 ? x : how === 2 ? y : x + y) % 2, was = key(cx, cy), L = []; if (how === 1) { for (let x = 0; x < C; x++) if (key(x, 0) !== was) L.push({ k: 'box', x: (x + .5) * w, y: H / 2, w: w - 14, h: H }); } else if (how === 2) { for (let y = 0; y < R; y++) if (key(0, y) !== was) L.push({ k: 'box', x: W / 2, y: (y + .5) * h, w: W, h: h - 14 }); } else for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) if (key(x, y) !== was) L.push({ k: 'box', x: (x + .5) * w, y: (y + .5) * h, w: w - 14, h: h - 14 }); return L; }, { grow: 5, n: i, jolt: 7, snd: 'boom', dmg: 15 }); if (e.stag > 0) return; }
        e.dance = ''; yield .25;
      },
      *omr(e) { e.dance = 'talk'; if (!e.drilled) UI.shout('쪽지 시험', lv().show ? '숫자 순서대로 터진다. 빈칸으로 옮겨라' : '번호 순서를 외워라. 빈칸이 정답이다', 2); e.drilled = 1; yield* grid(e, e.phase > 2 ? 4 : 3, !lv().show); e.dance = ''; e.mode = 'hold'; yield .3; },
      /* 지휘봉: 한쪽에서 반대쪽까지 쓴다. 셋째 국면에서는 세 갈래로 뻗어 선풍기처럼 돈다. 발치에서는 걸어서 따라 돌 수 있다 */
      *pointer(e) {
        e.dance = 'point'; const s = Math.random() < .5 ? 1 : -1; if (e.phase < 3) yield* beam(e, s, { live: 2.6 }); else yield* arms(e, e, 3, s * .56, 4.2); e.dance = ''; yield .3;
      },
      /* 손뼉: 고리가 안에서 퍼지고 밖에서 조여 든다 */
      *applause(e) { e.dance = 'clap'; if (e.phase < 2) yield* shock(e, 2, { v: 430, max: 900 }); else yield* waves(e, e, 2 + e.phase, 440, 720); e.dance = ''; yield .35; },
      /* 질문 있는 사람? 손을 들고 기다린다. 이때 때리면 막히고 곧장 되받아친다. 참으면 멋쩍어하며 빈틈을 보인다 */
      *ask(e) { yield* clear(e, .3); say(e, '질문 있는 사람? 손 들어요, 손.', 1.8); e.dance = ''; yield* parry(e, human(1.15)); if (e.countered) { say(e, '손을 들랬지, 칼을 들랬나.', 1.8); yield* strike(e, { range: 170, arc: 2.6, dmg: 15, step: 0, lead: .52 }); yield* strike(e, { range: 170, arc: 2.6, dmg: 15, step: 0, lead: .44 }); yield* sweepRed(e, { r: 215, T: .52 }); } else { say(e, '없어요? 다 이해한 거죠?', 1.8); e.act = 'talk'; yield* rest(e, human(1.1), 'hold'); e.act = null; } },
      /* 다섯 보스가 잇달아 한 동작씩 스쳐 간다 */
      *parade(e) { if (e.phase > 2) { UI.shout('총정리', '1592년부터 1636년까지', 1.6); } e.dance = 'clap'; for (let n = 0; n < 5; n++) { if (e.stag > 0) return; yield* clear(e, .4); yield* recall(e, n, PAST[n].quick, .32); } e.dance = ''; yield* rest(e, .8, 'hold'); },
      /* 기말고사: 시험지를 나눠 주는 동안 자세를 무너뜨리면 시험이 미뤄진다. 못 막으면 외우기와 바닥이 쉬지 않고 이어진다 */
      *exam(e) { e.dance = 'talk'; say(e, '기말고사. 책 덮고, 가방 앞으로.', 2.4); yield* brew(e, human(2.9), '시험지를 돌리기 전에 자세를 무너뜨려라'); UI.shout('기말고사', '끝날 때까지 자리에 앉지 마라', 1.6); e.drilled = 1; yield* this.omr(e); yield* this.floor(e); yield* drown(e, () => ({ k: 'circle', ...step(e, 120, 180), r: 88 * roomy() })); e.dance = 'talk'; yield* rest(e, human(1.3), 'hold'); e.dance = ''; },
      *answer(e) { yield* sweepRed(e, { r: 205, T: .54 }); if (e.phase > 1) yield* drown(e, () => slot(e, true, 150 * roomy())); else yield* shock(e, 1); yield .2; }
    },

    /* ───────── 슈퍼 장근 ─────────
       하늘을 등지고 내려다보는 거대한 상반신. 거의 모든 공격이 전장을 통째로 덮고 좁은 틈만 남긴다. 국면마다 틈의 모양과 대처가 다르다.
         1  두 손 사이의 줄      2  연표의 빈 해, 모눈의 빈칸, 글기둥의 물결      3  열렸다 터지는 동그라미, 눈길을 비킨 부채꼴, 떠밀리는 중력      4  흘러가는 등불 안에서 쳐내기, 망각
       리듬은 이렇다. 패턴 두세 개를 짧은 숨만 두고 몰아친다(run, breath). 틈으로 뛰어들고, 날아온 탄을 쳐내고(tap), 다시 뛰어든다.
       묶음이 끝나면 지쳐서 고개를 떨군다(tire). 기력을 돌리며 마음껏 때리는 시간이다. 글기둥(verse)처럼 걷기만 해도 되는 패턴을 사이에 끼워 기력이 바닥나지 않게 한다 */
    god: {
      still: true, trialAt: 6, tick(e, dt) { stay(e, dt); chatter(e, dt, CHAT.god, [6, 9]); },
      form: [
        { near: ['palms', 'clasp', 'press', 'blasters', 'redpen', 'clasp'], far: ['clasp', 'blasters', 'storm', 'palms', 'verse', 'redpen'], chase: ['clasp', 'blasters'], rest: .42, sore: 13, run: 2, breath: .7, tire: 2.6 },
        { name: '한 줄의 역사', near: ['years', 'press', 'duet', 'cells', 'blasters', 'clasp'], far: ['cells', 'verse', 'duet', 'years', 'quiz', 'blasters'], chase: ['years', 'blasters'], big: 'parade', every: 7, rest: .36, sore: 12, run: 2, breath: .65, tire: 2.5, open: 'years' },
        { name: '반세기의 무게', near: ['eclipse', 'sway', 'glare', 'duet', 'press', 'blasters'], far: ['glare', 'blasters', 'sway', 'verse', 'duet', 'eclipse', 'clock', 'quiz'], chase: ['eclipse', 'glare'], big: 'parade', every: 7, rest: .3, sore: 11, run: 3, breath: .6, tire: 2.7, open: 'eclipse' },
        { name: '이름 없는 자들', near: ['lamp', 'sway', 'blasters', 'duet', 'eclipse', 'cells'], far: ['lamp', 'blasters', 'glare', 'duet', 'verse', 'sway', 'cells'], chase: ['glare', 'blasters'], big: 'oblivion', every: 6, rest: .26, sore: 10, run: 3, breath: .6, tire: 2.7, open: 'oblivion' }
      ],
      /* 어려움에서 겹치는 둘째 패턴. 틈을 잇는 패턴에는 탄이 이미 박자로 섞여 있으므로(rally) 겹치지 않는다 */
      mate: (e, k) => ({ palms: ['chalk', 'cuts', 'rays'], press: ['chalk', 'cuts'], redpen: ['chalk'] })[k],
      /* 큰 손이 나를 쫓아 내려찍고, 마지막에 두 손으로 전장을 덮는다 */
      *palms(e) {
        const n = 1 + Math.min(3, e.phase); for (let i = 0; i < n; i++) { const T = 1.06, d = .52, s = i % 2 ? 1 : -1; e.mode = 'hold'; e.big = s < 0 ? 'left' : 'right'; yield* clear(e, T); const z = zone({ k: 'circle', x: P.x, y: P.y, r: 140, T, aim: T - d, dmg: 21, src: e, knock: 150, fire0: q => { World.crack(q.x, q.y, 10, 28, true); World.dust(q.x, q.y, 16, 240); shake(20); Sound.play('crushbig'); G.fx.push({ k: 'smite', x: q.x, y: q.y, s: 150, t: 0, T: .5 }); } }); slam(z, s); yield T + .1; if (i % 2) yield* tap(e); }
        e.big = 'press'; yield* drown(e, () => ({ k: 'circle', ...step(e, 115, 175), r: 84 * roomy() }), { jolt: 20, hands: h => sides(h, h.r + 122) }); e.big = ''; yield .2;
      },
      /* 두 손이 양옆에서 덮친다. 손과 손 사이의 줄만 남고, 끝에는 그 줄도 닫힌다 */
      *clasp(e) {
        const n = 2 + Math.min(3, e.phase); let h, v = true; for (let i = 0; i < n; i++) { v = e.phase < 2 || i % 2 === 0; e.big = i % 2 ? 'raise' : 'cross'; h = yield* drown(e, () => slot(e, v, (v ? 126 : 112) * roomy()), { n: i, jolt: 18, hands: q => v ? sides(q, q.w / 2 + 124) : [[-1, P.x - 170, q.y - q.h / 2 - 16], [1, P.x + 170, q.y - q.h / 2 - 16]] }); if (e.stag > 0) return; if (i % 2 && i < n - 1) yield* tap(e); }
        const w = v ? h.w : h.h, off = v ? P.x - h.x : P.y - h.y, T = flee(Math.max(0, w / 2 - Math.abs(off)) + 14); yield* clear(e, T); e.big = 'cross'; zone(v ? { k: 'rect', x: h.x, y: 0, a: Math.PI / 2, len: H, w: w + 10, T, dmg: 18, src: e, holy: 2 } : { k: 'rect', x: 0, y: h.y, a: 0, len: W, w: w + 10, T, dmg: 18, src: e, holy: 2 }); yield T + .05; e.big = ''; yield .2;
      },
      /* 두 손으로 앞을 짓누르고 손등으로 친다. 발치에 붙어 있을 때 */
      *press(e) { e.big = 'press'; yield* sweepRed(e, { r: 250, T: .92, dmg: 22 }); e.big = 'raise'; yield* string(e, [{ lead: .56 }, { lead: .44, tail: .06 }, ...(e.phase > 1 ? [{ pre: .3, lead: .5 }] : [])], { range: 160, arc: 3, step: 0, dmg: 15 }); if (e.phase > 1 && !(e.stag > 0)) yield* drown(e, () => slot(e, true, 126 * roomy()), { hands: q => sides(q, q.w / 2 + 124) }); e.big = ''; yield .2; },
      /* 붉은 펜: 내 자리에 가위표를 긋는다. 둘째 국면부터는 끝에 전장을 통째로 지운다 */
      *redpen(e) { e.mode = 'hold'; e.big = 'right'; for (let i = 0; i < 2 + Math.min(3, e.phase); i++) { const T = .98 + late(), b = Math.PI / 4 * (i % 2 ? 0 : 1) + rnd(-.16, .16), x = P.x + input.x * 30, y = P.y + input.y * 30; yield* clear(e, T); [b, b + Math.PI / 2].forEach((q, j) => ray(e, x - Math.cos(q) * 1100, y - Math.sin(q) * 1100, q, 66, T, { len: 2200, dmg: 17, bare: 1, n: i * 2, jolt: j ? 9 : 1 })); yield T + .06; } if (e.phase > 1) yield* drown(e, () => cells(156, 92 * roomy()), { grow: 26, snd: 'heavy' }); e.big = ''; yield .2; },
      /* 빛의 책: 둘레에 책이 차례로 펼쳐지며 나를 겨누고 쏜다. 멈추지 말고 한쪽으로 돌면 줄마다 스쳐 지나간다.
         끝에는 우물 정(井)자로 가두고, 숨 돌릴 새 없이 날아온 탄을 쳐내게 한다. 셋째 국면부터는 가위표의 굵은 빛이 한 번 더 온다 */
      *blasters(e) {
        const p = Math.min(4, e.phase), n = 5 + p * 2, easy = [1.5, 1.22, 1][G.level], gap = human([.52, .47, .43, .4][p - 1]) * easy, T = human(.8) * [1.3, 1.12, 1][G.level], s = Math.random() < .5 ? -1 : 1; let a = rnd(TAU); e.mode = 'hold'; e.big = 'raise'; yield* clear(e, T);
        for (let i = 0; i < n; i++) { aimRay(e, a, T, { n: i, lead: i % 3 === 2 ? 55 : 0 }); a += s * rnd(.75, 1.25); yield gap; if (e.stag > 0) return; }
        yield Math.max(0, T - gap) + human(.12); const c = step(e, 50, 110, 170), d = 104 * roomy(), w = 96, T2 = Math.max(human(.72), flee(Math.max(0, Math.abs(P.x - c.x) - d + w / 2 + 14, Math.abs(P.y - c.y) - d + w / 2 + 14))); e.big = 'cross'; yield* clear(e, T2);
        for (const o of [-1, 1]) { ray(e, c.x + o * d, -30, Math.PI / 2, w, T2, { n: n, jolt: 12 }); ray(e, o < 0 ? -20 : W + 20, c.y + o * d, o < 0 ? 0 : Math.PI, w, T2, { n: n, jolt: 0 }); } yield T2 + .05; if (e.stag > 0) return;
        yield* tap(e, p > 2 ? 3 : 2); if (e.stag > 0) return;
        if (p > 2) { const T3 = human(.95); yield* clear(e, T3); e.big = 'press'; for (const q of [Math.PI / 4, Math.PI * .75]) ray(e, P.x - Math.cos(q) * 900, P.y - Math.sin(q) * 900, q, 118, T3, { len: 1800, bare: 1, n: n + 3, jolt: 16, dmg: 18 }); yield T3 + .05; }
        e.big = ''; yield .15;
      },
      /* 글기둥: 역사의 줄이 기둥이 되어 밀려온다. 물결치는 빈 줄을 걸어서 따라간다. 구르지 않아도 되므로 기력이 돌아온다 */
      *verse(e) {
        e.mode = 'hold'; e.big = 'raise'; const p = Math.min(4, e.phase), n = 9 + p * 2, v = 330, gw = [142, 134, 126, 120][p - 1] * roomy(), step1 = human(.34) * [1.35, 1.15, 1][G.level], T = human(.7), left = P.x > W / 2, lo = 178, hi = H - 84, amp = Math.min(96, (hi - lo) / 2), dq = Math.min(.42, P.s.speed * .5 * step1 / tempo() / amp); let q = Math.asin(clamp((P.y - (lo + hi) / 2) / amp, -1, 1)); if (Math.random() < .5) q = Math.PI - q;
        const far = (left ? P.x : W - P.x) / v; yield* clear(e, T + far, GAP, T + far, 2); Sound.play('surge'); for (let i = 0; i < n; i++) { zone({ k: 'wall', x: 0, y: 0, ax: 'x', v: left ? v : -v, gap: (lo + hi) / 2 + amp * Math.sin(q), gw, th: 34, T, live: (W + 70) / v, dmg: 11, src: null, by: e, boom: false, holy: 3, fire0: () => { Sound.pitch = 1 + i % 8 * .09; Sound.play('star'); } }); q += dq; yield step1; if (e.stag > 0) return; } yield T + far; e.big = ''; yield .1;
      },
      /* 중력: 손짓 하나로 나를 떠민다. 밀려난 쪽이 통째로 터지므로 곧장 반대쪽 틈으로 되돌아간다 */
      *sway(e) {
        e.mode = 'hold'; if (!e.swayed) { e.swayed = 1; UI.hint('떠밀린 쪽이 무너진다. 곧장 거슬러 돌아가라', 4); } const n = 2 + Math.min(4, e.phase) - (G.level < 1 ? 1 : 0); let was = -1; for (let i = 0; i < n; i++) {
          yield* clear(e, human(.6)); const L = [[1, 0, W - P.x], [-1, 0, P.x], [0, 1, H - P.y + 60]].map((o, j) => [...o, j]).filter(o => o[2] > 240 && o[3] !== was), [dx, dy, , j] = L.length ? L[rnd(L.length) | 0] : [P.x > W / 2 ? -1 : 1, 0, 0, 0]; was = j; e.big = dy ? 'press' : dx < 0 ? 'left' : 'right'; Sound.pitch = .8 + i * .06; Sound.play('surge'); G.fx.push({ k: 'pull', x: P.x, y: P.y, a: Math.atan2(dy, dx), t: 0, T: .5 }); yield human(.24);
          P.vx += dx * 1500; P.vy += dy * 1150; shake(9); Sound.play('swing3'); yield human(.16); if (e.stag > 0) return; const v = !!dx, w = (v ? 124 : 108) * roomy();
          yield* drown(e, () => { const p = v ? P.x : P.y, q = clamp(p - (v ? dx : dy) * rnd(122, 158), (v ? 24 : e.r + 50) + w / 2, (v ? W : H) - 16 - w / 2); return v ? { k: 'box', x: q, y: H / 2, w, h: H + 40 } : { k: 'box', x: W / 2, y: q, w: W + 40, h: w }; }, { n: i, wait: human(.08), jolt: 15 }); if (e.stag > 0) return; if (i % 2 || e.phase > 3) yield* tap(e);
        } e.big = ''; yield .15;
      },
      /* 겹겹의 고리. 촘촘해서 지날 수 없고, 한 곳만 트여 있다. 트인 곳은 고리마다 옆으로 옮겨 간다 */
      *storm(e) {
        e.mode = 'hold'; e.big = 'raise'; const n = 38, v = 310; let a = angTo(e, P); yield* clear(e, .5 + ways(e, v), GAP, .5 + ways(e, v), 0); tell(e); yield .5;
        for (let i = 0; i < 4 + e.phase; i++) { const d = Math.max(170, dist(e, P)), g = 78 * roomy() / d, s = angTo(e, P) < .5 ? 1 : angTo(e, P) > Math.PI - .5 ? -1 : Math.random() < .5 ? 1 : -1; a = clamp(angTo(e, P) + s * rnd(50, 105) / d, .25, Math.PI - .25); for (let j = 0; j < n; j++) { const q = a + (j + .5) * TAU / n; if (Math.abs(angDiff(q, a)) > g) ball(e, e.x + Math.cos(q) * 90, e.y + Math.sin(q) * 90, q, v); } Sound.pitch = 1 + i * .08; Sound.play('star'); yield human(.92); } e.big = ''; yield .2;
      },
      /* 연표: 일곱 해가 세로줄로, 네 줄이 가로로 번갈아 떨어진다. 하나만 비어 있고, 빈 것은 늘 바로 옆이다 */
      *years(e) { e.mode = 'hold'; e.big = 'raise'; const N = [1592, 1597, 1619, 1624, 1627, 1636, 1637]; yield* rally(e, 2 + Math.min(4, e.phase), r => { const v = r % 2 === 0, n = v ? 7 : 4, w = (v ? W : H) / n, s = nextRow(v ? P.x : P.y, w, n), q = Math.min(w - 6, w * (v ? .82 : .9) * roomy()); if (v) N.forEach((y, i) => { if (i !== s) text((i + .5) * w, 230, String(y), '#ffe2c4', true); }); return v ? { k: 'box', x: (s + .5) * w, y: H / 2, w: q, h: H + 40 } : { k: 'box', x: W / 2, y: Math.max((s + .5) * w, 150), w: W + 40, h: q }; }); e.big = ''; yield .2; },
      /* 모눈: 작은 빈칸만 띄엄띄엄 남는다. 박자가 빠르고, 빈칸은 매번 반 칸씩 어긋난다 */
      *cells(e) { e.mode = 'hold'; e.big = 'right'; yield* rally(e, 3 + Math.min(3, e.phase), () => cells(156, 92 * roomy()), { grow: 26, snd: 'boom', jolt: 9 }); e.big = ''; yield .2; },
      /* 일식: 동그라미 하나만 남았다가, 들어서면 그 자리가 터진다 */
      *eclipse(e) { e.mode = 'hold'; for (let i = 0; i < (e.phase > 3 ? 3 : 2); i++) { e.big = 'raise'; const h = yield* drown(e, () => ({ k: 'circle', ...step(e, 125, 185), r: 80 * roomy() }), { n: i * 2 }); if (e.stag > 0) return; e.big = i % 2 ? 'left' : 'right'; yield* burst(e, h); if (e.stag > 0) return; yield* tap(e, i ? 2 : 1); if (e.stag > 0) return; } e.big = ''; yield .25; },
      /* 눈길: 그의 눈에서 빛이 쏟아진다. 부채꼴 하나만 비어 있고, 빈 곳이 좌우로 튄다 */
      *glare(e) { e.mode = 'hold'; e.big = 'still'; yield* rally(e, 2 + Math.min(4, e.phase), () => wedge(e, 138 * roomy()), { snd: 'beam', jolt: 9, grow: 420 }); yield .2; },
      /* 시곗바늘: 전장 한가운데서 바늘이 돈다. 사이에 서서 함께 돈다 */
      *clock(e) { e.big = 'raise'; yield* arms(e, { x: W / 2, y: H * .6 }, e.phase > 3 ? 3 : 2, (Math.random() < .5 ? 1 : -1) * (e.phase > 3 ? .44 : .52), 4.4); e.big = ''; yield .3; },
      /* 물음: 이장근의 퀴즈를 숨 가쁘게 잇는다. 답은 늘 한두 칸 옆에 있다. 틀린 해에는 하늘에서 빛이 꽂힌다. 맞힐 때마다 그의 자세가 흔들린다 */
      *quiz(e) {
        e.mode = 'hold'; e.big = 'raise'; const L = QUIZ.slice().sort(() => Math.random() - .5), n = e.phase > 2 ? 4 : 3, w = W / 4, g = { box: null, told: false }, C = G.scene && G.scene.cast, q0 = { y: -9e3, draw: k => TRIAL.sir.floor(k, g) }; if (C) C.push(q0);
        try {
          for (let r = 0; r < n; r++) {
            const [q, ok, ...A] = L[r], at = clamp(P.x / w | 0, 0, 3), cand = [at - 2, at - 1, at + 1, at + 2].filter(i => i >= 0 && i < 4), to = cand[rnd(cand.length) | 0], far = Math.max(0, (to > at ? to * w - P.x : P.x - (to + 1) * w)) + 30; A.sort(() => Math.random() - .5); A.splice(to, 0, ok);
            Object.assign(g, { box: A, right: to, told: false }); g.span = g.left = flee(far) + human([1.5, 1.2, 1, .9][r]) * [1.5, 1.25, 1][G.level]; UI.shout(q, '정답이 적힌 칸에 서라', 2); Sound.pitch = 1 + r * .1; Sound.play('gong'); let pins = Math.min(r, e.phase > 2 ? 2 : 1), next = g.left - human(.3); if (pins) g.span = g.left += human(.16) * pins; /* 답을 읽고 걷는 사이에도 탄이 날아온다. 쳐내면 밀려나므로 그만큼 더 준다 */ while (g.left > 0) { if (pins && g.left < next && g.left > human(.75)) { pins--; next = g.left - human(.6); pin(e); } yield .05; g.left -= .05; if (e.stag > 0 || e.dead) return; }
            const T = human(.8); yield* clear(e, T); g.told = true; for (let i = 0; i < 4; i++) if (i !== to) zone({ k: 'rect', x: (i + .5) * w, y: 0, a: Math.PI / 2, len: H, w: w - 76, T, dmg: 18, src: e, boom: false, lite: true, holy: 2, fire0: i === (to ? 0 : 1) ? () => { shake(14); Sound.play('crushbig'); } : null }); yield T; const hit = P.x >= to * w && P.x < (to + 1) * w; yield .12; if (e.stag > 0) return;
            if (hit) { text(P.x, P.y - 90, '기억한다', '#d9f2ff', true); Sound.play('ready'); addPosture(e, e.postMax * .05, true); if (e.stag > 0) return; } else text(P.x, P.y - 90, '잊었느냐', '#ffd9cc', true); g.box = null; yield* tap(e, r === n - 1 ? 2 : 1); if (e.stag > 0) return;
          }
        } finally { g.box = null; if (C) { const i = C.indexOf(q0); if (i >= 0) C.splice(i, 1); } } e.big = ''; yield .2;
      },
      /* 등불: 빛 한 줌만 남고 다 꺼진다. 빛은 천천히 흘러가고, 그 안에서 날아오는 탄을 쳐낸다. 구르면 어둠으로 나간다 */
      *lamp(e) {
        e.mode = 'hold'; e.big = 'raise'; yield* clear(e, human(1)); if (!e.lit) { e.lit = 1; UI.shout('등불', '빛을 따라 걸으며 쳐내라', 1.8); } const r = 104 * roomy(), c = step(e, 60, 130, 120); c.x = clamp(c.x, 300, W - 300); c.y = clamp(c.y, 250, H - 150); const s = c.x > W / 2 ? -1 : 1, T = flee(Math.max(0, dist(c, P) - r + 8)) + human(.12), live = 6.4, at = u => ({ k: 'circle', x: c.x + s * 170 * Math.sin(u * .36), y: c.y + 58 * Math.sin(u * .7), r });
        const z = zone({ k: 'flood', x: W / 2, y: H / 2, drift: t => [at(Math.max(0, t - T))], T, live, hot: live, tick: true, dmg: 10, src: e, who: e, boom: false, fire0: () => { Sound.play('crushbig'); shake(10); } }); yield T + .35; e.big = 'still'; const end = z.T + live - human(.75);
        while (z.t < end) { pin(e); yield human(.94) + late() * .4; } while (G.zones.includes(z)) yield .05; if (e.stag > 0) return; yield* burst(e, at(live), 50); e.big = ''; yield .3;
      },
      /* 협공: 두 시대의 장수가 한꺼번에 내려와 덤빈다. 넷째 국면에서는 한 쌍이 더 온다 */
      *duet(e) { e.big = 'raise'; e.mode = 'hold'; for (let r = 0; r < (e.phase > 3 ? 2 : 1); r++) { const k = e.pairs = ((e.pairs ?? rnd(PAIRS.length) | 0) + 1) % PAIRS.length, [a, b] = PAIRS[k]; yield* clear(e, .5); UI.shout(`${PAST[a].year} · ${PAST[b].year}`, `${STAGES[PAST[a].who].boss.name}, ${STAGES[PAST[b].who].boss.name}`, 1.5); yield* duo(e, [[a, PACT[a]], [b, PACT[b]]]); if (e.stag > 0) return; } e.big = ''; yield .2; },
      /* 다섯 보스가 둘씩 스쳐 간다 */
      *parade(e) { e.big = 'raise'; UI.shout('반세기', '1592년부터 1636년까지', 1.6); for (const [a, b] of [[0, 1], [2, 3], [4, 0]]) { if (e.stag > 0) return; yield* clear(e, .4); yield* duo(e, [[a, PAST[a].quick], [b, PAST[b].quick]], .3); } e.big = ''; },
      /* 망각: 힘을 모으는 동안 자세를 무너뜨리면 막는다. 못 막으면 지금까지의 틈이 한꺼번에 쏟아지고, 다 버티면 크게 지친다 */
      *oblivion(e) {
        e.big = 'raise'; yield* brew(e, human(2.9), '자세를 무너뜨려 망각을 막아라'); UI.shout('망각', '마지막 빛을 놓치지 마라', 1.6); const w = 118 * roomy(), L = [() => slot(e, true, w), () => cells(156, 92 * roomy()), () => ({ k: 'circle', ...step(e, 120, 175), r: 80 * roomy() }), () => slot(e, false, 112 * roomy()), () => wedge(e, 138 * roomy()), () => slot(e, true, w), () => cells(156, 92 * roomy()), () => ({ k: 'circle', ...step(e, 120, 175), r: 78 * roomy() })];
        for (let i = 0; i < L.length; i++) { e.big = ['cross', 'right', 'press', 'raise', 'still', 'cross', 'left', 'press'][i]; yield* drown(e, L[i], { n: i, jolt: 12 + i, grow: L[i] === L[1] || L[i] === L[6] ? 26 : undefined, wait: i === 7 ? late() : 0 }); if (e.stag > 0) return; if (i === 2 || i === 5) { yield* tap(e, 2); if (e.stag > 0) return; } }
      },
      *answer(e) { e.big = 'press'; yield* sweepRed(e, { r: 250, T: .92, dmg: 20 }); yield* drown(e, () => slot(e, true, 126 * roomy()), { hands: q => sides(q, q.w / 2 + 124) }); e.big = ''; yield .2; }
    }
  });
  /* 틈 h 의 양옆에 떨어지는 두 손 */
  const sides = (h, d) => [[-1, h.x - d, clamp(P.y + 6, 130, H - 30)], [1, h.x + d, clamp(P.y + 6, 130, H - 30)]];
  /* c 에서 n 갈래로 뻗은 빛줄기가 함께 돈다. 처음에는 내가 두 갈래의 한가운데 있다 */
  function* arms(e, c, n, spin, live) { const T = human(.95); e.mode = 'hold'; yield* clear(e, T); const a0 = angTo(c, P) + Math.PI / n; Sound.play('surge'); for (let i = 0; i < n; i++) zone({ k: 'rect', x: c.x, y: c.y, a: a0 + i * TAU / n, len: 1900, w: 54, T, live, spin, dmg: 20, src: e, who: e, boom: false, fire0: i ? null : () => { Sound.play('beam'); shake(10); } }); yield T + live; }
  /* 퍼지는 고리와 조여 드는 고리가 번갈아 온다. 닿는 순간 굴러 넘는다 */
  function* waves(e, c, n, v, r) { for (let i = 0; i < n; i++) { if (i % 2) { const T = .6, d = dist(c, P), t = T + Math.max(0, r - d) / v; yield* clear(e, t, again(), t, 2); closing(c.x, c.y, T, { r, v }); yield t; } else { yield* shock(c === e ? e : Object.assign(Object.create(e), { x: c.x, y: c.y }), 1, { v, max: 1100, wait: .5 }); yield .5 + Math.max(0, dist(c, P) - 40) / v; } } }
  for (const k of ['palms', 'press', 'redpen', 'rhythm']) BODY.add(k);
  /* 겨눈 분필 하나. 전장을 덮는 공격 사이사이에 날아와, 틈으로 옮겨 가는 길에 하나씩 쳐내게 한다 */
  SIDE.pins = function* (e) { const o = G.boss || e; for (;;) { yield* fit(e, Math.max(20, dist(o, P) - 50) / pinV(o), 0); pin(o); yield human(rnd(.95, 1.35)); } };  /* 겹쳐 오는 분필 고리. 사이로 걸어 지난다 */
  SIDE.chalk = function* (e) { const o = G.boss || e, n = o.look.rig === 'god' ? 18 : 13, v = 235; for (let a = rnd(TAU); ; a += .24) { const t = ways(o, v); yield* fit(e, t, 0); ring(o, n, v, a, o.look.rig === 'god' ? 90 : 34); Sound.play('star'); yield human(1.5); } };
  /* 큰 손의 그림. 붉은 원이 차는 만큼 내려온다 */
  function slam(z, s, at = z) { const L = G.scene && G.scene.cast; if (!L) return; let off = 0; const q = { get y() { return at.y + 2; }, draw(k, o, dt) { const u = clamp(z.t / z.T, 0, 1); if (u >= 1) off += dt; else if (!G.zones.includes(z)) off = 9; /* 보스가 무너져 공격이 거두어졌다 */ if (off > .5) { const i = L.indexOf(q); if (i >= 0) L.splice(i, 1); return; } const h = palm(s), d = u < 1 ? 330 * (1 - Math.pow(clamp((u - .3) / .7, 0, 1), 3)) : off > .2 ? (off - .2) * 900 : 0, X = Math.round(k.px(at.x)), Y = Math.round(k.py(at.y)); if (u < .22) return; k.c.globalAlpha = Math.min(1, (u - .22) * 5) * (off > .2 ? 1 - (off - .2) / .3 : 1); k.c.drawImage(h.img, X - h.ox, Y - h.oy - Math.round(d * .7)); k.c.globalAlpha = 1; } }; L.push(q); }

  /* ───────── 기믹: 깜짝 퀴즈 ─────────
     바닥이 넷으로 갈리고 답이 하나씩 적힌다. 종이 울리면 틀린 칸이 모두 터진다. 터지기 전에 붉게 예고하므로 틀려도 굴러서 피할 수 있다 */
  const QUIZ = [['임진왜란이 일어난 해는?', '1592', '1636', '1619', '1627'], ['사르후 전투가 벌어진 해는?', '1619', '1592', '1624', '1636'], ['이괄의 난이 일어난 해는?', '1624', '1627', '1592', '1619'], ['정묘호란이 일어난 해는?', '1627', '1624', '1636', '1592'], ['병자호란이 일어난 해는?', '1636', '1627', '1619', '1624'], ['임진왜란부터 병자호란까지는 몇 년?', '44년', '4년', '100년', '14년'], ['부얀투가 성문을 두드린 전쟁은?', '정묘호란', '병자호란', '임진왜란', '이괄의 난'], ['모래바람이 불던 전투는?', '사르후', '안현', '남한산성', '한양'], ['항복한 성은?', '남한산성', '안시성', '행주산성', '진주성']];
  TRIAL.sir = {
    name: '깜짝 퀴즈', how: '정답이 적힌 칸에 서라', won: '정답!', marks: (e, g) => lv().show && g.box ? [{ x: (g.right + .5) * W / 4, y: H * .6, r: 60, h: 40 }] : [],
    floor(k, g) { const q = g.box; if (!q) return; const { c, px, py, T } = k, w = W / 4, Y0 = Math.round(py(96)), Y1 = Math.round(py(H - 26)); q.forEach((s, i) => { const X0 = Math.round(px(i * w + 8)), X1 = Math.round(px((i + 1) * w - 8)), on = P.x >= i * w && P.x < (i + 1) * w, m = g.told ? i === g.right : on; c.fillStyle = m ? 'rgba(111,240,192,.2)' : 'rgba(16,30,34,.26)'; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0); c.fillStyle = m ? '#6ff0c0' : '#cfe0dc'; for (let x = X0; x < X1; x += 6) { c.fillRect(x, Y0, 4, 1); c.fillRect(x, Y1, 4, 1); } for (let y = Y0; y < Y1; y += 6) { c.fillRect(X0, y, 1, 4); c.fillRect(X1, y, 1, 4); } const o = word(s, 22, '#f4f1e4'), n = word(String(i + 1), 15, '#cfe0dc'); for (const v of [.4, .78]) c.drawImage(o.img, (X0 + X1 >> 1) - o.ox, Math.round(py(H * v)) - o.oy); c.drawImage(n.img, X0 + 5, Y0 + 3); }); const u = clamp(1 - g.left / g.span, 0, 1), X0 = Math.round(px(60)), X1 = Math.round(px(W - 60)); c.fillStyle = '#1c1026'; c.fillRect(X0 - 1, Y0 - 9, X1 - X0 + 2, 5); c.fillStyle = u > .7 && T * 8 % 2 < 1 ? '#ffffff' : '#6ff0c0'; c.fillRect(X0, Y0 - 8, Math.round((X1 - X0) * (1 - u)), 3); },
    *run(e, g) {
      g.need = 2; const L = QUIZ.slice().sort(() => Math.random() - .5); e.dance = 'talk'; for (let r = 0; r < 3; r++) {
        const [q, ...A] = L[r], ok = A[0]; A.sort(() => Math.random() - .5); g.box = A; g.right = A.indexOf(ok); g.told = false; g.span = g.left = human([4, 3.2, 2.8][r]) * [1.35, 1.15, 1][G.level]; UI.shout(q, '정답이 적힌 칸에 서라', 2.6); say(e, q, 3.4); Sound.play('gong'); let c = human(1.1);
        while (g.left > 0) { yield .1; g.left -= .1; if ((c -= .1) <= 0 && !lv().show && g.left > human(1.1)) { c = human(G.level > 1 ? .85 : 1.3); pin(e, G.level > 1 && r ? 3 : 1, .24); } if (G.gim !== g) return; }
        // 틀린 칸이 붉게 차오른 뒤 터진다. 칸 사이의 줄은 터지지 않아, 틀렸어도 비켜설 수 있다
        const T = human(.8), w = W / 4; yield* clear(e, T); g.told = true; for (let i = 0; i < 4; i++) if (i !== g.right) zone({ k: 'rect', x: (i + .5) * w, y: 0, a: Math.PI / 2, len: H, w: w - 76, T, dmg: 20, src: e, lite: i !== 3 }); yield T; const hit = P.x >= g.right * w && P.x < (g.right + 1) * w; shake(12); yield .16; if (G.gim !== g) return; if (hit) { Sound.play('ready'); say(e, r ? '정답. 이제 좀 듣네.' : '정답. 거 봐, 외울 필요 없잖아.', 2.2); gimStep(g, P.x, P.y - 40); if (G.gim !== g) return; } else { text(P.x, P.y - 90, '땡!', '#ffd9cc', true); say(e, '땡. 직접 겪어 놓고도 틀려?', 2.2); } g.box = null; yield human(.4);
      }
    }, end: g => { g.box = null; g.e.dance = ''; }
  };

  /* ───────── 기믹: 되찾는 기억 ─────────
     다섯 장에서 남은 것이 하나씩 옥빛으로 빛난다. 손에 쥐면 하나씩 돌아오고, 다 모으면 슈퍼 장근이 무너진다 */
  const KEEP = [['낫', '1592'], ['철편', '1619'], ['노리개', '1624'], ['삿갓', '1627'], ['화로', '1636']], keepsake = i => { if (i === 0) { const w = Pix.weapon('nat', -.7, 1, 1); return { img: w.img, ox: w.c, oy: w.c }; } if (i === 1) { const w = Pix.weapon('cheolpyeon', -.8, 1, 1); return { img: w.img, ox: w.c, oy: w.c }; } if (i === 2) { const o = Igwal.charred(); return { img: o.img, ox: o.img.width >> 1, oy: o.img.height >> 1 }; } if (i === 3) { const o = Igwal.satgat(); return { img: o.img, ox: o.ox, oy: o.oy - 6 }; } const o = Pix.brazier(); return { img: o.img, ox: o.ox, oy: o.oy - 8 }; };
  TRIAL.god = {
    name: '되찾는 기억', how: '잠기지 않은 빛 속에 기억이 있다. 뛰어들어 손에 쥐어라', won: '모두 기억한다', marks: (e, g) => g.objs.filter(o => o.i === g.got).map(o => ({ x: o.x, y: o.y, r: 36, h: 66 })),
    top(k, g) { const { c, px, py, T } = k; for (const o of g.objs) { const q = keepsake(o.i), X = Math.round(px(o.x)), Y = Math.round(py(o.y, 20 + Math.sin(T * 3 + o.i) * 5)), on = o.i === g.got; c.globalAlpha = on ? 1 : .5; c.drawImage(q.img, X - q.ox, Y - q.oy); const n = word(KEEP[o.i][1], 11, on ? '#6ff0c0' : '#cfd6e6'); c.drawImage(n.img, X - n.ox, Y + 17); c.globalAlpha = 1; } },
    /* 전장이 잠길 때마다 기억이 놓인 자리만 밝게 남는다. 그 빛으로 뛰어들면 하나를 되찾고, 다음 기억이 한 걸음 옆에서 빛난다 */
    *run(e, g) {
      g.need = 5; let q = null; const Q = []; for (let i = 0; i < 5; i++) { let best = null; for (let n = 0; n < 60 && !best; n++) { const a = rnd(TAU), d = rnd(190, 255), o = q || P, x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d * .8; if (x > 110 && x < W - 110 && y > 205 && y < H - 80 && !Q.some(k => dist(k, { x, y }) < 140)) best = { x, y }; } q = best || { x: clamp(W - (q || P).x, 160, W - 160), y: H * .62 }; Q.push(q); }
      const lay = i => { const o = { k: 'keep', i, x: Q[i].x, y: Q[i].y, r: 20, tick() { if (o.i !== g.got || dist(o, P) > 62) return; o.gone = true; Sound.pitch = 1 + i * .14; Sound.play('surge'); sparks(o.x, o.y - 10, '#6ff0c0', 16, 240); V9(i); if (i < 4) lay(i + 1); gimStep(g, o.x, o.y); } }; g.objs.push(o); }; lay(0);
      for (let n = 0; n < 8; n++) { const i = g.got, o = Q[Math.min(4, i)]; e.mode = 'hold'; e.big = n % 2 ? 'raise' : 'press'; yield* drown(e, () => ({ k: 'circle', x: o.x, y: o.y, r: 82 * roomy() }), { n, wait: n ? 0 : human(.3), hands: h => sides(h, h.r + 122), jolt: 16 }); /* 처음 하나는 기믹의 말을 읽을 시간만큼 더 기다린다 */ if (G.gim !== g) return; if (g.got === i) yield human(.3); if (G.gim !== g) return; }
    }, end: g => { g.e.big = ''; }
  };
  const V9 = i => { if (Sir.keep) Sir.keep(i); }; // 하나를 되찾을 때 이야기가 끼어들 자리(byeongja.js)
  /* 보스전의 이름표와 말 */
  const SIR = { key: 'sir', name: '동역기 이장근', alias: '동아시아 역사 기행', hp: 2900, posture: 390, speed: 0, dmg: 16, gim: 1, look: { rig: 'sir', scale: 1.6, top: 284 }, shout: '자, 수업 시작할게요.', mid: '워밍업 끝. 교과서 덮고, 쪽지 시험.', mid2: '진도가 너무 잘 나가네. 보충 수업 하자.', talk: { stag: '어이쿠. 안경, 안경.', low: '음, 슬슬 종 칠 때가 됐네.', rhythm: '출석부 장단이에요. 덩, 덕, 쿵덕.', pointer: '여기. 여기부터 여기까지.', applause: '박수. 자, 박수.', stamp: '참 잘했어요. 하나, 둘.', floor: '바닥 봐요, 바닥. 불 들어온 칸은 밟지 말고.', spiral: '돌고 도는 게 역사예요.', curtain: '빈칸 채우기. 몸으로.', gimmick: '깜짝 퀴즈!' } };
  const GOD = { key: 'god', name: '슈퍼 장근', alias: '반세기를 내려다보는 자', hp: 3200, posture: 440, speed: 0, dmg: 17, gim: 1, look: { rig: 'god', scale: 3.4, top: 170 }, shout: '기억났구나.', mid: '한 줄이 얼마나 무거운지 보아라.', mid2: '아직 반도 지나지 않았다.', mid3: '이름 없는 자여. 네 이름을 대라.', talk: { stag: '...제법이구나.', low: '...그래. 이제 됐다.', clasp: '두 손 사이에 네 자리가 있겠느냐.', blasters: '책장마다 빛이 있다.', verse: '줄과 줄 사이를 걸어라.', sway: '역사가 너를 떠민다.', duet: '두 시대를 한꺼번에 견뎌 보아라.', quiz: '너는 무엇을 기억하느냐.', years: '한 해만 비워 두마.', cells: '빈칸마다 이름이 하나씩 있었다.', eclipse: '빛은 한곳에 오래 머물지 않는다.', glare: '내 눈을 피해 보아라.', clock: '시간은 너를 기다리지 않는다.', lamp: '꺼져 가는 등불을 따라오너라.', oblivion: '모두 잊어라.' } };
  return { SIR, GOD, mug, draw, body, warm, teach, colossus, palm, word, wheel, SET, GRAND, PAST, QUIZ, CHAT, summon, leave, ball, ring, keepsake, keep: null };
})();
