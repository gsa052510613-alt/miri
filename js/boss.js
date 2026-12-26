'use strict';
/* 보스: 목숨과 국면, 연격, 위험 공격, 전장 기믹
   노란 고리는 쳐낼 수 있다. 붉은 '危' 는 못 쳐낸다. 피하거나, 적 쪽으로 굴러 파고든다.
   form 은 국면이다. 목숨 하나가 국면 하나이고, 체력 막대를 비우면 다음 국면으로 넘어간다.
     near / mid / far  거리별 패턴 (섞은 뒤 다 쓸 때까지 되풀이하지 않는다)   rest  패턴 사이의 틈(초)
     sore  체력을 한 번에 이만큼(%) 깎으면 쉬다 말고 받아친다   link  쉬지 않고 다음 패턴으로 잇는 확률
     side  보스가 몸으로 싸우는 동안 겹쳐 올 수 있는 둘째 패턴 (어려움). 패턴마다 다른 것을 겹치려면 mate(e, k) 가 목록을 돌려준다(sir.js)   open  국면을 여는 패턴   run, breath, tire  run 개를 breath 초만 쉬며 잇고, 묶음이 끝나면 tire 초 동안 지친다(슈퍼 장근)   big, every  every 번마다 나오는 큰 기믹   air  보스가 쉬는 동안 전장에서 오는 위협 */

/* ───────── 부품 ───────── */
const wrap = (x, y) => [clamp(x, 40, W - 40), clamp(y, 50, H - 40)];
/* 사람의 몸이 정하는 시간(초). 어려움에서는 보스의 시간이 1.5배로 흐르지만(tempo) 사람의 손은 빨라지지 않는다.
   보고 누르는 시간, 구르고 다시 구르기까지의 틈은 이것을 거쳐 실제 시간 그대로 둔다. 이것까지 줄이면 못 피하는 공격이 생긴다 */
const human = s => s * Math.max(1, tempo());
const stride = T => Math.max(T, human(1.05)); // 옆줄까지 건너가야 하는 공격의 예고
/* 이어지는 위협 사이의 박자. 나이가 들면 걸음과 구르는 거리가 줄어드는 만큼 틈을 더 준다. 회피는 두 번 이은 뒤 0.3초를 쉬므로, 이보다 좁히면 연달아 굴러도 못 피하는 박자가 생긴다 */
const beat = () => [.45, .55, .65, .75, .85, .6][G.stage], again = () => human(.24 + beat() + .12), slack = () => (beat() - .45) * .4;
/* ───────── 한 번에 하나씩 ─────────
   앞에 나온 공격이 내게서 다 지나가야 다음 공격이 닿는다. 새 공격은 모두 clear 를 거쳐 시작하므로 패턴이 겹쳐 피할 길이 막히지 않는다.
   어려움에서는 보스가 몸으로 쓰는 패턴에 전장에서 오는 둘째 패턴(SIDE)이 겹친다. 두 패턴은 저마다 제 줄을 서고, 서로는 닿는 순간만 비켜 간다(clash).
   WARN 은 붉은 공격의 예고에 더하는 시간, GAP 은 앞 공격이 지나간 뒤 다음 공격이 닿기까지의 틈, FIRST 와 NEXT 는 노란 공격의 첫 예고와 이어지는 예고의 하한(초) */
const WARN = .28, GAP = .4, FIRST = .52, NEXT = .38, LEAST = .34; // LEAST 는 아무리 빨라져도 남겨 두는 노란 예고(실제 시간)
/* 어느 쪽의 공격인가. two 는 둘째 패턴(true)이나 보스의 패턴(false), 함수면 그것이 고른다(둘이 함께 나온 옛 보스) */
const ownerOf = o => o.src || o.by || o.on, whose = (o, two) => two === undefined || (typeof two === 'function' ? two(o) : !!o.two === two);
function pending(two) { // 이미 나온 공격이 내게서 지나가기까지 남은 시간. two 를 주면 그쪽의 공격만 센다
  let t = 0; for (const z of G.zones) {
    if (z.done || z.gim || z.fire && z.fired || !whose(z, two)) continue; const left = z.T - z.t, d = dist(z, P);
    if (z.k === 'ring') { if (z.v > 0 ? d < z.r0 + z.v * z.live + 40 : d < z.r0 + 40) t = Math.max(t, left + (z.v > 0 ? d + 40 - z.r0 : z.r0 + 40 - d) / Math.abs(z.v)); } else if (z.spin) t = Math.max(t, left + z.live);
    else if (z.k === 'wall') t = Math.max(t, left + ((z.ax === 'x' ? P.x : P.y) - (z.v > 0 ? -30 : (z.ax === 'x' ? W : H) + 30)) / z.v + 60 / Math.abs(z.v));
    else if (z.k === 'line') t = Math.max(t, left + d / 980); else t = Math.max(t, left + Math.min(z.live, .3));
  }
  for (const b of G.shots) if (b.foe && whose(b, two)) { const dx = P.x - b.x, dy = P.y - 16 - b.y, v = Math.hypot(b.vx, b.vy) || 1, u = (dx * b.vx + dy * b.vy) / v; if (u > -20 && Math.abs(dx * b.vy - dy * b.vx) / v < 80) t = Math.max(t, u / v + .05); }
  return t;
}
/* lead 뒤에 닿을 공격을 시작해도 될 때까지 기다린다. hit 는 내게 실제로 닿는 때(여럿이면 배열), kind 는 0 쳐내는 것, 1 비켜서는 것, 2 굴러 넘는 것 */
function* clear(e, lead, gap = GAP, hit = lead, kind = 1) {
  gap = Math.max(gap, human(gap * .8)); const al = allyOf(e), two = al ? lv().twin ? o => ownerOf(o) !== al : undefined : e.twin ? !!e.duo : undefined; for (let t = 0; t < 4 && (pending(two) > lead - gap || (al || two !== undefined) && clash(e, hit, kind)); t += .05) { if (!e.duo) e.queue = true; yield .05; }
  if (!e.duo) { e.queue = false; if (e.twin || al) e.book = [].concat(hit).map(t => [t, t, kind]); }
}
/* 둘이 함께 나온 옛 보스의 짝(sir.js). 서로를 둘째 패턴처럼 여겨, 닿는 순간만 비켜 간다. 쉬움과 보통에서는 한 사람의 공격이 다 지나가야 다른 사람이 친다 */
const allyOf = e => e.ally && !e.ally.dead ? e.ally : null;
/* 이 틈(초)보다 가까이 닿는 두 공격은 사람이 둘 다 받아 낼 수 없다. [먼저 닿는 것의 종류][나중에 닿는 것의 종류]
   비켜서야 하는 것 다음에 칼이 오면, 구르기(0.3초)가 끝나야 쳐낼 수 있으므로 더 띄운다 */
const apart = (a, b) => (a === 2 || b === 2) && a && b ? again() : human(a === 2 || b === 2 ? .36 : a && b ? .46 : a ? .32 : b ? .2 : .34);
/* 한쪽 패턴이 내게 닿을 때들 [처음, 끝, 종류] */
function hits(e, two) {
  const mate = typeof two === 'function', L = two && !mate ? [] : (e.book || []).slice(); if ((!two || mate) && e.cue && !e.cue.fake) L.push([e.cue.t + (e.cue.hold || 0), e.cue.t + (e.cue.hold || 0), 0]);
  for (const z of G.zones) {
    if (z.done || z.fire && z.fired || !whose(z, two)) continue; const left = z.T - z.t, d = dist(z, P);
    if (z.k === 'ring') { const t = left + (d - z.r0) / z.v; if (t > -.1) L.push([t - .06, t + .06, 2]); }
    else if (z.k === 'wall') { const t = left + ((z.ax === 'x' ? P.x : P.y) - (z.v > 0 ? -30 : (z.ax === 'x' ? W : H) + 30)) / z.v; if (t > -.1) L.push([t - .1, t + .1, 2]); }
    else if (z.k === 'line') L.push([left + d / 980 - .05, left + d / 980 + .05, 0]);
    else if (z.spin) L.push([left, left + z.live, 2]);
    else { const far = z.k === 'rect' ? Math.abs(-(P.x - z.x) * Math.sin(z.a) + (P.y - z.y) * Math.cos(z.a)) - z.w / 2 : z.r ? d - z.r : 0; if (far < 130) L.push([left, left + Math.min(z.live, .3), 1]); }
  }
  for (const b of G.shots) if (b.foe && whose(b, two)) { const dx = P.x - b.x, dy = P.y - 16 - b.y, v = Math.hypot(b.vx, b.vy) || 1, u = (dx * b.vx + dy * b.vy) / v; if (u > 0 && Math.abs(dx * b.vy - dy * b.vx) / v < 60) L.push([u / v, u / v, 0]); }
  return L;
}
const clash = (e, hit, kind) => { const al = allyOf(e), L = al ? hits(al, o => ownerOf(o) === al) : hits(e, !e.duo); return [].concat(hit).some(t => L.some(([a, b, k]) => t > a - apart(kind, k) && t < b + apart(k, kind))); };
/* 둘째 패턴이 끼어들 틈을 기다린다. 보스가 먼저 줄을 서 있으면 비켜 준다 */
function* fit(e, hit, kind = 1) { while (e.queue || clash(e, hit, kind)) yield .05; }
const justParried = e => G.t - (e.parT ?? -9) < .4;
const strikeFx = (e, o, rg) => { G.fx.push(o.thrust ? { k: 'thrust', by: e, x: e.x, y: e.y - 18, a: e.ang, s: rg, t: 0, T: .16, c: '#ffd98a' } : { k: 'slash', by: e, x: e.x, y: e.y - 18, a: e.ang, arc: o.arc || 1.8, s: rg, t: 0, T: .18, c: '#ffd98a', d: e.sd = -(e.sd || 1) }); Sound.play('heavy'); };
/* 쉬는 틈. 욕심내서 너무 때리면 이때 받아친다 */
function* rest(e, t, mode = 'seek', keep = 105) { e.rest = true; e.flow = false; e.pose = ''; e.lock = false; e.mode = mode; e.keep = keep; yield t; e.rest = false; }
/* 붙을 때까지 다가선다. 멀수록 빠르게 미끄러져 온다 */
function* close(e, d, max = 1.1) { e.mode = 'seek'; e.keep = d * .72; e.speed = e.pace * (dist(e, P) > 260 ? 2.6 : 1.7); yield* until(() => dist(e, P) < d, max); e.speed = e.pace; }
/* ───────── 엇박 (어려움) ─────────
   예고를 줄이지 않고 박자만 깨뜨린다. 고리는 늘 참말을 한다: 고리가 금빛 띠에 들어오면 정말 치는 때다.
   hold 줄어들던 고리가 띠 바로 앞에서 멈칫한다, slow 고리가 늦게 닫힌다, pre 한 박자 뜸을 들인 뒤에 번뜩인다 */
function offbeat(o) {
  const q = { hold: 0, slow: 0, pre: o.pre || 0 }; if (Math.random() > .62 * lv().off) return q; const r = Math.random();
  if (r < .4) q.hold = rnd(.18, .44); else if (r < .7 || o.pre || o.fake) q.slow = rnd(.2, .46); else q.pre = rnd(.16, .46); return q;
}
const late = () => Math.random() < .5 * lv().off ? rnd(.16, .5) : 0; // 붉은 공격이 한 박자 늦게 터진다
/* 끝난 줄 알았을 때 한 번 더 온다 */
function* coda(e, base) {
  if (Math.random() < .6) yield* strike(e, Object.assign({}, base, { pre: rnd(.3, .65), lead: .5, arc: Math.max(2.2, base && base.arc || 0), step: (base && base.step || 95) + 50 })); else yield* (dist(e, P) < 200 ? sweepRed(e) : thrustRed(e, { len: 420 }));
}
/* 금빛 칼이 닿았는가. 너그러운 보스(ease)는 고리에 맞춰 눌렀다면 칼끝이 조금 모자라도 쳐낸 것으로 친다. 다치는 범위는 늘어나지 않는다 */
function meet(e, hit, near, dmg) { const x = (e.x + P.x) / 2, y = (e.y + P.y) / 2 - 20; if (hit) hurtPlayer(dmg, e, true, x, y); else if (near && P.parryT > 0 && !P.dead && easeOf(e) !== EASE) parried(e, x, y); }
/* 노란 한 칼. lead 반짝임부터 타격까지, pre 멈칫하는 뜸, fake 가짜 번뜩임, step 파고드는 거리, tail 다음 칼까지 */
function* strike(e, o = {}) {
  const off = offbeat(o), stop = Math.max(.42, guardFor(true) * .96 * tempo() + .07), lead = Math.max((o.lead || LEAD) + off.slow, e.flow ? NEXT : FIRST, human(LEAST), off.hold ? stop + .14 : 0), rg = (o.range || 104) + e.r, step = o.step ?? 95, reach = rg + step + P.r + 34; e.mode = 'hold'; e.pose = 'wind'; e.mv = 'cut'; e.mvBig = (o.arc || 0) >= 2.2; e.lock = false; e.flow = true; const fake = o.fake && Math.random() < lv().fake ? o.fake : 0; yield* clear(e, lead, GAP, lead + off.pre + fake + off.hold, 0); if (off.pre) yield off.pre;
  if (fake) { glint(e, true, fake, reach); yield fake; }
  glint(e, false, lead, reach, { r: rg + P.r, step, arc: o.arc || 1.8 }); if (off.hold) { Object.assign(e.cue, { hold: off.hold, stop }); yield lead - stop; Sound.play('sheath'); yield off.hold; yield stop - lead * .45; } else yield lead * .55; e.lock = true; const u = lead * .45, v = clamp(dist(e, P) - rg * .62, 0, step) * 7 / (1 - Math.exp(-7 * u)); e.vx += Math.cos(e.ang) * v; e.vy += Math.sin(e.ang) * v; yield u;
  e.pose = 'hit'; e.poseT = .16; strikeFx(e, o, rg);
  meet(e, dist(e, P) < rg + P.r && Math.abs(angDiff(angTo(e, P), e.ang)) < (o.arc || 1.8) / 2 + .2, dist(e, P) < reach, o.dmg || 15);
  yield o.tail ?? .12; e.pose = ''; e.lock = false;
}
function* string(e, list, base) { for (const o of list) yield* strike(e, Object.assign({}, base, o)); if (list.length > 1 && Math.random() < .4 * lv().off) yield* coda(e, base); }

/* 붉은 위험 공격 */
function peril(e, T) { e.peril = e.perilT = T; e.flow = false; Sound.play('peril'); if ((UI.perils = (UI.perils || 0) + 1) < 3) UI.hint('붉은 危 는 쳐낼 수 없다. 구르거나, 적 쪽으로 굴러 파고들면 자세가 크게 깎인다', 4.5); }
function* sweepRed(e, o = {}) { // 둘레를 쓸어 버린다: 물러나거나 뚫고 지나간다. 벽을 등진 사람은 물러날 곳이 없으므로, 벽을 따라 빠져나갈 만큼 더 기다려 준다
  const r = o.r || 168, cramped = Math.min(P.x, W - P.x, P.y, H - P.y) < 210 ? human(.28) : 0, T = (o.T || .62) + WARN + slack() + Math.max(0, r - 168) * .003 + late() + cramped; e.mode = 'hold'; e.flow = false; yield* clear(e, T); e.pose = 'wind'; e.mv = 'spin'; peril(e, T); zone({ k: 'circle', x: e.x, y: e.y, r, T, on: e, dmg: o.dmg || 21, src: e, boom: false, peril: true, knock: 170 }); yield T;
  e.pose = 'hit'; e.poseT = .22; G.fx.push({ k: 'slash', by: e, red: 1, x: e.x, y: e.y - 14, a: e.ang, arc: 5.4, s: r, t: 0, T: .2, c: '#ffd98a', d: 1 }); Sound.play('heavy'); shake(8); e.whip = .32; yield .22; e.pose = '';
}
function* thrustRed(e, o = {}) { // 꿰뚫는 찌르기: 옆으로 비키거나 파고든다
  const T = (o.T || .6) + WARN + slack() + late(), len = o.len || 350, set = .4; e.mode = 'hold'; e.flow = false; yield* clear(e, T); const z = zone({ k: 'rect', x: e.x, y: e.y, a: angTo(e, P), len, w: 60, T, aim: T - set, on: e, dmg: o.dmg || 23, src: e, boom: false, peril: true, knock: 150 });
  e.mode = 'hold'; e.pose = 'wind'; e.mv = 'thrust'; e.lock = false; peril(e, T); yield T - set; e.lock = true; e.ang = z.a; yield set; z.on = null; e.pose = 'hit'; e.poseT = .25; G.fx.push({ k: 'thrust', by: e, red: 1, x: e.x, y: e.y - 18, a: e.ang, s: len, t: 0, T: .2, c: '#ffd98a' }); Sound.play('heavy'); shake(7); const v = len * .5 / .12; e.dash = { vx: Math.cos(e.ang) * v, vy: Math.sin(e.ang) * v }; yield .12; e.dash = null; yield .16; e.pose = ''; e.lock = false;
}
function* grabRed(e, o = {}) { // 움켜쥐기: 아프다. 구르지 않으면 잡힌다
  const T = (o.T || .56) + WARN + slack() + late(), r = o.r || 178, set = .42; e.mode = 'hold'; e.flow = false; yield* clear(e, T); const z = zone({ k: 'cone', x: e.x, y: e.y, a: angTo(e, P), arc: 1.25, r, T, aim: T - set, on: e, dmg: o.dmg || 28, src: e, boom: false, peril: true, knock: 260 });
  e.mode = 'hold'; e.pose = 'wind'; e.mv = 'grab'; e.lock = false; peril(e, T); yield T - set; e.lock = true; e.ang = z.a; yield set; z.on = null; e.pose = 'hit'; e.poseT = .3; e.vx += Math.cos(e.ang) * 620; e.vy += Math.sin(e.ang) * 620; G.fx.push({ k: 'claw', by: e, x: e.x, y: e.y, a: e.ang, s: r, t: 0, T: .2 }); Sound.play('heavy'); yield .3; e.pose = ''; e.lock = false;
}
/* 퍼지는 충격 고리: 멀리 달아나도 온다. 닿는 순간 굴러 넘는다 */
function* shock(e, n = 1, o = {}) { const w = o.wait ?? beat() + .1, at = [0]; while (at.length < n) at.push(at[at.length - 1] + again() + .1 + late()); yield* clear(e, w, GAP, at.map(t => .02 + w + t + Math.max(0, dist(e, P) - 40) / (o.v || 430)), 2); for (let i = 0; i < n; i++) zone({ k: 'ring', x: e.x, y: e.y, r0: 40, v: o.v || 430, w: 34, T: .02 + w + at[i], live: (o.max || 640) / (o.v || 430), dmg: o.dmg || 11, src: null, by: e, boom: false, fire0: () => { Sound.play('boom'); shake(9); } }); }
/* 머리 위로 뛰어올라 나를 쫓아 내려찍는다 */
function* leapAt(e, o = {}) {
  const T = (o.T || .98) + .22 + late(), d = .52; e.mode = 'hold'; e.flow = false; yield* clear(e, T + .22); e.pose = 'wind'; yield .22; Sound.play('jump'); const z = zone({ k: 'circle', x: P.x, y: P.y, r: o.r || 128, T, aim: T - d, dmg: o.dmg || 22, src: e, knock: 160 }); e.hop = { t: 0, h: 240, T: T / tempo() }; e.airy = true; yield T - d;
  const [x, y] = wrap(z.x, z.y); e.dash = { vx: (x - e.x) / d, vy: (y - e.y) / d }; yield d; e.dash = null; e.airy = false; e.pose = 'hit'; e.poseT = .3; World.crack(e.x, e.y, 9, 24, true); shake(16); if (o.rings) yield* shock(e, o.rings); yield o.rec ?? .3; e.pose = '';
}
/* 화면 밖 총수의 조준: 줄이 하얗게 번쩍이면 탄이 온다. 탄은 쳐서 되돌릴 수 있다 */
function lane(e, x, y, a, T = .95, dmg = 12, v = 980, k = 'ball') { zone({ k: 'line', x, y, a, len: 1900, T, live: .01, src: e, boom: false, dmg: 0, fire0: z => { G.shots.push({ two: z.two, x: x + Math.cos(a) * 12, y: y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg, foe: true, src: z.src, life: 2.4, k, cue: true }); Sound.play('shot'); puff(x + Math.cos(a) * 26, y - 16, '#d9d4c8', a, 60); } }); }
function volley(e, side, n, gap, T, shift = 0) { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * gap + shift; if (side === 'L') lane(e, 0, clamp(P.y + o, 20, H - 10), 0, T); else if (side === 'R') lane(e, W, clamp(P.y + o, 20, H - 10), Math.PI, T); else if (side === 'T') lane(e, clamp(P.x + o, 10, W - 10), 16, Math.PI / 2, T); else lane(e, clamp(P.x + o, 10, W - 10), H, -Math.PI / 2, T); } }
/* 불길: 한동안 남아서 설 자리를 줄인다 */
const burn = (e, x, y, r, T, live = 3.2) => { if (x > 0 && y > 0 && x < W && y < H) zone({ k: 'circle', x, y, r, T, live, dmg: 7, tick: true, fire: true, src: null, by: e, boom: false, fire0: () => Sound.play('boom') }); };
/* 뻗어 나가는 균열 */
function* fissure(e, dirs, n, o = {}) { const a = e.ang = angTo(e, P); for (let i = 1; i <= n; i++) { for (const q of dirs) { const x = e.x + Math.cos(a + q) * i * 98, y = e.y + Math.sin(a + q) * i * 98; if (o.fire) burn(e, x, y, 56, 1, 2.4); else if (x > 0 && y > 0 && x < W && y < H) zone({ k: 'circle', x, y, r: 66, T: 1, dmg: o.dmg || 14, src: e }); } yield o.gap || .09; } }
/* 바둑판 포격: 칸이 차례로 번쩍이고, 같은 차례로 터진다. hide 면 보여 준 뒤 숨는다. 안전한 칸은 늘 옆 칸으로 이어진다 */
function* grid(e, n, hide) {
  if (lv().show) hide = false;
  const C = 6, R = 4, cw = W / C, ch = H / R, show = hide ? .82 : .66, gap = 1.15, base = n * show + .5; let sx = clamp(P.x / cw | 0, 0, C - 1), sy = clamp(P.y / ch | 0, 0, R - 1); e.mode = 'strafe';
  for (let s = 0; s < n; s++) {
    if (s) { const L = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([x, y]) => sx + x >= 0 && sx + x < C && sy + y >= 0 && sy + y < R), q = L[rnd(L.length) | 0]; sx += q[0]; sy += q[1]; } const free = new Set([sx + sy * C]); while (free.size < 5) free.add(rnd(C * R) | 0);
    for (let i = 0; i < C * R; i++) if (!free.has(i)) zone({ k: 'rect', x: (i % C) * cw + 5, y: ((i / C | 0) + .5) * ch, a: 0, len: cw - 10, w: ch - 10, T: base + s * gap - s * show, show, again: hide ? .14 : gap * .8, num: s + 1, dmg: 20, src: e, lite: true });
    Sound.pitch = 1 + s * .18; Sound.play('surge'); yield show;
  }
  yield .5 + n * gap - .1;
}
/* 밀려오는 불벽. 틈으로 지나가거나 굴러 넘는다 */
function wall(ax, v, gap, gw = 230, T = .9) { zone({ k: 'wall', x: 0, y: 0, ax, v, gap, gw, th: 46, T, live: ((ax === 'x' ? W : H) + 70) / Math.abs(v), dmg: 15, src: null, boom: false, fire0: () => Sound.play('boom') }); }
/* 반달 검기: 나란히 날아오는 탄. 한 번에 쳐내거나 뚫고 구른다. k 가 'wave' 면 낱알이 아니라 한 줄로 이어진 칼바람으로 그린다 */
function crescent(e, a, n = 9, v = 520, k = 'arrow', more) { const set = []; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 27, b = k === 'wave' ? o * o * .0036 : Math.abs(o) * .22; set.push({ set, i, x: e.x + Math.cos(a) * (46 - b) - Math.sin(a) * o, y: e.y - 16 + Math.sin(a) * (46 - b) + Math.cos(a) * o, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 9, dmg: 14, foe: true, src: e, life: 3, k, cue: i === n >> 1, ...more }); } G.shots.push(...set); Sound.play('swing3'); return set; }
/* 조여 오는 고리: 바깥에서 안으로 온다. 닿는 순간 굴러 넘는다 */
const closing = (x, y, T, o = {}) => { const v = o.v || 420, r0 = o.r || 680; return zone({ k: 'ring', x, y, r0, v: -v, w: 34, T, live: (r0 - 24) / v, dmg: o.dmg || 13, src: null, boom: false, fire0: () => { Sound.play('boom'); shake(7); } }); };
/* 도는 빛줄기: 한쪽에서 시작해 나를 지나 반대쪽까지 천천히 쓴다. 안쪽에서는 걸어서 앞서고, 멀리서는 닿는 순간 구른다. s 도는 쪽 */
function* beam(e, s, o = {}) {
  const T = o.T || 1.3, live = o.live || 2.9, spin = o.spin || .6; e.mode = 'hold'; e.flow = false; yield* clear(e, T); e.pose = 'wind'; e.lock = true; e.ang = angTo(e, P) - s * (o.off || .66); Sound.play('surge');
  const z = zone({ k: 'rect', x: e.x, y: e.y, a: e.ang, len: 1900, w: 64, T, live, spin: s * spin, on: e, dmg: o.dmg || 24, src: e, boom: false, fire0: () => { Sound.play('beam'); shake(10); } }); for (let t = 0; t < T + live; t += .05) { e.ang = z.a; yield .05; } e.pose = ''; e.lock = false;
}
/* 스쳐 지나가며 벤다: 붉은 길이 없다. 고리만 보고 쳐낸다 */
function* skim(e, n, o = {}) {
  const off = o.off || 54, reach = o.reach || 150; for (let i = 0; i < n; i++) {
    e.mode = 'hold'; e.pose = 'wind'; e.mv = 'skim'; e.lock = false; e.flow = true; const more = late(); yield* clear(e, .8, GAP, (i ? .44 : .5) + more + clamp(dist(e, P) / 1050, .24, .5), 0); const wait = (i ? .34 : .5) + more, d0 = dist(e, P), t1 = clamp(d0 / 1050, .24, .5); if (i) yield .1; glint(e, false, wait + t1, 3000); yield wait; const side = i % 2 ? 1 : -1, a0 = angTo(e, P), tx = P.x - Math.sin(a0) * side * off, ty = P.y + Math.cos(a0) * side * off, a = Math.atan2(ty - e.y, tx - e.x), d = Math.hypot(tx - e.x, ty - e.y), v = Math.max(700, d / t1), u = d / v;
    e.lock = true; e.ang = a; e.dash = { vx: Math.cos(a) * v, vy: Math.sin(a) * v }; Sound.play('swing3'); yield u; e.mv = 'skimcut'; const b = angTo(e, P); G.fx.push({ k: 'slash', by: e, x: e.x, y: e.y - 18, a: b, arc: 2.6, s: reach, t: 0, T: .18, c: '#ffd98a', d: side }); Sound.play('heavy'); meet(e, dist(e, P) < reach, dist(e, P) < reach + 130, o.dmg || 14); yield clamp((o.over || 250) / v, .12, .3); e.dash = null; e.lock = false;
  }
}
/* 지침: 몰아친 뒤에는 고개를 떨구고 숨을 고른다. 이때는 아무것도 오지 않고 되받아치지도 않는다. 기력을 돌리고 마음껏 때리는 시간이라 실제 시간(human) 그대로 준다 */
function* tire(e, t) {
  if (!UI.tireTold) { UI.tireTold = 1; UI.hint('지쳐서 고개를 떨궜다. 지금 몰아쳐라', 4); } e.tired = true; e.sore = 0; e.big = 'limp'; e.dance = ''; text(e.x, e.y + e.r + 34, '빈틈!', '#e9f2f6', true); Sound.play('star'); yield* rest(e, human(t) * [1.4, 1.2, 1][G.level], 'hold'); e.big = ''; e.tired = false; e.sore = 0;
}
/* 기 모으기: 그동안 자세를 무너뜨리면 막는다. 못 막으면 큰 것이 온다 */
function* brew(e, T, msg) { e.mode = 'hold'; e.lock = true; e.gather = T; e.post = Math.max(e.post, e.postMax * .675); UI.shout('기를 모은다', msg, 1.6); for (let t = 0; t < T; t += .2) { G.fx.push({ k: 'gather', x: e.x, y: e.y, big: t % .6 < .1, t: 0, T: .1 }); if (t % .6 < .1) { Sound.pitch = 1 + t * .12; Sound.play('hum'); } yield .2; } e.gather = 0; e.lock = false; }
/* 전장 전체 포격. 돌 뒤만 안전하고, 숨었던 돌은 부서진다 */
function* blast(e, o = {}) {
  e.mode = 'hold'; e.lock = true; e.pose = 'wind'; UI.shout(o.name || '일제 포격', o.keep ? '돌 뒤로 숨어라' : '돌 뒤로 숨어라. 숨은 돌은 부서진다', 1.8); const c = { x: W / 2, y: H / 2 }; e.dash = { vx: (c.x - e.x) / .5, vy: (c.y - e.y) / .5 }; yield .5; e.dash = null; e.x = c.x; e.y = c.y;
  const T = clamp(Math.min(...G.covers.map(q => dist(q, P))) / P.s.speed * tempo() + 1.7, 3.3, 5.5); // 돌까지 걸어갈 시간은 늘 준다
  zone({ k: 'blast', x: c.x, y: c.y, T, dmg: 42, src: e, live: .15 }); yield T + .2; if (!o.keep && G.covers.length > 1) smash1(G.covers.reduce((a, b) => dist(a, P) < dist(b, P) ? a : b)); e.pose = ''; yield* rest(e, 1.2);
}
function smash1(o) { G.covers.splice(G.covers.indexOf(o), 1); World.breakCover(o); Sound.play('boom'); shake(10); }
/* 돌진. 바위를 들이받으면 자세가 크게 깎인다. crush 면 바위가 부서진다 */
function* ram(e, o) { const T = (o.T || .8) + WARN + late(); e.mode = 'hold'; e.mv = 'ram'; e.flow = false; yield* clear(e, T + .15); yield* charge(e, Object.assign({}, o, { T })); }

/* 기마대가 h 높이의 줄을 짓밟고 지나간다. s 는 빈 줄, r 은 달리는 쪽 */
function trample(e, n, s, r, T) {
  const h = H / n; for (let i = 0; i < n; i++) if (i !== s) { const y = (i + .5) * h; zone({ k: 'rect', x: 0, y, a: 0, len: W, w: h - 8, T, live: .3, dmg: 18, src: null, boom: false, fire0: () => { for (let j = 0; j < 2; j++) G.fx.push({ k: 'rider', x: 0, y: y + rnd(-12, 24), x0: r > 0 ? -140 - j * 230 : W + 140 + j * 230, x1: r > 0 ? W + 500 : -500, look: e.herd || (e.herd = Object.assign({}, STAGES[G.stage].foe, { horse: 1, scale: 1 })), t: 0, T: .62 + rnd(.12) }); Sound.play('heavy'); shake(9); } }); }
}
const nextRow = (p, w, n) => { const c = clamp(p / w | 0, 0, n - 1); return clamp(c + (c < 1 ? 1 : c > n - 2 ? -1 : Math.random() < .5 ? 1 : -1), 0, n - 1); }; // 내가 선 줄의 바로 옆 줄

/* ───────── 겹치는 둘째 패턴 (어려움) ─────────
   보스가 BODY 의 패턴을 쓰는 동안 전장에서 함께 온다. 보스의 몸을 쓰지 않고, 하나하나가 fit 을 거쳐 보스의 공격과 닿는 순간이 어긋난다.
   끝없이 되풀이하다가 보스의 패턴이 끝나면 함께 그친다. e 는 보스의 그림자라서 여기서 고친 값은 보스에게 닿지 않는다 */
const BODY = new Set(['trine', 'chest', 'flurry', 'ember', 'rush', 'pass', 'charges', 'thrusts', 'rear', 'stance', 'leap', 'feint', 'iai', 'offbeat', 'chain', 'mace', 'frenzy', 'slam', 'charge', 'glaive', 'dive', 'duel', 'draw', 'claw', 'tail', 'fury', 'drop', 'pursue', 'cleave', 'three', 'lunge']);
const inRed = () => G.zones.some(z => z.k === 'circle' && !z.fired && !z.done && inZone(z, P)); // 아직 터지지 않은 붉은 원 안에 서 있다
const SIDE = {
  *shells(e) { for (let i = 0; ; i++) { yield* fit(e, 1.3); const q = i % 3 === 2 ? 110 : 0; e.x = P.x + rnd(-300, 300); e.y = -60; lob(e, P.x + input.x * 45 + rnd(-q, q), P.y + input.y * 45 + rnd(-q, q), 84, 1.3, 13, e.look.drake); yield rnd(.5, .95); } }, // 하늘에서 내 자리로
  *lanes(e) { // 옆이나 위에서 조준선 세 줄
    for (let i = rnd(3) | 0; ; i++) { const s = 'LTR'[i % 3], far = { L: P.x, T: P.y, R: W - P.x }[s] / 980; yield* fit(e, 1.2 + far, 0); volley(e, s, 3, 120, 1.2, i % 2 ? 40 : 0); yield rnd(1.1, 1.7); }
  },
  *cuts(e) { // 벤 자리: 칼이 지나간 줄이 한 박자 늦게 갈라진다. 늘 내가 선 자리를 지난다
    for (;;) { yield* fit(e, 1.15); const a = rnd(TAU), x = P.x - Math.cos(a) * 620, y = P.y - Math.sin(a) * 620; zone({ k: 'rect', x, y, a, len: 1240, w: 60, T: 1.15, dmg: 13, src: e, boom: false, fire0: () => { G.fx.push({ k: 'thrust', by: e, red: 1, line: 1, x, y: y - 18, a, s: 1240, t: 0, T: .2, c: '#ffd98a' }); Sound.play('swing3'); shake(5); } }); yield rnd(.7, 1.15); }
  },
  *embers(e) { for (;;) { yield* fit(e, 1.2); burn(e, clamp(P.x + input.x * 45, 30, W - 30), clamp(P.y + input.y * 45, 30, H - 30), 70, 1.2, 1.5); yield rnd(.7, 1.1); } }, // 불티: 불붙은 칼에서 튄 불이 내 자리에 내려앉아 잠깐 탄다
  *herd(e) { for (let r = 1; ; r = -r) { const late0 = inRed(), T = stride(1.4) + (late0 ? human(.55) : 0); yield* fit(e, T); if (!late0 && inRed()) { yield .05; r = -r; continue; } trample(e, 6, nextRow(P.y, H / 6, 6), r, T); yield T + .9; } }, // 기마대. 붉은 원 안에 서 있으면 원에서 나온 뒤 줄을 옮길 만큼 더 준다
  *shade(e) { for (let i = 0; ; i++) { yield* fit(e, 1.1); const b = rnd(-.2, .2) + (i % 2 ? 0 : Math.PI / 4), x = P.x, y = P.y; for (const q of [b, b + Math.PI / 2]) zone({ k: 'rect', x: x - Math.cos(q) * 520, y: y - Math.sin(q) * 520, a: q, len: 1040, w: 58, T: 1.1, dmg: 16, src: e }); yield rnd(.95, 1.5); } }, // 그림자가 내 자리를 십자로 가른다
  *rows(e) { // 줄 포격. 세로와 가로가 번갈아 온다
    const n = 7; for (let r = 0; ; r++) { const late0 = inRed(), T = stride(1.4) + (late0 ? human(.55) : 0); /* 붉은 원 안에 서 있으면 원에서 나온 뒤 줄을 옮길 만큼 더 준다 */ yield* fit(e, T); if (!late0 && inRed()) { yield .05; r--; continue; } const v = r % 2 === 0, w = (v ? W : H) / n, s = nextRow(v ? P.x : P.y, w, n); for (let i = 0; i < n; i++) if (i !== s) zone(v ? { k: 'rect', x: (i + .5) * w, y: 0, a: Math.PI / 2, len: H, w: w - 6, T, dmg: 17, src: e, lite: true } : { k: 'rect', x: 0, y: (i + .5) * w, a: 0, len: W, w: w - 6, T, dmg: 17, src: e, lite: true }); yield T + .9; }
  },
  *walls(e, ax = 'y') { // 틈이 있는 벽이 천천히 밀려온다
    for (;;) { const p = ax === 'x' ? P.x : P.y, q = ax === 'x' ? P.y : P.x, M = ax === 'x' ? H : W, v = 300; yield* fit(e, 1.1 + (p + 30) / v, 2); wall(ax, v, clamp(q + (Math.random() < .5 ? -1 : 1) * rnd(100, 190), 140, M - 140), 240, 1.1); yield 2.6; }
  },
  *gale(e) { yield* SIDE.walls(e, 'x'); }, // 눈보라 벽
  *ice(e) { for (;;) { yield* fit(e, 1.35); for (let i = 0; i < 2; i++) { const x = P.x + (i ? rnd(-190, 190) : input.x * 45), y = P.y + (i ? rnd(-150, 150) : input.y * 45); e.x = x; e.y = -60; lob(e, x, y, 78, 1.35, 13); } yield rnd(.75, 1.2); } }, // 고드름 두 개씩
  *rays(e) { // 별줄 세 가닥이 차례로 내 자리를 지난다
    for (;;) { yield* fit(e, [1.2, 1.7, 2.2]); for (let i = 0; i < 3; i++) { const a = rnd(TAU); zone({ k: 'rect', x: P.x - Math.cos(a) * 1100, y: P.y - Math.sin(a) * 1100, a, len: 2200, w: 56, T: 1.2, live: .14, dmg: 16, src: e, boom: false, fire0: () => { Sound.play('star'); shake(5); } }); yield .5; } yield 1.4; }
  },
  *rings(e) { for (;;) { const x = P.x < W / 2 ? W - 120 : 120, y = P.y < H / 2 ? H - 120 : 120, t = .8 + (dist({ x, y }, P) - 40) / 400; yield* fit(e, t, 2); zone({ k: 'ring', x, y, r0: 40, v: 400, w: 34, T: .8, live: 1700 / 400, dmg: 12, src: null, boom: false, fire0: () => { Sound.play('boom'); shake(6); } }); yield 2.6; } } // 먼 구석에서 퍼지는 고리
};
/* 겹칠 둘째 패턴을 건다 */
function pair(e, F, tag = 'side') { const g = Object.create(e), k = draw1(e, tag, F); g.duo = true; e.book = []; e.twin = { k, g, gen: SIDE[k](g), wait: .5 }; }
function unpair(e) { e.twin = null; e.book = null; e.queue = false; }
function twinTick(e, dt) {
  const w = e.twin; if (!w) return; if (!lv().twin || e.rest) return unpair(e); e.book = e.book.map(([a, b, k]) => [a - dt, b - dt, k]).filter(q => q[1] > -.05);
  if ((w.wait -= dt) > 0) return; const n = G.zones.length, m = G.shots.length; w.wait += w.gen.next().value;
  for (const o of [...G.zones.slice(n), ...G.shots.slice(m)]) { o.two = true; if (o.src === w.g) o.src = e; }
}

/* ───────── 보스 ───────── */
const BOSS = {
  /* 겐조: 총 없이 큰 칼 한 자루로만 싸운다. 멀어지면 칼바람을 날리거나 뛰어 내려찍고, 쫓아와 벤다. 연격의 박자를 가르치는 첫 보스 */
  genzo: {
    ease: { early: .14, late: .18 }, // 칼과 검기를 쳐내는 때를 앞뒤로 넉넉하게. 불이 커서 닿는 순간이 눈에 덜 띄기 때문이다
    form: [
      { near: ['trine', 'chest', 'trine', 'drop'], far: ['waves', 'drop', 'rush'], chase: ['rush', 'pursue'], side: ['cuts'], rest: .62, sore: 12, link: .2 },
      { name: '불붙은 칼', near: ['flurry', 'ember', 'trine', 'chest', 'fire'], far: ['waves', 'ember', 'fire', 'drop', 'rush'], chase: ['rush', 'ember', 'pursue'], side: ['embers', 'cuts'], rest: .44, sore: 10, link: .35, open: 'fire' }
    ],
    *trine(e) { // 하나, 둘, …셋. 거리가 벌어지면 셋째 대신 쫓아와 벤다
      yield* close(e, 135); yield* string(e, [{ lead: .56 }, { lead: .42, tail: .1 }], { dmg: 13 }); if (dist(e, P) > 215) return yield* this.pursue(e);
      if (e.phase > 1 && justParried(e) && Math.random() < .6) return yield* sweepRed(e); yield* strike(e, { pre: rnd(.2, .55), lead: .5, arc: 2.3, range: 116, dmg: 19, step: 130 }); yield .25;
    },
    *chest(e) { yield* close(e, 140); yield* strike(e, { lead: .52, dmg: 13 }); yield* (Math.random() < .5 ? thrustRed(e) : sweepRed(e)); if (Math.random() < .5) yield* strike(e, { lead: .52, arc: 2.2, step: 140, dmg: 13 }); yield .2; }, // 붉은 끝을 피하고 마음 놓았을 때 한 칼 더
    *ember(e) { // 불꼬리: 두 번 스쳐 베고, 지나온 길에 불이 붙는다. 불 사이로 한 칼. 불은 내 발밑에는 놓지 않는다
      const L = [[e.x, e.y]]; for (let i = 0; i < 2; i++) { yield* skim(e, 1, { dmg: 12, off: i ? -54 : 54 }); L.push([e.x, e.y]); }
      for (let i = 0; i < 2; i++) for (let j = 1; j < 5; j++) { const x = L[i][0] + (L[i + 1][0] - L[i][0]) * j / 4, y = L[i][1] + (L[i + 1][1] - L[i][1]) * j / 4; if (dist({ x, y }, P) > 125) burn(e, x, y, 50, 1, 2.2); }
      yield* strike(e, { lead: .52, arc: 2.3, step: 140, dmg: 15 }); yield .3;
    },
    *flurry(e) { yield* close(e, 130); yield* string(e, [{ lead: .54 }, { lead: .4 }, { lead: .4 }, { lead: .4 }, { lead: .4, tail: .16 }], { dmg: 9, tail: .08, step: 70 }); yield* (dist(e, P) < 200 ? grabRed(e) : thrustRed(e, { len: 420 })); yield .35; },
    *pursue(e) { yield* skim(e, e.phase, { dmg: 12 }); yield* strike(e, { lead: .52, arc: 2.2, step: 130, dmg: 13 }); yield .2; }, // 쫓아 베기: 물러난 만큼 미끄러져 와 스쳐 베고, 돌아서며 한 칼
    *waves(e) { // 칼바람: 반달 검기를 이어 날리고, 마지막 검기 바로 뒤를 달려와 벤다
      const n = e.phase + 1; e.mode = 'hold'; for (let i = 0; i < n; i++) { e.lock = false; e.pose = 'wind'; e.mv = 'cut'; e.mvBig = i === n - 1; if (!i) yield* clear(e, .8); tell(e); yield (i ? .54 : .62) + late(); e.pose = 'hit'; e.sd = -(e.sd || 1); crescent(e, angTo(e, P), i % 2 ? 7 : 9, 540 + i * 30, 'wave'); yield .14; }
      e.pose = ''; yield* close(e, 150, .8); yield* strike(e, { lead: .54, arc: 2.2, step: 160, dmg: 15 }); yield .2;
    },
    *drop(e) { e.mv = 'slam'; yield* leapAt(e, { r: 122, dmg: 18, rings: e.phase, rec: .1 }); yield* strike(e, { lead: .52, arc: 2.2, step: 150, dmg: 14 }); yield .2; }, // 뛰어 내려찍기: 고리를 넘자마자 한 칼 더
    *fire(e) { e.mode = 'hold'; e.pose = 'wind'; e.mv = 'slam'; yield .3; e.pose = 'hit'; e.poseT = .3; Sound.play('heavy'); yield* fissure(e, [-.42, 0, .42], 6, { fire: true }); yield .15; yield* close(e, 150, .8); yield* strike(e, { lead: .48, dmg: 16, arc: 2.2, step: 150 }); yield .15; },
    *rush(e) { yield* ram(e, { T: .55, len: 440, dmg: 17 }); yield* string(e, [{ lead: .52, step: 150 }, { lead: .42 }], { dmg: 13 }); if (e.phase > 1) yield* ram(e, { T: .52, len: 420, dmg: 17 }); },
    *answer(e) { yield* parry(e, .7); if (e.countered) yield* string(e, [{ lead: .52 }, { lead: .42 }], { dmg: 13, step: 110 }); else { yield* back(e, 210); yield* this.pursue(e); } }
  },

  /* 하르가: 말 위의 창. 스쳐 지나가며 베고, 머리 위로 뛰어내린다 */
  cavalry: {
    form: [
      { near: ['thrusts', 'rear', 'pass', 'stance'], far: ['pass', 'charges', 'circle', 'leap'], chase: ['pass', 'charges'], side: ['lanes'], rest: .68, sore: 12 },
      { name: '모래폭풍', near: ['thrusts', 'pass', 'rear', 'leap'], far: ['stampede', 'pass', 'charges', 'circle'], chase: ['pass', 'leap'], side: ['herd', 'lanes'], rest: .46, sore: 10, link: .35, open: 'stampede', big: 'stampede', every: 6, air: 'arrows' }
    ],
    *pass(e) { yield* skim(e, e.phase > 1 ? 4 : 3); yield .3; }, // 스쳐 베기
    *charges(e) { const n = e.phase > 1 ? 3 : 2; for (let i = 0; i < n; i++) { yield* ram(e, { T: i ? .6 : .75, len: 1000, dmg: 20 }); if (e.stag > 0) return; } e.speed = e.pace; yield* strike(e, { lead: .44, range: 140, arc: .9, thrust: 1, dmg: 16, step: 190 }); yield .3; },
    *thrusts(e) { yield* close(e, 175); yield* string(e, [{ lead: .56 }, { lead: .42 }, { pre: rnd(.1, .4), lead: .46 }], { range: 138, arc: .9, thrust: 1, dmg: 14 }); yield* (Math.random() < (e.phase > 1 ? .75 : .5) ? thrustRed(e, { len: 430 }) : strike(e, { pre: .3, lead: .5, range: 145, arc: 2.4, dmg: 19 })); yield .3; },
    *rear(e) { yield* sweepRed(e, { r: 160, T: .56 }); yield* shock(e, e.phase > 1 ? 2 : 1); shake(12); yield .55; },
    *stance(e) { yield* parry(e, 1.2); if (e.countered) { text(e.x, e.y - 150, '반격!', '#ffd23f'); yield* string(e, [{ lead: .52 }, { lead: .42 }], { range: 150, arc: 1, thrust: 1, dmg: 16, step: 160 }); yield* thrustRed(e); } else yield* sweepRed(e, { r: 175, T: .5 }); yield .3; },
    *circle(e) { // 둘레를 돌며 쏘고, 마지막에 스쳐 지나간다
      const s = Math.random() < .5 ? 1 : -1, n = e.phase > 1 ? 5 : 4; for (let i = 0; i < n; i++) { const a = angTo(P, e) + s * .62, [x, y] = wrap(P.x + Math.cos(a) * 340, P.y + Math.sin(a) * 300), T = .58; e.dash = { vx: (x - e.x) / T, vy: (y - e.y) / T }; tell(e); yield T; e.dash = null; const b = angTo(e, P), m = i % 2 ? 3 : 1; for (let j = 0; j < m; j++) shoot(e, b + (j - (m - 1) / 2) * .17, 610, 11, 'arrow'); Sound.play('bow'); yield .06; } yield* this.pass(e);
    },
    *leap(e) { for (let i = 0; i < (e.phase > 1 ? 3 : 2); i++) yield* leapAt(e, { dmg: 18, rings: e.phase > 1 && i === 2 ? 2 : i ? 1 : 0, T: i ? .82 : .98 }); yield .3; },
    *stampede(e) { // 기마대가 줄지어 짓밟는다. 빈 줄로 옮겨 선다
      e.mode = 'strafe'; const n = 6; for (let w = 0; w < 3; w++) { trample(e, n, nextRow(P.y, H / n, n), w % 2 ? -1 : 1, stride(1.3)); yield stride(1.3) + .35; } yield .1;
    },
    air: { arrows: { every: 3.6, run: e => volley(e, ['L', 'R', 'T'][rnd(3) | 0], 2, 120, 1.25) } },
    *answer(e) { if (Math.random() < .5) yield* this.rear(e); else yield* this.stance(e); }
  },

  /* 곽무진: 가짜 번뜩임과 엇박자. 등 뒤로 사라지고, 마지막에는 기를 모아 화면을 가른다 */
  rebel: {
    form: [
      { near: ['feint', 'iai', 'feint', 'cross'], far: ['guns', 'iai', 'cross'], chase: ['iai', 'guns'], side: ['lanes', 'shade'], rest: .62, sore: 11 },
      { name: '그림자 걸음', near: ['chain', 'feint', 'offbeat', 'cross'], far: ['chain', 'iai', 'guns', 'cross'], chase: ['chain', 'iai'], side: ['shade', 'lanes'], rest: .46, sore: 10, link: .3, open: 'chain' },
      { name: '일섬', near: ['offbeat', 'chain', 'feint', 'iai'], far: ['storm', 'chain', 'iai', 'cross'], chase: ['iai', 'chain'], side: ['shade', 'rays'], rest: .4, sore: 9, link: .4, open: 'draw', big: 'draw', every: 7 }
    ],
    *feint(e) { yield* close(e, 135); yield* string(e, [{ fake: rnd(.3, .6), lead: .5 }, { fake: Math.random() < .5 ? rnd(.25, .5) : 0, lead: .46 }, { lead: .42 }], { dmg: 16, range: 108 }); if (Math.random() < .55) yield* (justParried(e) ? sweepRed(e, { T: .54 }) : thrustRed(e)); yield .25; },
    *offbeat(e) { // 엇박자 다섯
      yield* close(e, 135); const L = Math.random() < .5 ? [.54, .4, 0, .4, .4] : [.54, 0, .4, 0, .42]; yield* string(e, L.map(v => v ? { lead: v } : { pre: rnd(.3, .6), lead: .46, arc: 2.2, dmg: 18, step: 130 }), { dmg: 12, tail: .07, range: 108 }); yield* (Math.random() < .5 ? grabRed(e) : sweepRed(e, { T: .52 })); yield .3;
    },
    *iai(e) { // 칼집에 손을 얹고 멈춘다. 언제 뽑을지 모른다
      e.mode = 'hold'; e.pose = 'wind'; e.lock = false; tell(e); Sound.play('sheath'); yield rnd(.45, 1.2); yield* string(e, [{ lead: .54, step: 330, range: 118, arc: 2.4 }, { lead: .42, step: 90 }], { dmg: 17, tail: .06 }); if (e.phase > 2) yield* strike(e, { pre: .28, lead: .46, step: 260, range: 118, arc: 2.4, dmg: 17 }); yield .4;
    },
    *cross(e) { // 내 자리를 가르는 참격
      e.mode = 'hold'; e.pose = 'wind'; const n = e.phase + 1; for (let i = 0; i < n; i++) { const b = rnd(-.2, .2) + (i % 2 ? 0 : Math.PI / 4), T = .98; for (const q of [b, b + Math.PI / 2]) zone({ k: 'rect', x: P.x - Math.cos(q) * 520, y: P.y - Math.sin(q) * 520, a: q, len: 1040, w: 62, T, dmg: 19, src: e }); yield .85; } e.pose = ''; yield .35;
    },
    *chain(e) { // 사라졌다가 네 방향에서 벤다
      const n = e.phase + 2, a0 = rnd(TAU); for (let i = 0; i < n; i++) { vanish(e, a0 + i * (TAU * .38) + rnd(-.3, .3), 128); yield .06; yield* strike(e, { lead: i ? .54 : .62, dmg: 14, range: 112, step: 80, tail: .04, arc: 2 }); } vanish(e, P.ang + Math.PI, 150); yield* (Math.random() < .5 ? grabRed(e, { T: .6 }) : thrustRed(e, { T: .6 })); yield .4;
    },
    *guns(e) { e.mode = 'strafe'; for (let k = 0; k < 4; k++) { tell(e); yield .5 + late(); if (k !== 1 + (e.phase > 1)) { const m = k % 2 ? 4 : 5; for (let i = 0; i < m; i++) shoot(e, e.ang + (i - (m - 1) / 2) * .16, 500, 12); Sound.play('gun'); } yield .22; } if (e.phase > 1) { yield* clear(e, 1.1); volley(e, Math.random() < .5 ? 'L' : 'R', 3, 112, 1.1); } yield .3; },
    *draw(e) { vanish(e, 0, 0, W / 2, 330); yield .3; yield* brew(e, 4, '자세를 무너뜨려 막아라'); yield* this.storm(e); },
    *storm(e) { // 화면을 가르는 일곱 줄
      e.mode = 'hold'; e.pose = 'wind'; e.lock = false; const n = e.count === 1 || e.phase > 2 ? 6 : 5; for (let i = 0; i < n; i++) { const a = rnd(TAU), x = P.x + input.x * 60, y = P.y + input.y * 60; zone({ k: 'rect', x: x - Math.cos(a) * 1100, y: y - Math.sin(a) * 1100, a, len: 2200, w: 70, T: .98, dmg: 20, src: e, boom: false, fire0: () => { G.fx.push({ k: 'thrust', x: x - Math.cos(a) * 300, y: y - Math.sin(a) * 300, a, s: 640, t: 0, T: .2, c: '#ffd98a' }); Sound.play('swing3'); shake(7); } }); yield .6; } yield .45; vanish(e, P.ang + Math.PI, 140); yield* strike(e, { lead: .5, dmg: 18, arc: 2.4 }); yield .6;
    },
    *answer(e) { yield* parry(e, .65); if (e.countered) { yield* strike(e, { lead: .52, dmg: 15 }); yield* sweepRed(e, { T: .56 }); } else if (e.phase > 1) { vanish(e, P.ang + Math.PI, 125); yield* strike(e, { lead: .56, dmg: 15 }); } else yield* back(e, 200); }
  },

  /* 부얀투: 느리고 무거운 철퇴와, 외워서 피하는 포격 */
  siege: {
    form: [
      { near: ['mace', 'slam', 'crush', 'creep'], far: ['shells', 'creep', 'slam', 'arrows'], chase: ['slam', 'charge'], side: ['shells', 'lanes'], rest: .68, sore: 12, big: 'drill', every: 5 },
      { name: '포문을 열다', near: ['mace', 'crush', 'slam', 'creep'], far: ['walls', 'shells', 'arrows', 'slam'], chase: ['slam', 'charge'], side: ['shells', 'walls'], rest: .6, sore: 10, link: .2, open: 'blast', big: 'drill', every: 5 },
      { name: '무너지는 성벽', near: ['frenzy', 'crush', 'mace', 'slam'], far: ['shells', 'walls', 'charge', 'creep'], chase: ['charge', 'slam'], side: ['walls', 'shells', 'rings'], rest: .52, sore: 9, link: .25, open: 'drill', big: 'drill', every: 6, air: 'shell' }
    ],
    *mace(e) { yield* close(e, 160); yield* string(e, [{ pre: .15, lead: .58 }, { pre: rnd(.25, .65), lead: .46 }], { range: 130, arc: 2.1, dmg: 17, step: 120 }); yield* (dist(e, P) < 230 ? sweepRed(e, { r: 185, T: .66 }) : this.slam(e)); yield .35; },
    *frenzy(e) { yield* close(e, 160); yield* string(e, [{ lead: .56 }, { lead: .44 }, { pre: .35, lead: .5 }, { lead: .42 }, { lead: .42 }], { range: 128, arc: 2.1, dmg: 12, step: 130, tail: .08 }); yield* grabRed(e, { r: 200 }); yield* shock(e, 1); yield .5; },
    *crush(e) { e.mode = 'hold'; e.pose = 'wind'; yield* clear(e, 1.1); for (let i = 0; i < (e.phase > 1 ? 3 : 2); i++) { e.lock = false; e.ang = angTo(e, P); const z = zone({ k: 'cone', x: e.x, y: e.y, a: e.ang, arc: 2, r: 235 + i * 30, T: 1.1, aim: .58, dmg: 18, src: e }); yield .58; e.lock = true; e.ang = z.a; yield .54; e.pose = 'hit'; yield .1; e.pose = 'wind'; } yield* shock(e, 1); yield .5; },
    *slam(e) { yield* leapAt(e, { r: 150, rings: Math.min(2, e.phase), dmg: 20 }); if (e.phase > 2) yield* leapAt(e, { r: 150, rings: 1, T: .9, dmg: 20 }); yield .35; },
    *charge(e) { const n = e.phase > 2 ? 2 : 1; for (let i = 0; i < n; i++) { yield* ram(e, { T: .7, len: 900, dmg: 24 }); const c = G.covers.find(c => dist(c, e) < c.r + e.r + 30); if (c && G.covers.length > 1) smash1(c); if (e.stag > 0) return; } yield* strike(e, { lead: .5, range: 130, arc: 2.2, dmg: 18, step: 150 }); yield .3; },
    *shells(e) { e.mode = 'strafe'; const n = 5 + e.phase; for (let i = 0; i < n; i++) { const q = i % 2 ? 120 : 0; lob(e, P.x + rnd(-q, q) + input.x * 50, P.y + rnd(-q, q) + input.y * 50, 86, 1.25, 15); yield .4; } yield .4; },
    *creep(e) { e.mode = 'hold'; e.pose = 'wind'; for (let k = 0; k < (e.phase > 1 ? 3 : 2); k++) { e.lock = false; yield* clear(e, 1.2); yield .4; e.pose = 'hit'; Sound.play('heavy'); yield* fissure(e, k % 2 ? [-.6, 0, .6] : [-.28, .28], 8, { gap: .06 }); e.pose = 'wind'; } e.pose = ''; yield .5; },
    *arrows(e) { e.mode = 'hold'; for (let k = 0; k < 3; k++) { tell(e); yield .56; for (let i = -4; i < 5; i++) shoot(e, e.ang + i * .17 + (k % 2) * .085, 400, 11, 'arrow'); Sound.play('bow'); yield .16; } yield* clear(e, 1.15); volley(e, 'T', 4, 130, 1.15); yield .5; },
    *walls(e) { e.mode = 'strafe'; let g = P.x; const v = e.phase > 2 ? 330 : 280; for (let i = 0; i < 3; i++) { g = clamp(g + (Math.random() < .5 ? -1 : 1) * rnd(140, 230), 150, W - 150); wall('y', v, g, 230, 1.1); yield 1.75; } yield* this.slam(e); },
    *drill(e) { if (!e.drilled) UI.shout('포격 신호', e.phase > 1 && !lv().show ? '칸이 숨는다. 순서를 외워라' : '숫자 순서대로 터진다. 빈칸으로 옮겨라', 2); e.drilled = 1; yield* grid(e, e.phase > 1 ? 3 : 2, e.phase > 1); yield* rest(e, .7); },
    blast: e => blast(e),
    air: { shell: { every: 3, run: e => lob(e, P.x + input.x * 60, P.y + input.y * 60, 84, 1.3, 13) } },
    *answer(e) { yield* sweepRed(e, { r: 190, T: .54 }); yield* shock(e, 1); yield .3; }
  },

  /* 아르순: 긴 월도와 겨울. 마지막에는 포를 물리고 칼로만 겨룬다 */
  winter: {
    form: [
      { near: ['glaive', 'whirl', 'gust', 'glaive'], far: ['carpet', 'gust', 'cannon', 'dive'], chase: ['dive', 'gust'], side: ['shells', 'rows'], rest: .6, sore: 11 },
      { name: '혹한', near: ['glaive', 'whirl', 'dive', 'gust'], far: ['drill', 'carpet', 'cannon', 'gust', 'walls'], chase: ['dive', 'gust'], side: ['ice', 'gale'], rest: .46, sore: 10, link: .3, open: 'freeze', big: 'siege', every: 5, air: 'icicle' },
      { name: '마지막 결투', near: ['duel', 'glaive', 'draw', 'duel', 'moon'], far: ['dive', 'gust', 'draw'], chase: ['dive', 'draw'], side: ['ice'], rest: .34, sore: 8, link: .45, open: 'duel', big: 'gathering', every: 8 }
    ],
    *glaive(e) { // 넓은 세 칼. 멀어지면 검기, 쳐내면 휘돌아 쓴다
      yield* close(e, 170); yield* string(e, [{ lead: .54 }, { lead: .4 }, { pre: rnd(.15, .5), lead: .46, step: 170 }], { range: 138, arc: 2.3, dmg: 18, step: 120 }); if (dist(e, P) > 260) yield* this.gust(e); else if (Math.random() < .6) yield* (justParried(e) ? sweepRed(e, { r: 200, T: .56 }) : thrustRed(e, { len: 420 })); yield .25;
    },
    *gust(e) { e.mode = 'hold'; e.pose = 'wind'; const n = Math.min(3, e.phase + 1); for (let i = 0; i < n; i++) { e.lock = false; if (!i) yield* clear(e, .8); tell(e); yield (i ? .52 : .6) + late(); e.pose = 'hit'; crescent(e, angTo(e, P), i % 2 ? 7 : 10, 560 + i * 40); yield .12; e.pose = 'wind'; } e.pose = ''; yield .3; },
    *whirl(e) { yield* sweepRed(e, { r: 205, T: .66, dmg: 23 }); const n = 14; for (let k = 0; k < e.phase; k++) { for (let i = 0; i < n; i++) shoot(e, (i + k * .5) / n * TAU, 340, 11); yield .62; } yield* shock(e, 1); yield .5; },
    *dive(e) { yield* leapAt(e, { r: 140, rings: e.phase > 1 ? 1 : 0, T: .9 }); yield* string(e, [{ lead: .54 }, { lead: .44 }], { range: 138, arc: 2.3, dmg: 17, step: 130 }); yield .3; },
    *carpet(e) { e.mode = 'strafe'; const n = 7, T = stride(1.3); for (let r = 0; r < e.phase + 1; r++) { const v = r % 2 === 0, w = (v ? W : H) / n, p = clamp((v ? P.x : P.y) / w | 0, 0, n - 1), s = clamp(p + (p < 1 ? 1 : p > n - 2 ? -1 : Math.random() < .5 ? 1 : -1), 0, n - 1); for (let i = 0; i < n; i++) if (i !== s) zone(v ? { k: 'rect', x: (i + .5) * w, y: 0, a: Math.PI / 2, len: H, w: w - 6, T, dmg: 20, src: e } : { k: 'rect', x: 0, y: (i + .5) * w, a: 0, len: W, w: w - 6, T, dmg: 20, src: e }); yield T + .15; } yield .3; },
    *cannon(e) { e.mode = 'hold'; e.pose = 'wind'; for (let i = 0; i < 3 + e.phase; i++) { const a = angTo(e, { x: P.x + input.x * 70, y: P.y + input.y * 70 }); for (const q of i % 2 ? [-.24, .24] : [0]) zone({ k: 'rect', x: e.x, y: e.y, a: a + q, len: 1700, w: 80, T: 1, dmg: 21, src: e }); yield .78; } e.pose = ''; yield .5; },
    *walls(e) { e.mode = 'strafe'; let g = P.y; for (let i = 0; i < 3; i++) { g = clamp(g + (Math.random() < .5 ? -1 : 1) * rnd(120, 200), 130, H - 130); wall('x', 330, g, 230, 1.1); yield 1.75; } yield .4; },
    *drill(e) { if (!e.drilled) UI.shout('포격 신호', lv().show ? '숫자 순서대로 터진다. 빈칸으로 옮겨라' : '순서를 외워라', 1.8); e.drilled = 1; yield* grid(e, 3, true); yield* rest(e, .6); },
    *siege(e) { if (e.count % 10 === 0) { G.cold = 9; UI.shout('혹한', '화톳불 곁이 아니면 숨이 언다', 1.8); Sound.play('gong'); yield .5; yield* this.whirl(e); } else yield* blast(e); },
    *freeze(e) { G.cold = 11; UI.shout('혹한', '화톳불 곁이 아니면 숨이 언다', 1.8); Sound.play('gong'); yield .8; yield* this.gust(e); },
    *duel(e) { // 일곱 칼. 빠르고, 멈추고, 다시 빠르다
      yield* close(e, 165); const L = [[.54, .42, .42, 0, .4, .4, 1], [.54, 0, .4, .4, 0, .4, 1], [.54, .4, 0, .42, .4, .4, 1]][rnd(3) | 0]; yield* string(e, L.map(v => v === 1 ? { pre: .5, lead: .5, arc: 2.8, range: 158, dmg: 22, step: 170 } : v ? { lead: v } : { pre: rnd(.24, .5), lead: .46, dmg: 15, step: 140 }), { range: 134, arc: 2.2, dmg: 11, tail: .07, step: 90 }); if (Math.random() < .5) yield* (dist(e, P) < 220 ? sweepRed(e, { r: 205, T: .54 }) : thrustRed(e, { len: 460 })); yield .35;
    },
    *draw(e) { e.mode = 'hold'; e.pose = 'wind'; tell(e); Sound.play('sheath'); yield rnd(.4, 1.1); yield* string(e, [{ lead: .54, step: 340 }, { lead: .42 }], { range: 146, arc: 2.5, dmg: 17, tail: .04 }); yield* thrustRed(e, { T: .54, len: 460 }); yield .4; },
    *moon(e) { for (let i = 0; i < 3; i++) { yield* clear(e, .7); tell(e); yield .4; crescent(e, angTo(e, P), 8, 620); yield .12; yield* strike(e, { lead: .54, step: 260, range: 138, arc: 2.3, dmg: 15, tail: .06 }); } yield* sweepRed(e, { r: 200, T: .56 }); yield .4; },
    *gathering(e) { yield* back(e, 320); yield* brew(e, 3.8, '자세를 무너뜨려 막아라'); yield* shock(e, 3, { wait: .55, v: 460, max: 900, dmg: 18 }); yield* clear(e, .4); for (let i = 0; i < 3; i++) { tell(e); yield .5; crescent(e, angTo(e, P), 11, 600); yield .2; } yield .8; },
    air: { icicle: { every: 2.7, run: e => { for (let i = 0; i < 2; i++) lob(e, P.x + (i ? rnd(-190, 190) : input.x * 50), P.y + (i ? rnd(-150, 150) : input.y * 50), 78, 1.35, 15); } } },
    *answer(e) { if (e.phase > 1 && Math.random() < .5) yield* sweepRed(e, { r: 200, T: .5 }); else { yield* parry(e, .65); yield* (e.countered ? string(e, [{ lead: .52 }, { lead: .42 }], { range: 138, arc: 2.2, dmg: 15 }) : this.gust(e)); } }
  },

  /* 광성: 빛의 용. 다섯 전장을 모두 끝낸 사람의 토벌전. 머리만 벨 수 있고 몸은 빛이라 닿지 않는다.
     별 하나, 해무리, 삼킨 달, 처음의 빛으로 이어지는 네 국면. 어렵되 모든 공격이 clear 를 거쳐 하나씩 온다 */
  dragon: {
    form: [
      { near: ['claw', 'tail', 'scales', 'claw'], far: ['pass', 'meteor', 'scales', 'dive'], chase: ['pass', 'dive'], side: ['shells'], rest: .66, sore: 11 },
      { name: '해무리', near: ['claw', 'halo', 'tail', 'orb'], far: ['breath', 'pass', 'orb', 'halo', 'meteor'], chase: ['pass', 'dive'], side: ['shells', 'rings'], rest: .54, sore: 10, link: .25, open: 'halo', big: 'dawn', every: 6, air: 'star' },
      { name: '달을 삼키다', near: ['claw', 'coil', 'prism', 'tail'], far: ['stars', 'tide', 'breath', 'coil'], chase: ['dive', 'pass'], side: ['rays', 'shells'], rest: .48, sore: 9, link: .3, open: 'coil', big: 'stars', every: 5, air: 'star' },
      { name: '광성', near: ['fury', 'coil', 'claw', 'prism', 'orb'], far: ['stars', 'breath', 'pass', 'halo'], chase: ['pass', 'dive'], side: ['rays', 'rings', 'shells'], rest: .4, sore: 8, link: .4, open: 'genesis', big: 'genesis', every: 8 }
    ],
    *claw(e) { // 발톱 연격. 국면이 오를수록 엇박자가 섞이고, 끝에 물어뜯기도 한다
      yield* close(e, 190); const L = e.phase < 2 ? [.56, .42, 0] : [[.54, .42, 0, .42], [.54, 0, .42, .4], [.54, .4, .42, 0]][rnd(3) | 0]; yield* string(e, L.map(v => v ? { lead: v } : { pre: rnd(.2, .55), lead: .48, arc: 2.5, dmg: 18, step: 150 }), { range: 118, arc: 2.1, dmg: 14, step: 110, tail: .1 });
      if (Math.random() < (e.phase > 1 ? .6 : .35)) yield* (dist(e, P) < 250 ? grabRed(e, { r: 225 }) : thrustRed(e, { len: 460 })); yield .3;
    },
    *fury(e) { // 마지막 국면의 긴 연격. 빠르고, 멈추고, 다시 빠르다
      yield* close(e, 185); const L = [[.54, .42, .42, 0, .4, .4, 1], [.54, 0, .42, .4, .4, 0, 1], [.54, .4, .42, 0, .42, .4, 1]][rnd(3) | 0]; yield* string(e, L.map(v => v === 1 ? { pre: .5, lead: .52, arc: 2.8, range: 134, dmg: 22, step: 170 } : v ? { lead: v } : { pre: rnd(.24, .5), lead: .46, dmg: 16, step: 140 }), { range: 118, arc: 2.2, dmg: 11, tail: .08, step: 95 }); if (Math.random() < .5) yield* sweepRed(e, { r: 225, T: .58 }); yield .45;
    },
    *tail(e) { yield* sweepRed(e, { r: 220, T: .62, dmg: 22 }); yield* shock(e, e.phase > 2 ? 2 : 1); yield .4; }, // 꼬리로 둘레를 쓸고, 바닥을 쳐 고리를 퍼뜨린다
    *scales(e) { e.mode = 'hold'; e.pose = 'wind'; const n = Math.min(3, e.phase + 1); for (let i = 0; i < n; i++) { e.lock = false; if (!i) yield* clear(e, .8); tell(e); yield (i ? .56 : .62) + late(); e.pose = 'hit'; crescent(e, angTo(e, P), i % 2 ? 7 : 10, 520 + i * 40); yield .12; e.pose = 'wind'; } e.pose = ''; yield .35; }, // 비늘 바람: 반달로 날아오는 비늘
    *pass(e) { yield* skim(e, Math.min(5, e.phase + 2), { off: 66, reach: 170, dmg: 15, over: 330 }); yield .35; }, // 나를 스쳐 날아가며 문다
    *dive(e) { const n = Math.min(3, e.phase + 1); for (let i = 0; i < n; i++) yield* leapAt(e, { r: 150, T: i ? .86 : 1, dmg: 20, rings: i === n - 1 ? Math.min(2, e.phase) : 0 }); yield .4; }, // 하늘로 솟았다가 내리꽂힌다
    *meteor(e) { e.mode = 'strafe'; const n = 5 + e.phase; for (let i = 0; i < n; i++) { const q = i % 2 ? 130 : 0; lob(e, P.x + rnd(-q, q) + input.x * 50, P.y + rnd(-q, q) + input.y * 50, 86, 1.3, 15, true); yield .42; } yield .4; }, // 별똥별
    *halo(e) { // 해무리: 퍼지는 고리와 조여 오는 고리가 번갈아 온다. 앞의 것이 지나가야 다음 것이 닿는다
      e.mode = 'hold'; e.pose = 'wind'; const L = e.phase < 3 ? [1, 1, -1] : [1, -1, 1, -1], w = beat() + .3, x = e.x, y = e.y; for (const q of L) { const d = dist({ x, y }, P); yield* clear(e, w + (q > 0 ? d - 40 : 680 - d) / 430, again()); if (q > 0) zone({ k: 'ring', x, y, r0: 40, v: 430, w: 34, T: w, live: 760 / 430, dmg: 13, src: null, boom: false, fire0: () => { Sound.play('boom'); shake(8); } }); else closing(x, y, w, { v: 430 }); yield .1; } e.pose = ''; yield .5;
    },
    *breath(e) { const n = e.phase > 3 ? 2 : 1; let s = Math.random() < .5 ? 1 : -1; for (let i = 0; i < n; i++, s = -s) yield* beam(e, s, { spin: .56 + e.phase * .03 }); yield .5; }, // 빛 숨결
    *orb(e) { // 여의주: 쳐내면 더 빠르게 되받아친다. 끝까지 받아치면 제 구슬에 맞아 자세가 무너진다
      e.mode = 'hold'; e.pose = 'wind'; e.lock = false; yield* clear(e, 1.2); Sound.play('surge'); G.fx.push({ k: 'gather', x: e.x, y: e.y, t: 0, T: .1 }); yield .5; tell(e); yield .34; const a = angTo(e, P), d = Math.max(160, dist(e, P)), v = Math.min(460, d / .55), b = { x: e.x + Math.cos(a) * 60, y: e.y - 16 + Math.sin(a) * 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 15, dmg: 20, foe: true, src: e, life: 5, k: 'orb', cue: true, left: e.phase + 1, n: 0 };
      G.shots.push(b); Sound.play('star'); e.pose = 'hit'; yield .2; e.pose = ''; yield* until(() => !G.shots.includes(b), 14); yield .3;
    },
    *coil(e) { // 또아리: 나를 가운데 두고 돌며 빛을 뱉다가, 고리를 조인다
      e.mode = 'hold'; e.flow = false; yield* clear(e, .9); const R = 285, c = { x: clamp(P.x, R + 50, W - R - 50), y: clamp(P.y, R + 60, H - R - 50) }, s = Math.random() < .5 ? 1 : -1, dt = .04; let a = angTo(c, e), k = 0; e.lock = true; Sound.play('roar');
      for (let t = 0; t < 2.7; t += dt) { a += s * 3.5 * dt * Math.min(1, t / .35); const x = clamp(c.x + Math.cos(a) * R, 50, W - 50), y = clamp(c.y + Math.sin(a) * R, 50, H - 50), dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy) || 1, v = Math.min(l / dt, 1500); e.dash = { vx: dx / l * v, vy: dy / l * v }; e.ang = a + s * Math.PI / 2; if (t > .5 + k * .72 && k < 3) { if (t > .82 + k * .72) { shoot(e, angTo(e, P), 470, 13); Sound.play('shot'); k++; } else if (!(e.tell > 0)) tell(e); } yield dt; }
      e.dash = null; e.lock = false; yield* clear(e, 1.2, again()); closing(c.x, c.y, .75, { r: R + 60, v: 330, dmg: 15 }); yield 1.1; yield* strike(e, { lead: .54, range: 124, arc: 2.5, dmg: 17, step: 230 }); yield .4;
    },
    *prism(e) { // 빛살: 여덟 갈래. 갈래 사이로 비켜서고, 다음 번에는 반 칸을 옮긴다
      e.mode = 'hold'; const n = 8, k = e.phase > 3 ? 4 : 3, a0 = angTo(e, P); for (let i = 0; i < k; i++) { yield* clear(e, 1.1, .5); e.pose = 'wind'; e.lock = true; for (let j = 0; j < n; j++) zone({ k: 'rect', x: e.x, y: e.y, a: a0 + (j + (i % 2) * .5) * TAU / n, len: 1300, w: 52, T: 1.1, live: .14, dmg: 19, src: e, boom: false, fire0: j ? null : () => { Sound.play('star'); Sound.play('swing3'); shake(8); } }); yield 1; } e.pose = ''; e.lock = false; yield .5;
    },
    *stars(e) { // 북두칠성: 일곱 별이 놓이고, 별을 잇는 줄이 차례로 터진다. 셋째 국면부터는 별도 터진다
      const D = [[-1, -.42], [-.6, -.2], [-.22, -.1], [.2, .06], [.34, .56], [.95, .5], [1, -.04]]; e.mode = 'strafe'; for (let q = 0; q < (e.phase > 3 ? 2 : 1); q++) {
        yield* clear(e, 1.35); const a = rnd(TAU), f = Math.random() < .5 ? 1 : -1, R = 430, m = 2 + rnd(3) | 0, T = 1.3, g = .34, at = ([u, v]) => { v *= f; const [X, Y] = [u - D[m][0], (v - D[m][1] * f)]; return [P.x + (X * Math.cos(a) - Y * Math.sin(a)) * R, P.y + (X * Math.sin(a) + Y * Math.cos(a)) * R]; }, S = D.map(at), last = T + 6 * g; Sound.play('star');
        S.forEach(([x, y], i) => G.fx.push({ k: 'polestar', x, y, i, t: 0, T: (last + .9) / tempo() })); for (let i = 0; i < 7; i++) { const [x, y] = S[i], [u, v] = S[i < 6 ? i + 1 : 3]; zone({ k: 'rect', x, y, a: Math.atan2(v - y, u - x), len: Math.hypot(u - x, v - y), w: 62, T: T + i * g, live: .14, dmg: 18, src: null, boom: false, fire0: () => { Sound.play('star'); Sound.play('swing3'); shake(5); } }); }
        yield last - .4; if (e.phase > 2) for (const [x, y] of S) zone({ k: 'circle', x, y, r: 92, T: 1.3, live: .12, dmg: 17, src: null, lite: true }); yield 1.5; } yield .3;
    },
    *tide(e) { // 밀물: 달에 끌린 빛의 벽이 가로로, 세로로 번갈아 밀려온다. 틈으로 지나거나 굴러 넘는다
      e.mode = 'strafe'; const v = 340, T = 1.1, s0 = rnd(4) | 0; for (let i = 0; i < 4; i++) { const k = (s0 + i) % 4, ax = k % 2 ? 'x' : 'y', back = k > 1, L = ax === 'x' ? W : H, p = ax === 'x' ? P.x : P.y, q = ax === 'x' ? P.y : P.x, M2 = ax === 'x' ? H : W; yield* clear(e, T + (back ? L + 30 - p : p + 30) / v, again()); wall(ax, back ? -v : v, clamp(q + (Math.random() < .5 ? -1 : 1) * rnd(110, 200), 140, M2 - 140), 230, T); yield .1; } yield .4;
    },
    *dawn(e) { bark(e, 'dawn', 1); yield* blast(e, { name: '여명', keep: true }); }, // 제단이 빛으로 가득 찬다. 돌 뒤만 어둡다
    *genesis(e) { yield* back(e, 260); yield* brew(e, 4, '자세를 무너뜨려 막아라'); yield* this.dawn(e); yield* this.halo(e); }, // 처음의 빛
    air: { star: { every: 3.2, run: e => lob(e, P.x + input.x * 55, P.y + input.y * 55, 82, 1.35, 13, true) } },
    *answer(e) { yield* this.tail(e); }
  }
};

/* 받아치는 자세: 이때 때리면 막히고 곧장 되받아친다 */
function* parry(e, T) { e.mode = 'hold'; e.lock = false; e.counter = T; e.countered = false; Sound.play('guard'); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .25, c: '#fff', s: 80 }); yield* until(() => e.countered, T); e.counter = 0; }
function* back(e, d) { const a = angTo(P, e), [x, y] = wrap(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d); e.dash = { vx: (x - e.x) / .22, vy: (y - e.y) / .22 }; Sound.play('dodge'); yield .22; e.dash = null; }
/* 연기로 사라져 내 둘레 a 방향 d 거리에 나타난다 */
function vanish(e, a, d, x, y) { G.fx.push({ k: 'ghostfoe', x: e.x, y: e.y, t: 0, T: .5, e }); const [u, v] = wrap(x ?? P.x + Math.cos(a) * d, y ?? P.y + Math.sin(a) * d); e.x = u; e.y = v; e.vx = e.vy = 0; e.ang = angTo(e, P); G.fx.push({ k: 'ghostfoe', x: u, y: v, t: 0, T: .5, e }); Sound.play('dodge'); }

/* ───────── 두뇌 ───────── */
function* bossBrain(e) {
  const B = BOSS[e.key], F = B.form[e.phase - 1]; Object.assign(e, { flow: false, rest: false, counter: 0, gather: 0, aim: 0, dash: null, lock: false, airy: false, tired: false, speed: e.pace || (e.pace = e.speed) });
  if (e.turning) { yield* change(e, F); return; }
  if (e.wake) { e.wake = false; yield* sweepRed(e, { r: 150, T: .58, dmg: 14 }); yield .15; return; } // 무너졌다 일어나며 밀쳐 낸다
  if (G.gim) { endTrial(); e.gimAt = (e.count || 0) + 2; } // 스킬에 맞아 기믹이 끊겼다. 곧 다시 온다
  yield* clear(e, 0, 0); e.count = (e.count || 0) + 1; let k; const d = dist(e, P); // 전장의 위협까지 다 지나간 뒤에 고른다
  if (e.count >= (e.gimAt ?? B.trialAt ?? GIM_FIRST)) { e.lastMove = 'gimmick'; yield* trial(e); return; }
  if (F.big && e.count % F.every === 0) k = F.big; else if (d > 440 && Math.random() < .6) k = F.chase[rnd(F.chase.length) | 0]; else k = draw1(e, d < 235 ? 'near' : 'far', F);
  e.lastMove = k; if (e.count > 1) bark(e, k, k === 'blast'); const M = B.mate ? B.mate(e, k) : F.side && BODY.has(k) ? F.side : null; if (M && k !== F.big && Math.random() < lv().twin * (e.phase < 2 ? .75 : 1)) pair(e, B.mate ? { [k]: M } : F, B.mate ? k : 'side'); yield* B[k](e); unpair(e); e.speed = e.pace; e.pose = ''; e.lock = false; e.mode = 'strafe'; e.flow = false; yield* clear(e, GAP + .1); // 내보낸 것이 다 지나간 뒤에 쉰다
  if (F.run) { e.runs = (e.runs || 0) + 1; if (e.runs >= F.run || k === F.big) { e.runs = 0; yield* tire(e, F.tire + (k === F.big ? .8 : 0)); yield human(.15); } else yield* rest(e, human(F.breath) * [1.5, 1.25, 1][G.level], 'hold'); return; } // 쉬지 않고 이어지는 묶음과, 묶음 끝의 빈틈
  if (F.link && k !== F.big && Math.random() < F.link * lv().link) { yield .4; return; } yield* rest(e, F.rest * lv().rest * rnd(.8, 1.2));
}
/* 섞은 패에서 한 장. 다 쓰면 다시 섞는다 */
function draw1(e, tag, F) { const b = e.bag || (e.bag = {}); if (!b[tag] || !b[tag].length) { b[tag] = F[tag].slice(); for (let i = b[tag].length - 1; i > 0; i--) { const j = rnd(i + 1) | 0; [b[tag][i], b[tag][j]] = [b[tag][j], b[tag][i]]; } } const i = Math.max(0, b[tag].findIndex(k => k !== e.lastMove)); return b[tag].splice(i, 1)[0]; }
/* 생각과 따로 도는 것: 화, 겹쳐 오는 위협 */
function bossTick(e, dt) {
  const B = BOSS[e.key], F = B.form[e.phase - 1]; if (B.still) e.vx = e.vy = 0; if (B.tick && !e.turning) B.tick(e, dt); e.sore = Math.max(0, (e.sore || 0) - dt * 2.4); if (e.peril > 0) e.peril -= dt; if (e.turning || e.stag > 0) return unpair(e); twinTick(e, dt); if (e.ally && e.book) e.book = e.book.map(([a, b, k]) => [a - dt, b - dt, k]).filter(q => q[1] > -.05);
  if (e.rest && !e.tired && e.sore > F.sore * lv().sore) { e.sore = 0; e.rest = false; unpair(e); e.gen = (function* () { yield* B.answer(e); yield* rest(e, F.rest); })(); e.wait = 0; }
  if (F.air && e.count > 1 && !(e.gather > 0) && !G.zones.some(z => z.k === 'blast' || z.num)) { const A = B.air[F.air]; if ((e.airT = (e.airT ?? A.every) - dt) <= 0 && e.rest && pending() <= 0) { e.airT = A.every * lv().air * rnd(.85, 1.15); A.run(e); e.wait = Math.max(e.wait, .8); } } // 전장의 위협은 보스가 쉬는 동안에만 온다. 다음 패턴은 이것이 지나간 뒤에 시작한다
}
/* 목숨 하나가 끝났다: 무릎을 꿇었다가 다음 국면으로 일어선다 */
function turn(e) {
  if (G.gim) endTrial(); e.gimAt = e.own && !e.own.gim ? 1e9 : BOSS[e.key].trialAt ?? GIM_FIRST; e.lives--; e.phase++; e.hp = e.hpMax; e.postMax = (e.own || STAGES[G.stage].boss).posture * lv().post * (1 + .08 * (e.phase - 1)); Object.assign(e, { turning: true, kneel: true, post: 0, stag: 0, sore: 0, count: 0, bag: null, wake: false, rest: false, tired: false, runs: 0, flow: false, gen: null, wait: 0, pose: '', dash: null, hop: null, lock: false, counter: 0, cue: null, tell: 0, aim: 0, peril: 0, gather: 0, attacking: false, bleed: 0, drilled: 0, mode: 'hold' });
  G.zones = []; G.shots = G.shots.filter(b => !b.foe); G.cold = 0; G.slow = Math.max(G.slow, .9); G.freeze = Math.max(G.freeze, .12); Sound.play('break'); Sound.play('kill'); shake(18); World.blood(e.x, e.y, e.ha || 0, 18); G.fx.push({ k: 'break', w: curW(), x: e.x, y: e.y, soft: !!G.skill, t: 0, T: .45 }); gainWill(15);
}
function* change(e, F) {
  const S = e.own || STAGES[G.stage].boss; e.mode = 'hold'; yield .75; e.kneel = false; e.pose = 'wind'; Sound.play('gong'); UI.shout(F.name, S.name, 2); const line = [, , S.mid, S.mid2, S.mid3][e.phase]; if (line) { say(e, line, 2.6); e.barkT = G.t + 7; }
  for (const k of [-1, 0, 1]) G.items.push({ x: clamp(P.x + k * 140, 80, W - 80), y: clamp(P.y + (k ? 40 : 95), 80, H - 80), t: 0 });
  G.fx.push({ k: 'ring', by: e, x: e.x, y: e.y, t: 0, T: .6, c: '#cf402b', s: 300 }); shake(12); if (dist(e, P) < 260) { const a = angTo(e, P); P.vx += Math.cos(a) * 1500; P.vy += Math.sin(a) * 1500; } yield .95; e.pose = ''; e.turning = false; e.count = 1; if (F.open) { bark(e, F.open, 1); yield* BOSS[e.key][F.open](e); } yield* (F.run ? tire(e, F.tire) : rest(e, F.rest));
}
