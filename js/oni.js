'use strict';
/* 붉은 도깨비 겐조의 모습. 규칙은 건드리지 않는다.
   여섯 등신의 키 큰 대장: 머리는 작고 다리가 몸의 절반이다. 어깨는 넓고 허리는 잘록하며, 긴 붉은 겉옷이 발목까지 퍼진다.
   금뿔 투구와 귀신 가면, 검은 옻칠 갑옷, 붉은 허리끈. 서 있을 때는 긴 칼을 땅에 짚는다.
   몸(trunk)은 자세마다 한 장씩 찍어 두고, 두 팔(arm)은 어깨에서 손까지 관절을 풀어 그때그때 잇는다. 그래서 칼이 어디로 가든 손이 따라간다.
   모든 좌표는 오른쪽을 볼 때의 도트 단위이고, 발밑 한가운데가 (0, 0), 위가 음수다. 왼쪽을 볼 때는 통째로 뒤집는다 */
const Oni = (() => {
  const { Buf, C, ramp, memo } = Pix, BW = 140, BH = 112, OX = 70, OY = 104, INK = C('#150a19');
  const COAT = ramp('#b3242b'), LINING = ramp('#5c1a2b'), SLEEVE = ramp('#7c1f2d'), HAKAMA = ramp('#40283a'), PLATE = ramp('#3d2b3d'), GREAVE = ramp('#54405a'), LACE = C('#c93f3b'), GOLD = ramp('#e2a645'), ROPE = ramp('#d8b77c'), SASH = ramp('#d63a3a'), GLOVE = ramp('#43303f'), BOOT = ramp('#2c1d2a'), LACQ = ramp('#651826');
  /* 몸의 높이. 무릎 18, 허리 35, 어깨 54, 턱끝 56, 정수리 69, 뿔끝 80 */
  const HIP = -34, WAIST = -36, SHO = -53, CHIN = -55;

  /* ───────── 머리 ─────────
     오른쪽 절반만 적고 뒤집어 붙인다(왼쪽은 한 단계 어둡게). 얼굴은 한 칸 오른쪽으로 돌려 덮는다 */
  const HALF = [
    '......h..', '......hh.', '.......hh', '.......Hh', '.......Hh', '.......hh', '......hhg', '.....hhg.', '.y..hhg..', 'yIjhhg...', 'yIIjgI...',
    'ydIIjId..', 'GyGGGGGk.', 'kkkkkkSl.', '.....SlSS', '.....lSlS', '.....gggg'
  ];
  const FACE = ['kkkkkkkkk', 'kqkkrkkqk', 'keekrkeek', 'krkrqrkrk', 'wvrktkrvw', '.ktktktk.', '..vwwwv..', '...vwv...'];
  const TINT = { k: '#150a19', h: '#efc873', H: '#fff0bd', g: '#a0673a', G: '#d89a3e', y: '#ffd77a', I: '#46324a', j: '#86708a', d: '#271829', r: '#84192a', q: '#c23234', S: '#372332', l: '#c93f3b', e: '#ffd27a', w: '#f0e0cf', v: '#ab938f', t: '#fff4dc' };
  const DUSK = { h: '#c8954e', H: '#efc873', g: '#754633', G: '#a0673a', y: '#d89a3e', I: '#332338', j: '#5a4460', S: '#291925', l: '#98262f', r: '#601321' };
  const RC = Object.fromEntries(Object.entries(TINT).map(([k, v]) => [k, C(v)])), LC = Object.assign({}, RC, Object.fromEntries(Object.entries(DUSK).map(([k, v]) => [k, C(v)])));
  function head(b, x, y, o) { // x, y 는 턱끝
    x = Math.round(x); y = Math.round(y) - 20; const t = new Buf(b.w, b.h);
    HALF.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { t.set(x + i, y + j, RC[row[i]]); if (i) t.set(x - i, y + j, LC[row[i]]); } });
    if (o.back) { for (let j = 12; j < 18; j++) for (let i = -6 - (j > 14); i < 7 + (j > 14); i++) t.set(x + i, y + j, j === 12 ? RC.G : j === 17 ? RC.g : j % 2 ? RC.k : (i + j) % 2 ? RC.S : RC.l); }
    else FACE.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== '.') { let c = row[i]; if (o.shut && c === 'e') c = 'k'; if (o.roar && j > 3 && j < 6 && i > 2 && i < 6) c = j === 4 ? 't' : 'k'; t.set(x - 3 + i, y + 13 + j, RC[c]); } });
    edge(t); paste(b, t);
  }
  const paste = (b, t) => { for (let i = 0; i < t.d.length; i++) if (t.d[i]) b.d[i] = t.d[i]; };
  /* 테두리는 한 겹만, 검정이 아니라 맞닿은 색을 어둡게 눌러 두른다. 겹쳐 두르면 장난감처럼 보인다 */
  const dim = new Map(), shade = c => { let v = dim.get(c); if (v === undefined) dim.set(c, v = [0, 8, 16].reduce((s, k) => s | Math.round((c >> k & 255) * .3 + (INK >> k & 255) * .7) << k, 255 << 24) >>> 0); return v; };
  function edge(t) { const s = t.d.slice(), w = t.w, h = t.h; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (s[i]) continue; const c = y < h - 1 && s[i + w] || x && s[i - 1] || x < w - 1 && s[i + 1] || y && s[i - w]; if (c) t.d[i] = shade(c); } }
  const part = (b, f) => { const t = new Buf(b.w, b.h); f(t); edge(t); paste(b, t); };
  /* 비늘을 엮은 판. 네 귀(왼위, 오른위, 오른아래, 왼아래)와 단 수 */
  function plates(t, q, n) {
    const at = (u, v) => [0, 1].map(k => (q[k] + (q[6 + k] - q[k]) * v) * (1 - u) + (q[2 + k] + (q[4 + k] - q[2 + k]) * v) * u), w = Math.hypot(q[4] - q[6], q[5] - q[7]);
    t.poly(q, [PLATE[0], PLATE[1], PLATE[1], PLATE[2]]); for (let i = 0; i < n; i++) { t.line(...at(0, (i + .1) / n), ...at(1, (i + .1) / n), 1, i ? PLATE[2] : PLATE[3]); for (let u = 2.4; u < w - 1; u += 3) t.set(...at(u / w, (i + .6) / n), LACE); }
    t.line(...at(0, 1), ...at(1, 1), 1, GOLD[2]); t.line(...at(0, 0), ...at(0, 1), 1, GOLD[1]); t.line(...at(1, 0), ...at(1, 1), 1, GOLD[1]);
  }

  /* ───────── 자세 ─────────
     ln 어깨가 앞으로 나간 거리, cr 낮춘 높이, a 앞발 [자리, 든 높이], b 뒷발, tw 어깨를 튼 정도(1 이면 칼 든 어깨가 앞으로), bl 옷자락이 날리는 정도 */
  const F = (ln, cr, a, b, tw, bl, o) => Object.assign({ ln, cr, a: [].concat(a), b: [].concat(b), tw, bl }, o);
  const POSES = {
    idle: [F(0, 0, 7, -7, 0, 0), F(0, 0, 7, -7, 0, .1), F(0, 1, 7, -7, 0, .2), F(0, 1, 7, -7, 0, .1)],
    run: [0, 1, 2, 3, 4, 5].map(i => { const t = i / 6 * Math.PI * 2, s = Math.sin(t), c = Math.cos(t); return F(6, Math.abs(s) > .6 ? 3 : 1, [s * 14 + 1, Math.max(0, c) * 7], [-s * 14 - 1, Math.max(0, -c) * 7], s * .3, 1.1 + .15 * (i % 2)); }),
    high: [F(-5, 1, 13, -9, -.3, .3), F(-7, 3, 14, -10, -.4, .5)],
    low: [F(-1, 7, 14, -13, -.6, .3), F(-3, 9, 15, -14, -.8, .5)],
    cut: [F(6, 5, 19, -12, .6, 1.2), F(12, 9, 24, -16, 1, 1.7), F(10, 8, 23, -15, .9, .9)],
    rise: [F(5, 6, 18, -12, .4, 1.1), F(7, 2, 20, -14, .9, 1.6), F(6, 2, 19, -13, .8, .9)],
    cleave: [F(8, 7, 20, -12, .6, 1.4), F(17, 16, 26, -17, 1.1, 1.9), F(16, 16, 26, -17, 1, 1.1)],
    draw: [F(-6, 8, 16, -14, -1, .3), F(-8, 10, 17, -15, -1.1, .5)],
    lunge: [F(10, 9, 25, -16, .8, 1.5), F(18, 14, 33, -21, 1.2, 2), F(16, 13, 32, -20, 1.1, 1.3)],
    spin: [F(3, 8, 16, -14, 1, 1.6), F(0, 7, 10, -10, .2, 1.8, { back: 1 }), F(-3, 8, 15, -16, -1, 1.6, { back: 1 }), F(4, 8, 18, -14, .8, 1.8)],
    reach: [F(5, 5, 18, -12, -.6, 1), F(14, 11, 28, -17, -1.1, 1.8), F(13, 11, 27, -17, -1, 1.2)],
    dash: [F(17, 14, [23, 1], [-24, 3], .3, 2.1), F(18, 15, [20, 4], [-26, 0], .3, 2.2)],
    guard: [F(-1, 6, 14, -13, .3, .1)],
    roar: [F(-4, 2, 15, -14, 0, 1.3, { roar: 1 }), F(-5, 2, 15, -14, 0, 1.6, { roar: 1 })],
    recoil: [F(-11, 4, 13, [-14, 0], -.5, .8, { roar: 1 })],
    stag: [F(9, 11, 13, -10, .2, 0, { shut: 1 }), F(10, 12, 13, -10, .2, .1, { shut: 1 })],
    kneel: [F(5, 17, 14, [-14, 0], .1, 0, { shut: 1 })],
    dodge: [F(14, 10, 4, [-17, 2], .4, 1.9)]
  };
  /* Pix.body 가 부르는 이름(다른 인물과 함께 쓰는 자세)을 이 몸의 자세로 바꾼다 */
  const ALIAS = { wind: 'high', hit: 'cut', parry: 'recoil', sweep: 'dash', mount: 'stag', mountb: 'stag' };
  const shoulder = (p, near) => { const t = p.tw > 0 ? p.tw : p.tw * .3, x = near ? -10 + t * 8 : 10 - t * 7; return [x + p.ln * .96, SHO + 1 + p.cr]; };

  function trunk(name, i) {
    name = POSES[name] ? name : ALIAS[name] || 'idle'; const L = POSES[name]; i = Math.floor(i) % L.length;
    return memo(`oni${name}${i}`, () => {
      const p = L[i], b = new Buf(BW, BH), y1 = y => Math.min(OY - 2, OY + y + p.cr * Math.min(1, Math.max(0, -y / 34))), x1 = (x, y) => OX + x + p.ln * Math.min(1.2, Math.max(0, (-y - 20) / 34)), S = (...q) => { const o = []; for (let k = 0; k < q.length; k += 2) o.push(x1(q[k], q[k + 1]), y1(q[k + 1])); return o; };
      const wave = (u, s = 1) => Math.sin(u * 4.6 + i * 1.7) * 2.2 * s, v = p.bl, tw = p.tw, o = tw * 2;
      // 등 뒤로 떨어지는 긴 자락. 서 있으면 곧게 내려오고, 움직이면 길게 끌린다
      part(b, t => {
        const n = 7, dn = []; for (let k = 0; k <= n; k++) { const u = k / n, x = 9 - u * 23 - v * (4 + u * 18), y = -3 - v * (3 + u * 7) + wave(u, .2 + v * .8) - (k % 2 ? 0 : 4 + (k * 7 % 3)); dn.push(x, y); }
        t.poly(S(-9, SHO, 8, SHO, ...dn, -14 - v * 8, -28 - v * 2), LINING); // 윗선은 등에 붙었다가 꺼지듯 흐른다
        for (let k = 1; k < n; k += 2) t.line(...S(3 - k * 1.6, -36, dn[k * 2], dn[k * 2 + 1] - 3), 1, LINING[0]);
      });
      // 칼집
      part(b, t => { t.line(...S(-3, -35, -21 - v * 3, -17 - v * 5), 2.6, LACQ); t.line(...S(-19 - v * 3, -19 - v * 5, -22 - v * 3, -16 - v * 5), 2.8, GOLD); });
      // 다리
      for (const [f, h, near] of [[p.b, -4, 0], [p.a, 4, 1]]) part(b, t => {
        const H = S(h, HIP), fx = OX + f[0], fy = OY - (f[1] || 0), kd = p === POSES.kneel[0] && !near, A = kd ? [fx - 9, fy - 2] : [fx, fy - 3], dx = A[0] - H[0], dy = A[1] - H[1], d = Math.max(4, Math.hypot(dx, dy)), q = Math.sqrt(Math.max(0, 256 - d * d / 4)), K = kd ? [fx + 5, fy - 4] : [(H[0] + A[0]) / 2 + dy / d * q * .8, Math.min(OY - 8, (H[1] + A[1]) / 2 - dx / d * q * .8)];
        t.line(...H, ...K, 8, HAKAMA); t.ell(K[0], K[1], 4, 4, HAKAMA); t.line(...K, ...A, 5, near ? GREAVE : PLATE); t.line(K[0] + 1, K[1] + 1, A[0] + 1, A[1], 1, GREAVE[3]); t.ell(K[0] + .6, K[1], 2, 2.4, GOLD); t.poly([A[0] - 3, A[1] + 3, A[0] - 2.6, A[1] - 1, A[0] + 2.4, A[1] - 1, A[0] + 6, A[1] + 3], BOOT); t.line(A[0] - 2, A[1] - 1, A[0] + 2, A[1] - 1, 1, GOLD[2]);
      });
      // 앞을 가리는 갑옷 자락
      part(b, t => plates(t, S(-4 + o * .5, -35, 4 + o * .5, -35, 5 - v, -19, -5 - v, -19), 5));
      // 목과 어깨 관절. 갑옷 판 밑에 살이 있어 보이도록 몸통에서 팔이 시작하는 곳까지 옷감으로 메운다
      const hx = OX + p.ln * 1.08 + tw * 1.2, hy = OY + CHIN + p.cr + (p.shut ? 3 : 0), root = q => { const s = shoulder(p, q), k = q ? -1 : 1; part(b, t => { t.line(...S(k * 3, SHO + 4), OX + s[0], OY + s[1] + 2, 10, SLEEVE); t.ell(OX + s[0], OY + s[1] + 1, 5, 5.4, SLEEVE); }); };
      part(b, t => t.line(...S(0, SHO + 3), hx, hy - 3, 8, HAKAMA)); root(0); root(1);
      // 몸통: 가슴은 넓고 허리는 좁은 검은 갑옷
      part(b, t => { t.poly(S(-10, SHO - 2, 10, SHO - 2, 6.4, -35, -6.4, -35), PLATE); for (let y = -50; y < -36; y += 3) { const w = 6 + (-35 - y) * .2; t.line(...S(-w, y, w, y), 1, PLATE[3]); for (let x = -4; x < 6; x += 3) t.set(...S(x + o, y + 1.4), LACE); } t.line(...S(-6, SHO, 7, SHO), 1.6, GOLD); });
      if (p.back) part(b, t => { // 돌 때 보이는 등
        t.poly(S(-11, SHO - 1, 11, SHO - 1, 7.6, -36, 11, -22, 17, -6, 12, -9, 8, -4, 2, -8, -5, -4, -11, -8, -17, -5, -11, -22, -7.6, -36), COAT); t.line(...S(-3, -34, -6, -9), 1, COAT[0]); t.line(...S(4, -34, 8, -9), 1, COAT[0]); t.ell(...S(0, -45), 4.4, 4.4, GOLD); t.ell(...S(0, -45), 2.6, 2.6, COAT[0]); t.line(...S(-2, -45, 2, -45), 1, GOLD[3]); t.line(...S(0, -47, 0, -43), 1, GOLD[3]); t.line(...S(-8, -36, 8, -36), 2.4, SASH);
      });
      else {
        // 긴 겉옷의 앞자락. 어깨에서 허리로 모였다가 발목까지 퍼진다. 금테는 가늘게
        const flap = (q, edge, folds) => part(b, t => { t.poly(S(...q), COAT); for (const f of folds) { t.line(...S(...f), 1, COAT[0]); t.line(...S(f[0] + 1, f[1], f[2] + 1, f[3]), 1, COAT[3]); } for (let k = 0; k < edge.length - 2; k += 2) t.line(...S(edge[k], edge[k + 1], edge[k + 2], edge[k + 3]), 1, GOLD[k > 3 ? 1 : 2]); });
        const w = -v * 8, z = wave(.4, .2 + v * .35);
        flap([-10, SHO - 1, -4 + o, SHO - 2, -4.6 + o * .6, WAIST, -5 + w * .4, -20, -6 + w, -5 + z, -10 + w, -8 + z, -13 + w, -3 + z, -17 + w * 1.1, -6 + z, -11 + w * .5, -22, -7.6, WAIST], [-4 + o, SHO - 2, -4.6 + o * .6, WAIST, -5 + w * .4, -20, -6 + w, -5 + z], [[-8, -31, -12 + w * .9, -9 + z]]);
        flap([4 + o, SHO - 2, 10, SHO - 1, 7.6, WAIST, 11 + w * .2, -22, 17 + w * .6, -6 - z, 13 + w * .6, -3 - z, 10 + w * .6, -8 - z, 7 + w * .6, -5 - z, 5.4 + w * .3, -20, 4.6 + o * .6, WAIST], [4 + o, SHO - 2, 4.6 + o * .6, WAIST, 5.4 + w * .3, -20, 7 + w * .6, -5 - z], [[8, -31, 12 + w * .5, -9 - z]]);
        // 허리를 조이는 붉은 끈과 길게 늘어진 끝
        part(b, t => { const g = w * .6; t.poly(S(-1, -35, 3, -35, 4.4 + g, -9 + z, 2 + g, -12 + z, 0 + g, -8 + z), SASH); t.line(...S(1, -33, 2 + g, -13 + z), 1, SASH[1]); });
        part(b, t => { t.line(...S(-7.4, WAIST, 7.4, WAIST), 3, SASH); t.line(...S(-7, WAIST - 1, 7, WAIST - 1), 1, GOLD[1]); t.ell(...S(1, WAIST), 2.4, 2.2, SASH); t.set(...S(1, WAIST - .6), SASH[3]); });
        part(b, t => { t.line(...S(1 + o, SHO - 1, 1 + o, SHO + 5), 1, ROPE); t.line(...S(1 + o, SHO + 4, 1 + o, SHO + 8), 2, ROPE); });
      }
      head(b, hx, hy, p);
      return { img: b.canvas(), white: b.canvas(C('#ffffff')), dark: b.canvas(C('#120a1e')), ox: OX, oy: OY, p, b };
    });
  }

  /* ───────── 팔 ─────────
     어깨에서 (dx, dy) 떨어진 손까지. 팔꿈치는 아래로 처진다. near 는 칼 든 쪽, open 은 편 손 */
  const AS = 92, AC = 46, REACH = 32;
  function limb(t, x, y, dx, dy, near, open) {
    let d = Math.hypot(dx, dy) || 1; const l = Math.max(12.6, d / 2 + .2), q = Math.sqrt(Math.max(0, l * l - d * d / 4)), nx = -dy / d, ny = dx / d, out = near ? -1 : 1, s = Math.abs(ny) > .5 ? ny > 0 ? 1 : -1 : nx * out > 0 ? 1 : -1, ex = x + dx / 2 + nx * q * s, ey = y + dy / 2 + ny * q * s, hx = x + dx, hy = y + dy;
    part(t, b => { b.ell(x, y, 4.4, 4.4, SLEEVE); b.line(x, y, ex, ey, 6.6, SLEEVE); b.ell(ex, ey, 3.3, 3.3, SLEEVE); });
    part(t, b => { b.line(ex, ey, hx, hy, 4.8, GLOVE); for (const u of [.3, .7]) { const cx = ex + (hx - ex) * u, cy = ey + (hy - ey) * u, a = Math.atan2(hy - ey, hx - ex); b.line(cx - Math.sin(a) * 2, cy + Math.cos(a) * 2, cx + Math.sin(a) * 2, cy - Math.cos(a) * 2, 1, GOLD[2]); } });
    part(t, b => { if (open) { const a = Math.atan2(dy, dx); b.ell(hx, hy, 2.6, 2.6, GLOVE); for (const w of [-.8, -.25, .25, .8]) b.line(hx, hy, hx + Math.cos(a + w) * 5.4, hy + Math.sin(a + w) * 5.4, 1.4, GLOVE); } else { b.ell(hx, hy, 2.7, 2.6, GLOVE); b.set(hx + 1, hy - 1, GLOVE[3]); } });
    // 어깨에서 바깥으로 비스듬히 떨어지는 갑옷 판. 팔을 들면 무게대로 몸 옆에 늘어진다
    const a = Math.atan2(ey - y, ex - x), rest = Math.PI / 2 - out * .3, up = Math.max(0, -Math.sin(a)), w = (rest + Math.max(-.5, Math.min(.5, Math.atan2(Math.sin(a - rest), Math.cos(a - rest)) * .4))) * (1 - up) + (Math.PI / 2 - out * .1) * up, c = Math.cos(w), sn = Math.sin(w), m = 3.8, k = 5.4, L = 13, X = x - c * 3.4, Y = y - sn * 3.4;
    part(t, b => plates(b, [X - sn * m, Y + c * m, X + sn * m, Y - c * m, X + sn * k + c * L, Y - c * k + sn * L, X - sn * k + c * L, Y + c * k + sn * L], 3));
  }
  const arm = (dx, dy, near, open) => { dx = Math.round(dx); dy = Math.round(dy); return memo(`onia${dx},${dy}${near}${open}`, () => { const b = new Buf(AS, AS); limb(b, AC, AC, dx, dy, near, open); return { img: b.canvas(), white: b.canvas(C('#ffffff')) }; }); };

  /* 두 팔까지 붙인 한 장(고르는 화면, 쓰러진 모습) */
  function body(pose, i) {
    const t = trunk(pose, i); return memo('onib' + t.p.ln + '_' + t.p.cr + '_' + t.p.a + '_' + t.p.b + (t.p.back || ''), () => {
      const b = new Buf(BW, BH); b.d.set(t.b.d); const limp = t.p.shut, n = shoulder(t.p, 1), f = shoulder(t.p, 0); limb(b, OX + f[0], OY + f[1], limp ? 5 : 3, limp ? 24 : 21, 0, 0); limb(b, OX + n[0], OY + n[1], limp ? 2 : -3, 23, 1, 0); return { img: b.canvas(), white: b.canvas(C('#ffffff')), dark: b.canvas(C('#120a1e')), ox: OX, oy: OY };
    });
  }

  /* ───────── 움직임 ─────────
     한 동작은 자세, 칼 든 손의 자리, 칼의 각도다. 각도는 0 이 앞, 음수가 위. two 는 두 손으로 쥔 것, off 는 빈손의 자리, up 은 칼이 몸 뒤로 넘어간 것 */
  const HOLD = {
    idle: { h: [-22, -42], a: 1.57, off: [8, -36] }, // 칼을 땅에 짚고, 빈손은 허리에 얹는다
    run: { h: [-17, -34], a: 2.75, off: [16, -38] },
    fall: { h: [-12, -76], a: -2.35, two: 1, up: 1, k: 'high' }, // 내려베기: 머리 위로 치켜든다
    rise: { h: [-17, -33], a: 2.55, two: 1, k: 'low' }, // 올려베기: 허리 뒤로 감춘다
    cleave: { h: [-13, -79], a: -2.8, two: 1, up: 1, k: 'high' }, // 두 손으로 쪼개기
    thrust: { h: [-20, -42], a: .08, off: [15, -49], k: 'draw' },
    spin: { h: [-21, -40], a: 3, two: 1, k: 'low' },
    grab: { h: [-23, -42], a: 2.5, off: [20, -74], open: 1, k: 'draw' },
    slam: { h: [-8, -80], a: -1.9, two: 1, up: 1, k: 'high' },
    ram: { h: [-20, -38], a: 2.9, off: [18, -48], k: 'low' },
    skim: { h: [-15, -37], a: 2.95, two: 1, k: 'low' }, // 칼집에 넣은 듯 허리에 붙인다
    guard: { h: [13, -44], a: -1.18, two: 1, k: 'guard' },
    roar: { h: [-18, -77], a: -1.45, off: [22, -42], k: 'roar' },
    back: { h: [-20, -70], a: -2.2, off: [13, -68], open: 1, k: 'recoil' },
    limp: { h: [21, -30], a: 1.25, off: [13, -30], k: 'stag' },
    kneel: { h: [20, -45], a: 1.5, two: 1, k: 'kneel' } // 칼을 땅에 짚고 무릎을 꿇는다
  };
  /* 치는 순간: 어디서 어디까지. a 각도, h 손의 자리, T 걸리는 시간 */
  const CUT = {
    fall: { k: 'cut', a: [-2.35, .95], h: [[-6, -73], [26, -38]], T: .085, two: 1 },
    rise: { k: 'rise', a: [2.55, -.85], h: [[-8, -31], [25, -55]], T: .085, two: 1, edge: -1 },
    cleave: { k: 'cleave', a: [-2.8, .75], h: [[-6, -76], [31, -25]], T: .1, two: 1 },
    thrust: { k: 'lunge', a: [.08, .1], h: [[-4, -42], [40, -36]], T: .06, off: [-6, -40] },
    spin: { k: 'spin', a: [3, 3 - Math.PI * 2 - 2.7], h: [[0, 0], [0, 0]], T: .22, two: 1, whirl: 1, edge: -1 },
    grab: { k: 'reach', a: [2.5, 2.7], h: [[-20, -41], [-14, -39]], T: .08, off: [58, -36], open: 1 },
    slam: { k: 'cleave', a: [-1.9, .62], h: [[-2, -79], [30, -21]], T: .09, two: 1 },
    skim: { k: 'rise', a: [2.95, -.5], h: [[-10, -37], [27, -50]], T: .08, two: 1, edge: -1 }
  };
  const ALL = Object.keys(POSES).flatMap(k => POSES[k].map((_, i) => [k, i])), mem = new WeakMap(), ease = u => 1 - (1 - u) ** 3, mix = (a, b, t) => a + (b - a) * t;
  function draw(c, e, dt, V) {
    let m = mem.get(e); if (!m) mem.set(e, m = { flip: 1, h: [-22, -42], a: 1.57, off: [8, -36], x: e.x, y: e.y, run: 0, ph: 0, t: 0, key: '', aft: 0, cut: null, warm: 0 });
    if (m.warm < ALL.length) trunk(...ALL[m.warm++]); // 등장하는 동안 한 장씩 미리 찍어 두어, 싸우다 끊기지 않게 한다
    if (Math.abs(Math.cos(e.ang)) > .12) m.flip = Math.cos(e.ang) < 0 ? -1 : 1; if (dt > 0) { const v = Math.hypot(e.x - m.x, e.y - m.y) / dt; m.run += ((v > 26 ? 1 : 0) - m.run) * Math.min(1, dt * 14); m.x = e.x; m.y = e.y; }
    const run = m.run > .5, T = V.T, tilt = Math.max(-.85, Math.min(.85, Math.atan2(Math.sin(e.ang) * .8, Math.abs(Math.cos(e.ang)) + .25))), next = -(e.sd || 1) * m.flip > 0 ? 'fall' : 'rise', mv = e.mv === 'cut' ? e.mvBig ? 'cleave' : next : e.mv; if (run) m.ph += dt * 11;
    if (e.pose === 'wind') m.mv = mv; // 칼은 바닥에 그려지는 호와 같은 쪽으로 돈다
    // 지금 무엇을 하는가
    let q, k, i = 0, cut = null, shake = 0; const st = e.kneel ? 'kneel' : e.stag > 0 || e.flinch > 0 ? 'limp' : e.pose === 'rebound' ? 'back' : e.turning && e.pose === 'wind' ? 'roar' : e.counter > 0 ? 'guard' : e.pose === 'hit' ? 'hit' : e.mv === 'skimcut' && e.dash ? 'hit' : e.dash ? 'dash' : e.gather > 0 ? 'roar' : e.pose === 'wind' ? 'wind' : '';
    const key = st + (st === 'wind' || st === 'hit' ? m.mv + (e.mv || '') : ''); if (key !== m.key) { if (m.key.startsWith('hit') && !st) m.aft = .2; m.key = key; m.t = 0; if (st === 'hit') m.cut = CUT[e.mv === 'skimcut' ? 'skim' : m.mv] || CUT.fall; } m.t += dt; if (st) m.aft = 0; else m.aft = Math.max(0, m.aft - dt);
    if (st === 'hit' || m.aft > 0 && m.cut && !run) { cut = m.cut; k = cut.k; i = m.aft > 0 ? 2 : m.t < .035 ? 0 : m.t < .13 ? 1 : 2; q = cut; }
    else if (st === 'dash') { q = e.mv === 'skim' ? HOLD.skim : HOLD.ram; k = 'dash'; i = T * 14; }
    else if (st && st !== 'wind') { q = HOLD[st]; k = q.k; i = st === 'limp' ? T * 4 : T * 9; }
    else if (st) { q = HOLD[m.mv] || HOLD.fall; k = q.k; i = m.t > .16 ? 1 : 0; shake = e.cue && e.cue.t < .3 ? 1 : 0; }
    else { q = run ? HOLD.run : HOLD.idle; k = run ? 'run' : 'idle'; i = run ? m.ph : T * 3.4 + (e.side || 0) + 8; }
    const body = trunk(k, i), p = body.p, chest = [p.ln, -47 + p.cr], turnTo = (h, w) => { const x = h[0] - chest[0], y = h[1] - chest[1], a = tilt * w; return [chest[0] + x * Math.cos(a) - y * Math.sin(a), chest[1] + x * Math.sin(a) + y * Math.cos(a)]; };
    // 손과 칼의 자리. 치는 동안은 정해진 길을 달리고, 나머지는 빠르게 따라붙는다
    if (cut) {
      const u = m.aft > 0 ? 1 : Math.min(1, m.t / cut.T), s = cut.whirl ? u : ease(u); m.a = mix(cut.a[0], cut.a[1], s) + (cut.whirl || cut.open ? 0 : tilt * s);
      m.h = cut.whirl ? [chest[0] + Math.cos(m.a) * 17, chest[1] + 5 + Math.sin(m.a) * 9] : turnTo([mix(cut.h[0][0], cut.h[1][0], s), mix(cut.h[0][1], cut.h[1][1], s) + (cut.two ? 0 : p.cr * .4)], cut.open ? 0 : .7 * s); if (cut.off) m.off = turnTo(cut.off, cut.open ? .8 : 0); if (cut.whirl) i = u * 3.99;
    } else {
      const f = 1 - Math.exp(-(st === 'limp' || st === 'kneel' ? 12 : st ? 20 : 9) * dt), w = q === HOLD.thrust ? 1 : 0, h = turnTo([q.h[0], q.h[1] + (st ? p.cr * .5 : p.cr)], w * .5), z = q.a + (q === HOLD.thrust ? tilt : 0); m.a += Math.atan2(Math.sin(z - m.a), Math.cos(z - m.a)) * f;
      for (const j of [0, 1]) m.h[j] += (h[j] - m.h[j]) * f; if (q.off) { const o = turnTo([q.off[0], q.off[1] + p.cr * .5], q.open ? .7 : 0); for (const j of [0, 1]) m.off[j] += (o[j] - m.off[j]) * f; }
    }
    const B = cut && cut.whirl ? trunk('spin', i) : body, hand = [Math.round(m.h[0]), Math.round(m.h[1])], edge = q.edge || 1, ca = Math.cos(m.a), sa = Math.sin(m.a), off = q.two ? [Math.round(hand[0] - ca * 7), Math.round(hand[1] - sa * 7)] : [Math.round(m.off[0]), Math.round(m.off[1])];
    // 어깨가 닿지 않는 곳은 손을 당겨 온다
    const near = shoulder(B.p, 1), far = shoulder(B.p, 0), pull = (s, h, r) => { const x = h[0] - s[0], y = h[1] - s[1], d = Math.hypot(x, y); return d > r ? [Math.round(s[0] + x / d * r), Math.round(s[1] + y / d * r)] : h; }, O = pull(far, off, REACH), blade = Pix.weapon('nodachi', m.a, 1, edge, 1.4);
    const A1 = arm(hand[0] - near[0], hand[1] - near[1], 1, 0), A2 = arm(O[0] - far[0], O[1] - far[1], 0, q.open ? 1 : 0), list = [], put = (o, x, y) => list.push([o, Math.round(x), Math.round(y)]);
    if (q.up) { put(blade, hand[0] - blade.c, hand[1] - blade.c); put(A2, far[0] - AC, far[1] - AC); put(B, -OX, -OY); put(A1, near[0] - AC, near[1] - AC); }
    else { put(B, -OX, -OY); put(A2, far[0] - AC, far[1] - AC); put(blade, hand[0] - blade.c, hand[1] - blade.c); put(A1, near[0] - AC, near[1] - AC); }
    // 그리기
    const j = e.flash > 0 ? (Math.random() - .5) * 3 : shake ? Math.sin(T * 60) * .6 : 0, X = Math.round(V.px(e.x) + j), Y0 = Math.round(V.py(e.y)), Y = Math.round(V.py(e.y, V.z || 0)), wide = B.p.back ? 15 : 15 + Math.max(0, B.p.ln * .4);
    c.fillStyle = 'rgba(20,8,34,.38)'; for (let v = -3; v <= 3; v++) { const w = wide * Math.sqrt(1 - v * v / 14); c.fillRect(Math.round(X - w), Y0 + v, Math.round(w * 2), 1); }
    c.save(); c.globalAlpha = .2; c.setTransform(1, 0, -.75 * (G.stage % 2 ? 1 : -1), .42, X, Y); c.scale(m.flip, 1); c.drawImage(B.dark, -OX, -OY); c.restore();
    c.save(); c.translate(X, Y); c.scale(m.flip, 1); const glow = e.cue && !e.cue.fake && Math.sin(T * 40) > (e.cue.now ? -1 : .2);
    if (V.rim) for (const [o, x, y] of list) c.drawImage(V.halo(o, V.rim), x - 2, y - 2);
    for (const [o, x, y] of list) c.drawImage(e.flash > 0 || glow && o === blade ? o.white : o.img, x, y); c.restore();
    { const s = World.U, k = s / World.KH, z = V.z || 0; e.blade = [e.x + (hand[0] + ca * 7) * m.flip * s, z - (hand[1] + sa * 7) * k, e.x + (hand[0] + ca * 43) * m.flip * s, z - (hand[1] + sa * 43) * k]; } // 칼날의 두 끝 [x, 높이, x, 높이]. 칼에 붙은 불(blaze.js)이 읽는다
    m.tip = [X + (hand[0] + ca * 41) * m.flip, Y + hand[1] + sa * 41]; return { top: 82 - p.cr, X, Y };
  }
  return { draw, body, trunk, arm, POSES, HOLD, CUT, warm: () => ALL.map(q => () => trunk(...q)) };
})();
