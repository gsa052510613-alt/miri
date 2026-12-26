'use strict';
/* 캠페인 1장: 임진왜란. story.js 가 만든 틀(Story.kit)에 일곱 부분을 이어 붙인다.
     습격(마을을 지키다 사내에게 구해진다), 사내와 걷는 길, 사내의 전장, 계승(나무 아래), 돌파, 적장, 끝
   대사는 바로 아래 줄에서, 나오는 적은 RAID, STAND, PUSH 에서 고친다. 자리의 단위는 전장과 같다 */
Object.assign(TALK, {
  // 사용자의 설계안에 있는 말
  morale: '저 삿갓은…!', charge: '돌격하라!',
  end: '이제.. 마을로 돌아갈까..',
  // 장면을 잇느라 덧붙인 말
  rise: '일어설 수 있겠느냐.', follow: '내 뒤에 붙어라. 떨어지지 말고.', 
  jeer: '낫? 저걸로 싸우겠다고?', first: '...낫으로 나를 무릎 꿇린 놈은 네가 처음이다.',
  // 사내와 걷는 길. [말하는 이, 대사]
  walk1: [['man', '다친 데는 없느냐.'], ['me', '...네. 덕분에 살았습니다.'], ['man', '낫 한 자루로 그런 놈과 합을 겨루다니. 간이 큰 게냐, 겁이 없는 게냐.'], ['me', '...저도 모르게 손이 먼저 움직였습니다.'], ['man', '허허. 이름이 무엇이냐.'], ['me', '...모르겠습니다. 아무것도 떠오르지 않습니다.'], ['man', '그럼 떠오를 때까지는 아해라고 부르마.']],
  meal1: [['man', '아해야, 배고프지. 식었어도 먹을 만할 게다.']], meal2: [['me', '...나리는 안 드십니까.'], ['man', '나는 아까 먹었다.']], growl: '꼬르륵. 사내의 배에서 나는 소리다.', meal3: [['man', '...못 들은 걸로 해라.']],
  walk2: [['man', '내게도 너만 한 아들이 있다. 봄이면 둘이서 냇가에 낚싯대를 드리우곤 했지.'], ['me', '많이 잡으셨습니까.'], ['man', '한 마리도 못 잡았다. 그래도 그게 그렇게 좋더구나.']],
  walk3: [['man', '저기 큰 나무가 보이느냐. 난리가 나기 전에는 저 그늘에서 술 한잔 기울이는 것이 낙이었다.'], ['me', '술이 그렇게 맛있습니까.'], ['man', '쓰다. 다 크거든 네가 한 잔 따라 다오. 그때 알게 될 게다.'], ['me', '...네. 꼭 따라 드리겠습니다.']],
  near1: [['man', '...벌써 여기까지 밀고 왔나.']], near2: [['man', '이제부터는 뛴다. 내 등만 보고 따라오너라.']],
  // 사내의 전장. 낫을 돌려받고 그의 등을 지킨다
  hand: '아해야, 네 낫이다. 주워 두길 잘했구나.', duty: '...저도 싸우겠습니다.', ward: '그럼 내 등을 맡아 다오. 길은 내가 연다.', yes: '...네!',
  // 싸우면서 주고받는 말. 앞의 셋은 사용자의 글이다
  many: '왜군이 꽤 많구나..', son: '아해야, 나는 돌아가면 아들놈이랑 낚시가 하고싶구나..', drink: '저 큰 나무에서 술 한잔 기울일 여유를 찾고싶다..',
  guard: '뒤는 제가 보겠습니다!', take: '...저도 데려가 주십시오!', fish: '오냐. 이번에는 한 마리쯤 잡아 보자꾸나.', serve: '제가 따라 드리겠습니다!', winded: '...숨이 차는구나. 나도 나이를 먹었나.', endless: '베어도 베어도 끝이 없구나..', arm: '...팔이 무겁다.', rest: '나리, 뒤로 물러나십시오!', stay: '...네가 있는데 어디로 물러나겠느냐.', notyet: '...아직이다. 아직은 못 눕는다.',
  // 위기, 마지막 숨, 작별
  cry: '나리...!', child: '아해야!', off: '그 아이에게서... 떨어져라.', bye: [['me', '나리!'], ['man', '아해야... 다친 데는 없느냐.'], ['me', '...네. 덕분에 살았습니다.'], ['man', '그럼 됐다.'], ['man', '술은... 저 나무 아래에서 받으마.']], gone: '...나리?', carry: '...모시고 가겠습니다. 저 나무 아래로.', pour: '...약속한 한 잔입니다.',
  // 적장
  meet: [['gen', '그 삿갓을 안다. 혼자서 내 선봉을 모조리 벤 자의 것이지.'], ['gen', '그자는 쓰러졌다 들었다. 너는 누구냐.'], ['me', '...이름은 모릅니다. 이 칼을 물려받은 사람입니다.'], ['gen', '이름 없는 칼이라. ...오너라.']], own: '...틀림없다. 그자의 칼이다.',
  trace: '그 사람이 마지막으로 칼을 휘두른 자리다. 여기서 한 걸음도 물러서지 않았다.',
  // 바다에서 온 소식
  news: ['승전이오! 승전이오!', '명량에서 우리 수군이 왜군들을 격파했답니다!', '그 많던 왜선이 모조리 물러갔답니다!', '만세! 만세!'], yell: ['이겼다!', '승전이다!', '명량이다!', '만세!'],
  goals: '목표 갱신: 전장을 돌파하고, 적장을 쓰러뜨려라. Chapter 1. 임진왜란 — 완료 수년 후, 북쪽의 모래바람이 불어오기 시작했다... 길을 열어라. 환도는 낫보다 멀리 닿고 깊이 벤다 [이동: WASD] [공격/조준: 마우스] [패링: 우클릭] [회피: E / 스페이스] 금빛 고리가 번쩍이는 순간 쳐낸다 붉은 것은 피한다. 연달아 두 번까지 구른다 업는다 눕힌다 삿갓과 환도를 챙긴다 사내 조선 병사 이와마루 [필살기: Q] [필살기: 스킬 단추] [이동: 왼쪽을 민다] [공격: 공격 단추] [패링: 패링 단추] [회피: 회피 단추] 숨을 멈추고, 1초 안에 받아치면 벤다 지금 쳐낸다 붉은 땅에서 구른다 숨을 멈춘다 우클릭 주먹밥을 받는다 쳐내고, 마지막 숨을 쉰다 노란 고리가 닿는 순간, 로 쳐내며 겐조 더 길게, 한 줄로 긋는다 적장을 가로질러 마우스 왼쪽을 누른 채 손가락으로'
});
const War = (() => {
  const K = Story.kit, { V, WHO, to, say, mutter, post, hint, quiet, put, clean, calmDown, fight, person, route, clearWay, hash } = K, { Buf, C, ramp, memo } = Pix, { spr, tile } = Scene, INK = C('#1c1026');
  Object.assign(WHO, { iwa: { name: '이와마루', col: '#e8b27a', high: .6 }, man: { name: '사내', col: '#bcd3ea', high: .74 }, ally: { name: '조선 병사', col: '#cfe0f4', high: 1.04 }, gen: { name: '겐조', col: '#ff9a78', high: .52 } });
  const LOOK = Scene.LOOK; Object.assign(LOOK, {
    man: { robe: '#41506a', trim: '#98a2b4', hat: 'satgat', shade: 1, cape: '#2b3348', legs: '#39415a', shoe: '#2a2438', hair: '#2a2236', scale: 1.08 }, // 삿갓을 쓴 사내
    heir: Object.assign({}, LOOK.hemp, { hat: 'satgat' }) // 삿갓을 물려받은 나
  });
  const ALLY = ['#cfc8bc', '#c2bfb4', '#d8cdb8'].map((robe, i) => ({ robe, trim: '#3f64a8', hat: 'jeonrip', legs: '#8f8a84', shoe: '#3a3040', beard: i === 1 ? 2 : 0, scale: .98 })), foeLook = () => STAGES[0].foe;
  const town = () => Story.town, near = (a, b, r) => dist(a, b) < r;

  /* ───────── 물건 ───────── */
  const wood = burnt => ramp(burnt ? '#4a3238' : '#8a5f4a');
  const stakes = (n, burnt) => memo('stakes' + n + burnt, () => { const b = new Buf(68, 36), R = wood(burnt); for (let i = 0; i < 6; i++) { if (burnt && hash(i, n) < .3) continue; const x = 9 + i * 10, h = hash(i, n, 2) * 6; b.line(x - 5, 33, x + 6, 5 + h, 2.8, R[2]); b.line(x + 6, 33, x - 5, 7 + h, 2.8, R[1]); } b.line(3, 21, 65, 19, 3, R[3]); b.outline(INK); return spr(b, 34, 32); });
  const cart = () => memo('cart', () => { const b = new Buf(66, 40), R = wood(); b.line(6, 30, 60, 10, 3, R[1]); b.poly([12, 14, 50, 8, 54, 22, 14, 28], R[2]); for (let i = 0; i < 4; i++) b.line(14 + i * 10, 14 - i * 1.4, 16 + i * 10, 27 - i * 1.4, 1, R[0]); b.ell(22, 28, 9, 9, R[1]); b.ell(22, 28, 6, 6, 0); b.line(14, 28, 30, 28, 1.6, R[3]); b.line(22, 20, 22, 36, 1.6, R[3]); b.outline(INK); return spr(b, 32, 34); });
  const lost = (col, k) => memo('lostflag' + col + k, () => { const b = new Buf(84, 26), R = ramp(col), W0 = wood(); b.line(4, 17, 78, 8 + k * 2, 2.2, W0[2]); for (let i = 0; i < 34; i++) { const y = 12 + Math.sin(i * .5 + k) * 1.6 - i * .06, e = 8 + hash(i >> 1, k) * 5; b.box(30 + i, y, 1, e, (u, v) => R[v > y + e - 2 ? 1 : Math.sin(i * .5 + k) > .3 ? 3 : 2]); } b.outline(INK); return spr(b, 42, 17); });
  /* 땅에 박힌 병기. 부러진 창은 자루가 짧다 */
  const stuck = (kind, a, dip = 24) => { const w = Pix.weapon(kind, a, 1, 1); return { img: w.img, ox: w.c + Math.cos(a) * dip, oy: w.c + Math.sin(a) * dip }; };
  const broken = i => memo('brokenspear' + i, () => { const b = new Buf(26, 34), R = wood(), l = 14 + hash(i, 4) * 12, s = i % 2 ? 1 : -1; b.line(13, 31, 13 + s * l * .28, 31 - l, 2.2, R[2]); b.line(13 + s * l * .28, 31 - l, 13 + s * (l * .28 + 3), 27 - l, 1, R[3]); b.outline(INK); return spr(b, 13, 31); });
  const curtain = n => memo('curtain' + n, () => { const b = new Buf(154, 46), R = ramp('#e6dcc8', .7), D = ramp('#7a2438'), P0 = wood(); for (let x = 0; x < 144; x++) { const u = x % 48 / 48, y = 8 + Math.sin(u * Math.PI) * 3 + Math.sin(x * .3 + n) * .6; b.box(5 + x, y, 1, 28 - Math.sin(u * Math.PI) * 2, (p, v) => { const q = Math.hypot(x % 48 - 24, v - 22); return q < 7 && q > 4 || q < 2 ? D[2] : v > 31 ? D[1 + (Math.sin(x * .4) > .2 ? 1 : 0)] : R[Math.sin(x * .4) > .4 ? 3 : Math.sin(x * .4) < -.6 ? 1 : 2]; }); } for (let i = 0; i < 4; i++) b.box(4 + i * 48, 3, 3, 40, u => P0[u - 4 - i * 48 + 1]); b.outline(INK); return spr(b, 77, 42); });
  /* 적장의 거대한 깃발. 자루는 부러지는 자리에서 둘로 나뉜다 */
  const FLAG = { w: 104, h: 168, x: 8, cut: 46 };
  const banner = (i, half) => memo('banner' + i % 8 + half, () => { const b = new Buf(FLAG.w, FLAG.h), R = ramp('#b8262f', 1.1), W0 = ramp('#6d4238'), t = i % 8 / 8 * TAU, Y = FLAG.h - FLAG.cut; if (half !== 'top') b.line(FLAG.x, FLAG.h - 3, FLAG.x, half ? Y : 4, 4, W0[2]); if (half !== 'low') { if (half) b.line(FLAG.x, Y, FLAG.x, 4, 4, W0[2]); b.line(FLAG.x, 9, 88, 9, 2.6, W0[3]); for (let x = 0; x < 76; x++) { const y = 11 + Math.sin(x * .12 - t) * 3.4 * x / 76, e = 96 - (hash(x >> 2, 3) * 12 * (x > 40 ? 1 : .3)), s = Math.cos(x * .12 - t); b.box(FLAG.x + 4 + x, y, 1, e, (u, v) => { const q = Math.hypot(x - 38, v - y - 42), k = (s > .45 ? 1 : 0) - (s < -.5 ? 1 : 0); return q < 22 && q > 16 || q < 8 ? C(k > 0 ? '#fff0cf' : k < 0 ? '#cbb08e' : '#ecd6ae') : R[clamp((v > y + e - 5 ? 1 : 2) + k, 0, 3)]; }); } b.ell(FLAG.x, 5, 3.4, 3.4, C('#e0b050')); } b.outline(INK); return spr(b, FLAG.x, FLAG.h - 3); });

  /* ───────── 넓은 전장 ─────────
     마을 밖에서 적진까지 비스듬히 오르는 길. 왼쪽 아래 끝에 큰 나무가 있고, 오른쪽 위 끝이 본진이다 */
  const TREE = { x: 360, y: 1400 }, FALL = { x: 1300, y: 950 }, PALI = { x: 1840, y: 740 }, CAMP = { x: 2690, y: 340 }, LANE = [[-420, 1660, 90], [360, 1440, 110], [840, 1190, 84], [1300, 950, 150], [1840, 740, 110], [2300, 540, 90], [2690, 330, 120], [2720, -420, 90]], PERP = [.36, .93];
  function* plainSoil(W = 3000, H = 1700, MX = World.MX, MY = World.MY) {
    const U = World.U, KY = World.KY, w = Math.ceil((W + MX * 2) / U), h = Math.ceil((H + MY * 2) * KY / U), b = new Buf(w, h), d = b.d, E = ramp('#b99468', .72), G4 = ['#66704c', '#79805a', '#8d8f62', '#b0a86e'].map(C), S4 = ['#3c2c32', '#4d393a', '#604a44'].map(C), dk = C('#755743'), r = rng(410);
    const pit = Array.from({ length: 46 }, () => [r() * w, r() * h, 7 + r() * 20, r()]), cell = 48, grid = new Map(); for (const p of pit) for (let v = (p[1] - p[2]) / cell | 0; v <= (p[1] + p[2]) / cell; v++) for (let u = (p[0] - p[2]) / cell | 0; u <= (p[0] + p[2]) / cell; u++) { const k = v * 1000 + u; grid.has(k) ? grid.get(k).push(p) : grid.set(k, [p]); }
    const lane = (X, Y) => { let m = 1e9; for (let i = 0; i < LANE.length - 1; i++) { const [a, c, e] = LANE[i], [f, g, k] = LANE[i + 1], u = f - a, v = g - c, t = clamp(((X - a) * u + (Y - c) * v) / (u * u + v * v), 0, 1), q = Math.hypot(X - a - u * t, Y - c - v * t) - (e + (k - e) * t); if (q < m) m = q; } return m; };
    const GX = Math.ceil(w / 4) + 2, GL = new Float32Array(GX * (Math.ceil(h / 4) + 2)); for (let i = 0; i < GL.length; i++) GL[i] = lane(i % GX * 4 * U - MX, (i / GX | 0) * 4 * U / KY - MY); const way = (x, y) => { const i = x >> 2, j = y >> 2, f = (x & 3) / 4, g = (y & 3) / 4, n = j * GX + i; return (GL[n] * (1 - f) + GL[n + 1] * f) * (1 - g) + (GL[n + GX] * (1 - f) + GL[n + GX + 1] * f) * g; }; // 길까지의 거리는 네 칸마다 재고 사이를 잇는다
    for (let y = 0; y < h; y++) { if (y % 4 === 3) yield; for (let x = 0; x < w; x++) {
      const n = tile(x * .8 | 0, y * 1.1 | 0), m = tile(x * .31 + 90 | 0, y * .43 + 40 | 0), z = hash(x >> 1, y, 5), q = way(x, y) + (n - .5) * 120 + (z - .5) * 16; let c;
      if (q < 0 || m > .63 + z * .05) c = E[n + z * .2 < .4 ? 1 : n > .76 ? 3 : 2]; else if (q < 12 || m > .6) c = z < .5 ? dk : G4[0]; else c = G4[n + z * .16 < .38 ? 0 : n < .62 ? 1 : 2];
      const L = grid.get((y / cell | 0) * 1000 + (x / cell | 0)); if (L) for (const [u, v, R, s] of L) { const t = Math.hypot(x - u, (y - v) * 1.35) / R + (n - .5) * .5; if (t < 1) c = t < .62 ? S4[s < .5 ? 0 : 1] : z < .7 - t * .3 ? S4[2] : c; } d[y * w + x] = c;
    } } yield;
    const isG = v => v === G4[0] || v === G4[1] || v === G4[2]; for (let i = 0; i < 7600; i++) { const x = r() * w | 0, y = r() * h | 0; if (!isG(b.get(x, y))) continue; const l = 2 + r() * 4; b.line(x, y, x + (r() - .5) * 4, y - l, 1, G4[r() < .3 ? 3 : r() < .5 ? 2 : 0]); }
    for (let i = 0; i < 620; i++) { const x = r() * w | 0, y = r() * h | 0; if (isG(b.get(x, y))) continue; const q = 1 + r() * 2 | 0; b.ell(x, y, q + 1, q, E[3]); b.box(x - q, y + q, q * 2 + 1, 1, dk); }
    return b.canvas();
  }
  const plainGround = () => Pix.land('warground', () => Pix.finish(plainSoil()));
  /* 연기는 조각이 많아 매 장 새로 그리면 느리다. 초당 열두 장만 새로 그리고, 그 사이에는 그려 둔 것을 쓴다 */
  const film = (w, h, paint) => { let cv = null, t = -9; return (c, x, y, T) => { if (!cv) cv = Pix.mk(Math.max(1, w), Math.max(1, h)); if (Math.abs(T - t) > .083) { t = T - (t < 0 ? rnd(.07) : 0); const g = cv.getContext('2d'); g.clearRect(0, 0, w, h); paint(g, T); } c.drawImage(cv, x, y); }; };
  /* 지평선의 연기 기둥. 싸움이 넓은 만큼 여러 줄기다 */
  /* 그림의 높이는 늘 같다. 하늘이 보이는 만큼(hz)으로 잡으면 카메라가 올라가다 높이가 0 이 되는 순간 그리기가 통째로 멈춘다 */
  let haze0 = null; const HAZE = 204; function smoke(k, hz) { const w = k.size[0]; if (!haze0 || haze0.w !== w) { haze0 = { w, x: 0 }; haze0.f = film(w, HAZE, (g, T) => { haze0.x = World.cam.x; columns(g, w, HAZE, T); }); } haze0.f(k.c, Math.round((haze0.x - World.cam.x) * .12), Math.round(hz) - HAZE, k.T); }
  function columns(c, w, hz, T) { for (const [u, z] of [[.06, .8], [.2, 1.3], [.41, .9], [.58, 1.5], [.77, 1.1], [.93, .8]]) for (let j = 0; j < 92 * z; j++) { const y = hz - 6 - j * 1.4, q = (2 + j * .16) * z, X = ((u * 900 - World.cam.x * .12) % (w + 160) + w + 160) % (w + 160) - 80 + Math.sin(j * .09 - T * .5 + u * 9) * (2 + j * .1) + j * .3, e = Pix.noise(j * .16 - T * .9, u * 20, 3); c.fillStyle = e > .55 ? 'rgba(92,78,88,.6)' : 'rgba(56,44,58,.66)'; c.fillRect(Math.round(X - q * (.7 + e * .6)), y | 0, Math.round(q * (1.4 + e * 1.2)), 2); } }
  /* 타는 곳에서 비스듬히 흩어지는 옅은 연기 */
  const plume = (x, y, z = 1, dark = .3, ink = '48,38,50', fat = 1) => { const ox = 14 + 5 * fat | 0, W0 = Math.ceil(ox + 26 * z + (2 + 10.5 * z) * 1.4 * fat + 6), H0 = Math.ceil(20 + 116 * z), f = film(W0, H0, (c, T) => { const X0 = ox, Y0 = H0; for (let j = 4; j < 58 * z; j++) { const u = j / (58 * z), e = Pix.noise(j * .15 - T * 1.3, x, 7), q = (2 + j * .18) * (.55 + e * .8) * fat; c.fillStyle = `rgba(${ink},${(dark * (1 - u) * (.55 + e * .7)).toFixed(2)})`; c.fillRect(Math.round(X0 + j * .4 + Math.sin(j * .1 - T) * 3 - q), Y0 - 16 - j * 2, Math.round(q * 2), 2); } }); return { y: y - 1, draw(k) { const X = Math.round(k.px(x)) - ox, Y = Math.round(k.py(y)) - H0; if (X > k.size[0] || X + W0 < 0 || Y > k.size[1] || Y + H0 < 0) return; f(k.c, X, Y, k.T); } }; };
  const HUTS = [520, 1180, 1760, 2360], ROCKS = [[640, 1130], [1010, 1290], [1120, 790], [1560, 1090], [2080, 860], [2140, 380], [2480, 640], [1660, 460], [780, 760]], WALLS = [-430, -340, -250, -160, 160, 250, 340, 430].map(t => [PALI.x + PERP[0] * t * .6, PALI.y + PERP[1] * t]), GATES = [CAMP.x - 130, CAMP.x + 130], CLOTH = [2130, 2290, 2450, 2930, 3090].map(x => [x, 250]);
  /* 싸우다 처음 쓰면서 끊기지 않게, 병사의 몸과 무기를 각도마다 조금씩 미리 찍어 둔다. 앞에 적은 것부터 찍는다 */
  const warmUp = () => { const L = []; for (const look of [foeLook(), ...ALLY]) for (const [p, n] of [['idle', 4], ['run', 6], ['wind', 1], ['hit', 1], ['guard', 1]]) for (let i = 0; i < n; i++) L.push(() => Pix.body(look, p, i).dark); for (const l of [1, .84, .67]) for (const k of ['spear', 'hwando', 'katana']) for (const f of [1, -1]) for (let a = 0; a < 56; a++) L.push(() => Pix.weapon(k, a / 56 * TAU, l, f)); return L.reverse(); };
  function plain(o, x, y) {
    const s = put(Object.assign({ id: 'field', w: 3000, h: 1700, day: 8, dusk: 9, wx: 30, ground: plainGround, far: smoke, pairs: [], mates: [], runs: [], warm: warmUp() }, o), x, y), F = [[860, 1440, 0], [960, 1070, 1], [1480, 860, 1], [1610, 1180, 0], [2020, 520, 1], [2350, 760, 1], [910, 900, 0]]; // 버려진 목책. 1 은 타고 있다
    G.covers = [{ x: TREE.x, y: TREE.y - 12, r: 40 }, ...ROCKS.map(([x, y], i) => ({ x, y, r: 34 + i % 3 * 4 })), ...WALLS.map(([x, y]) => ({ x, y: y - 6, r: 34 })), ...GATES.map(x => ({ x, y: CAMP.y - 80, r: 44 })), ...CLOTH.flatMap(([x, y]) => [-52, 0, 52].map(u => ({ x: x + u, y: y - 8, r: 34 }))), { x: 1420, y: 1190, r: 34 }, { x: 560, y: 1010, r: 34 }];
    s.dress = (add, g) => {
      add(Pix.tree(23, '#5d8256', '#6a463e', 2.1), TREE.x, TREE.y, { tall: 1 }); ROCKS.forEach(([x, y], i) => add(Pix.rock(i % 4 + 12, '#8a7468', '#d6bd9a', 21), x, y + 16)); WALLS.forEach(([x, y], i) => add(stakes(i, 0), x, y + 8)); add(cart(), 1420, 1206); add(cart(), 560, 1026);
      F.forEach(([x, y, b], i) => { add(stakes(i + 10, 1), x, y, b ? { fire: 20 } : {}); }); for (const x of GATES) add(Pix.tower(), x, CAMP.y - 56); CLOTH.forEach(([x, y], i) => add(curtain(i % 2), x, y + 6)); for (const x of HUTS) add(Pix.hut(), x, -100 - x % 7 * 6, { fire: 74, wide: 60 });
      const red = '#c8313c', blue = '#3f64a8'; for (const [x, y, c] of [[180, 1150, blue], [760, 1600, blue], [1610, 1040, blue], [1960, 1010, blue], [1650, 610, blue], [2180, 300, red], [2370, 330, red], [2560, 270, red], [2830, 270, red], [2950, 430, red], [2060, 200, red], [1500, 260, red]]) add(null, x, y, { flag: c });
      [[1150, 1080, blue, 0], [1390, 1030, blue, 1], [960, 1130, red, 0], [1530, 930, red, 1], [2060, 700, red, 0], [730, 1260, blue, 1], [2420, 470, red, 1], [1990, 830, blue, 0]].forEach(([x, y, c, k]) => add(lost(c, k), x, y));
      for (let i = 0; i < 40; i++) { const t = hash(i, 21), x = 560 + t * 2040, y = 1330 - t * 930 + (hash(i, 22) - .5) * 620; if (Math.hypot(x - FALL.x + 40, (y - FALL.y) * 1.2) < 250 || x < 800 && y > 1240 || G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 20)) continue; add(i % 3 ? broken(i) : stuck(i % 2 ? 'katana' : 'spear', 1.5 + (hash(i, 23) - .5) * .9), x, y, { flat: 1 }); }
      const L = ['#5d7a50', '#6f8656', '#4d6c50', '#7d8a5a']; for (let i = 0; i < 46; i++) add(Pix.tree(i % 5 + 20, L[i % 4], '#6a463e', 1 + (hash(i, 2) * 3 | 0) * .2), -170 + i * 74 + hash(i, 1) * 40, -196 + hash(i, 3) * 60); for (let i = 0; i < 24; i++) add(Pix.tree(i % 5 + 20, L[(i + 1) % 4], '#6a463e', 1 + (hash(i, 4) * 3 | 0) * .2), i % 2 ? -160 + hash(i, 5) * 110 : W + 50 + hash(i, 5) * 120, 60 + i * 76); for (let i = 0; i < 40; i++) add(Pix.tree(i % 5 + 20, L[i % 4], '#6a463e', 1.2 + (hash(i, 6) * 2 | 0) * .2), -140 + i * 82, H + (i < 14 ? 250 : 170) + hash(i, 7) * 90);
      for (let i = 0; i < 150; i++) { const x = hash(i, 8) * W, y = hash(i, 9) * H; add(Pix.tuft(i % 7, i % 3 ? '#79805a' : '#b0a86e'), x, y, { sway: 0 }); }
      g.globalAlpha = .42; for (let i = 0; i < 24; i++) { const t = hash(i, 31), x = 500 + t * 2100, y = 1340 - t * 920 + (hash(i, 32) - .5) * 460, w = Pix.weapon(['spear', 'katana', 'hwando', 'glaive'][i % 4], hash(i, 33) * TAU, .8, 1); g.drawImage(w.img, Math.round((x + 330) / World.U - w.c), Math.round((y + 300) * World.KY / World.U - w.c)); } g.globalAlpha = 1; ravage(add, g, !s.after); if (s.after) aftermath(g);
    };
    for (const [x, y, b] of F) if (b) s.cast.push(plume(x, y)); if (s.after) for (const [x, y] of PYRES) s.cast.push(plume(x, y, 1.15, .34)); for (const x of HUTS) s.cast.push(plume(x, -96 - x % 7 * 6, 2.4, .95, '112,94,102', 1.7)); s.tick = dt => { brawl(dt); runners(dt); guide(dt); company(dt); if (s.more) s.more(dt); if (s.aide) s.aide(dt); if (s.shell && !s.halt && !G.skill) s.shell(dt); }; return s;
  }
  /* 싸움이 쓸고 간 들판. 쓰러진 사람과 피, 쏟아진 화약, 그을린 자리는 땅에 한 번만 구워 두어, 아무리 많아도 느려지지 않는다. 큰 나무 둘레는 비워 둔다 */
  const PYRES = [[1130, 1120], [1010, 930], [850, 1070], [760, 1330], [620, 1160], [1220, 760]], KEGS = [[1090, 1000, 1], [1064, 1016, 0], [900, 1220, 1], [690, 1235, 1], [668, 1222, 0], [1440, 1060, 1], [1240, 1130, 0], [1700, 900, 1], [2140, 640, 0]];
  const keg = k => memo('keg' + k, () => { const b = new Buf(30, 24), R = wood(), I = C('#4a4458'); if (k) { b.box(6, 9, 17, 11, (x, y) => R[y < 11 ? 3 : y > 17 ? 0 : 2]); b.box(9, 8, 2, 13, I); b.box(18, 8, 2, 13, I); b.ell(23, 14, 3, 5.6, C('#1c1420')); } else { b.box(8, 5, 14, 16, x => R[x < 11 ? 3 : x > 18 ? 0 : 2]); b.box(8, 8, 14, 2, I); b.box(8, 16, 14, 2, I); b.ell(15, 5, 7, 2.6, R[3]); } b.outline(INK); return spr(b, 15, 21); });
  const embers = n => memo('embers' + n, () => { const b = new Buf(46, 24), R = wood(1); for (let i = 0; i < 5; i++) { const a = hash(i, n, 6) * 1.2 - .6, x = 23 + (hash(i, n, 7) - .5) * 14, y = 14 + (hash(i, n, 8) - .5) * 7, l = 9 + hash(i, n, 9) * 7; b.line(x - Math.cos(a) * l, y - Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l * .5, 3, R[i % 3]); } for (let i = 0; i < 7; i++) b.box(15 + hash(i, n, 3) * 16, 11 + hash(i, n, 4) * 6, 2, 1, C(i % 2 ? '#ff8a3c' : '#d8433c')); b.outline(INK); return spr(b, 23, 20); });
  const dead = i => memo('dead' + i, () => { const o = Pix.body(i < 3 ? ALLY[i] : foeLook(), i % 2 ? 'stag' : 'hit', 0), n = World.corpse(o); return { img: n, ox: o.ox, oy: o.oy }; });
  function ravage(add, g, few) { // few 면 아직 싸우는 중이라 조금만 둔다
    const U = World.U, KY = World.KY, X = x => (x + 330) / U, Y = y => (y + 300) * KY / U, r = rng(1592), dx = TREE.x - FALL.x, dy = TREE.y - FALL.y, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; g.save(); g.imageSmoothingEnabled = false;
    const blob = (x, y, w, col, k = .5) => { const h = w * k | 0; g.fillStyle = col; for (let v = -h; v <= h; v++) { const q = w * Math.sqrt(1 - (v / (h + .6)) ** 2); g.fillRect(Math.round(x - q * (.72 + r() * .4)), Math.round(y + v), Math.round(q * (1.44 + r() * .5)), 1); } };
    const clear = (x, y, m = 74) => Math.hypot(x - TREE.x, (y - TREE.y) * 1.2) > 215 && Math.hypot(x - FALL.x - 20, (y - FALL.y) * 1.35) > m && !G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 20);
    const path = (x, y) => { const u = clamp(((x - FALL.x) * dx + (y - FALL.y) * dy) / l / l, 0, 1); return Math.hypot(x - FALL.x - dx * u, y - FALL.y - dy * u); }; // 업고 갈 길 한 줄기는 틔워 둔다
    const near = q0 => { const u = r() * 1.06 - .03, q = (r() < .5 ? -1 : 1) * (q0 + r() ** 1.5 * 340); return [FALL.x + dx * u + nx * q, FALL.y + dy * u + ny * q]; }, wide = () => { const t = r(); return [700 + t * 1950, 1300 - t * 900 + (r() - .5) * 900]; }, spot = (k, q0) => r() < k ? near(q0) : wide();
    // 그을린 자리와 사방으로 튄 재
    for (let i = 0; i < (few ? 14 : 40); i++) { const [x, y] = i < PYRES.length && !few ? PYRES[i] : spot(.6, 0); if (!clear(x, y, 90)) continue; const a = X(x), b = Y(y), w = 9 + r() * 15; blob(a, b, w * 1.35, 'rgba(38,22,34,.3)'); blob(a, b, w, 'rgba(26,14,26,.5)'); blob(a + 1, b, w * .55, 'rgba(16,8,18,.62)'); for (let j = 0; j < 26; j++) { const t = r() * TAU, d = w * (1 + r() * 1.1); g.fillStyle = j % 3 ? 'rgba(26,14,26,.6)' : 'rgba(70,50,58,.6)'; g.fillRect(a + Math.cos(t) * d | 0, b + Math.sin(t) * d * .55 | 0, 1 + r() * 3 | 0, 1); } }
    // 피
    for (let i = 0; i < (few ? 46 : 150); i++) { const [x, y] = spot(few ? .3 : .66, 10); if (!clear(x, y, 40)) continue; const a = X(x), b = Y(y), w = 3 + r() * 9; blob(a, b, w, 'rgba(98,18,36,.55)', .42); if (w > 6) blob(a + 1, b, w * .55, 'rgba(58,10,28,.6)', .42); const t = r() * TAU; for (let j = 0; j < 9; j++) g.fillRect(a + Math.cos(t + (r() - .5)) * (w + r() * 14) | 0, b + Math.sin(t + (r() - .5)) * (w + r() * 14) * .5 | 0, 1 + r() * 2 | 0, 1); }
    // 쏟아진 화약 줄기
    for (const [x, y, k] of few ? KEGS.slice(5) : KEGS) { if (k) { let a = X(x) + 5, b = Y(y) - 4, t = r() * 2 - .4; for (let j = 0; j < 46; j++) { t += (r() - .5) * .5; a += Math.cos(t) * 1.1; b += Math.sin(t) * .8; const w = 4.5 * (1 - j / 56); for (let q = 0; q < 5; q++) { g.fillStyle = q % 4 ? 'rgba(20,16,26,.8)' : 'rgba(86,80,98,.8)'; g.fillRect(Math.round(a + (r() - .5) * w * 2), Math.round(b + (r() - .5) * w), 1 + (r() < .3 ? 1 : 0), 1); } } } add(keg(k), x, y); }
    // 쓰러진 사람들. 사내가 벤 적들은 그가 서 있던 자리를 둘러싸고, 길가에는 아군과 적이 뒤섞여 있다
    const lay = (x, y, i) => { const o = dead(i), a = X(x), b = Y(y), s = r() < .5 ? 1 : -1, t = 1.32 + r() * .36; blob(a - s * 2, b + 1, 7 + r() * 6, 'rgba(84,14,32,.62)', .4); if (r() < .6) { const w = Pix.weapon(i < 3 ? ['spear', 'hwando'][r() * 2 | 0] : ['katana', 'spear'][r() * 2 | 0], r() * TAU, .84, 1); g.drawImage(w.img, Math.round(a + (r() - .5) * 22 - w.c), Math.round(b + (r() - .5) * 10 - w.c)); } g.save(); g.translate(Math.round(a), Math.round(b + 3)); g.rotate(-s * t); g.scale(r() < .5 ? s : -s, 1); g.drawImage(o.img, -o.ox, -o.oy); g.restore(); };
    const L = []; if (few) for (let i = 0; i < 26; i++) { const [x, y] = spot(.3, 90); L.push([x, y, r() * 5 | 0]); } else { for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + (r() - .5) * .3, d = 96 + r() * 190; L.push([FALL.x + 30 + Math.cos(a) * d, FALL.y + 4 + Math.sin(a) * d * .8, 3 + i % 2]); } for (let i = 0; i < 128; i++) { const [x, y] = spot(.68, 62); L.push([x, y, r() < .5 ? r() * 3 | 0 : 3 + (r() * 2 | 0)]); } for (const [x, y] of [[980, 1010], [700, 1140], [900, 1300], [1240, 1090], [560, 1230]]) for (let i = 0; i < 5; i++) L.push([x + (r() - .5) * 62, y + i * 9 - 18, r() * 5 | 0]); }
    for (const [x, y, i] of L.sort((a, b) => a[1] - b[1])) if (clear(x, y) && path(x, y) > 58) lay(x, y, i); g.restore(); if (few) return;
    PYRES.forEach(([x, y], i) => add(embers(i), x, y, { fire: 18 })); for (let i = 0; i < 26; i++) { const [x, y] = near(60); if (clear(x, y, 130) && Math.hypot(x - TREE.x, y - TREE.y) > 380) add(i % 3 ? broken(i + 40) : stuck(i % 2 ? 'katana' : 'spear', 1.5 + (r() - .5) * .9), x, y, { flat: 1 }); }
  }
  /* 쇠 포탄 하나 */
  const shot = () => memo('ironball', () => { const b = new Buf(15, 15), R = ramp('#4c4a5c'); b.ell(7.5, 7.5, 5, 5, R); b.box(5, 4, 2, 2, C('#a9a6bd')); b.outline(INK); return spr(b, 7, 11); });
  /* 포격. 먼 곳에서는 쿵쿵 울리고, 가까운 곳에는 포탄이 박히며 땅이 솟는다. 눈앞에 떨어지지만 나와 함께 걷는 사람, 싸우는 적 위로는 떨어지지 않으니 맞을 일은 없다.
     gap 은 가까운 포탄 사이의 시간, soft 면 싸우는 데 거슬리지 않게 흔들림과 불을 줄인다. near(거리) 는 떨어진 순간, hit(x, y) 는 떨어진 자리에 부른다 */
  function guns(s, gap, o = {}) {
    const FALL_T = .62, soft = o.soft ? .45 : 1, L = [], fires = [], pits = []; let far = .5, wait = gap[0], left = o.soft ? 8 : 12; // 박힌 쇠알은 이만큼만 남긴다. 쌓이면 구슬처럼 보인다
    const land = q => {
      const { x, y } = q, d = Math.hypot(x - P.x, y - P.y), v = clamp(1.25 - d / 620, .4, 1); drop(s.cast, q); G.fx.push({ k: 'shell', x, y, s: o.soft ? 1.3 : 1.75, t: 0, T: .1 }); World.ruin(x, y, 104, .55, Array.from({ length: 6 }, (_, i) => i + rnd(.8))); World.dust(x, y, 24, 280); for (let i = 0; i < 34; i++) { const a = rnd(TAU), u = rnd(30, 190); World.bit(x + rnd(-16, 16), y + rnd(-10, 10), 6, Math.cos(a) * u, Math.sin(a) * u * .7, rnd(190, 560), ['#3a2836', '#5a4036', '#755743', '#2a1c26'][i % 4], rnd(.7, 1.3), i % 3 ? 2 : 3); }
      const b = shot(); if (left-- > 0) World.lay(World.corpse(b), x + rnd(-14, 14), y + 6, b.ox, b.oy); pits.push([x, y]); if (pits.length > 9) pits.shift(); Din.shellHit(v * (o.soft ? .72 : 1)); shake(17 * v * soft); if (!o.soft) kick(Math.atan2(P.y - y, P.x - x), 20 * v); if (o.near) o.near(d); if (o.hit) o.hit(x, y);
      const f = { t: o.soft ? 4 : 6, brief: true, x, y: y + 4, draw(k) { const u = Math.min(1, this.t / 2), X = Math.round(k.px(x)), Y = Math.round(k.py(y)); if (X < -20 || X > k.size[0] + 20) return; k.flame(X - 6, Y, 5, 12 * u, x); k.flame(X + 5, Y + 1, 4, 9 * u, y); k.lights.push({ x, y, h: 30, r: 190, c: [1, .48, .2], i: .85 * u }); } }; fires.push(f); s.cast.push(f);
    };
    const free = (x, y) => Math.hypot(x - P.x, y - P.y) > (o.soft ? 330 : 235) && Math.hypot(x - TREE.x, y - TREE.y) > 260 && y > 80 && y < H - 40 && !pits.some(p => Math.hypot(p[0] - x, p[1] - y) < 130) && !G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 40) && !s.folk.some(e => Math.hypot(e.x - x, e.y - y) < 150) && !(s.fight && G.foes.some(e => !e.dead && Math.hypot(e.x - x, e.y - y) < 160));
    return dt => {
      for (const f of fires.slice()) if ((f.t -= dt) <= 0) { drop(fires, f); drop(s.cast, f); }
      if ((far -= dt) <= 0) { far = rnd(.5, 1.5) * (o.soft ? 2 : 1); const v = rnd(.4, 1); Din.shellFar(v * (o.soft ? .6 : 1)); shake((2 + 4 * v) * soft); if (v > .75 && !o.soft) { V.white = calm ? .02 : .07; to(V, 'white', 0, .3); } }
      if ((wait -= dt) <= 0) {
        wait = rnd(...gap); const w = World.size[0] * World.U * .42, h = World.size[1] * World.U / World.KY * .38, aim = o.aim && rnd() < .5 ? s.pairs.filter(p => Math.abs(p.x - World.cam.x) < w && Math.abs(p.y - World.cam.y) < h) : [];
        for (let i = 0; i < 16; i++) { const p = i < 6 && aim[rnd(aim.length) | 0], x = p ? p.x + rnd(-30, 30) : World.cam.x + rnd(-w, w), y = p ? p.y + rnd(10, 40) : World.cam.y + rnd(-h * .8, h); if (!free(x, y)) continue; const g = rnd() < .5 ? -1 : 1, q = { x, y, t: FALL_T, brief: true, draw(k) { const u = this.t / FALL_T, b = shot(), X = k.px(x + g * 210 * u), Y = k.py(y, 700 * u), c = k.c; c.fillStyle = `rgba(20,8,34,${(.5 * (1 - u)).toFixed(2)})`; const r = 3 + 6 * (1 - u); for (let v = -2; v < 3; v++) c.fillRect(Math.round(k.px(x) - r * (1 - Math.abs(v) * .16)), Math.round(k.py(y)) + v, Math.round(r * 2 * (1 - Math.abs(v) * .16)), 1); for (let j = 1; j < 7; j++) { c.fillStyle = `rgba(70,58,72,${(.42 - j * .06).toFixed(2)})`; const z = 5 - j * .6; c.fillRect(Math.round(k.px(x + g * 210 * (u + j * .035)) - z / 2), Math.round(k.py(y, 700 * (u + j * .035)) - 4 - z / 2), Math.ceil(z), Math.ceil(z)); } c.drawImage(b.img, Math.round(X) - b.ox, Math.round(Y) - b.oy); } }; L.push(q); s.cast.push(q); Din.shellFall(o.soft ? .6 : .9, FALL_T); break; }
      }
      for (const q of L.slice()) if ((q.t -= dt) <= 0) { drop(L, q); land(q); }
    };
  }
  /* 포격 속을 업고 걷는다. 한 발씩 무겁게 끌리고, 가까이 떨어지면 잠깐 멈칫한다 */
  function barrage(s) {
    let ph = 0, stun = 0, step = 0; const fire = guns(s, [1.5, 2.7], { near: d => { if (d < 340) stun = .4; } });
    return dt => {
      if (stun > 0) stun -= dt; if (!s.hold && (Math.hypot(P.vx, P.vy) > 8 || input.x || input.y)) ph += dt * 3.1; s.pace = stun > 0 ? .05 : .15 + .15 * Math.abs(Math.sin(ph)); const n = ph / Math.PI | 0; if (n !== step) { step = n; Sound.play('step'); World.dust(P.x, P.y, 2, 40); if (n % 2) World.stain(P.x + rnd(-8, 8), P.y + 3, 'rgba(98,18,36,.6)', rnd(1.5, 3.4), 1); }
      fire(dt);
    };
  }
  /* 사내의 전장에 떨어지는 포탄. 엉켜 싸우던 두 사람이 함께 쓰러지기도 한다 */
  const strays = s => { let n = 9; return guns(s, [3.2, 5.6], { soft: true, aim: true, hit(x, y) { for (const p of s.pairs.filter(p => Math.hypot(p.x - x, p.y - y) < 88)) { if (n-- <= 0) return; p.over = p.o.gone = true; drop(s.pairs, p); for (const e of [p.a, p.b]) tumble(e, Math.atan2(e.y - y, e.x - x), 80); } } }); };
  const hushGuns = s => { s.shell = null; s.cast = s.cast.filter(o => !o.brief); };
  /* 사내가 버티고 선 자리에 남은 것: 한쪽으로만 난 칼자국과 검게 마른 땅 */
  function aftermath(g) { const X = (FALL.x + 330) / World.U, Y = (FALL.y + 300) * World.KY / World.U, r = rng(77); g.fillStyle = 'rgba(70,18,36,.5)'; for (let i = 0; i < 15; i++) { const x = X + (r() - .4) * 190, y = Y + (r() - .5) * 90; for (let v = -3; v < 4; v++) { const q = (5 + r() * 9) * Math.sqrt(1 - v * v / 14); g.fillRect(Math.round(x - q), Math.round(y + v), Math.round(q * 2), 1); } } for (let i = 0; i < 12; i++) { const x = X + 14 + r() * 100, y = Y - 44 + r() * 84, a = -.5 + r() * .5, l = 16 + r() * 20; for (let j = 0; j < l; j++) { const q = Math.sin(j / l * Math.PI) * 2.4; g.fillStyle = q > 1.3 ? '#2a1c26' : '#4a3438'; g.fillRect(Math.round(x + Math.cos(a) * j), Math.round(y + Math.sin(a) * j + Math.sin(j / l * Math.PI) * 4), 2, Math.max(1, Math.round(q))); } } }

  /* ───────── 엉켜 싸우는 사람들 ─────────
     배경의 한 쌍. 번갈아 치고 받으며 제자리에서 버틴다. 지나가다 적을 베면 아군이 앞으로 내닫는다 */
  const armOf = (w, st) => w === 'spear' ? st === 'wind' ? { off: 0, lift: 0, reach: -7, pose: 'wind' } : st === 'hit' ? { off: 0, lift: 0, reach: 11, pose: 'hit', k: 60 } : st === 'block' ? { off: 1.3, lift: .3, reach: 2, pose: 'guard', k: 30 } : { off: .15, lift: .25 } : st === 'wind' ? { off: 2.2, lift: .45, pose: 'wind' } : st === 'hit' ? { off: -1.7, lift: 0, reach: 5, pose: 'hit', k: 38 } : st === 'block' ? { off: 1.25, lift: .5, reach: 4, pose: 'guard', k: 34 } : { off: .5, lift: .5 };
  function body(o) { const e = Object.assign({ ang: 0, ph: rnd(6), st: '', draw(k, e, dt) { const X = k.px(e.x), Y = k.py(e.y); if (X < -30 || Y < -10 || X > k.size[0] + 30 || Y > k.size[1] + 50) return; k.actor(e, e.look, e.w, e.x, e.y, Object.assign({ ang: e.ang, dt, k: 13, pose: e.run ? 'run' : 'idle', i: e.ph, flash: e.flash > 0 }, armOf(e.w, e.st))); } }, o); town().cast.push(e); return e; }
  const drop = (L, e) => { const i = L.indexOf(e); if (i >= 0) L.splice(i, 1); }, tumble = (e, ka, kick = 70) => { drop(town().cast, e); G.fx.push({ k: 'fall', x: e.x, y: e.y, t: 0, T: 1.2, look: e.look, ang: e.ang, ka, kick }); };
  function pair(x, y, i) {
    const s = town(), p = { x, y, i, t: rnd(1.4), n: 0, a: body({ x: x - 24, y, look: ALLY[i % 3], w: i % 2 ? 'spear' : 'hwando' }), b: body({ x: x + 24, y: y + 1, look: foeLook(), w: i % 3 ? 'katana' : 'spear', ang: Math.PI }) }; p.turn = (hash(i, 51) - .5) * .8;
    s.objs.push(p.o = { get x() { return p.b.x; }, get y() { return p.b.y; }, r: 18, hp: 2, hit(a) { p.b.flash = .09; World.blood(p.b.x, p.b.y, a, 6); Sound.play('slash'); if (--this.hp > 0) return; this.gone = true; Sound.play('kill'); tumble(p.b, a, 90); p.over = true; drop(s.pairs, p); drop(s.cast, p.a); run(p.a.look, p.a.w, p.a.x, p.a.y, p.a.x + 900, p.a.y - 380, 230); } }); s.pairs.push(p); return p;
  }
  /* 아군이 밀린다: 쓰러지고, 이긴 적이 이쪽으로 돌아선다 */
  function lose(p) { const s = town(); p.over = p.o.gone = true; drop(s.pairs, p); tumble(p.a, Math.PI + p.turn, 60); if (dist(p.b, P) < 1500) Sound.play('hit'); drop(s.cast, p.b); return p.b; }
  function brawl(dt) {
    for (const p of town().pairs) {
      p.a.ph += dt * 5; p.b.ph += dt * 5; p.a.flash = Math.max(0, (p.a.flash || 0) - dt); p.b.flash = Math.max(0, (p.b.flash || 0) - dt); p.turn += Math.sin(p.x + K.V.t * .7) * dt * .25; const q = p.turn, gap = 25 + (p.n === 0 ? 7 : 0), ca = Math.cos(q), sa = Math.sin(q); for (const [e, z] of [[p.a, -1], [p.b, 1]]) { e.x += (p.x + ca * gap * z - e.x) * Math.min(1, dt * 7); e.y += (p.y + sa * gap * z - e.y) * Math.min(1, dt * 7); e.ang = q + (z > 0 ? Math.PI : 0); }
      if ((p.t -= dt) > 0) continue; p.n = (p.n + 1) % 4; const [u, v] = p.side ? [p.a, p.b] : [p.b, p.a]; if (p.n === 1) { u.st = 'wind'; v.st = ''; p.t = .34; } else if (p.n === 2) { u.st = 'hit'; v.st = 'block'; p.t = .2; if (dist(p, P) < 900) for (let i = 0; i < 5; i++) World.bit(p.x + rnd(-4, 4), p.y, 34, rnd(-150, 150), rnd(-60, 60), rnd(20, 160), i % 2 ? '#fff2c8' : '#ffc46a', rnd(.12, .3), 1, 500); World.dust(p.x, p.y, 1, 40); } else if (p.n === 3) { u.st = v.st = ''; p.t = .25; } else { p.side = rnd() < .5; p.t = rnd(.25, 1.3); }
    }
  }
  /* 전장을 가로질러 달리는 사람 */
  function run(look, w, x, y, tx, ty, spd = 220) { const e = body({ x, y, look, w, run: true, tx, ty, spd }); e.ang = Math.atan2(ty - y, tx - x); town().runs.push(e); return e; }
  function runners(dt) { const s = town(); for (const e of s.runs.slice()) { e.ph += dt * 13; const d = Math.hypot(e.tx - e.x, e.ty - e.y), v = e.spd * dt; if (d < v * 2) { drop(s.runs, e); drop(s.cast, e); continue; } e.x += (e.tx - e.x) / d * v; e.y += (e.ty - e.y) / d * v; if (rnd() < dt * 5) World.dust(e.x, e.y, 1, 40); } }

  /* ───────── 싸움에 끼어드는 적 ───────── */
  const bring = (role, x, y) => { const [a, b] = berth(x, y, ROLES[role].r || 17), e = spawn(role, a, b); e.spawn = 0; return e; };
  /* 적이 설 자리. 집이나 담에 묻힌 자리, 나온 뒤 내게 올 길이 없는 자리면 가까운 빈 자리로 옮긴다 */
  const roomy = (x, y, r) => !G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r * .82 + r + 8);
  function berth(x, y, r) { x = clamp(x, 30, W - 30); y = clamp(y, 46, H - 30); let tries = 5, first = null; for (let d = 0; d < 640; d += 44) for (let i = 0; i < (d ? 12 : 1); i++) { const q = { x: x + Math.cos(i * .524 + d) * d, y: y + Math.sin(i * .524 + d) * d }; if (q.x < 30 || q.y < 46 || q.x > W - 30 || q.y > H - 30 || !roomy(q.x, q.y, r) || d && dist(q, P) < 240) continue; first = first || [q.x, q.y]; if (route(q, P, r, true).ok) return [q.x, q.y]; if (--tries < 0) return first; } return first || [x, y]; }
  /* 화면 밖에서 a 쪽으로부터 몰려온다 */
  const swarm = (list, a = -.4, spread = 1.3) => list.map((r, i) => { const q = a + (list.length > 1 ? i / (list.length - 1) - .5 : 0) * spread + rnd(-.08, .08), d = 560 + rnd(70); return bring(r, P.x + Math.cos(q) * d, P.y + Math.sin(q) * d * .82); });
  /* 난이도에 따라 수를 던다. 쉬움은 셋에 하나, 보통은 다섯에 하나가 빠진다 */
  const muster = list => list.filter((_, i) => !(i > 0 && (G.level === 0 ? i % 3 === 2 : G.level === 1 ? i % 5 === 4 : false)));
  /* 멀거나 길이 막힌 적은 돌아서 달려온다. 싸움 엔진의 적은 곧게만 걷는다 */
  function guide(dt) {
    if (!town().fight || P.dead) return; for (const e of G.foes) {
      if (e.pass > 0 && (e.pass -= dt) <= 0 && !roomy(e.x, e.y, -8)) e.pass = .15; if (e.isBoss || e.mind || e.spawn > 0 || e.stag > 0 || e.flinch > 0 || e.attacking) continue; const d = dist(e, P), open = clearWay(e, P, e.r); if (open) e.way = null; if (open && d < 350) { e.jamT = 0; continue; }
      /* 1.2초 동안 제자리걸음이면 끼인 것이다. 잠깐 벽을 지나쳐 빠져나온다 */ if (!e.jamT) { e.jamT = 1.2; e.jx = e.x; e.jy = e.y; } else if ((e.jamT -= dt) <= 0) { e.jamT = 0; if (Math.hypot(e.x - e.jx, e.y - e.jy) < 34) { e.pass = 1; e.way = null; } }
      let a = angTo(e, P); if (!open && !(e.pass > 0)) { if (!e.way || (e.wayT -= dt) <= 0) { e.way = route(e, P, e.r, true); e.wayT = .6; } while (e.way.length > 1 && dist(e, e.way[0]) < 30) e.way.shift(); a = angTo(e, e.way[0]); } const v = (open ? 150 : 175) * dt * tempo(e); e.x += Math.cos(a) * v; e.y += Math.sin(a) * v;
    }
  }
  const alone = (n = 0) => () => G.foes.filter(e => !e.dead).length <= n && !G.says.some(q => q.hold);

  /* ───────── 함께 달리는 아군 ───────── */
  function mate(x, y, i) { const s = town(), e = person(ALLY[i % 3], x, y, { w: i % 3 === 1 ? 'hwando' : 'spear', i, cd: rnd(1), stay: true, r: 12, ang: -.4 }); s.mates.push(e); return e; }
  function company(dt) {
    const s = town(); for (const m of s.mates) {
      m.cd -= dt; if (m.hitT > 0 && (m.hitT -= dt) <= 0) m.st = ''; m.pose = armOf(m.w, m.st); if (!m.go) continue; let t = null, d = 460; for (const e of G.foes) { if (e.dead || e.isBoss) continue; const q = dist(e, m); if (q < d) { d = q; t = e; } }
      const n = m.i, g = t && !P.dead ? { x: t.x + Math.cos(n * 1.9) * 40, y: t.y + Math.sin(n * 1.9) * 34 } : { x: P.x - 60 - (n % 3) * 42 + Math.sin(n) * 20, y: P.y + ((n % 4) - 1.5) * 62 }, q = dist(m, g), near = t ? 26 : 34; m.run = q > near + (m.run ? 0 : 26); m.ang += angDiff(t ? angTo(m, t) : m.run ? angTo(m, g) : P.ang, m.ang) * Math.min(1, dt * 9);
      if (m.run) { const a = angTo(m, g), v = Math.min(t ? 215 : 265, q * 4) * dt; m.x += Math.cos(a) * v; m.y += Math.sin(a) * v; } for (const o of s.mates) if (o !== m) { const z = dist(o, m); if (z < 30 && z > 0) { m.x += (m.x - o.x) / z * (30 - z) * .2; m.y += (m.y - o.y) / z * (30 - z) * .2; } } for (const c of G.covers) { const z = dist(m, c), k = 12 + c.r * .8; if (z < k && z > 0) { m.x = c.x + (m.x - c.x) / z * k; m.y = c.y + (m.y - c.y) / z * k; } }
      if (t && dist(m, t) < 78 && m.cd <= 0 && s.fight) { m.cd = rnd(1, 1.8); m.st = 'hit'; m.hitT = .2; t.hp -= 3; t.flash = .06; t.ha = angTo(m, t); World.blood(t.x, t.y, t.ha, 2); if (rnd() < .5) Din.clash(.8); if (t.hp <= 0) killFoe(t); }
    }
  }

  /* 조작하는 사람을 바꾼다: 차림, 무기, 몸에 밴 것 */
  function become(look, arms, perks = []) { const { x, y, ang } = P; G.loadout = arms; G.perks = perks; applyPerks(); makePlayer(); Object.assign(P, { x, y, ang, bare: false }); town().look = look; G.said = {}; }
  const HEIR = ['scar', 'callus'], HERO = ['scar', 'callus', 'shoulder', 'breath'];
  const bow = () => { G.says = []; for (const e of G.foes) Object.assign(e, { cue: null, tell: 0, peril: 0, aim: 0, gen: null, wait: .4, dash: null, hop: null, attacking: false, lock: false, flash: 0, pose: '', mode: 'hold', stag: 0, flinch: 0, counter: 0, gather: 0, kneel: false }); };

  /* ───────── 1. 습격 ─────────
     mark: 0 처음부터, 1 조작 배우기부터, 2 싸움부터, 3 돌격장부터 */
  const RAID = [['spear', 'spear'], ['spear'], ['gun', 'sword', 'spear']];
  BOSS.iwa = { // 마을을 치러 온 돌격장. 무겁고 느리다. 적장(겐조)을 만나기 전에 금빛과 붉은빛을 다시 익히는 자리다
    form: [{ near: ['heave', 'twice', 'sweep', 'heave'], far: ['quake', 'bull'], chase: ['bull', 'quake'], rest: 1, sore: 16, link: 0 }],
    *heave(e) { yield* close(e, 145); yield* strike(e, { lead: .8, arc: 2.3, range: 118, dmg: 14, step: 110 }); yield .4; }, // 크게 젖혔다 한 번
    *twice(e) { yield* close(e, 140); yield* string(e, [{ lead: .76 }, { lead: .62 }], { dmg: 11, arc: 2.2, range: 112 }); yield .45; }, // 오른쪽 왼쪽
    *sweep(e) { yield* close(e, 135); yield* sweepRed(e, { r: 158, T: .8, dmg: 16 }); yield .45; }, // 둘레를 쓴다
    *quake(e) { yield* leapAt(e, { r: 118, dmg: 15, rings: 1, rec: .35 }); }, // 뛰어 내려찍고 고리 하나
    *bull(e) { yield* ram(e, { T: .8, len: 420, dmg: 14 }); yield .5; }, // 들이받기
    *answer(e) { yield* back(e, 180); yield* this.heave(e); }
  };
  const IWA = { key: 'iwa', name: '이와마루', alias: '선봉 돌격장', hp: 380, posture: 150, look: { robe: '#4d3348', trim: '#d08a34', hat: 'kabuto', armor: 1, beard: 3, scale: 1.42, legs: '#3a2838', shoe: '#241a2a' }, weapon: 'mace', shout: '낫 한 자루로 버티는 놈이 있다고?', talk: { bull: '비켜라!', quake: '으라차!', sweep: '한꺼번에 쓸어 주마!' } };
  function chief(o, x, y) { const h = o.hp * lv().hp, e = G.boss = baseFoe({ isBoss: true, key: o.key, name: o.name, alias: o.alias, x, y, r: o.look.horse ? 34 : 26, hp: h, hpMax: h, postMax: o.posture * lv().post, speed: o.speed || 135, dmg: o.dmg || 14, herd: o.herd, look: o.look, weapon: o.weapon, phase: 1, lives: BOSS[o.key].form.length, livesMax: BOSS[o.key].form.length, own: o, sore: 0, spawn: 0, gimAt: o.gim ? GIM_FIRST : 1e9, talk: o.talk }); G.foes.push(e); G.intro = 2.2; Sound.music = 3; Sound.play('gong'); UI.shout(o.name, o.alias, 2.2); window.say(e, o.shout, 2.2, .3); return e; }

  /* ───────── 조작 배우기 ─────────
     익히기 전에는 적이 덤비지 않는다(e.meek). 처음 한 번은 눌러야 할 순간에 시간이 멈추고 단추를 알려 준다.
     오래 누르지 않아도 막히지 않게, 15초가 지나면 다치지 않고 흘려보낸다 */
  const STAY = 15;
  function halt(s, key, label, tip) { K.furl(); if (tip) hint(tip); s.halt = { key, label, t: 0 }; s.still = true; to(s, 'zoom', .86, .16); Object.assign(P, { parryCd: 0, whiff: 0, rolls: 0, rollT: 0, st: Math.max(P.st, 60) }); }
  function unhalt(s, ok) { if (!ok) P.inv = .7; else if (P.dodgeT <= 0) { s.lag = .05; s.stick = .35; } /* 달리던 발을 잠깐 붙들어, 제때 누른 것이 빗나가지 않게 한다 */ s.halt = null; s.still = false; to(s, 'zoom', 1, .4); }
  /* 멈춰 있는 동안 done 을 기다린다. 멈춰 있으면 true */
  const halted = (s, dt, done) => { if (!s.halt) { if (s.stick > 0 && (s.stick -= dt) <= 0) s.lag = 1; return false; } const ok = done(); if (ok || (s.halt.t += dt) > STAY) unhalt(s, ok); return true; };
  /* 가르치는 적은 옆에서 온다. 위에서 오면 족자에 가린다. 집 뒤에 갇히지 않게 길이 트인 자리를 고른다 */
  function beside(role) {
    const r = ROLES[role].r || 17, s = P.x < W / 2 ? 1 : -1; for (const d of [540, 460, 380, 300]) for (const a of [0, .3, -.3, .6, .9, 1.2, 1.6, 2, 2.4, 3.1]) { const o = { x: P.x + Math.cos(a) * d * s, y: P.y + Math.sin(a) * d }; if (o.x < r + 10 || o.y < r + 22 || o.x > W - r - 10 || o.y > H - r - 10 || G.covers.some(c => dist(c, o) < c.r + r + 8)) continue; const w = route(o, P, r, true); if (w.ok && w.length * 40 < d * 1.7) return bring(role, o.x, o.y); }
    return bring(role, K.GATE.x, 60);
  }
  const idle = () => P.parryT <= 0 && P.dodgeT <= 0 && P.inv <= 0 && !P.act && P.stance <= 0, sure = e => e.cue && e.cue.now && !e.cue.fake && dist(e, P) < e.cue.fan.r - 6 && Math.abs(angDiff(angTo(e, P), e.ang)) < e.cue.fan.arc / 2; // 그대로 두면 꼭 닿는 칼
  /* 걷고 벤다. 왜병은 낫을 든 아이를 얕보고 맴돌기만 한다 */
  function* learnMove(s, T) {
    const L = G.foes.slice(); let went = 0, x = P.x, y = P.y; for (const e of L) e.meek = 285;
    post(T ? '[이동: 왼쪽을 민다]' : '[이동: WASD]', T ? '[공격: 공격 단추]' : '[공격/조준: 마우스]', 99); if (L[0]) window.say(L[0], TALK.jeer, 2.4, 1);
    yield () => { if (input.x || input.y) went += Math.hypot(P.x - x, P.y - y); x = P.x; y = P.y; return went > 150 || L.some(e => e.dead); };
    hint(T ? '다가가서 공격 단추로 벤다' : '다가가서 마우스 왼쪽 단추로 벤다'); yield () => { const a = L.filter(e => !e.dead); a.forEach((e, i) => e.meek = i ? 190 : 96); return !a.length; }; quiet(); K.furl();
  }
  /* 금빛을 쳐낸다. 쳐낼 때까지 한 놈씩만 온다 */
  function* learnParry(s, T) {
    const had = G.run.parry; let e = null, n = 0, t = 1.4, late = 0; post(T ? '[패링: 패링 단추]' : '[패링: 우클릭]', '금빛 고리가 번쩍이는 순간 쳐낸다', 99);
    yield dt => {
      if (halted(s, dt, () => P.parryT > 0)) return false; if (G.run.parry > had || (late += dt) > 50) return true; // 끝내 달아나기만 하면 그냥 넘어간다
      if (!e || e.dead) { if (n > 3) return true; if ((t -= dt) <= 0) { e = beside('sword'); e.noFl = 1e9; t = .8; n++; } return false; }
      if (sure(e) && idle()) halt(s, T ? '패링' : '우클릭', '지금 쳐낸다', `금빛 고리가 하얗게 번쩍일 때 ${T ? '패링 단추를 누른다' : '마우스 오른쪽 단추를 누른다'}`); return false;
    }; if (e) e.noFl = 0; s.stick = 0; s.lag = 1; K.furl(); yield .8; quiet();
  }
  /* 붉은 것은 구른다. 갑옷 입은 놈이 땅만 내려친다 */
  function* learnDodge(s, T) {
    let e = null, z = null, n = 0, t = 1.2, ok = false; post(T ? '[회피: 회피 단추]' : '[회피: E / 스페이스]', '붉은 것은 피한다. 연달아 두 번까지 구른다', 99);
    yield dt => {
      if (halted(s, dt, () => P.dodgeT > 0)) return false; if (!e) { if ((t -= dt) <= 0) { e = beside('heavy'); e.slam = 1; e.hp = e.hpMax *= .5; } return false; } if (e.dead) return true;
      const q = G.zones.find(o => o.src === e && !o.fired); if (q && q !== z) n++; z = q; if (!z) return ok || n > 3; if (P.dodgeT > 0) ok = true;
      if (!ok && z.T - z.t < .2 && dist(P, z) < z.r + P.r && idle()) halt(s, T ? '회피' : 'E', '붉은 땅에서 구른다', `붉은 땅은 쳐낼 수 없다. ${T ? '회피 단추로' : 'E 나 스페이스로'} 구른다`); return false;
    }; if (e) e.slam = 0; K.furl(); yield .8; quiet();
  }
  /* 환도의 숨. 처음 금빛이 번쩍일 때 멈춰 Q 를 알려 준다. 쳐내거나 굴러도 그냥 지나간다 */
  function* learnSkill(s, T) {
    let n = 0, used = false, t = 0; P.will = 100; for (const e of G.foes) e.meek = 230; post(T ? '[필살기: 스킬 단추]' : '[필살기: Q]', '숨을 멈추고, 1초 안에 받아치면 벤다', 99);
    yield dt => {
      if (P.stance > 0) used = true; if (halted(s, dt, () => P.stance > 0 || P.parryT > 0 || P.dodgeT > 0)) return false; if (used && P.stance <= 0 && !G.skill) return true; t += dt; if (t > 3.4 || used) for (const e of G.foes) e.meek = 0; // 족자를 읽을 동안은 거리를 둔다
      if (s.down || !G.foes.length || t > 26) return true; if (P.will < 100 && !used) return true; if (n < 2 && !used && idle() && G.foes.some(sure)) { n++; halt(s, T ? '스킬' : 'Q', '숨을 멈춘다', `${T ? '스킬 단추를' : 'Q 를'} 누르고 1초 안에 적의 칼이 닿으면, 시간이 멈추고 되받아 벤다`); } return false;
    }; for (const e of G.foes) e.meek = 0; s.stick = 0; s.lag = 1; K.furl(); if (!s.down) hint(`투지가 가득 찰 때마다 ${T ? '스킬 단추로' : 'Q 로'} 숨을 멈출 수 있다`, 6);
  }

  function* raid() {
    let s = town(); const T = input.touch, { STUMP, GATE } = K; if (!s || s.id !== 'village') { K.blank(); s = K.raise(); s.red = 1; P.x = STUMP.x + 46; P.y = STUMP.y + 44; P.ang = -.4; V.black = 1; to(V, 'black', 0, 1); Din.lay('dread', .14, 1); } s.sickle = false; s.goal = null; s.spots = []; P.bare = false; G.loadout = ['nat']; s.tick = guide; s.hold = true; soon(s, 'roadground', roadSoil(), []);
    if (!K.mark) {
      // 낫을 쥔 순간 다시 종이 울리고, 온 하늘이 붉어진다
      s.loud = 1; s.bell = 40; s.bellT = 0; V.jolt = .02; shake(9); to(s, 'red', 1, 2.6); to(V, 'bars', 1, .6); to(V, 'drum', .95, 2); Din.lay('dread', .16, 2); Din.cry(.5); yield 1; Din.cry(.45);
      for (const [x, y, u, v, L] of [[1010, 120, -200, 520, 0], [1230, 300, W + 220, 780, 1], [760, 210, -220, 380, 2]]) { const e = person(FLEE[L], x, y, { spd: 250 }); e.goal = () => ({ x: u, y: v, r: 40 }); e.done = () => gone(s, e); } // 달아나는 사람들
      s.eye = { x: GATE.x - 60, y: 130, k: 0, f: 6 }; to(s.eye, 'k', 1, 1); yield .7; const R = RAID[0].map((r, i) => { const e = person(Object.assign({}, foeLook(), { scale: 1 }), GATE.x - 26 + i * 56, -60 - i * 50, { w: ROLES[r].weapon, spd: 300, stay: true }); e.role = r; e.goal = () => ({ x: P.x + 250, y: P.y - 90 + i * 110, r: 16 }); return e; }); Din.roar(.7); yield 1.5;
      to(s.eye, 'k', 0, 1.1); s.face = -.35; yield .5; yield* say('me', TALK.sickle, { after: .1 }); to(V, 'bars', 0, .7); for (const e of R) { gone(s, e); Object.assign(bring(e.role, e.x, e.y), { ang: e.ang, meek: 285 }); }
    } else yield .6;
    V.drum = 0; Din.lay('dread', .05, 2); s.bell = 0; for (const o of s.objs) if (!o.gone) o.hit(rnd(TAU)); /* 몰려온 발에 볏단이 짓밟힌다. 서 있으면 적을 가린다 */ const box = CHAPTER[0].scroll, m = K.mark;
    if (m < 3) { if (m < 2 && !G.foes.length) swarmGate(RAID[0]); fight(true); Sound.music = 2; if (!m) post(box[0], box[1], 3); if (m > 1) P.hp = P.s.hpMax; }
    if (m < 2) { K.mark = 1; yield* learnMove(s, T); yield .8; yield* learnParry(s, T); swarmGate(RAID[1]); yield alone(); yield 1; heal(22); yield* learnDodge(s, T); yield alone(); yield 1; heal(40); }
    if (m < 3) { K.mark = 2; swarmGate(muster(RAID[2])); yield alone(); yield 1; heal(60); } else { fight(true); P.hp = P.s.hpMax; }
    // 돌격장. 쓰러뜨려야 다음으로 넘어간다. 내가 쓰러지면 이 자리에서 다시 일어선다
    K.mark = 3; const e = chief(IWA, clamp(P.x + (P.x < 900 ? 420 : -420), 90, W - 90), clamp(P.y - 90, 380, 800)); for (const c of G.covers) { const d = dist(e, c); if (d < c.r + 40 && d > 0) { e.x = c.x + (e.x - c.x) / d * (c.r + 44); e.y = c.y + (e.y - c.y) / d * (c.r + 44); } } s.turned = false; e.fate = () => { e.hp = 1; return s.turned = true; }; yield () => s.turned;
    yield* rescue(s, e);
  }
  const FLEE = [{ robe: '#d6cbb2', trim: '#8a7048', hat: 'band', legs: '#cfc4ac', shoe: '#8a6a44', hair: '#32263a' }, { robe: '#b9a98c', trim: '#7a5a48', hat: 'rag', legs: '#c9bda4', shoe: '#8a6a44' }, { robe: '#e0d6c0', trim: '#a05a4c', hat: 'band', beard: 3, legs: '#cfc4ac', shoe: '#8a6a44' }], gone = (s, e) => { drop(s.folk, e); drop(s.cast, e); };
  const swarmGate = list => list.forEach((r, i) => bring(r, K.GATE.x - 30 + i * 60, 30 + i * 12));
  /* 손에서 튕겨 나가 땅에 꽂히는 낫 */
  const flung = (x, y, q) => { let t = 0; return { get y() { return y + 26; }, draw(k, o, dt) { t = Math.min(1, t + dt * 1.9); const w = Pix.weapon('nat', t < 1 ? t * 15 : 2.1, 1, 1); k.c.drawImage(w.img, Math.round(k.px(x + q * 150 * t)) - w.c, Math.round(k.py(y + 26, 14 + Math.sin(t * Math.PI) * 110)) - w.c); } }; };
  /* 합을 겨룰 빈 자리. q 는 내가 서는 쪽(1 이면 오른쪽)이고, 밀려나고 넘어질 쪽을 더 넓게 비운다. 발 디딜 곳만 보면 초가집 뒤가 잡힐 수 있으므로, 앞에 선 집과 빨래의 그림이 사람을 가리는 자리도 뺀다 */
  function arena(x0, y0, q0) {
    const block = G.covers.concat(town().objs.map(o => ({ x: o.x, y: o.y, r: 30 }))), { U, KY } = World, tall = World.stage().props.filter(p => p.o && !p.sway && p.o.img.height > 26), hid = (x, y, l, r) => tall.some(p => { const X = p.x / U - p.o.ox, Y = p.y * KY / U - p.o.oy, f = y * KY / U; return p.y > y - 12 && X < (x + r) / U && X + p.o.img.width > (x - l) / U && Y < f + 6 && Y + p.o.img.height > f - 60; }); let best = null, m = 1e9; for (const q of [q0, -q0]) for (let x = 340; x <= W - 340; x += 40) for (let y = 330; y <= H - 110; y += 35) {
      const d = Math.hypot(x - x0, y - y0) + (q === q0 ? 0 : 90); if (d >= m || block.some(c => Math.abs(c.y - y) < c.r + 26 && c.x > x - (q > 0 ? 170 : 330) - c.r && c.x < x + (q > 0 ? 330 : 170) + c.r) || hid(x, y, q > 0 ? 170 : 330, q > 0 ? 330 : 170)) continue; m = d; best = { x, y, q };
    } return best || { x: clamp(x0, 340, W - 340), y: y0, q: q0 };
  }
  /* 쓰러진 줄 알았던 돌격장이 일어난다. 막고, 되받아치고, 쳐내고, 맞붙어 밀다가 끝내 힘에서 진다 */
  function* bout(s, e, q) {
    const me = q > 0 ? Math.PI : 0, it = q > 0 ? 0 : Math.PI, f = -q; let sd = 1;
    const pose = { guard: { pose: 'guard', off: 1.25 * f, lift: .5, reach: 4, k: 34 }, wind: { pose: 'wind', off: 2.3 * f, lift: .35, reach: -3, k: 30 }, parry: { pose: 'parry', off: 1.35 * f, lift: .75, reach: 8, k: 60 }, stag: { pose: 'stag', i: 0, off: 1.1 * f, lift: -.7, k: 16 } };
    const slide = (o, d, T = .2) => to(o, 'x', o.x + d, T), meet = (v, snd) => { const x = (P.x + e.x) / 2, y = P.y; sparks(x, y - 12, '#ffd98a', 12 * v | 0, 340); sparks(x, y - 12, '#ffffff', 7 * v | 0, 220); G.fx.push(snd === 'parry' ? { k: 'parry', x, y: y - 14, a: it, w: 'nat', t: 0, T: .3 } : { k: 'ring', x, y: y - 6, t: 0, T: .22, c: '#ffe9b8', s: 46 + 26 * v }); G.freeze = .05 + .04 * v; shake(7 * v); kick(it, 12 * v); Sound.play(snd); World.dust(x, y, 3, 70); };
    const his = function* (w) { e.sd = sd *= -1; e.pose = 'wind'; yield w; e.pose = 'hit'; slide(e, q * 24, .1); G.fx.push({ k: 'slash', x: e.x, y: e.y - 18, a: it, arc: 2.2, s: 116, t: 0, T: .18, c: '#ffd98a', d: sd }); Sound.play('heavy'); yield .07; };
    const mine = function* (w, d, big) { s.pose = pose.wind; yield w; s.pose = { pose: 'hit', off: -1.7 * d, lift: 0, reach: 7, k: 90 }; slide(P, -q * 26, .1); G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a: me, arc: 2, s: big ? 104 : 84, t: 0, T: .16, c: '#fff', d, n: big ? 2 : 0, cnt: !!big, w: 'nat' }); Sound.play(big ? 'swing3' : 'swing'); yield .07; };
    // 무릎을 꿇었다가 일어선다
    e.kneel = true; e.ang = it; s.face = me; s.pose = pose.stag; Din.breath(.3, .3); yield 1.7; s.pose = pose.guard; yield* say('iwa', TALK.first, { on: e, after: .1 }); e.kneel = false; World.dust(e.x, e.y, 10, 110); shake(8); Sound.play('heavy'); Sound.music = 3; yield .45;
    yield* his(.5); s.pose = pose.guard; meet(1.2, 'clang'); slide(P, q * 34, .24); yield .3; e.pose = ''; // 막는다
    yield* mine(.14, 1); e.pose = 'guard'; meet(.8, 'guard'); slide(e, -q * 20); yield .2; yield* mine(.08, -1); meet(.9, 'guard'); slide(e, -q * 22); yield .26; // 되받아친다
    yield* his(.32); s.pose = pose.parry; meet(1.5, 'parry'); e.pose = 'rebound'; slide(e, -q * 34); slide(P, q * 12); yield .32; // 쳐낸다
    yield* mine(.06, 1, true); slide(P, -q * 22, .1); e.flash = .1; to(e, 'flash', 0, .12); sparks(e.x, e.y - 24, '#ffe6a8', 16, 300); Sound.play('crush'); G.freeze = .1; shake(10); slide(e, -q * 26); yield .5; e.pose = ''; s.pose = pose.guard; yield .3;
    // 맞붙는다. 조금씩 밀린다
    to(s, 'zoom', .56, .9); yield* his(.36); s.pose = pose.guard; meet(1.6, 'clang'); e.pose = 'guard'; to(e, 'x', P.x - q * 46, .1); yield .12; let t = 0, n = 0; Din.breath(.1, .34);
    yield dt => { t += dt; P.x += q * 24 * dt; e.x = P.x - q * 46 + rnd(-1.2, 1.2); if ((n -= dt) <= 0) { n = rnd(.06, .16); sparks((P.x + e.x) / 2, P.y - 14, rnd() < .5 ? '#ffffff' : '#ffc46a', 3, 190); if (rnd() < .4) Sound.play('guard'); shake(2.5); } return t > 1.5; };
    e.pose = 'hit'; meet(1.3, 'crush'); s.pose = pose.stag; slide(P, q * 54, .26); World.dust(P.x, P.y, 7, 100); yield .34; to(s, 'zoom', .72, .4);
  }
  /* 꺾이는 순간: 합을 겨루다 넘어지고, 멈추고, 흰 섬광이 가로지른다 */
  function* rescue(s, e) {
    fight(false); quiet(); Sound.music = 0; bow(); G.items = []; const at = arena((P.x + e.x) / 2, P.y, P.x > e.x ? 1 : -1), q = at.q; V.white = 1; to(V, 'white', 0, .7); to(V, 'bars', 1, .4); shake(12); Sound.play('break');
    P.x = at.x + q * 52; P.y = at.y; e.x = at.x - q * 52; e.y = at.y - 2; s.eye = { x: at.x + q * 30, y: at.y - 20, k: 1, f: 14 }; to(s, 'zoom', .68, 1.2); yield* bout(s, e, q);
    e.pose = 'wind'; to(e, 'x', P.x - q * 78, .3); World.dust(e.x, e.y, 8, 90); yield .36;
    e.pose = 'hit'; Sound.music = 0; Sound.play('crushbig'); shake(18); V.white = .55; to(V, 'white', 0, .25); World.dust(P.x, P.y, 12, 130); s.pose = { pose: 'stag', i: 0, rot: 0 }; P.bare = true; s.cast.push(flung(P.x, P.y, q)); to(s.pose, 'rot', q * 1.35, .28); to(P, 'x', P.x + q * 92, .34); to(s.eye, 'x', P.x + q * 26, .4); yield .5; World.dust(P.x, P.y, 9, 90); shake(6); e.pose = ''; yield .35;
    to(e, 'x', P.x - q * 92, .4); yield .3; e.pose = 'wind'; to(s, 'zoom', .66, .5); yield .5;
    // 흑백으로 멈춘다. 쇳소리 하나만 남는다
    s.grey = 1; s.still = true; V.vig = 0; to(s, 'vig', 1.1, .3); Din.lay('dread', 0, .1); V.war = 0; Din.ring(); yield 1.55;
    const m = s.man = person(LOOK.man, P.x - q * 46, P.y + 3, { w: 'hwando', ang: q > 0 ? Math.PI : 0, stay: true, spd: 205, r: 12 }); m.pose = { pose: 'hit', off: -1.7, lift: 0, reach: 6, snap: true }; s.still = false; V.white = 1; to(V, 'white', 0, .8); G.fx.push({ k: 'final', x: e.x, y: e.y - 10, a: q > 0 ? 2.8 : .34, r: 460, t: 0, T: .45 }); Sound.play('sfinal'); shake(16);
    G.boss = null; G.foes = []; s.war = false; G.fx.push({ k: 'fall', x: e.x, y: e.y, t: 0, T: 2.2, look: e.look, ang: e.ang, ka: q > 0 ? Math.PI : 0, kick: 54 }); yield .5; m.pose = { pose: 'hit', off: -1.7, lift: 0, reach: 6 }; yield 1.2; to(s, 'grey', 0, 1.4); to(s, 'vig', 0, 1.6); Din.lay('dread', .05, 3); yield 1.1; m.pose = { off: .9, lift: -.7 }; to(s, 'zoom', .8, 2); yield .9;
    m.ang = angTo(m, P); yield .5; yield* say('man', TALK.rise, { on: m }); to(s.pose, 'rot', 0, .5); World.dust(P.x, P.y, 4, 50); yield .6; s.pose = null; yield .3; yield* say('man', TALK.follow, { on: m, after: .1 });
    to(s, 'zoom', 1, 1.4); m.pose = null; const out = P.x < W / 2 ? { x: P.x + 900, y: 690 } : { x: W + 260, y: 690 }; m.goal = () => Object.assign({ r: 20 }, out); s.eye = null; s.face = null; s.lead = m; yield 2.6; to(V, 'black', 1, 1.1); yield 1.3; s.lead = null;
  }

  /* ───────── 2. 사내와 걷는 길 ─────────
     마을에서 전장까지 이어지는 봄길. 나는 사내의 뒤를 내내 따라 걷는다. 하는 말은 TALK.walk1, meal, walk2 에서 고친다 */
  const ROAD = { w: 6400, h: 440 }, roadY = x => 176 + Math.sin(x * .0017) * 22 + Math.sin(x * .0046 + 1) * 8;
  function* roadSoil(W = ROAD.w, H = ROAD.h, MX = World.MX, MY = World.MY) {
    const U = World.U, KY = World.KY, w = Math.ceil((W + MX * 2) / U), h = Math.ceil((H + MY * 2) * KY / U), b = new Buf(w, h), d = b.d, E = ramp('#d6b283', .7), G4 = [C('#5f8a5a'), C('#75a062'), C('#8cb56c'), C('#b9d684')], B4 = [C('#6d8a48'), C('#8ea655'), C('#a9ba62'), C('#c9cf7c')], dk = C('#8a6650'), wet = C('#7fa6b4'), r = rng(514);
    for (let y = 0; y < h; y++) { if (y % 4 === 3) yield; for (let x = 0; x < w; x++) {
      const X = x * U - MX, Y = y * U / KY - MY, n = tile(x * .9 | 0, y * 1.2 | 0), z = hash(x >> 1, y, 5), v = Y - roadY(X), q = Math.abs(v) - 50 + (n - .5) * 34 + (z - .5) * 10; let c;
      if (q < 0) c = E[Math.abs(Math.abs(v) - 17) < 4 + n * 3 ? 1 : q > -7 ? 1 : n + z * .2 < .4 ? 1 : n > .74 ? 3 : 2]; else if (q < 8) c = z < .5 ? dk : G4[0];
      else if (v > 118 + n * 12 && hash((X + 90) / 620 | 0, 3) > .22) { const u = ((X + 90) % 620 + 620) % 620, k = (v - 118) % 34; c = u < 16 + z * 6 ? G4[1] : k < 5 ? (hash((X + 90) / 620 | 0, 8) > .5 ? wet : dk) : B4[k < 14 ? 1 : k < 26 ? 2 : 3]; if (z < .12) c = B4[0]; } // 논밭
      else c = G4[n + z * .16 < .36 ? 0 : n < .6 ? 1 : 2]; d[y * w + x] = c;
    } } yield;
    const isG = v => v === G4[0] || v === G4[1] || v === G4[2]; for (let i = 0; i < 6400; i++) { const x = r() * w | 0, y = r() * h | 0; if (!isG(b.get(x, y))) continue; b.line(x, y, x + (r() - .5) * 4, y - 2 - r() * 4, 1, G4[r() < .3 ? 3 : r() < .5 ? 2 : 0]); } for (let i = 0; i < 420; i++) { const x = r() * w | 0, y = r() * h | 0; if (isG(b.get(x, y))) { b.box(x, y, 2, 2, C(['#ffffff', '#ffd98a', '#f0a9c4'][r() * 3 | 0])); b.set(x + 1, y + 2, G4[0]); } } return b.canvas();
  }
  const roadGround = () => Pix.land('roadground', () => Pix.finish(roadSoil()));
  /* 다음 장면의 땅과 하늘을 조금씩 미리 그려 둔다 */
  const soon = (s, key, g, days) => { if (s.soon === key) return; s.soon = key; const L = s.warm = s.warm || []; for (const f of [Pix.landAhead(key, g), ...days.map(d => Pix.backAhead(d))]) { const job = () => { if (!f()) L.push(job); }; L.unshift(job); } };
  const cairn = () => memo('cairn', () => { const b = new Buf(46, 44), R = ramp('#94877c'), r = rng(5); for (let j = 0; j < 6; j++) for (let i = 0; i < 6 - j; i++) { const x = 23 + (i - (5 - j) / 2) * 6.6 + (r() - .5) * 2, y = 38 - j * 5.6; b.ell(x, y, 4.2, 3.2, R[1]); b.ell(x - .6, y - 1, 2.8, 1.8, R[2 + (r() * 2 | 0)]); } b.line(23, 9, 23, 3, 1, C('#8a5f4a')); b.box(23, 3, 6, 2, C('#c8313c')); b.box(23, 6, 5, 2, C('#f0e6d0')); b.outline(INK); return spr(b, 23, 40); });
  function roadFar(k, hz) { const s = town(), c = k.c; if (s.big) lonetree(k, hz, s); if (s.fume > .02) { c.globalAlpha = s.fume; smoke(k, hz); c.globalAlpha = 1; } }
  /* 들판 너머 먼 언덕에 선 큰 나무. 땅보다 먼저 그려 밑동이 땅 뒤에 묻힌다. 뒤의 산과 한 몸으로 아주 천천히 흐른다(s.drift, world.js 의 sky).
     땅에 붙이면 산 앞을 미끄러지고, 화면에 붙이면 두 사람을 따라온다. s.big 은 처음 보일 때의 카메라 자리 */
  const lonetree = (k, hz, s) => {
    const c = k.c, at = x => Math.floor(x / World.U * s.drift), X = Math.round(k.size[0] * .64) + at(s.big) - at(World.cam.x), o = Pix.tree(23, '#5b7a5a', '#6a4a48', .66);
    for (const [w, h, col] of [[88, 10, '#54705a'], [70, 7, '#648163']]) { c.fillStyle = col; for (let v = 0; v < h; v++) { const q = Math.round(w * Math.sqrt(1 - ((h - 1 - v) / h) ** 2 * .98)); c.fillRect(X - q, hz - h + v + 1, q * 2, 1); } } // 언덕
    c.drawImage(o.img, X - o.ox, hz - 4 - o.oy);
  };
  function road(x) {
    const s = put({ id: 'road', w: ROAD.w, h: ROAD.h, day: 6, dusk: 7, wx: 0, red: 0, mix: .3, ground: roadGround, far: roadFar, fume: 0 }, x, roadY(x)); G.covers = [];
    s.dress = add => {
      const L = ['#6f9a58', '#5b8a63', '#86a85a', '#4f8068'], F = ['#e7a9c0', '#f3c6d3']; for (let i = 0; i < 96; i++) { const p = hash(i, 3); if (i > 49 && i < 86) continue; /* 큰 나무가 보이는 들은 틔워 둔다 */ add(Pix.tree(i % 5 + 20, p < .24 ? F[i % 2] : L[i % 4], '#7a5244', .42 + hash(i, 2) * .22), -260 + i * 74 + hash(i, 1) * 46, -178 + hash(i, 4) * 46); }
      for (let i = 0; i < 17; i++) if (i < 9 || i > 14) add(Pix.tree(i % 5 + 20, i % 3 ? F[i % 2] : L[i % 4], '#7a5244', 1 + hash(i, 5) * .3), 210 + i * 384 + hash(i, 6) * 120, roadY(210 + i * 384) - 96 - hash(i, 7) * 40); // 길가의 꽃나무
      for (const [x, i] of [[760, 0], [1900, 1], [3300, 0]]) add(Scene.cottage(i, i), x, -34); for (const x of [1180, 2580, 4080, 5340]) { add(cairn(), x, roadY(x) - 74); for (let i = 0; i < 3; i++) add(Pix.sotdae(i), x + 62 + i * 30, roadY(x) - 82 - i % 2 * 10); } for (const x of [560, 980, 2140, 3020, 3560, 4420]) add(Scene.lowWall(x % 5), x, roadY(x) - 78); for (const [x, i] of [[1500, 0], [1566, 1], [3800, 2], [2860, 1]]) add(Scene.sheaf(i, 0), x, roadY(x) + 98);
      for (const x of [4960, 5560]) add(cart(), x, roadY(x) + 84); for (const [x, i] of [[5200, 0], [5480, 1], [5700, 0], [5900, 1]]) add(i ? broken(x % 7) : lost('#3f64a8', i), x, roadY(x) + 92); for (let i = 0; i < 190; i++) { const x = hash(i, 8) * W, y = hash(i, 9) * (H + 160) - 130; if (Math.abs(y - roadY(x)) > 74) add(Pix.tuft(i % 7, i % 3 ? '#75a062' : '#b9d684'), x, y, { sway: 0 }); }
    }; return s;
  }
  /* 손에 든 주먹밥. o 는 들고 있는 사람 */
  const riceball = o => ({ of: o, get y() { return this.of.y + 1; }, draw(k) { const e = this.of, f = Math.cos(e.ang) < 0 ? -1 : 1, X = Math.round(k.px(e.x)) + f * 8, Y = Math.round(k.py(e.y)) - 12, c = k.c; for (const [z, col] of [[1, '#1c1026'], [0, '#fff8ea']]) { c.fillStyle = col; for (let v = 0; v < 5; v++) c.fillRect(X - 1 - (v >> 1) - z, Y - 2 + v - z, 3 + (v >> 1) * 2 + z * 2, 1 + z * 2); } c.fillStyle = '#d9cfba'; c.fillRect(X - 2, Y + 2, 5, 1); } });
  /* 다가가 단추로 하는 일 하나 */
  function* ask(s, x, y, h, r, label, tip, on) { let ok = false; s.goal = h ? { x, y, h } : null; hint(tip); s.spots = [{ x, y, r, label, on, act() { ok = true; } }]; yield () => ok; s.spots = []; s.goal = null; quiet(); s.hold = true; calmDown(); }
  function* walk() {
    K.blank(); V.black = 1; const s = road(360), key = input.touch ? '회피 단추' : 'E'; become(LOOK.hemp, ['nat']); P.bare = true; P.ang = 0; s.hold = true; s.face = 0; V.bars = 1;
    const m = s.man = person(LOOK.man, 450, roadY(450) - 2, { stay: true, spd: 88, r: 12 }), on = () => { m.stay = true; m.goal = () => ({ x: m.x + 260, y: roadY(m.x + 260), r: 10 }); }, talk = function* (L) { for (const [who, t] of L) yield* say(who, t, { on: who === 'man' ? m : P, after: .5 }); };
    let pt = 0, rt = 7, n = 0; s.eye = { x: 420, y: 4, k: 1, f: 99 }; s.tick = dt => {
      s.eye.x = (m.x + P.x) / 2 + 50; if ((pt -= dt) <= 0) { pt = rnd(.12, .4); World.bit(m.x + rnd(-500, 640), roadY(m.x) - rnd(40, 130), rnd(70, 170), rnd(-46, -14), rnd(8, 34), -16, ['#f7cbd9', '#ffffff', '#e7a9c0'][rnd(3) | 0], rnd(2, 3.6), 1, 5); } // 흩날리는 꽃잎
      if (s.flee !== false && (rt -= dt) <= 0 && m.goal) { rt = rnd(6, 11); const e = person(FLEE[n % 3], m.x + 880, roadY(m.x + 880) + (n % 2 ? 40 : -38), { spd: 118 + rnd(40), stay: true }), k = n++ % 2 ? 40 : -38; e.goal = () => ({ x: e.x - 300, y: roadY(e.x - 300) + k, r: 6 }); s.fled = (s.fled || []).concat(e); } if (s.fled) s.fled = s.fled.filter(e => e.x > m.x - 1000 || (gone(s, e), false)); // 반대쪽으로 피란 가는 사람들
    };
    soon(s, 'warground', plainSoil(), [8, 9]); Din.lay('wind', .045, 3); Sound.music = 6; on(); s.lead = m; to(V, 'black', 0, 1.8); yield 1.2; s.eye.f = 4; yield 1.6; yield* talk(TALK.walk1);
    // 멈춰 서서 주먹밥을 건넨다
    yield .8; m.goal = null; m.stay = false; yield .7; const rice = riceball(m); s.cast.push(rice); yield* talk(TALK.meal1); s.lead = null; s.hold = false; s.face = null; yield* ask(s, m.x, m.y, 0, 150, '주먹밥을 받는다', `${key} 로 주먹밥을 받는다`); Sound.play('ui'); rice.of = P; s.face = angTo(P, m); yield .6; yield* talk(TALK.meal2);
    yield .3; Din.go(S => { for (let i = 0; i < 5; i++) S.tone(120 + Math.random() * 60, 70, .12, .2, 'sine', i * .11, .1); }); yield* say('note', TALK.growl, { after: .5 }); yield* talk(TALK.meal3); s.face = null; on(); s.lead = m; yield 2.2; drop(s.cast, rice);
    // 다시 걷는다. 들판 끝에 큰 나무가 보인다. 하늘이 넓게 보이도록 눈길을 올리고 걸음을 늦춘다
    yield* talk(TALK.walk2); to(V, 'black', 1, .8); yield 1; m.x = 4010; m.y = roadY(4010) - 2; P.x = 3950; P.y = roadY(3950); m.path = s.way = null; Object.assign(s.eye, { x: 4030, y: -68, f: 99 }); s.big = 4030; s.drift = .02; V.bars = .3; m.spd = 72; yield .25; s.eye.f = 4; to(V, 'black', 0, 1.1); yield 1.3; yield* talk(TALK.walk3); yield 1;
    // 멀리서 싸우는 소리가 넘어온다
    s.flee = false; Sound.music = 0; Din.lay('wind', .02, 1); Din.lay('war', .3, 3); V.war = .3; Din.drum(.7); shake(4); to(V, 'bars', 1, 1.5); to(s.eye, 'y', -36, 1.5); to(s, 'fume', 1, 3); to(s, 'mix', .8, 5); m.goal = null; yield 1; Din.roar(.35); yield .5; yield* talk(TALK.near1); m.stay = false; yield .3; yield* talk(TALK.near2); m.spd = 215; on(); to(s.eye, 'y', 0, 2); V.war = .6; Din.lay('war', .5, 2); yield 1.5; to(V, 'black', 1, 1.2); yield 1.5; s.lead = null;
  }

  /* ───────── 3. 사내의 전장 ─────────
     싸우면서 주고받는 말은 WORDS 의 차례대로 나온다. [대사, 앞의 말이 끝나고 쉬는 시간, 말하는 이(없으면 사내)]
     소년은 내내 등 뒤를 지키고(squire), 마지막 물결 끝에 위기(peril), 최후의 Q(lastCut), 작별(farewell)로 이어진다 */
  const STAND = [['spear', 'sword', 'spear'], ['sword', 'spear', 'sword', 'gun', 'spear'], ['sword', 'spear', 'heavy', 'gun', 'sword', 'spear', 'sword']];
  const WORDS = [[['many', 1.2], ['guard', 1.2, 'me']], [['son', .8], ['take', .8, 'me'], ['fish', .7]], [['drink', .8], ['serve', .8, 'me'], ['winded', 3]], [['endless', .6], ['arm', 1.6], ['rest', .7, 'me'], ['stay', .7]]];
  /* 배경에서 싸우는 자리. 가운데 싸움터(FALL 둘레)는 비워 둔다 */
  const crowd = (n, keep) => { const s = town(); for (let i = 0, k = 0; i < 260 && k < n; i++) { const t = hash(i, 61), x = 700 + t * 1900, y = 1290 - t * 800 + (hash(i, 62) - .5) * 1000; if (y < 60 || y > H - 190 || Math.hypot(x - FALL.x + 60, (y - FALL.y) * 1.2) < keep || G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r + 46) || s.pairs.some(p => Math.hypot(p.x - x, p.y - y) < 92)) continue; pair(x, y, k++); } };
  /* 지쳐 가는 몸. tire 가 오를수록 숨이 가빠지고, 걸음이 무거워지고, 피가 떨어진다. 마지막 물결에서는 상처가 아물지 않고 체력이 서서히 준다 */
  function weary(s) { let b = 3, d = 0; s.tire = 0; s.lag = 1; s.more = dt => { const u = s.tire; if (u <= 0) return; s.lag = (s.bent ? .3 : 1) * (1 - .3 * u); if ((b -= dt) <= 0) { b = 6 - 3.4 * u; Din.breath(0, .1 + .2 * u); for (let i = 0; i < 4; i++) World.bit(P.x + Math.cos(P.ang) * 12, P.y + 2, 40, Math.cos(P.ang) * rnd(16, 40), rnd(-6, 6), rnd(6, 22), '#e6ecf4', rnd(.4, .8), 1, -10); } if (u > .6 && (d -= dt) <= 0) { d = rnd(.7, 1.5); World.blood(P.x, P.y, rnd(TAU), 1); } if (s.last && !P.dead) { G.items = []; P.hp = Math.max(P.s.hpMax * .12, Math.min(P.hp, P.hp - P.s.hpMax * .022 * dt)); } }; }
  /* 물결 사이에 칼을 짚고 숨을 고른다 */
  function* lean(s) { if (G.foes.length) return; s.bent = true; s.pose = { pose: 'stag', i: 0, off: .4, lift: -1.25, reach: 2 }; Din.breath(.1, .3); yield 1.2; s.bent = false; s.pose = null; }
  function* stand() {
    K.blank(); V.black = 1; const s = plain({ look: LOOK.man }, 620, 1330), T = input.touch; become(LOOK.man, ['hwando'], HERO); P.x = 620; P.y = 1330; P.ang = 2.7; s.hold = true; s.face = 2.7; V.bars = 1; crowd(44, 330);
    const kid = person(LOOK.hemp, 548, 1358, { ang: -.4, stay: true, spd: 235, r: 12 }); Din.lay('war', .5, 2); V.war = .8; s.eye = { x: 586, y: 1296, k: 1, f: 99 }; s.zoom = s.snap = .7; to(V, 'black', 0, 1.6); yield 1.9; s.eye.f = 7;
    // 낫을 돌려준다. 이제 등을 맡길 사람이 있다
    P.bare = true; const nat = { y: P.y + 1, draw(k) { const w = Pix.weapon('nat', 2.5, 1, 1); k.c.drawImage(w.img, Math.round(k.px(P.x)) - 15 - w.c, Math.round(k.py(P.y)) - 14 - w.c); } }; s.cast.push(nat); s.pose = { off: 0, lift: .1, reach: 6 }; yield* say('man', TALK.hand, { on: P, after: .1 }); s.pose = null; P.bare = false; drop(s.cast, nat); kid.w = 'nat'; kid.pose = { off: .4, lift: 1 }; Sound.play('sheath'); World.dust(kid.x, kid.y, 3, 40); yield .5; yield* say('me', TALK.duty, { on: kid }); kid.pose = null; yield* say('man', TALK.ward, { on: P }); yield* say('me', TALK.yes, { on: kid, hold: .6, after: 0 }); s.face = -.42; kid.ang = -.42; yield .5;
    // 넓게 물러난다. 두 사람이 그 한가운데로 달려 들어간다
    const f = K.wide(3); s.snap = s.zoom = f > 1 ? .8 / f : 1; to(s, 'zoom', 1, 4.6); to(s.eye, 'x', 1500, 4.4); to(s.eye, 'y', 470, 4.4); s.eye.top = 780; for (let i = 0; i < 9; i++) run(ALLY[i % 3], i % 2 ? 'spear' : 'hwando', 380 + i * 34, 1240 + i % 4 * 62, 1700 + i * 20, 760 + i % 4 * 60, 190 + i * 5); for (let i = 0; i < 12; i++) run(foeLook(), i % 3 ? 'katana' : 'spear', 2560 + i % 4 * 60, 260 + i * 26, 1500 + i % 5 * 70, 640 + i * 30, 170 + i * 5); Din.roar(1); s.lead = { x: 1210, y: 990, r: 20 }; s.aide = squire(kid); s.litter = 46; s.shell = strays(s); yield 1.6; post('길을 열어라.', '환도는 낫보다 멀리 닿고 깊이 벤다', 3.6); yield 5.8;
    to(s, 'zoom', f > 1 ? 1 / f : 1, 2.8); to(s.eye, 'x', P.x, 2.6); to(s.eye, 'y', P.y - 24, 2.6); yield 3.2; K.wide(1); s.snap = s.zoom = 1; s.lead = null; to(s.eye, 'k', 0, .5); to(V, 'bars', 0, .7); yield .5;
    // 싸움. 갈수록 많아지고 둘레가 어두워진다. 사내는 싸우면서 말을 하고, 물결이 거듭될수록 지쳐 간다
    fight(true); P.hp = P.s.hpMax; weary(s); Sound.music = 2; let up = 0; const words = i => { for (const [k, gap, who] of WORDS[i]) mutter(who || 'man', TALK[k], gap); };
    s.fell = () => { if (s.last || up++) { s.down = true; return true; } P.hp = P.s.hpMax * .55; P.inv = 1.6; G.slow = .7; V.white = .5; to(V, 'white', 0, .5); Sound.play('gong'); mutter('man', TALK.notyet, .3); return true; }; // 한 번은 버티고 일어선다
    for (const [i, list] of STAND.entries()) {
      if (s.down) break; swarm(muster(list), -.45, 1 + i * .5); if (i) for (const p of s.pairs.filter(p => dist(p, P) < 760).slice(0, i + 1)) { const b = lose(p); bring(b.w === 'spear' ? 'spear' : 'sword', b.x, b.y); } to(s, 'vig', [.6, 1.6, 2.7][i], 5); to(s, 'tire', [0, .3, .6][i], 6); if (i === 2) { Sound.music = 3; K.beat = 1.4; } words(i);
      if (!i) yield* learnSkill(s, T); yield () => s.down || G.foes.length <= (i < 2 ? 0 : 2); if (i < 2 && !s.down) { yield* lean(s); heal(16); }
    }
    let t = 0, w = 0; s.last = true; to(s, 'vig', 3.6, 12); to(s, 'tire', 1, 8); to(s, 'grey', .3, 14); K.beat = 1.05; if (!s.down) { words(3); swarm(muster(['sword', 'spear', 'sword', 'heavy', 'spear', 'sword', 'gun', 'spear']), 0, 5); yield dt => { t += dt; if ((w += dt) > 3.4 && G.foes.length < (G.level ? 9 : 6)) { w = 0; swarm(['sword', 'spear'], rnd(TAU), .6); const p = s.pairs.find(p => dist(p, P) < 820); if (p) { const b = lose(p); bring('sword', b.x, b.y); } } return s.down || t > 19; }; }
    const B = yield* peril(s, kid, T); yield* lastCut(s, kid, B); yield* farewell(s, kid, B.q);
  }
  /* 등을 지키는 소년. 내 뒤에 붙어 다니며 다가온 적에게 낫을 휘두르고, 가끔 막아 내며 밀려난다. 쓰러지지는 않는다 */
  function squire(m) {
    const s = town(); let cd = 1, held = 3, turn = P.ang + Math.PI, d = 1; return dt => {
      cd -= dt; held -= dt; if (m.hitT > 0 && (m.hitT -= dt) <= 0) m.st = ''; turn += angDiff(P.ang + Math.PI, turn) * Math.min(1, dt * 1.7); const home = { x: P.x + Math.cos(turn) * 76, y: P.y + Math.sin(turn) * 62 }; let t = null, z = 190;
      if (s.fight && !s.halt) for (const e of G.foes) { if (e.dead || e.spawn > 0 || e.meek > 0 || dist(e, home) > 230) continue; const q = dist(e, m) - (e.r || 17) + 17; if (q < z) { z = q; t = e; } }
      const go = t && cd < .3 && z > 58, away = dist(m, home); if (go) { const a = angTo(m, t), v = 245 * dt; m.goal = null; m.run = true; m.x += Math.cos(a) * v; m.y += Math.sin(a) * v; for (const c of G.covers) { const q = dist(m, c), k = 12 + c.r * .8; if (q < k && q > 0) { m.x = c.x + (m.x - c.x) / q * k; m.y = c.y + (m.y - c.y) / q * k; } } }
      else if (away > (m.goal ? 14 : 38) && !(m.hitT > 0)) { m.spd = away > 170 ? 330 : 225; m.goal = () => ({ x: home.x, y: home.y, r: 12 }); } else m.goal = null; if (t && !m.goal) m.ang += angDiff(angTo(m, t), m.ang) * Math.min(1, dt * 14); else if (!t && !m.goal) m.ang += angDiff(P.ang, m.ang) * Math.min(1, dt * 5);
      if (t && z < 66 && cd <= 0) { const a = angTo(m, t); cd = rnd(.85, 1.5); m.st = 'hit'; m.hitT = .2; m.ang = a; d = -d; G.fx.push({ k: 'slash', x: m.x, y: m.y - 16, a, arc: 1.9, s: 70, t: 0, T: .16, c: '#fff', d, n: 0, w: 'nat' }); Sound.play('swing'); t.hp -= 3; t.flash = .06; t.ha = a; World.blood(t.x, t.y, a, 2); if (t.hp <= 0) killFoe(t); }
      else if (t && z < 84 && held <= 0 && !m.st) { const a = angTo(m, t); held = rnd(4, 7); m.st = 'block'; m.hitT = .42; sparks((m.x + t.x) / 2, (m.y + t.y) / 2 - 12, '#ffd98a', 8, 240); Sound.play('guard'); to(m, 'x', m.x - Math.cos(a) * 24, .16); to(m, 'y', m.y - Math.sin(a) * 18, .16); }
      m.pose = m.st ? armOf('nat', m.st) : null; const q = dist(m, P); if (q < 34 && q > 0) { m.x += (m.x - P.x) / q * (34 - q) * .3; m.y += (m.y - P.y) / q * (34 - q) * .3; }
    };
  }
  /* 사내와 소년이 떨어져 설 빈 자리. q 는 소년이 튕겨 나가는 쪽 */
  function clearing(x0, y0, q0) {
    const bad = (x, y, r) => G.covers.some(c => Math.hypot(c.x - x, c.y - y) < c.r + r); let best = null, m = 1e9; for (let x = 420; x <= W - 420; x += 40) for (let y = 300; y <= H - 260; y += 40) { const d = Math.hypot(x - x0, y - y0); if (d >= m || bad(x, y, 44)) continue; for (const q of [q0, -q0]) { const b = { x: x + q * 262, y }; if (bad(b.x, y, 112) || !clearWay({ x, y }, b, 24)) continue; m = d; best = { x, y, q }; break; } }
    return best || { x: clamp(x0, 440, W - 440), y: clamp(y0, 300, H - 260), q: q0 };
  }
  /* 화면을 한 번에 옮긴다 */
  const cutTo = (s, x, y, z) => { s.eye = Object.assign(s.eye || {}, { x, y, k: 1, f: 99 }); World.cam.x = x; World.cam.y = y; s.zoom = s.snap = z; };
  const KNEEL = { pose: 'stag', i: 0, bend: 1 }, DROOP = { pose: 'stag', i: 0, off: .4, lift: -1.25, reach: 2 };
  /* 마지막 숨의 노란 원. 화면을 가까이 당긴 자리라 속을 비워 사내와 적이 다 보이게 한다. 바깥 원이 안쪽 원에 겹치는 순간이 쳐낼 때다 */
  function dial(c, k, D) {
    const [x, y] = K.zoomed(...World.project(P.x, P.y, 26)), r = 104 * k, R = r + 200 * k * (1 - D.p), hit = D.held > 0, on = hit && D.held * 5 % 2 < 1, arc = (q, w, s) => { c.lineWidth = w * k; c.strokeStyle = s; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); }; c.save(); c.translate(x, y); c.lineCap = 'butt';
    arc(r, 20, 'rgba(24,10,30,.42)'); arc(r, 14, 'rgba(255,196,70,.3)'); arc(r - 7 * k, 2, 'rgba(255,220,130,.9)'); arc(r + 7 * k, 2, 'rgba(255,220,130,.9)'); if (hit) { const u = D.held * .83 % 1; c.globalAlpha = 1 - u; arc(r + 70 * k * u, 5 * (1 - u) + 1, '#ffc23a'); c.globalAlpha = 1; }
    arc(R, 17, 'rgba(24,10,30,.85)'); arc(R, 10, on ? '#fff3cf' : '#ffc23a'); c.rotate(D.a); c.fillStyle = on ? '#fff3cf' : '#ffc23a'; c.strokeStyle = 'rgba(28,14,40,.85)'; c.lineWidth = 5 * k; c.beginPath(); c.moveTo(R + 12 * k, 0); c.lineTo(R + 38 * k, -17 * k); c.lineTo(R + 38 * k, 17 * k); c.closePath(); c.stroke(); c.fill(); c.restore();
  }
  /* 위기: 소년이 튕겨 나가 둘러싸이고, 돌아서던 사내는 총에 맞는다. 큰 적이 소년을 내려치는 순간 사내가 뛰어들고, 시간이 느려지며 노란 고리가 좁혀 온다.
     Q 하나가 패링이자 마지막 숨이다. 재촉하지 않는다: 고리가 띠에 닿으면 그대로 멈춰서 기다린다 */
  function* peril(s, m, T) {
    fight(false); hushGuns(s); s.fell = s.more = s.aide = null; s.lag = 1; s.last = s.bent = false; bow(); quiet(); K.furl(); Sound.music = 0; G.items = []; V.war = .5; K.beat = 0; to(s, 'grey', 0, .3); to(s, 'vig', 1.4, .5); V.bars = 1;
    const at = clearing(P.x, P.y, m.x < P.x ? -1 : 1), q = at.q, B = { x: at.x + q * 262, y: at.y, q }, back = q > 0 ? Math.PI : 0, set = (role, x, y, o) => { const e = bring(role, x, y); e.x = x; e.y = y; e.ang = angTo(e, o); return e; };
    // 번쩍이는 사이에 모두 제자리를 잡는다. 소년이 큰 칼에 튕겨 나간다
    V.white = 1; to(V, 'white', 0, .55); shake(18); Sound.play('crushbig'); G.foes = []; P.x = at.x; P.y = at.y; P.hp = P.s.hpMax * .12; s.face = back; s.pose = { pose: 'guard', off: 1.25, lift: .5, reach: 4 }; Object.assign(m, { x: at.x + q * 62, y: at.y, goal: null, path: null, w: null, st: '', hitT: 0, fade: 0, al: undefined, run: false, ang: back, pose: { pose: 'stag', i: 0, rot: 0 } });
    const big = set('heavy', at.x + q * 112, at.y - 88, B), ring = [-2.3, -1.5, -.8, .8, 1.5, 2.3].map((a, i) => { const x = B.x + q * Math.cos(a) * 112, y = B.y + 4 + Math.sin(a) * 92, e = set(i % 2 ? 'spear' : 'sword', B.x + q * Math.cos(a) * 210, B.y + Math.sin(a) * 170, B); e.to = [x, y]; return e; });
    set('sword', at.x + q * 116, at.y + 92, P); set('spear', at.x - q * 128, at.y - 58, P); set('sword', at.x - q * 136, at.y + 44, P); const guns = [[330, -36], [318, 74]].map(([x, y]) => set('gun', at.x - q * x, at.y + y, P)); for (const [x, y] of [[230, -96], [250, 30], [170, 136]]) set(x > 200 ? 'sword' : 'spear', B.x + q * x, B.y + y, B); bow(); big.pose = 'hit';
    s.eye = { x: at.x + q * 60, y: at.y - 18, k: 1, f: 99 }; cutTo(s, at.x + q * 90, at.y - 18, .62); s.eye.f = 9; to(s.eye, 'x', B.x - q * 20, .5); s.cast.push(flung(m.x, m.y, q)); to(m, 'x', B.x, .42); to(m.pose, 'rot', q * 1.35, .34); World.dust(m.x, m.y, 10, 120); yield .42; World.dust(m.x, m.y, 9, 90); Sound.play('trip'); shake(8); big.pose = ''; yield .55;
    // 칼끝이 좁혀 온다
    for (const e of ring) { to(e, 'x', e.to[0], .9); to(e, 'y', e.to[1], .9); } to(m.pose, 'rot', 0, .5); yield .5; m.pose = KNEEL; m.ang = back; Din.breath(.1, .3); K.beat = .8; yield .5; for (const e of ring) { e.pose = 'wind'; Sound.play('glint'); yield .07; } yield* say('me', TALK.cry, { on: m, hold: .7, after: .1 });
    // 사내가 돌아선다. 등 뒤에서 총이 울린다
    cutTo(s, P.x + q * 18, P.y - 22, .5); s.face = q > 0 ? 0 : Math.PI; s.pose = null; yield* say('man', TALK.child, { on: P, hold: .35, after: 0 }); to(P, 'x', P.x + q * 34, .22); World.dust(P.x, P.y, 5, 70); yield .2;
    for (let i = 0; i < 2; i++) { guns[i].flash = .08; Sound.play('shot'); P.hurt = .3; V.white = calm ? .1 : .4; to(V, 'white', 0, .2); World.blood(P.x, P.y, back + Math.PI, 7); shake(12); s.pose = Object.assign({}, DROOP, { lift: -.6 }); to(P, 'x', P.x + q * 9, .12); yield .3; }
    s.pose = Object.assign({}, DROOP, { bend: 1 }); World.dust(P.x, P.y, 6, 70); Sound.play('trip'); to(s, 'grey', .5, 1.4); to(s, 'vig', 2.6, 1.6); Din.breath(.1, .34); yield 1.2;
    // 소년 앞에 큰 적이 다가서서 무기를 치켜든다
    const it = q > 0 ? 0 : Math.PI, X1 = B.x + q * 98, arm = (off, lift, reach, pose) => { big.arm = { off: off * q, lift, reach, pose, snap: true }; }; big.x = B.x + q * 176; big.y = B.y - 3; big.ang = back; cutTo(s, B.x + q * 46, B.y - 30, .54); m.ang = it; to(big, 'x', X1, .8); for (let i = 0; i < 3; i++) { yield .26; shake(3); Din.drum(.4); World.dust(big.x, big.y, 3, 50); } let a = 0; yield dt => { a = Math.min(1, a + dt * 2.6); arm(.5 + 1.9 * a, .5 - .02 * a, -a, a > .4 ? 'wind' : 'idle'); return a >= 1; }; Sound.play('glint'); big.flash = .05; yield .06; big.flash = 0; yield .3;
    // 사내가 고개를 든다. 치켜든 것이 떨어지기 시작하는 순간 달려 나간다
    cutTo(s, P.x + q * 16, P.y - 22, .5); s.pose = { off: .9, lift: -.7 }; World.dust(P.x, P.y, 3, 40); yield* say('man', TALK.off, { on: P, hold: .6, after: 0 });
    const x0 = P.x, y0 = P.y, x1 = B.x + q * 36, y1 = B.y + 1, at2 = u => { P.x = x0 + (x1 - x0) * u; P.y = y0 + (y1 - y0) * u; }, D = s.dial = { p: 0, a: it, held: 0 }; let u = 0, gt = 0, ph = 0, ok = false, b = 0; cutTo(s, B.x - q * 70, B.y - 24, .62); s.eye.f = 7; Object.assign(s.eye, { x: B.x + q * 14 }); s.face = it; Sound.play('dodge'); World.dust(P.x, P.y, 9, 130); shake(6); Din.roar(.3); to(s, 'grey', 0, .15);
    yield dt => { u = Math.min(1, u + dt / .44); at2(.76 * u); s.pose = { pose: 'run', i: ph += dt * 20, off: -2.1 * q, lift: -.25, reach: -4, k: 40 }; if ((gt -= dt) <= 0) { gt = .05; G.fx.push({ k: 'ghost', x: P.x, y: P.y, t: 0, T: .24, ang: it }); World.dust(P.x, P.y, 2, 60); } if (u > .7) arm(2.4 - (u - .7) * 1.4, .48, -1, 'wind'); return u >= 1; };
    // 시간이 느려진다. 노란 고리가 내려오는 무기와 함께 좁혀 온다
    const sw = e => arm(1.98 - 1.7 * e, .48 + .5 * e, -1 + 5 * e, e > .25 ? 'hit' : 'wind'); s.slowmo = .08; G.fx = G.fx.filter(f => f.k !== 'ghost'); s.paint = (c, k) => dial(c, k, D); s.grey = .55; to(s, 'grey', .8, .8); to(s, 'vig', 2.4, .4); to(s, 'zoom', .54, 1.5); K.beat = 0; V.war = 0; Din.lay('war', 0, .1); Din.fog(1); Din.ring(); Sound.play('now');
    P.will = 100; UI.slots(); document.body.classList.add('war'); s.halt = { key: T ? '스킬' : 'Q', label: '쳐내고, 마지막 숨을 쉰다', t: 0 }; hint(T ? '노란 고리가 닿는 순간, 스킬 단추로 쳐내며 마지막 숨을 쉰다' : '노란 고리가 닿는 순간, Q 로 쳐내며 마지막 숨을 쉰다'); s.vow = () => { ok = true; }; let e = 0;
    yield dt => { e = Math.min(1, e + dt / (ok ? .16 : 1.7)); const z = 1 - (1 - e) ** 1.7; at2(.76 + .24 * Math.min(1, z * 1.25)); sw(z); D.p = z; if (e >= 1) D.held += dt; s.slowmo = e >= 1 ? .012 : .08 - .05 * z; s.pose = z < .55 ? { pose: 'run', i: ph += dt * 3, off: -2.1 * q, lift: -.25, reach: -4, snap: true } : { pose: 'guard', off: q * (-2.1 + 2.4 * (z - .55) / .45), lift: -.25 + 1.1 * (z - .55) / .45, reach: -4 + 11 * (z - .55) / .45, snap: true }; if ((b -= dt) <= 0) { b = e >= 1 ? 1.2 : .7; Sound.pitch = 1; Sound.play('beat'); } return ok && e >= 1; };
    // 쳐낸다. 쇳소리 하나에 둘레가 모두 밀려난다
    s.vow = s.halt = s.paint = s.dial = null; quiet(); document.body.classList.remove('war'); P.will = 0; s.slowmo = 1; s.grey = 0; to(s, 'vig', .8, .3); big.arm = null; big.pose = 'rebound'; big.flash = .14; to(big, 'flash', 0, .14); to(big, 'x', X1 + q * 24, .22); s.pose = { pose: 'parry', off: 1.35 * q, lift: .75, reach: 8, k: 70 }; const hx = (P.x + big.x) / 2, hy = P.y; G.fx.push({ k: 'parry', x: hx, y: hy - 14, a: it, w: 'hwando', t: 0, T: .34 }, { k: 'parry', x: hx, y: hy - 14, a: it + .6, w: 'hwando', t: 0, T: .26 }); sparks(hx, hy - 14, '#ffd98a', 34, 520); sparks(hx, hy - 14, '#ffffff', 22, 420); V.white = calm ? .2 : .75; to(V, 'white', 0, .3); G.freeze = .17; shake(24); kick(it + Math.PI, 30); Sound.pitch = 1; Sound.play('parry'); Sound.play('clang'); Din.go(S => { S.thump(120, 30, .4, .9); S.metal(1660, 1.6, .3, .7, .01, 6); }); World.dust(P.x, P.y, 14, 170); for (const o of ring) { o.pose = ''; to(o, 'x', o.x + (o.x - B.x) * .1, .2); to(o, 'y', o.y + (o.y - B.y) * .1, .2); }
    yield .14; s.slowmo = .2; yield .42; s.slowmo = 1; return B;
  }
  /* 마지막 숨: 멈춘 세계에서 둘레의 적을 하나도 남기지 않고 벤다. 뒤로 갈수록 빨라지고, 소년 앞에 돌아와 칼을 거두면 한꺼번에 쓰러진다 */
  function* lastCut(s, m, B) {
    const q = B.q, C = { x: (P.x + B.x) / 2, y: P.y }, pairs = s.pairs.filter(p => dist(p, C) < 700), foes = G.foes.slice(), far = foes.filter(e => dist(e, B) > 130 && dist(e, P) > 160), first = foes.filter(e => !far.includes(e) && dist(e, B) > 130), ring = foes.filter(e => dist(e, B) <= 130).sort((a, b) => (b.role === 'heavy') - (a.role === 'heavy')); far.sort((a, b) => Math.atan2(a.y - C.y, a.x - C.x) - Math.atan2(b.y - C.y, b.x - C.x));
    s.still = false; s.grey = 0; s.vig = 0; s.pose = null; Din.fog(0); const S = G.skill = { t: 0, wait: 0, look: 'still', foes, folk: [m, ...pairs.flatMap(p => [p.a, p.b])], stop: 0 }; s.more = dt => { S.t += dt; for (const e of S.foes.concat(S.folk)) if (e.flash > 0) e.flash = Math.max(0, e.flash - dt); }; P.dir = 1; s.face = q > 0 ? 0 : Math.PI;
    Sound.play('still'); shake(8); G.fx.push({ k: 'still', x: P.x, y: P.y, a: 0, t: 0, T: .2 }); to(s, 'zoom', .5, .9); to(s.eye, 'x', P.x, .7); Din.breath(0, .34); yield .85; S.look = 'cut'; Sound.play('draw'); G.fx.push({ k: 'blot', x: P.x, y: P.y, t: 0, T: .2 }); yield .1;
    const hop = (o, i, n, R = 52) => {
      const a = angTo(P, o), px = P.x, py = P.y; P.x = clamp(o.x + Math.cos(a) * R, 24, W - 24); P.y = clamp(o.y + Math.sin(a) * R, 40, H - 24); P.dir *= -1; s.face = P.ang = angTo(P, o); for (let j = 0; j < 3; j++) G.fx.push({ k: 'ghost', x: px + (P.x - px) * j / 3, y: py + (P.y - py) * j / 3, t: 0, T: .2 + j * .05, ang: P.ang });
      G.fx.push({ k: 'rush', x: px, y: py, tx: P.x, ty: P.y, t: 0, T: .1 }, { k: 'mark', x: o.x, y: o.y, a, sc: 1, pil: i % 4 === 0, t: 0, T: .22 }); if (i < 9 || i % 3 === 0) G.fx.push({ k: 'bslash', x: (P.x + o.x) / 2, y: (P.y + o.y) / 2 - 16, a: P.ang, s: 104 + Math.min(i, 8) * 7, arc: rnd(2.8, 3.7), d: P.dir, tilt: [rnd(-.7, .7), rnd(-.5, .5)], t: 0, T: .3 }); if (o.flash !== undefined || o.look) o.flash = .1; Sound.pitch = 1 + Math.min(.5, i * .025); Sound.play('scut'); shake(5 + i * .4); kick(P.ang, 14);
    };
    // 앞을 막은 적, 소년을 둘러싼 적, 멀리 있는 적, 그리고 아군과 엉켜 있던 적까지
    const L = [...first, ...ring, ...far, ...pairs.map(p => p.b)]; cutTo(s, P.x + q * 60, P.y - 20, .56); s.eye.f = 14; for (const [i, o] of L.entries()) { hop(o, i, L.length); const near = i < first.length + ring.length; Object.assign(s.eye, near ? { x: (o.x + B.x) / 2, y: (o.y + B.y) / 2 - 20 } : { x: C.x, y: C.y - 30 }); if (i === first.length + ring.length) { to(s, 'zoom', 1, .35); } yield Math.max(.05, .2 - i * .013); }
    const px = P.x, py = P.y; P.x = B.x - q * 58; P.y = B.y + 2; P.dir = 1; s.face = P.ang = q > 0 ? Math.PI : 0; S.look = 'end'; G.fx.push({ k: 'rush', x: px, y: py, tx: P.x, ty: P.y, t: 0, T: .1 }); Sound.pitch = 1; yield .16; cutTo(s, B.x - q * 26, B.y - 22, .5); Sound.play('sheath'); yield .85;
    // 칼집에 칼이 닿는 소리. 한꺼번에 쓰러진다
    cutTo(s, C.x, C.y - 24, .92); s.eye.f = 5; G.fx.push({ k: 'final', x: C.x, y: C.y - 10, a: q > 0 ? -.2 : Math.PI + .2, r: q * .2, t: 0, T: .45 }); Sound.play('sfinal'); shake(26); kick(0, 46); yield .13; S.look = 'done'; G.skill = null; s.more = null; V.white = calm ? .2 : .8; to(V, 'white', 0, .7); Sound.play('kill');
    for (const e of foes) G.fx.push({ k: 'fall', x: e.x, y: e.y, t: 0, T: 2.6, look: e.look, ang: e.ang, ka: angTo(P, e), kick: 60 + rnd(50) }); G.foes = []; for (const p of pairs) { p.over = p.o.gone = true; drop(s.pairs, p); tumble(p.b, angTo(P, p.b), 80); p.a.st = ''; p.a.ang = angTo(p.a, P); } World.dust(C.x, C.y, 26, 300); yield 1.7;
  }
  /* 작별 */
  function* farewell(s, m, q) {
    P.hp = P.s.hpMax * .4; Din.lay('wind', .07, 2); to(s, 'grey', .42, 3); to(s, 'vig', 1.6, 3); s.eye.f = 4; to(s.eye, 'x', P.x + q * 24, 1.6); to(s.eye, 'y', P.y - 20, 1.6); to(s, 'zoom', .58, 2); s.pose = { off: .9, lift: -.8 }; yield 1.6; Din.breath(0, .3); s.pose = Object.assign({}, DROOP); yield .8; s.pose = Object.assign({}, DROOP, { bend: 1 }); World.dust(P.x, P.y, 7, 70); Sound.play('trip'); shake(4); yield .5;
    const [first, ...rest] = TALK.bye, by = w => w === 'man' ? P : m; m.pose = null; m.spd = 150; m.goal = () => ({ x: P.x + q * 74, y: P.y + 4, r: 6 }); let w = 0; yield* say(first[0], first[1], { on: by(first[0]), hold: .5, after: 0 }); yield dt => !m.goal || (w += dt) > 2; m.goal = null; m.run = false; m.pose = KNEEL; m.ang = angTo(m, P); s.face = angTo(P, m); yield .5;
    for (const [who, t] of rest) yield* say(who, t, { on: by(who), after: .7, hold: 1.5 }); yield .5; s.pose = Object.assign({}, DROOP, { rot: 0 }); to(s.pose, 'rot', q * -1.4, .9); yield .75; World.dust(P.x, P.y, 9, 70); Sound.play('trip'); yield 1.5; yield* say('me', TALK.gone, { on: m, after: .8 }); to(V, 'black', 1, 1.8); yield 2.3;
  }

  /* ───────── 4. 계승 ───────── */
  const lie = (e, look, rot = 1.45) => ({ x: e.x, y: e.y, look, rot, draw(k, o, dt) { k.actor(o, o.look, null, o.x, o.y, { ang: 0, dt, off: 0, lift: 0, pose: 'idle', i: 0, rot: o.rot, bare: 1 }); } });
  /* 거적 한 장. 얼굴까지 덮어 준다 */
  const shroud = () => memo('shroud', () => { const b = new Buf(42, 22), R = ramp('#b0925e'); for (let x = 0; x < 34; x++) { const t = 5 - Math.round(Math.max(0, 1 - ((x - 27) / 6) ** 2) * 3 + Math.max(0, 1 - ((x - 5) / 5) ** 2) * 1.6 + Math.sin(x / 33 * Math.PI) * 1.4), e = 14 + (hash(x, 1) * 2 | 0); for (let y = t; y < e; y++) b.set(4 + x, 2 + y, R[y < t + 2 ? 3 : y > e - 3 ? 0 : (x + y) % 5 === 0 ? 1 : 2]); } b.outline(INK); return spr(b, 6, 13); });
  const covered = { y: TREE.y + 45, draw(k) { const o = shroud(); k.c.drawImage(o.img, Math.round(k.px(TREE.x + 30)) - o.ox, Math.round(k.py(TREE.y + 45)) - o.oy); } };
  /* 업힌 사람: 등 뒤에 기대어 축 늘어진다 */
  const carried = { get y() { return P.y - .5; }, draw(k) { const o = Pix.body(LOOK.man, 'stag', 0), f = Math.cos(P.ang) < 0 ? -1 : 1, c = k.c, bob = Math.round(Math.abs(Math.sin(k.T * 5)) * (Math.hypot(P.vx, P.vy) > 20 || input.x || input.y ? 1 : 0)); c.save(); c.translate(Math.round(k.px(P.x)) - f * 9, Math.round(k.py(P.y)) - 6 - bob); c.scale(f, 1); c.rotate(.12); c.drawImage(o.img, -o.ox, -o.oy); c.restore(); } };
  /* 나무 아래의 호리병과 잔 하나 */
  const gourd = { y: TREE.y + 57, draw(k) { const o = memo('gourd', () => { const b = new Buf(24, 18), R = ramp('#c98f4a'); b.ell(8, 12, 4.4, 4, R[1]); b.ell(7.4, 11.4, 3.2, 2.8, R[2]); b.ell(8, 6.4, 2.8, 2.5, R[2]); b.box(7, 2, 2, 2, C('#7a4a34')); b.box(6, 8, 5, 1, C('#c8313c')); b.ell(18, 13.4, 3, 1.8, C('#e9e2d2')); b.ell(18, 12.8, 2, .9, C('#9fb6bd')); b.outline(INK); return spr(b, 12, 15); }); k.c.drawImage(o.img, Math.round(k.px(TREE.x + 112)) - o.ox, Math.round(k.py(TREE.y + 57)) - o.oy); } };
  function* inherit() {
    K.blank(); V.black = 1; const s = plain({ look: LOOK.hemp, after: true, red: .45, mix: .3 }, FALL.x - 40, FALL.y + 8), key = input.touch ? '회피 단추' : 'E'; G.loadout = ['nat']; become(LOOK.hemp, ['nat']); P.bare = true; P.ang = 0; s.hold = true; s.face = 0; s.pose = KNEEL; V.bars = 1; for (const [x, y] of [[2260, 420], [2380, 700], [2040, 330], [1980, 1250], [1500, 330]]) pair(x, y, x % 7);
    const man = lie(FALL, LOOK.man), sword = { y: FALL.y + 14, draw(k) { const w = stuck('hwando', 1.32, 17); k.c.drawImage(w.img, Math.round(k.px(FALL.x + 62) - w.ox), Math.round(k.py(FALL.y + 14) - w.oy)); } }; s.cast.push(man, sword);
    Din.lay('war', .5, 2); V.war = .6; Din.fog(1); Din.lay('wind', .05, 3); s.eye = { x: FALL.x + 6, y: FALL.y - 18, k: 1, f: 99 }; s.zoom = s.snap = .62; to(V, 'black', 0, 2.2); yield 3.6; yield* say('me', TALK.carry, { hold: 1.6, after: .5 }); s.pose = null; to(s, 'zoom', .86, 1.6); to(V, 'bars', 0, .8); to(s.eye, 'k', 0, 1); yield .6; s.hold = false; s.face = null;
    yield* ask(s, FALL.x, FALL.y, 40, 96, '업는다', `쓰러진 사내를 ${key} 로 업는다`);
    // 업고 걷는다. 소리는 먹먹하고 현만 남는다
    to(V, 'bars', 1, .6); s.face = 0; s.pose = { pose: 'stag', i: 0 }; to(s, 'zoom', .8, 1); Sound.music = 5; V.war = .28; Din.lay('war', .22, 3); yield 1.6; V.black = 0; drop(s.cast, man); drop(s.cast, sword); P.x = FALL.x; P.y = FALL.y + 4; s.cast.push(carried); World.dust(P.x, P.y, 4, 40); s.pose = null; yield .7; to(s, 'zoom', .9, 1.4); to(V, 'bars', .5, 1); s.face = null; s.pace = .2; s.aide = barrage(s); s.hold = false;
    yield* ask(s, TREE.x + 74, TREE.y + 44, 70, 84, '눕힌다', `큰 나무 아래까지 업고 가서 ${input.touch ? '회피 단추' : 'X'} 로 눕힌다`, 'X'); s.aide = null; s.pace = 0; to(s, 'red', .12, 3); to(V, 'bars', 1, 1); s.face = Math.PI; yield .5; to(V, 'black', 1, .7); yield 1;
    // 나무 아래. 포격은 멀어진다
    s.cast = s.cast.filter(o => !o.brief); drop(s.cast, carried); const rest = lie({ x: TREE.x + 34, y: TREE.y + 44 }, LOOK.man, 1.5), blade = { y: TREE.y + 58, draw(k) { const w = stuck('hwando', 1.4, 17); k.c.drawImage(w.img, Math.round(k.px(TREE.x + 16) - w.ox), Math.round(k.py(TREE.y + 56) - w.oy)); } }; s.cast.push(rest, blade, gourd); P.x = TREE.x + 148; P.y = TREE.y + 52; s.pose = { pose: 'stag', i: 0, bend: 1 }; s.eye = { x: TREE.x + 84, y: TREE.y - 6, k: 1, f: 99 }; s.zoom = s.snap = .66;
    let lt = 0; s.more = dt => { if ((lt -= dt) <= 0) { lt = rnd(.25, .8); World.bit(TREE.x + rnd(-80, 170), TREE.y + rnd(-10, 70), rnd(120, 230), rnd(8, 30), rnd(-6, 6), -14, ['#8d8f62', '#6f8656', '#b0a86e'][rnd(3) | 0], rnd(2.4, 4), 1, 6); } }; V.war = .1; Din.lay('war', .1, 2); to(V, 'black', 0, 1.6); yield 3.8; yield* say('me', TALK.pour, { after: .1 }); Din.go(S => { for (let i = 0; i < 9; i++) S.tone(380 + i * 34 + Math.random() * 60, 620 + i * 40, .07, .09, 'sine', i * .1, .3); }); yield 2.6;
    s.pose = null; yield .8; s.eye.f = 5; to(s.eye, 'k', 0, .8); to(s, 'zoom', .8, .8); to(V, 'bars', .5, .8); s.hold = false; s.face = null; yield* ask(s, TREE.x + 52, TREE.y + 52, 46, 112, '삿갓과 환도를 챙긴다', `그가 남긴 것을 ${key} 로 챙긴다`);
    // 삿갓을 눌러쓴다. 현이 끊기고 북이 울린다
    to(V, 'bars', 1, .5); s.eye = { x: P.x, y: P.y - 26, k: 0, f: 6 }; to(s.eye, 'k', 1, .6); to(s, 'zoom', .5, 1.4); drop(s.cast, blade); drop(s.cast, rest); s.cast.push(covered); s.face = -.3; s.pose = { pose: 'guard', off: 1.1, lift: .4 }; Sound.play('sheath'); Sound.music = 0; Din.lay('war', 0, .5); V.war = 0; become(LOOK.heir, ['hwando'], HEIR); s.face = -.3; yield 1.5;
    Din.fog(0); Sound.play('sheath'); V.white = .85; to(V, 'white', 0, .9); s.glint = 1; to(s, 'glint', 0, 1.1); shake(6); Sound.play('gong'); Sound.music = 4; Din.lay('war', .4, 2); yield 1.9; s.pose = null; post('목표 갱신:', '전장을 돌파하고, 적장을 쓰러뜨려라.', 5); to(s, 'zoom', 1, 1.8); to(s.eye, 'k', 0, 1.8); to(V, 'bars', 0, 1.4); V.war = .7; yield 1.9; s.more = null;
  }

  /* ───────── 5. 돌파 ─────────
     mark 는 다시 일어서는 자리(BACK)이고, 아군은 3 부터 함께 달린다 */
  const BACK = [[TREE.x + 130, TREE.y + 40], [900, 1170], [1330, 960], [1800, 790], [2330, 560]];
  const PUSH = [{ x: 860, y: 1190, foes: ['spear', 'sword', 'spear'] }, { x: FALL.x, y: FALL.y, foes: ['sword', 'spear', 'gun', 'sword'] }, null, { x: 2260, y: 560, foes: ['sword', 'spear', 'heavy', 'gun', 'spear', 'sword'] }, { x: 2600, y: 440, foes: ['heavy', 'sword', 'gun', 'spear', 'sword', 'gun', 'heavy'] }];
  function* push1() {
    let s = town(), m = K.mark; if (!s || s.id !== 'field' || s.look !== LOOK.heir) { K.blank(); s = plain({ look: LOOK.heir, after: true, red: .15 }, ...BACK[m]); become(LOOK.heir, ['hwando'], HEIR); s.cast.push(covered); V.black = 1; to(V, 'black', 0, 1); Din.lay('war', .4, 1); V.war = .7; Sound.music = 4; for (const [x, y] of [[2260, 420], [2380, 700], [2040, 330], [1980, 1250], [1500, 330]]) pair(x, y, x % 7); }
    for (let i = 0; i < 8 && m > 2; i++) mate(P.x - 60 - i % 3 * 40, P.y + (i % 4 - 1.5) * 56, i).go = true; if (!s.fight) { s.eye = null; s.face = null; fight(true); P.hp = P.s.hpMax; P.will = 60; Sound.music = 4; } to(s, 'red', .15 + m * .12, 3); campSoon(s);
    for (; m < PUSH.length; m++) {
      const p = PUSH[m]; K.mark = m; to(s, 'red', .15 + m * .12, 14); if (!p) { yield* join(s); continue; }
      s.goal = { x: p.x, y: p.y, h: 60 }; yield () => near(P, p, 300) || P.x > p.x; s.goal = null; const list = muster(p.foes); swarm(list.slice(0, 4), -.45, 1.5); if (list.length > 4) { yield () => G.foes.length < 3; swarm(list.slice(4), -.2, 2.2); } yield alone(); yield .7; heal(26);
      if (m === 1) { s.goal = { x: PALI.x - 60, y: PALI.y + 20, h: 60 }; yield* say('note', TALK.trace, { after: 0 }); }
    }
    s.goal = { x: CAMP.x, y: CAMP.y - 40, h: 70 }; yield () => near(P, CAMP, 130); s.goal = null; fight(false); s.hold = true; to(V, 'bars', 1, .6); for (const e of s.mates) e.go = false; Din.roar(.9); s.lead = { x: CAMP.x, y: 90, r: 20 }; to(V, 'black', 1, 1.5); yield 1.8; s.lead = null;
  }
  /* 버티던 아군이 삿갓을 알아본다 */
  function* join(s) {
    const L = [[-70, -96], [-120, -40], [-74, 26], [-134, 84], [-60, 120], [-190, 10], [-176, -92], [-40, -30]].map(([x, y], i) => { const e = mate(PALI.x + x + 40, PALI.y + y, i); e.ang = -.4; e.st = i % 2 ? 'block' : ''; e.hitT = 0; return e; }); s.goal = { x: PALI.x - 60, y: PALI.y + 20, h: 60 }; yield () => near(P, PALI, 330) || P.x > PALI.x; s.goal = null; calmDown(); fight(false); s.hold = true; to(V, 'bars', 1, .5); Sound.music = 4;
    s.face = angTo(P, PALI); s.eye = { x: (P.x + PALI.x) / 2, y: PALI.y - 10, k: 0, f: 5 }; to(s.eye, 'k', 1, .8); to(s, 'zoom', .82, 1); yield .6; for (const e of L) { e.st = ''; e.ang = angTo(e, P); yield .07; } yield .3; yield* say('ally', TALK.morale, { on: L[2], hold: 1.1 }); s.face = -.4; s.pose = { off: .5, lift: 1.2, pose: 'wind' }; Sound.play('sheath'); yield .7; for (const e of L) { e.ang = -.4; e.st = 'wind'; } yield* say('ally', TALK.charge, { on: L[0], hold: .7, after: 0 }); Din.roar(1.3); shake(7); for (const e of L) { e.st = ''; e.go = true; e.cd = rnd(1); }
    s.pose = null; to(s, 'zoom', 1, .8); to(s.eye, 'k', 0, .8); to(V, 'bars', 0, .6); yield .7; fight(true); heal(40);
  }

  /* ───────── 6. 적장 ───────── */
  const POLE = { x: 810, y: 60 };
  function haze(k, hz, s) { Scene.far(k, hz, { red: .9 }); }
  /* 적진의 땅과 물건. 입구를 넘는 순간 한꺼번에 그리면 게임이 멈춘 듯 보인다. 그래서 돌파하는 동안 s.warm 에 실어 한 장에 몇 밀리초씩 미리 그려 둔다 */
  const campSoil = () => Pix.soil(9, 91, 1500, 940, World.MX, World.MY, World.U, World.U / World.KY);
  const campSoon = s => { if (s.camped) return; s.camped = true; const L = s.warm, land = Pix.landAhead('campground', campSoil()), job = () => { if (!land()) L.unshift(job); }, art = [() => curtain(0), () => curtain(1), () => Pix.tower(), () => Pix.brazier(), ...[0, 1, 2, 3, 4, 5].map(i => () => Pix.flag('#c8313c', i)), ...[0, 1, 2, 3].map(i => () => Pix.rock(i + 12, '#7d5350', '#d59a78', 21)), ...[0, 1, 2, 3, 4, 5].map(i => () => stakes(i, i % 2)), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => () => broken(i)), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => () => banner(i, '')), () => lost('#3f64a8', 0), () => lost('#3f64a8', 1)]; L.unshift(job, ...art.reverse()); };
  function campfield(x, y) {
    const s = put({ id: 'camp', day: 9, dusk: 9, wx: 46, red: .55, mix: 0, look: LOOK.heir, ground: () => Pix.land('campground', () => Pix.finish(campSoil())), far: haze }, x, y); G.room = 2; G.covers = LAYOUT[2].map(([x, y], i) => ({ x, y, r: 40 + i * 2 }));
    s.dress = (add, g) => {
      G.covers.forEach((o, i) => { add(Pix.rock(i % 4 + 12, '#7d5350', '#d59a78', 21), o.x, o.y + 20, { cov: o }); }); for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6 || 1) add(curtain(i % 2), -90 + i * 154, -52); for (const x of [90, 330, 1180, 1420]) add(null, x, -20, { flag: '#c8313c' }); for (const x of [-46, W + 46]) { add(Pix.tower(), x, -36); add(Pix.brazier(), x, 330, { fire: 26 }); add(null, x, 560, { flag: '#c8313c' }); } for (const x of [470, 1080]) add(Pix.brazier(), x, -14, { fire: 26 });
      for (let i = 0; i < 6; i++) add(stakes(i, i % 2), [-70, -80, W + 70, W + 84, 210, 1310][i], [130, 760, 150, 780, H + 60, H + 64][i], i % 2 ? { fire: 20 } : {}); for (let i = 0; i < 9; i++) add(broken(i), 60 + hash(i, 71) * (W - 120), i % 2 ? H + 20 + hash(i, 72) * 50 : 10 + hash(i, 72) * 40); for (const [x, y, k] of [[250, 820, 0], [1290, 120, 1]]) add(lost('#3f64a8', k), x, y);
      g.globalAlpha = .5; for (let i = 0; i < 9; i++) { const w = Pix.weapon(['spear', 'katana', 'hwando'][i % 3], hash(i, 73) * TAU, .8, 1); g.drawImage(w.img, Math.round((60 + hash(i, 74) * (W - 120) + 330) / World.U - w.c), Math.round((60 + hash(i, 75) * (H - 120) + 300) * World.KY / World.U - w.c)); } g.globalAlpha = 1;
    };
    /* 깃발은 fall 이 0 에서 1 로 가며 꺾여 쓰러진다 */
    s.flag = { y: POLE.y, fall: 0, draw(k, o) { const X = Math.round(k.px(POLE.x)), Y = Math.round(k.py(POLE.y)), c = k.c; c.fillStyle = 'rgba(20,8,34,.34)'; for (let v = -4; v < 5; v++) c.fillRect(X - 14 + Math.abs(v) * 2, Y + v, 34 - Math.abs(v) * 4, 1); if (!o.fall) { const b = banner(k.T * 8 | 0, ''); c.drawImage(b.img, X - b.ox, Y - b.oy); return; } const lo = banner(0, 'low'), hi = banner(2, 'top'); c.drawImage(lo.img, X - lo.ox, Y - lo.oy); const u = o.fall, z = u * u, yb = Y - FLAG.cut + 3; c.save(); c.translate(X, yb + Math.round(z * (FLAG.cut - 10))); c.rotate(z * 1.5); c.drawImage(hi.img, -hi.ox, -(FLAG.h - FLAG.cut)); c.restore(); } }; s.cast.push(s.flag, plume(-80, 760), plume(W + 84, 780)); return s;
  }
  function* general() {
    K.blank(); V.black = 1; const s = campfield(W / 2, H - 130); become(LOOK.heir, ['hwando'], HEIR); P.ang = -1.57; s.hold = true; s.face = -1.57; V.bars = 1; const again = K.mark; Din.lay('war', .16, 2); V.war = .25; Din.lay('wind', .06, 2);
    if (!again) { const g = STAGES[0].boss, idle = { x: W / 2, y: 330, look: g.look, weapon: g.look.weapon, isBoss: true, ang: 1.57, hp: 1, hpMax: 1, r: 27, spawn: 0, pose: '', side: 0, voiceH: 300, flash: 0, stag: 0, post: 0, postMax: 9 }; G.foes = [idle]; s.eye = { x: POLE.x - 20, y: -170, k: 1, f: 99 }; to(V, 'black', 0, 2); Din.drum(.6); yield 2.6; Din.drum(.8); s.eye.f = 4; to(s.eye, 'x', W / 2, 2.6); to(s.eye, 'y', 300, 2.6); s.lead = { x: W / 2, y: 540, r: 14 }; yield 2.6; yield .3; /* 겐조가 말할 때는 투구 끝까지 그를, 내가 말할 때는 둘을 넓게 잡는다 */ let was = ''; for (const [who, t] of TALK.meet) { const g = who === 'gen'; if (who !== was) { was = who; s.eye.f = 7; to(s, 'zoom', g ? .76 : 1, .6); to(s.eye, 'y', g ? 176 : 331, .6); yield .5; } yield* say(who, t, { on: g ? idle : P }); } s.lead = null; Din.drum(1); s.eye.f = 4; to(s, 'zoom', 1, .7); to(s.eye, 'k', 0, .8); yield .5; G.foes = []; } else { to(V, 'black', 0, .8); yield .3; }
    to(V, 'bars', 0, .6); V.war = 0; Din.lay('war', 0, 2); K.mark = 1; fight(true); G.room = 2; P.hp = P.s.hpMax; P.will = 50; spawnBoss(); const e = G.boss; e.fate = () => { if (e.lives > 1) return false; s.won = true; e.hp = 1; return true; }; yield () => s.won; yield* finish(s, e);
  }
  /* ───────── 최후의 일격 ─────────
     시간이 멈춘 채 기다리다가, 마우스를 한 번 누르면(또는 화면을 한 번 두드리면) 칼끝이 적장을 가로질러 한 줄을 긋는다. s.pen 이 있을 때만 받는다.
     a 에서 b 까지가 칼끝이 지나갈 길, path 는 칼끝(tip)이 지나간 자리다. 적장의 갑옷을 지날 때는 뻑뻑하게 버틴다(bite). 앞의 합에서 마구 누르던 손에 저절로 나가지 않게 뜬 직후 잠깐은 받지 않는다 */
  const penOf = () => { const s = town(); return G.mode === 'play' && s && s.pen && !s.pen.cut && !s.pen.go && performance.now() / 1000 - s.pen.t0 > .25 ? s.pen : null; }, aimOf = p => K.zoomed(...World.project(p.e.x, p.e.y, p.h));
  const swipe = p => { const k = Math.max(.1, innerHeight / 720), [x, y] = aimOf(p); if (p.by) { p.go = true; town().halt = null; quiet(); return; }const a = [x - p.q * 400 * k, y + 108 * k], b = [x + p.q * 400 * k, y - 108 * k]; Object.assign(p, { go: true, a, b, tip: a.slice(), path: [a.slice()], dir: Math.atan2(b[1] - a[1], b[0] - a[0]) }); town().halt = null; quiet(); Sound.play('draw'); shake(4); };
  addEventListener('pointerdown', e => { const p = penOf(), b = e.target.closest && e.target.closest('button'); if (p && !(e.button > 0) && (!b || b.dataset.t === 'attack')) swipe(p); }, true);
  /* 칼끝에서 튀는 불똥. 네모난 점이다 */
  const spit = (p, n, v) => { const k = innerHeight / 720; for (let i = 0; i < n; i++) { const a = p.dir + Math.PI + rnd(-1.1, 1.1), q = rnd(.35, 1) * v * k; p.bits.push({ x: p.tip[0], y: p.tip[1], vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60 * k, t: 0, T: rnd(.18, .46), c: (p.tone || ['#ffffff', '#a9d8ff', '#ffd98a'])[rnd(3) | 0], s: rnd() < .3 ? 6 : 4 }); } }, motes = (p, dt) => { const k = Math.max(.1, innerHeight / 720); p.bits = p.bits.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * k * dt; return (b.t += dt) < b.T; }); };
  /* 한 틱. 칼끝을 길 끝까지 보내며, 갑옷에 물리고, 갈리고, 빠져나오는 순간의 소리와 떨림을 낸다. q 는 적장이 서 있는 쪽 */
  function drag(s, p, dt, q) {
    const e = p.e, k = Math.max(.1, innerHeight / 720); p.heat = Math.max(0, p.heat - dt * 5); motes(p, dt);
    if (!p.go) { e.x = p.ex; s.pose.off = q * 2.7; return; } if (p.stop > 0) { p.stop -= dt; return; }
    const { a, b } = p, L = Math.hypot(b[0] - a[0], b[1] - a[1]), inside = Math.abs(p.tip[0] - (a[0] + b[0]) / 2) < p.wd * k, v = Math.min(L - p.run, dt * k * (inside ? 1150 : 5200)); p.run += v; const u = p.run / L; p.tip = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; p.path.push(p.tip.slice()); // 몸 안에서는 더디다
    s.pose.off = q * (2.7 - u * .8) + (inside ? rnd(-.05, .05) : 0); p.bite += ((inside ? 1 : 0) - p.bite) * Math.min(1, dt * 18);
    if (inside && !p.in) { p.in = true; p.stop = .07; p.heat = 1; p.acc = 0; spit(p, 16, 620); shake(13); kick(p.dir, 16); V.white = calm ? .05 : .22; to(V, 'white', 0, .12); Din.go(S => { S.thump(190, 46, .16, 1); S.metal(520, .5, .16, .5, 0, 5); S.grit(3800, 700, .14, .6, { r: 120, wet: .3 }); }); } // 물린다
    else if (inside) { p.acc += v; e.x = p.ex + rnd(-3, 3); while (p.acc > 22 * k) { p.acc -= 22 * k; p.heat = Math.max(p.heat, .75); spit(p, 5, 460); shake(4 + 6 * u); kick(p.dir, 5); Din.go(S => { S.grit(1100 + 2600 * u, 420, .09, .42, { r: 60 + 90 * u, hp: 300 }); S.air(5000 + 2600 * u, 3000, .045, .16, { type: 'highpass' }); S.thump(150 + 70 * u, 58, .06, .42); }); } } // 갈린다
    else if (p.in) { p.in = false; e.x = p.ex; p.heat = 1.4; spit(p, 20, 760); shake(12); kick(p.dir, 24); Sound.play('scut'); } // 뚫고 나온다
    if (u >= 1) { e.x = p.ex; p.cut = [a, b]; }
  }
  /* 붓자국. 가늘게 들어가 굵어졌다가 가늘게 빠진다 */
  function brush(c, L, w, col, al) { if (L.length < 2 || al <= 0) return; const up = [], dn = [], n = L.length - 1; for (let i = 0; i <= n; i++) { const a = L[Math.max(0, i - 1)], b = L[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / n, h = w * Math.min(1, u * 5 + .1) * Math.min(1, (1 - u) * 7 + .12) * (.86 + .14 * Math.sin(i * 1.7)) / 2, nx = -(b[1] - a[1]) / l * h, ny = (b[0] - a[0]) / l * h; up.push([L[i][0] + nx, L[i][1] + ny]); dn.unshift([L[i][0] - nx, L[i][1] - ny]); } c.globalAlpha = al; c.fillStyle = col; c.beginPath(); for (const [i, p] of up.concat(dn).entries()) i ? c.lineTo(...p) : c.moveTo(...p); c.closePath(); c.fill(); c.globalAlpha = 1; }
  function penPaint(p) {
    return (c, k) => {
      const t = performance.now() / 1000, dots = () => { for (const b of p.bits) { const z = b.s * k, g = 3 * k; c.globalAlpha = 1 - (b.t / b.T) ** 2; c.fillStyle = b.c; c.fillRect(Math.round(b.x / g) * g - z / 2, Math.round(b.y / g) * g - z / 2, z, z); } c.globalAlpha = 1; };
      if (p.by) return dots();
      if (p.cut) { const [a, b] = p.cut, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, m = innerWidth * p.grow, L = Array.from({ length: 25 }, (_, i) => [a[0] - u * m + (l + 2 * m) * u * i / 24, a[1] - v * m + (l + 2 * m) * v * i / 24]); brush(c, L, 34 * k * p.al, '#16264a', p.al * .8); brush(c, L, 15 * k * p.al, '#a9d8ff', Math.min(1, p.al * 1.6)); brush(c, L, 7 * k * p.al, '#ffffff', Math.min(1, p.al * 2)); dots(); return; }
      if (p.go) {
        const z = 1 + .3 * p.heat, L = p.path, [a, b] = p.tip; brush(c, L, 28 * k * z, '#16264a', .75); brush(c, L, 14 * k * z, '#8fc6ff', .95); brush(c, L, 6.5 * k * z, '#ffffff', 1);
        const g = 3 * k, r = Math.round((5 + 9 * p.heat + 3 * p.bite) * (.8 + .2 * Math.sin(t * 50))), X = Math.round(a / g) * g, Y = Math.round(b / g) * g; for (const [m, n, col] of [[r, 3, '#a9d8ff'], [3, r, '#a9d8ff'], [r * .6, 1.4, '#ffffff'], [1.4, r * .6, '#ffffff'], [r * .3, r * .3, '#ffffff']]) { c.fillStyle = col; c.fillRect(X - m * g / 2, Y - n * g / 2, m * g, n * g); }
      } dots();
    };
  }
  /* 합에 쓰는 도구. 전장을 넓게 쓰며 달리고, 밀려나고, 뛰고, 그 길을 카메라가 따라간다. 겐조의 끝(finish)과 하르가의 끝(sarhu.js)이 함께 쓴다.
     o: w 내가 든 무기, tall 상대의 키와 wide 너비의 반(도트. 카메라가 머리끝까지 담는다), th 창을 쓰는 상대, C 전장의 한가운데, far 멀리 떨어져 설 거리의 반, tick 그동안에도 돌릴 것(바람 따위). 싸우다 무기나 상대의 모습이 바뀌면 o 를 그 자리에서 고친다.
     돌려주는 것 가운데 q 는 상대가 서 있는 쪽, cam 은 카메라가 담을 것(null 이면 놓는다) */
  function duel(s, e, o = {}) {
    const { U, KY, KH } = World, C = o.C || { x: W / 2, y: 462 }, FAR = Math.min(o.far || 290, World.size[0] * U * .4); let q = P.x < e.x ? 1 : -1, sd = 1, cam = null; // C 는 바위 없는 한가운데, FAR 는 멀리 떨어져 설 거리의 반(더 벌리면 뒤의 바위와 겹쳐 투구가 안 읽힌다), q 는 적장이 서 있는 쪽
    const aim = () => { q = P.x <= e.x ? 1 : -1; s.face = Math.atan2(e.y - P.y, e.x - P.x); e.ang = s.face + Math.PI; }, flash = v => { V.white = calm ? v * .15 : v * .6; to(V, 'white', 0, .16); };
    const go = (o, x, y, t) => { to(o, 'x', clamp(x, 70, W - 70), t); to(o, 'y', clamp(y, 130, H - 90), t); };
    /* 든 무기마다 자세가 다르다. 총통은 총열을 세워 받고, 각궁은 활채로 흘린다. 받아 내는 순간은 싸울 때의 몸짓(world.js 의 gunParry 따위)을 그대로 쓰므로 null 을 준다 */
    const shed = () => { P.ripA = 0; P.parryA = .05; return null; }, blades = { guard: () => ({ pose: 'guard', off: 1.25 * q, lift: .5, reach: 4, k: 40 }), wind: () => ({ pose: 'wind', off: 2.4 * q, lift: .3, reach: -4, k: 60 }), parry: () => ({ pose: 'parry', off: 1.35 * q, lift: .8, reach: 8, k: 90 }), hit: d => ({ pose: 'hit', off: -1.7 * d * q, lift: 0, reach: 8, k: 120 }), rush: () => ({ off: -2.2 * q, lift: -.25, reach: -4, k: 40 }), roll: () => ({ pose: 'dodge', off: -2 * q, lift: -.3, reach: -4, k: 60 }) };
    const arms = { chongtong: { guard: () => ({ pose: 'guard', off: 0, lift: 1.36, reach: 7, hy: 8, k: 60 }), wind: () => ({ pose: 'wind', off: 2.3 * q, lift: .12, reach: -2, k: 60 }), parry: shed, hit: d => ({ pose: 'hit', off: -2.1 * d * q, lift: .1, reach: 8, k: 110 }), rush: () => null }, gakgung: { guard: () => ({ pose: 'guard', off: 0, lift: .25, reach: 3, draw: .15, k: 30 }), wind: () => ({ pose: 'wind', off: 0, lift: 0, reach: 3.4, draw: .7, k: 40 }), parry: shed, hit: d => ({ pose: 'hit', off: -1.8 * d * q, lift: .05, reach: 9, draw: 0, k: 120 }), rush: () => ({ off: -.5 * q, lift: -.4, reach: 0, k: 30 }), roll: () => ({ pose: 'dodge', off: -.8 * q, lift: -.4, reach: -1, k: 60 }) } }, pose = {}; for (const k in blades) pose[k] = (...a) => ((arms[o.w] || blades)[k] || blades[k])(...a);    const meet = (x, y, v, snd) => { sparks(x, y - 14, '#ffd98a', 14 * v | 0, 380); sparks(x, y - 14, '#dff0ff', 9 * v | 0, 280); const gun = o.w === 'chongtong', bow = o.w === 'gakgung'; G.fx.push(v < 1.35 && (gun || bow) ? { k: 'cut', x, y, a: s.face, d: sd, sc: 1, gun, bow: bow ? 2 : 0, mel: true, t: 0, T: .2 } : { k: 'parry', x, y: y - 14, a: s.face, w: o.w || 'hwando', t: 0, T: .3 }); G.freeze = .03 + .03 * v; shake(7 * v); kick(s.face, 14 * v); Sound.play(gun && snd === 'parry' ? 'gparry' : snd); World.dust(x, y, 3, 80); }, mid = () => [(P.x + e.x) / 2, (P.y + e.y) / 2 + 1];
    const fire = (arc, r, mv, red) => { e.sd = -(e.sd || 1); e.mv = mv || 'cut'; e.pose = 'hit'; if (o.th && arc < 3) G.fx.push({ k: 'thrust', by: e, red, x: e.x, y: e.y - 18, a: e.ang, s: r + 40, t: 0, T: .2, c: '#ffd98a' }); else G.fx.push({ k: 'slash', by: e, red, x: e.x, y: e.y - 18, a: e.ang, arc, s: r, t: 0, T: .18, c: '#ffd98a', d: e.sd }); Sound.play('heavy'); }, blade = (n, r) => { sd = -sd; s.pose = pose.hit(sd); P.dir = sd; G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a: s.face, arc: 2.3, s: r, t: 0, T: .16, c: '#fff', d: sd, n, w: o.w || 'hwando', gx: P.x + Math.cos(s.face) * 62, gy: P.y + Math.sin(s.face) * 50 }); Sound.play(o.w === 'chongtong' ? 'club' : n === 2 ? 'swing3' : 'swing'); };
    /* 총통 한 발. 총구의 불은 지금 그려진 총열 끝에서 나오므로, 쏘기 전에 잠깐이라도 겨누고 있어야 한다. a 쏘는 쪽, reach 탄이 날아가는 거리(없으면 상대까지), keep 이면 자세를 그대로 두고 불만 뿜는다(땅에 쏠 때) */
    const bang = (big, { a = s.face, reach = 0, keep = false } = {}) => {
      const c = Math.cos(a), z = Math.sin(a), n = keep ? 0 : big ? 13 : 9, L = reach || Math.max(40, dist(P, e) - 20); if (!keep) s.pose = null; s.face = P.ang = a; Object.assign(P, { ammo: 2, load: 0, gunT: 0, gunK: big ? 'big' : 'shot', gunN: 0, lamp: big ? 1.3 : .9, heat: Math.min(1, P.heat + (big ? .6 : .34)), parryA: 9, ripA: 9 });
      Sound.play(big ? 'gunbig' : 'gun'); shake(big ? 18 : 10); kick(a + Math.PI, big ? 44 : 26); G.fx.push({ k: 'muzzle', x: P.x, y: P.y, a, big, t: 0, T: .1 });
      for (let i = 0; i < n; i++) { const b = a + (i / (n - 1) - .5) * (big ? .4 : .22) + rnd(-.025, .025), v = rnd(1650, 2050); G.shots.push({ k: 'pellet', x: P.x + c * 34, y: P.y - 16 + z * 34, vx: Math.cos(b) * v, vy: Math.sin(b) * v, life: Math.max(.02, (L - 34) / v) }); }
    }, struck = big => { G.fx.push({ k: 'gblast', x: e.x, y: e.y, a: s.face, big, sc: e.look.scale || 1, t: 0, T: .2 }); };
    /* 시위를 f 만큼 당긴 채로 둔다. 놓을 때까지 그대로 버티고, 당긴 만큼 소리와 빛이 오른다 */
    const HOLD = { next: () => ({ value: 1e9 }) }, tug = f => { if (P.act !== HOLD) { Object.assign(P, { act: HOLD, actW: 1e9, nockLv: 0, parryA: 9, ripA: 9 }); s.pose = null; Sound.play('nock'); G.fx.push({ k: 'bowhold', x: P.x, y: P.y, t: 0, T: .1 }); } P.draw = Math.max(.01, f) * WEAPONS.gakgung.draw * P.s.reload; const n = bowTier(f); if (n > P.nockLv) { P.nockLv = n; Sound.pitch = .8 + n * .22; Sound.play(n === 3 ? 'bowready' : 'notch'); G.fx.push({ k: 'nock', x: P.x, y: P.y, a: P.ang, lv: n, t: 0, T: .2 }); } };
    const bend = function* (t, f = 1) { let n = 0; yield dt => { n = Math.min(1, n + dt / t); tug(n * f); aim(); return n >= 1; }; };
    /* 화살 한 대. n 은 당긴 단계(0 에서 3, 3 은 순간에 닿는다). 닿으면 end 를 부른다 */
    const arrow = (n, { x = e.x, y = e.y, gap = 20, end } = {}) => {
      const a = Math.atan2(y - P.y, x - P.x), u = Math.cos(a), v = Math.sin(a), L = Math.max(8, Math.hypot(x - P.x, y - P.y) - 26 - gap), f = [.2, .5, .8, 1][n], sp = [900, 1300, 2000, 0][n]; Object.assign(P, { act: null, draw: 0, nockLv: 0, loosed: 0, parryA: 9, ripA: 9 }); s.pose = null; s.face = P.ang = a;
      Sound.play(['bow', 'bow', 'bowmid', 'bowfull'][n]); G.fx.push({ k: 'loose', x: P.x, y: P.y, a, f, lv: n, t: 0, T: .2 }); kick(a + Math.PI, [3, 6, 12, 26][n]); shake([1, 2, 5, 11][n]);
      if (n > 2) { G.fx.push({ k: 'ray', x: P.x + u * 26, y: P.y + v * 26, a, s: L, t: 0, T: .2 }); if (end) end(a); } else G.shots.push({ k: 'arrow', x: P.x + u * 26, y: P.y - 16 + v * 26, vx: u * sp, vy: v * sp, f, lv: n, life: L / sp, end: end && (() => end(a)) });
    };
    /* 화살이 닿는 두 모습. 쳐내거나(batted), 갑옷에 꽂혀 몸이 흔들린다(pierced) */
    const batted = a => { const x = e.x - Math.cos(a) * 30, y = e.y - Math.sin(a) * 24; e.sd = -(e.sd || 1); e.pose = 'parry'; sparks(x, y - 20, '#ffd98a', 9, 320); World.dust(x, y, 2, 60); for (let i = 0; i < 4; i++) World.bit(x, y, 34, rnd(-120, 120), rnd(-40, 40), rnd(40, 170), i % 2 ? '#e8dabb' : '#8a5348', rnd(.4, .8), 1 + i % 2, 460); shake(4); Sound.play('guard'); }, pierced = (n = 1) => a => { G.fx.push({ k: 'cut', x: e.x, y: e.y, a, sc: e.look.scale || 1, bow: n + 1, t: 0, T: .2 }); e.pose = 'rebound'; shake(4 + 4 * n); G.freeze = Math.max(G.freeze, .02 + .02 * n); Sound.play(n > 2 ? 'skewer' : 'hit'); };
    const fly = dt => { for (const b of G.shots) { b.x += b.vx * dt; b.y += b.vy * dt; if ((b.life -= dt) <= 0 && b.end) b.end(); } if (G.shots.length) G.shots = G.shots.filter(b => b.life > 0); }; // 합에서 쏜 것은 그림일 뿐이라 여기서 날린다
    /* 활로 붙어서 치는 한 수. 활채도 나무와 뿔이다. 0 과 1 은 후려치기, 2 는 고자로 찌르기, 3 은 밑을 쓸어 발목을 걸기 */
    const limb = (n = 0, r = 98) => { sd = -sd; P.dir = sd; Object.assign(P, { act: null, draw: 0, nockLv: 0, loosed: 9, parryA: 9, ripA: 9 }); s.pose = n === 2 ? { pose: 'hit', i: 0, off: 0, lift: -.05, reach: 16, draw: 0, k: 160 } : n === 3 ? { pose: 'hit', i: 0, off: -1.5 * sd * q, lift: -.8, reach: 9, draw: 0, k: 120 } : pose.hit(sd); if (n !== 2) G.fx.push({ k: 'slash', x: P.x, y: P.y - (n > 2 ? 0 : 16), a: s.face, arc: n > 2 ? 2.7 : 2.3, s: r, t: 0, T: .16, c: '#fff', d: sd, n: 0, w: 'gakgung' }); Sound.pitch = 1.3; Sound.play('club'); Sound.pitch = 1; };
    const strike = i => o.w === 'chongtong' ? (bang(i > 1), struck(i > 1)) : o.w === 'gakgung' ? i % 2 ? limb(1, 108) : arrow(2, { end: pierced(2) }) : blade(2, 116), swat = last => o.w === 'gakgung' ? last ? arrow(2, { end: pierced(2) }) : limb() : blade(last ? 2 : 0, 112);
    /* 화면은 주인공이 아니라 담을 사람의 키에 맞춘다. 겐조는 발끝에서 뿔끝까지 도트 여든두 칸이라, 가까이 당겨도 투구가 잘리지 않게 한가운데를 그만큼 올린다.
       L 은 담을 사람 [누구, x, y, 머리 위를 더 비울 도트](자리를 안 적으면 지금 선 자리), m 은 둘레의 여유 */
    const lens = (L, m = 1.15) => { const [w, h] = World.size; let a = 1e9, b = -1e9, t = 1e9, d = -1e9; for (const [o, x = o.x, y = o.y, room = 0] of L) { const big = o === e, j = o.hop, u = j ? clamp(j.t / j.T, 0, 1) : 0, up = big ? j ? 4 * j.h * u * (1 - u) : 0 : P.z || 0, X = x / U, Y = y * KY / U, r = big ? o.wide || 30 : 18; a = Math.min(a, X - r); b = Math.max(b, X + r); t = Math.min(t, Y - (big ? o.tall || 88 : 40) - room - up * KH / U); d = Math.max(d, Y + 8); } return [(a + b) / 2 * U, (t + d) / 2 * U / KY, clamp(Math.max((b - a) / w, (d - t) / (h * .82)) * m, .5, 1)]; };
    const follow = (L, m, f = 10, lo = 0) => { cam = { L, m, lo }; s.eye.f = f; }, BOTH = [[P], [e]]; // 끊지 않고 움직이는 두 사람을 따라간다. lo 보다 가까이 당기지 않아, 붙었다 떨어질 때마다 화면이 출렁이지 않는다
    s.tick = dt => { if (o.tick) o.tick(dt); fly(dt); if (cam) { const [x, y, z0] = lens(cam.L, cam.m), z = Math.max(z0, cam.lo); s.eye.x = x; s.eye.y = y; s.snap = s.zoom += (z - s.zoom) * Math.min(1, dt * (z > s.zoom ? 18 : 7)); } }; // 멀어질 때는 놓치지 않게 빨리 물러난다
    /* 자리를 옮긴다. L 은 [누구, x, y, 걸리는 시간, 모양, 휘는 정도]. run 은 박차고 달려 부딪히는 순간 가장 빠르고, skid 는 발을 끌며 느려지고, leap 은 솟았다 내려앉는다.
       휘면 곧게 가지 않고 옆으로 돌아 들어간다. each 에는 얼마나 갔는지(0 에서 1)를 준다 */
    const move = function* (L, each) {
      const A = L.map(([o, x, y, t, how = 'run', bend = 0]) => { x = clamp(x, 70, W - 70); y = clamp(y, 130, H - 90); const x0 = o.x, y0 = o.y, l = Math.hypot(x - x0, y - y0) || 1; go(o, x0, y0, .001); World.dust(x0, y0, how === 'leap' ? 8 : 5, 120); return { o, x0, y0, x, y, t, l, how, u: -(y - y0) / l * bend, v: (x - x0) / l * bend, g: 0 }; }), far = Math.max(1, ...A.map(a => a.l / a.t / (a.how === 'skid' ? 900 : 1500))), all = Math.max(...A.map(a => a.t *= far)); let n = 0; /* 멀면 그만큼 더 걸린다. 눈이 놓칠 만큼 빠르면 자리가 튄 것처럼 보인다 */ for (const a of A) if (a.how === 'leap' && a.o === e) e.hop = { t: 0, h: 150, T: a.t };
      yield dt => {
        n += dt; for (const a of A) { if (a.end) continue; const r = Math.min(1, n / a.t), z = a.how === 'skid' ? 1 - (1 - r) ** 2.2 : a.how === 'run' ? r ** 1.35 : r, w = Math.sin(z * Math.PI); a.o.x = a.x0 + (a.x - a.x0) * z + a.u * w; a.o.y = a.y0 + (a.y - a.y0) * z + a.v * w; if (a.how === 'leap' && a.o === P) P.z = 4 * 190 * r * (1 - r); if ((a.g -= dt) <= 0) { a.g = .045; if (a.o === P && a.how !== 'leap') G.fx.push({ k: 'ghost', x: P.x, y: P.y, t: 0, T: .22, ang: s.face }); World.dust(a.o.x, a.o.y, a.how === 'skid' ? 3 : 1, 70); } if (r >= 1) { a.end = true; if (a.how === 'leap') { if (a.o === P) P.z = 0; else e.hop = null; World.dust(a.o.x, a.o.y, 9, 150); shake(7); Sound.play('crush'); } } }
        if (each) each(Math.min(1, n / all), dt); return n >= all;
      };
    };
    /* 서로를 노리고 달려든다. 겐조의 불꼬리는 지금 달리는 쪽을 따른다 */
    const close = function* ([x, y], t, bend = 0) { let a = e.x, b = e.y; e.pose = ''; e.mv = 'skim'; e.dash = { vx: -q * 900, vy: 0 }; s.pose = pose.rush(); Sound.play('dodge'); yield* move([[P, x - q * 46, y + 3, t, 'run', bend], [e, x + q * 52, y - 3, t, 'run', bend]], (_, dt) => { if (dt > 0) { const d = Math.hypot(e.x - a, e.y - b) || 1; e.dash.vx = (e.x - a) / d * 900; e.dash.vy = (e.y - b) / d * 900; a = e.x; b = e.y; } aim(); }); };
    /* 한칼씩 주고받으며 서로를 지나친다. 발을 끌며 밀려나다가, 절반쯤에서 몸을 돌려 다시 마주 본다. A 는 내가, Z 는 겐조가 멈출 자리 */
    const cross = function* (A, Z, t, v, i) {
      const k = q; let turned = false; fire(2.5, 146, 'skimcut'); strike(i); if (o.w === 'cheolpyeon' && i > 1) { const [x, y] = mid(); G.fx.push({ k: 'cut', x, y, a: s.face, sc: 1, iron: true, big: true, mel: true, t: 0, T: .2 }); World.crack(x, y + 12, 5, 16, true); } flash(.12 + .03 * i); meet(...mid(), v, i % 2 ? 'clang' : 'parry'); Sound.play('scut'); if (i > 1 && (o.w || 'hwando') === 'hwando') G.fx.push({ k: 'bslash', x: mid()[0], y: mid()[1] - 16, a: s.face, s: 118 + i * 8, arc: 3.2, d: sd, tilt: [rnd(-.6, .6), rnd(-.4, .4)], t: 0, T: .3 }); yield .035;
      e.dash = { vx: -k * 900, vy: 0 }; yield* move([[P, ...A, t, 'skid', k * 20], [e, ...Z, t, 'skid', k * 20]], u => { if (u > .5 && !turned) { turned = true; e.dash = null; e.pose = 'wind'; e.mv = 'cut'; aim(); s.pose = pose.wind(); } });
    };
    /* 칼을 겨눈 채 서로의 둘레를 돌며 좁혀 든다. turn 은 도는 각도, r1 은 다 돌았을 때의 거리의 반 */
    const orbit = function* (turn, r1, t) { const [mx, my] = mid(), ky = .55, a0 = Math.atan2((P.y - my) / ky, P.x - mx), r0 = Math.hypot((P.y - my) / ky, P.x - mx); let n = 0, g = 0; go(P, P.x, P.y, .001); go(e, e.x, e.y, .001); e.dash = null; e.pose = ''; e.mv = 'cut'; const far = arms[o.w]; s.pose = far ? pose.guard() : { off: 1.1 * q, lift: .35, reach: 3, k: 30 }; yield dt => { n += dt; const u = Math.min(1, n / t), v = u * u * (3 - 2 * u), a = a0 + turn * v, r = r0 + (r1 - r0) * v ** 1.6, x = Math.cos(a) * r, y = Math.sin(a) * r * ky; P.x = mx + x; P.y = my + y; e.x = mx - x; e.y = my - y; aim(); if (!far) s.pose.off = 1.1 * q; if ((g -= dt) <= 0) { g = .07; World.dust(P.x, P.y, 1, 50); World.dust(e.x, e.y, 2, 60); } return u >= 1; }; };
    /* 달리면서 치고받는다. 두 사람이 함께 d 쪽으로 밀려간다. him 이면 겐조가 몰아붙인다 */
    const press = function* (n, d, step, w0, him, big) {
      for (let i = 0; i < n; i++) {
        const w = Math.max(.055, w0 - i * .02), mine = him ? i % 3 === 2 : i % 3 !== 2, y = C.y + (i % 2 ? 30 : -30), X = P.x + d * step; go(P, X, y, w + .06); go(e, X + q * 94, y - 2, w + .06); aim(); World.dust(P.x, P.y, 3, 90); World.dust(e.x, e.y, 3, 100);
        if (mine) { s.pose = pose.wind(); yield w; swat(i === n - 1); e.pose = i % 2 ? 'guard' : 'rebound'; } else { e.pose = 'wind'; e.mv = 'cut'; e.mvBig = big && i === n - 1; yield w; fire(e.mvBig ? 2.3 : 1.9, 136); s.pose = pose.parry(); } yield .035; flash(.08); meet(...mid(), 1 + i * .06, mine ? 'clang' : 'parry'); yield w * .5;
      } e.mvBig = false;
    };
    /* 솟았다 내려앉는 한 번의 뜀. h 는 가장 높은 곳 */
    const leap = function* (x, y, h, t, each) { const x0 = P.x, y0 = P.y; let n = 0, g = 0; Sound.play('jump'); World.dust(x0, y0, 7, 130); yield dt => { n = Math.min(t, n + dt); const u = n / t; P.x = x0 + (x - x0) * u; P.y = y0 + (y - y0) * u; P.z = 4 * h * u * (1 - u); if (each) each(u); if ((g -= dt) <= 0) { g = .05; World.dust(P.x, P.y, 1, 30); } return n >= t; }; P.z = 0; World.dust(P.x, P.y, 7, 130); };
    return { C, FAR, BOTH, aim, flash, go, pose, meet, mid, fire, blade, limb, bang, struck, tug, bend, arrow, batted, pierced, follow, move, close, cross, orbit, press, leap, get q() { return q; }, set cam(v) { cam = v; } };
  }
  /* 싸움의 마지막 한 방이 어떤 모습으로 들어갔든, 합은 둘 다 똑바로 선 채로 시작한다. 승자총통의 필살기에 넘어져 있던 상대는 벌떡 일어서고, 그 위에 올라타 있던 나는 뒤로 뛰어내린다 */
  function* upright(s, e) {
    const d = e.down; if (!d) return; const k = d.s || 1, x0 = P.x, y0 = P.y, on = dist(P, e) < 70, x1 = on ? clamp(e.x - k * 150, 70, W - 70) : x0, y1 = clamp(e.y + 6, 130, H - 90), z0 = on ? 29 * (e.look.scale || 1) : 0; let n = 0; Object.assign(d, { t: 9, j: 0, out: .26 }); if (on) Sound.play('jump');
    yield dt => { n = Math.min(1, n + dt / .34); P.x = x0 + (x1 - x0) * n; P.y = on ? y0 + (y1 - y0) * n : y0; P.z = z0 * (1 - n) + (on ? 240 * n * (1 - n) : 0); d.out = .26 * (1 - n); s.face = angTo(P, e); return n >= 1; }; P.z = 0; Object.assign(e, { down: null, ang: angTo(e, P) }); Sound.play('step'); World.dust(e.x, e.y, 8, 130); if (on) World.dust(P.x, P.y, 5, 100);
  }
  /* 끝내는 마지막 한 수. 무기를 쳐올리고, 시간이 멈춘 사이에 누르기를 기다린다.
     who 는 안내에 넣을 이름, h 는 칼이 지나갈 높이, up 은 화면 한가운데를 발보다 얼마나 올릴지, wd 는 칼이 물리는 몸 너비의 반. 상대의 키에 맞춘다.
     by 는 무엇으로 끝내는지. 없으면 환도로 베고, iron 은 철편을 세 바퀴 돌려 때리고, gun 과 bow 는 싸울 때의 필살기(벼림질, 꿰뚫는 살)로 끝낸다. 어느 것이든 클릭은 한 번이다 */
  const LAST = { '': { him: 78, me: 120, say: '벤다', zoom: .72 }, iron: { him: 104, me: 52, say: '철편을 휘두른다', act: 1, zoom: .74 }, gun: { him: 90, me: 60, say: '쏜다' }, bow: { him: 150, me: 210, say: '시위를 놓는다', act: 1 } };
  /* 필살기에 들어간다. game.js 의 mount 와 longBreath 를 그대로 돌리되(auto), 마지막 순간에 멈춰 누르기를 기다린다. 다 되면 ready 가 서고, go 를 세우면 이어진다 */
  function* unleash(s, e, D, by) {
    const q = D.q, gun = by === 'gun', a = Math.atan2(e.y - P.y, e.x - P.x), k = { auto: 1, [by]: 1, t: 0, wait: 0, look: gun ? 'sweep' : 'breath', foes: [e], o: e, s: q, a: gun ? 9 : a, e: 0, f: 0, hold: 0, mark: 0, run: 0, hits: [], stop: 0, left: WEAPONS.chongtong.skill.shots, n: 0, open: 0 }; s.pose = null; s.face = P.ang = a; Object.assign(P, { act: null, draw: 0, nockLv: 0, loosed: 9, parryA: 9, ripA: 9, gunT: 9, dir: 1 }); Object.assign(e, { pose: gun ? '' : 'guard', arm: null, dash: null, hop: null, flash: 0 }); G.skill = k; k.gen = gun ? mount(e) : longBreath();
    s.eye.f = 9; to(s.eye, 'x', gun ? e.x - q * 6 : P.x + q * 20, .5); to(s.eye, 'y', gun ? e.y - 34 : P.y - 26, .5); to(s, 'zoom', gun ? .56 : .5, gun ? .6 : .95); to(s, 'vig', gun ? 0 : .8, .5); if (gun) to(s, 'grey', 0, .3); yield () => k.ready; return k;
  }
  function* sever(s, e, D, { who = '적장을', h = 96, up = 62, wd = 122, by = '' } = {}) {
    const { C, BOTH, follow, close, fire, pose, meet, flash, go, move } = D, T = input.touch, Z = LAST[by], act = Z.act ? Z.say : `${who} ${Z.say}`, ult = by === 'gun' || by === 'bow';
    // 무기가 하늘로 튄다. 시간이 멈춘다
    follow(BOTH, 1.25, 12); shake(6); yield* close([C.x, C.y], .44); e.dash = null; fire(2.4, 134); s.pose = pose.parry(); yield .03; meet(C.x, C.y, 1.8, 'parry'); flash(.6); Sound.play('crushbig'); e.pose = 'rebound'; e.stag = 0; go(e, C.x + D.q * Z.him, C.y - 2, .24); go(P, C.x - D.q * Z.me, C.y, by === 'bow' ? .4 : .26); yield by === 'bow' ? .44 : .28;
    D.cam = null; Sound.music = 0; let K0 = null; if (ult) K0 = yield* unleash(s, e, D, by); else {
      s.pose = by ? { pose: 'wind', i: 0, off: D.q * 2.4, lift: -.35, reach: 1, two: true, k: 60 } : { pose: 'wind', i: 0, off: D.q * 2.7, lift: -.35, reach: -5, k: 200 }; if (by) e.pose = 'guard'; s.eye.f = 16; to(s.eye, 'x', by ? (e.x + P.x) / 2 : e.x - D.q * 30, .24); to(s.eye, 'y', e.y - up, .24); to(s, 'zoom', Z.zoom, .24); yield .26; s.still = true; s.inv = 0; s.grey = 1; to(s, 'vig', 1.5, .4); Din.ring(); yield .9; }
    // 최후의 일격. 누를 때까지 기다린다. 베는 동안의 손맛은 drag 가 낸다
    const p = s.pen = { by, e, q: D.q, h, wd, ex: e.x, go: false, a: null, b: null, path: [], tip: [0, 0], bits: [], dir: 0, heat: 0, bite: 0, run: 0, acc: 0, stop: 0, t0: performance.now() / 1000, grow: 0, al: 1 }; s.paint = penPaint(p); s.halt = { key: T ? '터치' : '좌클릭', label: Z.say, t: 0, low: by === 'bow' }; hint(T ? `화면을 한 번 눌러 ${act}` : `마우스 왼쪽 단추를 눌러 ${act}`); let b = 0; if (by) { yield dt => { motes(p, dt); if ((b -= dt) <= 0 && by !== 'bow') { b = 1.2; Sound.play('beat'); } return p.go; }; quiet(); if (K0) K0.go = true; yield* BLOW[by](s, e, D, p, K0); s.pen = s.paint = null; to(s, 'grey', .8, .3); return yield* fallen(s, e); }
    yield dt => { drag(s, p, dt, D.q); if (!p.go && (b -= dt) <= 0) { b = 1.2; Sound.play('beat'); } return !!p.cut; };
    const [A, Bp] = p.cut, th = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), dir = Math.atan2(Math.sin(th) / World.KY, Math.cos(th)), R = { x: clamp(e.x + Math.cos(dir) * 150, 50, W - 50), y: clamp(e.y + Math.sin(dir) * 150, 50, H - 40) }; quiet(); e.x = p.ex; s.inv = 1; Sound.play('stance'); shake(10); to(p, 'grow', 1, .12); yield .24; // 벤 자리가 그대로 화면을 가른다
    // 스쳐 지나간다. 아직 아무 일도 일어나지 않는다
    s.still = false; s.inv = 0; s.face = P.ang = dir; P.dir = 1; s.pose = { pose: 'hit', off: (Math.cos(dir) < 0 ? 1 : -1) * 1.7, lift: 0, reach: 7, k: 90 }; Sound.play('swing3'); Sound.play('scut'); kick(dir, 34); shake(9); to(p, 'al', .28, .2); yield* move([[P, R.x, R.y, .24, 'skid']]); World.dust(R.x, R.y, 9, 150); yield .56;
    // 한 박자 늦게 터진다. 화면이 멎었다가 선을 따라 갈라진다
    p.al = 1.25; to(p, 'al', 0, .42); G.fx.push({ k: 'final', x: e.x, y: e.y - 12, a: dir, r: -th, t: 0, T: .55 }); Sound.play('sfinal'); Sound.play('crushbig'); Din.go(S => { S.bang(1.2, 120, .7); S.debris(9, .8, .3, .16); }); V.white = calm ? .25 : .9; to(V, 'white', 0, .5); sparks(e.x, e.y - 20, '#ffd98a', 34, 620); sparks(e.x, e.y - 20, '#dff0ff', 26, 520); World.dust(e.x, e.y, 24, 320); shake(36); kick(dir, 74); G.freeze = .15; yield .1;
    for (let i = 0; i < 3; i++) { Sound.pitch = 1.1 + i * .16; Sound.play('scut'); G.fx.push({ k: 'bslash', x: e.x, y: e.y - 16, a: dir + (i % 2 ? 2.4 : -.5), s: 150 + i * 22, arc: 3.2, d: i % 2 ? 1 : -1, tilt: [rnd(-.6, .6), rnd(-.4, .4)], t: 0, T: .3 }); shake(20 - i * 4); kick(dir + (i % 2 ? 1.6 : -1.6), 22); G.freeze = .03; yield .085; } Sound.pitch = 1;
    to(s, 'grey', .8, .3); yield* fallen(s, e); s.pen = s.paint = null;
  }
  /* 무릎이 꺾이고, 정적. 이미 넘어져 있으면 그대로 누워 있다 */
  function* fallen(s, e) { to(V, 'white', 0, .5); e.arm = null; e.phase = 1; /* 칼의 불이 꺼진다 */ if (!e.down) { e.pose = ''; e.kneel = true; e.ang = angTo(e, P); World.dust(e.x, e.y, 14, 160); Sound.play('trip'); } s.eye.f = 5; to(s.eye, 'x', (e.x + P.x) / 2, 1); to(s.eye, 'y', (e.y + P.y) / 2 - 26, 1); yield 1.9; }
  const BLOW = {
    /* 철편. 내려치지 않는다. 뒤로 끌던 쇠를 온몸으로 돌린다. 부우웅, 부우웅, 부우웅. 한 바퀴마다 빨라지며 다가서고, 앞의 두 번은 바람만 후려친다. 세 번째에 쾅. 땅이 울리고, 그 울림이 모래를 튀기며 둥글게 퍼져 나간다 */
    *iron(s, e, D, p) {
      const { go } = D, q = D.q, a0 = s.face, FULL = 2.4 + TAU * 3, x0 = P.x, x1 = e.x - q * 84, front = i => 2.4 + TAU * i; let r = 0, turn = 0, half = 0, g = 0, W0 = 5; p.tone = ['#fff0c8', '#ffc53a', '#ff9a3a']; p.dir = q > 0 ? 0 : Math.PI; s.still = false; to(s, 'grey', .5, .5); to(s, 'vig', 1, .6); Sound.play('stance'); World.dust(P.x - q * 40, P.y + 4, 6, 90);
      const whoosh = (T, v) => Din.go(S => { S.air(120 * v, 540 * v, T * .66, 1.2 * v, { q: 1.2, atk: T * .42 }); S.air(560 * v, 150, T * .5, 1 * v, { q: 1.1, at: T * .6, atk: .05 }); S.tone(58, 124 * v, T * .62, .42 * v, 'sine', 0, 0, T * .36); S.tone(124 * v, 56, T * .46, .42 * v, 'sine', T * .58, 0, .03); S.grit(260, 700, T * .6, .16 * v, { r: 40, hp: 90, atk: T * .4 }); });
      yield dt => {
        W0 = 5 + 12 * (r / FULL); r = Math.min(FULL, r + dt * W0 * (1 + .42 * Math.cos(r - 2.4))); const a = a0 + q * (2.4 - r), u = r / FULL; P.x = x0 + (x1 - x0) * u ** 1.3; s.pose = { pose: 'hit', i: 0, ang: a, off: 0, lift: .04, reach: 9, two: true, k: 500 }; motes(p, dt);
        if (r > front(turn) - .2 && turn < 3) { whoosh(TAU / (W0 * 1.05), .85 + turn * .2); turn++; } if (r > 2.4 + Math.PI * half - 1.5 && half < 7) { G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a: a0 + (half % 2 ? Math.PI : 0), arc: 3.3, s: 92 + half * 7, t: 0, T: .16, c: '#fff', d: q, n: half % 2, w: 'cheolpyeon', gx: P.x, gy: P.y }); if (half && half % 2 === 0 && half < 6) { e.pose = 'guard'; go(e, e.x + q * 12, e.y, .2); shake(5 + half * 2); kick(a0, 10 + half * 3); for (let i = 0; i < 9; i++) World.bit(e.x - q * rnd(30, 70), e.y + rnd(-20, 20), rnd(4, 40), q * rnd(90, 260), rnd(-20, 20), rnd(20, 120), i % 2 ? '#e0c08a' : '#b98a56', rnd(.4, .8), 1 + i % 2, 260); } half++; }
        if ((g -= dt) <= 0) { g = .035; World.dust(P.x + Math.cos(a) * 66, P.y + Math.sin(a) * 50, 2, 70 + 60 * u); if (rnd() < .5) G.fx.push({ k: 'ghost', x: P.x, y: P.y, t: 0, T: .16, ang: a }); } return r >= FULL;
      };
      // 쾅
      s.face = P.ang = a0; s.pose = { pose: 'hit', i: 0, off: -q * .3, lift: -.05, reach: 12, two: true, k: 400 }; const X = e.x - q * 20, Y = e.y; p.tip = K.zoomed(...World.project(X, Y, p.h)); spit(p, 30, 820); e.pose = 'rebound'; e.arm = null; G.fx.push({ k: 'cut', x: X, y: Y, a: a0, sc: 1.2, iron: true, big: true, mel: true, t: 0, T: .2 }, { k: 'quake', x: e.x, y: Y, s: 128, p: .4, low: true, a: a0, ax: P.x, ay: P.y, az: 40, t: 0, T: .25 }); Sound.play('crushbig'); Sound.pitch = .34; Sound.play('quake'); Sound.pitch = 1; Din.go(S => { S.bang(1.5, 108, .9); S.sub(.9, 1.5, 60); S.thump(300, 96, .3, 1); S.thump(190, 62, .8, .8, .02); S.grit(320, 90, 1.3, .7, { r: 24, hp: 50 }); S.debris(12, 1.1, .4, .2); });
      World.crack(X, Y + 8, 14, 46, true); V.white = calm ? .2 : .45; to(V, 'white', 0, .32); to(s, 'grey', .3, .1); shake(44); kick(a0, 84); G.freeze = .19; yield .03; go(e, e.x + q * 120, e.y - 2, .55); s.eye.f = 7; to(s.eye, 'x', e.x + q * 40, .5); to(s, 'zoom', .84, .5);
      // 땅울림
      let n = 0, w = 0; yield dt => { n += dt; motes(p, dt); if ((w -= dt) <= 0) { w = .05; const v = 1 - n / 1.15, R0 = 40 + n * 430; shake(20 * v); if (n < .5) World.dust(e.x, e.y, 2, 110); for (let i = 0; i < 9; i++) { const a = rnd(TAU), x = X + Math.cos(a) * R0, y = Y + Math.sin(a) * R0 * .75; World.dust(x, y, 1, 50); World.bit(x, y, 2, rnd(-20, 20), rnd(-8, 8), rnd(110, 260) * v, ['#e0c08a', '#b98a56', '#8f6a44'][i % 3], rnd(.35, .7), 1 + i % 2, 460); } } return n >= 1.15; }; s.pose = { off: -q * .5, lift: -.7, reach: 3, two: true, k: 7 }; yield .2;
    },
    /* 승자총통. 벼림질. 발을 걸어 넘어뜨리고 올라타 총구를 박은 채 멈춰 있다. 누르면 쾅, 쾅, 쾅, 쾅, 그리고 펑 */
    *gun(s, e, D, p, k) {
      const q = D.q; to(s, 'zoom', .6, .2); yield () => k.look === 'last'; to(s, 'zoom', .46, .3); s.eye.f = 12; yield () => k.big; V.white = calm ? .1 : .4; to(V, 'white', 0, .5); to(s, 'zoom', .72, .5); s.face = P.ang = q > 0 ? 0 : Math.PI; yield () => !G.skill; to(s.eye, 'x', e.x - q * 60, .5); yield () => !P.act; s.pose = { off: .4 * q, lift: -.5, reach: 0, k: 10 }; yield .1;
    },
    /* 각궁. 꿰뚫는 살. 제 눈으로 겨누고 끝까지 당긴 채 멈춰 있다. 놓으면 살을 따라 달려 그를 꿰뚫고, 다시 내려다본 마당으로 돌아온다 */
    *bow(s, e, D, p, k) {
      const q = D.q, a = Math.atan2(e.y - P.y, e.x - P.x); s.halt = null; yield () => k.look === 'rush'; Object.assign(s.eye, { x: (P.x + e.x) / 2 + q * 40, y: e.y - 40, f: 99 }); s.zoom = s.snap = .92; e.pose = 'rebound'; yield () => !k.fp; s.snap = .92; yield () => !G.skill; s.eye.f = 7; // 살이 지나간 자리가 한 박자 뒤에 터진다
      G.fx.push({ k: 'cut', x: e.x, y: e.y, a, sc: e.look.scale || 1, bow: 5, big: true, t: 0, T: .2 }); Sound.play('crushbig'); Din.go(S => S.bang(1.1, 126, .6)); V.white = calm ? .2 : .5; to(V, 'white', 0, .5); shake(32); kick(a, 66); G.freeze = .13; yield .03; for (let i = 0; i < 5; i++) { World.dust(e.x + q * (70 + i * 76), e.y + rnd(-10, 10), 7, 190); shake(10 - i); e.x += q * 7; yield .045; }
      yield* D.move([[e, e.x + q * 40, e.y, .34, 'skid']]); s.pose = { off: .3 * q, lift: -.5, reach: 1, draw: 0, k: 10 }; yield .1;
    }
  };

  /* ───────── 적장의 마지막 ─────────
     말없이 맞부딪쳐 시작하고, 전장을 넓게 쓰며 겨룬다. 마주 달려 엇갈리고, 내려찍는 칼 밑을 구르고, 쫓고 쫓기며 전장을 가로지르고, 머리 위를 뛰어넘고, 바위를 딛고 솟구치고, 서로를 노리며 돌다가 파고든다.
     자리를 옮기는 모습은 숨기지 않는다. 번쩍이거나 장면을 끊는 사이에 옮기지 말고, 달리고 뛰고 밀려나는 길을 처음부터 끝까지 보여 준다.
     금빛 불은 쳐내고 붉은 불은 피한다. 시간이 멈추면 마우스 한 번으로 벤다 */
  function* finish(s, e) {
    fight(false); bow(); if (G.gim) endTrial(); Object.assign(G, { gim: null, fx: [], items: [], fires: [], shots: [], zones: [] }); K.furl(); quiet(); Object.assign(e, { kneel: false, phase: 2, twin: null, book: null, lives: 1, hp: 1, voiceH: 300 }); Sound.music = 3;
    const D = duel(s, e), { C, FAR, BOTH, aim, flash, go, pose, meet, mid, fire, blade, follow, move, close, cross, orbit, press, leap } = D;

    // 말없이 맞부딪친다. 선 자리에서 그대로 달려들어 한칼을 나누고, 그 힘에 둘 다 뒤로 튕겨 난다
    to(V, 'bars', 1, .3); to(s, 'vig', .6, .5); s.eye = { x: World.cam.x, y: World.cam.y, k: 1, f: 12, free: 1 }; aim(); follow(BOTH, 1.2, 12, .7); yield* upright(s, e); aim(); e.pose = 'wind'; e.mv = 'cut'; s.pose = pose.rush(); Sound.play('dodge');
    { const x = clamp(e.x - D.q * 46, 150, W - 150), y = clamp(e.y, 200, H - 120), t = clamp(dist(P, e) / 950, .18, .5); yield* move([[P, x - D.q * 46, y + 3, t], [e, x + D.q * 48, y - 3, t]], () => aim()); }
    fire(2.4, 142); blade(2, 124); flash(.5); meet(...mid(), 1.8, 'crushbig'); yield .05; s.pose = pose.guard(); e.pose = 'guard'; Sound.play('jump');
    { const x = clamp(mid()[0], 420, W - 420), y = clamp(mid()[1], 430, 510); yield* move([[P, x - D.q * (FAR - 30), y, .6, 'leap'], [e, x + D.q * (FAR - 30), y - 2, .6, 'leap']], () => aim()); yield* move([[P, P.x - D.q * 30, P.y, .26, 'skid'], [e, e.x + D.q * 30, e.y, .26, 'skid']]); }
    // 하나. 양 끝에서 달려와 한가운데에서 엇갈린다
    e.pose = 'wind'; e.mv = 'cut'; s.pose = pose.wind(); yield .3; { const [x, y] = mid(); yield* close([x, y], .36); yield* cross([x + D.q * 240, y + 10], [x - D.q * 250, y - 12], .42, 1.7, 0); } yield .1;
    // 둘. 겐조가 솟구쳐 내려찍는다. 붉은 불은 받지 않고 그 밑을 굴러 빠져나간다
    follow(BOTH, 1.12, 9); e.mv = 'slam'; yield .2; Sound.play('jump'); shake(5); e.hop = { t: 0, h: 260, T: .66 }; const at = { x: P.x, y: P.y }; s.pose = pose.guard(); go(e, at.x, at.y - 2, .62); yield .34; s.pose = pose.roll(); Sound.play('dodge'); yield* move([[P, at.x + D.q * 210, at.y + 46, .3]]);
    e.hop = null; e.pose = 'hit'; G.zones = [{ k: 'circle', x: at.x, y: at.y, r: 150, t: 1, T: .9, fired: true, src: e, dmg: 0 }]; World.crack(at.x, at.y, 10, 40, true); World.dust(at.x, at.y, 16, 260); Sound.play('boom'); Sound.play('crushbig'); shake(24); flash(.3); yield .06; G.zones = []; aim(); s.pose = pose.wind(); yield .22;
    // 셋. 쫓고 쫓긴다. 내가 몰아붙이다가, 되받은 겐조가 전장 끝까지 몰아낸다
    follow(BOTH, 1.32, 12); s.pose = pose.rush(); yield* move([[P, e.x - D.q * 94, C.y, .24], [e, e.x, C.y - 2, .24, 'skid']]); aim(); yield* press(4, D.q, 74, .15); { const d = -D.q; e.pose = 'wind'; e.mv = 'cut'; e.mvBig = true; s.pose = pose.guard(); yield .2; fire(2.4, 142); s.pose = pose.parry(); yield .035; flash(.3); meet(...mid(), 1.5, 'parry'); go(P, P.x + d * 60, C.y, .16); yield .16; yield* press(7, d, 104, .17, true, true); }
    // 넷. 둘레를 쓰는 붉은 불을 뛰어넘어, 등 뒤로 내려서며 벤다
    follow(BOTH, 1.16, 9); e.pose = 'wind'; e.mv = 'spin'; s.pose = pose.guard(); yield .24; s.pose = pose.roll(); { const x = clamp(e.x + D.q * 116, 90, W - 90), y = e.y + 2; let cut = false; yield* leap(x, y, 400, .5, u => { if (u > .14 && !cut) { cut = true; fire(6.2, 172, 'spin', 1); shake(9); } if (u > .6) { aim(); s.pose = Object.assign(pose.wind(), { lift: 1.3, off: .4 * D.q }); } }); } aim(); blade(2, 124); e.pose = 'guard'; yield .035; flash(.3); meet(...mid(), 1.6, 'clang'); go(e, e.x + D.q * 26, e.y, .12); yield .2;
    // 다섯. 걷어차여 바위까지 날아간다. 꿰뚫는 창끝을 넘어 솟구치면, 바위가 대신 부서진다
    { const d = -D.q, L = G.covers.filter(c => (c.x - P.x) * d > 40).sort((a, b) => a.y - b.y || dist(a, P) - dist(b, P)), far = G.covers.slice().sort((a, b) => a.y - b.y)[0], rock = L[0] || far || { x: C.x + d * 380, y: 300, r: 40 }, k = Math.sign(e.x - rock.x) || D.q; fire(1.7, 120); e.mv = 'grab'; s.pose = { pose: 'stag', i: 0, off: 1.1 * D.q, lift: -.7, k: 20 }; meet(...mid(), 1.3, 'crush'); follow([...BOTH, [P, rock.x - k * 30, rock.y + 20]], 1.08, 12); s.face = Math.atan2(e.y - P.y, e.x - P.x); yield* leap(rock.x + k * (rock.r + 20), rock.y + 34, 120, .4); Sound.play('crush'); shake(12); World.dust(P.x, P.y, 12, 180); e.pose = ''; aim(); s.pose = pose.guard(); yield .1;
      e.pose = 'wind'; e.mv = 'thrust'; yield .34; const x = P.x, y = P.y, a = angTo(e, P), l = dist(e, P); e.ang = a; e.pose = 'hit'; G.fx.push({ k: 'thrust', by: e, red: 1, x: e.x, y: e.y - 18, a, s: Math.max(220, l * .96), t: 0, T: .2, c: '#ffd98a' }); Sound.play('heavy'); World.dust(e.x, e.y, 9, 160); go(e, x + k * 34, y - 2, .38); s.pose = pose.roll(); let hit = false;
      yield* leap(clamp(x + k * 330, 90, W - 90), C.y, 430, .66, u => { if (u > .5 && !hit) { hit = true; const i = G.covers.indexOf(rock); if (i >= 0) { G.covers.splice(i, 1); World.breakCover(rock); } Sound.play('boom'); Sound.play('crushbig'); shake(20); flash(.3); } if (u > .7) aim(); }); aim(); s.pose = pose.wind(); yield .16; }
    // 여섯. 쉬지 않고 엇갈린다. 곧게 달려들고, 크게 휘어 들어가고, 서로를 노리며 돌다가 파고든다. 뒤로 갈수록 빨라진다. 멈춘 자리가 곧 다음 걸음의 시작이다
    follow(BOTH, 1.14, 9, .8); Sound.pitch = 1; { const [x, y] = mid(); yield* close([C.x + (x - C.x) * .4, (y + C.y) / 2], .32); } yield* cross([C.x + D.q * 210, C.y + 58], [C.x - D.q * 250, C.y - 50], .4, 1.3, 1); yield .06;
    Sound.pitch = 1.06; yield* close([C.x, C.y], .46, 120); yield* cross([C.x + D.q * 250, C.y - 46], [C.x - D.q * 230, C.y + 44], .38, 1.4, 2); yield .08;
    Sound.pitch = 1.12; follow(BOTH, 1.14, 7, .72); yield* orbit(Math.PI * 1.12, 48, .95); yield* cross([C.x + D.q * 230, C.y + 34], [C.x - D.q * 240, C.y - 30], .34, 1.6, 3);
    Sound.pitch = 1.18; follow(BOTH, 1.14, 9, .8); yield* close([C.x + D.q * 40, C.y - 10], .32, -90); yield* cross([C.x + D.q * 220, C.y - 30], [C.x - D.q * 220, C.y + 26], .32, 1.6, 4);
    Sound.pitch = 1.24; yield* close([C.x, C.y], .28); yield* cross([C.x + D.q * FAR, C.y], [C.x - D.q * FAR, C.y - 2], .6, 1.8, 5);
    // 숨 한 번. 화면이 겐조에게서 내게로 천천히 건너온다. 그리고 마지막으로 달린다
    Sound.pitch = 1; aim(); s.pose = pose.guard(); e.pose = 'guard'; Sound.music = 0; Din.breath(0, .32); follow([[e]], 1.35, 6); yield .45; e.pose = 'wind'; e.mv = 'slam'; Sound.play('glint'); yield .4; follow([[P]], 1.8, 4.5); yield .4; s.pose = pose.wind(); Sound.play('sheath'); yield .45; follow(BOTH, 1.1, 9); yield .3;
    yield* sever(s, e, D);
    s.pose = { off: .9, lift: -.8 }; Sound.play('sheath'); yield .6; yield* say('gen', TALK.own, { on: e, hold: 1.5, after: .6 }); to(s, 'vig', 0, 1.4); to(s, 'grey', .25, 2); to(s, 'zoom', 1, 1.6); s.eye.f = 3.6; to(s.eye, 'x', POLE.x + 60, 1.6); to(s.eye, 'y', -70, 1.6); Din.lay('wind', .14, 1.5); yield 2.3; G.foes = []; G.boss = null; s.tick = null;
    Sound.play('break'); Din.snap(); shake(8); for (let i = 0; i < 14; i++) World.bit(POLE.x, POLE.y, 100 + rnd(20), rnd(-90, 90), rnd(-20, 20), rnd(40, 200), '#8a5f4a', rnd(.5, 1), 2, 520); yield .35; to(s.flag, 'fall', 1, 1.7); yield 1.5; Sound.play('boom'); shake(16); for (let i = 0; i < 34; i++) World.dust(POLE.x + i * 8, POLE.y + rnd(-10, 14), 1, 140); yield 1.6;
    Din.roar(1, true); yield 1.4; s.pose = null; s.face = -1.2; to(s.eye, 'x', P.x, 2); to(s.eye, 'y', P.y - 30, 2); to(s, 'zoom', .72, 2.4); to(s, 'grey', 0, 2); yield 1.2; Din.breath(0, .32); Din.breath(1.9, .26); yield 2.4;
  }

  /* ───────── 7. 끝 ─────────
     ages 는 세월을 건너뛰는 그림이다. V.from 의 그림자가 V.into 로 겹쳐진다([차림, 무기, 이름표]). age 는 0 에서 1 로, lit 는 빛이다. 눈발의 빛깔은 fleck, 덧그릴 것은 grayed */
  const shadowOf = (look, wk, k) => memo('shadow' + k, () => { const c = Pix.mk(90, 90), g = c.getContext('2d'), o = Pix.body(look, 'idle', 0), w = Pix.weapon(wk, 1.15, 1, 1); g.drawImage(w.img, 51 - w.c, 62 - w.c); g.drawImage(o.img, 42 - o.ox, 74 - o.oy); return [['#0b0714', c], ['#8fa6c4', c]].map(([col, s]) => { const n = Pix.mk(90, 90), h = n.getContext('2d'); h.drawImage(s, 0, 0); h.globalCompositeOperation = 'source-in'; h.fillStyle = col; h.fillRect(0, 0, 90, 90); return n; }); });
  const ages = (c, w, h, V) => {
    const u = V.age, cx0 = w / 2, cy0 = h * .57, z = 3.1 + u * .35, lit = V.lit; c.fillStyle = '#050308'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { c.fillStyle = `rgba(${40 + i * 7},${54 + i * 9},${92 + i * 12},${(.17 * lit).toFixed(3)})`; const r = 116 - i * 15; for (let y = -r; y <= r; y += 2) { const q = Math.sqrt(r * r - y * y) * 1.25 + (i * 7 + y) % 4; c.fillRect(Math.round(cx0 - q), Math.round(cy0 - 26 + y * .8), Math.round(q * 2), 2); } }
    for (const [k, a] of [[shadowOf(...V.from), 1 - u], [shadowOf(...V.into), u]]) { if (a <= 0) continue; const s = Math.round(90 * z), X = Math.round(cx0 - 44 * z), Y = Math.round(cy0 + 50 - 74 * z + 24); c.imageSmoothingEnabled = false; c.globalAlpha = Math.min(1, a * 1.5) * lit * .55; c.drawImage(k[1], X - 1, Y - 1, s, s); c.drawImage(k[1], X + 1, Y - 1, s, s); c.globalAlpha = Math.min(1, a * 1.5) * Math.min(1, lit * 1.4); c.drawImage(k[0], X, Y, s, s); c.globalAlpha = 1; }
    if (V.grayed) V.grayed(c, cx0, cy0, z, u, lit); c.fillStyle = V.fleck || '#dfe8f6'; for (let i = 0; i < 70; i++) { const t = V.t * (14 + i % 5 * 5), x = ((hash(i, 81) * w - t * 1.6) % w + w) % w, y = (hash(i, 82) * h + t) % h; if (hash(i, 83) < u) { c.globalAlpha = .75 * lit; c.fillRect(x | 0, y | 0, i % 6 ? 1 : 2, i % 6 ? 1 : 2); } } c.globalAlpha = 1;
  };
  /* 달리는 병사가 든 푸른 깃발 */
  const bearer = m => ({ get y() { return m.y - .5; }, draw(k) { const c = k.c, f = Math.cos(m.ang) < 0 ? -1 : 1, X = Math.round(k.px(m.x)) - f * 7, Y = Math.round(k.py(m.y)) - 8; c.fillStyle = '#1c1026'; c.fillRect(X - 1, Y - 45, 3, 46); c.fillStyle = '#a87a48'; c.fillRect(X, Y - 44, 1, 44); for (let i = 0; i < 20; i++) { const w = Math.round(Math.sin(k.T * 9 + i * .45) * (1 + i * .09)), x = X - f * (i + 1), h = 14 - (i > 15 ? (i - 15) * 2 : 0); c.fillStyle = '#1c1026'; c.fillRect(x, Y - 45 + w, 1, h + 2); c.fillStyle = Math.hypot(i - 8, 0) < 4 ? '#f6ead0' : i % 6 < 3 ? '#3f64a8' : '#35569a'; c.fillRect(x, Y - 44 + w, 1, h); if (Math.hypot(i - 8, 0) < 4) { c.fillStyle = '#3f64a8'; c.fillRect(x, Y - 44 + w, 1, 3); c.fillRect(x, Y - 44 + w + h - 3, 1, 3); } } } });
  /* 병사들이 승전을 외치며 곁을 지나 본대로 달려간다. 아무도 멈추지 않고, 나는 서서 그 소리를 듣는다.
     L 은 [외칠 말, 늦게 오는 시간, 높이]. 외칠 말이 숫자면 news 의 큰 외침, 글이면 머리 위에 작게 뜨는 외침이다 */
  function* news(s) {
    Object.assign(P, { x: clamp(P.x, 330, W - 330), y: clamp(P.y, 230, H - 300) }); s.hold = true; s.eye.f = 4; to(s.eye, 'x', P.x, 1); to(s.eye, 'y', P.y - 30, 1); to(s, 'zoom', .92, 1.2); Din.roar(.5, true); yield .9; s.face = 0;
    const side = 480 * Math.max(1, innerWidth / innerHeight / 1.778), Y = TALK.yell, L = [[0, 0, -92], ['', .35, 74], ['', .7, -150], [Y[0], 1, 118], [1, 1.6, -96], ['', 1.95, 82], [Y[1], 2.5, 132], ['', 2.9, -148], [Y[2], 3.5, 78], ['', 4, 126], [2, 4.7, -92], ['', 4.95, -150], [Y[3], 5.5, 84], [Y[1], 6.1, 136], ['', 6.6, 76], [3, 7.2, -96], [Y[0], 7.5, 88], ['', 7.8, -148], ['', 8.2, 128], ...Array.from({ length: 16 }, (_, i) => ['', .5 + i * .5 + rnd(-.12, .12), [164, -178, 104, -122][i % 4]])];
    const men = L.map(([what, late, dy], i) => { const v = 288 + rnd(-8, 8), m = person(ALLY[i % 3], P.x + side + late * 288, P.y + dy + rnd(-8, 8), { w: i % 4 === 1 ? 'hwando' : 'spear', spd: v, stay: true, r: 11, ang: Math.PI, yell: typeof what === 'string' ? what : '', at: P.x + side * rnd(.2, .55) }), end = { x: P.x - side - 60, y: P.y + dy, r: 14 }; for (let q = 0; q < 12 && G.covers.some(c => dist(c, end) < c.r + 40); q++) end.x -= 30; /* 바위 속으로는 달려갈 수 없다 */ m.goal = () => end; m.done = () => { m.off = true; }; if (i % 3 !== 1) m.pose = { off: .25, lift: 1.05 + i % 2 * .2 }; return m; }), flags = [men[5], men[13], men[25]].map(m => ({ m, o: bearer(m) })); for (const f of flags) s.cast.push(f.o);
    const big = men.filter((m, i) => typeof L[i][0] === 'number'); let eye = big[0], loud = [];
    s.tick = dt => { s.face = angTo(P, eye); for (const m of men) { if (m.off) { drop(s.cast, m); drop(s.folk, m); continue; } const d = dist(m, P); if (d < 56 && d > 0) m.y += Math.sign(m.y - P.y || 1) * 130 * dt; if (m.yell && m.x < m.at) { loud.push({ m, s: m.yell, t: 0 }); m.yell = ''; Din.cry(.1, Din.war, 190 + rnd(150), .7); } } for (const f of flags) if (f.m.off) drop(s.cast, f.o); loud = loud.filter(q => (q.t += dt) < 1.5); };
    s.paint = (c, k) => { const f = Math.round(19 * Math.max(.85, k)); c.font = `${f}px "Gowun Dodum","Malgun Gothic",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const q of loud) { const [x, y] = K.zoomed(...World.project(q.m.x, q.m.y, 104)), al = Math.min(1, q.t / .15, (1.5 - q.t) / .3), w = c.measureText(q.s).width; K.blot(c, x, y, w + f * .8, f * 1.1, f * .8, al * .85); c.globalAlpha = al; c.fillStyle = '#cfe0f4'; c.fillText(q.s, x, y); } c.globalAlpha = 1; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; };
    for (const [i, m] of big.entries()) { let w = 0; yield dt => (w += dt) > 8 || m.off || m.x < P.x + side * .84; eye = m; Din.cry(.16, Din.war, 200 + i * 30, .8); if (i === 1) Sound.play('gong'); if (i === 3) Din.roar(.8); yield* say('ally', TALK.news[i], { on: m, hold: [.35, 1, .9, .9][i], after: 0 }); }
    eye = men[men.length - 1]; let late = 0; yield dt => (late += dt) > 9 || men.every(m => m.off || m.x < P.x - side * .7); s.tick = null; s.face = Math.PI; yield .5; Din.roar(1.2, true); shake(3); yield 1.4; for (const m of men) { drop(s.cast, m); drop(s.folk, m); } for (const f of flags) drop(s.cast, f.o); s.paint = null; to(s, 'zoom', .66, 2.2); to(s.eye, 'y', P.y - 24, 2.2); Din.breath(.2, .28); yield 2.2;
  }
  function* ending() {
    let s = town(); if (!s || s.id !== 'camp') { K.blank(); s = campfield(W / 2, 420); become(LOOK.heir, ['hwando'], HEIR); s.flag.fall = 1; s.face = -1.2; s.zoom = s.snap = .72; s.eye = { x: P.x, y: P.y - 30, k: 1, f: 6 }; V.bars = 1; V.black = 1; to(V, 'black', 0, 1); Din.lay('wind', .1, 1); yield 1.4; } s.hold = true; yield* news(s);
    yield* say('me', TALK.end, { hold: 1.8, after: .5 }); s.pace = .42; s.lead = { x: P.x - 420, y: P.y + 60, r: 10 }; yield .9; to(V, 'black', 1, 2); yield 2.6; s.lead = null; /* 마을 쪽으로 걸음을 뗀다 */ Din.lay('wind', 0, 2);
    const q = K.board = { a: 'Chapter 1. 임진왜란 — 완료', b: '', t: 0 }; Sound.play('gong'); yield 4.6; q.off = q.t; yield 1.6; // 북쪽의 모래바람은 막간이 끝날 때 불어온다(spring.js)
  }

  K.PART.push([raid, '마을 습격'], [walk, '사내와 걷는 길'], [stand, '사내의 전장'], [inherit, '큰 나무 아래'], [push1, '돌파'], [general, '적장'], [ending, '끝']);
  /* spring.js 와 sarhu.js 가 빌려 쓰는 것 */
  return { TREE, FALL, PALI, CAMP, BACK, PUSH, pair, mate, bring, swarm, become, LOOK, ask, near, chief, muster, guide, company, runners, run, alone, lie, duel, upright, sever, bow, stakes, lost, broken, stuck, cart, keg, dead, plume, film, shadowOf, cutTo, bearer, body, tumble, drop, gone, tile, ages, KNEEL, DROOP, HEIR, HERO, ALLY, wood };
})();
