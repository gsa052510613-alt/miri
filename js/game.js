'use strict';
/* 전투 엔진: 판정, 적 행동, 보스 패턴, 패링 신호 */
let W = 1500, H = 940; const M = 220; // 전장의 크기. 캠페인의 넓은 전장에서만 커졌다가 돌아온다(field)
const field = (w = 1500, h = 940) => { W = w; H = h; };
const cv = document.getElementById('view'), cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

const G = {
  mode: 'title', stage: 0, room: 0, wave: 0, loop: 0, t: 0, freeze: 0, slow: 0, shake: 0,
  foes: [], shots: [], zones: [], fx: [], covers: [], fires: [], items: [], amb: [],
  camp: false, scene: null, // 캠페인 중인지, 싸움이 없는 이야기 무대(story.js)
  says: [], said: {}, skill: null, cold: 0, boss: null, intro: 0, clear: 0, level: 1, shakeOn: true,
  mods: newMods(), perks: [], loadout: ['hwando'], cam: { x: W / 2, y: H / 2 }, run: { parry: 0, exec: 0, falls: 0, time: 0 }
};
const input = { x: 0, y: 0, mx: 0, my: 0, attack: false, buf: 0, guard: false, skill: false, touch: false, lock: false, dx: 0, dy: 0 }; // lock: 마우스가 가운데에 묶였는지, dx dy: 묶인 동안 움직인 만큼
let P = null, view = { w: 1280, h: 720, s: 1 };

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth || 1280, h = innerHeight || 720;
  cv.width = w * d; cv.height = h * d;
  view.s = Math.max(h / 720, w / 1500) * (w < 620 ? .82 : 1); view.w = w / view.s; view.h = h / view.s; view.d = d; if (typeof World !== 'undefined') World.resize(); if (typeof R3 !== 'undefined' && R3) R3.resize();
}
addEventListener('resize', resize); resize();

/* ───────── 플레이어 ───────── */
const lv = () => LEVELS[G.level];
/* 적의 시간이 흐르는 빠르기. 보스가 있는 싸움에서는 보스와 그가 낸 것만 rush 만큼 더 빠르다. e 를 주면 그 적의 것 */
const tempo = e => lv().pace * (G.boss && (!e || e.isBoss) ? lv().rush : 1);
/* 싸우는 도중에 바꿔도 남은 체력의 비율은 그대로 둔다 */
function setLevel(n) {
  const a = lv(); G.level = n; const b = lv(); if (P) P.s = calcStats();
  for (const e of G.foes) { const k = e.isBoss ? b.hp / a.hp : b.mob / a.mob; e.hp *= k; e.hpMax *= k; if (e.isBoss) { e.post *= b.post / a.post; e.postMax *= b.post / a.post; } }
}
function calcStats() {
  const a = AGES[G.stage], m = G.mods;
  return {
    speed: a.speed * m.speed, dodge: a.dodge * m.dodge, tire: m.tire, regen: a.regen * m.regen,
    parry: a.parry * m.parry * lv().parry, take: (1 - a.guard) * m.guard, reload: a.reload * m.reload, skill: a.skill,
    hpMax: Math.max(40, 100 + m.hp), stMax: Math.max(50, 100 + m.stam)
  };
}
function makePlayer() {
  const s = calcStats();
  P = { x: W / 2, y: H - 170, vx: 0, vy: 0, r: 15, hp: s.hpMax, st: s.stMax, s, w: 0, ang: -1.5, walk: 0, inv: 0, dodgeT: 0,
    parryT: 0, parryCd: 0, whiff: 0, atkCd: 0, swing: 0, dir: 1, combo: 0, comboT: 0, ammo: WEAPONS.chongtong.mag, load: 0, gunT: 9, gunK: '', gunN: 0, heat: 0, prime: 0, draw: 0, crit: false, swapT: 0, hurt: 0, stWait: 0, rolls: 0, rollT: 0, dead: false, parryA: 9, ripA: 9, counterT: 0, will: 50, stance: 0, act: null, actW: 0, look: '', heft: null, chg: null, z: 0 };
}
const curW = () => G.loadout[P.w] || G.loadout[0];
function refreshStats() { const old = P.s; P.s = calcStats(); P.hp = clamp(P.hp + Math.max(0, P.s.hpMax - old.hpMax), 1, P.s.hpMax); P.st = Math.min(P.st, P.s.stMax); }

function swapWeapon(i) {
  if (!P || P.dead || P.stance > 0 || P.act || P.chg || G.skill || G.loadout.length < 2 && i === undefined) return;
  const n = i === undefined ? (P.w + 1) % G.loadout.length : i;
  if (n >= G.loadout.length || n === P.w) return;
  P.w = n; P.draw = 0; P.prime = 0; P.gunT = 9; P.heft = null; P.swapT = 1.5; P.atkCd = Math.min(P.atkCd, .08); P.combo = 0; Sound.play('load');
}
/* 회피: 앞뒤 딜레이가 없다. 연달아 두 번까지 구르고, 그다음에는 두 번째가 끝난 뒤 0.3초를 쉬어야 한다. 0.3초 넘게 띄워 구르면 연달아 구른 것으로 치지 않는다
   구르는 중에 패링과 스킬로 끊으며, 타격 정지도 끊고 나간다. 구르다 말고 다시 구르면 구른 만큼만 기력을 쓴다 */
const ROLL = 18, ROLLS = 2, BREATHE = .3, winded = () => P.rolls >= ROLLS && P.rollT > 0;
function tryDodge() {
  if (!P || P.dead || G.skill || G.scene && (G.scene.hold || G.scene.pace > 0 && G.scene.pace < 1)) return; // 천천히 걷는 이야기 장면(pace 가 1 보다 작을 때)에서는 구르지 않는다
  if (P.act || winded()) { input.roll = .3; return; } // 무기 동작 중이거나 숨을 고르는 중이면 끝나는 즉시 구른다
  if (P.st < ROLL * .5) { if (!(P.noSt > G.t)) { P.noSt = G.t + .5; Sound.play('empty'); text(P.x, P.y - 62, '기력 부족', '#d9d2ea'); } return; }
  G.freeze = 0; if (G.slow < .3) G.slow = 0; input.roll = 0;
  if (P.stance > 0) breakStance(); if (P.chg) letGo(); P.heft = null; P.prime = 0; P.gunT = 9;
  let x = input.x, y = input.y; if (!x && !y) { x = -Math.cos(P.ang); y = -Math.sin(P.ang); }
  const l = Math.hypot(x, y); P.dx = x / l; P.dy = y / l;
  P.st = Math.max(0, P.st - ROLL * P.s.tire * (1 - P.dodgeT / .24)); P.dodgeT = .24; P.rolls = P.rollT > 0 ? P.rolls + 1 : 1; P.rollT = .24 + BREATHE; P.inv = Math.max(P.inv, .3); P.stWait = Math.max(P.stWait, .15); P.parryT = 0; P.graze = false; P.draw = 0; Sound.play('dodge'); G.fx.push({ k: 'dodge', x: P.x, y: P.y, a: Math.atan2(P.dy, P.dx), t: 0, T: .2 });
}
/* 쳐내기의 너그러움. early 는 누른 뒤 더 버텨 주는 시간, late 는 닿고 나서도 받아 주는 시간. 보스마다 BOSS.*.ease 로 늘린다. 이펙트가 커서 닿는 때가 눈에 덜 띄는 겐조가 쓴다 */
const EASE = { early: .05, late: .12 }, easeOf = e => e && BOSS[e.key] && BOSS[e.key].ease || EASE;
/* 지금 누르면 버티는 시간. 헛친 직후에는 절반이고, 고리의 띠도 이만큼만 그린다. full 이면 헛친 것을 셈하지 않는다 */
const guardFor = full => (P.s.parry + easeOf(G.boss).early) * (!full && P.whiff > 0 && P.parryT <= 0 ? .5 : 1);
/* 패링은 몇 번이든 쓸 수 있다. 다만 헛치면 0.7초 동안 다음 판정이 절반이 되어, 마구 누르는 것보다 고리를 보고 누르는 편이 낫다 */
function tryParry() {
  if (!P || P.dead || G.scene && (G.scene.hold || P.bare) || P.act || P.chg || P.stance > 0 || G.skill || P.parryCd > 0) return; if (P.dodgeT > 0) { P.dodgeT = 0; if (P.inv <= .3) P.inv = 0; }
  if (P.heft || P.prime) { P.heft = null; P.prime = 0; P.atkCd = .1; } P.gunT = 9; P.parryA = 0; P.ripA = 9; P.draw = 0; P.stWait = .3;
  P.parryT = guardFor(); P.parryCd = P.s.parry + .16; P.whiff = .7; P.st = Math.max(0, P.st - 6); Sound.play('ready');
  if (P.pend) { const q = P.pend, b = q.wave; P.pend = null; parried(b ? null : q.src, q.x, q.y); if (b) { b.x = q.x; b.y = q.y; for (const o of b.set) { o.life = 2; if (!G.shots.includes(o)) G.shots.push(o); } rebound(b); } } // 살짝 늦게 쳐낸 칼바람도 되돌아간다
}
function parried(src, x, y) {
  const w = curW();
  const a = src && !src.dead ? angTo(P, src) : Math.atan2(y - P.y + 20, x - P.x); P.ang = input.touch ? a : P.ang;
  P.parryT = Math.max(P.parryT, .12); P.whiff = 0; P.parryCd = 0; P.rip = .25; P.ripA = 0; P.parryA = .05; P.counterT = 1; P.inv = Math.max(P.inv, .2); P.dir = 1;
  P.st = Math.min(P.s.stMax, P.st + 16); G.run.parry++; gainWill(5); G.freeze = .13; G.slow = Math.max(G.slow, .16); shake(9); kick(a + Math.PI, 26); Sound.play(w === 'cheolpyeon' ? 'clang' : w === 'chongtong' ? 'gparry' : 'parry');
  P.vx -= Math.cos(a) * 330; P.vy -= Math.sin(a) * 330; G.fx.push({ k: 'parry', x: P.x + Math.cos(a) * 46, y: P.y + Math.sin(a) * 46, a, w, t: 0, T: .3 });
  if (src && !src.dead) { src.cue = null; src.vx = Math.cos(a) * (src.isBoss ? 150 : 420); src.vy = Math.sin(a) * (src.isBoss ? 150 : 420); src.pose = 'rebound'; src.wait += src.isBoss ? src.flow ? .03 : .22 : .5; src.flash = .1; src.parT = G.t; src.par = (src.par || 0) + 1; }
  if (src && G.gim && G.gim.e === src && G.gim.M.parried) G.gim.M.parried(src, a, G.gim); // 기믹: 쳐낸 칼에 보스가 밀려난다
  if (src && !src.dead) addPosture(src, (src.flow ? 17 : 26) * G.mods.posture);
  if (w === 'hwando') { P.st = Math.min(P.s.stMax, P.st + 26); if (src) src.bleed = 3; }
  if (w === 'cheolpyeon') { P.atkCd = 0; G.freeze = .16; shake(14); if (src && !src.dead) { addPosture(src, (src.flow ? 20 : 42) * G.mods.posture); hop(src, 14); text(src.x, src.y - 70, '자세 추가', '#ffc53a'); } }
  if (w === 'chongtong') { P.ammo = Math.min(3, P.ammo + 1); P.load = 0; P.atkCd = .12; P.heat = 1; text(P.x, P.y - 64, '장전!', WEAPONS.chongtong.tint); if (src && !src.dead) hop(src, 10); }
  if (w === 'gakgung') { P.crit = true; P.draw = 0; P.atkCd = 0; text(P.x, P.y - 64, '약점 포착', WEAPONS.gakgung.tint); }
  if (w === 'woldo') {
    G.fx.push({ k: 'ring', x: P.x, y: P.y, t: 0, T: .4, c: '#fff', s: 270 });
    for (const b of G.shots) if (b.foe && b.k !== 'orb' && !b.duel && dist(b, P) < 270) { b.life = 0; sparks(b.x, b.y, '#fff', 4, 140); }
    for (const e of G.foes) if (dist(e, P) < 210) push(e, angTo(P, e), e.isBoss ? 160 : 520);
  }
}
/* 공격이 닿았을 때의 단일 창구. yellow 면 패링·방어 가능 */
function hurtPlayer(d, src, yellow, x = P.x, y = P.y - 20, late) {
  if (P.dead) return 'miss';
  if (yellow && P.stance > 0) { counter(src, x, y); return 'parry'; }
  if (P.inv > 0 && !(yellow && P.parryT > 0 && P.dodgeT <= 0 && easeOf(src) !== EASE)) { if (P.dodgeT > 0 && !P.graze) { P.graze = true; gainWill(3); text(P.x, P.y - 62, '아슬', '#fff'); Sound.play('graze'); } return 'miss'; }
  if (yellow && P.parryT > 0) { parried(src, x, y); return 'parry'; }
  // 살짝 늦은 패링도 받아 준다: EASE 의 late 안에 누르면 성공, 헛친 직후에는 그 절반
  if (yellow && !late && !(input.guard && P.st > 4)) { if (!P.pend) P.pend = { d, src, x, y, t: easeOf(src).late * (P.whiff > 0 ? .5 : 1) }; return 'hit'; }
  d *= DIFF.dmg[G.stage] * (1 + G.loop * .15) * lv().take;
  if (P.chg) { // 힘을 모으는 동안은 버틴다
    d *= WEAPONS.cheolpyeon.skill.take; Sound.play('guard'); shake(6); P.inv = .3; P.hurt = .12; G.fx.push({ k: 'brace', x: P.x, y: P.y, a: src ? angTo(P, src) : P.ang, t: 0, T: .2 });
  } else if (yellow && input.guard && P.st > 4 && P.dodgeT <= 0) {
    d *= P.s.take; P.st = Math.max(0, P.st - 20); P.stWait = .7; Sound.play('guard'); sparks(x, y, '#cfd8dc', 6, 180); shake(3); P.inv = .12;
  } else { Sound.play('hurt'); shake(12); if (src) kick(angTo(src, P), 22); P.inv = .5; P.hurt = .3; G.freeze = .07; P.draw = 0; World.blood(P.x, P.y, src ? angTo(src, P) : 0, 9); if (src) G.fx.push({ k: 'scorch', by: src, red: !yellow, x: P.x, y: P.y, a: angTo(src, P), t: 0, T: .2 }); }
  P.hp -= d; G.run.hits = (G.run.hits || 0) + 1; text(P.x, P.y - 60, Math.ceil(d), '#ff8d72');
  if (P.hp <= 0 && G.scene && G.scene.fell && G.scene.fell(src)) { P.hp = Math.max(1, P.hp); return 'hit'; } // 이야기가 대신 받아 넘기는 쓰러짐(war.js)
  if (P.hp <= 0) { P.hp = 0; P.dead = true; P.chg = P.heft = null; P.prime = 0; G.run.falls++; G.slow = 1.2; G.over = G.boss ? 2.5 : 1.5; Sound.music = 0; Sound.play('gong'); if (G.boss && !G.boss.dead) bark(G.boss, 'down', 1); }
  else if (G.boss && !G.boss.talk && P.hp < P.s.hpMax * .28) heroSay('low');
  return 'hit';
}

function dmgMul(kind) {
  const m = G.mods; let k = P.s.skill * (kind === 'melee' ? m.melee : m.range) * (1 + m.rage * (1 - P.hp / P.s.hpMax));
  if (P.swapT > 0 && m.swap) k *= 1 + m.swap; P.swapT = 0; return k;
}
function attack() {
  const id = curW(), w = WEAPONS[id];
  if (P.atkCd > 0 || P.dodgeT > 0) return;
  input.buf = 0; if (id === 'cheolpyeon') return heave(w);
  if (w.type === 'melee') {
    P.atkCd = w.rate * G.mods.atk; P.combo = P.comboT > 0 ? (P.combo + 1) % 3 : 0; P.comboT = w.rate + .35; P.dir *= -1; P.swing = 1;
    const cnt = P.counterT > 0; if (cnt) { P.combo = 2; P.counterT = 0; } // 패링 직후의 한 칼
    const keen = !cnt && id === 'hwando' && P.rollT > 0 && G.scene && G.scene.keen; if (keen) { P.combo = 2; P.rollT = 0; P.rolls = 0; } /* 구르자마자 잇는 한 칼. 3장부터의 환도(igwal.js) */ const last = P.combo === 2, k = dmgMul('melee') * (cnt ? 1.9 : last ? 1.4 : 1), lunge = cnt ? 520 : keen ? 430 : last ? 230 : 150; P.vx += Math.cos(P.ang) * lunge; P.vy += Math.sin(P.ang) * lunge; if (cnt) { P.inv = Math.max(P.inv, .22); text(P.x, P.y - 62, '반격', '#fff', true); }
    Sound.play(last ? 'swing3' : id === 'hwando' || id === 'nat' ? 'swing' : 'heavy');
    G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a: P.ang, arc: w.arc, s: w.range * (cnt ? 1.25 : 1), t: 0, T: .16, c: '#fff', d: P.dir, n: P.combo, cnt, w: id });
    let n = 0;
    for (const e of G.foes) if (!e.dead && e.spawn <= 0 && dist(e, P) < w.range * (cnt ? 1.35 : 1) + e.r && (Math.abs(angDiff(angTo(P, e), P.ang)) < w.arc / 2 + .2 || dist(e, P) < 38)) { hitFoe(e, w.dmg * k, w.posture * (last ? 1.5 : 1), 'melee', angTo(P, e), last); push(e, P.ang, last ? 420 : id === 'hwando' ? 170 : 260); n++; } gimArc(w.range * (cnt ? 1.35 : 1), P.ang, w.arc);
    if (n) { const hv = id !== 'hwando'; gainWill(w.rate * 5); G.freeze = Math.max(G.freeze, last ? .11 : hv ? .08 : .05); shake(last ? 10 : hv ? 7 : 4.5); kick(P.ang + P.dir * .5, last ? 30 : hv ? 20 : 12); if (last) G.slow = Math.max(G.slow, .07); }
  } else if (w.type === 'gun') {
    if (P.counterT > 0 && P.ammo) { P.counterT = 0; P.prime = .085; P.atkCd = .7; P.gunK = 'in'; P.gunT = 0; P.inv = Math.max(P.inv, .4); P.vx += Math.cos(P.ang) * 900; P.vy += Math.sin(P.ang) * 900; Sound.play('heft'); } // 파고들며 총구를 붙인다
    else if (P.ammo) fire(w); else club(w);
  }
}
/* ───────── 철편 ─────────
   한 박자 들어 올렸다가 때린다. 드는 동안 패링하거나 피하면 거둔다. 셋째는 땅까지 내려찍고, 패링 뒤의 반격은 거의 바로 나간다 */
function heave(w) {
  const m = G.mods.atk, cnt = P.counterT > 0, last = !cnt && (P.comboT > 0 ? P.combo + 1 : 0) % 3 === 2; P.combo = cnt ? 2 : P.comboT > 0 ? (P.combo + 1) % 3 : 0; P.dir *= -1; P.counterT = 0; P.swing = 0;
  const T = w.wind * (cnt ? .5 : last ? 1.6 : 1) * m; P.atkCd = w.rate * m * (last ? 1.15 : 1); P.comboT = P.atkCd + .4; P.heft = { t: T, T, cnt, last };
  if (cnt) { P.inv = Math.max(P.inv, .36); text(P.x, P.y - 62, '반격', '#ffc53a', true); } Sound.play('heft');
}
function smash() {
  const w = WEAPONS.cheolpyeon, { cnt, last } = P.heft, a = P.ang, c = Math.cos(a), s = Math.sin(a), k = dmgMul('melee') * (cnt ? 2.2 : last ? 1.5 : 1), R = w.range * (cnt ? 1.45 : 1), v = cnt ? 600 : last ? 320 : 200, big = cnt || last, o = { x: P.x + c * 56, y: P.y + s * 56 };
  P.heft = null; P.swing = 1; P.wide = cnt; P.vx += c * v; P.vy += s * v; Sound.play(big ? 'smash' : 'maul');
  G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a, arc: w.arc, s: w.range * (cnt ? 1.3 : 1), t: 0, T: .16, c: '#fff', d: P.dir, n: P.combo, cnt, w: 'cheolpyeon', gx: o.x, gy: o.y });
  let n = 0; for (const e of G.foes) if (!e.dead && e.spawn <= 0 && (dist(e, P) < R + e.r && (Math.abs(angDiff(angTo(P, e), a)) < w.arc / 2 + .2 || dist(e, P) < 38) || big && dist(e, o) < (cnt ? 105 : 78) + e.r)) {
    hitFoe(e, w.dmg * k, w.posture * (cnt ? 2 : last ? 1.6 : 1), 'melee', angTo(P, e), big); n++;
    if (!e.dead) { push(e, a, cnt ? 760 : last ? 500 : 330); if (big) rattle(e, cnt ? .8 : .4, cnt ? 40 : 24); }
  }
  gimArc(R, a, w.arc);
  if (n) { gainWill(w.rate * 5); G.freeze = Math.max(G.freeze, cnt ? .19 : last ? .16 : .11); shake(cnt ? 19 : last ? 16 : 10); kick(big ? Math.PI / 2 : a + P.dir * .4, cnt ? 46 : last ? 36 : 26); G.slow = Math.max(G.slow, cnt ? .2 : last ? .12 : .04); }
  else if (big) { shake(8); kick(Math.PI / 2, 16); }
}
/* 가벼운 적은 맞고 붕 떠서 잠깐 정신을 못 차린다 */
const hop = (e, h) => { if (!e.isBoss) e.hop = { t: 0, h: e.role === 'heavy' ? h * .4 : h, T: .26 + h * .004 }; };
const rattle = (e, t, h) => { hop(e, h); if (!e.isBoss && e.stag <= 0) stun(e, e.role === 'heavy' ? t * .5 : t); };
/* 땅울림: 누르고 있는 동안 힘을 모으고(받는 피해 감소), 놓으면 뛰어올라 내려찍는다. 모은 만큼 넓고 세다 */
const letGo = () => { P.chg = null; P.will = 50; P.atkCd = .2; Sound.play('exhale'); };
function gather(dt) {
  const c = P.chg, K = WEAPONS.cheolpyeon.skill, p = c.p = Math.min(1, (c.t += dt) / K.hold), lv = p >= 1 ? 3 : p >= .66 ? 2 : p >= .33 ? 1 : 0;
  if (lv > c.lv) { c.lv = lv; c.hot = .16; Sound.pitch = .8 + lv * .2; Sound.play('surge'); shake(2 + lv * 3); G.fx.push({ k: 'surge', x: P.x, y: P.y, lv, t: 0, T: .2 }); }
  c.hot = Math.max(0, (c.hot || 0) - dt); if ((c.s -= dt) <= 0) { c.s = .27 - p * .15; Sound.pitch = 1 + p; Sound.play('hum'); if (p > .3) shake(1 + p * 2.5); }
  if (Math.random() < dt * (24 + p * 46)) G.fx.push({ k: 'mote', x: P.x, y: P.y, p, t: 0, T: .05 });
  if (!input.skill && c.t > .1 || c.t > K.hold + K.wait) { P.chg = null; P.act = leap(p); P.actW = 0; }
}
function* leap(p) {
  const w = WEAPONS.cheolpyeon, k = dmgMul('melee') * (2.6 + 8.4 * p), x0 = P.x, y0 = P.y, reach = 260 + 130 * p, T = .46 + .16 * p, top = 120 + 140 * p, dt = 1 / 90; let o = null, best = 1e9;
  for (const e of G.foes) if (!e.dead && e.spawn <= 0) { const d = dist(e, P), q = Math.abs(angDiff(angTo(P, e), P.ang)), s = d + q * 200; if (d < reach + e.r && (q < 1 || d < 70) && s < best) { best = s; o = e; } }
  const m = input.touch ? null : toWorld(input.mx, input.my), l = clamp(m ? dist(m, P) : 170, 50, reach * .8); let tx = P.x + Math.cos(P.ang) * l, ty = P.y + Math.sin(P.ang) * l, ax = x0, ay = y0, a = P.ang, fell = false;
  P.look = 'leap'; Sound.play('jump'); shake(5 + p * 7); G.fx.push({ k: 'jump', x: x0, y: y0, p, t: 0, T: .2 });
  for (let t = 0; t < T; t += dt) {
    const u = t / T, q = Math.min(1, u / .82), e = q * q * (3 - 2 * q);
    if (o && u < .7) { a = angTo({ x: x0, y: y0 }, o); if (dist(o, { x: x0, y: y0 }) < 8) a = P.ang; tx = o.x - Math.cos(a) * (o.r + 14); ty = o.y - Math.sin(a) * (o.r + 14); }
    P.x = clamp(x0 + (tx - x0) * e, 24, W - 24); P.y = clamp(y0 + (ty - y0) * e, 40, H - 24); P.vx = P.vy = 0;
    if (u < .72) P.z = top * (1 - (1 - u / .72) ** 3); else { if (!fell) { fell = true; P.look = 'dive'; ax = P.x; ay = P.y; G.fx.push({ k: 'glare', x: P.x, y: P.y, z: P.z, p, t: 0, T: .2 }); G.freeze = .05 + .06 * p; } P.z = top * (1 - ((u - .72) / .28) ** 2); }
    G.fx.push({ k: 'trail', x: P.x, y: P.y, z: P.z, p, down: fell, t: 0, T: .03 }); yield dt;
  }
  P.z = 0; P.x = clamp(tx, 24, W - 24); P.y = clamp(ty, 40, H - 24); P.look = 'slam'; collide(P); const c = { x: P.x + Math.cos(a) * 38, y: P.y + Math.sin(a) * 38 }, R = 105 + 95 * p;
  G.fx.push({ k: 'quake', x: c.x, y: c.y, s: R, p, a, ax, ay, az: top, t: 0, T: .25 }); Sound.pitch = p; Sound.play('quake'); shake(20 + 26 * p); kick(Math.PI / 2, 40 + 70 * p); wipe(c, R);
  for (const e of foesIn(c, R)) { const f = dist(e, c) < R * .45 + e.r ? 1 : .6; hitFoe(e, w.dmg * k * f, (45 + 105 * p) * f, 'melee', angTo(c, e), true); if (!e.dead) { rattle(e, .5 + p, (30 + 80 * p) * f); push(e, angTo(c, e), 380 + 520 * p); } }
  gimHit(o => dist(o, c) < R + o.r, a); G.freeze = .12 + .15 * p; G.slow = Math.max(G.slow, .16 + .4 * p); yield .05;
  if (p > .3) { G.fx.push({ k: 'after', x: c.x, y: c.y, s: R, p, t: 0, T: .2 }); shake(10 + 18 * p); kick(-Math.PI / 2, 12 + 20 * p); } yield .27 + .16 * p;
}
/* ───────── 승자총통 ─────────
   두 발을 쏘고 총통을 휘둘러 치며 장전한다. 산탄은 멀어질수록 약해지고, 코앞에서 맞은 적은 붕 뜬다. big: 패링 뒤에 파고들어 쏘는 한 발 */
function fire(w, big) {
  const a = P.ang, c = Math.cos(a), s = Math.sin(a), k = dmgMul('range') * (big ? 1.7 : 1), n = big ? 13 : w.pellets, sp = big ? .2 : .11, V = { hit: new Set() }, all = w.dmg * k * n, post = w.posture * (big ? 2 : 1) * n;
  P.ammo--; P.load = 0; P.gunT = 0; P.gunK = big ? 'big' : 'shot'; P.lamp = big ? 1.3 : .9; P.gunN = P.ammo ? 0 : 1; P.atkCd = big ? .5 : w.rate * (.6 + .4 * P.s.reload); P.heat = Math.min(1, P.heat + (big ? .7 : .38));
  Sound.play(big ? 'gunbig' : 'gun'); shake(big ? 20 : 11); kick(a + Math.PI, big ? 52 : 30); G.fx.push({ k: 'muzzle', x: P.x, y: P.y, a, big, t: 0, T: .1 });
  for (let i = 0; i < n; i++) { const q = a + (i / (n - 1) - .5) * 2 * sp + rnd(-.025, .025), v = rnd(1650, 2050); G.shots.push({ x: P.x + c * 34, y: P.y - 16 + s * 34, px: P.x, py: P.y - 16, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: 6, dmg: all * (1 - w.core) / n, post: post * (1 - w.core) / n, core: all * w.core, corePost: post * w.core, V, life: .24, T: .24, k: 'pellet' }); }
  let near = 0; for (const e of G.foes) if (!e.dead && e.spawn <= 0 && dist(e, P) < (big ? 125 : 92) + e.r && Math.abs(angDiff(angTo(P, e), a)) < .6) { near++; G.fx.push({ k: 'gblast', x: e.x, y: e.y, a, big, sc: e.look.scale || 1, t: 0, T: .2 }); if (big) rattle(e, .7, 34); else hop(e, 9); push(e, a, big ? 420 : 110); }
  if (near) { G.freeze = Math.max(G.freeze, big ? .14 : .055); if (big) G.slow = Math.max(G.slow, .16); }
  const back = big ? 760 : 270; P.vx = P.vx * .3 - c * back; P.vy = P.vy * .3 - s * back;
}
function club(w) {
  const q = w.club, k = dmgMul('melee'), a = P.ang; P.dir *= -1; P.swing = 1; P.gunT = 0; P.gunK = 'club'; P.atkCd = q.rate * G.mods.atk * (.6 + .4 * P.s.reload); let far = 0; { let d = 1e9; for (const e of G.foes) if (!e.dead && e.spawn <= 0 && Math.abs(angDiff(angTo(P, e), a)) < .7) d = Math.min(d, dist(P, e) - e.r); const v = d > 240 ? 300 : clamp((d - 40) * 8, 240, 1100); P.vx += Math.cos(a) * v; P.vy += Math.sin(a) * v; far = d > 240 ? 0 : clamp(d - 50, 0, 120); } Sound.play('club'); // 떨어진 적에게는 한 걸음에 파고든다
  G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a, arc: q.arc, s: q.range, t: 0, T: .16, c: '#fff', d: P.dir, n: 0, w: 'chongtong' });
  let n = 0; for (const e of G.foes) if (!e.dead && e.spawn <= 0 && dist(e, P) < q.range + far + e.r && (Math.abs(angDiff(angTo(P, e), a)) < q.arc / 2 + .2 || dist(e, P) < 38)) { hitFoe(e, q.dmg * k, q.posture, 'melee', angTo(P, e)); if (!e.dead) push(e, a, 300); n++; }
  gimArc(q.range + 20, a, q.arc);
  if (n) { gainWill(q.rate * 5); G.freeze = Math.max(G.freeze, .075); shake(8); kick(a + P.dir * .5, 24); }
  P.load = 0; P.ammo = w.mag;
}
/* ───────── 각궁 ─────────
   길게 당길수록 세고 빠르고 굵다. 삼분의 일마다 한 단계씩 오르고, 다 당긴 살(3단계)은 날아가는 시간이 없이 그 자리에서 꽂힌다.
   모든 살이 적을 꿰뚫고 지나간다. 돌에는 막힌다. 패링 뒤의 한 발은 단숨에 끝까지 당겨지고 약점을 찌른다 */
const bowPull = () => clamp(P.draw / (WEAPONS.gakgung.draw * P.s.reload), 0, 1), bowTier = f => f >= 1 ? 3 : f >= .67 ? 2 : f >= .34 ? 1 : 0;
let arrowLv = 0; // 화살이 맞는 동안의 단계 + 1. hitFoe 가 이펙트와 소리를 고를 때 본다
function pull(dt) {
  const was = bowPull(); if (!P.draw) { P.nockLv = 0; Sound.pitch = 1; Sound.play('nock'); } let go = dt * (P.crit ? 5 : 1);
  if (!P.crit) { // 당기는 데 기력을 쓴다. 바닥나도 막지는 않지만 훨씬 더디다. 패링 뒤의 한 발은 거저다
    const w = WEAPONS.gakgung, cost = was < 1 ? w.tire * dt / (w.draw * P.s.reload) : w.hold * dt; P.stWait = Math.max(P.stWait, .1);
    if (P.st >= cost) P.st -= cost; else { P.st = 0; go *= .3; if (was < 1 && !(P.noSt > G.t)) { P.noSt = G.t + 1.5; Sound.play('empty'); text(P.x, P.y - 62, '기력 부족', '#d9d2ea'); } }
  }
  P.draw += go; const f = bowPull(), n = bowTier(f);
  if (n > P.nockLv) { P.nockLv = n; Sound.pitch = .8 + n * .22; Sound.play(n === 3 ? 'bowready' : 'notch'); G.fx.push({ k: 'nock', x: P.x, y: P.y, a: P.ang, lv: n, t: 0, T: .2 }); if (n === 3) shake(3); }
  if (!was) G.fx.push({ k: 'bowhold', x: P.x, y: P.y, t: 0, T: .1 });
}
function loose() { // 활시위 놓기
  const w = WEAPONS.gakgung, f = bowPull(), n = bowTier(f); P.draw = 0; if (f < .1) return;
  const c = P.crit, a = P.ang, u = Math.cos(a), v = Math.sin(a), k = dmgMul('range') * (.18 + .82 * f ** 1.6) * (c ? 1.45 : 1), sp = 640 + 2700 * f * f;
  P.crit = false; P.atkCd = w.rate; P.loosed = 0; Sound.play(['bow', 'bow', 'bowmid', 'bowfull'][n]);
  const b = { x: P.x + u * 26, y: P.y - 16 + v * 26, vx: u * sp, vy: v * sp, r: 7 + 7 * f, dmg: w.dmg * k, post: w.posture * (.25 + .75 * f) * (c ? 1.6 : 1), life: 1.6, k: 'arrow', f, lv: n, crit: c, hit: [] }; b.px = b.x; b.py = b.y;
  G.fx.push({ k: 'loose', x: P.x, y: P.y, a, f, lv: n, crit: c, t: 0, T: .2 }); kick(a + Math.PI, [3, 7, 14, 30][n]); shake([0, 2, 5, 12][n]); P.vx -= u * [0, 30, 90, 240][n]; P.vy -= v * [0, 30, 90, 240][n];
  if (n < 3) G.shots.push(b); else rayShot(b, a);
}
/* 다 당긴 살: 돌이나 전장 끝까지 한순간에 잇는다. 그 줄에 걸린 적은 가까운 쪽부터 모두 꿰뚫린다 */
function rayShot(b, a) {
  const u = Math.cos(a), v = Math.sin(a); let L = 1800, stop = null; for (const [p, d, hi] of [[b.x, u, W + 20], [b.y, v, H + 20]]) if (Math.abs(d) > 1e-4) L = Math.min(L, ((d > 0 ? hi : -30) - p) / d);
  for (const c of G.covers) { const dx = c.x - b.x, dy = c.y - (b.y + 14), t = dx * u + dy * v, o = Math.abs(-dx * v + dy * u), r = c.r * .85; if (o < r) { const q = t - Math.sqrt(r * r - o * o); if (t > 0 && q < L) { L = Math.max(0, q); stop = c; } } }
  G.fx.push({ k: 'ray', x: b.x, y: b.y + 16, a, s: L, stop: !!stop, crit: b.crit, t: 0, T: .2 }); if (stop) sparks(b.x + u * L, b.y + v * L, '#f3e8cf', 9, 240);
  const line = []; for (const e of G.foes) if (!e.dead && e.spawn <= 0) { const s = e.look.scale || 1, dx = e.x - b.x, dy = e.y - 18 * s - b.y, t = clamp(dx * u + dy * v, 0, L), o = Math.hypot(dx - u * t, dy - v * t); if (o < b.r + e.r + 5) line.push([t, e]); }
  line.sort((p, q) => p[0] - q[0]); for (const [, e] of line) skewer(b, e, a); gimLine(b.x, b.y, a, L, b.r + 6); if (line.length) { G.freeze = Math.max(G.freeze, .07); shake(13); }
}
function skewer(b, e, a) { b.hit.push(e); arrowLv = b.lv + 1; hitFoe(e, b.dmg, b.post, b.crit ? 'crit' : 'range', a, b.lv > 2); arrowLv = 0; if (!e.dead) push(e, a, 120 + 260 * b.f); if (b.lv === 2) { G.freeze = Math.max(G.freeze, .03); shake(5); } }

/* ───────── 투지와 무기 스킬 ─────────
   투지는 하나뿐이고 모든 무기가 나눠 쓴다. 가득 차야 쓰고, 쓰면 바닥난다 */
const gainWill = v => {
  if (!P || P.dead || G.skill || P.act || P.chg || P.stance > 0 || P.will >= 100 || curW() === 'nat') return;
  if ((P.will = Math.min(100, P.will + v)) >= 100) { Sound.play('will'); G.fx.push({ k: 'will', w: curW(), x: P.x, y: P.y, t: 0, T: .2 }); UI.skillHint(); }
};
function useSkill() {
  if (G.scene && G.scene.vow) { const f = G.scene.vow; G.scene.vow = null; return f(); } // 이야기가 기다리는 한 번의 Q(war.js)
  if (!P || P.dead || G.skill || G.scene && !G.scene.fight || curW() === 'nat' || P.act || P.chg || P.stance > 0 || G.intro > 0 || G.clear > 0) return;
  if (P.will < 100) { if (!(P.noWill > G.t)) { P.noWill = G.t + .8; Sound.play('empty'); text(P.x, P.y - 62, '투지 부족', '#d9d2ea'); } return; }
  const id = curW(), o = id === 'chongtong' ? prey(WEAPONS[id].skill.reach) : null; if (id === 'chongtong' && !o) { if (!(P.noWill > G.t)) { P.noWill = G.t + .8; Sound.play('empty'); text(P.x, P.y - 62, '너무 멀다', '#d9d2ea'); } return; }
  P.will = 0; P.prime = 0; P.gunT = 9; P.draw = 0; P.parryT = 0; P.dodgeT = 0; P.combo = 0; P.heft = null; input.buf = 0;
  if (id === 'hwando') {
    P.stance = 1; P.inv = 0; Sound.play('stance'); G.fx.push({ k: 'inhale', x: P.x, y: P.y, t: 0, T: .2 });
    if (P.pend) { const q = P.pend; P.pend = null; counter(q.src, q.x, q.y); } return;
  }
  if (id === 'chongtong') {
    const s = Math.abs(o.x - P.x) > 12 ? Math.sign(o.x - P.x) : Math.cos(P.ang) < 0 ? -1 : 1; text(P.x, P.y - 66, WEAPONS[id].skill.name, WEAPONS[id].tint, true); P.pend = null;
    Object.assign(G, { freeze: 0, slow: 0, says: [], skill: { gun: 1, t: 0, wait: 0, look: 'sweep', foes: G.foes.slice(), o, s, a: 9, stop: 0, left: WEAPONS[id].skill.shots, n: 0, open: 0 } }); Object.assign(P, { inv: 1, vx: 0, vy: 0, hurt: 0, atkCd: 0, dir: 1, ang: s > 0 ? 0 : Math.PI }); G.skill.gen = mount(o); return;
  }
  if (id === 'gakgung' && R3 && R3.sight) {
    text(P.x, P.y - 66, WEAPONS[id].skill.name, WEAPONS[id].tint, true); P.pend = null;
    Object.assign(G, { freeze: 0, slow: 0, says: [], skill: { bow: 1, t: 0, wait: 0, look: 'breath', foes: G.foes.slice(), a: P.ang, e: 0, f: 0, hold: 0, mark: 0, run: 0, hits: [] } }); Object.assign(P, { inv: 1, vx: 0, vy: 0, hurt: 0, atkCd: 0 }); G.skill.gen = longBreath(); return;
  }
  if (id === 'cheolpyeon') { P.chg = { t: 0, p: 0, lv: 0, s: 0 }; Sound.play('cast'); G.fx.push({ k: 'gather', x: P.x, y: P.y, t: 0, T: .2 }); text(P.x, P.y - 66, WEAPONS[id].skill.name, '#ffc53a', true); return; }
  P.pend = null; P.act = SKILL[id](); P.actW = 0; Sound.play('cast'); G.freeze = .1; G.fx.push({ k: 'cast', x: P.x, y: P.y, t: 0, T: .2 }); text(P.x, P.y - 66, WEAPONS[id].skill.name, '#fff', true);
}
/* 받아치지 못하면 투지의 절반만 돌아온다 */
function breakStance() { P.stance = 0; P.will = 50; P.atkCd = .2; Sound.play('exhale'); for (let i = 0; i < 8; i++) G.fx.push({ k: 'mist', out: 1, fail: 1, x: P.x, y: P.y, t: 0, T: .1 }); }
function counter(src, x, y) {
  const o = src && !src.dead ? src : nearest(P); P.stance = 0;
  if (!o) { P.will = 50; return parried(null, x, y); }
  G.run.parry++; Object.assign(G, { freeze: 0, slow: 0, says: [], skill: { t: 0, wait: 0, look: 'still', foes: [] } }); Object.assign(P, { inv: 1, vx: 0, vy: 0, hurt: 0, atkCd: 0, dir: 1 }); G.skill.gen = heldBreath(o);
}
const stun = (e, t) => { Object.assign(e, { counter: 0, cue: null, tell: 0, aim: 0, dash: null, lock: false, attacking: false, gen: null, pose: 'rebound', poseT: .5, mode: 'hold', wait: t }); G.zones = G.zones.filter(z => z.src !== e || z.fired && !z.spin); };
/* 환도 스킬 '멈춘 숨': 세계가 멈춘 사이 여섯 번 베고, 칼을 거둔 뒤 한꺼번에 터진다 */
function* heldBreath(o) {
  const K = G.skill, a0 = angTo(P, o), k = dmgMul('melee'), from = { x: P.x, y: P.y }, R = o.r + 46, sc = e => e.look.scale || 1;
  K.foes = G.foes.filter(e => !e.dead && e.spawn <= 0 && (e === o || dist(e, o) < 230 || dist(e, P) < 230)); K.foes.sort((a, b) => (b === o) - (a === o)); P.ang = a0;
  Sound.play('still'); shake(8); G.fx.push({ k: 'still', x: P.x, y: P.y, a: a0, t: 0, T: .2 }); yield heroSay('still') ? 1.15 : .66;
  K.look = 'cut'; Sound.play('draw'); G.fx.push({ k: 'blot', x: P.x, y: P.y, t: 0, T: .2 }); yield .1;
  for (let i = 0; i < 6; i++) {
    const e = i % 2 && K.foes.length > 1 ? K.foes[1 + (i >> 1) % (K.foes.length - 1)] : o, b = a0 + Math.PI + i * 2.5 + (i ? rnd(-.3, .3) : 0), px = P.x, py = P.y;
    P.x = clamp(e.x + Math.cos(b) * R, 24, W - 24); P.y = clamp(e.y + Math.sin(b) * R, 40, H - 24); P.ang = angTo(P, e); P.dir *= -1;
    for (let j = 0; j < 3; j++) G.fx.push({ k: 'ghost', x: px + (P.x - px) * j / 3, y: py + (P.y - py) * j / 3, t: 0, T: .22 + j * .05, ang: P.ang });
    G.fx.push({ k: 'rush', x: px, y: py, tx: P.x, ty: P.y, t: 0, T: .1 }, { k: 'bslash', x: (P.x + e.x) / 2, y: (P.y + e.y) / 2 - 16, a: P.ang, s: 118 + i * 13, arc: rnd(3, 3.9), d: P.dir, tilt: [rnd(-.75, .75), rnd(-.5, .5)], t: 0, T: .3 });
    for (const q of K.foes) if (q === e || dist(q, e) < 150) { q.flash = .07; G.fx.push({ k: 'mark', x: q.x, y: q.y, a: P.ang, sc: sc(q), pil: q === e, t: 0, T: .22 }); }
    Sound.pitch = 1 + i * .035; Sound.play('scut'); shake(6 + i); kick(P.ang, 14 + i * 2); yield .155 - i * .013;
  }
  const px = P.x, py = P.y; P.x = clamp(o.x + Math.cos(a0) * (R + 52), 24, W - 24); P.y = clamp(o.y + Math.sin(a0) * (R + 52), 40, H - 24); P.ang = a0; P.dir = 1; K.look = 'end';
  G.fx.push({ k: 'rush', x: px, y: py, tx: P.x, ty: P.y, t: 0, T: .1 }); Sound.play('sheath'); yield .4;
  G.fx.push({ k: 'final', x: o.x, y: o.y, a: a0, r: Math.atan2(-Math.sin(a0) * World.KY, Math.cos(a0)) * .35 + .3 * (Math.cos(a0) < 0 ? -1 : 1), t: 0, T: .4 }); Sound.play('sfinal'); shake(26); kick(a0, 46); yield .13;
  K.look = 'done'; G.shots = G.shots.filter(b => !b.foe || dist(b, o) > 280 && dist(b, P) > 280);
  for (const e of K.foes) if (!e.dead) { stun(e, e.isBoss ? 1 : .9); hitFoe(e, WEAPONS.hwando.dmg * k * (e === o ? 16 : 10), e === o ? 95 : 70, 'melee', angTo(from, e), true); if (!e.dead) push(e, angTo(from, e), 520); }
  collide(P); Object.assign(P, { inv: .9, vx: 0, vy: 0 }); G.slow = Math.max(G.slow, .5); G.freeze = 0;
}
/* 벼림질: 발을 걸어 넘어뜨리고 올라탄다. 총구를 적에게 세워 박은 채 클릭할 때마다 쾅, 마지막은 펑. 그동안 세상은 어둡고 멈춰 있다 */
function prey(reach) { let o = null, best = 1e9; for (const e of G.foes) if (!e.dead && e.spawn <= 0) { const d = dist(e, P), q = Math.abs(angDiff(angTo(P, e), P.ang)), s = d + q * 160; if (d < reach + e.r && (q < 1.2 || d < 110) && s < best) { best = s; o = e; } } return o; }
/* 쓰러진 적: t 넘어가는 시간, j 들썩임, out 이 정해지면 그만큼 뒤에 일어난다 */
function lie(e, dt) { const d = e && e.down; if (d) { d.t += dt; d.j = Math.max(0, (d.j || 0) - dt * 5.5); } }
function* mount(o) {
  const K = G.skill, w = WEAPONS.chongtong, S = w.skill, s = K.s, sc = o.look.scale || 1, dt = 1 / 120, k = dmgMul('range') * (o.stag > 0 ? 1.5 : 1), full = w.dmg * w.pellets * k, x0 = P.x, y0 = P.y;
  const wound = v => { if (K.auto) return; const d = Math.min(v, Math.max(0, o.hp - 1)); o.hp -= d; text(o.x + s * rnd(56, 84), o.y - 60, Math.round(v), '#fff', true); };
  stun(o, 1.2); Object.assign(o, { vx: 0, vy: 0, hop: null, stag: 0, flinch: 0, pose: '' }); if (o.isBoss) o.ang = s > 0 ? Math.PI : 0;
  G.shots = G.shots.filter(b => b.foe); const tx = clamp(o.x - s * (o.r + 24), 24, W - 24), ty = clamp(o.y + 5, 40, H - 24), T = clamp(Math.hypot(tx - x0, ty - y0) / 1500, .1, .2);
  Sound.play('sweep'); G.fx.push({ k: 'dash', x: x0, y: y0, tx, ty, t: 0, T: .1 }); let g = 0;
  for (let t = 0; t < T; t += dt) { const u = t / T; P.x = x0 + (tx - x0) * u; P.y = y0 + (ty - y0) * u; if ((g -= dt) <= 0) { g = .035; G.fx.push({ k: 'ghost', x: P.x, y: P.y, t: 0, T: .2, ang: P.ang }); } yield dt; }
  // 발을 건다
  P.x = tx; P.y = ty; o.down = { s, t: 0, T: .3, z: 30, j: 0 }; K.stop = .06; Sound.play('trip'); shake(11); kick(s > 0 ? 0 : Math.PI, 26); G.fx.push({ k: 'trip', x: o.x - s * 14, y: o.y, s, t: 0, T: .2 }); wound(full * .5); yield .12;
  // 넘어가는 동안 뛰어오른다
  K.look = 'leap'; const px = P.x, py = P.y, z1 = 29 * sc, sit = o.x - s * 17 * sc, T2 = .34; let fell = false;
  for (let t = 0; t < T2; t += dt) {
    const u = t / T2, e = u * u * (3 - 2 * u); P.x = px + (sit - px) * e; P.y = py + (o.y + 3 - py) * e; P.z = z1 * u + 300 * u * (1 - u) * (1 - u * .2);
    if (!fell && o.down.t >= o.down.T) { fell = true; o.down.j = .5; Sound.play('slam'); shake(13); kick(Math.PI / 2, 20); G.fx.push({ k: 'thud', x: o.x, y: o.y, s, sc, t: 0, T: .2 }); } yield dt;
  }
  P.x = sit; P.y = o.y + 3; P.z = K.z1 = z1; K.look = 'ride'; o.down.j = 1; K.stop = .04; Sound.play('mount'); shake(15); kick(Math.PI / 2, 30); G.fx.push({ k: 'thud', x: o.x, y: o.y, s, sc, on: 1, t: 0, T: .2 }); yield .2;
  // 난사: 클릭 한 번에 한 발. 누른 채로는 이어지지 않는다
  K.open = K.t; input.buf = 0; let want = 0, big = false; if (K.auto) { K.ready = true; while (!K.go) yield dt; K.a = 9; } /* 이야기가 쓰는 필살기. 한 번 누르면 마지막 한 발까지 저절로 이어진다 */ else if ((UI.rode = (UI.rode || 0) + 1) < 3) UI.hint(input.touch ? '공격 단추를 눌러 격발' : '클릭하여 격발', 2.6);
  while (!big) {
    const out = !K.auto && K.t - K.open > S.time; if (K.auto || input.buf > 0) { input.buf = 0; want = .3; } want -= dt;
    if (K.a + (K.held || 0) < S.gap || want <= 0 && !out) { yield dt; continue; }
    want = 0; big = out || K.left <= 1; if (big) { K.look = 'last'; Sound.pitch = 1.1; Sound.play('surge'); G.fx.push({ k: 'glower', t: 0, T: .3 }); yield .34; }
    K.look = 'ride'; K.a = 0; K.big = big; K.left--; K.n++; o.down.j = big ? 1.9 : 1.15 + K.n * .08; o.flash = .05; P.heat = Math.min(1, P.heat + .3); P.lamp = big ? 1.9 : 1.4; K.stop = big ? .2 : .06 + K.n * .01; K.held = K.stop * .88; K.land = false; // 맞는 순간 멈추는 시간은 쏠수록 길어진다. 멈춘 만큼은 다음 발까지의 간격에서 뺀다
   
    Sound.pitch = 1 + K.n * .02; Sound.play(big ? 'forgeend' : 'forge'); shake(big ? 42 : 21 + K.n * 2.5); kick(Math.PI / 2, big ? 92 : 46 + K.n * 5); if (!K.auto) World.blood(o.x + s * 10, o.y, s > 0 ? 0 : Math.PI, big ? 18 : 7); G.fx.push({ k: 'forge', x: o.x, y: o.y, s, n: K.n, big, t: 0, T: .2 }); if (!big) wound(full * 1.35); yield .02;
  }
  // 마지막 한 발의 반동으로 뛰어내린다
  const a = s > 0 ? 0 : Math.PI, d = full * (5.2 + .6 * Math.max(0, K.left)); yield .08; if (K.auto) { P.act = vault(s); P.actW = 0; return; } G.shots = G.shots.filter(b => !b.foe || dist(b, o) > 260);
  for (const e of foesIn(o, 130)) if (e !== o) { hitFoe(e, d * .3, 30, 'range', angTo(o, e)); if (!e.dead) { rattle(e, .6, 26); push(e, angTo(o, e), 460); } }
  o.down.out = o.isBoss ? 1 : 1.15; hitFoe(o, d, 80, 'crit', a, true); if (!o.dead) { o.wait = 1.3; o.stag > 0 && (o.down.out = Math.max(1, o.stag * .5)); push(o, a, o.isBoss ? 1500 : 560); }
  G.slow = Math.max(G.slow, .3); G.freeze = .05; P.inv = 1; P.act = vault(s); P.actW = 0;
}
function* vault(s) { const x = P.x, y = P.y, z = P.z, T = .42, dt = 1 / 120; P.look = 'vault'; P.gunT = 9; for (let t = 0; t < T; t += dt) { const u = t / T, q = 1 - (1 - u) ** 2; P.x = clamp(x - s * 118 * q, 24, W - 24); P.y = y + 6 * u; P.z = z * (1 - u) + 250 * u * (1 - u); P.vx = P.vy = 0; yield dt; } P.z = 0; P.look = ''; Sound.play('step'); G.fx.push({ k: 'thud', x: P.x, y: P.y, s, sc: .6, t: 0, T: .2 }); yield .06; }
/* ── 꿰뚫는 살 ──
   시간이 멎고 길게 숨을 들이쉰다. 눈을 감았다 뜨면 내 눈으로 본 전장이다(그리는 일은 sight.js). 마우스로 겨누고 길게 당겼다가 놓으면,
   살을 따라 달려 줄에 걸린 적을 모두 꿰뚫고 다시 내려다본 전장으로 돌아온다. a 보는 방향, e 고개를 든 각, f 당긴 정도, run 살을 따라 나아간 거리 */
const EYE = 58, tallOf = e => e.look.drake ? 122 : e.look.tall || (e.look.horse ? 112 : 78) * (e.look.scale || 1);
/* 1인칭에서 적이 서 있는 자리. 코앞의 적은 화면을 다 덮지 않게 조금 물러나 보인다 */
function stand(e) { const d = dist(P, e), m = 130 + 70 * (e.look.scale || 1), a = d > 1 ? angTo(P, e) : P.ang; return d >= m ? { x: e.x, y: e.y, d, a } : { x: P.x + Math.cos(a) * m, y: P.y + Math.sin(a) * m, d: m, a }; }
/* 조준선에 걸린 적을 가까운 차례로. w 는 살의 굵기 */
function onSight(K, w) {
  const up = Math.tan(K.e), L = [];
  for (const e of K.foes) if (!e.dead && e.spawn <= 0) { const q = stand(e), da = angDiff(q.a, K.a); if (Math.abs(da) > 1.2) continue; const u = q.d * Math.cos(da), o = Math.abs(q.d * Math.sin(da)), h = EYE + u * up, top = tallOf(e); if (o < e.r * 1.15 + w && h > -8 - w * .4 && h < top + w * .5) L.push({ e, u, x: q.x, y: q.y, h: clamp(h, 16, top - 6) }); }
  return L.sort((a, b) => a.u - b.u);
}
/* 눈을 뜰 때는 겨누던 쪽에서 가장 가까운 적을 본다 */
function glance(K) { let o = null, best = .9; for (const e of K.foes) if (!e.dead && e.spawn <= 0) { const q = Math.abs(angDiff(angTo(P, e), P.ang)) + dist(e, P) / 4000; if (q < best) { best = q; o = e; } } const q = o && stand(o); K.a = q ? q.a : P.ang; K.e = q ? Math.atan2(tallOf(o) * .55 - EYE, q.d) : 0; }
/* 마우스가 움직인 만큼 고개를 돌린다. 당길수록 시야가 좁아져 더 섬세하게 움직이고, 화면 끝에 대고 있으면 그쪽으로 계속 돈다 */
function turnHead(K, dt) {
  const w = innerWidth || 1280, h = innerHeight || 720, s = 1.5 / w * (1 - .45 * K.f);
  if (input.touch || K.auto) { let o = null, best = 9; for (const e of K.foes) if (!e.dead && e.spawn <= 0) { const q = stand(e), d = Math.abs(angDiff(q.a, K.a)) + q.d / 3000; if (d < best) { best = d; o = e; } } if (o) { const q = stand(o), k = 1 - Math.exp(-6 * dt); K.a += angDiff(q.a, K.a) * k; K.e += (Math.atan2(tallOf(o) * .55 - EYE, q.d) - K.e) * k; } return; }
  if (input.lock) { K.a += input.dx * s * 1.25; K.e = clamp(K.e - input.dy * s * 1.25, -.5, .5); input.dx = input.dy = 0; K.px = input.mx; K.py = input.my; return; } // 가운데에 묶인 마우스는 끝이 없다
  K.a += (input.mx - K.px) * s; K.e -= (input.my - K.py) * s; K.px = input.mx; K.py = input.my;
  const m = w * .06, n = h * .06, over = (v, z, m) => v < m ? (v - m) / m : v > z - m ? (v - z + m) / m : 0, x = clamp(over(input.mx, w, m), -1, 1), y = clamp(over(input.my, h, n), -1, 1); if (!x && !y) K.free = true;
  if (K.free) { K.a += x * 2.1 * dt; K.e -= y * .7 * dt; } K.e = clamp(K.e, -.5, .5); // 처음부터 끝에 있던 마우스가 시야를 제멋대로 돌리지 않게, 한 번 안쪽에 들어온 뒤부터
}
function* longBreath() {
  const K = G.skill, w = WEAPONS.gakgung, S = w.skill, dt = 1 / 120, T = S.draw * (.5 + .5 * P.s.reload);
  Sound.play('inhale'); shake(5); G.fx.push({ k: 'hale', x: P.x, y: P.y, t: 0, T: .2 }); yield .95;
  K.look = 'blink'; K.mark = K.t; yield .2;
  glance(K); K.fp = true; K.look = 'aim'; K.open = K.mark = K.t; K.px = input.mx; K.py = input.my; input.dx = input.dy = 0; G.shake = 0; Sound.play('awake');
  if (!K.auto && (UI.sighted = (UI.sighted || 0) + 1) < 3) UI.hint(input.touch ? '공격 단추를 누르고 있다가 놓는다' : '마우스로 겨누고, 왼쪽 단추를 길게 눌렀다가 놓는다', 3.4);
  let lv = 0, beat = .3;
  for (;;) {
    K.left = K.auto ? 1 : clamp(1 - (K.t - K.open) / S.time, 0, 1); turnHead(K, dt); K.on = onSight(K, 10 + 20 * K.f);
    if ((beat -= dt) <= 0) { beat = .74 - .3 * K.f; Sound.pitch = 1 + K.f * .3; Sound.play('beat'); }
    if (K.auto ? K.t - K.open > .6 : input.attack && K.t - K.open > .12) {
      if (!K.hold) { Sound.pitch = .8; Sound.play('nock'); } K.hold += dt; K.f = Math.min(1, K.hold / T); const n = bowTier(K.f);
      if (n > lv) { lv = n; K.lv = n; K.pop = K.t; Sound.pitch = .7 + n * .2; Sound.play(n === 3 ? 'brim' : 'notch'); if (n === 3) shake(5); }
    } else if (K.hold > 0) { if (K.f >= S.min) break; K.hold = Math.max(0, K.hold - dt * 5); K.f = K.hold / T; if (!K.hold) lv = K.lv = 0; }
    if (K.auto && K.f >= 1) { K.ready = true; if (K.go) break; } // 끝까지 당긴 채 누르기를 기다린다
    if (K.left <= 0) { K.f = Math.max(K.f, S.min); break; }
    yield dt;
  }
  const f = K.f, a = K.a, c = Math.cos(a), s = Math.sin(a), k = dmgMul('range') * (.32 + .68 * f ** 1.4), hits = K.hits = onSight(K, 12 + 22 * f);
  K.look = 'shot'; K.mark = K.t; Sound.pitch = f; Sound.play('snipe'); shake(10 + 20 * f); yield .13 + .05 * f;
  // 살을 따라 달린다
  K.look = 'rush'; K.mark = K.t; K.far = clamp(hits.length ? hits[hits.length - 1].u + 300 : 760, 560, 1500); const run = calm ? .12 : .4 + .14 * f; let i = 0;
  for (let t = 0; t < run; t += dt) { const u = t / run; K.run = K.far * u ** 1.5; while (i < hits.length && hits[i].u <= K.run + 90) { const h = hits[i++]; h.e.flash = .3; G.fx.push({ k: 'gore', x: h.x, y: h.y, h: h.h, f, t: 0, T: .2 }); Sound.play('skewer'); shake(14 + 10 * f); } yield dt; }
  // 하얗게 타면서 다시 내려다본 전장으로. 살이 지나간 줄이 먼저 보이고, 한 박자 뒤에 한꺼번에 터진다
  let len = 1900; for (const [p, d, z] of [[P.x, c, W + 60], [P.y, s, H + 60]]) if (Math.abs(d) > 1e-4) len = Math.min(len, ((d > 0 ? z : -60) - p) / d);
  K.fp = false; K.look = 'back'; K.mark = K.t; P.ang = a; P.loosed = 0; Sound.play('snipeend'); shake(16 + 14 * f); kick(a, 40 + 40 * f); G.fx.push({ k: 'snipe', x: P.x, y: P.y, a, s: len, f, hits: hits.map(h => [h.e.x, h.e.y, h.e.look.scale || 1]), t: 0, T: .3 }); yield .24;
  K.look = 'done'; G.shots = G.shots.filter(b => !b.foe || Math.abs(-(b.x - P.x) * s + (b.y - P.y) * c) > 70 || (b.x - P.x) * c + (b.y - P.y) * s < -20);
  if (K.auto) { P.draw = 0; return; } for (const { e } of hits) if (!e.dead) { stun(e, e.isBoss ? .9 : .8); arrowLv = 5; hitFoe(e, w.dmg * k * S.power, S.posture * (.35 + .65 * f), 'crit', a, true); arrowLv = 0; if (!e.dead) push(e, a, 760); }
  gimLine(P.x, P.y - 16, a, len, 50); Object.assign(P, { inv: 1, vx: 0, vy: 0, draw: 0, atkCd: .3 }); G.slow = Math.max(G.slow, .45); G.freeze = 0;
}
function runSkill(dt) {
  const K = G.skill; if (K.gun) { K.stop = Math.max(0, K.stop - dt); if (K.stop > 0) dt *= .12; K.a += dt; P.heat = Math.max(.3, P.heat - dt * .3); P.lamp = Math.max(K.look === 'ride' || K.look === 'last' ? (K.auto ? (K.go ? .6 : .85) + .1 * Math.sin(K.t * 11) : .16) + P.heat * .12 : 0, (P.lamp || 0) - dt * 4.2); lie(K.o, dt); if (K.look === 'ride' && K.n) { const u = K.a / .19; K.hop = u < 1 ? 4 * (K.big ? 26 : 13 + K.n * 1.5) * u * (1 - u) : 0; P.z = K.z1 + K.hop; if (u >= 1 && !K.land) { K.land = true; if (!K.big) { K.o.down.j = Math.max(K.o.down.j, .5); shake(8); kick(Math.PI / 2, 12); G.fx.push({ k: 'settle', x: K.o.x, y: K.o.y, t: 0, T: .1 }); } } } } K.t += dt; // 반동에 두 사람이 함께 튀었다가 털썩 내려앉는다
  K.wait -= dt; for (const e of K.foes) e.flash = Math.max(0, e.flash - dt);
  while (G.skill && K.wait <= 0) { const q = K.gen.next(); if (q.done) G.skill = null; else K.wait += q.value; }
}
const foesIn = (o, r) => G.foes.filter(e => !e.dead && e.spawn <= 0 && dist(e, o) < r + e.r);
const wipe = (o, r) => { for (const b of G.shots) if (b.foe && dist(b, o) < r) { b.life = 0; sparks(b.x, b.y, '#fff', 4, 160); } };
/* 나머지 무기의 스킬. 짧고 굵게 끝난다 */
const SKILL = {
  *gakgung() { // 3D 를 못 쓰는 기기의 '꿰뚫는 살': 내려다본 채로 한 줄로 꿰뚫는다. 돌도 막지 못한다
    const w = WEAPONS.gakgung, k = dmgMul('range'); P.look = 'bow'; P.draw = w.draw * P.s.reload; Sound.play('tell'); yield .42; P.draw = 0; const a = P.ang, c = Math.cos(a), s = Math.sin(a), len = 1150, off = o => { const x = o.x - P.x, y = o.y - P.y, u = x * c + y * s; return u > -10 && u < len ? Math.abs(-x * s + y * c) : 1e9; };
    G.fx.push({ k: 'pierce', x: P.x, y: P.y, a, s: len, t: 0, T: .2 }); Sound.play('pierce'); shake(18); kick(a + Math.PI, 46); P.vx -= c * 380; P.vy -= s * 380; for (const b of G.shots) if (b.foe && off(b) < 60) b.life = 0;
    for (const e of G.foes) if (!e.dead && e.spawn <= 0 && off(e) < 44 + e.r) { hitFoe(e, w.dmg * k * w.skill.power * .8, 90, 'crit', a); if (!e.dead) push(e, a, 480); } gimLine(P.x, P.y - 16, a, len, 44); G.freeze = .14; G.slow = Math.max(G.slow, .26); yield .3;
  },
  *woldo() { // 세 바퀴를 돌며 화살을 지우고, 끌어들였다가 날려 보낸다
    const w = WEAPONS.woldo, k = dmgMul('melee'); P.look = 'spin'; yield .1;
    for (let i = 0; i < 3; i++) { const r = 185 + i * 28, l = i === 2; P.dir = 1; G.fx.push({ k: 'slash', x: P.x, y: P.y - 16, a: P.ang + i * 2.1, arc: 4.3, s: r, t: 0, T: .16, c: '#fff', d: 1, n: l ? 2 : 1, cnt: l, w: 'woldo' }); Sound.play(l ? 'whirl' : 'swing3'); wipe(P, 270); let n = 0; for (const e of foesIn(P, r)) { hitFoe(e, w.dmg * k * 2.3, 28, 'melee', angTo(P, e), l); if (!e.dead) push(e, angTo(P, e) + (l ? 0 : Math.PI), l ? 660 : 150); n++; } gimHit(o => dist(o, P) < r + o.r, P.ang); shake(n ? 12 : 6); kick(P.ang + i * 2, 20); yield .24; }
    yield .12;
  }
};

function updatePlayer(dt) {

  const s = P.s, w = WEAPONS[curW()];
  for (const k of ['inv', 'parryT', 'parryCd', 'whiff', 'atkCd', 'comboT', 'swapT', 'hurt', 'stWait', 'rip', 'counterT']) P[k] = Math.max(0, (P[k] || 0) - dt);
  if (P.dodgeT <= 0) input.buf = Math.max(0, input.buf - dt); P.rollT = Math.max(0, P.rollT - dt); if (input.roll > 0) { input.roll -= dt; if (!P.act && !winded()) tryDodge(); } P.parryA += dt; P.ripA += dt;
  P.swing = Math.max(0, P.swing - dt * 7); P.loosed = (P.loosed ?? 9) + dt;
  if (P.dead) return;
  if (P.pend && (P.pend.t -= dt) <= 0) { const q = P.pend; P.pend = null; hurtPlayer(q.d, q.src, true, q.x, q.y, true); if (P.dead) return; }
  if (curW() === 'hwando' && P.stance <= 0 && (P.br = (P.br ?? .6) - dt) <= 0) { const full = P.will >= 100; P.br = full ? 1.05 : 2.1; G.fx.push({ k: 'puff', full, x: P.x, y: P.y, t: 0, T: .1 }); } // 환도를 쥐면 숨을 쉰다. 투지가 가득 차면 가빠진다
  if (P.stance > 0) { if (Math.random() < dt * 22) G.fx.push({ k: 'mist', out: P.stance < .5, x: P.x, y: P.y, t: 0, T: .1 }); if ((P.stance -= dt) <= 0) breakStance(); }
  if (P.heft && (P.heft.t -= dt) <= 0) smash(); if (P.chg) gather(dt); P.gunT += dt; P.lamp = Math.max(0, (P.lamp || 0) - dt * 7); P.heat = Math.max(0, P.heat - dt * .42); if (P.prime > 0 && (P.prime -= dt) <= 0) { P.prime = 0; fire(w, true); }
  if (P.act) { P.inv = Math.max(P.inv, .14); P.actW -= dt; while (P.act && P.actW <= 0) { const q = P.act.next(); if (q.done) { P.act = null; P.look = ''; P.z = 0; P.draw = 0; P.inv = Math.max(P.inv, .3); } else P.actW += q.value; } }
  if (input.touch) { const e = nearest(P); if (e) P.ang = angTo(P, e); else if (input.x || input.y) P.ang = Math.atan2(input.y, input.x); }
  else { const m = toWorld(input.mx, input.my); P.ang = Math.atan2(m.y - (P.y - 16), m.x - P.x); }
  const busy = P.act || P.stance > 0 || P.chg, guard = input.guard && P.parryT <= 0 && !busy, cold = G.cold > 0 && !G.fires.some(f => dist(f, P) < 135);
  if (busy) ; else if (w.type === 'bow') { if (input.attack && P.atkCd <= 0 && !guard && P.dodgeT <= 0) pull(dt); else if (P.draw > 0) loose(); }
  else if ((input.attack || input.buf > 0) && !input.guard && (P.parryT <= 0 || P.rip > 0)) attack();
  // 장전: 들고 있으면 제 속도, 넣어 두면 절반
  { const g = WEAPONS.chongtong; if (P.ammo < g.mag && G.loadout.includes('chongtong') && P.atkCd <= 0) { P.load += dt / (g.reload * s.reload) * (w.type === 'gun' ? 1 : .5); if (P.load >= 1) { P.ammo = g.mag; P.load = 0; Sound.play('load'); } } }
  let sp = s.speed; if (busy) sp *= P.look === 'spin' ? .95 : P.chg ? .34 : .22; else if (P.heft) sp *= .4; else if (guard) sp *= .45; else if (P.draw > 0) sp *= .55; if (P.atkCd > 0 && (w.type === 'melee' || w.type === 'gun')) sp *= .72; if (cold) sp *= .85; if (G.scene) sp *= (G.scene.pace || 1) * (G.scene.lag || 1);
  if (P.dodgeT > 0) { P.dodgeT -= dt; P.x += P.dx * s.dodge * dt; P.y += P.dy * s.dodge * dt; if (Math.random() < .5) G.fx.push({ k: 'ghost', x: P.x, y: P.y, t: 0, T: .22, ang: P.ang }); }
  else { const l = Math.hypot(input.x, input.y) || 1, q = Math.min(1, l); P.x += input.x / l * q * sp * dt; P.y += input.y / l * q * sp * dt; if (input.x || input.y) P.walk += dt * sp * .055 * q; }
  P.x += P.vx * dt; P.y += P.vy * dt; const f = Math.exp(-9 * dt); P.vx *= f; P.vy *= f;
  if (P.stWait <= 0) P.st = Math.min(s.stMax, P.st + s.regen * (guard ? .3 : 1) * (cold ? .4 : 1) * dt); // 혹한에도 기력이 깎이지는 않는다. 더디 찰 뿐이다
  collide(P);
}
const nearest = o => { let b = null, d = 1e9; for (const e of G.foes) if (!e.dead && e.spawn <= 0) { const q = dist(o, e); if (q < d) { d = q; b = e; } } return b; };
function collide(o) {
  if (!(o.look && o.look.drake) && !(o.pass > 0)) for (const c of G.covers) { const d = dist(o, c), m = o.r + c.r * .82; if (d < m && d > 0) { o.x = c.x + (o.x - c.x) / d * m; o.y = c.y + (o.y - c.y) / d * m; } }
  o.x = clamp(o.x, o.r, W - o.r); o.y = clamp(o.y, o.r + 12, H - o.r);
}

/* ───────── 피해와 자세 ───────── */
function hitFoe(e, d, post, kind, a = P.ang, big = false) {
  if (e.dead || e.spawn > 0) return;
  if (e.turning) { if (!(e.cutT > G.t)) { e.cutT = G.t + .1; Sound.play('guard'); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .2, c: '#fff', s: 60 }); } return; }
  if (e.counter > 0 && (kind === 'melee' || e.isBoss)) { e.countered = true; d *= .15; post = 0; Sound.play('guard'); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .2, c: '#fff', s: 60 }); }
  const g = G.gim; if (g && g.e === e && e.stag <= 0) { if (g.M.struck) g.M.struck(e, g); else if (g.guard) { d *= g.open ? 1 : g.melt ? .33 + .67 * g.got / g.need : .33; post = 0; if (!(e.clinkT > G.t)) { e.clinkT = G.t + .25; Sound.play('guard'); sparks(e.x, e.y - 30, '#dfe8ee', 5, 160); } } } // 기믹을 푸는 동안의 갑옷(trial.js)
  let crit = kind === 'crit';  if (e.stag > 0) { crit = true; if (e.isBoss) d *= 1.8; else if (kind === 'melee' || kind === 'crit') { d = Math.max(d, e.hp); big = true; execute(e); } else d *= 1.8; }
  const mel = kind === 'melee', dead = e.hp - d <= 0; if (kind === 'crit' || dead && mel) big = true; const iron = mel && curW() === 'cheolpyeon', gun = curW() === 'chongtong', bow = arrowLv;
  if (e.isBoss && e.stag <= 0) e.sore = (e.sore || 0) + d / e.hpMax * 100;
  e.hp -= d; e.flash = .09; if (kind === 'range' && e.num && e.num.t < .15) { e.num.s += Math.round(d); e.num.t = 0; } else { text(e.x + rnd(-14, 14), e.y - 56 * (e.look.scale || 1), Math.round(d), crit ? '#ffc53a' : bow ? '#fff3da' : G.skill && !gun ? '#cfe6ff' : '#fff', crit || big); e.num = G.fx[G.fx.length - 1]; } // 산탄은 한 숫자로 더한다
  if (mel || kind === 'crit' || !(e.cutT > G.t)) { e.cutT = G.t + .06; G.fx.push({ k: 'cut', x: e.x, y: e.y, a, d: P.dir, big, sc: e.look.scale || 1, c: G.skill ? 'pale' : crit ? 'gold' : '', iron, gun, bow, mel, soft: !!G.skill || P.look === 'slam', t: 0, T: .2 }); Sound.play(mel ? iron || gun ? big ? 'crushbig' : 'crush' : big ? 'slashbig' : 'slash' : bow > 3 ? 'skewer' : 'hit'); }
  if (mel && G.scene && G.scene.weight) Sound.play('dull'); /* 같은 땅의 사람을 벨 때의 둔한 소리 */ World.blood(e.x, e.y, a, big ? 16 : mel ? 7 : 2); if (!mel) { gainWill(kind === 'crit' ? 3 : gun ? .2 : 2); if (kind === 'crit') { G.freeze = Math.max(G.freeze, .09); shake(8); } }
  e.ha = a; if (!e.isBoss && !e.look.armor && !e.look.horse && mel && !(e.cue && e.cue.t < .16) && !(e.noFl > G.t)) { e.flinch = big ? .42 : .24; e.noFl = G.t + (big ? 1.4 : .9); e.gen = null; e.wait = 0; e.pose = ''; e.lock = false; e.aim = 0; e.cue = null; e.tell = 0; e.attacking = false; e.mode = 'hold'; } // 가벼운 적은 맞으면 하던 일을 놓친다
  if (e.stag <= 0) addPosture(e, post * G.mods.posture);
  if (e.hp <= 0) killFoe(e);
}
function execute() { G.run.exec++; gainWill(4); G.freeze = .15; G.slow = Math.max(G.slow, .22); shake(13); if (G.mods.exe) heal(G.mods.exe, true); }
/* 보스는 내 공격과 패링에 자세가 절반만 깎인다(BOSS_POSTURE). raw 는 바위에 부딪히거나 기믹이 풀렸을 때처럼 줄지 않는 것 */
const BOSS_POSTURE = .5;
function addPosture(e, v, raw) {
  if (e.stag > 0 || e.dead || e.turning || !raw && G.gim && G.gim.e === e && G.gim.guard) return; if (e.gather > 0) v *= 1.5; if (e.isBoss && !raw) v *= BOSS_POSTURE;
  e.post += v; e.postWait = 2.2;
  if (e.post >= e.postMax) {
    if (G.gim && G.gim.e === e) endTrial();
    e.post = 0; e.stag = e.isBoss ? 2.8 : 2.4; if (e.isBoss) { e.postMax *= 1.1; e.wake = true; e.rest = e.flow = false; e.gather = e.peril = 0; e.hop = null; } e.gen = null; e.wait = 0; e.pose = ''; e.dash = null; e.lock = false; e.attacking = false; e.counter = 0; e.aim = 0; e.cue = null; e.tell = 0; e.mode = 'hold';
    G.zones = G.zones.filter(z => z.src !== e || z.fired && !z.spin); Sound.play('break'); G.freeze = Math.max(G.freeze, .1); G.fx.push({ k: 'break', w: curW(), x: e.x, y: e.y, soft: !!G.skill, t: 0, T: .45 }); text(e.x, e.y - 92, '무너짐!', WEAPONS[curW()].tint, true); shake(8); bark(e, 'stag', 1);
  }
}
function killFoe(e) {
  if (e.fate && e.fate(e)) return; // 이야기가 정한 끝이 있는 적(war.js)
  if (e.isBoss && e.lives > 1) return turn(e); // 목숨이 남았으면 쓰러지지 않고 국면이 바뀐다
  if (e.isBoss) endTrial(); e.dead = true; e.hp = 0; e.cue = null; G.fx.push({ k: 'fall', e, x: e.x, y: e.y, t: 0, T: e.look.drake ? 4.6 : 1.2, look: e.look, ang: e.ang, ka: e.ha || 0, low: !!e.down, kick: e.isBoss ? 30 : curW() === 'cheolpyeon' ? 165 : 95 }); Sound.play('kill'); shake(8); World.blood(e.x, e.y, e.ha || 0, 14);
  G.zones = G.zones.filter(z => z.src !== e || z.fired); for (const b of G.shots) if (b.src === e) b.src = null;
  if (e.isBoss) {
    G.slow = 1.6; G.shots = G.shots.filter(b => !b.foe); G.zones = []; G.cold = 0; for (const o of G.foes) if (o !== e && !o.dead) { o.dead = true; G.fx.push({ k: 'fall', ka: rnd(TAU), kick: 60, x: o.x, y: o.y, t: 0, T: 1.1, look: o.look, ang: o.ang }); }
    Sound.music = 0; Sound.play('gong'); G.says = []; say({ x: e.x + Math.cos(e.ha || 0) * 30, y: e.y + 30, h: 96, name: e.name }, STAGES[G.stage].boss.last, 2.7, .7); heroSay('end', 3.6); G.clear = 5.8;
  } else if (Math.random() < .15) G.items.push({ x: e.x, y: e.y, t: 0 });
}
function heal(v, raw) { if (!P || P.dead) return; v *= raw ? 1 : G.mods.heal; P.hp = Math.min(P.s.hpMax, P.hp + v); text(P.x, P.y - 70, '+' + Math.round(v), '#8fe0c8'); Sound.play('heal'); }
function push(e, a, v) { if (e.isBoss) v *= .25; if (e.role === 'heavy') v *= .4; e.vx += Math.cos(a) * v; e.vy += Math.sin(a) * v; }
const kick = (a, v) => { if (!calm && G.shakeOn) { const k = G.kick || (G.kick = { x: 0, y: 0 }); k.x += Math.cos(a) * v; k.y += Math.sin(a) * v; } }; // 때린 방향으로 화면이 밀린다
const shake = v => { if (!calm && G.shakeOn) G.shake = Math.max(G.shake, v); };
const text = (x, y, s, c, big) => G.fx.push({ k: 'text', x, y, s, c, big, t: 0, T: .8 });
function sparks(x, y, c, n, v) { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(v * .3, v); World.bit(x, y + 18, rnd(14, 34), Math.cos(a) * q, Math.sin(a) * q, rnd(20, 200), c, rnd(.2, .5), 1); } }
function puff(x, y, c, a, v) { World.bit(x, y + 18, 30, Math.cos(a) * v, Math.sin(a) * v, rnd(20, 60), c, rnd(.3, .6), 2, 0); }

/* ───────── 머리 위 대사 ─────────
   '(몸짓) 대사' 꼴이면 몸짓을 작게 쓴다. 주인공은 전장마다 정해진 순간에 한 번씩만 말한다 */
function say(o, s, T = 2.4, wait = 0) { const m = /^\(([^)]*)\)\s*(.*)$/.exec(s); G.says = G.says.filter(q => q.o !== o); G.says.push({ o, act: m ? m[1] : '', s: m ? m[2] : s, t: -wait, T }); }
const heroSay = (key, wait) => { const L = STAGES[G.stage].hero[key]; if (!L || G.said[key]) return false; G.said[key] = 1; say(P, L, key === 'still' ? 1.2 : 2.4, wait); return true; };
/* 보스의 말. force 가 아니면 아홉 초에 한 번 넘게 떠들지 않는다 */
function bark(e, key, force) {
  if (!e.isBoss || e.dead) return; const L = (e.talk || STAGES[G.stage].talk)[key], d = e.said || (e.said = {}); if (!L || d[key] > (force ? 0 : 1) || !force && (G.t < (e.barkT || 0) || Math.random() < .35)) return;
  d[key] = (d[key] || 0) + 1; e.barkT = G.t + 9; say(e, L, 2.5);
}

/* ───────── 붉은 장판 ───────── */
function losBlocked(ax, ay, bx, by) {
  const l = Math.hypot(bx - ax, by - ay); if (l < 1) return false; const ux = (bx - ax) / l, uy = (by - ay) / l;
  return G.covers.some(c => { const t = (c.x - ax) * ux + (c.y - ay) * uy; return t > 0 && t < l && Math.hypot(ax + ux * t - c.x, ay + uy * t - c.y) < c.r * .95; });
}
function inZone(z, o) {
  const dx = o.x - z.x, dy = o.y - z.y, d = Math.hypot(dx, dy);
  if (z.k === 'flood') return (!z.fired || z.t < z.T + (z.hot ?? .12)) && !holesOf(z).some(h => inHole(h, o)); // 빈 곳에 선 사람만 무사하다
  if (z.k === 'line') return false; // 총구가 겨눈 줄. 다치게 하는 것은 뒤따르는 탄이다
  if (z.k === 'ring') return z.fired && Math.abs(d - ringR(z)) < z.w / 2 + o.r * .3;
  if (z.k === 'wall') { const [p, q] = z.ax === 'x' ? [o.x, o.y] : [o.y, o.x]; return z.fired && Math.abs(p - wallAt(z)) < z.th / 2 + o.r * .3 && Math.abs(q - z.gap) > z.gw / 2 - o.r * .4; }
  if (z.k === 'circle') return d < z.r + o.r * .4 && !losBlocked(z.x, z.y, o.x, o.y);
  if (z.k === 'cone') return d < z.r + o.r * .4 && Math.abs(angDiff(Math.atan2(dy, dx), z.a)) < z.arc / 2;
  if (z.k === 'rect') { const u = dx * Math.cos(z.a) + dy * Math.sin(z.a), v = -dx * Math.sin(z.a) + dy * Math.cos(z.a); return u > -6 && u < z.len && Math.abs(v) < z.w / 2 + o.r * .4; }
  return !losBlocked(z.x, z.y, o.x, o.y); // blast: 엄폐물 뒤만 안전
}
/* 전장을 통째로 덮는 공격(flood)의 빈 곳. circle 동그라미, box 네모, fan 부채꼴. drift 를 주면 빈 곳이 시간에 따라 움직인다. 발이 테두리에 걸쳐도 안에 선 것으로 친다 */
const holesOf = z => z.drift ? z.drift(z.t) : z.holes;
const inHole = (h, o, k = 4) => h.k === 'circle' ? Math.hypot(o.x - h.x, o.y - h.y) < h.r + k : h.k === 'fan' ? Math.abs(angDiff(Math.atan2(o.y - h.y, o.x - h.x), h.a)) < h.arc / 2 + k / Math.max(30, Math.hypot(o.x - h.x, o.y - h.y)) : Math.abs(o.x - h.x) < h.w / 2 + k && Math.abs(o.y - h.y) < h.h / 2 + k;
const ringR = z => Math.max(0, z.r0 + z.v * Math.max(0, z.t - z.T)), wallAt = z => (z.v > 0 ? -30 : (z.ax === 'x' ? W : H) + 30) + z.v * Math.max(0, z.t - z.T);
const zone = o => { const z = Object.assign({ t: 0, live: .1 }, o); G.zones.push(z); return z; }; // 돌려준 것을 보고 보스가 방향과 착지점을 정하므로, 반드시 살아 있는 장판을 돌려준다
function updateZones(dt) {
  for (const z of G.zones) {
    z.t += dt; if (z.on) { z.x = z.on.x; z.y = z.on.y; } if (z.aim && z.t < z.aim) { if (z.k === 'circle') { z.x = P.x; z.y = P.y; } else z.a = angTo(z, P); } if (z.spin && z.fired) z.a += z.spin * dt; // 몸에 붙거나 나를 쫓다가, aim 이 지나면 멈춘다
    if (z.t < z.T) continue;
    if (!z.fired) {
      z.fired = true; if (z.fire0) z.fire0(z);
      if (z.boom !== false) { Sound.play('boom'); if (!z.lite) { shake(z.k === 'blast' ? 18 : 8); kick(rnd(TAU), z.k === 'blast' ? 40 : 14); } }
    }
    if (z.done || !inZone(z, P)) continue;
    if (z.peril && P.dodgeT > 0 && !z.read && z.src && !z.src.dead) { z.read = true; const a = angTo(P, z.src); if (P.dx * Math.cos(a) + P.dy * Math.sin(a) > .3) stepIn(z.src); }
    if (hurtPlayer(z.dmg, z.src, false) === 'hit') { z.done = !z.tick; if (z.knock && z.src) { const a = angTo(z.src, P); P.vx += Math.cos(a) * z.knock * 3; P.vy += Math.sin(a) * z.knock * 3; } }
  }
  G.zones = G.zones.filter(z => z.t < z.T + z.live);
}
/* 파고들기: 붉은 공격을 적 쪽으로 구르며 피하면 자세가 크게 깎인다 */
function stepIn(e) { text(P.x, P.y - 66, '파고들기!', WEAPONS[curW()].tint, true); Sound.play('clang'); G.fx.push({ k: 'ring', x: P.x, y: P.y, t: 0, T: .3, c: '#fff', s: 110 }); G.slow = Math.max(G.slow, .22); gainWill(6); e.wait += .45; addPosture(e, 44 * G.mods.posture); }

/* ───────── 탄 ───────── */
function shoot(e, a, v, dmg, k = 'ball') { const s = e.look.scale || 1; G.shots.push({ x: e.x + Math.cos(a) * 30 * s, y: e.y - 16 + Math.sin(a) * 30 * s, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, dmg, foe: true, src: e, life: 3.5, k, cue: e.isBoss || e.role === 'gun' }); }
/* 용이 여의주를 되받아친다. 칠수록 빨라지지만, 아무리 가까워도 반응할 틈은 남긴다 */
function bat(e, b) { b.left--; b.n++; b.dmg = 20; const a = Math.atan2(P.y - 16 - b.y, P.x - b.x), v = clamp(Math.hypot(P.x - b.x, P.y - 16 - b.y) / .56, 120, 460 + b.n * 90); Object.assign(b, { foe: true, back: false, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 5 }); e.pose = 'hit'; e.poseT = .2; Sound.pitch = 1 + b.n * .12; Sound.play('surge'); Sound.play('swing3'); shake(5); G.fx.push({ k: 'ring', x: b.x, y: b.y + 16, t: 0, T: .25, c: '#fff', s: 90 }); }
/* 칼바람을 쳐내면 반달째 뒤집혀 돌아간다. 맞는 것은 쳐낸 한 알뿐이고 나머지는 모양만 따라간다(mute) */
/* 쳐낸 탄을 쏜 쪽으로 되돌린다 */
function rebound(b) {
  const t = b.src && !b.src.dead ? b.src : nearest(P), a = t ? Math.atan2(t.y - 16 - b.y, t.x - b.x) : Math.atan2(-b.vy, -b.vx), v = b.duel ? 1100 : Math.hypot(b.vx, b.vy) * 1.5;
  Object.assign(b, { foe: false, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: b.dmg * 2 * P.s.skill * G.mods.reflect, post: 24, life: 2, back: true }); if (b.k === 'wave') turnWave(b); if (b.k === 'orb') { const e = b.src; if (e && !e.dead) { b.vx = Math.cos(a) * 760; b.vy = Math.sin(a) * 760; addPosture(e, 14 * G.mods.posture); } }
}
function turnWave(b) { const a = Math.atan2(b.vy, b.vx), m = b.i, X = b.x, Y = b.y; for (const q of b.set) { if (q === b || q.life <= 0) continue; const o = (m - q.i) * 27, k = o * o * .0036; Object.assign(q, { foe: false, back: true, mute: b, x: X - Math.cos(a) * k - Math.sin(a) * o, y: Y - Math.sin(a) * k + Math.cos(a) * o, vx: b.vx, vy: b.vy, life: 2 }); } }
/* 빠른 살이 한 번에 지나온 길에서 (x, y) 까지의 거리 */
const swept = (b, x, y) => { const dx = b.x - b.px, dy = b.y - b.py, u = clamp(((x - b.px) * dx + (y - b.py) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(b.px + dx * u - x, b.py + dy * u - y); };
function updateShots(real) {
  for (const b of G.shots) {
    const dt = b.foe ? real * tempo(b.src) : real;
    if ((b.V || b.lv >= 0) && b.moved) { b.px = b.x; b.py = b.y; } b.moved = 1; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.foe && G.scene && G.scene.blow) G.scene.blow(b, dt); /* 거센 모래바람은 먼 화살과 탄환을 날려 보낸다 */
    if (b.x < -20 || b.y < -30 || b.x > W + 20 || b.y > H + 20) { b.life = 0; continue; }
    if (b.k === 'orb') { if (b.foe) { const a = Math.atan2(b.vy, b.vx), v = Math.hypot(b.vx, b.vy), q = a + clamp(angDiff(Math.atan2(P.y - 16 - b.y, P.x - b.x), a), -1.1 * dt, 1.1 * dt); b.vx = Math.cos(q) * v; b.vy = Math.sin(q) * v; } } // 여의주는 나를 조금 따라온다. 여의주와 진검승부의 검기는 돌에 막히지 않는다
    if (b.k !== 'orb' && !b.duel && G.covers.some(c => (b.lv >= 0 ? swept(b, c.x, c.y - 14) : Math.hypot(c.x - b.x, c.y - (b.y + 14))) < c.r * .85)) { b.life = 0; sparks(b.x, b.y, '#c9b994', 4, 120); continue; }
    if (b.foe) {
      if (b.k === 'wave' && b.set.past) continue; // 한 번 닿은 칼바람은 이가 나가지 않고 반달 그대로 나를 지나간다. 두 번 다치게 하지도 않는다
      const d = Math.hypot(b.x - P.x, b.y - (P.y - 16));
      if (P.stance > 0 && d < 54) { if (b.k === 'wave') b.set.past = 1; else b.life = 0; counter(b.src, b.x, b.y); break; }
      if (P.parryT > 0 && d < 54 && (P.inv <= .13 || b.k === 'wave' && P.dodgeT <= 0)) {
        parried(null, b.x, b.y); if (b.life > 0) rebound(b); else continue; // 월도 패링은 탄을 지운다
      } else if (d < b.r + P.r) { const r = hurtPlayer(b.dmg, b.src, true, b.x, b.y); if (r !== 'miss') { if (b.k !== 'wave') b.life = 0; else { b.set.past = 1; if (P.pend && !P.pend.wave) P.pend.wave = b; } } }
    } else if (b.mute) { if (b.mute.life <= 0) b.life = 0; } else if (G.gim && gimShot(b)) b.life = 0; else for (const e of G.foes) {
      if (e.dead || e.spawn > 0 || b.hit && b.hit.includes(e)) continue; const s = e.look.scale || 1;
      let hit, d = b.dmg, p = b.post || 5; if (b.V) { // 총통 산탄: 빨라서 지나온 길 전체로 맞춘다. 첫 알이 한 발의 절반을 몰아서 넣고, 멀어도 8할은 남는다
        const dx = b.x - b.px, dy = b.y - b.py, u = clamp(((e.x - b.px) * dx + (e.y - 18 * s - b.py) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = b.px + dx * u, y = b.py + dy * u, far = .8 + .3 * clamp(b.life / b.T, 0, 1);
        hit = Math.hypot(x - e.x, y - (e.y - 18 * s)) < b.r + e.r + 6; if (hit) { b.x = x; b.y = y; if (!b.V.hit.has(e)) { b.V.hit.add(e); d += b.core; p += b.corePost; } d *= far; }
      } else hit = (b.lv >= 0 ? swept(b, e.x, e.y - 18 * s) : Math.hypot(b.x - e.x, b.y - (e.y - 18 * s))) < b.r + e.r + 5;
      if (hit && b.lv >= 0) { skewer(b, e, Math.atan2(b.vy, b.vx)); continue; } // 각궁의 살은 꿰뚫고 지나간다
      if (hit && b.k === 'orb' && b.left > 0 && e.stag <= 0 && !e.turning) { bat(e, b); break; }
      if (hit && b.duel) { b.life = 0; if (G.gim && G.gim.M.caught) G.gim.M.caught(G.gim, b); break; } // 진검승부: 겐조가 다시 베어 받는다(trial.js)
      if (hit) { if (b.k === 'orb') { d = e.hpMax * .035; p = 150 / BOSS_POSTURE; shake(16); G.fx.push({ k: 'ring', x: e.x, y: e.y, t: 0, T: .4, c: '#fff', s: 200 }); } hitFoe(e, d, p, b.crit ? 'crit' : 'range', Math.atan2(b.vy, b.vx)); push(e, Math.atan2(b.vy, b.vx), b.k === 'pellet' ? 16 : 200); b.life = 0; break; }
    }
  }
  G.shots = G.shots.filter(b => b.life > 0);
}

/* ───────── 적 행동 부품 (제너레이터: yield 초) ───────── */
const LEAD = .62; // 반짝임부터 타격까지. 고리가 이 시간 동안 닫힌다
function glint(e, fake, T = LEAD, reach = 0, fan = null) { e.cue = { t: T, T, fake: !!fake, reach, fan }; Sound.play(fake ? 'fake' : 'glint'); G.fx.push({ k: fake ? 'fake' : 'star', x: e.x + Math.cos(e.ang) * 22, y: e.y - 48 * (e.look.scale || 1), t: 0, T: fake ? .34 : .4, c: '#ffd23f', s: 46, follow: e }); }
/* 원거리 예비 동작: 패링할 때는 지금이 아니라 탄이 닿을 때다 */
function tell(e) { Sound.play('tell'); e.tell = .42; }
/* 노란 근접 공격 */
function* swing(e, o) {
  e.mode = 'hold'; e.pose = 'wind'; e.lock = false;
  yield Math.max(0, (o.wind || .7) - LEAD) + (Math.random() < .5 * lv().off ? rnd(.12, .45) : 0);
  const reach = (o.range || 90) + e.r + (o.lunge || 260) * .13 + P.r + 24;
  if (o.fake) { glint(e, true, o.fake, reach); yield o.fake; }
  glint(e, false, LEAD, reach, { r: (o.range || 90) + e.r + P.r, step: 0, arc: o.arc || 1.7 }); yield LEAD * .55; e.lock = true; yield LEAD * .45;
  e.pose = 'hit'; e.poseT = .18; const v = o.lunge || 260; e.vx += Math.cos(e.ang) * v; e.vy += Math.sin(e.ang) * v;
  const rg = (o.range || 90) + e.r;
  G.fx.push(o.thrust ? { k: 'thrust', x: e.x, y: e.y - 18, a: e.ang, s: rg, t: 0, T: .16, c: '#ffd98a' } : { k: 'slash', x: e.x, y: e.y - 18, a: e.ang, arc: o.arc || 1.7, s: rg, t: 0, T: .18, c: '#ffd98a', d: e.sd = -(e.sd || 1) });
  Sound.play('heavy');
  if (dist(e, P) < rg + P.r && Math.abs(angDiff(angTo(e, P), e.ang)) < (o.arc || 1.7) / 2 + .15) hurtPlayer(o.dmg, e, true, (e.x + P.x) / 2, (e.y + P.y) / 2 - 20);
  yield .14; e.pose = ''; e.lock = false;
}
/* 돌진: 길 위에 바위가 있으면 들이받고 자세가 크게 깎인다 */
function* charge(e, o) {
  e.mode = 'hold'; e.pose = 'wind'; e.lock = false; yield .15; e.lock = true;
  const a = e.ang = angTo(e, P); let len = o.len || 720, rock = null;
  for (let u = 20; u < len; u += 12) { const x = e.x + Math.cos(a) * u, y = e.y + Math.sin(a) * u; const c = G.covers.find(c => Math.hypot(c.x - x, c.y - y) < c.r * .8 + e.r); if (c) { len = u; rock = c; break; } if (x < e.r || y < e.r || x > W - e.r || y > H - e.r) { len = u; break; } }
  const T = o.T || .8, run = Math.max(.16, len / 1250);
  zone({ k: 'rect', x: e.x, y: e.y, a, len: len + 20, w: e.r * 2 + 34, T, live: run, dmg: o.dmg, src: e, boom: false });
  yield T; Sound.play('heavy'); e.dash = { vx: Math.cos(a) * len / run, vy: Math.sin(a) * len / run }; yield run; e.dash = null; e.pose = ''; e.lock = false;
  if (rock) { shake(10); Sound.play('boom'); sparks(rock.x, rock.y - 20, '#c9b994', 18, 300); if (o.crash) { o.crash(rock); if (!(e.stag > 0)) yield 1; return; } addPosture(e, e.isBoss ? 62 : 80, true); text(e.x, e.y - 80, '들이받음!', '#fff'); if (e.stag > 0) return; }
  yield .25;
}
const until = function* (f, max = 9) { let t = 0; while (!f() && (t += .05) < max) yield .05; };
const mob = () => G.stage < 3 && !lv().twin ? 1 : 2; // 한꺼번에 칼을 뻗는 졸개의 수. 어려움은 처음부터 둘
const busy = () => G.foes.filter(e => e.attacking && !e.dead).length;

/* 아직 덤비지 않는 적. meek 만큼 떨어져 둘레를 맴돈다(war.js 의 조작 배우기) */
function* shy(e) { while (e.meek) { const d = dist(e, P); e.keep = e.meek; e.mode = d > e.meek + 36 ? 'seek' : d < e.meek - 30 ? 'back' : 'strafe'; yield .12; } }
const FOE = {
  *spear(e) { e.mode = 'seek'; e.keep = 88; yield* until(() => dist(e, P) < 118 && busy() < mob()); e.attacking = true; yield* swing(e, { wind: .78, range: 104, arc: .6, thrust: 1, dmg: e.dmg }); e.attacking = false; e.mode = 'back'; yield rnd(1, 1.8); },
  *sword(e) { e.mode = 'seek'; e.keep = 62; yield* until(() => dist(e, P) < 95 && busy() < mob()); e.attacking = true; yield* swing(e, { wind: .68, range: 78, dmg: e.dmg }); if (Math.random() < .3 + .25 * lv().off) yield* swing(e, { wind: .5, range: 82, dmg: e.dmg }); e.attacking = false; e.mode = 'strafe'; yield rnd(1, 1.9); },
  *gun(e) { e.mode = 'range'; e.keep = 340; yield rnd(.8, 1.8); yield* until(() => busy() < 3, 3); e.attacking = true; e.mode = 'hold'; e.aim = 1; yield .75; tell(e); yield .22; e.lock = true; yield .2; e.aim = 0; shoot(e, e.ang, 640, e.dmg); Sound.play('shot'); puff(e.x + Math.cos(e.ang) * 40, e.y - 16, '#d9d4c8', e.ang, 60); e.attacking = false; e.lock = false; yield 1.1; },
  *bow(e) { e.mode = 'range'; e.keep = 300; yield rnd(.7, 1.6); yield* until(() => busy() < 3, 3); e.attacking = true; e.mode = 'hold'; e.pose = 'draw'; yield .45; tell(e); yield .38; e.pose = ''; const n = G.stage > 2 ? 3 : 2; for (let i = 0; i < n; i++) shoot(e, e.ang + (i - (n - 1) / 2) * .22, 430, e.dmg, 'arrow'); Sound.play('bow'); e.attacking = false; yield .7; },
  *bomb(e) { e.mode = 'range'; e.keep = 290; yield rnd(1, 2); e.mode = 'hold'; lob(e, P.x + input.x * 40, P.y + input.y * 40, 80, 1.15, e.dmg); yield 1.4; },
  *horse(e) { e.mode = 'range'; e.keep = 330; yield rnd(.9, 1.8); yield* until(() => busy() < 2, 4); e.attacking = true; yield* charge(e, { dmg: e.dmg, T: .85 }); e.attacking = false; yield .5; },
  *heavy(e) { e.mode = 'seek'; e.keep = 72; yield* until(() => dist(e, P) < 120 && busy() < 3); e.attacking = true; if (e.slam || Math.random() < .45) { e.mode = 'hold'; e.pose = 'wind'; zone({ k: 'circle', x: e.x, y: e.y, r: 135, T: .85, dmg: e.dmg * 1.2, src: e }); yield .85; e.pose = 'hit'; e.poseT = .2; yield .5; e.pose = ''; } else yield* swing(e, { wind: .95, range: 98, arc: 2.2, dmg: e.dmg }); e.attacking = false; yield rnd(.5, 1); }
};
function lob(e, x, y, r, T, dmg, star) {
  x = clamp(x, 20, W - 20); y = clamp(y, 20, H - 20); zone({ k: 'circle', x, y, r, T, dmg, src: e });
  G.fx.push({ k: 'lob', x: e.x, y: e.y - 30, tx: x, ty: y, t: 0, T: T / tempo(e), c: '#33302e', star });
}

/* 보스의 패턴과 국면은 boss.js 에 있다 */

/* ───────── 적 생성·갱신 ───────── */
function baseFoe(o) { return Object.assign({ vx: 0, vy: 0, r: 17, ang: 1.5, walk: rnd(6), post: 0, postWait: 0, stag: 0, bleed: 0, wait: 0, gen: null, mode: 'hold', keep: 80, pose: '', flash: 0, spawn: .7, side: Math.random() < .5 ? 1 : -1, counter: 0, aim: 0 }, o); }
function spawn(role, x, y) {
  const R = ROLES[role], S = STAGES[G.stage], k = DIFF.hp[G.stage] * (1 + G.loop * .25) * lv().mob;
  if (x === undefined) { let n = 0; do { x = rnd(80, W - 80); y = rnd(80, H - 80); } while ((dist({ x, y }, P) < 330 || G.covers.some(c => dist(c, { x, y }) < c.r + 40)) && ++n < 40); }
  const e = baseFoe({ role, x, y, r: R.r || 17, hp: R.hp * k, hpMax: R.hp * k, postMax: R.posture, speed: R.speed, dmg: R.dmg, look: Object.assign({}, G.scene && G.scene.foe ? G.scene.foe[rnd(G.scene.foe.length) | 0] : S.foe, { armor: R.armor, horse: R.horse, scale: R.scale || (R.horse ? .95 : 1) }), weapon: R.weapon });
  G.foes.push(e); return e;
}
function spawnBoss() {
  const b = STAGES[G.stage].boss, k = (1 + G.loop * .25) * lv().hp;
  G.boss = baseFoe({ isBoss: true, key: b.key, name: b.name, alias: b.alias, x: W / 2, y: 330, r: b.look.drake ? 44 : b.look.horse ? 34 : 27, hp: b.hp * k, hpMax: b.hp * k, postMax: b.posture * lv().post, speed: 150, dmg: 16, look: b.look, weapon: b.look.weapon, phase: 1, lives: BOSS[b.key].form.length, livesMax: BOSS[b.key].form.length, sore: 0, spawn: 0 });
  G.foes.push(G.boss); G.intro = 2.6; Sound.music = 3; Sound.play('gong'); UI.shout(b.name, b.alias, 2.6); say(G.boss, b.shout, 2.5, .35);
}
function updateFoe(e, dt) {
  e.flash = Math.max(0, e.flash - dt);
  if (e.spawn > 0) { e.spawn -= dt; return; }
  e.x += e.vx * dt; e.y += e.vy * dt; const f = Math.exp(-7 * dt); e.vx *= f; e.vy *= f;
  if (e.pose === 'rebound') { e.poseT = (e.poseT > 0 ? e.poseT : .4) - dt; if (e.poseT <= 0) e.pose = ''; } else if (e.poseT > 0) e.poseT -= dt; if (e.counter > 0) e.counter -= dt;
  if (e.tell > 0) e.tell -= dt;
  if (e.down) { lie(e, dt); e.cue = null; if (e.stag > 0) e.stag = Math.max(.3, e.stag - dt); collide(e); if ((e.down.out = (e.down.out ?? .5) - dt) <= 0) e.down = null; return; }
  const q = e.cue; if (q) { if (q.hold > 0 && q.t <= q.stop) q.hold -= dt; else q.t -= dt; if (!q.now && !q.fake && q.t <= guardFor() * .96 * tempo(e) && dist(e, P) < q.reach) { q.now = true; Sound.play('now'); } if (q.t <= 0) e.cue = null; }
  if (e.bleed > 0) { e.bleed -= dt; e.hp -= dt * 9 * P.s.skill * (e.isBoss ? 1.6 : 1); if (Math.random() < dt * 9) sparks(e.x, e.y - 20, e.look.drake ? '#bfeaff' : '#b3271b', 1, 70); if (e.hp <= 0) return killFoe(e); }
  if (e.isBoss) { if (e.lives < 2 && e.hp < e.hpMax * .25) bark(e, 'low', 1); if (!P.dead && G.intro <= 0) bossTick(e, dt); }
  if (e.postWait > 0) e.postWait -= dt; else e.post = Math.max(0, e.post - 9 * dt);
  if (e.stag > 0) { e.stag -= dt; if (e.stag <= 0) e.mode = 'seek'; collide(e); return; }
  if (e.flinch > 0) { e.flinch -= dt; collide(e); return; }
  if (G.intro > 0 || P.dead) return;
  if (!e.lock) e.ang += angDiff(angTo(e, P), e.ang) * Math.min(1, dt * 9);
  if (e.dash) { e.x = clamp(e.x + e.dash.vx * dt, e.r, W - e.r); e.y = clamp(e.y + e.dash.vy * dt, e.r, H - e.r); e.walk += dt * 26; }
  else {
    const d = dist(e, P), lost = e.mode === 'seek' && e.way && e.way.length, a = lost ? angTo(e, e.way[0]) : angTo(e, P); /* 길이 막혔으면 war.js 의 guide 가 찾아 준 길(way)을 따라 돌아온다 */ let mx = 0, my = 0, q = 1;
    if (e.mode === 'seek' && d > e.keep) { mx = Math.cos(a); my = Math.sin(a); }
    else if (e.mode === 'back') { mx = -Math.cos(a) * .5 - Math.sin(a) * e.side; my = -Math.sin(a) * .5 + Math.cos(a) * e.side; q = .6; }
    else if (e.mode === 'strafe' || e.mode === 'range') { const w = e.mode === 'range' ? clamp((d - e.keep) / 80, -1, 1) : 0; mx = Math.cos(a) * w - Math.sin(a) * e.side * .55; my = Math.sin(a) * w + Math.cos(a) * e.side * .55; q = .85; if (Math.random() < dt * .4) e.side *= -1; }
    if (mx || my) {
      if (!e.look.drake && !lost && !(e.pass > 0)) for (const c of G.covers) { const cd = dist(e, c); if (cd < c.r + e.r + 34) { const s = Math.sign(Math.cos(a) * (e.y - c.y) - Math.sin(a) * (e.x - c.x)) || 1; mx += -Math.sin(a) * s * .9; my += Math.cos(a) * s * .9; } }
      const l = Math.hypot(mx, my) || 1, v = e.speed * q; e.x += mx / l * v * dt; e.y += my / l * v * dt; e.walk += dt * v * .07;
    }
    for (const o of G.foes) if (o !== e && !o.dead && o.spawn <= 0) { const dd = dist(e, o), m = e.r + o.r + 8; if (dd < m && dd > 0 && !e.isBoss) { e.x += (e.x - o.x) / dd * (m - dd) * .3; e.y += (e.y - o.y) / dd * (m - dd) * .3; } }
    collide(e);
  }
  e.wait -= dt; let guard = 0;
  while (e.wait <= 0 && !e.dead && e.stag <= 0 && guard++ < 20) {
    if (!e.gen) e.gen = e.isBoss ? bossBrain(e) : e.mind ? e.mind(e) /* 이야기가 시킨 딴 일(jeongmyo.js 의 피난민 사냥) */ : e.meek ? shy(e) : FOE[e.role](e);
    const g = e.gen, r = g.next();
    if (e.stag > 0) { e.gen = null; e.pose = ''; e.mode = 'hold'; e.lock = false; break; }
    if (r.done) { e.gen = null; e.wait += .05; } else e.wait += r.value;
  }
}

/* ───────── 방 진행 ───────── */
const LAYOUT = [[[360, 280], [1140, 280], [360, 660], [1140, 660], [750, 470]], [[520, 230], [980, 230], [300, 480], [1200, 480], [520, 730], [980, 730]], [[370, 290], [1130, 290], [370, 660], [1130, 660]]];
function startRoom() {
  const S = STAGES[G.stage], boss = G.room === 2; field();
  Object.assign(G, { scene: null, foes: [], shots: [], zones: [], fx: [], items: [], fires: [], wave: 0, cold: 0, gim: null, boss: null, clear: 0, intro: 0, over: 0, slow: 0, freeze: 0, skill: null, says: [] }); P.act = P.chg = P.heft = null; P.stance = P.z = 0; P.look = '';
  G.covers = LAYOUT[boss ? 2 : G.room].map(([x, y]) => ({ x: x + rnd(-22, 22), y: y + rnd(-22, 22), r: rnd(38, 47), kind: S.theme.cover }));
  if (boss && G.stage === 4) G.fires = [{ x: 215, y: 470 }, { x: W - 215, y: 470 }];
  P.x = W / 2; P.y = H - 130; P.vx = P.vy = 0; G.cam.x = P.x; G.cam.y = P.y;
  G.mode = 'play'; Sound.music = 2; UI.room();
  if (boss) spawnBoss(); else nextWave();
}
function nextWave() { const list = STAGES[G.stage].rooms[G.room][G.wave++]; list.forEach(r => spawn(r)); if (G.loop && G.wave === 2) spawn('sword'); }

function update(dt) {
  G.t += dt;
  if (G.mode === 'story') return Story.step(dt); if (G.mode !== 'play') return; if (G.scene) { if (!G.scene.fight) return Story.play(dt); Story.tick(dt); if (G.mode !== 'play' || !G.scene || !G.scene.fight || G.scene.halt) return; } // 이야기 무대에서도 fight 를 켜면 아래의 싸움이 그대로 돈다
  if (!(G.hunt || G.duel) || G.intro <= 0 && G.clear <= 0) G.run.time += dt; // 토벌 기록은 용이 움직인 순간부터 쓰러진 순간까지
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 34);
  if (G.skill) { runSkill(dt); tickFx(dt); return; } // 멈춘 숨: 주인공과 이펙트만 움직인다
  if (G.freeze > 0) { G.freeze -= dt; for (const e of G.foes) e.flash = Math.max(0, e.flash - dt * .8); return; }
  if (G.slow > 0) { G.slow -= dt; dt *= .35; }
  // 처음 세 번의 패링까지는 누를 순간에 시간이 느려진다
  if (!G.stage && !G.loop && !G.duel && G.run.parry < 3 && G.foes.some(e => e.cue && e.cue.now)) dt *= .35;
  if (G.intro > 0) G.intro -= dt; if (G.cold > 0) G.cold -= dt;
  const slow = dt * tempo(); // 적의 시간
  updatePlayer(dt); for (const e of G.foes) if (!e.dead) updateFoe(e, dt * tempo(e));
  updateShots(dt); updateZones(slow); if (G.gim) gimTick(slow);
  tickFx(dt); G.foes = G.foes.filter(e => !e.dead);
  for (const i of G.items) { i.t += dt; if (dist(i, P) < 34) { i.t = 99; heal(16 * lv().heal); } } G.items = G.items.filter(i => i.t < 20);
  if (P.dead) { G.over -= dt * (G.slow > 0 ? 2 : 1); if (G.over <= 0) { G.mode = 'dead'; if (G.scene) Story.fell(); else UI.dead(); } return; }
  if (G.scene) return; // 언제 누가 오는지는 이야기가 정한다
  if (G.clear > 0) { G.clear -= dt * (G.slow > 0 ? 2 : 1); if (G.clear <= 0) roomDone(); }
  else if (!G.foes.length && !G.boss) { if (G.wave < STAGES[G.stage].rooms[G.room].length) nextWave(); else { G.clear = 1.3; G.shots = []; heal(P.s.hpMax * .3); } }
}
function tickFx(dt) {
  for (const f of G.fx) { f.t += dt; if (f.vx !== undefined) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 1 - 3 * dt; f.vy *= 1 - 3 * dt; } if (f.follow && !f.follow.dead) { f.x = f.follow.x + Math.cos(f.follow.ang) * 22; f.y = f.follow.y - 48 * (f.follow.look.scale || 1); } }
  G.fx = G.fx.filter(f => f.t < f.T);
}
function roomDone() {
  if (G.hunt) return Hunt.won(); if (G.duel) return Duel.won();
  if (G.room < 2) { G.mode = 'perk'; Sound.music = 1; UI.perks(); }
  else if (G.stage < 4) { G.stage++; G.room = 0; UI.save(); UI.card(); }
  else UI.ending();
}

/* ───────── 좌표와 패링 신호 ───────── */
const toWorld = (sx, sy) => World.toWorld(sx, sy);
/* 빈 곳의 테두리. g 만큼 바깥으로 물려 그린다 */
function shore(c, L, g) { for (const h of L) { if (h.k === 'circle') { const r = Math.max(1, h.r + g); c.moveTo(h.x + r, h.y); c.arc(h.x, h.y, r, 0, TAU); } else if (h.k === 'fan') { const q = h.arc / 2 + g / 320; c.moveTo(h.x, h.y); c.arc(h.x, h.y, 1600, h.a - q, h.a + q); c.closePath(); } else c.rect(h.x - h.w / 2 - g, h.y - h.h / 2 - g, h.w + g * 2, h.h + g * 2); } }
function zonePath(c, z) {
  c.beginPath();
  if (z.k === 'ring') { const r = Math.max(2, ringR(z)); c.arc(z.x, z.y, r + z.w / 2, 0, TAU); c.moveTo(z.x + Math.max(1, r - z.w / 2), z.y); c.arc(z.x, z.y, Math.max(1, r - z.w / 2), 0, TAU, true); }
  else if (z.k === 'wall') { const p = clamp(wallAt(z), 0, z.ax === 'x' ? W : H), a = z.gap - z.gw / 2, b = z.gap + z.gw / 2, L = z.ax === 'x' ? H : W; for (const [u, v] of [[0, a], [b, L]]) if (v > u) z.ax === 'x' ? c.rect(p - z.th / 2, u, z.th, v - u) : c.rect(u, p - z.th / 2, v - u, z.th); }
  else if (z.k === 'flood') { c.rect(0, 0, W, H); shore(c, holesOf(z), 0); }
  else if (z.k === 'circle') c.arc(z.x, z.y, z.r, 0, TAU);
  else if (z.k === 'cone') { c.moveTo(z.x, z.y); c.arc(z.x, z.y, z.r, z.a - z.arc / 2, z.a + z.arc / 2); c.closePath(); }
  else if (z.k === 'rect') { const u = [Math.cos(z.a), Math.sin(z.a)], n = [-u[1] * z.w / 2, u[0] * z.w / 2]; c.moveTo(z.x + n[0], z.y + n[1]); c.lineTo(z.x + n[0] + u[0] * z.len, z.y + n[1] + u[1] * z.len); c.lineTo(z.x - n[0] + u[0] * z.len, z.y - n[1] + u[1] * z.len); c.lineTo(z.x - n[0], z.y - n[1]); c.closePath(); }
  else { // 전장에서 엄폐물 그림자를 뺀 모양
    c.rect(0, 0, W, H);
    for (const o of G.covers) { const d = dist(z, o), a = Math.atan2(o.y - z.y, o.x - z.x), h = Math.asin(Math.min(.99, o.r * .95 / d)), k = d * Math.cos(h); c.moveTo(z.x + Math.cos(a - h) * k, z.y + Math.sin(a - h) * k); c.lineTo(z.x + Math.cos(a - h) * 2200, z.y + Math.sin(a - h) * 2200); c.lineTo(z.x + Math.cos(a + h) * 2200, z.y + Math.sin(a + h) * 2200); c.lineTo(z.x + Math.cos(a + h) * k, z.y + Math.sin(a + h) * k); c.closePath(); }
  }
}
/* 내게 닿을 공격마다 고리가 줄어든다. 금빛 고리가 띠에 들어온 동안 누르면 쳐내고, 붉은 고리가 다 닫히기 전에 구르면 피한다. 잔챙이의 화살에는 띄우지 않는다 */
function threats() {
  const L = []; // 고리는 내 시간으로 센다
  if (!P || P.dead) return L;
  for (const e of G.foes) if (e.cue && dist(e, P) < e.cue.reach) L.push({ t: e.cue.t / tempo(e), held: e.cue.hold > 0 && e.cue.t <= e.cue.stop, fake: e.cue.fake, p: 1 - e.cue.t / e.cue.T, a: angTo(P, e) });
  if (!L.length) for (const b of G.shots) if (b.foe && b.cue && b.k !== 'wave') {
    const dx = P.x - b.x, dy = P.y - 16 - b.y, v = Math.hypot(b.vx, b.vy), along = (dx * b.vx + dy * b.vy) / v, off = Math.abs(dx * b.vy - dy * b.vx) / v;
    if (along > 0 && off < 26) { const t = (along - 30) / v / tempo(b.src); if (t < LEAD * .8) L.push({ t: Math.max(0, t), a: Math.atan2(-dy, -dx) }); }
  }
  const near = new Map(); for (const b of G.shots) if (b.foe && b.k === 'wave' && !b.set.past) { // 칼바람은 반달 어디에 닿든 고리를 띄운다. 겐조가 뒤따라 칼을 들어도 사라지지 않는다
    const dx = P.x - b.x, dy = P.y - 16 - b.y, v = Math.hypot(b.vx, b.vy), along = (dx * b.vx + dy * b.vy) / v, off = Math.abs(dx * b.vy - dy * b.vx) / v, t = Math.max(0, (along - 26) / v / tempo(b.src)), o = near.get(b.set);
    if (along > 0 && off < b.r + P.r + 4 && t < LEAD * .8 && (!o || t < o.t)) near.set(b.set, { t, a: Math.atan2(-b.vy, -b.vx) });
  }
  L.push(...near.values()); return L.sort((a, b) => a.t - b.t).slice(0, 2);
}
/* 내가 선 자리를 덮칠 붉은 공격까지 남은 시간. 숨은 칸은 알려 주지 않는다 */
function doom() {
  const u = tempo(); let t = 9; if (!P || P.dead) return t;
  for (const z of G.zones) {
    if (z.k === 'line' || z.fire && z.fired || z.done || z.show && z.t > z.show && z.t < z.T - (z.again || .16)) continue; let q = 9;
    if (z.k === 'ring') q = (z.v > 0 ? dist(z, P) - z.w / 2 - z.r0 : z.r0 - z.w / 2 - dist(z, P)) / Math.abs(z.v) - (z.t - z.T);
    else if (z.spin) { const d = Math.max(60, dist(z, P)), a = angDiff(angTo(z, P), z.a) * Math.sign(z.spin), h = Math.asin(Math.min(1, (z.w / 2 + P.r * .4) / d)); if (a > -h) { q = Math.max(0, z.T - z.t) + Math.max(0, a - h) / Math.abs(z.spin); if (q > z.T + z.live - z.t) q = 9; } }
    else if (z.k === 'wall') { if (Math.abs((z.ax === 'x' ? P.y : P.x) - z.gap) > z.gw / 2 - P.r * .4) q = ((z.ax === 'x' ? P.x : P.y) - wallAt(z)) / z.v - z.th / 2 / Math.abs(z.v) + Math.max(0, z.T - z.t); }
    else if (!z.fired && inZone(z, P)) q = z.T - z.t; if (q > -.02) t = Math.min(t, Math.max(0, q) / u);
  }
  return t;
}
function drawCues(c, project, k) {
  if (G.skill || P.act || P.chg || P.stance > 0) return; const L = threats(), q = L[0], d = doom(), [x, y] = project(P.x, P.y, 30), r0 = 36 * k, span = 84 * k, R = t => r0 + span * Math.min(1, t / LEAD);
  if (!q && d > .6) return; c.save(); c.lineCap = 'butt'; c.translate(x, y);
  const arc = (r, w, s, a = 0, b = TAU) => { c.lineWidth = w; c.strokeStyle = s; c.beginPath(); c.arc(0, 0, r, a, b); c.stroke(); };
  const tip = (r, a, s) => { c.save(); c.rotate(a); c.fillStyle = s; c.strokeStyle = 'rgba(28,14,40,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(r + 7 * k, 0); c.lineTo(r + 25 * k, -11 * k); c.lineTo(r + 25 * k, 11 * k); c.closePath(); c.stroke(); c.fill(); c.restore(); };
  if (d <= .6) { const hot = d < .2, r = R(d), on = hot && G.t * 18 % 2 < 1; for (let i = 0; i < 4; i++) { const m = (i + .5) * TAU / 4, h = .46; arc(r, 14 * k, 'rgba(24,2,14,.85)', m - h - .05, m + h + .05); arc(r, 9 * k, on ? '#ffffff' : '#ff3326', m - h, m + h); arc(r, 3 * k, '#fff0dc', m - h + .06, m + h - .06); } } // 붉은 고리는 네 토막이라 금빛 고리나 장판의 동그라미와 헷갈리지 않는다
  if (!q) return c.restore();
  if (q.fake) { c.globalAlpha = 1 - q.p * .8; c.setLineDash([9 * k, 11 * k]); arc(r0 + span * (1 - q.p * .45), 3 * k, '#d9d2ea'); c.restore(); return; }
  const g = guardFor() * .96, win = r0 + span * Math.min(1, g / LEAD), hot = q.t <= g, r = R(q.t) + (q.held ? Math.sin(G.t * 70) * 3 * k : 0); // 멈칫한 고리는 그 자리에서 떤다
  arc((r0 + win) / 2, win - r0 + 8 * k, 'rgba(24,10,30,.5)'); // 밝은 불 위에서도 띠와 고리가 읽히게 뒤를 어둡게 받친다
  arc((r0 + win) / 2, win - r0, hot ? 'rgba(255,226,130,.46)' : 'rgba(255,196,70,.22)'); arc(win, 6 * k, 'rgba(28,14,40,.65)'); arc(win, 2.5 * k, 'rgba(255,220,130,1)'); arc(r0, 2 * k, 'rgba(255,220,130,.8)');
  if (L[1] && !L[1].fake) { const s = R(L[1].t); arc(s, 5 * k, 'rgba(28,14,40,.5)'); arc(s, 2.5 * k, 'rgba(255,194,58,.8)'); tip(s, L[1].a, 'rgba(255,194,58,.8)'); } // 뒤이어 올 공격
  arc(r, (hot ? 15 : 11) * k, 'rgba(24,10,30,.88)'); arc(r, (hot ? 8 : 5.5) * k, hot ? '#ffffff' : '#ffc23a'); tip(r, q.a, hot ? '#ffffff' : '#ffc23a'); c.restore();
}
function render(dt) { if (R3) R3.render(dt); else render2D(dt); }
