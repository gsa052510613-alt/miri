'use strict';
/* 도트 세계. 비스듬히 내려다본 전장을 낮은 해상도 캔버스에 그린다. 규칙은 건드리지 않고 G, P 를 읽기만 한다.
   화면 가로 = x / U, 화면 세로 = (y * KY - 높이 * KH) / U */
const World = (() => {
  const U = 2.2, KY = .8, KH = .6, cv = Pix.mk(8, 8), base = cv.getContext('2d'), MX = 330, MY = 300;
  /* 서 있는 것(사람, 나무, 솟은 땅조각)만 따로 그린 겹. 땅에 깔리는 3D 이펙트가 이 윤곽을 비켜 간다. 그런 이펙트가 떠 있을 때만 쓴다 */
  const over = Pix.mk(8, 8), oc = over.getContext('2d'); let c = base, lift = false;
  const cam = { x: W / 2, y: H / 2 }, sub = { x: 0, y: 0 }; let LW = 8, LH = 8, S = 3, S0 = 3, wide = 1, bx = 0, by = 0, env = Pix.ENV[0];
  let grd = null, key = null, back = null, props = [], slabs = [], scars = [], decals = null, dcx = null, walls = null, T = 0, bits = [], wx = [];
  const st = new WeakMap(), lights = [];

  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth || 1280, h = innerHeight || 720;
    S0 = Math.max(1, Math.min(Math.round(h * d / 250), Math.max(2, Math.floor(w * d / 190)))); S = Math.max(1, Math.round(S0 / wide)); while (wide > 1 && S < S0 && w * d / S * h * d / S > 950000) S++; /* 넓게 물러난 화면이 너무 커져 느려지지 않게 */ LW = Math.ceil(w * d / S) + 2; LH = Math.ceil(h * d / S) + 2; cv.width = over.width = LW; cv.height = over.height = LH; base.imageSmoothingEnabled = oc.imageSmoothingEnabled = false; view.vw = LW * U; view.vh = LH * U / KY;
  }
  const px = x => x / U - bx, py = (y, h = 0) => (y * KY - h * KH) / U - by;
  /* 화면 CSS 좌표와 오가기 */
  const css = () => S / Math.min(devicePixelRatio || 1, 2);
  const project = (x, y, h = 0) => [(px(x) - sub.x) * css(), (py(y, h) - sub.y) * css()];
  const toWorld = (sx, sy) => ({ x: (sx / css() + sub.x + bx) * U, y: ((sy / css() + sub.y + by) * U + 28 * KH) / KY - 16 });

  /* ───────── 전장 꾸미기 ───────── */
  function build() {
    key = G.covers; Pix.clear(); const s = G.stage, seed = s * 100 + G.room * 7 + 1, r = rng(seed), R = (a, b) => a + r() * (b - a); env = Pix.ENV[s];
    if (!G.scene) { grd = Pix.ground(s, seed, W, H, MX, MY, U, U / KY); back = Pix.backdrop(s); decals = Pix.mk(grd.width, grd.height); dcx = decals.getContext('2d'); } props = []; bits = []; slabs = []; scars = [];
    const add = (o, x, y, e) => props.push(Object.assign({ o, x, y }, e)), snow = s === 4;
    if (G.scene) { const s = G.scene; env = s.env; grd = s.ground(MX, MY); back = Pix.backdrop(s.day); Pix.backdrop(s.dusk); /* 노을 하늘도 지금 만들어 둔다. 하늘이 처음 보이는 순간에 만들면 거기서 멈칫한다 */ walls = null; decals = Pix.mk(grd.width, grd.height); dcx = decals.getContext('2d'); s.dress(add, dcx); for (const p of props) if (p.o && p.y > -20 && !p.sway && !p.flat) { const w = p.tall ? 26 : p.o.img.width * .42, X = (p.x + MX) / U, Y = (p.y + MY) * KY / U; dcx.fillStyle = 'rgba(20,8,34,.28)'; for (let v = -4; v < 5; v++) { const q = w * Math.sqrt(1 - v * v / 26); dcx.fillRect(Math.round(X - q + 5), Math.round(Y) + v, Math.round(q * 2), 1); } p.flat = 1; } /* 서 있는 물건의 그림자는 한 번만 땅에 굽는다 */ wx = Array.from({ length: s.wx || 0 }, () => ({ x: r(), y: r(), s: R(.5, 1.5) })); cam.x = P.x; cam.y = P.y; return; } // 이야기 무대는 제 땅과 물건을 스스로 차린다
    G.covers.forEach((o, i) => {
      if (o.kind === 'jar') add(Pix.jars(i % 3), o.x, o.y + 16); else if (o.kind === 'stone') add(Pix.blocks(i % 3), o.x, o.y + 16);
      else if (o.kind === 'star') add(Pix.rock(i % 4 + 40, '#4d5399', '#aebcff', 23), o.x, o.y + 20); else if (o.kind === 'tree') add(Pix.tree(i % 4, i % 2 ? '#3f8f6c' : '#2f7b78', '#7b4258'), o.x, o.y + 14, { tall: 1 });
      else add(Pix.rock(i % 4 + s * 5, snow ? '#7a80b4' : '#a8705f', snow ? '#eef0ff' : '#eab58e', 21), o.x, o.y + 20);
      props[props.length - 1].cov = o;
    });
    for (const f of G.fires) add(Pix.brazier(), f.x, f.y + 6, { fire: 26 });
    if (G.room < 2 && s < 4) for (const x of [-34, W + 34]) add(Pix.brazier(), x, 330, { fire: 26 });
    const north = -46;
    if (s < 2) walls = { img: Pix.palisade(s ? '#a06a58' : '#6a3e4c'), h: 38 }; else if (s === 2) walls = null; else if (s === 5) walls = { img: Pix.rail(), h: 30 }; else walls = { img: Pix.wall(snow), h: 48 };
    if (s === 0) { for (const x of [170, 620, 1130, 1420]) add(Pix.hut(), x, -100, { fire: 74, wide: 60 }); }
    if (s === 1) { for (const x of [90, 430, 960, 1370]) add(Pix.ger(), x, -92 - (x % 7) * 8); }
    if (s === 5) for (const x of [-60, W + 60]) add(Pix.tower(), x, -56); else if (s > 2) add(Pix.gate(snow), W / 2, north + 2, { gate: snow });
    if (s === 2) { for (let i = 0; i < 24; i++) add(Pix.tree(i % 5 + 10, ['#8f6a62', '#3f8f6c', '#a87a68', '#2f7b78'][i % 4], '#6d3c56', i % 3 ? 1 : 1.35), -200 + i * 82 + R(-20, 20), R(-190, -74)); for (let i = 0; i < 16; i++) add(Pix.tree(i % 5 + 10, i % 2 ? '#3f8f6c' : '#8f6a62', '#6d3c56'), i % 2 ? R(-190, -80) : W + R(80, 190), i * 62 + 10); }
    for (let i = 0; i < 5; i++) add(Pix.sotdae(i), [70, 116, 160, W - 90, W - 140][i], [-24, -40, -22, -30, -44][i]);
    for (let i = 0; i < 4; i++) add(null, [250, W - 250, -40, W + 40][i], [-30, -30, 560, 420][i], { flag: ['#c8313c', '#3f64a8', '#c8313c', '#d8873c', '#3f64a8', '#7f8fe0'][s] });
    if (s === 1 || s === 2) for (let i = 0; i < 70; i++) add(Pix.tuft(i % 7, i % 3 ? env.g[2] : env.g[3]), R(-60, W + 60), R(-10, H + 90), { sway: i });
    if (s !== 2) for (let i = 0; i < 12; i++) add(Pix.rock(i % 4 + 30 + s, env.g[1], env.g[2], 9), R(-120, W + 120), i % 2 ? R(H + 30, H + 130) : R(-30, -14));
    dcx.globalAlpha = .5; for (let i = 0; i < 6; i++) { const w = Pix.weapon(['spear', 'katana', 'glaive'][i % 3], r() < .5 ? R(.9, 2.2) : R(0, 6), .8, 1); dcx.drawImage(w.img, (R(60, W - 60) + MX) / U - w.c, (R(50, H - 50) + MY) * KY / U - w.c); } dcx.globalAlpha = 1;
    wx = Array.from({ length: [46, 40, 40, 150, 190, 60][s] }, () => ({ x: r(), y: r(), s: R(.5, 1.5) })); cam.x = P.x; cam.y = P.y; if (G.loadout.includes('cheolpyeon')) for (let i = 0; i < 36; i++) Pix.slab(i % 12, env.g[2], (i / 12 | 0) - 1); // 싸우다 처음 쓰면서 끊기지 않게 미리 찍어 둔다
  }

  /* ───────── 픽셀 입자 ───────── */
  const bit = (x, y, h, vx, vy, vh, col, t, s = 1, g = 620) => { if (bits.length < 700) bits.push({ x, y, h, vx, vy, vh, col, t, T: t, s, g }); };
  const blood = (x, y, a, n) => { if (G.stage === 5 && x !== P.x) { for (let i = 0; i < n; i++) { const q = a + rnd(-.8, .8), v = rnd(60, 360); bit(x + rnd(-14, 14), y, rnd(26, 54), Math.cos(q) * v, Math.sin(q) * v, rnd(40, 230), ['#ffffff', '#bfeaff', '#c9b6ff'][i % 3], rnd(.35, .8), i % 3 ? 1 : 2, 260); } return; } for (let i = 0; i < n; i++) { const q = a + rnd(-.7, .7), v = rnd(60, 330); bit(x, y, rnd(24, 46), Math.cos(q) * v, Math.sin(q) * v, rnd(20, 190), i % 3 ? '#7a1430' : '#2a0d26', rnd(.4, .9), i % 4 ? 1 : 2); bits.length && (bits[bits.length - 1].ink = 1); } };
  const dust = (x, y, n, v = 60) => { for (let i = 0; i < n; i++) { const a = rnd(TAU); bit(x, y, 2, Math.cos(a) * rnd(v), Math.sin(a) * rnd(v), rnd(8, 40), env.g[i % 2 ? 2 : 3], rnd(.25, .6), 2, 30); } };
  const stain = (x, y, col, w, h) => { if (!dcx) return; dcx.fillStyle = col; const X = Math.round((x + MX) / U), Y = Math.round((y + MY) * KY / U); for (let v = -h; v <= h; v++) { const q = w * Math.sqrt(1 - (v / (h + .5)) ** 2) * rnd(.6, 1.1); dcx.fillRect(Math.round(X - q), Y + v, Math.round(q * 2), 1); } };
  /* 서서히 아무는 자국: 따로 그려 두고 stay 초가 지나면 fade 초에 걸쳐 옅어진다. 바닥 좌표 그대로 그리면 된다 */
  function scar(x, y, half, stay, fade) {
    const w = Math.ceil(half) * 2, h = Math.ceil(half * KY) * 2, X = Math.round((x + MX) / U - w / 2), Y = Math.round((y + MY) * KY / U - h / 2), img = Pix.mk(w, h), g = img.getContext('2d');
    g.translate(-X, -Y); scars.push({ img, X, Y, t: 0, stay, fade }); if (scars.length > 16) scars.shift(); return g;
  }
  const heal = (gx, gy, dt) => { scars = scars.filter(s => (s.t += dt) < s.stay + s.fade); for (const s of scars) { const k = Math.min(1, Math.max(0, (s.t - s.stay) / s.fade)); c.globalAlpha = 1 - k * k * (3 - 2 * k); c.drawImage(s.img, gx + s.X, gy + s.Y); } c.globalAlpha = 1; };
  /* 땅에 그림을 굽는다. 쓰러진 사람과 박힌 포탄은 이렇게 남겨 두면 아무리 많아도 느려지지 않는다 */
  const lay = (img, x, y, ox, oy, rot = 0, sx = 1) => { if (!dcx) return; dcx.save(); dcx.imageSmoothingEnabled = false; dcx.translate(Math.round((x + MX) / U), Math.round((y + MY) * KY / U)); dcx.rotate(rot); dcx.scale(sx, 1); dcx.drawImage(img, -ox, -oy); dcx.restore(); };
  /* 쓰러져 움직이지 않는 몸은 어둡게 눌러, 살아 있는 사람과 헷갈리지 않게 한다 */
  const corpse = o => { if (o.corpse) return o.corpse; const n = o.corpse = Pix.mk(o.img.width, o.img.height), g = n.getContext('2d'); g.drawImage(o.img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(44,22,42,.56)'; g.fillRect(0, 0, n.width, n.height); return n; };
  /* 바닥에 남는 갈라진 자국. fade 를 주면 얼마 뒤 서서히 사라진다 */
  function crack(x, y, n = 6, l = 16, fade) { const g = fade ? scar(x, y, l + 4, 1.6, 3) : dcx; g.fillStyle = 'rgba(24,12,36,.72)'; const X = (x + MX) / U, Y = (y + MY) * KY / U; for (let i = 0; i < n; i++) { let a = i / n * TAU + rnd(.6), u = X, v = Y; for (let k = 0; k < l * rnd(.5, 1); k++) { g.fillRect(u | 0, v | 0, k < l * .3 ? 2 : 1, 1); a += rnd(-.45, .45); u += Math.cos(a); v += Math.sin(a) * .75; } } }
  /* 내려찍어 부서진 땅. 움푹 꺼진 구덩이, 방사형으로 갈라진 틈과 곁가지, 틈을 잇는 둥근 금, 흩어진 돌. 가는 금부터 아물고 구덩이가 마지막에 메워진다 */
  function ruin(x, y, R, p, dirs) {
    const X = (x + MX) / U, Y = (y + MY) * KY / U, r = R / U, D = '#170d1f', E = env.g[3], c0 = r * (.22 + .1 * p); let g = scar(x, y, r * 1.8, 2.2 + p, 3.2); const put = (u, v, w, h, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.fillRect(Math.round(u), Math.round(v), w, h); };
    const vein = (u, v, a, len, w, kid) => { let b = a, t = 0; for (let k = 0; k < len; k++) { if (t-- <= 0) { b = a + rnd(-.62, .62); t = rnd(3, 8); } u += Math.cos(b); v += Math.sin(b) * KY; const q = Math.max(1, Math.round(w * (1 - k / len))); put(u - q / 2, v - q / 2, q + 1, q, D, .92); if (q > 1 && Math.abs(Math.cos(b)) > .55 && k % 5) put(u - q / 2, v + q / 2, q + 1, 1, E, .5); if (!kid && k > 8 && Math.random() < .055) vein(u, v, b + (Math.random() < .5 ? -1 : 1) * rnd(.5, 1.1), len * rnd(.18, .4), w * .55, 1); } };
    for (const a of dirs) vein(X + Math.cos(a) * c0 * .7, Y + Math.sin(a) * c0 * .7 * KY, a, r * rnd(.6, .9), 2.4 + 2.6 * p);
    for (const q of p > .45 ? [.46, .8] : [.55]) { let a = rnd(TAU); for (let i = 0; i < 6; i++) { const e = a + rnd(.45, .95); let j = 0; for (; a < e; a += 1 / (r * q)) { j += rnd(-.5, .5); j *= .96; const u = X + Math.cos(a) * (r * q + j * 2), v = Y + Math.sin(a) * (r * q + j * 2) * KY; put(u, v, 2, p > .6 ? 2 : 1, D, .85); if (Math.random() < .7) put(u, v + 2, 2, 1, E, .35); } a += rnd(.15, .4); } }
    g = scar(x, y, c0 * 1.3 + 2, 3.4 + p, 3.6);
    for (let v = -c0 * KY; v <= c0 * KY; v++) for (let u = -c0; u <= c0; u++) { const a = Math.atan2(v / KY, u), l = Math.hypot(u, v / KY) / c0, e = .72 + Pix.noise(Math.cos(a) * 3 + X, Math.sin(a) * 3 + Y, 3) * .4; if (l > e) continue; const s = l / e, n = Pix.noise(u * .5 + X, v * .7 + Y, 5); put(X + u, Y + v, 1, 1, s > .86 ? v < 0 ? '#0c0612' : E : n > .62 ? '#3a2836' : n > .4 ? '#24162a' : D, s > .86 && v >= 0 ? .75 : .94); }
    g = scar(x, y, r * 1.3, 2.8 + p, 3.4);
    for (let i = 0; i < 22 + 40 * p; i++) { const a = rnd(TAU), q = r * rnd(.2, 1.12), s = rnd(1, 2 + 2.4 * p) | 0, u = X + Math.cos(a) * q, v = Y + Math.sin(a) * q * KY; put(u, v + 1, s + 1, s, D, .8); put(u, v, s, s, i % 3 ? '#6e5146' : E); }
  }
  /* 땅조각이 안쪽부터 차례로 솟았다가, 얼마 뒤 부스러지며 천천히 가라앉는다 */
  function erupt(x, y, R, p) {
    const row = (n, d, wait) => { for (let i = 0; i < n; i++) { const a = (i + rnd(-.3, .3)) / n * TAU, q = R * d * rnd(.85, 1.15), sx = x + Math.cos(a) * q, sy = y + Math.sin(a) * q; if (slabs.length < 40) slabs.push({ x: sx, y: sy, t: -wait - rnd(.04), T: 2 + p * .9 + rnd(.6), o: Pix.slab(rnd(12) | 0, env.g[2], Math.cos(a) < -.2 ? -1 : Math.cos(a) > .2 ? 1 : 0) }); } };
    row(Math.round(4 + 2 * p), .58, 0); if (p > .3) row(Math.round(5 + 5 * p), .96, .09);
  }
  function plate(s, dt) {
    const o = s.o, h = o.img.height, w = o.img.width, was = s.t; s.t += dt; if (s.t < 0) return; if (was < 0) { dust(s.x, s.y, 5, 130); for (let i = 0; i < 3; i++) bit(s.x + rnd(-10, 10), s.y, 8, rnd(-90, 90), rnd(-60, 60), rnd(120, 330), i ? '#3a2836' : env.g[2], rnd(.4, .8), 2); }
    const u = Math.min(1, s.t / .11), left = s.T - s.t, f = left < 1 ? Math.max(0, left) : u < 1 ? 1.12 * Math.sin(u * 1.75) : 1, X = Math.round(px(s.x) - o.ox) + (left < 1 && Math.random() < .3 ? Math.round(rnd(-1, 1)) : 0), Y = Math.round(py(s.y) - o.oy), k = Math.max(1, Math.round(h * Math.min(1, f))), up = f > 1 ? 2 : 0;
    if (left < 1 && Math.random() < dt * 9) dust(s.x, s.y, 2, 50); c.drawImage(o.img, 0, 0, w, k, X, Y + h - k - up, w, k);
  }
  function runBits(dt) { for (const p of bits) { p.t -= dt; p.vh -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; if (p.h < 0) { p.h = 0; if (p.ink && dcx) { stain(p.x, p.y, p.col === '#2a0d26' ? 'rgba(42,13,38,.7)' : 'rgba(110,18,44,.62)', p.s, 0); p.t = 0; } p.vh *= -.3; p.vx *= .5; p.vy *= .5; } } bits = bits.filter(p => p.t > 0); }

  /* ───────── 배우 ───────── */
  const mem = o => { let m = st.get(o); if (!m) st.set(o, m = { a: o.ang || 0, off: 0, reach: 0, x: o.x, y: o.y, run: 0, flip: 1, ph: 0 }); return m; };
  const mixAng = (a, b, t) => a + angDiff(b, a) * t;
  function shade(o, x, y, sx, a) { c.save(); c.globalAlpha = a; c.setTransform(1, 0, -.75 * sx, .42, x, y); c.drawImage(o.dark, -o.ox, -o.oy); c.restore(); }
  function hand(x, y, col) { c.fillStyle = '#1c1026'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = col; c.fillRect(x - 1, y - 1, 3, 3); }
  /* 총구. X, Y 는 도트 화면 좌표 */
  const muz = { X: 0, Y: 0, a: 0, y: 0 };
  /* 총구의 불빛을 받은 몸: 불을 마주한 가장자리가 하얗게 타고, 안쪽은 붉게 물든다 */
  let lc = null; function lamp(o, X, Y, flip, rot, i, oy = o.oy) {
    if (!lc) { lc = Pix.mk(160, 160); lc.g = lc.getContext('2d'); } const g = lc.g, put = (im, dx, dy) => { g.setTransform(1, 0, 0, 1, 80 + dx, 80 + dy); g.rotate(rot); g.scale(flip, 1); g.drawImage(im, -o.ox, -oy); }, dx = muz.X - X, dy = muz.Y - (Y - (rot ? 0 : 12)), l = Math.hypot(dx, dy) || 1;
    for (const rim of [0, 1]) {
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 160, 160); put(o.white, 0, 0); if (rim) { g.globalCompositeOperation = 'destination-out'; put(o.white, Math.round(-dx / l * 1.4), Math.round(-dy / l * 1.4)); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; const G2 = g.createRadialGradient(80 + muz.X - X, 80 + muz.Y - Y, 2, 80 + muz.X - X, 80 + muz.Y - Y, 46); if (rim) { G2.addColorStop(0, '#fff4d0'); G2.addColorStop(.45, '#ff9a5a'); G2.addColorStop(1, 'rgba(200,24,48,0)'); } else { G2.addColorStop(0, 'rgba(255,140,84,.4)'); G2.addColorStop(.5, 'rgba(200,40,50,.2)'); G2.addColorStop(1, 'rgba(120,10,30,0)'); } g.fillStyle = G2; g.fillRect(0, 0, 160, 160);
      c.save(); c.globalAlpha = Math.min(1, i); c.globalCompositeOperation = 'lighter'; c.drawImage(lc, X - 80, Y - 80); c.restore();
    }
  }
  /* 공격하려는 적의 몸과 무기를 두르는 빛. 도트를 두 칸 부풀린 그림자를 색으로 칠해 뒤에 깐다 */
  function halo(o, col) { const k = 'h' + col; if (!o[k]) { const n = o[k] = Pix.mk(o.img.width + 4, o.img.height + 4), g = n.getContext('2d'); for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (Math.abs(u) + Math.abs(v) < 4) g.drawImage(o.white, 2 + u, 2 + v); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, n.width, n.height); } return o[k]; }
  /* w: 무기, ang: 몸이 보는 쪽, q: 무기 각도 차, lift: 치켜든 정도, reach: 앞으로 뻗은 거리 */
  function actor(o, L, wk, x, y, q) {
    const m = mem(o), k = L.scale || 1, dt = q.dt; if (Math.abs(Math.cos(q.ang)) > .12) m.flip = Math.cos(q.ang) < 0 ? -1 : 1;
    const f = 1 - Math.exp(-(q.k || 18) * dt); m.off += (q.off - m.off) * f; m.reach += ((q.reach || 0) - m.reach) * f; m.lift = (m.lift || 0) + ((q.lift || 0) - (m.lift || 0)) * f; if (q.snap) { m.off = q.off; m.lift = Math.atan2(Math.sin(q.lift), Math.cos(q.lift)); m.reach = q.reach || 0; }
    const b = Pix.body(L, q.pose, q.i), X = Math.round(px(x)), Y0 = Math.round(py(y)), Y = Math.round(py(y, q.z || 0)), ride = L.horse ? 13 * k : 0;
    c.fillStyle = q.dark ? 'rgba(10,2,20,.72)' : 'rgba(20,8,34,.34)'; if (!q.bare) { const w = (L.horse ? 17 : q.dark ? 10 : 8) * k * (1 - Math.min(.5, (q.z || 0) / 420)); for (let v = -2; v <= 2; v++) c.fillRect(Math.round(X - w * (1 - Math.abs(v) * .16)), Y0 + v, Math.round(w * 2 * (1 - Math.abs(v) * .16)), 1); }
    if (!q.air && !q.z && !q.bare) shade(b, X, Y, G.stage % 2 ? 1 : -1, G.scene && G.scene.dim >= 0 ? .2 * G.scene.dim : .2);
    const a = q.ang + m.off, dx = Math.cos(a) * Math.cos(m.lift), dy = Math.sin(a) * KY * Math.cos(m.lift) - Math.sin(m.lift) * KH, aim = q.sa !== undefined, sa = aim ? q.sa : Math.atan2(dy, dx), sl = aim ? 1 : Math.min(1, Math.hypot(dx, dy)), up = aim ? q.back : Math.sin(a) < -.25;
    const hx = aim ? Math.round(X + q.hx * m.flip * k) : Math.round(X + Math.cos(q.ang) * (5 + m.reach) * k + m.flip * k), hy = aim ? Math.round(Y - q.hy * k) : Math.round(Y - (q.hy || 9) * k - ride + Math.sin(q.ang) * (4 + m.reach) * .7 * k + (q.pose === 'guard' || q.pose === 'stag' ? 2 : 0));
    const arm = () => { if (!wk) return; const w = Pix.weapon(wk, sa, sl, m.flip * (q.edge || 1), k > 1.25 ? 1.3 : 1); c.drawImage(q.glow ? w.white : w.img, hx - Math.round(w.c), hy - Math.round(w.c)); hand(hx, hy, L.hero ? '#3a3350' : '#c98f74'); if (q.two) hand(Math.round(hx + Math.cos(sa) * 9), Math.round(hy + Math.sin(sa) * 9), '#3a3350'); m.tip = [x + Math.cos(q.ang) * 14, y + Math.sin(q.ang) * 14, sa, sl]; if (wk === 'bow' || wk === 'gakgung') string(hx, hy, sa, sl, q.draw || 0, q.crit); };
    if (q.muz) { const l = Pix.TIP.chongtong * sl; muz.X = hx + Math.cos(sa) * l; muz.Y = hy + Math.sin(sa) * l; muz.a = sa; muz.y = y; }
    if (q.rim) { if (wk) { const w = Pix.weapon(wk, sa, sl, m.flip * (q.edge || 1), k > 1.25 ? 1.3 : 1); c.drawImage(halo(w, q.rim), hx - Math.round(w.c) - 2, hy - Math.round(w.c) - 2); } c.save(); c.translate(X, Y); c.scale(m.flip, 1); c.drawImage(halo(b, q.rim), -b.ox - 2, -b.oy - 2); c.restore(); }
    if (up) arm();
    c.save(); c.translate(X, Y); if (q.rot) { c.rotate(q.rot); } c.scale(m.flip, 1); if (q.alpha !== undefined) c.globalAlpha = q.alpha; c.drawImage(q.flash ? b.white : b.img, -b.ox, -b.oy); c.restore(); if (q.lamp > .02) lamp(b, X, Y, m.flip, 0, q.lamp);
    if (!up) arm(); return m;
  }
  function string(x, y, a, l, d, crit) { const n = [Math.cos(a), Math.sin(a)], q = [-n[1], n[0]], A = [x + q[0] * 13, y + q[1] * 13], B = [x - q[0] * 13, y - q[1] * 13], M = [x - n[0] * d * 8, y - n[1] * d * 8]; for (const [s, e] of [[A, M], [M, B]]) dots(s, e, '#fbf3df'); if (d > .05) { const t = [x + n[0] * (15 - d * 6), y + n[1] * (15 - d * 6)]; dots([M[0], M[1] + 1], [t[0], t[1] + 1], '#3a2c2a'); dots(M, t, d >= 1 || crit ? '#ffffff' : '#e8dabb'); if (d >= 1) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 3, 3); } } }
  function dots(a, b, col, gap = 1) { c.fillStyle = col; const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1; for (let i = 0; i <= n; i++) if (gap === 1 || i % gap < gap / 2) c.fillRect(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), 1, 1); }
  const pace = (m, x, y, dt) => { const v = dt > 0 ? Math.hypot(x - m.x, y - m.y) / dt : 0; m.run += ((v > 26 ? 1 : 0) - m.run) * Math.min(1, dt * 14); m.x = x; m.y = y; return m.run > .5; };

  /* 걸려 넘어진 적: 발이 들리며 허리를 축으로 돌아 등을 대고 눕는다. 맞을 때마다 머리와 다리가 들썩인다 */
  function felled(e) {
    const d = e.down, L = e.look.horse ? e.lk || (e.lk = Object.assign({}, e.look, { horse: 0 })) : e.look, k = L.scale || 1, o = Pix.body(L, 'stag', 0), rattled = G.skill && G.skill.stop > 0 && !calm ? (Math.random() < .5 ? -1 : 1) * (G.skill.big ? 3 : 2) : 0, u = clamp(d.t / d.T, 0, 1), back = d.out < .26 ? Math.max(0, d.out / .26) : 1, v = u * u * (3 - 2 * u) * back, w = 9 * k, X = Math.round(px(e.x)) + rattled, Y = Math.round(py(e.y, u < 1 ? 4 * d.z * u * (1 - u) : G.skill && G.skill.gun ? (G.skill.hop || 0) * .75 : 0)), cy = Y - Math.round(w + (4.5 * k - w) * v), rot = d.s * v * Math.PI / 2, j = d.j || 0, K = G.skill;
    c.fillStyle = 'rgba(20,8,34,.34)'; for (let i = -2; i <= 2; i++) { const q = (8 + 9 * v) * k * (1 - Math.abs(i) * .16); c.fillRect(Math.round(X - q), Math.round(py(e.y)) + i, Math.round(q * 2), 1); }
    if (e.weapon && v > .9) { const p = Pix.weapon(e.weapon, d.s > 0 ? .3 : 2.84, 1, 1, k > 1.25 ? 1.3 : 1); c.drawImage(p.img, X + d.s * 6 - Math.round(p.c), Y + 7 - Math.round(p.c)); }
    const cut = Math.round(o.oy - w), im = e.flash > 0 ? o.white : o.img, part = (y0, h, r) => { c.save(); c.translate(X, cy); c.rotate(rot + r); c.scale(-d.s, 1); c.drawImage(im, 0, y0, im.width, h, -o.ox, y0 - cut, im.width, h); c.restore(); };
    part(cut - 1, im.height - cut + 1, d.s * j * .24); part(0, cut, -d.s * j * .3);
    if (K && K.gun && v > .9) lamp(o, X, cy, -d.s, rot, P.lamp || 0, cut);
    if (!K && !e.isBoss) { const n = Math.round(18 * k), top = Y - Math.round(24 * k); c.fillStyle = '#1c1026'; c.fillRect(X - n / 2 - 1 | 0, top - 4, n + 2, 4); c.fillStyle = '#e8465a'; c.fillRect(X - n / 2 | 0, top - 3, Math.round(n * clamp(e.hp / e.hpMax, 0, 1)), 1); }
  }
  /* 금빛: 쳐낼 수 있다. 붉은빛: 피해야 한다. 푸른빛: 받아치려는 자세. 잿빛: 가짜. 닿기 직전에는 하얗게 깜빡인다 */
  function rimOf(e) {
    if (mark) return mark === 'none' ? '' : mark; if (e.stag > 0 || e.flinch > 0 || e.turning) return ''; const q = e.cue, f = T * 22 % 2 < 1;
    if (e.peril > 0 || red.has(e)) return f && e.peril > 0 && e.peril < .22 ? '#ffffff' : '#ff3326';
    if (q) return q.fake ? '#cfc6e6' : q.now && f ? '#ffffff' : '#ffd24a'; if (e.tell > 0 || e.aim || e.pose === 'draw') return e.lock && f ? '#ffffff' : '#ffd24a'; return e.counter > 0 ? '#8fdcff' : '';
  }
  const eyes = () => ({ px, py, T, halo, lights, bit }); // 용을 그릴 때 넘겨 주는 것
  function foe(e, dt) {
    if (e.look.drake) return Drake.draw(c, e, dt, Object.assign(eyes(), { rim: rimOf(e) }));
    if (e.down) return felled(e);
    const L = e.look, m = mem(e), run = pace(m, e.x, e.y, dt); if (e.dash || run) m.ph += dt * (e.dash ? 22 : 11);
    if (L.rig === 'sir' || L.rig === 'god') return void Sir.draw(c, e, dt, Object.assign(eyes(), { rim: rimOf(e) })); if (L.rig === 'oni') { let z = 0; if (e.hop) { const h = e.hop, u = (h.t += dt) / h.T; if (u >= 1) { e.hop = null; dust(e.x, e.y, 5, 90); } else z = 4 * h.h * u * (1 - u); } const o = Oni.draw(c, e, dt, Object.assign(eyes(), { rim: rimOf(e), z })); if (e.stag > 0) for (let i = 0; i < 3; i++) { const a = T * 6 + i * TAU / 3, x = Math.round(o.X + Math.cos(a) * 11), y = Math.round(o.Y - o.top + Math.sin(a) * 3); c.fillStyle = '#ffd35a'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } return; }
    if (e.spawn > 0) { const p = 1 - e.spawn / .7, X = Math.round(px(e.x)), Y = Math.round(py(e.y)); c.fillStyle = `rgba(24,10,36,${.7 * p})`; for (let v = -4; v <= 4; v++) { const w = 13 * p * Math.sqrt(1 - v * v / 18); c.fillRect(Math.round(X - w), Y + v, Math.round(w * 2), 1); } if (Math.random() < dt * 60) bit(e.x + rnd(-20, 20), e.y + rnd(-8, 8), 0, 0, 0, rnd(40, 130), '#3a1a4a', .5, 2, 0); return; }
    const th = e.weapon === 'spear' || e.counter > 0, w = e.weapon, sd = e.sd || 1, q = { ang: e.ang, dt, k: 13, off: .5 * sd, reach: 0, lift: .5, pose: run ? 'run' : 'idle', i: run ? m.ph : T * 4 + e.side, flash: e.flash > 0, glow: e.cue && !e.cue.fake && Math.sin(T * 40) > (e.cue.now ? -1 : .2) };
    if (w === 'musket') Object.assign(q, { off: 0, lift: e.aim ? 0 : .6, k: 16 }); else if (w === 'bow') Object.assign(q, { off: 0, lift: 0, draw: e.pose === 'draw' ? 1 : 0, reach: 2 }); else if (w === 'bomb') Object.assign(q, { off: .2, lift: .3 }); else if (e.counter > 0) Object.assign(q, { off: 1.5, lift: .1, reach: 5, pose: 'guard' }); else if (th) Object.assign(q, { off: .15, lift: .25 });
    if (e.pose === 'wind') Object.assign(q, th ? { off: 0, lift: 0, reach: -8, pose: 'wind' } : { off: 2.3 * sd, lift: .45, reach: -1, pose: 'wind', k: 12 }); if (e.pose === 'hit') Object.assign(q, th ? { off: 0, lift: 0, reach: 11, pose: 'hit', k: 60 } : { off: -1.7 * sd, lift: 0, reach: 5, pose: 'hit', k: 38 });
    if (e.pose === 'guard') Object.assign(q, { off: 1.25 * (m.flip || 1), lift: .5, reach: 4, pose: 'guard', k: 34 }); if (e.pose === 'rebound') Object.assign(q, { off: 2.6 * sd, lift: .9, reach: -3, pose: 'stag', i: 0, k: 40 }); if (e.stag > 0 || e.flinch > 0) Object.assign(q, { off: 1.1, lift: -.9, pose: 'stag', i: T * 5, k: 14 }); if (e.kneel) Object.assign(q, { off: 1.1, lift: -.9, pose: 'stag', i: 0, k: 14 }); if (e.gather > 0) { q.pose = 'wind'; q.glow = T * 12 % 2 < 1; } if (e.arm) Object.assign(q, e.arm); // 이야기가 칼끝을 직접 움직일 때
    q.rim = rimOf(e); if (e.fake) { q.bare = true; if (lv().show) q.alpha = .55; } else if (e.isBoss && G.gim && G.gim.M === TRIAL.rebel) q.dark = true; // 기믹의 가짜에는 그림자가 없다
    const j = e.flash > 0 ? rnd(-3, 3) : e.pose === 'wind' && !calm && !(G.scene && G.scene.grey) ? Math.sin(T * 60) * 1.2 : 0; if (e.hop) { const h = e.hop, u = (h.t += dt) / h.T; if (u >= 1) { e.hop = null; dust(e.x, e.y, 5, 90); } else { q.z = 4 * h.h * u * (1 - u); q.pose = 'stag'; } } actor(e, L, w, e.x + j, e.y, q);
    const k = L.scale || 1, X = Math.round(px(e.x)), top = Math.round(py(e.y, q.z || 0)) - Math.round((L.horse ? 46 : 33) * k);
    if (e.stag > 0) for (let i = 0; i < 3; i++) { const a = T * 6 + i * TAU / 3, x = Math.round(X + Math.cos(a) * 9), y = Math.round(top + Math.sin(a) * 3); c.fillStyle = '#ffd35a'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    if (!e.isBoss && !(G.scene && !G.scene.fight)) { const n = Math.round(18 * k); c.fillStyle = '#1c1026'; c.fillRect(X - n / 2 - 1 | 0, top - 4, n + 2, 4); c.fillStyle = '#e8465a'; c.fillRect(X - n / 2 | 0, top - 3, Math.round(n * clamp(e.hp / e.hpMax, 0, 1)), 1); c.fillStyle = '#ffd35a'; c.fillRect(X - n / 2 | 0, top - 2, Math.round(n * clamp(e.stag > 0 ? 1 : e.post / e.postMax, 0, 1)), 1); }
  }
  /* 철편: 몸 뒤로 크게 젖혔다가 한 번에 휘두르고, 때린 자세로 잠시 버틴다. 셋째는 머리 위에서 땅으로 */
  function maul(q, m) {
    const s = m.flip || 1, h = P.heft; if (h) { const u = 1 - h.t / h.T; Object.assign(q, h.last ? { off: s * .35, lift: 1.1 + .45 * u, reach: -3, pose: 'wind', k: 34, edge: 1, glow: u > .8 } : { off: P.dir * (h.cnt ? 2.9 : 2.6), lift: .25, reach: -5, pose: 'wind', k: 42, glow: h.cnt || u > .8 }); return; }
    if (P.atkCd <= 0 || P.comboT <= .4 || P.combo < 0) return; const w = WEAPONS.cheolpyeon.rate * G.mods.atk, back = clamp(P.atkCd / w / .32, 0, 1);
    if (back < 1) Object.assign(q, { off: P.dir * -1.2, lift: -.2 * back, reach: 3, k: 12 }); else Object.assign(q, P.combo === 2 && !P.wide ? { off: s * .12, lift: -.5, reach: 9, pose: 'hit', k: 130, edge: 1 } : { off: P.dir * -1.75, lift: -.1, reach: 8, pose: 'hit', k: 95 });
  }
  /* 승자총통. 쏘면 총구가 튀어 오르고, 첫 발 뒤에는 세로로 한 바퀴 돌려 겨눈다. 둘째 발 뒤에는 뒤로 감았다가 그대로 휘두른다 */
  const SPIN = Math.PI * 2, ease = u => u * u * (3 - 2 * u);
  function gunner(q, m) {
    const t = P.gunT, k = P.gunK, s = m.flip || 1, spin = (u, a, b) => Object.assign(q, { off: 0, lift: a + (SPIN - a + b) * ease(clamp(u, 0, 1)), reach: 0, hy: 13, snap: true }); Object.assign(q, { off: 0, lift: -.12, reach: 2, edge: 1, hy: 10 }); q.muz = true;
    if (k === 'in' && t < .2) return Object.assign(q, { off: 0, lift: -.3, reach: -6, pose: 'hit', k: 60, hy: 8, glow: true });
    if (k === 'club' && P.atkCd > 0) { const u = Math.min(1, t / .16), z = 1 - (1 - u) ** 3; if (t < .24) return Object.assign(q, { off: P.dir * (2.3 - 4.4 * z), lift: .1, reach: 3 + z * 5, pose: 'hit', k: 100, glow: t < .05 }); return Object.assign(q, { off: s * .15, lift: 1.25, reach: -1, pose: 'guard', k: 26, glow: t < .3 }); } // 휘두른 뒤 총통을 세워 재운다
    const big = k === 'big', T = big ? 1.5 : 1; if (t > .44 * T) { if (!P.ammo) Object.assign(q, { off: s * .3, lift: 1.1, reach: -2 }); return; }
    if (t < .05 * T) return Object.assign(q, { reach: 10, lift: 0, pose: 'hit', k: 300, glow: true });
    if (t < .17 * T) return Object.assign(q, { reach: -6, lift: big ? 1.35 : 1.05, pose: 'recoil', k: 60, hy: 12 });
    if (!P.gunN || big) { const u = (t / T - .17) / .2; spin(u, big ? 1.35 : 1.05, -.12); if (u < 1) q.pose = 'guard'; else q.snap = false; } else Object.assign(q, { off: -P.dir * 2.3, lift: .15, reach: -4, pose: 'wind', k: 22 });
  }
  /* 총통 패링: 총열을 세워 받고, 닿는 순간 앞으로 후려 밀어낸 뒤 한 바퀴 돌려 겨눈다 */
  function gunParry(q, m, t) {
    if (P.ripA < .34) { const u = P.ripA; Object.assign(q, { off: 0, hy: 13, edge: 1 }); if (u < .09) Object.assign(q, { lift: 1.3 - 1.75 * ease(u / .09), reach: 11, pose: 'hit', snap: true, glow: true }); else { const v = clamp((u - .1) / .2, 0, 1); Object.assign(q, { lift: -.45 + (SPIN + .4) * ease(v), reach: 5 - 4 * v, pose: v < 1 ? 'recoil' : 'guard', snap: true, glow: v > .85 }); } return; }
    if (t < .05) Object.assign(q, { off: 0, lift: -.7, reach: -2, pose: 'wind', k: 80, edge: 1 }); else Object.assign(q, { off: 0, lift: 1.42, reach: 10, hy: 7, pose: 'guard', k: 90, glow: P.parryT > 0, edge: 1 });
  }
  /* 벼림질. 총통을 두 손으로 거꾸로 세워 총구를 적에게 박고 있다. 쏘면 총통이 제 축을 따라 튀어 올랐다가 다시 눌러 박힌다 */
  function forge(q, K, dt) {
    const s = K.s, set = (a, x, y, pose) => Object.assign(q, { sa: s > 0 ? a : Math.PI - a, hx: x, hy: y, pose, i: 0, muz: true, glow: false, edge: 1, two: true, back: false }), a = K.a, dn = 1.3; q.ang = s > 0 ? 0 : Math.PI;
    if (K.look === 'sweep') { set(-2.5, -3, 8, 'sweep'); q.two = false; return; } if (K.look === 'leap') return set(dn - .25, 9, 27, 'wind');
    const along = (d, w, pose) => set(dn + w, 13 - Math.cos(dn) * d, 21 + Math.sin(dn) * d, pose); // d 만큼 축을 따라 물러난다
    if (K.look === 'last') return along(-1.5 + Math.sin(T * 90) * .5, Math.sin(T * 70) * .015, 'mount'); // 온몸으로 눌러 박는다
    const p = K.big ? 13 : 8, u = a < .035 ? a / .035 : Math.exp(-(a - .035) * 15); along(p * u - (a > .2 && a < .34 ? Math.sin((a - .2) / .14 * Math.PI) * 1.6 : 0), -.1 * u, u > .35 ? 'mountb' : 'mount');
  }
  function hero(dt) {
    if (G.scene && G.scene.hide) return; // 이야기가 주인공을 따로 그리는 동안
    const tale = G.scene, L = tale ? tale.look : PLAYER_LOOK[G.stage], m = mem(P), run = pace(m, P.x, P.y, dt), id = curW(), w = WEAPONS[id], heavy = id === 'woldo'; if (run) { m.ph += dt * 13; if ((m.step = (m.step || 0) + dt) > .22) { m.step = 0; dust(P.x, P.y, 2, 40); Sound.play('step'); } }
    const q = { ang: P.ang, dt, k: 20, off: .7 * P.dir, lift: .15, reach: 0, pose: run ? 'run' : 'idle', i: run ? m.ph : T * 3.6, flash: P.hurt > .16, edge: P.dir, draw: 0 };
    if (w.type === 'bow') { const f = bowPull(), u = P.loosed; Object.assign(q, { off: 0, lift: 0, reach: 2 + 2 * f, draw: f, crit: P.crit, edge: 1 }); if (P.draw > 0 && !run) q.pose = 'wind'; if (u < .2) Object.assign(q, { reach: 7 - u * 24, lift: -.25 * (1 - u / .2), k: 70, pose: run ? 'run' : 'hit' }); }
    if (w.type === 'gun') gunner(q, m);
    if (id === 'cheolpyeon') maul(q, m); else if (w.type === 'melee' && P.atkCd > 0 && P.combo >= 0) { const u = Math.min(1, (1 - P.swing) * 1.7), z = 1 - (1 - u) ** 3; Object.assign(q, { off: P.dir * (2.1 - 4.1 * z), lift: P.combo === 2 ? .9 * (1 - z) : 0, reach: 3 + z * 4, pose: 'hit', k: 90 }); }
    if (input.guard) Object.assign(q, { off: 1.25 * (m.flip || 1), lift: .5, reach: 4, pose: 'guard', k: 34, edge: 1 });
    /* 패링: 아래로 감았다가 비껴 올려 친다. 성공하면 칼이 튕겨 나가며 몸이 밀린다 */
    const t = P.parryA; if (w.type === 'gun') { if (P.ripA < .34 || t !== undefined && t < .34 && P.gunT > t) gunParry(q, m, t); } else if (t !== undefined && t < .34) { const s = m.flip || 1; if (P.ripA < .3) { const u = P.ripA / .3, z = 1 - (1 - u) ** 4; Object.assign(q, { off: s * (1.2 - 3.4 * z), lift: 1.1 * Math.sin(Math.min(1, u * 1.6) * Math.PI), reach: 9 - 6 * u, pose: 'parry', k: 70, glow: u < .35, edge: 1 }); } else if (t < .05) Object.assign(q, { off: s * 2.6, lift: -.6, reach: -3, pose: 'wind', k: 80, edge: 1 }); else Object.assign(q, { off: s * 1.35, lift: .75, reach: 8, pose: 'parry', k: 60, glow: P.parryT > 0, edge: 1 }); }
    if (P.dodgeT > 0) { q.pose = 'dodge'; q.snap = false; }
    /* 스킬 자세 */
    const K = G.skill, s2 = m.flip || 1; if (K && K.gun) forge(q, K, dt); else if (K && K.bow) { const u = clamp(K.t / .95, 0, 1), end = K.look === 'back' || K.look === 'done'; Object.assign(q, { off: 0, lift: end ? 0 : 1.1 * (1 - u) ** 2, reach: end ? 7 : 2, draw: end ? 0 : u * .7, crit: true, edge: 1, pose: end ? 'hit' : 'wind', i: 0, k: 10 }); } else if (P.stance > 0 || K && K.look === 'still') Object.assign(q, { off: s2 * 2.75, lift: -.35, reach: -5, pose: 'wind', i: 0, k: 34, edge: 1, glow: Math.sin(T * 26) > .5 }); else if (K && K.look === 'cut') Object.assign(q, { off: -P.dir * 1.7, lift: 0, reach: 7, pose: 'hit', k: 400, glow: true }); else if (K) Object.assign(q, { off: s2 * 2.75, lift: -.35, reach: -5, pose: 'guard', i: 0, k: 9, edge: 1 });
    if (P.look === 'up') Object.assign(q, { off: s2 * .3, lift: 1.45, reach: 0, pose: 'wind', k: 26, glow: Math.sin(T * 40) > 0 }); if (P.look === 'slam') Object.assign(q, { off: s2 * .25, lift: -.45, reach: 9, pose: 'hit', k: 200 }); if (P.look === 'vault') Object.assign(q, { off: 0, lift: .9, reach: -5, pose: 'recoil', i: 0, k: 40, edge: 1, hy: 13 }); if (P.look === 'leap') Object.assign(q, { off: s2 * .5, lift: 1.7, reach: -2, pose: 'wind', i: 0, k: 40, edge: 1, glow: false }); if (P.look === 'dive') Object.assign(q, { off: s2 * .2, lift: .9, reach: 6, pose: 'hit', k: 60, edge: 1, glow: true });
    if (P.chg) { const p = P.chg.p; Object.assign(q, { off: s2 * (2.5 + Math.sin(T * 50) * .03 * p), lift: -.25, reach: -4, pose: 'wind', i: 0, k: 22, edge: 1, glow: P.chg.hot > 0 }); } q.z = P.z;
    if (P.look === 'spin') { q.ang = P.ang + T * 24; Object.assign(q, { off: 0, lift: 0, reach: 9, pose: 'hit', k: 60 }); }
    const X = Math.round(px(P.x)), Y = Math.round(py(P.y)); if (!P.dead) { c.fillStyle = P.parryT > 0 || P.stance > 0 ? '#ffffff' : '#7ff0e0'; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; if (i % 5 < 3) c.fillRect(Math.round(X + Math.cos(a) * 11), Math.round(Y + Math.sin(a) * 5), 1, 1); } }
    if (tale && tale.pose) Object.assign(q, tale.pose); if (P.dead) { m.fall = Math.min(1.5, (m.fall || 0) + dt * 5); q.pose = 'stag'; q.i = 0; q.rot = -m.fall * (m.flip || 1); q.off = 1.4; q.lift = -1; }
    const hot = id === 'chongtong' ? P.heat > .66 ? 2 : P.heat > .26 ? 1 : 0 : 0; q.lamp = P.lamp || 0; q.rot = q.rot || 0; actor(P, q.lamp > .3 ? L.shine || Object.defineProperty(L, 'shine', { value: Object.assign({}, L, { lit: 1 }) }).shine : L, P.dead || P.bare ? null : hot ? id + hot : id, P.x, P.y, q);
  }
  function ghost(f) { const o = Pix.body(G.scene ? G.scene.look : PLAYER_LOOK[G.stage], 'dodge', 0), p = f.t / f.T; c.save(); c.globalAlpha = .5 * (1 - p); c.translate(Math.round(px(f.x)), Math.round(py(f.y))); c.scale(Math.cos(f.ang) < 0 ? -1 : 1, 1); c.globalCompositeOperation = 'lighter'; c.drawImage(tinted(o), -o.ox, -o.oy); c.restore(); }
  const tinted = o => { if (!o.blue) { const n = o.blue = Pix.mk(o.img.width, o.img.height), g = n.getContext('2d'); g.drawImage(o.white, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#7f9dc4'; g.fillRect(0, 0, n.width, n.height); } return o.blue; };
  function fallen(f, dt) { // 베인 쪽으로 날아가 쓰러진다
    if (f.look.drake) return Drake.fall(c, f, dt, eyes());
    const p = f.t / f.T, L = Object.assign(f.lk || (f.lk = Object.assign({}, f.look, { horse: 0 })), {}), o = Pix.body(L, 'stag', 0), u = Math.min(1, p * 3.2), z = 1 - (1 - u) ** 2, d = f.kick || 0, x = f.x + Math.cos(f.ka || 0) * d * z, y = f.y + Math.sin(f.ka || 0) * d * z, h = Math.sin(u * Math.PI) * (f.low ? 12 : 26), s = Math.cos(f.ka || 0) < 0 ? 1 : -1;
    const laid = f.laid !== undefined; if (laid ? p > f.laid + .25 : p > .7 && (f.t * 24 | 0) % 2) return; c.save(); if (laid) c.globalAlpha = 1 - (p - f.laid) / .25; c.translate(Math.round(px(x)), Math.round(py(y, h))); c.rotate(-s * (f.low ? 1 : z) * 1.5); c.scale(s, 1); c.drawImage(p < .09 ? o.white : o.img, -o.ox, -o.oy); c.restore(); if (u >= 1 && !f.land) { f.land = 1; dust(x, y, 10, 90); stain(x, y, 'rgba(80,14,40,.55)', 9, 3); if (G.scene && G.scene.litter > 0) { G.scene.litter--; f.laid = p; lay(corpse(o), x, y, o.ox, o.oy, -s * 1.5, s); } } // 이야기의 전장에서는 쓰러진 사람이 그 자리에 남는다
  }
  /* 도트 불꽃 */
  function flame(x, y, w, h, sd) { const F = ['#7a1f3c', '#d8433c', '#ff8a3c', '#ffd98a']; for (let i = -w; i <= w; i++) { const e = 1 - Math.abs(i) / (w + 1), n = Pix.noise(i * .3 + sd, T * 5, sd), l = h * e * (.45 + n * .9); for (let k = 0; k < 4; k++) { const q = Math.round(l * (1 - k * .24)); if (q > 0) { c.fillStyle = F[k]; c.fillRect(x + i, y - q, 1, Math.max(1, Math.round(q * (k ? .7 : 1)))); } } } }

  /* ───────── 공격 예고 ─────────
     금빛은 쳐낼 수 있는 공격, 붉은빛은 피해야 하는 공격. 땅의 색에 묻히지 않게 밑을 어둡게 깔고 테두리를 세 겹(먹, 색, 밝은 심)으로 두른다.
     차오르는 면이 끝까지 닿으면 터진다. 먼저 터질 것을 위에 그린다 */
  const EDGE = (c, col, core, k = 1) => { c.lineJoin = 'round'; for (const [w, s] of [[15, 'rgba(18,2,14,.72)'], [7.5, col], [2.6, core]]) { c.lineWidth = w * k; c.strokeStyle = s; c.stroke(); } };
  let red = new Set();
  function zones() {
    red = new Set(); lull(c); for (const z of G.zones) if (z.who && !z.fired) red.add(z.who); else if (z.src && !z.fired && z.k !== 'line' && (z.on || dist(z, z.src) < 90)) red.add(z.src);
    c.save(); c.setTransform(1 / U, 0, 0, KY / U, -bx, -by); const L = G.zones.slice().sort((a, b) => (b.T - b.t) - (a.T - a.t)); for (const z of L) if (z.k !== 'line') drawZone(c, z);
    for (const e of G.foes) if (!e.dead && e.spawn <= 0 && !e.down) { if (e.cue && e.cue.fan) fan(c, e); if (e.aim) aimLine(c, { x: e.x + Math.cos(e.ang) * 34, y: e.y + Math.sin(e.ang) * 34, a: e.ang, len: 760, t: e.lock ? .9 : e.tell > 0 ? .6 : .25, T: 1 }); }
    for (const z of L) if (z.k === 'line') aimLine(c, z); c.restore();
  }
  /* 전장을 통째로 덮는 공격(flood). 빈 곳만 밝게 남고 나머지가 붉게 잠긴다. 밝은 물가가 사방에서 빈 곳의 테두리까지 조여 들고, 닿는 순간 터진다.
     터진 자국은 잠깐 남았다가 식는다. 온 화면이 하얗게 번쩍이지 않게 옅은 불빛으로만 그린다 */
  let ebb = [];
  function lull() { if (!ebb.length) return; ebb = ebb.filter(q => T - q.at < .34 && T >= q.at); c.save(); c.setTransform(1 / U, 0, 0, KY / U, -bx, -by); for (const q of ebb) { const k = 1 - (T - q.at) / .34; c.beginPath(); c.rect(0, 0, W, H); shore(c, q.L, 0); c.fillStyle = `rgba(255,120,70,${.34 * k * k})`; c.fill('evenodd'); } c.restore(); }
  function deluge(c, z) {
    const L = holesOf(z), p = clamp(z.t / z.T, 0, 1), hit = z.fired, last = !hit && (z.T - z.t) / tempo() < .2, on = last && T * 18 % 2 < 1, sea = g => { c.beginPath(); c.rect(0, 0, W, H); shore(c, L, g); };
    if (hit && !z.drift && !z.ebbed) { z.ebbed = true; ebb.push({ L, at: T }); }
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); sea(0); c.fillStyle = hit ? z.drift ? 'rgba(70,4,26,.62)' : 'rgba(255,170,110,.5)' : `rgba(22,2,16,${.3 + .14 * p})`; c.fill('evenodd');
    if (!hit) {
      c.fillStyle = `rgba(255,34,34,${.18 + .12 * p})`; c.fill('evenodd'); c.lineWidth = 6; c.strokeStyle = 'rgba(255,150,120,.12)'; c.beginPath(); for (let i = -H; i < W; i += 52) { c.moveTo(i, H); c.lineTo(i + H, 0); } c.stroke();
      const g = (1 - p) * (z.grow ?? 320); sea(g); c.fillStyle = on ? 'rgba(255,240,220,.5)' : 'rgba(255,52,36,.44)'; c.fill('evenodd'); if (p < .97) { c.beginPath(); shore(c, L, g); c.lineWidth = 6; c.strokeStyle = 'rgba(255,224,186,.95)'; c.stroke(); }
    } else if (z.drift) { c.fillStyle = `rgba(255,34,34,${.16 + .05 * Math.sin(T * 7)})`; c.fill('evenodd'); }
    c.beginPath(); shore(c, L, 0); c.fillStyle = `rgba(196,242,255,${.17 + .07 * Math.sin(T * 10)})`; c.fill(); EDGE(c, on ? '#ffffff' : '#ff3326', '#ffe2c4', .9); c.restore();
  }
  function drawZone(c, z) {
    if (z.k === 'flood') return deluge(c, z);
    if (z.spin) { sweepOf(c, z); if (z.fired) return ray(c, z); } if (z.fire && z.fired) return flames(c, z); if (z.k === 'ring' || z.k === 'wall') return moving(c, z);
    if (z.show && !z.fired && z.t > z.show && z.t < z.T - (z.again || .16)) return; // 기억해야 하는 칸: 보여 주고 숨긴다
    const p = clamp(z.t / z.T, 0, 1), hit = z.fired, big = z.k === 'blast', rule = big ? 'evenodd' : 'nonzero', last = !hit && (z.T - z.t) / tempo() < .2, on = last && T * 18 % 2 < 1; c.save();
    if (big) { c.beginPath(); c.rect(-60, -40, W + 120, H + 120); c.clip(); if (!hit) { zonePath(c, z); c.rect(0, 0, W, H); c.fillStyle = `rgba(150,244,255,${.2 + .1 * Math.sin(T * 6)})`; c.fill('evenodd'); } } c.save(); zonePath(c, z); c.fillStyle = hit ? 'rgba(255,236,206,.8)' : `rgba(22,2,16,${big ? .24 : .3 + .1 * p})`; c.fill(rule); c.clip(rule);
    if (!hit) {
      c.fillStyle = `rgba(255,34,34,${.2 + .14 * p})`; c.fill(rule); c.lineWidth = 6; c.strokeStyle = 'rgba(255,150,120,.13)'; c.beginPath(); const R = big ? 1500 : z.k === 'rect' ? z.len : z.r, st = big ? 88 : 44; for (let i = -R * 2; i < R * 2; i += st) { c.moveTo(z.x + i - R, z.y + R); c.lineTo(z.x + i + R, z.y - R); } c.stroke();
      if (!big) { const key = z.k === 'rect' ? 'len' : 'r', v = z[key]; z[key] = Math.max(1, v * p); zonePath(c, z); z[key] = v; c.fillStyle = on ? 'rgba(255,240,220,.62)' : 'rgba(255,52,36,.5)'; c.fill(); if (p < .97) { c.lineWidth = 5; c.strokeStyle = 'rgba(255,214,170,.95)'; c.stroke(); } }
    }
    c.restore(); zonePath(c, z); EDGE(c, hit || on ? '#ffffff' : '#ff3326', hit ? '#ffffff' : '#ffe2c4', big ? 1.2 : 1); c.restore();
  }
  /* 뿜어 나오는 빛줄기: 붉은 테가 닿는 폭이고, 안쪽은 하얗게 타며 바깥으로 흐른다 */
  function ray(c, z) {
    const p = Math.min(1, (z.t - z.T) / .12) * Math.min(1, (z.T + z.live - z.t) / .16), w = z.w / 2; c.save(); c.translate(z.x, z.y); c.rotate(z.a); const band = (h, col) => { h *= p; c.fillStyle = col; c.beginPath(); c.moveTo(0, -h * .35); c.lineTo(34, -h); c.lineTo(z.len, -h); c.lineTo(z.len, h); c.lineTo(34, h); c.lineTo(0, h * .35); c.fill(); };
    band(w + 7, 'rgba(20,4,30,.6)'); band(w + 3, '#ff4a38'); band(w - 2, '#ffb9d8'); band(w * .82, '#a9ecff'); band(w * .5, '#ffffff'); c.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = (i * 71 + T * 1500) % 1300; c.fillRect(x, s * w * (.6 + (i % 5) * .05) * p - 2, 46, 4); } c.fillStyle = '#6fd6ff'; for (let i = 0; i < 16; i++) { const x = (i * 97 + T * 1150) % 1300; c.fillRect(x, (i % 3 - 1) * w * .28 * p - 2, 30, 4); } c.restore();
    for (let d = 60; d < 760; d += 170) lights.push({ x: z.x + Math.cos(z.a) * d, y: z.y + Math.sin(z.a) * d, h: 14, r: 210, c: [.8, .92, 1], i: .7 * p }); for (let i = 0; i < 3; i++) { const d = rnd(40, 700), s = Math.random() < .5 ? 1 : -1; bit(z.x + Math.cos(z.a) * d - Math.sin(z.a) * w * s, z.y + Math.sin(z.a) * d + Math.cos(z.a) * w * s, 4, Math.cos(z.a) * 200 - Math.sin(z.a) * s * 90, Math.sin(z.a) * 200 + Math.cos(z.a) * s * 90, rnd(40, 150), i ? '#ffffff' : '#a9ecff', rnd(.2, .45), i ? 1 : 2, 400); }
  }
  /* 도는 빛줄기가 쓸고 갈 자리. 도는 쪽으로 화살 무늬가 흐른다 */
  function sweepOf(c, z) {
    const s = Math.sign(z.spin), left = z.fired ? z.T + z.live - z.t : z.live, b = z.a + z.spin * left; c.save(); c.beginPath(); c.moveTo(z.x, z.y); c.arc(z.x, z.y, z.len, z.a, b, s < 0); c.closePath(); c.fillStyle = 'rgba(255,60,50,.13)'; c.fill(); c.clip(); c.strokeStyle = 'rgba(255,190,160,.5)'; c.lineWidth = 7; c.lineJoin = 'round';
    for (const r of [150, 300, 470, 660]) for (let k = 0; k < 7; k++) { const q = z.a + s * ((k * .3 + T * .5) % 2.1); if (Math.abs(q - z.a) > Math.abs(b - z.a)) continue; const w = 15 / r; c.beginPath(); c.moveTo(z.x + Math.cos(q - s * w) * (r - 15), z.y + Math.sin(q - s * w) * (r - 15)); c.lineTo(z.x + Math.cos(q) * r, z.y + Math.sin(q) * r); c.lineTo(z.x + Math.cos(q - s * w) * (r + 15), z.y + Math.sin(q - s * w) * (r + 15)); c.stroke(); }
    c.beginPath(); c.moveTo(z.x, z.y); c.lineTo(z.x + Math.cos(b) * z.len, z.y + Math.sin(b) * z.len); c.setLineDash([26, 20]); c.lineWidth = 6; c.strokeStyle = 'rgba(255,170,140,.7)'; c.stroke(); c.restore();
  }
  /* 칼과 창이 닿을 자리: 금빛 부채꼴이 적에게서 차올라, 끝에 닿는 순간 벤다 */
  function fan(c, e) {
    const q = e.cue, F = q.fan, u = clamp(1 - q.t / q.T, 0, 1), r = F.r + F.step * clamp(q.t / (q.T * .45), 0, 1), h = Math.min(Math.PI, F.arc / 2 + .12), x = e.x, y = e.y + 8, hot = q.now;
    const path = R => { c.beginPath(); c.moveTo(x, y); c.arc(x, y, R, e.ang - h, e.ang + h); c.closePath(); }; c.save();
    path(r); c.fillStyle = 'rgba(24,8,20,.3)'; c.fill(); path(Math.max(1, r * u)); c.fillStyle = hot ? 'rgba(255,240,196,.62)' : 'rgba(255,184,44,.42)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,240,200,.9)'; c.beginPath(); c.arc(x, y, Math.max(1, r * u), e.ang - h, e.ang + h); c.stroke();
    c.beginPath(); c.arc(x, y, r, e.ang - h, e.ang + h); EDGE(c, hot ? '#ffffff' : '#ffb52e', '#fff3cf', .8); c.restore();
  }
  /* 총구가 겨눈 줄: 탄이 지나갈 폭만큼 금빛 길이 깔리고, 하얗게 번쩍이면 쏜다 */
  function aimLine(c, z) {
    if (z.fired) return; const p = clamp(z.t / z.T, 0, 1), hot = p > .72, on = hot && T * 16 % 2 < 1, X = Math.cos(z.a), Y = Math.sin(z.a), go = (w, s) => { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.moveTo(z.x, z.y); c.lineTo(z.x + X * z.len, z.y + Y * z.len); c.stroke(); };
    c.save(); c.lineCap = 'butt'; go(24, `rgba(22,6,24,${.26 + .2 * p})`); go(17, on ? 'rgba(255,244,214,.85)' : `rgba(255,170,40,${.12 + .3 * p})`); c.setLineDash([30, 26 - 18 * p]); c.lineDashOffset = -T * 260; go(5, hot ? '#ffffff' : `rgba(255,206,96,${.55 + .45 * p})`); c.restore();
  }
  /* 땅에 남은 불길 */
  function flames(c, z) {
    const u = (z.t - z.T) / z.live, k = Math.min(1, (1 - u) * 4); c.save(); c.globalAlpha = k; zonePath(c, z); c.fillStyle = 'rgba(120,26,14,.5)'; c.fill(); c.lineWidth = 6; c.strokeStyle = T * 9 % 2 < 1 ? '#ff8a3c' : '#e0482a'; c.stroke(); c.restore();
    if (k > .4 && Math.random() < .5) { const a = rnd(TAU), q = Math.sqrt(Math.random()) * z.r; bit(z.x + Math.cos(a) * q, z.y + Math.sin(a) * q, 2, rnd(-14, 14), 0, rnd(60, 150), ['#ffd35a', '#ff8a3c', '#e0482a'][rnd(3) | 0], rnd(.25, .5), 2, -40); }
  }
  /* 퍼져 나가는 충격 고리와 밀려오는 불벽 */
  function moving(c, z) {
    c.save(); if (!z.fired) { const p = clamp(z.t / z.T, 0, 1); if (z.k === 'wall') { zonePath(c, z); c.globalAlpha = .4 + .6 * p; c.fillStyle = T * 14 % 2 < 1 ? '#ff3326' : '#ffffff'; c.fill(); } else { c.globalAlpha = .35 + .6 * p; c.beginPath(); c.arc(z.x, z.y, z.v < 0 ? z.r0 + 30 * (1 - p) : 72 - 32 * p, 0, TAU); EDGE(c, '#ff3326', '#ffe2c4', .9); } c.restore(); return; }
    zonePath(c, z); c.fillStyle = z.k === 'wall' ? 'rgba(236,70,30,.85)' : 'rgba(255,52,36,.82)'; c.fill(z.k === 'ring' ? 'evenodd' : 'nonzero'); c.lineWidth = 14; c.strokeStyle = 'rgba(18,2,14,.6)'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffe6c0'; c.stroke(); c.restore();
    for (let i = 0; i < (z.k === 'wall' ? 7 : 4); i++) { if (z.k === 'ring') { const a = rnd(TAU), r = ringR(z); bit(z.x + Math.cos(a) * r, z.y + Math.sin(a) * r, 2, Math.cos(a) * 60 * Math.sign(z.v), Math.sin(a) * 60 * Math.sign(z.v), rnd(60, 170), i % 2 ? env.g[3] : '#ff8a6a', rnd(.2, .45), 2, 500); } else { const q = rnd(z.ax === 'x' ? H : W); if (Math.abs(q - z.gap) < z.gw / 2) continue; const p = wallAt(z); bit(z.ax === 'x' ? p : q, z.ax === 'x' ? q : p, 2, 0, 0, rnd(90, 220), i % 2 ? '#ffd35a' : '#ff7a3c', rnd(.25, .5), 2, 60); } }
  }
  /* 별똥별: 비스듬히 떨어진다. 북두칠성: 하늘에서 내려와 박혀 반짝이는 별 */
  function falling(f) { const u = Math.min(1, f.t / f.T), p = u * u, h = 560 * (1 - p), x = f.tx + 300 * (1 - p), X = Math.round(px(x)), Y = Math.round(py(f.ty, h)); for (let k = 26; k >= 0; k--) { const w = Math.max(1, Math.round(7 * (1 - k / 27))); c.globalAlpha = 1 - k / 30; c.fillStyle = k > 14 ? '#8f86f0' : k > 5 ? '#a9ecff' : '#ffffff'; c.fillRect(X + Math.round(k * 1.5) - (w >> 1), Y - Math.round(k * 1.75) - (w >> 1), w, w); } c.globalAlpha = 1; }
  function polestar(f) { const u = Math.min(1, (f.t - f.i * .05) / .3); if (u <= 0) return; const X = Math.round(px(f.x)), Y = Math.round(py(f.y, 8 + 300 * (1 - u) * (1 - u))), l = 4 + Math.round(Math.sin(T * 9 + f.i) * 2), a = Math.min(1, (f.T - f.t) * 5); c.save(); c.globalAlpha = a; for (const [o, col, d] of [[1, '#1c1a4a', 0], [0, '#bfeaff', 0], [0, '#ffffff', 3]]) { c.fillStyle = col; c.fillRect(X - 1 - o, Y - l - 3 - o + d, 3 + o * 2, (l + 3) * 2 + 1 + o * 2 - d * 2); c.fillRect(X - l - 3 - o + d, Y - 1 - o, (l + 3) * 2 + 1 + o * 2 - d * 2, 3 + o * 2); c.fillRect(X - 3 - o, Y - 3 - o, 7 + o * 2, 7 + o * 2); } c.restore(); }
  /* 화면을 가로지르는 기마대 */
  function rider(f) { const p = clamp(f.t / f.T, 0, 1), x = f.x0 + (f.x1 - f.x0) * p; actor(f, f.look, 'spear', x, f.y, { ang: f.x1 > f.x0 ? 0 : Math.PI, dt: 1 / 60, k: 30, off: .12, reach: 8, lift: 0, pose: 'run', i: f.t * 13 }); if (Math.random() < .6) dust(x, f.y, 1, 70); }
  /* 바위가 부서진다 */
  function breakCover(o) { props = props.filter(p => p.cov !== o); const g = env.g; for (let i = 0; i < 34; i++) { const a = rnd(TAU), q = rnd(60, 330); bit(o.x + rnd(-24, 24), o.y + rnd(-12, 12), rnd(4, 60), Math.cos(a) * q, Math.sin(a) * q, rnd(90, 420), i % 3 ? g[i % 4] : '#efe2cf', rnd(.6, 1.3), 1 + rnd(4) | 0, 820); } dust(o.x, o.y, 14, 190); crack(o.x, o.y, 9, 22, true); }
  function raiseCover(o) { const i = props.length, snow = G.stage === 4; props.push({ o: G.scene && G.scene.rock ? G.scene.rock(i) : Pix.rock(i % 4 + G.stage * 5, snow ? '#7a80b4' : '#a8705f', snow ? '#eef0ff' : '#eab58e', 21), x: o.x, y: o.y + 20, cov: o }); dust(o.x, o.y, 16, 200); crack(o.x, o.y, 7, 18, true); }
  /* ───────── 기믹 (trial.js) ─────────
     건드려야 할 것은 옥빛 고리와 화살표로 가리킨다. 보스가 두른 갑옷은 둘레를 도는 쇳조각이다 */
  const JADE = '#6ff0c0', dotring = (x, y, r, col, n = 60, s = 1, w = 1) => { c.fillStyle = col; const X = px(x), Y = py(y); for (let i = 0; i < n; i++) if (i % 6 < 3) { const a = i / n * TAU + T * s; c.fillRect(Math.round(X + Math.cos(a) * r / U), Math.round(Y + Math.sin(a) * r * KY / U), w, w); } };
  function gimFloor() {
    const g = G.gim; for (const q of g.M.marks(g.e, g)) { const r = q.r + 5 + Math.sin(T * 5) * 4; dotring(q.x, q.y, r + 4, '#123a34', 60, .8, 2); dotring(q.x, q.y, r, JADE, 60, .8, 2); }
    if (g.M.floor) g.M.floor({ c, px, py, T }, g); const L = g.objs.filter(o => o.k === 'mote'); for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], on = a.on && b.on; if (i <= g.got) dots([px(a.x), py(a.y)], [px(b.x), py(b.y)], on ? '#ffffff' : JADE, on ? 1 : 6); }
  }
  function gimTop() {
    const g = G.gim; if (g.M.top) g.M.top({ c, px, py, T }, g); for (const q of g.M.marks(g.e, g)) { const X = Math.round(px(q.x)), Y = Math.round(py(q.y, q.h + 6 + Math.sin(T * 6) * 5)); for (const [o, col] of [[1, '#0e2a28'], [0, JADE]]) { c.fillStyle = col; for (let v = -o; v < 5 + o; v++) { const w = Math.max(0, 4 - v) + o; c.fillRect(X - w, Y + v - 5, w * 2 + 1, 1); } } }
    if (g.M.pips) { const [n, m] = g.M.pips(g), X = Math.round(px(g.e.x)), Y = Math.round(py(g.e.y, (g.e.look.top || 150) + 34)); for (let i = 0; i < m; i++) for (const [o, col] of [[2, '#0e2a28'], [0, i < n ? JADE : '#2f4f4a']]) { c.fillStyle = col; const x = X + Math.round((i - (m - 1) / 2) * 11), h = 4 + o; for (let v = -h; v <= h; v++) c.fillRect(x - (h - Math.abs(v)), Y + v, (h - Math.abs(v)) * 2 + 1, 1); } } // 겐조가 더 받아칠 수 있는 횟수
    if (g.guard && !g.open && !g.e.look.drake && g.e.look.rig !== 'god') { const e = g.e, k = e.look.scale || 1; for (let i = 0; i < 6; i++) { const a = T * 1.8 + i * TAU / 6, X = Math.round(px(e.x) + Math.cos(a) * 17 * k * (e.look.horse ? 1.5 : 1)), Y = Math.round(py(e.y, 34 * k) + Math.sin(a) * 6 * k); if (Math.sin(a) < -.2) continue; c.fillStyle = '#1c1026'; c.fillRect(X - 2, Y - 3, 5, 7); c.fillStyle = '#8b97a6'; c.fillRect(X - 1, Y - 2, 3, 5); c.fillStyle = '#eef4f8'; c.fillRect(X - 1, Y - 2, 1, 4); } }
  }
  function gimObj(o, dt) {
    if (o.k === 'clone') return foe(o, dt); const X = Math.round(px(o.x)), Y = Math.round(py(o.y));
    if (o.k === 'mote') { if (o.i <= G.gim.got) return polestar(o); c.fillStyle = '#1c1a4a'; c.fillRect(X - 2, Y - 2, 5, 5); c.fillStyle = '#8f9cf0'; c.fillRect(X - 1, Y - 1, 3, 3); return; }
    c.fillStyle = 'rgba(20,8,34,.34)'; for (let v = -2; v <= 2; v++) c.fillRect(X - 9 + Math.abs(v), Y + v, 19 - Math.abs(v) * 2, 1);
    if (o.k === 'pyre') { const b = Pix.brazier(); c.drawImage(b.img, X - b.ox, Y - b.oy); if (o.lit) { flame(X, Y - 13, 8, 18, o.x); lights.push({ x: o.x, y: o.y, h: 44, r: 230, c: [1, .48, .2], i: 1 }); } else if (Math.random() < dt * 5) bit(o.x + rnd(-10, 10), o.y, 40, 6, 0, rnd(20, 50), '#8d93b8', rnd(.5, 1), 1, -14); return; }
  }
  /* 칼바람: 살아 있는 알끼리 이어 한 줄의 반달로 그린다. 앞날은 희고 뒤로 갈수록 붉게(되돌아갈 때는 푸르게) 삭는다.
     나는 동안 모양이 그대로이므로 두 장만 찍어 두고 번갈아 옮긴다. 알이 막히거나 되돌아가면 다시 찍는다 */
  const GALE = [['#ffffff', '#dff4ff', '#9fd8ff', '#4f8fe0', '#24407a'], ['#fffdf0', '#ffe08a', '#ffb52e', '#e0622a', '#7a2030']].map(L => L.map(h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; })), GALE_INK = 0xff26101c, GALE_DIM = 0x4d220814;
  function gale(b) {
    const S = b.set; if (S.find(q => q.life > 0) !== b) return; const key = (b.foe ? 'f' : 'b') + S.map(q => q.life > 0 ? 1 : 0).join('') + b.i;
    if (S.key !== key) {
      S.key = key; const a = Math.atan2(b.vy * KY, b.vx), u = Math.cos(a), v = Math.sin(a), m = (S.length - 1) / 2, D = Math.round(32 * KH / U), H0 = b.heat || 0, at = q => [(q.x - b.x) / U, (q.y - b.y) * KY / U], L = S.map(at), pad = 18 + H0 * 3 + D, x0 = Math.floor(Math.min(...L.map(p => p[0]))) - pad, y0 = Math.floor(Math.min(...L.map(p => p[1]))) - pad, w = Math.ceil(Math.max(...L.map(p => p[0]))) + pad - x0, h = Math.ceil(Math.max(...L.map(p => p[1]))) + pad - y0, C = GALE[b.foe ? 1 : 0]; S.ox = x0; S.oy = y0;
      S.cv = [0, 1].map(f => {
        const o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'), im = g.createImageData(w, h), B = new Uint32Array(im.data.buffer), dot = (x, y, s, col, under) => { x = Math.round(x) - x0; y = Math.round(y) - y0; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const k = (y + j) * w + x + i; if (!under || !B[k]) B[k] = col; } };
        const walk = fn => { for (let i = 0; i + 1 < S.length; i++) { if (S[i].life <= 0 || S[i + 1].life <= 0) continue; const [p, q] = [L[i], L[i + 1]], n = Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))) || 1; for (let j = 0; j <= n; j++) { const e = j / n; fn(p[0] + (q[0] - p[0]) * e, p[1] + (q[1] - p[1]) * e, 3 + Math.round((11 + H0 * 3) * (1 - Math.abs(i + e - m) / (m + .4))), i * 31 + j); } } };
        walk((x, y) => dot(x + u - 1, y + v - 1, 3, GALE_INK)); walk((x, y, l, n) => { for (let k = l; k >= 0; k--) if (k <= l * .55 || (k + n + f) % 3) dot(x - u * k, y - v * k, 2, C[Math.min(4, k / l * 5 | 0)]); }); walk((x, y) => dot(x, y + D, 2, GALE_DIM, 1)); g.putImageData(im, 0, 0); return o;
      });
    }
    c.drawImage(S.cv[T * 20 % 2 | 0], Math.round(px(b.x)) + S.ox, Math.round(py(b.y + 16, 32)) + S.oy); const q = S[S.length >> 1]; if (q.life > 0) lights.push({ x: q.x, y: q.y + 16, h: 32, r: 190 + (b.heat || 0) * 25, c: b.foe ? [1, .8, .45] : [.55, .8, 1], i: .6 });
  }
  function shot(b, flat) {    if (b.k === 'pellet') { if (R3) return; const a = Math.atan2(b.vy * KY, b.vx), X = px(b.x), Y = py(b.y + 16, 32); dots([X - Math.cos(a) * 14, Y - Math.sin(a) * 14], [X, Y], '#e0304a'); dots([X - Math.cos(a) * 6, Y - Math.sin(a) * 6], [X + Math.cos(a) * 2, Y + Math.sin(a) * 2], '#fff0d8'); return; }
    if (b.k === 'wave') return flat || !(typeof R3 !== 'undefined' && R3 && R3.fire) ? gale(b) : undefined; // 칼바람은 3D 로 그린다(blaze.js). 도트는 3D 를 못 쓸 때와 1인칭에서만
    if (b.k === 'orb') { // 여의주: 하얀 심을 두른 구슬. 내게 올 때는 금빛, 돌려보낸 뒤에는 푸른빛 테를 두른다
      const X = Math.round(px(b.x)), Y = Math.round(py(b.y + 16, 32)), disc = (x, y, r, col) => { c.fillStyle = col; for (let v = -r; v <= r; v++) { const w = Math.round(Math.sqrt(r * r + r - v * v)); c.fillRect(x - w, y + v, w * 2 + 1, 1); } }; c.fillStyle = 'rgba(20,8,34,.45)'; c.fillRect(X - 8, Math.round(py(b.y + 16)), 17, 4); disc(X, Y, 11, '#1c1026'); disc(X, Y, 10, b.foe ? '#ffb52e' : '#6fd6ff'); disc(X, Y, 8, '#eaf6ff'); disc(X + 1, Y + 2, 5, '#b9b6ff'); disc(X - 2, Y - 3, 3, '#ffffff'); lights.push({ x: b.x, y: b.y + 16, h: 32, r: 200, c: b.foe ? [1, .82, .5] : [.6, .85, 1], i: .6 }); return;
    }
    const X = Math.round(px(b.x)), Y = Math.round(py(b.y + 16, 32)), a = Math.atan2(b.vy * KY, b.vx); c.fillStyle = 'rgba(20,8,34,.45)'; c.fillRect(X - 3, Math.round(py(b.y + 16)), 7, 3);
    if (b.foe) { // 적의 탄: 먹 테두리에 금빛 몸, 흰 심
      const n = [Math.cos(a), Math.sin(a)], blk = (u, w, col) => { c.fillStyle = col; c.fillRect(Math.round(X + n[0] * u - w / 2), Math.round(Y + n[1] * u - w / 2), w, w); }; if (b.k === 'arrow') { for (let u = -12; u <= 6; u++) blk(u, 5, '#1c1026'); for (let u = -11; u <= 5; u++) blk(u, 3, u > 0 ? '#fff6dc' : '#ffb52e'); }
      else { const disc = (r, col) => { c.fillStyle = col; for (let v = -r; v <= r; v++) { const w = Math.round(Math.sqrt(r * r + r - v * v)); c.fillRect(X - w, Y + v, w * 2 + 1, 1); } }; disc(6, '#1c1026'); disc(5, '#ffa21e'); disc(3, '#fff6dc'); } return;
    }
    if (b.k === 'arrow') { const n = [Math.cos(a), Math.sin(a)], l = 9 + (b.f || 0) * 6; dots([X - n[0] * l, Y - n[1] * l + 1], [X + n[0] * 4, Y + n[1] * 4 + 1], '#1c1026'); dots([X - n[0] * l, Y - n[1] * l], [X + n[0] * 4, Y + n[1] * 4], '#f3e8cf'); c.fillStyle = b.foe ? '#ffd35a' : '#ffffff'; c.fillRect(X + Math.round(n[0] * 5) - 1, Y + Math.round(n[1] * 5) - 1, 3, 3); }
    else { const r = 3; c.fillStyle = '#1c1026'; c.fillRect(X - r - 1, Y - r, r * 2 + 3, r * 2 + 1); c.fillRect(X - r, Y - r - 1, r * 2 + 1, r * 2 + 3); c.fillStyle = b.foe ? '#ff9a3c' : '#bfe8ff'; c.fillRect(X - r, Y - r, r * 2 + 1, r * 2 + 1); c.fillStyle = '#fff'; c.fillRect(X - r + 1, Y - r, r, r); }
  }
  function weather(dt) {
    const s = G.scene && G.scene.air !== undefined ? G.scene.air : G.stage, gale = G.cold > 0 ? 3.4 : G.scene && G.scene.gale || 1, w = LW + 30, h = LH + 30; if (s < 0) return; // 이야기 무대는 날씨(air)를 따로 정한다. -1 이면 스스로 그린다
    for (const a of wx) {
      const v = [[12, -34], [90, 6], [26, 17], [-40, 520], [-24 * gale, 40], [7, -20]][s]; a.x = (a.x + (v[0] + Math.sin(T * 1.4 + a.s * 20) * 9) * a.s * dt / w + 1) % 1; a.y = (a.y + v[1] * a.s * dt / h + 1) % 1; const x = ((a.x * w - bx * .5) % w + w) % w - 15 | 0, y = ((a.y * h - by * .5) % h + h) % h - 15 | 0;
      if (s === 3) { c.fillStyle = 'rgba(190,186,255,.42)'; c.fillRect(x, y, 1, 6 * a.s + 2 | 0); if (a.s > 1.2 && Math.random() < dt * 20) { c.fillStyle = 'rgba(210,206,255,.6)'; const X = rnd(LW) | 0, Y = rnd(LH) | 0; c.fillRect(X - 1, Y, 3, 1); } }
      else if (s === 1) { c.fillStyle = 'rgba(255,238,206,.5)'; c.fillRect(x, y, 5 * a.s | 0, 1); }
      else if (s === 2) { c.fillStyle = a.s > 1 ? '#ffc2d2' : '#ffe3e6'; const f = Math.sin(T * 5 + a.s * 30) > 0; c.fillRect(x, y, f ? 2 : 1, f ? 1 : 2); }
      else { c.fillStyle = s === 5 ? a.s > 1 ? '#dff2ff' : '#8f9cf0' : s ? '#ffffff' : a.s > 1 ? '#ffb05e' : '#ff6a4a'; const z = a.s > 1.25 ? 2 : 1; c.fillRect(x, y, z, z); }
    }
  }
  /* 무대의 drift: 땅 뒤의 풍경(하늘, 산, s.far 가 그리는 것)을 한 장으로 묶어 카메라의 그만큼만 흘린다.
     화면은 도트보다 잘게 밀리는데(sub) 먼 풍경은 도트 한 칸씩만 옮겨져 떨려 보인다. brim 은 그 떨림을 없애려고 지평선 위쪽만 따로 미는 값 [x, 지평선 줄] */
  const brim = { x: 0, y: 0 };
  function sky(ox, hz, b = back, one) { // hz: 지평선이 놓일 화면 줄, one: 한 장으로
    const y0 = hz - b.h; for (let x = 0; x < LW; x += 8) c.drawImage(b.sky, x, y0); if (y0 > 0) { c.fillStyle = env.sky[0]; c.fillRect(0, 0, LW, y0 + 1); }
    const lay = (i, k, dy, dr = 0) => { const o = Math.round((((one ? Math.floor(ox) + T * dr : ox * k + T * dr) % b.w) + b.w) % b.w); for (let x = -o; x < LW; x += b.w) c.drawImage(i, x, y0 + dy); }; lay(b.far, .12, 0); lay(b.cloud, .2, -12, 2.2); lay(b.near, .32, 0);
  }

  function cameraTo(dt) {
    if (G.skill && G.skill.gun && !G.skill.auto) { snap(cam.x, cam.y); return; } const eye = G.scene && G.scene.eye;
    const b = G.boss && !G.boss.dead ? G.boss : null, k = b ? (G.intro > 0 ? 1.06 : .26) : 0, w = LW * U, h = LH * U / KY, mx = input.touch ? 0 : (input.mx / (innerWidth || 1) - .5) * w * .13, my = input.touch ? 0 : (input.my / (innerHeight || 1) - .5) * h * .13;
    const lim = (v, z, vw, a, e) => vw > z + a + e ? (z + e - a) / 2 : clamp(v, vw / 2 - a, z + e - vw / 2), f = 1 - Math.exp(-7 * dt);
    if (eye && eye.k > 0) { const z = (wide > 1 || eye.free) && R3 ? Math.min(1, R3.dbg.cu.zoom.value) : 1, u = eye.k, v = 1 - Math.exp(-(eye.f || 5) * dt), Y = Math.max(h * z / 2 - (eye.top || 560), P.y - 24 + my * (1 - u) + (eye.y - P.y + 24) * u); cam.x += (lim(P.x + mx * (1 - u) + (eye.x - P.x) * u, W, w * z, 110, 110) - cam.x) * v; cam.y += (Y - cam.y) * v; snap(cam.x, cam.y); return; } // 이야기가 눈길을 끌어 간다
    cam.x += (lim(P.x + mx + (b ? b.x - P.x : 0) * k, W, w, 110, 110) - cam.x) * f; cam.y += (lim(P.y - 24 + my + (b ? b.y - P.y : 0) * k - (b && G.intro > 0 && b.look.rig === 'oni' ? 112 : 0), H, h, 270, input.touch ? 230 : 100) - cam.y) * f;
    snap(cam.x, cam.y);
  }
  function snap(x, y) { const u = x / U - LW / 2, v = y * KY / U - LH / 2; bx = Math.floor(u); by = Math.floor(v); sub.x = u - bx; sub.y = v - by; }

  function battle(dt, sd) {
    c = base; if (key !== G.covers) build(); if (G.scene && G.scene.still) dt = sd = 0; const cd = dt; if (G.scene && G.scene.slowmo < 1) { dt *= G.scene.slowmo; sd *= G.scene.slowmo; } T += dt; cameraTo(cd); runBits(sd); lights.length = 0;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = env.g[1]; c.fillRect(0, 0, LW, LH);
    const hz = Math.round(py(-MY * .62)); brim.y = 0; if (hz > -10) { const one = G.scene && G.scene.drift || 0, ox = cam.x / U * (one || 1); if (one) { brim.x = ox - Math.floor(ox); brim.y = Math.max(0, hz); } sky(ox, hz, back, one); if (G.scene) { const s = G.scene; const u = s.mix ?? s.red; if (u > 0) { c.globalAlpha = u; sky(ox, hz, Pix.backdrop(s.dusk), one); c.globalAlpha = 1; } s.far(kit, hz); } } const gx = Math.round(px(-MX)), gy = Math.round(py(-MY)), cut = Math.max(0, hz - gy); c.drawImage(grd, 0, cut, grd.width, grd.height - cut, gx, gy + cut, grd.width, grd.height - cut);
    c.drawImage(decals, gx, gy); heal(gx, gy, sd); if (G.scene && G.scene.floor) G.scene.floor(c, gx, gy, grd);
    if (walls) { const y = Math.round(py(-44)) - walls.h, i = walls.img, x0 = Math.round(px(-MX)); for (let x = x0; x < px(W + MX); x += i.width) if (x > -i.width && x < LW) c.drawImage(i, x, y); }
    zones(); if (G.gim) gimFloor(); for (const f of G.fires) { c.fillStyle = 'rgba(255,196,110,.5)'; const X = px(f.x), Y = py(f.y); for (let i = 0; i < 90; i++) if (i % 6 < 3) { const a = i / 90 * TAU + T * .1; c.fillRect(Math.round(X + Math.cos(a) * 133 / U), Math.round(Y + Math.sin(a) * 133 * KY / U), 1, 1); } }
    const list = []; for (const f of G.fx) if (f.k === 'polestar') list.push([f.y - 34, polestar, f]); // 별은 늘 사람 뒤에 선다
    for (const p of props) { const X = px(p.x), Y = py(p.y); if (X > -110 && X < LW + 110 && Y > -21 && Y < LH + 240) list.push([p.y, prop, p]); } for (const e of G.foes) list.push([e.look.drake ? Math.min(e.y, P.y - 1) : e.y, foe, e]); for (const f of G.fx) if (f.k === 'fall') list.push([f.y - 6, fallen, f]); else if (f.k === 'ghost') { if (lift) ghost(f); else list.push([f.y - 1, ghost, f]); } else if (f.k === 'rider') list.push([f.y, rider, f]); const K = G.skill; if (!K || K.gun || K.bow) list.push([P.y, () => hero(K ? dt : sd), 0]);
    if (G.scene) for (const o of G.scene.cast) list.push([o.y, o => o.draw(kit, o, sd), o]); if (G.gim) for (const o of G.gim.objs) list.push([o.y, gimObj, o]); for (const i of G.items) list.push([i.y, item, i]); slabs = slabs.filter(s => s.t < s.T); for (const s of slabs) { let k = s.y; for (const a of [P, ...G.foes]) if (s.y > a.y && s.y - a.y < 80 && Math.abs(s.x - a.x) < 52) k = Math.min(k, a.y - 1); list.push([k, s => plate(s, dt), s]); } // 사람 앞에 솟은 조각은 뒤로 보내 가리지 않는다
    list.sort((a, b) => a[0] - b[0]); if (K && K.gun && !R3) { c.fillStyle = 'rgba(9,3,11,.72)'; c.fillRect(0, 0, LW, LH); } if (lift) { c = oc; c.clearRect(0, 0, LW, LH); } for (const l of list) l[1](l[2], sd);
    if (G.gim) gimTop(); for (const b of G.shots) shot(b); for (const f of G.fx) if (f.k === 'lob' && f.star) falling(f); else if (f.k === 'lob') { const p = f.t / f.T, x = f.x + (f.tx - f.x) * p, y = f.y + 30 + (f.ty - f.y - 30) * p, X = Math.round(px(x)), Y = Math.round(py(y, 34 * (1 - p) + Math.sin(p * Math.PI) * 190)); c.fillStyle = 'rgba(20,8,34,.4)'; c.fillRect(X - 3, Math.round(py(y)), 7, 2); c.fillStyle = '#1c1026'; c.fillRect(X - 3, Y - 2, 7, 5); c.fillRect(X - 2, Y - 3, 5, 7); c.fillStyle = '#57506e'; c.fillRect(X - 1, Y - 2, 2, 2); c.fillStyle = Math.sin(T * 50) > 0 ? '#fff' : '#ff8a3c'; c.fillRect(X + 2, Y - 6, 2, 2); }
    for (const p of bits) { const X = Math.round(px(p.x)), Y = Math.round(py(p.y, p.h)); c.fillStyle = p.s > 3 ? '#1c1026' : p.col; c.fillRect(X, Y, p.s, p.s); if (p.s > 3) { c.fillStyle = p.col; c.fillRect(X + 1, Y, p.s - 2, p.s - 2); } }
    if (lift) { c = base; c.drawImage(over, 0, 0); }
    if (K && !K.gun && !K.bow) stillness(K, dt); else if (!K) weather(dt); if (G.scene && G.scene.over) G.scene.over(kit, dt); // 무대가 사람 위에 덧그리는 것(모래바람)
  }
  /* 멈춘 세계: 푸른 단색으로 얼었다가 밤처럼 가라앉고, 베는 자와 베일 자만 남는다 */
  function stillness(K, dt) {
    const u = K.look === 'still' ? clamp((K.t - .3) / .4, 0, .8) : 1, mix = (a, b) => Math.round(a + (b - a) * u), end = K.look === 'done'; if (end) return;
    c.save(); c.globalAlpha = Math.min(1, K.t / .05) * (.94 - u * .1); c.fillStyle = `rgb(${mix(66, 10)},${mix(98, 13)},${mix(148, 30)})`; c.fillRect(0, 0, LW, LH); c.restore();
    const L = [[P.y, 0], ...K.foes.filter(e => !e.dead).map(e => [e.y, e]), ...(K.folk || []).map(o => [o.y, 0, o])].sort((a, b) => a[0] - b[0]); // folk 는 함께 비쳐 보일 사람
    for (const f of G.fx) if (f.k === 'ghost') ghost(f);
    for (const [, e, o] of L) if (o) o.draw(kit, o, 0); else if (e) { c.save(); c.globalAlpha = .5 + u * .4; foe(e, 0); c.restore(); } else hero(dt);
  }
  function item(i) { const X = Math.round(px(i.x)), Y = Math.round(py(i.y, 6 + Math.sin(i.t * 4) * 5)); c.fillStyle = 'rgba(20,8,34,.35)'; c.fillRect(X - 4, Math.round(py(i.y)), 9, 2); c.fillStyle = '#1c1026'; c.fillRect(X - 4, Y - 7, 9, 9); c.fillRect(X - 2, Y - 10, 5, 4); c.fillStyle = '#3fb08a'; c.fillRect(X - 3, Y - 6, 7, 7); c.fillStyle = '#c8f0c8'; c.fillRect(X - 1, Y - 5, 3, 5); c.fillRect(X - 2, Y - 4, 5, 3); c.fillStyle = '#d8433c'; c.fillRect(X - 1, Y - 9, 3, 2); }
  function prop(p) {
    const X = Math.round(px(p.x)), Y = Math.round(py(p.y)); let o = p.o; if (p.flag) o = Pix.flag(p.flag, T * 7 + p.x); if (p.pic) o = p.pic(T); if (G.scene && G.scene.wane && !(o = G.scene.wane(p, o))) return; /* 이야기가 물건을 모래로 흩을 때(spring.js) */
    if (Y < -20 || Y - o.img.height > LH) return; if (p.tall) { const hid = o => o.y < p.y && o.y > p.y - 290 && Math.abs(o.x - p.x) < 98, near = hid(P) || G.foes.some(hid) || !!G.scene && G.scene.folk.some(hid); p.a = (p.a || 1) + ((near ? .42 : 1) - (p.a || 1)) * .15; c.globalAlpha = p.a; }
    else if (G.scene && G.scene.veil && !p.sway && o.img.height > 26) { const x = X - o.ox, y = Y - o.oy, hid = a => { const u = px(a.x), v = py(a.y) - 14; return a.y < p.y && u > x - 2 && u < x + o.img.width + 2 && v > y + 4; }; p.a = (p.a || 1) + ((hid(P) || G.foes.some(hid) || G.scene.folk.some(hid) ? .36 : 1) - (p.a || 1)) * .15; c.globalAlpha = p.a; } // 마을에서는 집 뒤로 들어간 사람이 비쳐 보인다
    if (p.y > -20 && !p.sway && !p.flat) { c.fillStyle = 'rgba(20,8,34,.28)'; const w = p.tall ? 26 : o.img.width * .42; for (let v = -4; v < 5; v++) { const q = w * Math.sqrt(1 - v * v / 26); c.fillRect(Math.round(X - q + 5), Y + v, Math.round(q * 2), 1); } }
    c.drawImage(o.img, X - Math.round(o.ox) + (p.sway ? Math.round(Math.sin(T * 2 + p.x * .02) * .8) : 0), Y - Math.round(o.oy)); c.globalAlpha = 1; if (p.gate !== undefined) c.drawImage(Pix.gateTop(p.gate), X - 75, Y - 136);
    if (p.fire) { const h = p.wide ? 34 : 18; if (p.wide) for (const d of [-30, -4, 24]) flame(X + d, Y - 38, 9, h, d + p.x); else flame(X, Y - 13, 8, h, p.x); lights.push({ x: p.x, y: p.y, h: p.wide ? 90 : 44, r: p.wide ? 270 : 210, c: [1, .48, .2], i: (p.wide ? 1.1 : .95) + Math.sin(T * 13 + p.x) * .08 }); if (Math.random() < .12) bit(p.x + rnd(-30, 30) * (p.wide ? 2 : .4), p.y, p.wide ? 120 : 50, rnd(-10, 40), 0, rnd(60, 160), '#ffb05e', rnd(.6, 1.4), 1, -10); }
  }

  /* ───────── 타이틀: 노을 진 길을 걷는 다섯 나이 ───────── */
  let set = null;
  function title(dt) { c = base;
    T += calm ? 0 : dt; env = Pix.ENV[2]; if (!set || set.LW !== LW) { back = Pix.backdrop(2); const r = rng(4), gr = Pix.ground(2, 77, 0, 0, 480, 80, U, U); set = { LW, gr, big: Pix.tree(3, '#2f7b78', '#7b4258', 1.9), t: Array.from({ length: 9 }, (_, i) => [Pix.tree(i % 4 + 10, i % 2 ? '#a87a68' : '#8f6a62', '#6d3c56', 1 + r() * .35), i * 96 + r() * 30]), f: Array.from({ length: 14 }, (_, i) => [Pix.tuft(i, i % 2 ? '#9fd48e' : '#4aa283'), r()]) }; }
    key = null; lights.length = 0; bx = by = 0; sub.x = sub.y = 0; back = Pix.backdrop(2); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const wide = LW > LH, hz = Math.round(LH * (wide ? .84 : .8)), run = T * 9; c.fillStyle = env.sky[0]; c.fillRect(0, 0, LW, LH); sky(run + (input.mx || 0) * .02, hz + 4);
    const wrap = (x, w) => ((x % w) + w) % w; for (const [o, x] of set.t) c.drawImage(o.img, Math.round(wrap(x - run * .55, 860) - 110), hz - o.oy + 3);
    const rep = LW + 420, sx = i => Math.round(wrap(i - run, rep) - 200); for (let i = 0; i < 3; i++) { const o = Pix.sotdae(i); c.drawImage(o.img, sx(LW * .2 + i * 26) - o.ox, hz + 3 - o.oy + (i % 2) * 5); }
    c.drawImage(set.big.img, sx(LW * .92) - Math.round(set.big.ox), hz + 7 - Math.round(set.big.oy));
    const gw = set.gr.width; for (let x = -wrap(Math.round(run), gw); x < LW; x += gw) c.drawImage(set.gr, x, hz); c.fillStyle = '#9fd48e'; for (let x = 0; x < LW; x++) { const h = Pix.hash(x + Math.round(run) | 0, 3) * 5 | 0; c.fillStyle = h > 2 ? '#9fd48e' : '#4aa283'; c.fillRect(x, hz - h, 1, h + 2); }
    c.fillStyle = '#4a2c40'; c.fillRect(0, hz + 13, LW, LH); for (let i = 0; i < LW * 3; i++) { const x = i % LW, y = hz + 13 + (i / LW | 0) * 9 + Pix.hash(x + Math.round(run), i / LW | 0) * 9, h = Pix.hash(x + Math.round(run), 7 + (i / LW | 0)); if (h > .55) { c.fillStyle = h > .85 ? '#8a5a62' : '#33203a'; c.fillRect(x, y | 0, 3, 1); } }
    const gap = wide ? 31 : 27, x0 = Math.round(wide ? LW * .54 : LW / 2 - gap * 2), dtw = calm ? 0 : dt; PLAYER_LOOK.slice(0, 5).forEach((L, i) => { const m = set['h' + i] || (set['h' + i] = {}), id = WEAPON_ORDER[i]; m.ph = (m.ph || i) + dtw * (9 - i * .9); const o = Pix.body(L, 'run', m.ph), X = x0 + i * gap, Y = hz + 7; shade(o, X, Y, 1, .3); const a = [-.9, -.85, -.35, -.5, -1.25][i], w = Pix.weapon(id, a, 1, 1), hy = Y - 9 - (m.ph | 0) % 2; c.drawImage(o.img, X - o.ox, Y - o.oy); c.drawImage(w.img, X + 5 - w.c, hy - w.c); hand(X + 5, hy, '#3a3350'); });
    for (const [o, x] of set.f) c.drawImage(o.img, sx(x * rep), hz - 6);
    if (!wx.length || wx.length > 60) wx = Array.from({ length: 40 }, () => ({ x: rnd(1), y: rnd(1), s: rnd(.5, 1.5) })); const s = G.stage; G.stage = 2; weather(dtw); G.stage = s; wx.title = 1;
  }
  /* 이야기 무대(story.js, scene.js)가 빌려 쓰는 붓 */
  const kit = { get c() { return c; }, get T() { return T; }, get size() { return [LW, LH]; }, px, py, actor, shade, dust, flame, lights, KH, hero: () => hero(0) };
  const PLAIN = Object.assign({}, Pix.ENV[2], { amb: [1, 1, 1], tint: [1, 1, 1] });
  function render(dt, sd) { Pix.sweep(); brim.y = 0; const reel = Story.reel; if (reel) { env = PLAIN; key = null; lights.length = 0; bx = by = sub.x = sub.y = 0; c = base; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; reel(c, LW, LH); return true; } const t = G.mode === 'title' || !P || !G.covers.length && !G.boss && !G.scene; if (t) title(dt); else battle(dt, sd); return t; }
  /* 1인칭 화면(sight.js)이 쓰는 것: 전장의 재료와, 사람이나 탄 하나를 따로 찍는 붓. ang 을 주면 그쪽을 보는 것으로 그리고 rim 은 몸의 테두리 색 */
  const stage = () => { if (key !== G.covers) build(); return { props, walls, back, w: grd.width, h: grd.height, MX, MY, floor: g => { g.drawImage(grd, 0, 0); g.drawImage(decals, 0, 0); for (const s of scars) g.drawImage(s.img, s.X, s.Y); } }; };
  let mark = '';
  function figure(kind, o, g, w, h, fx, fy, ang, rim) {
    const was = [c, bx, by, o.ang]; c = g; bx = o.x / U - fx; by = o.y * KY / U - fy; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); mark = rim || ''; if (ang !== undefined) o.ang = ang;
    const sp = o.look && o.look.drake ? Drake.spine(o) : null, old = sp && sp.map(q => [q.x, q.y]); if (sp) for (const q of sp) { const x = q.x - o.x, y = q.y - o.y, a = was[3] - ang, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a); q.x = o.x + u; q.y = o.y + v * .42; }
    try { kind === 'foe' ? foe(o, 0) : kind === 'shot' ? shot(o, true) : (g.drawImage(o.o.img, Math.round(fx - o.o.ox), Math.round(fy - o.o.oy)), o.gate !== undefined && g.drawImage(Pix.gateTop(o.gate), fx - 75, fy - 136), o.fire && (o.wide ? [-30, -4, 24] : [0]).forEach(d => flame(Math.round(fx + d), Math.round(fy - (o.wide ? 38 : 13)), o.wide ? 9 : 8, o.wide ? 34 : 18, d + o.x))); }
    finally { if (sp) sp.forEach((q, i) => { q.x = old[i][0]; q.y = old[i][1]; }); [c, bx, by] = was; o.ang = was[3]; mark = ''; }
  }
  /* 총구의 세계 좌표 [x, y, 높이] */
  const muzzle = () => [(muz.X + bx) * U, muz.y, (muz.y * KY / U - by - muz.Y) * U / KH];
  return { stage, figure, breakCover, raiseCover, muzzle, muz, cv, over, set lift(v) { lift = v; }, set wide(v) { wide = v; }, get far() { return S0 / S; }, U, KY, KH, MX, MY, cam, sub, brim, lights, resize, render, project, toWorld, bit, blood, dust, crack, stain, ruin, erupt, lay, corpse, get env() { return env; }, get size() { return [LW, LH, S]; } };
})();
