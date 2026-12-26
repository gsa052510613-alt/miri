'use strict';
/* 빛의 용 광성의 모습. 규칙은 건드리지 않는다.
   머리는 기울기마다 새로 찍고, 몸은 머리가 지나간 길을 따라오는 마디 사이를 도트 원으로 이어 그린다.
   좌표는 세계 단위(x, y, 높이 h)이고, 화면으로 옮기는 px, py 는 world.js 가 넘겨 준다 */
const Drake = (() => {
  const { Buf, C, memo, mk } = Pix, N = 25, GAP = 23, chains = new WeakMap(), tone = (...a) => a.map(C);
  /* 국면마다의 색: 몸 4단, 갈기 두 벌, 테두리. 셋째 국면에서는 달을 삼켜 어두워지고 마지막에는 다시 타오른다 */
  const PAL = [
    { b: ['#7d7fd0', '#b9c0f4', '#eceeff', '#ffffff'], m: ['#4a86c8', '#74c4ee', '#a9ecff', '#f0fdff'], w: ['#6b57b8', '#9d8ae6', '#cdbcff', '#f4eeff'], ink: '#241f52', eye: '#5ff0ff' },
    { b: ['#8a80d6', '#c9c4fa', '#f4f0ff', '#ffffff'], m: ['#4f8fd6', '#86d4f6', '#c4f4ff', '#ffffff'], w: ['#8a5cc0', '#c194ec', '#e8c8ff', '#ffffff'], ink: '#2a2058', eye: '#7ff6ff' },
    { b: ['#2f2a72', '#4b48a4', '#7378d2', '#b4c0ff'], m: ['#5a7fe0', '#92b8ff', '#d3e4ff', '#ffffff'], w: ['#7a4fd0', '#a98af6', '#dccfff', '#ffffff'], ink: '#0f0b30', eye: '#ffffff' },
    { b: ['#a08be8', '#dcd6ff', '#ffffff', '#ffffff'], m: ['#46b6e8', '#8cecff', '#dcffff', '#ffffff'], w: ['#c070d8', '#f0a8ee', '#ffdcf8', '#ffffff'], ink: '#33246a', eye: '#40e4ff' }
  ].map(p => ({ hex: p, b: tone(...p.b), m: tone(...p.m), w: tone(...p.w), ink: C(p.ink), eye: C(p.eye) }));
  const pal = e => Math.min(3, (e.phase || 1) - 1), WHITE = C('#ffffff');

  /* 머리. s 보는 쪽(1 오른쪽, -1 왼쪽), k 기울기 단계(-6~6), open 벌린 입 */
  function head(p, s, k, open) {
    return memo(`drk${p}${s}${k}${open}`, () => {
      const Q = PAL[p], S = 118, c = S / 2, b = new Buf(S, S), t = k * 11 * Math.PI / 180, r = s > 0 ? t : Math.PI - t, co = Math.cos(r), si = Math.sin(r), Z = 1.12;
      const T = (u, v) => { u *= Z; v *= Z * s; return [c + co * u - si * v, c + si * u + co * v]; }, poly = (a, col) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(...T(a[i], a[i + 1])); b.poly(o, col); }, line = (x, y, u, v, w, col) => b.line(...T(x, y), ...T(u, v), w * Z, col), ell = (x, y, a, d, col) => b.ell(...T(x, y), a * Z, d * Z, col);
      const jaw = open ? .46 : .05, J = a => { const o = [], u = Math.cos(jaw), v = Math.sin(jaw); for (let i = 0; i < a.length; i += 2) { const x = a[i] + 3, y = a[i + 1] - 4; o.push(-3 + x * u - y * v, 4 + x * v + y * u); } return o; };
      // 뒤쪽 뿔과 휘날리는 갈기
      line(1, -12, -7, -22, 2.4, Q.w[0]); line(-7, -22, -17, -27, 1.8, Q.w[0]);
      [[-3, -13, -31, -25, -9, -6], [-7, -9, -40, -14, -9, -2], [-9, -4, -43, -1, -9, 4], [-8, 1, -38, 11, -6, 8], [-5, 5, -28, 20, 2, 10]].forEach((a, i) => { poly(a, i % 2 ? Q.m : Q.w); line(a[0] * .6 + a[4] * .4, a[1] * .5 + a[5] * .5, a[2] * .8, a[3] * .8, 1, (i % 2 ? Q.m : Q.w)[3]); });
      // 아래턱과 수염
      poly(J([-1, 9, 5, 9, -3, 21]), Q.m); poly(J([5, 9, 11, 9, 5, 19]), Q.w); if (open) { poly([-2, 2, 24, 0, ...J([21, 5, 2, 8])], C('#3b1d72')); poly([4, 3, 19, 2, ...J([15, 5, 5, 6])], Q.eye); }
      poly(J([-7, 4, 6, 4, 17, 4.6, 25, 3.4, 23.5, 7, 13, 9.4, 2, 10, -7, 8.5]), Q.b); for (const x of [12, 17, 21.5]) { const a = J([x, 4.8, x + .6, open ? .8 : 3]); line(a[0], a[1], a[2], a[3], 1.3, WHITE); }
      // 머리통, 콧등, 윗입술
      poly([-13, -6, -7, -12.5, 2, -13.6, 9, -9.4, 17, -8.4, 24, -10.4, 30, -7.6, 31, -2.6, 26.5, 1.2, 16, 1.8, 8, 3.8, -2, 6.4, -13, 5.4], Q.b); ell(26.4, -7.6, 3.8, 3, Q.b[3]); line(9, 2.6, 27, .6, 1, Q.b[0]); line(10, -6.6, 22, -6.4, 1, Q.b[1]); for (const x of [13, 18, 23]) line(x, 1, x + .8, 5, 1.5, WHITE); line(28, -5.6, 29.4, -5.2, 1.4, Q.ink);
      // 뺨 지느러미, 눈썹, 눈
      poly([-8, -3, -22, -9, -16, -2, -25, 1, -16, 4, -21, 10, -7, 6], Q.w); line(-9, 0, -20, -5, 1, Q.w[3]); line(-9, 2, -20, 2, 1, Q.w[3]); poly([0, -13.6, 13, -10.6, 15.5, -7, 7, -8.4], Q.m); ell(8.6, -5, 3.4, 2.1, Q.ink); line(6.6, -5, 11, -4.6, 1.9, Q.eye); line(8.8, -5.4, 9.4, -4.4, 1.2, WHITE);
      // 앞쪽 뿔: 사슴뿔처럼 갈라진다
      line(-4, -12, -13, -22, 3, Q.b); line(-13, -22, -25, -26, 2.3, Q.b); line(-10, -19, -10, -29, 2, Q.b); line(-19, -24, -23, -32, 1.7, Q.b); line(-5, -13, -13, -22, 1, Q.b[3]);
      for (let i = 0; i < 9; i++) { const x = -11 + (i % 3) * 4.6, y = -7 + (i / 3 | 0) * 4; line(x, y, x + 1.8, y + 1, 1, Q.b[1]); } b.outline(Q.ink); return { img: b.canvas(), white: b.canvas(WHITE), ox: c, oy: c, T };
    });
  }
  /* 늘어뜨린 다리. 발가락 넷 */
  const leg = (p, s, i) => memo(`drl${p}${s}${i}`, () => { const Q = PAL[p], b = new Buf(34, 34), c = 17, g = (x, y, u, v, w, r) => b.line(c + x * s, y, c + u * s, v, w, r), d = i ? 3 : 0; b.ell(c, 7, 5.4, 6, Q.b); g(0, 9, -5 + d, 18, 4.4, Q.b); g(-5 + d, 18, 1 + d, 23, 3.4, Q.b); for (const [x, y] of [[7, 22], [7, 26], [3, 28], [-3, 27]]) g(1 + d, 23, x + d, y, 1.8, WHITE); g(-3, 12, -11, 10, 2, Q.m); b.outline(Q.ink); return { img: b.canvas(), ox: c, oy: 6 }; });
  const orb = (r, col) => memo(`orb${r}${col}`, () => { const n = r * 2 + 1, b = new Buf(n, n); b.fill(0, 0, n - 1, n - 1, (x, y) => Math.hypot(x - r - .5, y - r - .5) <= r + .35, C(col)); return b.canvas(); });
  /* 그림자는 바둑판 무늬로 찍어 겹쳐도 진해지지 않는다 */
  const veil = (r, odd) => memo(`vl${r}${odd}`, () => { const w = r * 2 + 1, h = r + 1, b = new Buf(w, h); b.fill(0, 0, w - 1, h - 1, (x, y) => ((x | 0) + (y | 0) & 1) === odd && Math.hypot((x - r - .5) / (r + .3), (y - h / 2) / (h / 2 + .2)) <= 1, C('#0b0a22')); return b.canvas(); });

  /* ───────── 이어지는 몸 ───────── */
  const chain = e => { let q = chains.get(e); if (!q) { q = { p: Array.from({ length: N }, (_, i) => ({ x: e.x + Math.sin(i * .5) * 60, y: e.y - i * GAP * .7, h: 60 + i * 9 })), flip: 1, h: 40, jaw: 0, t: 0 }; chains.set(e, q); } return q; };
  function follow(e, q, dt, z) {
    const p = q.p, a = p[0], cx = Math.cos(e.ang), cy = Math.sin(e.ang); q.t += dt; a.x = e.x - cx * 20; a.y = e.y - cy * 20; a.h = z;
    if (e.whip > 0) e.whip -= dt;
    for (let i = 1; i < N; i++) {
      const o = p[i], b = p[i - 1], w = Math.sin(q.t * 2.3 - i * .52) * 34 * Math.min(1, i / 5) * dt, dx0 = o.x - b.x, dy0 = o.y - b.y, l0 = Math.hypot(dx0, dy0) || 1; o.x += -dy0 / l0 * w; o.y += dx0 / l0 * w;
      if (e.whip > 0) { const r = 19 * dt * (1 - i / N * .35), x = o.x - e.x, y = o.y - e.y; o.x = e.x + x * Math.cos(r) - y * Math.sin(r); o.y = e.y + x * Math.sin(r) + y * Math.cos(r); }
      o.h += ((e.kneel || e.stag > 0 ? 12 : 34 + Math.sin(q.t * 2.6 - i * .5) * 12) - o.h) * Math.min(1, dt * 2.2);
      const dx = o.x - b.x, dy = o.y - b.y, dh = o.h - b.h, l = Math.hypot(dx, dy, dh) || 1, k = GAP / l; o.x = b.x + dx * k; o.y = b.y + dy * k; o.h = Math.max(6, b.h + dh * k);
    }
  }
  const girth = u => u < .06 ? 8 + u * 40 : u < .4 ? 10.4 + Math.sin((u - .06) / .34 * Math.PI) * 1.4 : u < .92 ? 10.4 * (1 - (u - .4) / .52) + 2.2 * ((u - .4) / .52) : 2.2;
  /* 몸을 그린다. V: { px, py, T, rim, bit, from } from 은 꼬리 쪽에서 사라진 정도(쓰러질 때) */
  function trunk(c, e, q, V, Y0) {
    const p = q.p, P0 = pal(e), A = PAL[P0].hex, S = []; // 도트 간격으로 잘게 나눈다
    for (let i = 0; i < N - 1; i++) { const a = p[i], b = p[i + 1], ax = V.px(a.x), ay = V.py(a.y, a.h), bx = V.px(b.x), by = V.py(b.y, b.h), n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / 2.4)); for (let j = 0; j < n; j++) { const f = j / n, u = (i + f) / (N - 1); S.push({ x: Math.round(ax + (bx - ax) * f), y: Math.round(ay + (by - ay) * f), g: Math.round(V.py(a.y + (b.y - a.y) * f)), r: Math.max(1, Math.round(girth(u))), u, i }); } }
    const L = Math.floor(S.length * (1 - (V.from || 0))), put = (s, r, col, dy = 0) => c.drawImage(orb(r, col), s.x - r, s.y - r + dy); if (L < 2) return;
    for (let i = 0; i < L; i += 3) { const s = S[i], r = s.r + 1; c.drawImage(veil(r, (s.x - r + s.g & 1)), s.x - r, s.g - (r >> 1)); }
    if (V.rim) for (let i = Math.min(L, Math.round(S.length * .34)) - 1; i >= 0; i--) put(S[i], S[i].r + 3, V.rim);
    const legs = [.2, .56].map(u => Math.min(L - 1, Math.round(S.length * u))), limb = (i, near) => { const s = S[i], o = leg(P0, q.flip, Math.sin(V.T * 5 + i + near * 2) > 0 ? 1 : 0); if (i < L - 2) c.drawImage(o.img, s.x - o.ox + (near ? 3 : -4) * q.flip, s.y - o.oy + s.r - (near ? 5 : 8)); };
    const CH = 12, LAP = 6, lit = e.flash > 0; // 꼬리부터 토막으로 그려, 몸이 겹치는 자리에도 테두리가 남는다
    for (let z = Math.ceil(L / CH) - 1; z >= 0; z--) {
      const a = z * CH, b = Math.min(L, a + CH), a0 = Math.max(0, a - LAP); for (const i of legs) if (i >= a && i < b) limb(i, 0);
      for (let i = b - 1; i >= a0; i--) if (i < b - LAP || b === L) put(S[i], S[i].r + 1, A.ink);
      for (let i = b - 1; i >= a0; i--) { const s = S[i]; if (i % 4 || s.r < 3 || i > L - 4) continue; // 등지느러미: 꼬리 쪽으로 누운 불꽃
        const n = S[Math.min(L - 1, i + 4)], l = Math.hypot(n.x - s.x, n.y - s.y) || 1, dx = (n.x - s.x) / l, h = Math.round(s.r * .7 + 3 + (i % 8 ? 0 : 3)), w = i % 8 ? A.m : A.w, at = k => [s.x + Math.round(dx * k * .8 + Math.sin(V.T * 5 - i * .3) * k * .08), s.y - s.r - k + 2, Math.max(1, Math.round((1 - k / (h + 1)) * 5))];
        for (const o of [1, 0]) for (let k = h; k >= 0; k--) { const [x, y, q2] = at(k); c.fillStyle = o ? A.ink : w[k > h * .6 ? 3 : k > h * .25 ? 2 : 1]; c.fillRect(x - (q2 >> 1) - o, y - o, q2 + o * 2, 1 + o); } }
      const B = lit && a < S.length * .4 ? ['#ffffff', '#ffffff', '#ffffff', '#ffffff'] : A.b;
      for (let i = b - 1; i >= a0; i--) put(S[i], S[i].r, B[0]); for (let i = b - 1; i >= a0; i--) if (S[i].r > 1) put(S[i], Math.max(1, Math.round(S[i].r * .84)), B[1], -Math.round(S[i].r * .14));
      for (let i = b - 1; i >= a0; i--) if (S[i].r > 2) put(S[i], Math.max(1, Math.round(S[i].r * .56)), B[2], -Math.round(S[i].r * .34));
      for (let i = b - 1; i >= a0; i--) { const s = S[i], r = s.r; if (r < 4 || i % 3) continue; const v = i / 3 | 0; // 비늘은 두 줄씩 엇갈리고, 배에는 마디가 진다
        c.fillStyle = B[1]; for (const y of v % 2 ? [-.72, -.22] : [-.47, .05]) { const Y = s.y + Math.round(r * y); c.fillRect(s.x, Y, 1, 2); c.fillRect(s.x + 1, Y + 1, 1, 1); } c.fillStyle = A.ink; c.globalAlpha = .3; c.fillRect(s.x, s.y + Math.round(r * .5), 1, Math.round(r * .42)); c.globalAlpha = 1; }
      for (const i of legs) if (i >= a && i < b) limb(i, 1);
    }
    if (!V.from) { const s = S[S.length - 1], o = S[S.length - 6], dx = s.x - o.x, dy = s.y - o.y, l = Math.hypot(dx, dy) || 1; for (const [k, col] of [[1, A.ink], [0, A.m[1]], [-1, A.m[3]]]) for (let j = 0; j < 15; j++) { const f = j / 15, w = Math.round(Math.sin(Math.min(1, f * 1.1 + .12) * Math.PI) * 5) + k; if (w > 0) { c.fillStyle = col; c.fillRect(Math.round(s.x + dx / l * j * 1.3 + Math.sin(V.T * 6 - j * .4) * f * 3) - (w >> 1), Math.round(s.y + dy / l * j * 1.3) - (w >> 1), w, w); } } }
  }
  function whisker(c, x, y, s, T, k, col, ink) { for (const [o, f] of [[1, ink], [0, col]]) { c.fillStyle = f; for (let j = 0; j < 22; j++) c.fillRect(Math.round(x - s * (j * 1.5 - 6 * Math.sin(Math.min(1, j / 8) * Math.PI)) + Math.sin(T * 3 + k - j * .3) * j * .1), Math.round(y + k * 2 + j * (.35 + k * .22) + Math.sin(T * 4 + k * 2 - j * .35) * j * .22) + o, 2, 1); } }

  /* V: { px, py, T, rim, halo, lights } */
  function draw(c, e, dt, V) {
    const q = chain(e); if (Math.abs(Math.cos(e.ang)) > .14) q.flip = Math.cos(e.ang) < 0 ? -1 : 1; let z = 0;
    if (e.hop) { const h = e.hop, u = (h.t += dt) / h.T; if (u >= 1) e.hop = null; else z = 4 * h.h * 1.5 * u * (1 - u); }
    const low = e.down || e.kneel || e.stag > 0, want = low ? 13 : e.gather > 0 ? 92 : e.pose === 'wind' ? 50 : 38; q.h += (want - q.h) * Math.min(1, dt * (low ? 9 : 6)); const H2 = q.h + z + (low ? 0 : Math.sin(V.T * 2.4) * 5); if (dt > 0) follow(e, q, dt, H2);
    trunk(c, e, q, V);
    const P0 = pal(e), A = PAL[P0].hex, t = Math.atan2(Math.sin(e.ang) * .8, Math.abs(Math.cos(e.ang))) * .7, k = Math.max(-6, Math.min(6, Math.round((low ? .2 : t) * 180 / Math.PI / 11))), open = e.pose === 'wind' || e.pose === 'hit' || e.roar || e.stag > 0 || e.gather > 0 ? 1 : 0, o = head(P0, q.flip, k, open), sh = e.flash > 0 ? (Math.random() < .5 ? -2 : 2) : e.pose === 'wind' && !calm ? Math.round(Math.sin(V.T * 60)) : 0, X = Math.round(V.px(e.x)) + sh, Y = Math.round(V.py(e.y, H2));
    if (V.rim) c.drawImage(V.halo(o, V.rim), X - o.ox - 2, Y - o.oy - 2); const [nx, ny] = o.T(27, -5), wx = X - o.ox + nx, wy = Y - o.oy + ny; whisker(c, wx, wy, q.flip, V.T, 1, A.m[2], A.ink); c.drawImage(e.flash > 0 ? o.white : o.img, X - o.ox, Y - o.oy); whisker(c, wx, wy + 2, q.flip, V.T, 2, A.w[2], A.ink);
    if (e.stag > 0) for (let i = 0; i < 3; i++) { const a = V.T * 6 + i * Math.PI * 2 / 3, x = Math.round(X + Math.cos(a) * 15), y = Math.round(Y - 26 + Math.sin(a) * 4); c.fillStyle = '#ffd35a'; c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
    const g = low ? .2 : P0 === 2 ? .34 : .42; for (const [i, r, f] of [[0, 300, 1], [8, 230, .6], [17, 180, .4]]) V.lights.push({ x: q.p[i].x, y: q.p[i].y, h: q.p[i].h, r, c: P0 === 3 ? [.86, .84, 1] : [.6, .78, 1], i: g * f }); q.z = H2;
  }
  /* 쓰러지는 용: 꼬리부터 빛으로 흩어져 하늘로 올라간다 */
  function fall(c, f, dt, V) {
    const e = f.e, q = chain(e), p = Math.min(1, f.t / f.T), u = Math.max(0, (p - .12) / .8), D = q.p; for (let i = 0; i < N; i++) D[i].h += (9 - D[i].h) * Math.min(1, dt * 2.5); if (u < 1) trunk(c, e, q, Object.assign({ from: u }, V));
    const n = Math.min(N - 1, Math.floor((1 - u) * (N - 1))), o = D[n]; if (u > 0 && u < 1.05) for (let i = 0; i < 3; i++) V.bit(o.x + rnd(-16, 16), o.y + rnd(-10, 10), o.h, rnd(-26, 26), rnd(-20, 20), rnd(60, 220), ['#ffffff', '#bfeaff', '#d9c8ff'][i], rnd(.8, 1.7), i ? 1 : 2, -50);
    if (p < .94) { const s = head(pal(e), q.flip, 1, 1), X = Math.round(V.px(e.x)), Y = Math.round(V.py(e.y, 13)); c.save(); c.globalAlpha = p > .8 ? (.94 - p) / .14 : 1; c.drawImage(p < .05 ? s.white : s.img, X - s.ox, Y - s.oy); c.restore(); } V.lights.push({ x: o.x, y: o.y, h: 40, r: 320, c: [.8, .9, 1], i: 1.1 * (1 - p) });
  }
  return { draw, fall, spine: e => chain(e).p, tall: e => chain(e).z || 40, head, PAL };
})();
