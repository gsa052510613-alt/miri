'use strict';
/* 기믹: 보스마다 푸는 법이 하나씩 있다
   국면마다 세 번째 패턴에서 처음 나오고(보스에 trialAt 을 적으면 그 순서), 풀면 여덟 패턴 뒤, 못 풀면 여섯 패턴 뒤에 다시 나온다(gimAt).
   푸는 동안 보스는 갑옷을 둘러(guard) 피해를 셋 가운데 하나만 받고 자세가 깎이지 않는다. 풀면 크게 무너진다(solve).
   건드려야 할 것은 옥빛으로 표시한다(marks). 금빛은 쳐내는 것, 붉은빛은 피하는 것이라 쓰지 않는다.
   G.gim 은 지금 벌어지는 기믹 하나: e 보스, M 아래 표의 한 줄, objs 전장에 놓인 물건, got 지금까지 해낸 수, need 해내야 하는 수, limit 제한 시간
   M 에 parried 가 있으면 보스의 칼을 쳐낸 순간 불리고, caught 가 있으면 되돌린 검기(duel)가 보스에게 닿은 순간 불린다. pips 는 보스 머리 위의 눈금 [남은 것, 모두], open 이면 갑옷이 잠깐 열린다 */
const GIM_FIRST = 3, GIM_WON = 8, GIM_LOST = 6, GIM_DOWN = 4.4;

function* trial(e) {
  const M = TRIAL[e.key], g = { e, M, objs: [], guard: M.guard !== false, got: 0, need: 1, t: 0, limit: 0 };
  yield* clear(e, .6); e.speed = e.pace; e.pose = ''; e.lock = false; e.mode = 'strafe'; G.gim = g; UI.shout(M.name, M.how, 2.8); Sound.play('gong'); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .4, c: '#fff', s: 170 }); yield .8;
  yield* M.run(e, g); if (G.gim !== g) return;
  endTrial(); e.gimAt = e.count + GIM_LOST; e.pose = ''; e.lock = false; e.mode = 'strafe'; text(e.x, e.y - 96, '놓쳤다', '#cfc6e6', true); yield* clear(e, GAP); yield .5;
}
function endTrial() {
  const g = G.gim; if (!g) return; G.gim = null; G.zones = G.zones.filter(z => !z.gim); G.fires = G.fires.filter(f => !g.objs.includes(f)); if (g.M.end) g.M.end(g);
  for (const o of g.objs) if (o.k === 'clone' && !o.gone) G.fx.push({ k: 'ghostfoe', x: o.x, y: o.y, t: 0, T: .5, e: o });
}
/* 풀었다: 보스가 크게 무너진다. 기믹으로 무너뜨린 것은 자세의 상한을 올리지 않는다 */
function solve(g) {
  if (G.gim !== g) return; const e = g.e, m = e.postMax; endTrial(); e.gimAt = (e.count || 0) + GIM_WON; if (e.dead || e.turning) return;
  addPosture(e, 1e9, true); e.postMax = m; e.stag = Math.max(e.stag, GIM_DOWN); text(P.x, P.y - 74, g.M.won, WEAPONS[curW()].tint, true); gainWill(20); G.slow = Math.max(G.slow, .4); shake(16);
}
/* 해냈지만 아직 남았다 */
function gimStep(g, x, y) { g.got++; if (g.got >= g.need) return solve(g); text(x, y - 60, g.got + ' / ' + g.need, '#ffffff', true); Sound.play('break'); shake(10); }

/* 무기가 물건을 때린다. test 는 닿았는지, a 는 때린 쪽 */
function gimHit(test, a) { const g = G.gim || G.scene; let n = 0; if (g) for (const o of g.objs) if (!o.gone && o.hit && test(o)) { o.hit(a); n++; } if (n) { G.freeze = Math.max(G.freeze, .06); shake(6); } return n; }
const gimArc = (range, a, arc) => gimHit(o => dist(o, P) < range + o.r && (Math.abs(angDiff(angTo(P, o), a)) < arc / 2 + .25 || dist(o, P) < 44), a);
const gimLine = (x, y, a, len, w) => gimHit(o => { const dx = o.x - x, dy = o.y - 14 - y, u = dx * Math.cos(a) + dy * Math.sin(a); return u > -10 && u < len && Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)) < w + o.r; }, a);
/* 내가 쏜 탄. 화살은 꿰뚫고 지나가고 나머지는 거기서 멈춘다 */
function gimShot(b) { const n = gimHit(o => (b.px === undefined ? Math.hypot(b.x - o.x, b.y - o.y + 14) : swept(b, o.x, o.y - 14)) < b.r + o.r + 4, Math.atan2(b.vy, b.vx)); return n && !(b.lv >= 0); }

function gimTick(dt) { const g = G.gim; g.t += dt; for (const o of g.objs) if (!o.gone && o.tick) { o.tick(dt); if (G.gim !== g) return; } g.objs = g.objs.filter(o => !o.gone); }
/* 돌과 벽을 비켜 놓을 자리 */
function spot(x, y, m = 90) { x = clamp(x, m, W - m); y = clamp(y, m + 20, H - m); for (const c of G.covers) { const d = dist(c, { x, y }) || 1, q = c.r + 46; if (d < q) { x = clamp(c.x + (x - c.x) / d * q, m, W - m); y = clamp(c.y + (y - c.y) / d * q, m + 20, H - m); } } return [x, y]; }
function blow(x, y) { Sound.play('boom'); shake(16); sparks(x, y - 14, '#ffb05e', 24, 420); for (let i = 0; i < 9; i++) puff(x, y - 10, '#8a7f86', rnd(TAU), rnd(40, 150)); World.crack(x, y, 7, 18, true); G.fx.push({ k: 'ring', x, y, t: 0, T: .3, c: '#fff', s: 150 }); }

const TRIAL = {
  /* 겐조: 진검승부. 검기를 주고받는다. 내가 쳐낸 검기를 겐조가 다시 베어 돌려보내고(caught), 주고받을수록 빠르고 커진다. 겐조가 더 받지 못하면 한 합을 따낸다. 합이 거듭될수록 겐조가 더 여러 번 돌려보낸다.
       rally  한 합. left 는 겐조가 더 돌려보낼 수 있는 횟수이고, 머리 위에 옥빛 눈금으로 보인다
       send   금빛 검기. 어려움에서는 머금고 뜸을 들이기도 한다
       split  땅을 가르는 붉은 참격. 검기를 머금은 채 먼저 날아오므로, 구르고 나서 쳐낸다
       clash  합과 합 사이에 달라붙어 칼을 맞댄다. 금빛 칼을 남김없이 쳐내면 기세를 잡아(edge) 다음 합에서 겐조가 한 번 덜 돌려보낸다. 끝은 붉은 베기 */
  genzo: {
    name: '진검승부', how: '검기를 쳐내 되돌려라. 겐조가 더 받지 못할 때까지 주고받는다', won: '꺾었다!',
    marks: () => [], pips: g => g.on ? [g.hit === 2 ? 0 : g.left + 1, g.most + 1] : [0, 0], parried: (e, a, g) => { g.par++; }, end: () => { G.shots = G.shots.filter(b => !b.duel); },
    *run(e, g) {
      g.need = lv().show ? 2 : 3; g.limit = human(40); g.melt = 1; g.edge = g.par = g.left = g.most = 0; bark(e, 'gimmick', 1);
      while (g.t < g.limit - 5) { yield* this.rally(e, g); g.open = false; if (G.gim !== g) return; yield* this.clash(e, g); if (G.gim !== g) return; }
    },
    *rally(e, g) {
      g.most = g.left = Math.max(0, (lv().show ? 1 : lv().twin ? 1 + g.got : 1 + Math.min(1, g.got)) - g.edge); g.edge = g.hit = 0; g.on = true; if (dist(e, P) < 280) yield* back(e, 210);
      for (let i = 0; ; i++) {
        if (i && !lv().show && Math.random() < .32 + .14 * g.got) for (let k = lv().twin && g.got && Math.random() < .5 ? 2 : 1; k > 0; k--) yield* this.split(e);
        const L = yield* this.send(e, g, i); g.hit = 0; yield* until(() => g.hit || !L.some(b => b.life > 0 && (b.back || (P.x - b.x) * b.vx + (P.y - 16 - b.y) * b.vy > -60 * Math.hypot(b.vx, b.vy))), 4); if (g.hit !== 1 || G.gim !== g) return; // 놓쳤거나, 한 합을 따냈다
      }
    },
    *send(e, g, i) {
      const fly = Math.max(.42, .54 - i * .04, human(.36)), wind = i ? Math.max(.16, .28 - i * .04) : .42, slip = late(); e.mode = 'hold'; e.lock = false; e.pose = 'wind'; e.mv = 'cut'; e.mvBig = !g.left; yield* clear(e, wind + fly, GAP, wind + slip + fly, 0); tell(e); yield wind + slip;
      e.pose = 'hit'; e.poseT = .2; e.sd = -(e.sd || 1); shake(4 + i * 2); Sound.pitch = 1 + i * .12; Sound.play('surge'); return crescent(e, angTo(e, P), 9 + 2 * Math.min(3, i), clamp((dist(e, P) - 72) / fly, 140, 1100), 'wave', { duel: true, heat: i, dmg: 13 + i * 2 });
    },
    *split(e) {
      const set = .42, T = .6 + WARN + slack() + late() * .6; e.mode = 'hold'; yield* clear(e, T); e.pose = 'wind'; e.mv = 'slam'; e.lock = false; peril(e, T);
      const z = zone({ k: 'rect', x: e.x, y: e.y, a: angTo(e, P), len: 1200, w: 76, T, aim: T - set, on: e, dmg: 19, src: e, boom: false, peril: true, knock: 140, fire0: z => { G.fx.push({ k: 'thrust', by: e, red: 1, line: 2, x: z.x, y: z.y - 18, a: z.a, s: 1200, t: 0, T: .22, c: '#ffd98a' }); for (let u = 90; u < 1200; u += 120) World.crack(z.x + Math.cos(z.a) * u, z.y + Math.sin(z.a) * u, 5, 15, true); Sound.play('heavy'); shake(9); } });
      yield T - set; e.lock = true; e.ang = z.a; yield set; z.on = null; e.pose = 'hit'; e.poseT = .22; yield .16; e.pose = ''; e.lock = false;
    },
    /* 되돌아온 검기가 겐조에게 닿았다 */
    caught(g, b) {
      const e = g.e, a = Math.atan2(b.vy, b.vx); e.sd = -(e.sd || 1); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .25, c: '#fff', s: 90 }); sparks(e.x, e.y - 40, '#fff4d0', 14, 380, a + Math.PI);
      if (g.left > 0) { g.left--; g.hit = 1; e.pose = 'hit'; e.poseT = .16; e.vx += Math.cos(a) * 260; e.vy += Math.sin(a) * 260; Sound.play('clang'); shake(7); G.freeze = Math.max(G.freeze, .05); return; }
      g.hit = 2; g.open = true; World.blood(e.x, e.y, a, 12); G.slow = Math.max(G.slow, .18); hitFoe(e, e.hpMax * .06, 0, 'range', a, true); if (G.gim !== g || e.dead || e.turning) return; // 내 검기에 제대로 베인다
      gimStep(g, e.x, e.y - 60); if (G.gim !== g) return; Object.assign(e, { pose: 'rebound', poseT: .6, flash: .2, lock: false, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620 }); e.wait += .55; // 이동안은 갑옷이 열려 있다
    },
    *clash(e, g) {
      const n = 2 + (lv().show ? 0 : Math.min(1, g.got)); g.par = 0; g.on = false; yield* close(e, 150, .9);
      for (let i = 0; i < n && G.gim === g; i++) yield* strike(e, { lead: i ? .42 : .56, arc: i === n - 1 ? 2.3 : 1.8, step: 140, dmg: 12, tail: .1 });
      if (g.par >= n) { g.edge = 1; text(P.x, P.y - 74, '기세를 잡았다', WEAPONS[curW()].tint, true); Sound.play('surge'); gainWill(8); }
      yield* (Math.random() < .5 ? sweepRed(e) : thrustRed(e)); yield .1;
    }
  },

  /* 하르가: 마갑을 두르고 끝까지 달린다. 바위 뒤에 서서 들이받게 만든다. 바위는 부서진다 */
  cavalry: {
    name: '철갑 돌격', how: '바위 뒤에 서서 들이받게 만들어라', won: '낙마!',
    marks: () => G.covers.map(c => ({ x: c.x, y: c.y, r: c.r + 6, h: 74 })),
    *run(e, g) {
      g.need = 2; for (const [x, y] of LAYOUT[2]) if (G.covers.length < 4 && !G.covers.some(c => dist(c, { x, y }) < 120) && dist(P, { x, y }) > 100 && dist(e, { x, y }) > 110) { const o = { x, y, r: 43, kind: STAGES[G.stage].theme.cover }; G.covers.push(o); World.raiseCover(o); Sound.play('boom'); shake(8); } // 부서진 바위 자리에 새 바위가 솟는다
      for (let i = 0; i < 5; i++) { e.mode = 'strafe'; yield .55; yield* ram(e, { T: i ? .72 : .85, len: 1700, dmg: 20, crash: c => { smash1(c); gimStep(g, e.x, e.y - 60); } }); if (G.gim !== g) return; yield .35; }
    }
  },

  /* 곽무진: 넷으로 나뉘어 둘러싼다. 가짜에는 그림자가 없다. 가짜를 치면 곧바로 넷이 함께 찌른다 */
  rebel: {
    name: '그림자 넷', how: '발밑에 그림자가 있는 것이 진짜다. 진짜를 쳐라', won: '간파!', guard: false,
    marks: () => [],
    struck: (e, g) => { if (g.objs.length) solve(g); },
    *run(e, g) {
      for (let q = 0; q < 2; q++) {
        const R = 205, c = { x: clamp(P.x, R + 70, W - R - 70), y: clamp(P.y, R + 60, H - R - 40) }, at = a => ({ x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R }); let a0 = 0; for (let i = 0; i < 24; i++) { a0 = rnd(TAU); if (![0, 1, 2, 3].some(k => G.covers.some(o => dist(o, at(a0 + k * TAU / 4)) < o.r + 44))) break; }
        const real = rnd(4) | 0, who = []; g.objs = []; g.wrong = false; for (let i = 0; i < 4; i++) { const { x, y } = at(a0 + i * TAU / 4); if (i === real) { vanish(e, 0, 0, x, y); who.push(e); } else { const o = this.clone(e, g, x, y); g.objs.push(o); who.push(o); } }
        e.mode = 'hold'; e.lock = false; e.pose = 'wind'; e.flow = false; yield* until(() => g.wrong, 3.2); yield .25;
        who.sort(() => Math.random() - .5); for (const o of who) { if (o.gone) continue; o.lock = true; const a = o.ang = angTo(o, P), x = o.x, y = o.y; zone({ k: 'rect', x, y, a, len: 560, w: 62, T: .98, dmg: 17, src: null, who: o, boom: false, fire0: () => { G.fx.push({ k: 'thrust', x, y: y - 18, a, s: 520, t: 0, T: .2, c: '#ffd98a' }); Sound.play('swing3'); shake(6); o.pose = 'hit'; o.poseT = .3; } }); yield .64; }
        yield .6; for (const o of g.objs) if (!o.gone) { o.gone = true; G.fx.push({ k: 'ghostfoe', x: o.x, y: o.y, t: 0, T: .5, e: o }); } g.objs = []; e.pose = ''; e.lock = false; if (!q) yield .5;
      }
    },
    clone(e, g, x, y) {
      const o = { k: 'clone', fake: true, isBoss: true, x, y, r: e.r, look: e.look, weapon: e.weapon, ang: angTo({ x, y }, P), pose: 'wind', side: rnd(3), sd: e.sd, flash: 0, spawn: 0, stag: 0, counter: 0, aim: 0 };
      o.tick = () => { if (!o.lock) o.ang = angTo(o, P); }; o.hit = () => { o.gone = g.wrong = true; Sound.play('fake'); text(o.x, o.y - 90, '가짜!', '#cfc6e6', true); G.fx.push({ k: 'ghostfoe', x: o.x, y: o.y, t: 0, T: .5, e: o }); for (let i = 0; i < 8; i++) puff(o.x, o.y - 20, '#4a3f5e', rnd(TAU), rnd(40, 130)); }; G.fx.push({ k: 'ghostfoe', x, y, t: 0, T: .5, e: o }); return o;
    }
  },

  /* 부얀투: 포격 표적이 나를 따라다닌다. 표적이 멈추기 전에 부얀투 곁으로 끌고 가고, 멈추면 빠져나온다 */
  siege: {
    name: '포격 표적', how: '표적을 부얀투 곁으로 끌고 간 뒤 빠져나와라', won: '제 포탄에!',
    marks: e => [{ x: e.x, y: e.y, r: 46, h: 150 }],
    *run(e, g) {
      g.need = 2; const out = human(.85), T = human(2.25) + out; for (let i = 0; i < 4; i++) {
        e.mode = 'range'; e.keep = 330; Sound.play('tell'); const z = zone({ k: 'circle', x: P.x, y: P.y, r: 150, T, aim: T - out, dmg: 24, src: null, gim: true, fire0: z => { blow(z.x, z.y); if (dist(z, e) < z.r + e.r) gimStep(g, e.x, e.y); } });
        yield .35; if (dist(e, P) < 250) { yield* strike(e, { lead: .6, range: 118, arc: 2.1, dmg: 14, step: 70 }); e.mode = 'range'; e.keep = 330; } yield* until(() => z.t > z.aim, T + 1); G.fx.push({ k: 'lob', x: z.x - 60, y: z.y - 620, tx: z.x, ty: z.y, t: 0, T: out / tempo(), c: '#33302e' }); Sound.play('shot'); yield* until(() => z.fired, 4); if (G.gim !== g) return; yield .7;
      }
    }
  },

  /* 아르순: 눈보라가 화톳불을 끈다. 셋을 때려 다시 붙이면 얼음 갑옷이 녹는다. 하나 붙일 때마다 그만큼 물러진다(melt). 붙인 불 곁에서는 숨이 얼지 않는다 */
  winter: {
    name: '꺼진 화톳불', how: '화톳불 셋을 때려 다시 붙여라. 얼음 갑옷이 녹는다', won: '해빙!',
    marks: (e, g) => g.objs.filter(o => !o.lit).map(o => ({ x: o.x, y: o.y, r: 26, h: 50 })), end: () => { G.cold = 0; },
    *run(e, g) {
      g.need = 3; g.limit = human(18); g.melt = 1; G.cold = 60; for (const [x, y] of [[W / 2, 235], [W / 2 - 215, 610], [W / 2 + 215, 610]]) { const o = { k: 'pyre', x, y, r: 22, hit() { if (o.lit) return; o.lit = true; G.fires.push(o); Sound.play('surge'); sparks(o.x, o.y - 24, '#ffb05e', 18, 260); gimStep(g, o.x, o.y); } }; g.objs.push(o); }
      for (let i = 0; g.t < g.limit; i++) { e.mode = 'strafe'; if (i % 3 === 0) yield* BOSS.winter.gust(e); else if (i % 3 === 1) for (let j = 0; j < 3 && G.gim === g; j++) { yield* clear(e, 1.35); lob(e, P.x + input.x * 45, P.y + input.y * 45, 80, 1.35, 14); yield 1.05; } else yield* thrustRed(e, { len: 420 }); if (G.gim !== g) return; e.mode = 'strafe'; yield 1.1; }
    }
  },

  /* 광성: 별이 바닥에 내려앉는다. 불이 들어온 별부터 차례로 밟아 이으면 별자리가 용을 끌어내린다 */
  dragon: {
    name: '별자리', how: '빛나는 별을 차례로 밟아 별자리를 이어라', won: '별이 떨어진다!',
    marks: (e, g) => g.objs.filter(o => o.i === g.got).map(o => ({ x: o.x, y: o.y, r: 40, h: 60 })),
    *run(e, g) {
      const n = g.need = e.phase < 3 ? 5 : 6, L = [P]; g.limit = human(13 + n) * (tempo() > 1 ? 1.2 : 1); e.mode = 'strafe'; for (let i = 0; i < n; i++) { let b = null, s = -1; for (let k = 0; k < 40; k++) { const a = rnd(TAU), d = rnd(240, 330), p = L[L.length - 1], x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (x < 110 || y < 130 || x > W - 110 || y > H - 110 || G.covers.some(c => dist(c, { x, y }) < c.r + 60)) continue; const q = Math.min(...L.slice(i ? 1 : 0).map(o => dist(o, { x, y })), 230); if (q > s) { s = q; b = { x, y }; } } const [x, y] = b ? [b.x, b.y] : spot(rnd(W), rnd(H), 120); L.push({ x, y }); }
      L.slice(1).forEach(({ x, y }, i) => { const o = { k: 'mote', x, y, i, r: 20, t: 0, T: 1e9, tick(dt) { o.t += dt; if (o.i !== g.got || o.t < .4 || dist(o, P) > 54) return; Sound.pitch = 1 + i * .12; Sound.play('star'); sparks(o.x, o.y - 10, '#bfeaff', 12, 240); G.fx.push({ k: 'ring', x: o.x, y: o.y, t: 0, T: .25, c: '#fff', s: 90 }); o.on = true; g.got++; if (g.got >= g.need) solve(g); } }; g.objs.push(o); }); Sound.play('star');
      for (let i = 0; g.t < g.limit; i++) { e.mode = 'strafe'; if (i % 5 === 4) yield* BOSS.dragon.scales(e); else { yield* clear(e, 1.35); lob(e, P.x + input.x * 50, P.y + input.y * 50, 84, 1.35, 14, true); yield human(1.35) - 1.35 + human(.8); } if (G.gim !== g) return; } // 별을 밟으러 걷는 틈은 실제 시간 그대로
    }
  }
};
