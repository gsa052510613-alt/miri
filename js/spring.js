'use strict';
/* 캠페인 막간: 20대, 잠깐의 봄날. 1장이 끝난 마을에 봄이 오고, 흙먼지 바람이 데려간다.
     장날(다시 선 마을을 연인과 걷는다), 그 나무 아래(술을 따르고 노을을 본다), 바람이 바뀌다(가만히 서 있는 채로 마을과 연인이 모래바람에 흩어지고, 전쟁터의 군인이 된다)
   싸움은 없다. 주인공의 얼굴은 다른 장면과 똑같이 그늘져 눈과 코가 보이지 않는다(LOOK.youth 에 soft 를 주지 않는다) */
Object.assign(TALK, {
  // 사용자의 설계안에 있는 말
  market: '예전엔 여기 다 불타서 아무것도 없었는데, 이제 사람 소리가 들리네.',
  rough: '이제 그 무거운 칼은 안 잡아도 되는 걸까? 당신 손, 아직도 너무 거칠어.',
  dreamt: '...응. 나도 그랬으면 좋겠어. 이상하지? 예전에... 아주 오래된 꿈에서, 누군가랑 이렇게 나란히 걸어본 것 같은 기분이 들어.',
  breeze: '...아니야, 그냥 헛소리. 오늘따라 바람이 좋네.',
  goodbye: '다녀와.',
  unsure: '(내가.. 연인..이 있었던가?)',
  // 장면을 잇느라 덧붙인 말. [말하는 이, 대사]
  dusty: '저 칼을 마지막으로 잡은 게 언제였더라.',
  meet1: [['her', '늦었네. 또 저 칼 보고 있었지?'], ['me', '...아니야. 볕이 좋아서.'], ['her', '거짓말. 가자, 오늘 장 서는 날이야.']],
  loud: '...응. 시끄러워서 좋다.',
  gift: [['her', '...이거, 나 주는 거야?'], ['me', '...어울릴 것 같아서.'], ['her', '잃어버리면 안 되겠네. 고마워.']],
  bloom: [['her', '우리, 그 나무에 가 볼까. 지금쯤 꽃이 한창일 거야.']],
  bitter: '나리 말씀이 맞았습니다. ...정말 쓰네요.', kind: [['her', '...좋은 분이었구나.'], ['me', '...응.']],
  spring: '몇 해 뒤, 봄 우물가에서 기다리는 사람에게 간다 장터를 함께 둘러본다 노리개를 고른다 그 나무에 술을 따른다 나란히 앉는다 수년 후, 북쪽의 모래바람이 불어오기 시작했다... 0123456789 썸녀'
});
const Spring = (() => {
  const K = Story.kit, { V, WHO, to, say, hint, quiet, person, hash } = K, { Buf, C, ramp, memo } = Pix, { spr, tile, glyph } = Scene, { LOOK, become, ask, near, drop, KNEEL, shadowOf } = War, INK = C('#1c1026'), town = () => Story.town;
  Object.assign(WHO, { her: { name: '연인', col: '#f9c6d3', high: 1.5 } });
  /* 교실에서 내 옆자리에 앉아 있던 아이와 머리 빛, 머리끈 빛이 같다. 그는 왜 마음이 쓰이는지 모른다 */
  Object.assign(LOOK, {
    youth: { hero: 1, kid: 3, robe: '#ece3d0', trim: '#7d9ab8', legs: '#d9cfb8', shoe: '#8a6a44', hair: '#32263a', scale: 1.05 },
    her: { girl: 1, shade: 1, robe: '#fbf3e4', trim: '#c4506e', skirt: '#dd6f88', hair: '#2c2636', ribbon: '#8f86a8', scale: .98 }
  });
 
  /* ───────── 물건 ───────── */
  const TH = ramp('#d8b878'), LOG = ramp('#8a5f4a');
  /* 벽에 기대어 둔 삿갓과 환도. 삿갓은 머리에 쓴 것(pix.js 의 satgat)과 같은 모양을 조금 작게, 비스듬히 눕힌 것이다 */
  const leaning = () => memo('leaning', () => { const b = new Buf(48, 50), S = ramp('#3a3350'), G2 = ramp('#e0a648'), H = ramp('#c9a468'); b.line(31, 46, 39, 8, 3.4, S); b.line(38.4, 12, 40, 4, 2.6, ramp('#2c7a72')); b.box(36.6, 12, 5, 1.8, G2[2]); b.line(32, 41, 34, 41.4, 1.6, G2[2]); b.line(35, 27, 38, 27.6, 1.4, ramp('#c8313c')[2]); const q = (x, y) => { x = (x - 1) * .92; y = (y + 17.5) * .92; return [18 + x * .92 + y * .39, 40 - x * .39 + y * .92]; }, L = (x0, y0, x1, y1, c, w = 1) => b.line(...q(x0, y0), ...q(x1, y1), w, c); b.poly([[1, -29.4], [4.6, -25.4], [14.4, -18.4], [8, -17], [-5.4, -17], [-12.4, -18.4], [-2.6, -25.4]].flatMap(p => q(...p)), H); for (const x of [-9, -5, -1.2, 3.2, 7.2, 11.2]) L(1, -28.6, x, -17.8, H[1]); L(-6.6, -21.4, 8.8, -21.4, H[3]); L(-11.6, -17.9, 13.6, -17.9, H[0], 1.3); b.outline(INK); return spr(b, 24, 46); });
  /* 장터의 가게(가가). 다듬지 않은 통나무 기둥에 삼베 차일이나 이엉을 얹고, 낮은 마루에 물건을 편다. 0 포목전, 1 방물전, 2 옹기와 짚신 */
  const HEMP = ramp('#cbb88f', .8), WOOD = ramp('#7d5a45'), PLANK = ramp('#a5805f'), stall = v => memo('gaga' + v, () => {
    const b = new Buf(132, 96), r = rng(v + 40), post = (x, y0, y1, k) => { b.line(x, y1, x + k, y0, 4.4, WOOD); for (let i = 0; i < 3; i++) b.box(x - 1 + k * (i / 3), y1 - 12 - i * 17, 2, 2, WOOD[0]); b.ell(x, y1, 4.6, 2, ramp('#8d86a0')); }, rope = (x0, y0, x1, y1) => b.line(x0, y0, x1, y1, 1, C('#b79a68'));
    post(20, 20, 74, 2); post(112, 22, 74, -2);
    /* 낮은 마루. 널빤지 사이가 벌어져 있고 멍석을 깔았다 */
    b.poly([18, 62, 114, 62, 122, 76, 10, 76], (x, y) => PLANK[(x - (y - 62) * (66 - x) * -.006 | 0) % 13 === 0 ? 0 : y < 64 ? 3 : 2]); b.poly([28, 63.6, 104, 63.6, 109, 74, 23, 74], (x, y) => TH[(x + (y & 1) * 2) % 5 === 0 ? 1 : y % 3 === 0 ? 1 : 2]); b.box(10, 76, 113, 4, (x, y) => PLANK[y > 77 ? 0 : 1]); for (const x of [14, 64, 114]) { b.box(x, 80, 5, 8, WOOD[1]); b.box(x, 80, 1, 8, WOOD[2]); }
    if (v === 0) {
      /* 장대에 걸친 무명과 삼베, 말아서 쌓은 옷감 */
      b.line(22, 33, 110, 31, 2, WOOD[2]); [['#e6dcc6', 30, 12, 24], ['#cbb88f', 45, 11, 19], ['#5f7090', 59, 12, 26], ['#e6dcc6', 75, 10, 17], ['#a9573f', 88, 11, 22]].forEach(([h, x, w, l], i) => { const R = ramp(h, .7); b.poly([x, 32, x + w, 32, x + w + (i % 2), 32 + l, x + 1, 33 + l], (X, Y) => R[(X - x) % 5 === 0 ? 1 : (X - x) % 5 === 1 ? 3 : Y > 28 + l ? 1 : 2]); });
      const roll = (x, y, l, h) => { const R = ramp(h, .7); b.line(x, y, x + l, y, 5, R[2]); b.line(x + 1, y - 1.6, x + l, y - 1.6, 1, R[3]); b.line(x + 1, y + 1.8, x + l, y + 1.8, 1, R[0]); b.ell(x, y, 2, 2.6, R[1]); b.set(x, y, R[0]); }; for (const [x, y, l, h] of [[30, 71, 20, '#e6dcc6'], [54, 71, 20, '#cbb88f'], [79, 71, 22, '#8a9270'], [34, 66, 18, '#5f7090'], [58, 66, 18, '#e6dcc6'], [83, 66, 17, '#c49a56']]) roll(x, y, l, h);
    }
    if (v === 1) {
      /* 방물장수의 궤짝과 부채, 줄에 매단 노리개, 옹기에 꽂은 꽃 */
      b.line(24, 36, 108, 35, 1.8, WOOD[2]); for (let i = 0; i < 7; i++) { const x = 30 + i * 8, R = ramp(['#b2443c', '#3f8a72', '#5f7090', '#c08a3c'][i % 4], .8); b.line(x, 36, x, 41, 1, INK); b.ell(x, 43, 2, 1.8, ramp(['#4fae8c', '#d8c9a0'][i % 2])); b.line(x, 45, x, 51 + i % 2, 2, R[2]); b.set(x, 52 + i % 2, R[1]); }
      b.box(28, 55, 24, 17, WOOD[1]); b.box(29, 55, 22, 2, WOOD[3]); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { b.box(30 + i * 11, 59 + j * 6, 9, 5, WOOD[2]); b.box(34 + i * 11, 61 + j * 6, 2, 1, C('#d8b25a')); } for (const [x, y, h] of [[60, 71, '#e6dcc6'], [72, 71, '#b86a5a']]) { const R = ramp(h, .7); b.poly([x, y, x - 6, y - 6, x - 2, y - 9, x + 4, y - 9, x + 7, y - 5], R[2]); for (const q of [-4, 0, 4]) b.line(x, y, x + q, y - 8, 1, R[1]); }
      { const O = ramp('#80503e'); b.ell(94, 68, 6.4, 5.6, O); b.box(90, 61, 9, 3, O[1]); for (let i = 0; i < 17; i++) { const x = 84 + r() * 20, y = 44 + r() * 13; b.line(94 + (x - 94) * .2, 61, x, y, 1, C('#6d7f52')); b.ell(x, y, 1.8, 1.6, ramp(['#e7a3b6', '#f2ead8', '#d8b25a'][i % 3])); } }
    }
    if (v === 2) {
      /* 줄줄이 매단 짚신과 크고 작은 옹기, 대바구니 */
      b.line(24, 36, 108, 35, 1.8, WOOD[2]); for (let i = 0; i < 8; i++) { const x = 30 + i * 10, y = 41 + i % 2 * 2; b.line(x, 36, x, y, 1, C('#b79a68')); for (const q of [-2.4, 2]) { b.ell(x + q, y + 5, 1.9, 4.4, TH[2]); b.ell(x + q, y + 4.4, .9, 2.6, TH[0]); } }
      const jar = (x, y, a, h, c) => { const O = ramp(c); b.fill(x - a, y - h, x + a, y, (u, w) => { const e = (y - w) / h; return Math.abs(u - x) < a * (e < .55 ? .62 + e * .7 : 1 - (e - .55) ** 2 * 1.7); }, (u, w) => { const q = (u - x) / a; return O[q < -.6 ? 1 : q < -.15 ? 3 : q < .45 ? 2 : q < .75 ? 1 : 0]; }); b.ell(x, y - h, a * .82, 2, O[0]); b.ell(x, y - h - .8, a * .82, 1.4, O[2]); }; jar(34, 73, 8, 17, '#80503e'); jar(50, 74, 6, 11, '#6a4540'); jar(63, 73, 7, 14, '#8a5a42'); for (const x of [80, 98]) { b.ell(x, 69, 8, 4.4, ramp('#b08a58')); b.ell(x, 67, 7, 2.6, C('#5f4634')); for (let i = -6; i < 7; i += 3) b.line(x + i, 68, x + i * .8, 73, 1, C('#8a6a44')); }
    }
    if (v === 0) { /* 삼베 차일. 가운데가 처지고 군데군데 기웠다 */ b.fill(4, 6, 128, 34, (x, y) => { const u = (x - 66) / 62, top = 12 + (1 - u * u) * -4 + Math.sin(x * .11) * .8, sag = 26 - Math.abs(u) * 3 + Math.cos(u * 9.4) * 2.6; return Math.abs(u) < 1 && y > top && y < sag; }, (x, y) => { const n = hash(x >> 1, y >> 1, 3), f = Math.sin(x * .3 + y * .1); return HEMP[y > 23 ? 1 : f > .8 ? 3 : f < -.86 ? 1 : n < .08 ? 1 : 2]; }); b.box(36, 14, 9, 7, HEMP[3]); b.box(83, 16, 8, 6, HEMP[1]); for (const [x, y, w, h] of [[36, 14, 9, 7], [83, 16, 8, 6]]) for (let i = 0; i < w; i += 2) { b.set(x + i, y, HEMP[0]); b.set(x + i, y + h - 1, HEMP[0]); } rope(6, 14, 0, 58); rope(126, 14, 131, 58); }
    else { /* 이엉을 얹은 지붕. 새끼줄로 눌러 맸고 끝이 고르지 않다 */ b.fill(2, 2, 130, 38, (x, y) => { const u = (x - 66) / 63, top = 5 + Math.abs(u) ** 2.4 * 17, low = 28 + hash(x, 3, v) * 6 - Math.abs(u) * 2; return Math.abs(u) < 1 && y > top && y < low; }, (x, y) => { const k = hash(x, y >> 2, 6 + v), u = (x - 66) / 63, e = (y - 5 - Math.abs(u) ** 2.4 * 17) / 26; return TH[e < .14 ? 3 : k < .28 ? 1 : e > .82 ? 0 : e < .5 && k > .72 ? 3 : 2]; }); for (let i = -4; i <= 4; i++) rope(66 + i * 10, 6 + i * i * .6, 66 + i * 14.6, 28); for (let x = 8; x < 125; x++) { const u = (x - 66) / 63, y = 17 + Math.abs(u) ** 2.4 * 7; if (b.get(x, y | 0)) b.set(x, y, TH[0]); } b.box(48, 4, 36, 3, TH[1]); }
    b.outline(INK); return spr(b, 66, 88);
  });
  /* 땅에 편 좌판 */
  const mat = v => memo('mat' + v, () => { const b = new Buf(80, 34), r = rng(v + 9); b.poly([10, 8, 72, 8, 78, 30, 2, 30], (x, y) => TH[(x + y) % 5 === 0 ? 1 : y < 10 ? 3 : 2]); for (let i = 0; i < 13; i++) { const x = 12 + (i % 5) * 13 + r() * 4, y = 13 + (i / 5 | 0) * 6 + r() * 2, R = ramp(v === 0 ? ['#a9573f', '#7d8f5a', '#c49a56'][i % 3] : v === 1 ? ['#a5805f', '#80503e'][i % 2] : ['#d8a3ae', '#ece4d2', '#d8bd84'][i % 3]); b.ell(x, y, 3.6, 2.8, R); if (v === 0) b.line(x, y - 3, x + 1, y - 5, 1, C('#5f8a5a')); } b.outline(INK); return spr(b, 40, 26); });
  /* 노리개. 옥 매듭에 붉은 술이 달렸다. 2장에서는 품속에 있다 */
  const norigae = ash => memo('norigae' + (ash ? 'ash' : ''), () => { const b = new Buf(15, 25), J = ramp(ash ? '#5f7f78' : '#4fc49a'), R = ramp(ash ? '#6a5258' : '#d8433c'), G2 = ramp(ash ? '#7d705e' : '#e0a648'); b.line(7, 1, 7, 6, 1, R[2]); b.ell(7.5, 8.5, 4, 3.6, J); b.set(6, 7, C(ash ? '#a9bdb6' : '#e8fff4')); b.set(7, 8, C('#1d7a63')); b.box(6, 12, 3, 2, G2[2]); for (const x of [-2.4, 0, 2.4]) b.line(7.5 + x * .5, 14, 7.5 + x, 22, 1.8, R[x ? 1 : 2]); b.box(4, 22, 7, 1, R[0]); if (ash) for (const [x, y, c] of [[5, 9, '#2c2630'], [9, 7, '#2c2630'], [5, 17, '#2c2630'], [10, 19, '#1c1622'], [6, 21, '#1c1622'], [9, 21, '#c8582e'], [4, 20, '#1c1622'], [8, 13, '#2c2630']]) b.set(x, y, C(c)); /* 3장: 그을린 노리개 */ b.outline(INK); return spr(b, 7, 24); });
  /* 손에 든 크기 */
  const tiny = () => memo('noriS', () => { const b = new Buf(7, 13), R = ramp('#d8433c'); b.line(3, 1, 3, 2, 1, R[2]); b.box(2, 3, 3, 3, ramp('#4fc49a')[2]); b.set(2, 3, C('#e8fff4')); b.box(3, 6, 1, 1, C('#e0a648')); b.box(2, 7, 3, 4, (x, y) => R[(x + y) % 2 + 1]); b.outline(INK); return spr(b, 3, 6); });
  /* 화면 한가운데에 크게 비치는 노리개. al 은 짙기 */
  function charm(c, k, al, T = 0, ash = 0) {
    const o = norigae(ash), z = Math.max(4, Math.round(6.4 * k)), w = innerWidth / 2, h = innerHeight * .34, sw = Math.sin(T * 1.7) * .1; K.blot(c, w, h, 90 * k, 120 * k, 64 * k, al * .9); c.save(); c.globalAlpha = al; c.imageSmoothingEnabled = false; const g = c.createRadialGradient(w, h, 4, w, h, 150 * k); g.addColorStop(0, 'rgba(255,214,190,.34)'); g.addColorStop(1, 'rgba(255,214,190,0)'); c.fillStyle = g; c.fillRect(w - 160 * k, h - 160 * k, 320 * k, 320 * k); c.translate(w, h - 12 * z); c.rotate(sw); c.drawImage(o.img, -o.ox * z, 0, o.img.width * z, o.img.height * z); c.restore();
  }
  /* 손에 들어 건네는 작은 것. a 와 b 사이를 u 만큼 */
  const token = (a, b) => ({ u: 0, get y() { return Math.max(a.y, b.y) + 2; }, draw(k) { const o = tiny(), u = this.u, x = a.x + (b.x - a.x) * (.24 + u * .5), y = a.y + (b.y - a.y) * u; k.c.drawImage(o.img, Math.round(k.px(x)) - o.ox, Math.round(k.py(y, 30 + Math.sin(u * Math.PI) * 5)) - o.oy); } });

  /* ───────── 다시 선 마을 ───────── */
  const LEAN = { x: 862, y: 118 }, STALL = [[1140, 500, 0], [1285, 512, 1], [1430, 528, 2]], MAT = [[1150, 742, 0], [1300, 770, 1], [1420, 738, 2]], WELL = { x: 1010, y: 632 }, SHOP = { x: 1285, y: 556 };
  const PEOPLE = [{ robe: '#d6cbb2', trim: '#8a7048', hat: 'band', legs: '#cfc4ac', shoe: '#8a6a44', hair: '#32263a' }, { robe: '#a9c0b0', trim: '#5f7f6a', hat: 'rag', legs: '#c9bda4', shoe: '#8a6a44', beard: 2 }, LOOK.elder, { girl: 1, robe: '#f2e6b8', trim: '#5f7f9a', skirt: '#6f8fb8', hair: '#3a2c34', ribbon: '#c8313c' }, { girl: 1, robe: '#dfeadf', trim: '#8a5a6a', skirt: '#8a7fae', hair: '#4a3a3c', ribbon: '#e0a648', scale: 1.02 }, { kid: 2, robe: '#e8c9a0', trim: '#a05a4c', legs: '#d6c6a2', shoe: '#9c7a4c', hair: '#32263a', scale: .74, soft: 2 }, { girl: 1, robe: '#f6d6a0', trim: '#c4506e', skirt: '#e88a9a', hair: '#2c2430', ribbon: '#c8313c', scale: .74 }];
  /* o.quiet 면 해 질 녘이라 장이 걷히고 사람이 없다 */
  function village(o, x, y) {
    const s = K.raise(Object.assign({ spring: 1, sickle: false, day: 10, dusk: 14, mix: 0, air: 2, wx: 96, leaf: ['#f4b4cb', '#8cc473', '#fbd7e1', '#79b87c'], x, y, walls: wall => { for (const [a, b] of STALL) if (!o.open) wall(a, b - 14, 3, 40, 26); },
      extra: add => { if (o.open) return; for (const [a, b, v] of STALL) add(stall(v), a, b); if (!o.quiet) for (const [a, b, v] of MAT) add(mat(v), a, b); for (const [a, b, c] of [[1060, 452, '#cbb88f'], [1508, 480, '#8a97a8']]) add(null, a, b, { flag: c }); for (const [a, b, i] of [[640, 268, 0], [330, 330, 2], [1370, 330, 3], [700, 860, 1]]) add(Pix.tree(20 + i, o.leaf ? o.leaf[i] : i % 2 ? '#fbd7e1' : '#f4b4cb', '#7a5244', 1.05), a, b, { tall: 1 }); }
    }, o), x, y); if (!o.open) for (const [a, b] of [[640, 268], [330, 330], [1370, 330], [700, 860]]) G.covers.push({ x: a, y: b - 8, r: 22 });
    s.lean = { y: LEAN.y, draw(k) { const q = leaning(); k.c.drawImage(q.img, Math.round(k.px(LEAN.x)) - q.ox, Math.round(k.py(LEAN.y)) - q.oy); } }; s.cast.push(s.lean); return s;
  }
  /* 옆에서 나란히 걷는다. 조금 벌어지면 따라붙는다 */
  function beside(s, e, d = 44) { s.side = P.x > e.x ? -1 : 1; e.spd = 236; return () => { const q = { x: P.x + s.side * d, y: P.y + 6 }; if (Math.hypot(P.vx, P.vy) > 60 && Math.abs(P.vx) > 40) s.side = P.vx > 0 ? -1 : 1; if (dist(e, q) > 40 && !e.goal) { e.stay = true; e.goal = () => ({ x: P.x + s.side * d, y: P.y + 6, r: 12 }); e.done = () => { e.stay = false; }; } }; }
  /* 정한 자리들을 천천히 돌아다닌다 */
  function amble(e, L, rest) { let i = 0, t = rnd(rest); return dt => { if (e.goal || (t -= dt) > 0) return; const [x, y] = L[i++ % L.length]; t = rnd(.4, 1) * rest; e.goal = () => ({ x, y, r: 12 }); }; }
  const talk = function* (L, her) { for (const [who, t] of L) yield* say(who, t, { on: who === 'her' ? her : P, after: .45 }); };
  function crowdOf(s) {
    const T = []; for (const [i, [x, y]] of STALL.entries()) drop(s.folk, person(PEOPLE[[4, 2, 1][i]], x + [8, -10, 6][i], y - 58, { stay: true, ang: 1.57 })); // 파는 사람이 뒤에 서 있다고 가게가 늘 비쳐 보이지는 않게 한다
    for (const [l, x, y, a] of [[0, 1112, 552, -1.2], [3, 1172, 556, -1.8], [1, 1452, 584, -1.6], [2, 1176, 786, -1.4], [4, 1330, 808, -1.6]]) person(PEOPLE[l], x, y, { stay: true, ang: a });
    const a = person(PEOPLE[0], 600, 470, { spd: 92, stay: true }), b = person(PEOPLE[3], 1420, 660, { spd: 84, stay: true }); T.push(amble(a, [[860, 700], [420, 500], [700, 330]], 5), amble(b, [[1090, 700], [1250, 690], [1080, 420]], 6));
    const L = [[560, 560], [720, 640], [820, 520], [640, 440], [480, 520]], c = person(PEOPLE[5], 560, 560, { spd: 205, stay: true, r: 9 }), d = person(PEOPLE[6], 510, 600, { spd: 196, stay: true, r: 9 }); T.push(amble(c, L, .2)); T.push(dt => { if (!d.goal && dist(d, c) > 46) d.goal = () => ({ x: c.x, y: c.y, r: 34 }); }); /* 쫓고 쫓기는 아이들 */ return dt => { for (const f of T) f(dt); };
  }
  function* market() {
    K.blank(); V.black = 1; const s = village({}, 812, 208), key = input.touch ? '회피 단추' : 'E'; become(LOOK.youth, ['nat']); P.bare = true; P.ang = -1.2; s.hold = true; s.face = -1.1; V.bars = 1;
    const folk = crowdOf(s), her = s.her = person(LOOK.her, WELL.x, WELL.y, { stay: true, ang: -2.4, r: 12 }); let by = null; s.tick = dt => { folk(dt); if (by) by(); };
    Din.lay('wind', .025, 3); Sound.music = 7; K.cap = '몇 해 뒤, 봄'; s.eye = { x: LEAN.x, y: LEAN.y - 14, k: 1, f: 99 }; s.zoom = s.snap = .5; to(V, 'black', 0, 2.6); yield 4.4; s.eye.f = 3; to(s.eye, 'x', P.x, 1.8); to(s.eye, 'y', P.y - 26, 1.8); yield 1.6; yield* say('me', TALK.dusty, { hold: 1.8 }); s.face = 1.1; to(s, 'zoom', 1, 1.8); to(s.eye, 'k', 0, 1.8); yield 1.2; to(V, 'bars', 0, .8); s.face = null; s.hold = false;
    // 우물가까지 걸어간다. 가는 길에 둘러볼 곳이 있다
    s.goal = { x: WELL.x, y: WELL.y, h: 52 }; hint('우물가에서 기다리는 사람에게 간다'); s.spots = K.SPOTS2.map(([x, y, r, t]) => ({ x, y, r, s: t, label: '살펴본다' })); yield () => near(P, her, 96) && !Story.line; s.spots = []; s.goal = null; quiet(); s.hold = true; to(V, 'bars', .7, .6); her.stay = false; s.face = angTo(P, her); to(s, 'zoom', .84, 1); yield .7; yield* say('me', TALK.unsure, { on: P, after: .7 }); yield* talk(TALK.meet1, her);
    to(V, 'bars', 0, .6); to(s, 'zoom', 1, .8); s.face = null; by = beside(s, her); s.hold = false; s.goal = { x: 1285, y: 612, h: 60 }; hint('장터를 함께 둘러본다'); yield () => dist(P, { x: 1285, y: 612 }) < 90 || P.x > 1190 && P.y > 540 && P.y < 720; quiet(); s.goal = null; s.hold = true; s.eye = { x: 1285, y: 560, k: 0, f: 4 }; to(s.eye, 'k', 1, 1.2); to(V, 'bars', .8, .8); yield 1.2; s.face = null; her.ang = -1.57; her.stay = true; yield .5; yield* say('her', TALK.market, { on: her, after: .5 }); yield* say('me', TALK.loud, { on: P, after: .5 }); her.stay = false;
    // 노리개를 골라 건넨다
    to(s.eye, 'k', 0, .8); to(V, 'bars', 0, .6); s.face = null; s.hold = false; yield* ask(s, SHOP.x, SHOP.y, 66, 92, '노리개를 고른다', `꽃과 노리개를 파는 가게에서 ${key} 로 노리개를 고른다`); by = null; s.eye = { x: SHOP.x, y: SHOP.y + 20, k: 0, f: 5 }; to(s.eye, 'k', 1, .7); to(V, 'bars', 1, .7); to(s, 'zoom', .62, 1.3); her.goal = () => ({ x: SHOP.x + 34, y: SHOP.y + 40, r: 8 }); s.lead = { x: SHOP.x - 26, y: SHOP.y + 40, r: 8 }; let w = 0; yield dt => (w += dt) > .5 && !her.goal && dist(P, s.lead) < 12 || w > 4; s.lead = null; P.vx = P.vy = 0; her.goal = null; her.run = false; her.stay = true; her.ang = angTo(her, P); s.face = angTo(P, her); yield .4;
    Sound.play('ui'); const q = token(P, her); s.cast.push(q); s.pose = { reach: 5 }; to(q, 'u', 1, 1.4); Din.go(S => { for (let i = 0; i < 3; i++) S.metal(1400 + i * 340, .5, .05, .5, i * .13, 4); }); yield 1.5; s.pose = null; for (let i = 0; i < 9; i++) World.bit(her.x - 8, her.y, rnd(26, 44), rnd(-24, 24), rnd(-10, 10), rnd(8, 40), ['#f7cbd9', '#ffffff', '#6ff0c0'][i % 3], rnd(.7, 1.3), 1, 20); yield* talk(TALK.gift, her); drop(s.cast, q); yield .5; yield* talk(TALK.bloom, her); to(V, 'black', 1, 1.4); yield 1.7;
  }

  /* ───────── 그 나무 아래 ───────── */
  const TREE = { x: 760, y: 26 }, MOUND = { x: 632, y: 58 }, SEAT = { x: 902, y: 70 }, lane = x => 470 - 356 * (u => u * u * (3 - 2 * u))(clamp((x - 180) / 560, 0, 1)); // 언덕 끝에 선 나무. 그 뒤로 바로 하늘이다. lane 은 거기까지 오르는 길
  const meadow = (MX, MY) => Pix.land('meadow', () => {
    const U = World.U, KY = World.KY, w = Math.ceil((W + MX * 2) / U), h = Math.ceil((H + MY * 2) * KY / U), b = new Buf(w, h), d = b.d, G4 = ['#5fa35c', '#7abf66', '#97d272', '#c9ea90'].map(C), E = ramp('#d9b888', .6), r = rng(77);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * U - MX, Y = y * U / KY - MY, n = tile(x * .9 | 0, y * 1.2 | 0), z = hash(x >> 1, y, 5), q = Math.abs(Y - lane(X) - Math.sin(X * .011) * 14) * (X > 180 && X < 740 ? .72 : 1) - 34 + Math.max(0, X - 560) * .13 + (n - .5) * 34 + (z - .5) * 10; d[y * w + x] = q < 0 ? E[n + z * .2 < .4 ? 1 : n > .72 ? 3 : 2] : G4[n + z * .16 < .34 ? 0 : n < .6 ? 1 : 2]; }
    const isG = v => v === G4[0] || v === G4[1] || v === G4[2]; for (let i = 0; i < 6400; i++) { const x = r() * w | 0, y = r() * h | 0; if (isG(b.get(x, y))) b.line(x, y, x + (r() - .5) * 4, y - 2 - r() * 4, 1, G4[r() < .34 ? 3 : r() < .6 ? 2 : 0]); } for (let i = 0; i < 900; i++) { const x = r() * w | 0, y = r() * h | 0; if (!isG(b.get(x, y))) continue; b.box(x, y, 2, 2, C(['#ffffff', '#ffe08a', '#f7a9c4', '#c9a4e8'][r() * 4 | 0])); b.set(x + 1, y + 2, G4[0]); }
    for (let i = 0; i < 700; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 96, x = (TREE.x + MX) / U + Math.cos(a) * q, y = (TREE.y + 20 + MY) * KY / U + Math.sin(a) * q * .5; b.box(x, y, r() < .4 ? 2 : 1, 1, C(['#f7cbd9', '#ffe3e6', '#e7a9c0'][r() * 3 | 0])); } return b.canvas(); // 나무 아래에 쌓인 꽃잎
  });
  const mound = () => memo('mound', () => { const b = new Buf(74, 48), S = ramp('#98909e'); b.ell(37, 40, 34, 7, C('#4f8a50')); b.fill(6, 10, 68, 42, (x, y) => ((x - 37) / 31) ** 2 + ((y - 42) / 31) ** 2 < 1 && y < 43, ramp('#6aa858', 1.1)); const r = rng(3); for (let i = 0; i < 90; i++) { const a = r() * Math.PI, q = Math.sqrt(r()) * 28, x = 37 + Math.cos(a) * q, y = 42 - Math.sin(a) * q; b.line(x, y, x + (r() - .5) * 3, y - 2 - r() * 2, 1, C(y < 24 ? '#c9ea90' : x > 44 ? '#3f7a4a' : ['#4a8a50', '#a4dc80', '#6fb060'][r() * 3 | 0])); } b.box(58, 26, 9, 17, S); b.box(57, 25, 11, 3, S[3]); for (const [x, y] of [[20, 38], [30, 41], [47, 40]]) { b.box(x, y, 2, 2, C('#ffffff')); } b.outline(INK); return spr(b, 37, 42); });
  /* 나란히 앉은 뒷모습. lean 이면 그의 어깨에 기댄다 */
  const pairOf = lean => memo('pairback' + lean, () => {
    const b = new Buf(66, 50), R = ramp('#ece3d0'), V2 = ramp('#7d9ab8'), S = ramp('#dd6f88'), J = ramp('#fbf3e4'), H = ramp('#32263a'), H2 = ramp('#2c2636'), sk = ramp('#c98f74'), q = lean ? -4 : 0;
    b.ell(21, 41, 13, 5, ramp('#d9cfb8')); b.poly([12, 41, 13, 25, 17, 22, 26, 22, 30, 25, 31, 41], R); b.poly([15, 38, 15, 24, 27, 24, 28, 38], V2); b.line(21.5, 24, 21.5, 37, 1, V2[1]); b.box(19.4, 18, 5, 5, sk[1]); b.box(15.4, 13, 2, 3, sk[1]); b.box(26, 13, 2, 3, sk[2]); b.ell(21.6, 12.6, 6, 5.8, H); b.ell(21.6, 5.8, 2.3, 2.3, H); b.line(16, 11, 27.4, 11, 1.4, C('#e8dcc4'));
    b.ell(45, 41, 16, 5.4, S); b.poly([32, 42, 37, 30, 51, 30, 59, 42], S); for (const x of [38, 44, 50]) b.line(44 + (x - 44) * .4, 31, x + (x - 44) * .6, 41, 1, S[1]); b.poly([37 + q * .3, 31, 38 + q * .5, 24, 41 + q * .6, 22, 48 + q * .5, 22, 51 + q * .4, 25, 52, 31], J); b.box(42 + q * .8, 18.4, 4.6, 4.4, sk[1]); b.ell(44.4 + q, 13.4, 5.8, 5.6, H2); b.line(44.6 + q, 16, 45.4 + q * .7, 30, 3.4, H2); b.line(45.4 + q * .7, 29, 45.8 + q * .6, 33, 2.6, C('#8f86a8')); b.line(41 + q, 9.6, 46 + q, 8.8, 1, H2[3]); b.outline(INK); return spr(b, 32, 44);
  });
  /* 언덕 너머의 하늘과 낮은 산. 낮(0)과 노을(1) 두 벌을 그려 두고 s.mix 로 섞는다. 해는 s.sink 가 0 에서 1 로 가며 산 뒤로 넘어간다 */
  const SKY = [['#5fb2ea', '#7cc4f0', '#9ad3f2', '#b8e0f2', '#cdeaf4', '#dff1f2', '#f0f4e4'], ['#6a66ae', '#8f74b6', '#bd84b4', '#e392a4', '#f7a48c', '#ffbf86', '#ffdc98']], HILL = [['#b9dcdf', '#97cbb8', '#74b488'], ['#dd8d92', '#ac6c8c', '#76507c']];
  const VH = 150, heaven = v => memo('heaven' + v, () => { const b = new Buf(560, VH), S = SKY[v].map(C); b.box(0, 0, 560, VH, (x, y) => { const q = y / VH * 6.4, i = Math.min(6, q | 0); return S[Math.min(6, i + (q - i > [.2, .7, .45, .95][(x & 1) + (y & 1) * 2] ? 1 : 0))]; }); const w = C(v ? '#ffd2a4' : '#ffffff'), e = C(v ? '#e08a9c' : '#dcebf2'), r = rng(6 + v); for (let i = 0; i < 12; i++) { const x = r() * 500, y = 34 + r() * 74, l = 26 + r() * 60; for (let j = 0; j < 5; j++) { const o = r() * l * .5, q = l * (.3 + r() * .5); b.box(x + o, y + j, q, 1, j > 2 ? e : w); } } return b.canvas(); });
  const range3 = v => memo('range3' + v, () => { const b = new Buf(640, 60); HILL[v].forEach((h, i) => { const R = ramp(h, .5); for (let x = 0; x < 640; x++) { const y = 26 + i * 11 - (Math.sin(x * .013 + i * 2.1) * 9 + Math.sin(x * .031 + i) * 5 + Math.sin(x * .09 + i * 4) * 1.6) * (1 - i * .16); b.box(x, y, 1, 60 - y, (a, q) => q < y + 1.6 ? R[3] : hash(a >> 1, q, i) < .06 ? R[1] : R[2]); } }); return b.canvas(); });
  function sunset(k, hz) {
    const s = town(), c = k.c, u = s.mix || 0, w = k.size[0], dx = Math.round((World.cam.x - 760) * .02), y0 = hz - VH; c.fillStyle = SKY[0][0]; if (y0 > 0) c.fillRect(0, 0, w, y0); for (const [v, a] of [[0, 1], [1, u]]) { if (a <= 0) continue; c.globalAlpha = a; if (v && y0 > 0) { c.fillStyle = SKY[1][0]; c.fillRect(0, 0, w, y0); } for (let x = 0; x < w; x += 560) c.drawImage(heaven(v), x, y0); }
    if (u > .05) { const X = Math.round(w * .62) - dx, Y = Math.round(hz - 58 + (s.sink || 0) * 46); for (const [r, a, col] of [[70, .12, '#ffe0a0'], [48, .16, '#ffe0a0'], [31, .26, '#ffecbc'], [18, 1, '#fff4d2']]) { c.globalAlpha = a * u; c.fillStyle = col; for (let v = -r; v <= r; v++) { const q = Math.round(Math.sqrt(r * r - v * v)); c.fillRect(X - q, Y + v, q * 2, 1); } } c.globalAlpha = .6 * u; c.fillStyle = '#f7a48c'; for (const [v, l] of [[3, 22], [8, 30], [12, 20]]) c.fillRect(X - l + 8, Y + v, l * 2 - 12, 1); }
    for (const [v, a] of [[0, 1], [1, u]]) if (a > 0) { c.globalAlpha = a; for (let x = -40 - dx; x < w; x += 640) c.drawImage(range3(v), x, hz - 54); } c.globalAlpha = 1;
  }
  /* 무덤 앞의 낮은 상석. 술잔을 올린다 */
  const slab = () => memo('sangseok', () => { const b = new Buf(30, 12), S = ramp('#a79fae'); b.poly([4, 3, 26, 3, 28, 7, 2, 7], (x, y) => hash(x, y, 5) < .1 ? S[2] : S[3]); b.box(2, 7, 26, 3, (x, y) => y > 8 ? S[0] : S[1]); b.outline(INK); return spr(b, 15, 9); });
  /* 사내가 남긴 것과 같은 호리병(war.js 의 gourd). (x, y) 는 아랫배의 가운데, a 는 주둥이가 향하는 쪽 */
  const flask = (b, x, y, a) => { const R = ramp('#c98f4a'), u = Math.cos(a), v = Math.sin(a), p = n => [x + u * n, y + v * n]; b.line(...p(6), ...p(10), 2.2, C('#7a4a34')); b.ell(...p(5.8), 2.9, 2.7, R[2]); b.ell(x, y, 4.5, 4.2, R[1]); b.ell(x - .7, y - .7, 3.3, 3, R[2]); b.box(x - 2.4, y - 2.4, 1.6, 1.6, R[3]); const [m, n] = p(3.6); b.line(m - v * 2.3, n + u * 2.3, m + v * 2.3, n - u * 2.3, 1.1, C('#c8313c')); };
  /* 무릎 꿇은 그의 두 팔. 왼쪽을 보고 있고 (0, 0) 은 무릎 꿇은 자리다. 0 무릎에 얹은 손, 1 병을 세워 든다, 2 들어 올린다, 3 기울여 따른다, 4 앞으로 뻗어 놓는다 */
  const POUR = [null, [-12, -8, -1.57], [-13, -18, -2.4], [-13, -23, 2.66]], armsOf = n => memo('pourer' + n, () => {
    const b = new Buf(52, 42), R = ramp('#ece3d0'), V2 = ramp('#7d9ab8'), sk = ramp('#c98f74'), O = (x, y) => [x + 38, y + 36], arm = (x, y, far) => { const q = far ? 1 : 2, m = [(x - 2) / 2 + 1, (y - 8) / 2 + 1.6]; b.line(...O(-2, -8.4), ...O(...m), 3.6, R[q]); b.line(...O(...m), ...O(x + 1.4, y + .4), 3.2, R[q]); if (!far) b.line(...O(m[0], m[1] + 1.6), ...O(x + 1.4, y + 2), 1, R[1]); }, fist = (x, y) => { b.box(...O(x - 1.5, y - 1.5), 3, 3, sk[2]); b.set(...O(x - 1, y + 1), sk[1]); };
    const f = POUR[n]; if (f) { const [x, y, a] = f, h2 = [x + Math.cos(a) * 4.4 + .6, y + Math.sin(a) * 4.4 + 2.8], h1 = [x + 2.6, y + 3]; arm(...h2, 1); flask(b, ...O(x, y), a); arm(...h1); fist(...h1); fist(...h2); } else if (n) { arm(-15, -6); fist(-16, -6); } else { arm(-6, -4.4); fist(-7, -4.4); }
    b.outline(INK); return spr(b, 38, 36);
  });
  /* 술을 올리는 자리. 잔(cup 0~1 은 찬 만큼)과 내려놓은 병(set)은 노을이 질 때까지 그대로 남고, 팔(n)은 그가 무릎 꿇은 동안에만 그린다.
     술줄기는 병 주둥이에서 잔으로 곧게 떨어진다. a 는 줄기의 앞머리, b 는 꼬리가 내려온 만큼 */
  const ALTAR = { x: MOUND.x + 20, y: MOUND.y + 38 }, KNEES = { x: MOUND.x + 80, y: MOUND.y + 42 };
  const offering = () => { const o = { n: -1, cup: -1, set: false, a: 0, b: 0, t: 0 }; o.gift = { y: ALTAR.y + .5, draw(k) {
    const c = k.c, X = Math.round(k.px(KNEES.x)) - 23, Y = Math.round(k.py(ALTAR.y)) - 5; if (o.set) { const f = memo('flask', () => { const b = new Buf(14, 20); flask(b, 7, 14, -1.57); b.outline(INK); return spr(b, 7, 18); }); c.drawImage(f.img, X + 13 - f.ox, Y + 7 - f.oy); }
    if (o.cup >= 0) { const f = memo('jan', () => { const b = new Buf(11, 8), S = ramp('#e9e2d2'); b.poly([1.4, 2, 9.4, 2, 7.6, 6, 3.4, 6], S); b.ell(5.4, 2.4, 4, 1.4, S[3]); b.outline(INK); return spr(b, 5, 6); }); c.drawImage(f.img, X - f.ox, Y - f.oy); c.fillStyle = o.cup > .25 ? '#fffdf4' : '#8f8578'; c.fillRect(X - 2, Y - 4, 5, 1); }
  } }; o.arms = { y: KNEES.y + .5, draw(k) {
    if (o.n < 0) return; const c = k.c, f = armsOf(o.n), X = Math.round(k.px(KNEES.x)), Y = Math.round(k.py(KNEES.y)); c.drawImage(f.img, X - f.ox, Y - f.oy); if (o.a <= o.b) return;
    const y0 = Y - 17, y1 = Math.round(k.py(ALTAR.y)) - 9, l = y1 - y0; for (let i = Math.round(l * o.b); i < Math.round(l * o.a); i++) { c.fillStyle = (i - (o.t * 26 | 0)) % 4 ? '#eef3f4' : '#ffffff'; c.fillRect(X - 23 + (i < 2 ? 1 : 0), y0 + i, 1, 1); }
    if (o.a >= 1 && o.b < 1 && o.t * 9 % 2 < 1) { c.fillStyle = '#ffffff'; c.fillRect(X - 25 + (o.t * 9 % 4 | 0) * 2, y1 - 1, 1, 1); }
  } }; return o; };
  /* 큰 나무가 선 언덕. 3장의 몽타주도 이 자리를 빌린다 */
  function hill(o, x, y) {
    const s = K.put(Object.assign({ id: 'bloom', w: 1500, h: 940, day: 10, dusk: 14, mix: .1, air: 2, wx: 130, ground: meadow, far: sunset, sink: 0 }, o), x, y); G.covers = [{ x: TREE.x, y: TREE.y - 12, r: 40 }, { x: MOUND.x, y: MOUND.y - 14, r: 34 }];
    s.dress = add => { const o = Pix.tree(23, '#f6bacf', '#7a5244', 2.1); add(o, TREE.x, TREE.y, { tall: 1 }); add(mound(), MOUND.x, MOUND.y); add(slab(), ALTAR.x, ALTAR.y); const L = ['#f4b4cb', '#8cc473', '#fbd7e1', '#79b87c']; for (let i = 0; i < 26; i++) { const x = -200 + i * 78 + hash(i, 1) * 40; if (x < 480 || x > 1270) add(Pix.tree(i % 5 + 20, L[i % 4], '#7a5244', .8 + hash(i, 2) * .3), x, -176 + hash(i, 3) * 40); } for (let i = 0; i < 14; i++) add(Pix.tree(i % 5 + 20, L[i * 3 % 4], '#7a5244', 1.05), i % 2 ? -140 - hash(i, 5) * 60 : W + 70 + hash(i, 5) * 80, 20 + i * 74); for (let i = 0; i < 100; i++) { const x = hash(i, 6) * W, y = hash(i, 7) * H; if (Math.abs(y - lane(x)) > 60) add(Pix.tuft(i % 7, i % 3 ? '#7abf66' : '#c9ea90'), x, y, { sway: 0 }); } }; return s;
  }
  function* bloom() {
    K.blank(); V.black = 1; const key = input.touch ? '회피 단추' : 'E', s = hill({}, 300, 470); become(LOOK.youth, ['nat']); P.bare = true; P.ang = 0; V.bars = 1; s.hold = true; s.face = 0;
    const her = s.her = person(LOOK.her, 250, 482, { stay: true, r: 12 }), walk = beside(s, her); let by = walk; s.tick = dt => { if (by) by(); if (rnd() < dt * 9) World.bit(TREE.x + rnd(-150, 210), TREE.y + rnd(-30, 110), rnd(140, 250), rnd(12, 40), rnd(-6, 10), -20, ['#f7cbd9', '#ffffff', '#f4b4cb'][rnd(3) | 0], rnd(2.6, 4.4), rnd() < .3 ? 2 : 1, 5); };
    s.eye = { x: TREE.x + 20, y: -84, k: 1, f: 99 }; Din.lay('wind', .03, 2); Sound.music = 8; to(V, 'black', 0, 2.2); yield 3.4; s.eye.f = 3; to(s.eye, 'k', 0, 2.2); to(V, 'bars', 0, 1.6); s.face = null; yield 1.4; s.hold = false;
    yield* ask(s, MOUND.x + 6, MOUND.y + 26, 62, 92, '술을 따른다', `그 나무 아래로 가서 ${key} 로 술을 따른다`);
    // 무릎을 꿇고 두 손으로 한 잔 올린다. 그가 말한 쓴맛을 이제는 안다
    by = null; to(V, 'bars', 1, .7); s.eye = { x: MOUND.x + 46, y: MOUND.y + 4, k: 0, f: 5 }; to(s.eye, 'k', 1, .9); to(s, 'zoom', .5, 1.6); her.goal = () => ({ x: MOUND.x + 156, y: MOUND.y + 62, r: 8 }); s.lead = { x: KNEES.x, y: KNEES.y, r: 4 }; let w = 0; yield dt => (w += dt) > .5 && dist(P, s.lead) < 7 || w > 3.4; s.lead = null; P.vx = P.vy = 0; const at = [P.x, P.y]; let u = 0; yield dt => { u = Math.min(1, u + dt * 6); P.x = at[0] + (KNEES.x - at[0]) * u; P.y = at[1] + (KNEES.y - at[1]) * u; return u >= 1; }; s.face = Math.PI; yield .4;
    const rite = offering(), sit = { pose: 'kneel', i: 0 }, tock = (f, v) => Din.go(S => { S.tone(f, f * .7, .07, v, 'triangle', 0, .3); S.air(1800, 700, .04, v * .8, { q: 1.4 }); }); s.cast.push(rite.gift, rite.arms); s.pose = sit; rite.n = 0; yield .7; sit.i = 1; rite.n = 4; yield .3; rite.cup = 0; tock(620, .1); yield .3; sit.i = 0; rite.n = 1; yield .5; rite.n = 2; yield .16; rite.n = 3; yield .12;
    Din.go(S => { for (let i = 0; i < 5; i++) { S.tone(190 + i * 16, 300 + i * 20, .1, .11, 'sine', .08 + i * .26, .35); S.air(620 + i * 40, 380, .11, .07, { q: 2.4, at: .08 + i * .26 }); } }); to(rite, 'a', 1, .16); to(rite, 'cup', 1, 1.4); yield dt => (rite.t += dt) > 1.4; to(rite, 'b', 1, .16); yield .2; rite.a = rite.b = 0; rite.n = 2; yield .16; rite.n = 1; yield .35; sit.i = 1; yield .16; rite.set = true; rite.n = 0; tock(240, .14); yield 1; yield* say('me', TALK.bitter, { on: P, hold: 1.7, after: .6 }); sit.i = 0; her.stay = false; yield* talk(TALK.kind, her); s.pose = null; drop(s.cast, rite.arms); yield .5;
    to(s.eye, 'k', 0, .8); to(s, 'zoom', 1, .9); to(V, 'bars', 0, .6); s.face = null; her.goal = () => ({ x: SEAT.x + 26, y: SEAT.y + 6, r: 8 }); s.hold = false; yield* ask(s, SEAT.x, SEAT.y, 40, 70, '나란히 앉는다', `나무 옆에 ${key} 로 나란히 앉는다`);
    // 노을
    s.hold = true; to(V, 'bars', 1, .7); to(V, 'black', 1, .7); yield .9; her.goal = null; drop(s.cast, her); drop(s.folk, her); s.hide = true; const two = { y: SEAT.y, lean: 0, draw(k) { const o = pairOf(this.lean), X = Math.round(k.px(SEAT.x)), Y = Math.round(k.py(SEAT.y)); k.c.fillStyle = 'rgba(20,8,34,.3)'; for (let v = -3; v < 4; v++) k.c.fillRect(X - 27 + Math.abs(v) * 3, Y + v - 1, 56 - Math.abs(v) * 6, 1); k.c.drawImage(o.img, X - o.ox, Y - o.oy); } }; s.cast.push(two); P.x = SEAT.x; P.y = SEAT.y; s.eye = { x: SEAT.x + 26, y: -112, k: 1, f: 99 }; s.mix = .35; s.zoom = s.snap = .92; yield .3; to(V, 'black', 0, 1.8); to(s, 'mix', 1, 6); to(s, 'sink', .72, 13); s.eye.f = 2; to(s, 'zoom', .84, 11); yield 5; two.lean = 1; yield 3.4;
    yield 4.6; to(V, 'black', 1, 2.2); yield 2.5; s.hide = false; // 해가 넘어갈 때까지 나란히 앉아 있다. 말도 다른 그림도 없다
  }

  /* ───────── 바람이 바뀌다 ───────── */
  /* 0.5초 동안 스치는 오래된 기억. 도트 글씨가 줄마다 어긋나고 빛이 갈라진다 */
  const inked = (s, px, col) => memo('mem' + s + px + col, () => { const o = glyph(s, px), b = new Buf(o.w, o.h), c = C(col); for (let i = 0; i < o.m.length; i++) if (o.m[i]) b.d[i] = c; return b.canvas(); });
  function flash(c, k, t) {
    const w = innerWidth, h = innerHeight, z = Math.max(3, Math.round(4.2 * k)), q = calm ? .35 : 1, on = Math.min(1, t / .06, (.5 - t) / .08); if (on <= 0) return; c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = .34 * on; c.fillStyle = '#0b0a14'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 34 * q; i++) { c.globalAlpha = rnd(.05, .24) * on; c.fillStyle = rnd() < .5 ? '#cfe4ee' : '#0b0810'; c.fillRect(rnd() < .4 ? rnd(w) : 0, rnd(h), rnd(w * .3, w), rnd(1, 7) * k); } for (let i = 0; i < 260 * q; i++) { c.globalAlpha = rnd(.2, .7) * on; c.fillStyle = rnd() < .6 ? '#ffffff' : '#7f8fa8'; c.fillRect(rnd(w), rnd(h), z * .7, z * .7); }
    for (const [s, u, v] of [['2026', .36, .32], ['썸녀', .63, .44]]) for (const [col, dx, a] of [['#ff4a62', -1.4, .75], ['#4af0ff', 1.4, .75], ['#ffffff', 0, 1]]) { const o = inked(s, 30, col), X = w * u - o.width * z / 2, Y = h * v; c.globalCompositeOperation = dx ? 'lighter' : 'source-over'; for (let y = 0; y < o.height; y += 3) { if (rnd() < .12 * q) continue; c.globalAlpha = a * on * rnd(.7, 1); c.drawImage(o, 0, y, o.width, 3, X + dx * z + (rnd() < .3 ? rnd(-9, 9) * z * q : rnd(-1, 1) * z * .5), Y + y * z, o.width * z, 3 * z); } } c.restore(); c.globalAlpha = 1;
  }
  const murmur = () => Din.go(S => { S.air(5200, 1400, .46, .5, { q: .5 }); S.air(900, 2400, .4, .3, { q: 2 }); S.tone(62, 48, .5, .5, 'sine', 0, 0, .01); for (let i = 0; i < 3; i++) Din.say('echo', .5, 1.5); });
  /* 마을에 내려앉는 모래. s.silt 0 에서 1 */
  let siltT = null; const siltTile = () => siltT || (siltT = [.62, .4, -1].map((cut, j) => { const n = Pix.mk(256, 256), g = n.getContext('2d'), m = g.createImageData(256, 256), q = new Uint32Array(m.data.buffer), a = C('#bcae8d'), b = C('#a3946f'); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const v = tile(x, y) + (hash(x, y, j) - .5) * .16; if (v > cut) q[y << 8 | x] = (cut < 0 ? hash(x, y, 9) > .08 : v > cut + .12) ? a : b; } g.putImageData(m, 0, 0); return n; }));
  const silting = s => (c, gx, gy) => { const u = s.silt || 0; if (u <= 0) return; const L = siltTile(), [w, h] = World.size; L.forEach((o, i) => { const a = clamp(u * 3 - i, 0, 1); if (a <= 0) return; c.globalAlpha = a * (i > 1 ? 1 : .9); for (let y = ((gy % 256) - 256) % 256; y < h; y += 256) for (let x = ((gx % 256) - 256) % 256; x < w; x += 256) if (y + 256 > gy) c.drawImage(o, x, y); }); c.globalAlpha = 1; };
  /* 모래로 흩어지는 그림. u 는 0(그대로)에서 1(다 사라졌다). 바람을 맞는 쪽(w 가 1 이면 오른쪽)부터 도트가 낟알로 떨어져 나간다.
     m 은 그 물건의 기억이다: 마지막으로 뽑아 둔 그림을 단계가 바뀔 때까지 다시 쓴다 */
  const GRAIN = 14, STEPS = 40; const sieve = [], sieveOf = n => sieve[n] || (sieve[n] = (() => { const o = Pix.mk(256, 256), g = o.getContext('2d'), m = g.createImageData(256, 256), q = new Uint32Array(m.data.buffer); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) if (tile(x * 3, y * 3) * .4 + hash(x, y, 7) * .6 < n / GRAIN) q[y << 8 | x] = 0xffffffff; g.putImageData(m, 0, 0); return o; })());
  function sand(o, u, m, w = 1) {
    const n = Math.round(clamp(u, 0, 1) * STEPS); if (n <= 0) return o; if (n >= STEPS) return null; if (m.n === n && m.src === o) return m.o; const a = o.img.width, b = o.img.height; if (!m.c || m.c.width !== a || m.c.height !== b) { m.c = Pix.mk(a, b); m.g = m.c.getContext('2d'); }
    const g = m.g; g.globalCompositeOperation = 'copy'; g.drawImage(o.img, 0, 0); g.globalCompositeOperation = 'destination-out'; for (let x = 0; x < a; x += 4) { const e = w > 0 ? 1 - x / a : x / a, k = clamp(n / STEPS * 1.9 - e * .9, 0, 1) * GRAIN | 0; if (k) g.drawImage(sieveOf(k), x % 252, 0, 4, Math.min(b, 256), x, 0, 4, Math.min(b, 256)); } m.n = n; m.src = o; return m.o = { img: m.c, ox: o.ox, oy: o.oy };
  }
  /* 그 그림의 색 몇 가지. 낟알은 제 색에서 모래빛으로 바래며 날아간다 */
  const hues = o => o.hues || (o.hues = (L => L.length ? L : ['#d4c7a6'])((o.img.tint || []).map(v => `rgb(${(v & 255) * .6 + 85 | 0},${(v >> 8 & 255) * .6 + 80 | 0},${(v >> 16 & 255) * .6 + 66 | 0})`)));
  /* 흩어지는 앞자락에서 낟알을 날린다. (x, y) 는 발이 닿은 자리 */
  const grains = (o, u, x, y, w, n, k = 1, H = hues(o), put = World.bit) => { const a = o.img.width, b = o.img.height, e = clamp((u * 1.9 - .5) / .9, 0, 1); for (let i = 0; i < n; i++) { const v = (e + rnd(-.14, .14)) * a, X = w > 0 ? a - v : v; put(x + (X - o.ox) * World.U * k, y + 1, Math.max(3, (o.oy - rnd(b * .1, b)) * World.U / .6), -rnd(90, 300), rnd(-14, 18), rnd(-8, 46), rnd() < .34 ? '#d4c7a6' : H[rnd(H.length) | 0], rnd(.7, 1.7), rnd() < .3 ? 2 : 1, rnd(6, 40)); } };
  /* 서 있던 사람 그대로의 그림. draw 는 남은 만큼만 그리고 낟알을 흘린다. come 이면 거꾸로, 바람을 맞는 쪽부터 드러난다.
     fly 를 주면 낟알을 스스로 그린다(모래가 화면을 덮은 동안에는 여느 낟알이 그 밑에 깔려 보이지 않는다) */
  const husk = (look, e, i = 0) => { const f = Math.cos(e.ang) < 0 ? -1 : 1, b = Pix.body(look, 'idle', i); return { u: 0, x: e.x, y: e.y, was: 0, mem: {}, draw(k) { const u = this.u, o = this.come ? sand(b, 1 - u, this.mem, -f) : sand(b, u, this.mem, f), X = Math.round(k.px(this.x)), Y = Math.round(k.py(this.y)), c = k.c; if (u > this.was + .025) { this.was = u; if (u < .96 && !this.come) grains(b, u, this.x, this.y, f, this.fly ? 9 : 5, f, hues(b), this.fly ? (x, y, h, vx, vy, vh, col, t, s) => this.fly.push({ x, y, h, vx: vx * .7, vh, col, t, s }) : World.bit); } if (!o) return; if (this.foot) { c.fillStyle = `rgba(20,8,34,${.34 * (1 - u)})`; for (let v = -2; v <= 2; v++) c.fillRect(X - 8 + Math.abs(v), Y + v, 16 - Math.abs(v) * 2, 1); } c.save(); c.translate(X, Y); c.scale(f, 1); c.drawImage(o.img, -o.ox, -o.oy); c.restore(); }, drift(k) { const dt = clamp(k.T - (this.at || k.T), 0, .05); this.at = k.T; this.fly = this.fly.filter(p => (p.t -= dt) > 0); for (const p of this.fly) { p.x += p.vx * dt; p.h = Math.max(0, p.h + (p.vh -= 20 * dt) * dt); k.c.fillStyle = p.col; k.c.fillRect(Math.round(k.px(p.x)), Math.round(k.py(p.y, p.h)), p.s, p.s); } } }; };
  /* 바람이 바뀐다. 그는 그 자리에 서 있을 뿐이다. 봄빛이 바래고, 먼 것부터 차례로 마을이 모래로 흩어지고, 마지막에 곁의 사람이 흩어진다.
     화면이 모래로 다 덮여도 그만은 보인다(stand). 그 사이에 무대를 사르후의 벌판으로 갈아 끼우고, 옷이 군복으로 바뀌고 철편이 손에 들린 뒤 모래가 걷힌다.
     모래바람은 2장의 것(sarhu.js 의 gustOf, storm)을 그대로 쓴다: haze 짙기, gust.k 돌풍, blind 화면을 덮은 모래 */
  const alone = s => (k, b) => { const c = k.c, a = Math.min(1, b * 1.25), was = P.bare; if (s.old && s.old.u < 1) { s.next.u = s.old.u; s.next.draw(k); s.old.draw(k); s.old.drift(k); return; } c.globalAlpha = a; if (s.arm === undefined) k.hero(); else { P.bare = true; k.hero(); P.bare = was; if (s.arm > 0) { c.globalAlpha = a * s.arm; k.hero(); } } c.globalAlpha = 1; if (s.old) s.old.drift(k); };
  const lateFor = s => { // 물건마다 사라지는 때. wave 는 아직 남아 있는 둘레의 크기다
    s.wave = 1e4; const near = (x, y) => Math.hypot(x - P.x, (y - P.y) * 1.25) + hash(x | 0, y | 0) * 70; s.wane = (p, o) => { const u = clamp(((p.d ?? (p.d = near(p.x, p.y))) - s.wave) / 200, 0, 1); if (u <= 0) return o; const m = p.mem || (p.mem = {}), n = m.n, q = sand(o, u, m, 1); if (q && m.n !== n && u < .97) grains(o, u, p.x, p.y, 1, Math.min(6, Math.ceil(o.img.width * o.img.height / 1600)), 1, p.flag ? [p.flag] : hues(o)); return q; };
    s.warm.push(...Array.from({ length: GRAIN }, (_, i) => () => sieveOf(i + 1))); // 체를 바람이 닿기 전에 한 장씩 만들어 둔다. 한꺼번에 만들면 그 순간 멈칫한다
    const relic = (get, x, y, w, d) => ({ x, y, d, draw(k) { const o = get(), q = s.wane(this, o); if (!q) return; const X = Math.round(k.px(x)), Y = Math.round(k.py(y)), c = k.c; if (w) { c.fillStyle = `rgba(20,8,34,${.28 * (1 - clamp((this.d - s.wave) / 200, 0, 1))})`; for (let v = -3; v < 4; v++) c.fillRect(X - 13 + Math.abs(v) * 2, Y + v, 34 - Math.abs(v) * 4, 1); } c.drawImage(q.img, X - q.ox, Y - q.oy); } });
    for (const o of s.objs) { drop(s.cast, o.row); s.cast.push(relic(() => Scene.sheaf(o.i, 0), o.x, o.y + 6, 1)); } drop(s.cast, s.lean); s.cast.push(relic(leaning, LEAN.x, LEAN.y, 0, 12)); // 삿갓과 환도가 마을에서 마지막까지 남는다
  };
  function* leave() {
    K.blank(); V.black = 1; const HOME = { x: 822, y: 196 }, s = village({ quiet: 1, day: 14, dusk: 11, mix: 0, silt: 0, blind: 0, gale: 1, warm: [] }, 956, 330); become(LOOK.youth, ['nat']); P.bare = true; V.bars = 1; s.hold = true; s.floor = silting(s); Sarhu.gustOf(s); s.haze = 0; s.sand = false; Sarhu.early(s); s.warm.push(...['#ff4a62', '#4af0ff', '#ffffff'].flatMap(col => ['2026', '썸녀'].map(q => () => inked(q, 30, col)))); const her = s.her = person(LOOK.her, 1000, 344, { stay: true, spd: 100, r: 12, ang: 3 });
    Din.lay('wind', .03, 2); Sound.music = 7; s.eye = { x: 890, y: 220, k: 1, f: 99 }; s.pace = .42; s.lead = { x: HOME.x, y: HOME.y, r: 8 }; her.goal = () => ({ x: HOME.x + 46, y: HOME.y + 6, r: 6 }); to(V, 'black', 0, 2); s.zoom = s.snap = .86; let w = 0; yield dt => (w += dt) > 1 && dist(P, s.lead) < 14 || w > 7; s.lead = null; P.vx = P.vy = 0; s.eye.f = 4; to(s.eye, 'x', HOME.x + 26, 1.4); to(s.eye, 'y', HOME.y - 40, 1.4); to(s, 'zoom', .6, 2); her.goal = null; her.run = false; s.face = 0; yield .7; her.ang = angTo(her, LEAN); yield 1.2;
    yield* say('her', TALK.rough, { on: her, hold: 1.7, after: .3 }); her.ang = angTo(her, P); her.goal = () => ({ x: P.x + 27, y: P.y + 3, r: 3 }); yield .9; yield* say('me', TALK.dreamt, { on: P, hold: 1.8, after: .2 });
    // 정적. 아주 짧게 스치는 것
    Sound.music = 0; Din.lay('wind', 0, .3); yield .9; let t = 0; murmur(); s.paint = (c, k) => flash(c, k, t); yield dt => (t += dt) > .5; s.paint = null; yield 1; Din.lay('wind', .05, 1.5); yield* say('me', TALK.breeze, { on: P, hold: 1.5, after: .8 });
    // 봄빛이 바래고 바람에 흙먼지가 섞인다
    Din.lay('wind', .3, 7); Din.lay('sand', .14, 7); to(s, 'mix', 1, 8); to(s, 'gale', 3.4, 6); to(s, 'zoom', .84, 5); s.face = -.5; her.ang = -.6; lateFor(s); yield 2; s.sand = true; to(s, 'haze', 1.3, 7); to(s, 'silt', 1, 12); yield 1.6; s.air = -1;
    // 마을이 먼 것부터 모래로 흩어진다
    Sound.fade = 5; Sound.music = 8; s.wave = 640; to(s, 'wave', -200, 12); Din.go(S => S.air(200, 1500, 5, .32, { q: .6, atk: 3 })); yield 4; Din.drum(.22); yield 3; Din.lay('wind', .4, 5); Din.lay('sand', .24, 5); to(s, 'haze', 1.7, 5); Din.drum(.3); yield 3.4; to(s, 'zoom', .5, 5); to(s.eye, 'x', P.x + 14, 4); to(s.eye, 'y', P.y - 40, 4); Din.drum(.36); yield 3;
    // 텅 빈 모래 위에 둘만 남았다가, 곁의 사람이 한마디를 남기고 흩어진다. 그 말을 하는 동안에는 바람이 잠시 잦아든다. 노리개 하나만 바람에 실려 그의 품으로 온다
    her.ang = angTo(her, P); yield .5; s.face = angTo(P, her); Din.lay('wind', .16, 1.2); Din.lay('sand', .08, 1.2); yield 1.4; yield* say('her', TALK.goodbye, { on: her, hold: 1.8, after: .7 }); Din.lay('wind', .4, 2.5); Din.lay('sand', .24, 2.5); her.ph = 0; const dust = husk(LOOK.her, her); dust.foot = 1; drop(s.cast, her); drop(s.folk, her); s.cast.push(dust); to(dust, 'u', 1, 6.6); Din.go(S => S.air(700, 2600, 6, .3, { q: 1.2, atk: 2 })); yield 3.4; const g = token(her, P); s.cast.push(g); yield 3.4; to(g, 'u', 1, 2.4); yield 2.3; drop(s.cast, g); for (let i = 0; i < 7; i++) World.bit(P.x + 8, P.y + 1, rnd(24, 36), rnd(-22, 22), rnd(-8, 8), rnd(6, 30), i % 3 ? '#f4e6c4' : '#6ff0c0', rnd(.6, 1.1), 1, 16); yield 1.1; s.face = 0;
    // 모래가 다 덮는다. 그만 서 있다
    Sound.fade = 4; Sound.music = 0; s.stand = alone(s); s.dim = 1; to(s, 'dim', 0, 2.6); Din.lay('wind', .5, 3); Din.lay('sand', .34, 3); to(s.eye, 'x', P.x, 3); to(s, 'haze', 2.4, 3); to(s.gust, 'k', .5, 3); to(s, 'blind', 1, 3.2); yield 3.4; yield () => !s.warm.length; const o = K.board = { a: '', b: '수년 후, 북쪽의 모래바람이 불어오기 시작했다...', t: 0, ink: 1 }; yield 1.6;
    // 무대를 벌판으로 갈아 끼운다. 같은 자리에 같은 크기로 서 있어 바뀐 줄 모른다
    const q = Sarhu.plain(); Object.assign(q, { blind: 1, arm: 0, haze: 2.4, flow: s.flow, zoom: s.zoom, snap: s.zoom }); q.gust.k = .5; q.stand = alone(q); q.dim = 0; q.dusk = 11; q.mix = 1; /* 마을을 덮던 저녁빛에서 시작해 벌판의 빛으로 넘어간다 */ q.old = husk(LOOK.youth, P); q.old.fly = []; q.next = husk(Sarhu.SOLDIER, P); q.next.come = 1; yield .9;
    to(q.old, 'u', 1, 3.4); Din.go(S => S.air(240, 2200, 3, .42, { q: .7, atk: 1.2 })); yield 1.2; Din.drum(.5); yield 2.4; to(q, 'arm', 1, 1.5); yield .7; Din.drum(.8); Sound.play('heavy'); yield 1.3; q.arm = undefined; o.off = o.t; yield .9;
    // 모래가 걷히면 전쟁터다
    Sarhu.windy(.34, 5); to(q, 'blind', 0, 5); to(q.gust, 'k', 0, 4); to(q, 'haze', 1.9, 5); to(q, 'dim', 1, 5); to(q, 'mix', 0, 5); to(q, 'zoom', .8, 5); for (let i = 0; i < 4; i++) { Din.drum(.5); yield 1.3; } q.dusk = 13; q.dim = undefined; q.dawn = true;
  }
  /* 마을에서 살펴볼 곳: x, y, 닿는 거리, 글 */
  K.SPOTS2 = [[LEAN.x, LEAN.y + 20, 76, '삿갓과 환도가 벽에 기대어 있다. 먼지가 앉은 지 오래다.'], [430, 176, 92, '불탔던 자리에 새 지붕을 올렸다. 아직 마르지 않은 짚 냄새가 난다.'], [372, 660, 90, '낫이 꽂혀 있던 자리다. 이제는 아이들이 걸터앉아 논다.'], [1246, 100, 92, '마을의 종이다. 요즘은 장날에나 울린다.'], [590, 190, 78, '새로 구운 독이다. 장이 익으려면 몇 달은 더 있어야 한다.']]; TALK.spots2 = K.SPOTS2.map(q => q[3]).join(' ');

  K.BOOK.push(['막간 잠깐의 봄날', K.PART.length]); K.PART.push([market, '장날'], [bloom, '그 나무 아래'], [leave, '바람이 바뀌다']);
  return { charm, norigae, tiny, flash, village, pairOf, meadow, hill, lane, beside, amble, TREE, PEOPLE };
})();
