'use strict';
/* 캠페인: 줄거리를 따라가는 모드. 이 파일에는 이야기를 굴리는 틀과 프롤로그가 있고, 1장(임진왜란)은 war.js, 막간(봄날)은 spring.js, 2장(사르후)은 sarhu.js 가 이어 붙인다.
   프롤로그의 대사는 바로 아래 TALK 에서, 장면의 순서와 박자는 classroom, erosion, village 에서 고친다. 그림은 scene.js 에 있다.
   이야기 기록(run)은 건드리지 않고 camp 에만 적는다 */
const TALK = {
  lecture: '...해서, 1592년 임진왜란을 시작으로 1636년 병자호란까지. 불과 반세기 남짓한 시간 동안 이 땅의 사람들은 평생이 걸려도 끝나지 않을 전쟁을 겪어야 했어요.',
  bored: '...또 똑같은 이야기. 책 속의 활자들, 시험에 나올 연도들. 나랑은 상관없는 아주 먼 옛날이야기...',
  weight: '이건 이야깃거린데. 아 외울 필요 없어요.',
  live: '한 1580년대쯤? 그 때 젊었던 사람들이 진짜 힘들었을건데.. 직접 살아보면 말이 안나올걸.',
  dream: '...이상한 꿈을 꾼 것 같다. 어떤 사내가 칠판 앞에서... 아니, 칠판이.. 뭐지?',
  hurry: '이봐! 거기 서 있지 말고 당장 창고에서 연장이라도 챙겨! 저기... 저기 바다 건너에서 놈들이 몰려오고있으니까!',
  sickle: '가슴이 왜 이렇게 뛰는 거지. 분명 무서워해야 하는데... 내 손이, 이 낫을 쥐는 감각을 너무나 잘 알고 있어.'
};
const MEMORY = [['2026', 34], ['세계사', 34], ['고등학교', 32], ['나', 44]]; // 차례로 떠올랐다가 재가 되어 흩어지는 것들
/* 종이 울리기 전에 다가가 살펴볼 수 있는 곳: x, y, 닿는 거리, 글 */
const SPOTS = [
  [762, 138, 92, '따뜻한 연기 냄새가 남아 있다. 아직 아무 일도 일어나지 않은 평범한 아침이다.'],
  [214, 588, 104, '녹슨 농기구들이 기대어져 있다. 이걸 싸우는 데 쓰게 될 줄은 몰랐다.'],
  [930, 580, 82, '두레박줄이 아직 젖어 있다. 누군가 방금 물을 길어 갔다.'],
  [1240, 480, 96, '먹다 만 밥이 놓여 있다. 아직 식지 않았다.'],
  [590, 190, 78, '장독 뚜껑이 햇볕에 따뜻하다. 장이 익으려면 몇 달은 더 있어야 한다.'],
  [430, 176, 92, '문이 열려 있다. 불러 보아도 대답이 없다.'],
  [984, 48, 74, '마을 어귀를 지키는 장승이다. 부릅뜬 눈이 길 끝을 보고 있다.'],
  [1246, 100, 92, '마을의 종이다. 급한 일이 생기면 울린다고 했다.'],
  [1010, 812, 84, '바람 한 점 없다. 빨래가 꼼짝도 하지 않는다.']
];
const CHAPTER = [{ name: '임진왜란', year: '1592년, 10대 후반', place: '불타는 읍성', scroll: ['Stage 1. 임진왜란 (1592)', '— 그저 살아남아라.'] }, { name: '사르후 전투', year: '1619년 4월, 30대', place: '심하의 모래벌판', scroll: ['Chapter 2. 사르후 전투 (1619년 4월)', '— 돌아갈 곳이 있는 사람은, 반드시 살아남아야 한다.'] }, { name: '이괄의 난', year: '1624년, 30대 후반', place: '불타는 고향과 안현', scroll: ['Chapter 3. 이괄의 난 (1624)', '— 더 이상 돌아갈 곳은 없다.'] }, { name: '정묘호란', year: '1627년, 40대', place: '눈 덮인 산성', scroll: ['Chapter 4. 정묘호란 (1627)', '— 잃을 것이 없어도, 지켜야 할 것은 남아 있었다.'] }, { name: '병자호란', year: '1636년, 50대', place: '얼어붙은 남한산성', scroll: ['Chapter 5. 병자호란 (1636)', '— 반세기의 세월이, 이 성벽 위에서 끝난다.'] }]; // 캠페인에서 쓰는 전장의 이름표
const tale = S => G.camp ? Object.assign({}, S, CHAPTER[G.stage]) : S;
WEAPONS.nat = { name: '낫', tint: '#e8dabb', type: 'melee', dmg: 9, posture: 4, rate: .33, range: 76, arc: 1.9, use: '', parry: '', skill: { name: '', use: '' }, memo: '' };

/* ───────── 이야기의 소리 ─────────
   room 은 점점 먹먹해지는 교실, far 는 멀리서 들리는 것, echo 는 어둠 속에서 메아리치는 목소리, beds 는 깔리는 소리 */
const Din = {
  wire() {
    const c = Sound.ctx; if (!c) return false; if (this.c === c) return true; this.c = c; this.bed = {};
    const g = v => { const n = c.createGain(); n.gain.value = v; return n; }, lp = (f, t = 'lowpass') => { const n = c.createBiquadFilter(); n.type = t; n.frequency.value = f; return n; }, chain = (...L) => L.reduce((a, b) => (a.connect(b), b));
    this.room = g(1); this.l1 = lp(6000); this.l2 = lp(6000); this.wet = g(.08); this.dry = g(1); chain(this.room, this.l1, this.l2, this.dry, Sound.sfx); chain(this.l2, this.wet, Sound.rev);
    this.far = g(1); const f = lp(620); chain(this.far, f, g(1.2), Sound.sfx); chain(f, g(1.1), Sound.rev);
    this.echo = g(1); const e = lp(1500), d = c.createDelay(1), k = g(.5); d.delayTime.value = .31; chain(this.echo, e, Sound.sfx); chain(e, d, k, d); chain(d, g(.75), Sound.sfx); chain(e, g(.8), Sound.rev);
    this.beds = g(1); this.beds.connect(Sound.sfx); this.war = g(1); this.lw = lp(9000); this.ww = g(1); chain(this.war, this.lw, this.ww, Sound.sfx); chain(this.lw, g(.5), Sound.rev); return true;
  },
  go(f) { if (Sound.on && this.wire()) { Sound.gain = 1; try { f(Sound); } catch (e) { console.error(e); } } }, // 소리가 탈 나도 줄거리는 이어진다
  muffle(k) { if (!this.wire()) return; const t = this.c.currentTime, f = 250 + 5750 * Math.pow(1 - k, 2.4); this.l1.frequency.setTargetAtTime(f, t, .08); this.l2.frequency.setTargetAtTime(f * 1.15, t, .08); this.wet.gain.setTargetAtTime(.08 + .9 * k, t, .1); this.dry.gain.setTargetAtTime(1 - .25 * k, t, .1); },
  /* 전장의 소음이 멀어진다. k 가 1 이면 물속처럼 먹먹하다 */
  fog(k) { if (!this.wire()) return; const t = this.c.currentTime; this.lw.frequency.setTargetAtTime(240 + 8760 * Math.pow(1 - k, 3), t, .5); this.ww.gain.setTargetAtTime(1 - .45 * k, t, .5); },
  /* 멀리서 엉켜 싸우는 소리 한 토막: 쇠, 발소리, 외침 */
  clash(v) { this.go(S => { const q = Math.random(), at = Math.random() * .1; if (q < .5) S.metal(700 + Math.random() * 1500, .1 + Math.random() * .2, .05 * v, 0, at, 3, this.war); else if (q < .72) S.air(900 + Math.random() * 900, 300, .07, .14 * v, { at, bus: this.war }); else if (q < .82) S.tone(110, 42, .3, .3 * v, 'sine', at, 0, .003, this.war); else this.cry(.1 * v, this.war); }); },
  /* 여럿이 함께 지르는 소리. far 면 멀리서 들리는 승전 함성이다 */
  roar(v = 1, far) { this.go(S => { for (let i = 0; i < 7; i++) this.cry((.13 + Math.random() * .1) * v, far ? this.far : this.war, 150 + Math.random() * 190, 1.2 + Math.random() * .9, Math.random() * .35); S.air(420, 900, 1.6, .34 * v, { q: .7, atk: .3, bus: far ? this.far : this.war }); }); },
  /* 거친 숨 */
  breath(at = 0, v = .3) { this.go(S => { S.air(700, 1500, .55, v * .7, { q: 1.4, atk: .3, at }); S.air(1300, 420, .8, v, { q: 1.2, atk: .12, at: at + .75 }); }); },
  /* 날카로운 쇳소리 하나만 길게 남는다 */
  ring() { this.go(S => { S.air(9800, 5200, .03, 1.1, { type: 'highpass' }); S.metal(2093, 2.6, .3, 1, 0, 7); S.metal(3136, 1.7, .12, 1, .01, 5); S.air(9900, 7600, .5, .2, { type: 'highpass', at: .02, wet: .8 }); }); },
  /* 말소리의 한 음절. 뜻은 들리지 않고 사람의 말투만 남는다 */
  say(bus = 'room', v = .3, high = 1) {
    this.go(() => { const c = this.c, t = c.currentTime, o = c.createOscillator(), [a, b] = [[720, 1150], [320, 2100], [520, 1750], [480, 860], [330, 900]][Math.random() * 5 | 0], f = 104 * high * (.88 + Math.random() * .3), n = .08 + Math.random() * .07; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.06, t); o.frequency.linearRampToValueAtTime(f * .94, t + n); const e = Sound._env(t, n, v, .018, 0, this[bus]); for (const [q, z] of [[a, 1], [b, .5]]) { const p = c.createBiquadFilter(), g = c.createGain(); p.type = 'bandpass'; p.frequency.value = q; p.Q.value = 6; g.gain.value = z * 2.2; o.connect(p); p.connect(g); g.connect(e); } o.start(t); o.stop(t + n + .1); });
  },
  chalk() { this.go(S => { const n = 2 + Math.random() * 3 | 0; for (let i = 0; i < n; i++) { const at = i * (.1 + Math.random() * .06); S.air(3400, 2300, .025, .34, { q: 2.5, at, bus: this.room }); S.air(2100, 3100, .07, .07, { q: 4, at: at + .02, bus: this.room }); } }); },
  snap() { this.go(S => { S.air(9600, 3600, .022, 1.5, { type: 'highpass', wet: .9 }); S.metal(2480, .09, .22, .9, 0, 3); S.grit(5200, 1600, .045, .7, { r: 320, hp: 1600, wet: .7 }); S.thump(460, 170, .045, .5); for (const [at, v] of [[.3, .34], [.43, .2], [.52, .12]]) { S.air(4600, 3000, .014, v, { q: 3, at, wet: .7 }); S.tone(1900, 1700, .025, v * .3, 'triangle', at, .8); } }); },
  tick(odd, v) { this.go(S => { S.air(odd ? 2600 : 3300, 1700, .016, .8 * v, { q: 3, wet: .5 }); S.tone(odd ? 1240 : 1560, 900, .035, .3 * v, 'triangle', 0, .7); S.thump(odd ? 210 : 260, 120, .03, .3 * v); }); },
  drum(v = 1) { this.go(S => { S.tone(92, 38, .75, 1.5 * v, 'sine', 0, 0, .004, this.far); S.tone(150, 60, .16, .7 * v, 'triangle', 0, 0, .002, this.far); S.air(420, 110, .16, .9 * v, { type: 'lowpass', bus: this.far }); }); },
  /* 대포. 높은 휘파람은 장난감처럼 들리므로 쓰지 않는다. 떨어질 때는 낮은 바람이 짓누르며 커지고, 맞으면 땅이 울리고 흙이 쏟아지고, 먼 곳에서는 울림만 남는다 */
  shellFall(v = 1, T = .62) { this.go(S => { S.air(620, 210, T, .6 * v, { type: 'lowpass', atk: T * .8, q: .9 }); S.air(340, 170, T, .8 * v, { atk: T * .85, q: 1.1 }); }); },
  shellHit(v = 1) { this.go(S => { S.duck(.35, .7); S.bang(1.15 * v, 104, .8); S.sub(.55 * v, 1.1, 72); for (const [f, g, l, k, at] of [[330, 120, .3, 1.1, 0], [235, 92, .6, 1.15, .012], [170, 74, .9, .7, .03]]) S.thump(f, g, l, k * v, at); S.air(900, 120, .8, 2.6 * v, { type: 'lowpass', wet: .5 }); S.grit(420, 120, .55, .75 * v, { r: 38, q: .6, hp: 110, at: .01 }); S.air(260, 110, 1.8, 1.5 * v, { type: 'lowpass', at: .12, atk: .12, wet: .35 }); S.debris(13, 1.2, .3 * v, .22); }); },
  shellFar(v = 1) { this.go(S => { for (const [at, k] of [[0, 1], [.34, .34]]) { S.tone(58, 25, 1.15, .8 * v * k, 'sine', at, 0, .006, this.far); S.tone(168, 66, .6, 1 * v * k, 'triangle', at, 0, .005, this.far); S.air(340, 110, .95, 3.2 * v * k, { type: 'lowpass', at, bus: this.far }); } }); },
  /* 멀리서 들리는 비명 */
  cry(v = .5, bus = this.far, f = 300 + Math.random() * 230, n = .9 + Math.random() * .7, at = 0) { this.go(() => { const c = this.c, t = c.currentTime + at, o = c.createOscillator(), l = c.createOscillator(), d = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, t); o.frequency.linearRampToValueAtTime(f * 1.3, t + .16); o.frequency.exponentialRampToValueAtTime(f * .6, t + n); l.frequency.value = 6.5; d.gain.value = 14; l.connect(d); d.connect(o.frequency); const e = Sound._env(t, n, v, .09, 0, bus || this.far); for (const [q, z] of [[620, 1.6], [1080, 1.4]]) { const p = c.createBiquadFilter(), g = c.createGain(); p.type = 'bandpass'; p.frequency.value = q; p.Q.value = 5; g.gain.value = z; o.connect(p); p.connect(g); g.connect(e); } o.start(t); l.start(t); o.stop(t + n + .2); l.stop(t + n + .2); }); },
  burn() { this.go(S => { S.air(420, 1500, 1.1, .16, { atk: .35, q: .7, wet: .4 }); for (let i = 0; i < 22; i++) S.air(1500 + Math.random() * 5000, 1200, .008 + Math.random() * .022, .05 + Math.random() * .16, { q: 3, at: Math.random() * 1.3, wet: .2 }); }); },
  bell(v) { this.go(S => { S.metal(698, 1.25, .2 * v, .6, 0, 6); S.metal(1174, .5, .1 * v, .5, .004, 4); S.air(5200, 2600, .018, .5 * v, { wet: .3 }); S.thump(300, 140, .05, .3 * v); }); },
  paper() { this.go(S => { S.air(700, 2600, .95, .16, { atk: .16, q: .7, wet: .15 }); for (let i = 0; i < 11; i++) S.air(2200 + Math.random() * 3800, 1500, .02 + Math.random() * .05, .05 + Math.random() * .1, { q: 1.6, at: i * .085 + Math.random() * .05 }); S.thump(150, 60, .08, .3, 1); }); },
  brush(at = 0) { this.go(S => S.air(1500, 620, .6, .1, { atk: .15, q: 1.6, at })); },
  straw() { this.go(S => { S.air(5200, 1300, .1, .5, { q: .8 }); S.grit(3800, 900, .09, .26, { r: 210, hp: 700 }); S.thump(170, 70, .08, .34); }); },
  bedOf(k) {
    const c = this.c, g = c.createGain(), stop = []; g.gain.value = 0; g.connect(k === 'war' ? this.war : this.beds); const hiss = (z, f, t, q = .7) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = Sound.noise; s.loop = true; s.playbackRate.value = .8 + Math.random() * .3; b.type = t; b.frequency.value = f; b.Q.value = q; a.gain.value = z; s.connect(b); b.connect(a); a.connect(g); s.start(); stop.push(s); }, hum = (z, f, t = 'sine') => { const o = c.createOscillator(), a = c.createGain(); o.type = t; o.frequency.value = f; a.gain.value = z; o.connect(a); a.connect(g); o.start(); stop.push(o); };
    if (k === 'room') { hiss(.5, 260, 'lowpass'); hum(.12, 120); hum(.06, 240); } if (k === 'rain') { hiss(.5, 4200, 'bandpass', .4); hiss(.55, 900, 'bandpass', .5); hiss(.6, 260, 'lowpass'); } if (k === 'dread') { hum(.5, 49); hum(.42, 51.6); hum(.14, 98.7, 'triangle'); hiss(.22, 150, 'lowpass'); } if (k === 'war') { hiss(.9, 210, 'lowpass'); hiss(.4, 620, 'bandpass', .8); hiss(.13, 1900, 'bandpass', .6); hum(.1, 61); } if (k === 'wind') { hiss(.5, 420, 'bandpass', 1.6); hiss(.22, 1100, 'bandpass', 3); } if (k === 'sand') { hiss(.36, 2300, 'bandpass', .5); hiss(.13, 5400, 'highpass'); hiss(.5, 340, 'bandpass', 1.1); } if (k === 'hush') { hum(.35, 3110); hum(.2, 4180); hum(1.6, 62); }
    return { g, stop };
  },
  lay(k, v, T = 1) { if (!Sound.on && !this.bed || !this.wire()) return; if (!this.bed[k]) { if (!v) return; this.bed[k] = this.bedOf(k); } this.bed[k].g.gain.setTargetAtTime(v, this.c.currentTime, T / 3); },
  hold(on) { if (!this.beds) return; const t = this.c.currentTime; for (const g of [this.beds, this.war]) g.gain.setTargetAtTime(on ? 0 : 1, t, .04); },
  hush() { if (!this.bed) return; const t = this.c.currentTime; for (const k in this.bed) { const b = this.bed[k]; b.g.gain.setTargetAtTime(0, t, .12); for (const s of b.stop) s.stop(t + .8); } this.bed = {}; this.muffle(0); this.fog(0); this.hold(false); }
};

const Story = (() => {
  const V = {}, WHO = { sir: { name: '장근쌤', col: '#cfe4ee' }, me: { name: '', col: '#f4e7cb' }, elder: { name: '마을 어른', col: '#f3c98f', high: 1.22 }, note: { name: '', col: '#e9dfcf' } }; // 주인공은 이름이 없다. note 는 살펴본 곳의 글
  let run = null, wait = 0, until = null, tw = [], line = null, gone = null, cap = null, board = null, at = 0, mark = 0, mus = 0, back = 'story', ready = false, beat = 0, town = null, talkT = 0;
  const blank = () => Object.assign(V, { show: '', paint: null, grayed: null, fleck: '', t: 0, was: undefined, cx: 230, cy: 129, zoom: 1, ab: 0, jolt: 0, grey: 0, vig: 0, muf: 0, fog: 0, mouth: 0, arm: 0, still: 0, stillT: 0, mum: 0, bit: null, light: 0, earth: 0, swap: 0, slump: 0, rain: 0, red: 0, words: [], black: 0, white: 0, bars: 0, tick: 0, drum: 0, war: 0 }); blank();

  /* ───────── 진행 ─────────
     장면은 제너레이터다. yield 숫자는 그만큼 쉬고, yield 함수는 참이 될 때까지 기다린다 */
  const to = (o, k, v, T) => { tw = tw.filter(q => q.o !== o || q.k !== k); tw.push({ o, k, a: o[k], v, t: 0, T }); };
  function step(dt) {
    V.t += dt; tw = tw.filter(q => { q.t += dt; const u = Math.min(1, q.t / q.T); q.o[q.k] = q.a + (q.v - q.a) * u * u * (3 - 2 * u); return u < 1; }); V.jolt *= Math.exp(-dt * 9); V.ab *= Math.exp(-dt * 4); if (cap && (cap.t += dt) > cap.T) cap = null; if (board) board.t += dt; if (gone && (gone.off += dt) > .3) gone = null;
    if (V.show === 'class') Din.muffle(V.muf); speak(dt); if (line && line.free && line.end) { gone = line; gone.off = 0; line = null; mutT = mut.length ? mut[0][2] : 0; } if (!line && mut.length && (mutT -= dt) <= 0) { const [who, s] = mut.shift(); line = { who, s, t: 0, n: 0, hold: 1.8 + s.length * .03, free: 1, low: 1 }; } clockwork(dt); scroll(dt); if (V.show && chores.length) { const t = performance.now(); while (chores.length && performance.now() - t < 3) if (chores[0]()) chores.shift(); } if (!run) return; try { on(dt); } catch (e) { console.error(e); trip(); }
  }
  /* 줄거리가 탈 나면 멈춰 서지 않고 그 자리(mark)에서 다시 시작한다. 같은 자리에서 또 탈 나면 다음 장면으로 넘긴다 */
  let tripped = ''; function trip() { if (G.duel) return Duel.open(); const k = at + '/' + mark; if (k !== tripped) { tripped = k; begin(at, mark); } else if (after(at) > 0) begin(after(at), 0); else won(); }
  function on(dt) {
    if (until) { if (!until(dt)) return; until = null; } else if ((wait -= dt) > 0) return;
    for (let i = 0; i < 60 && run; i++) { const me = run, r = run.next(); if (run !== me) return; if (r.done) { run = null; return; } const v = r.value; if (typeof v === 'function') { if (v(0)) continue; until = v; return; } if (v > 0) { wait = v; return; } }
  }
  /* 대사 한 줄. 스스로 넘어가고, 누르면 앞당긴다. voice 면 어둠 속에서 울리고, on 은 말하는 이의 몸이다 */
  const CPS = 16;
  function* say(who, s, o = {}) { const q = line = Object.assign({ who, s, t: 0, n: 0, hold: 1.4 + s.length * .018 }, o); yield () => q.end; gone = q; q.off = 0; if (line === q) line = null; yield o.after ?? .35; }
  /* 싸우면서 하는 혼잣말. 싸움을 막지 않고 화면 아래쪽에 차례로 뜬다 */
  let mut = [], mutT = 0; const mutter = (who, s, gap = .8) => { if (!mut.length) mutT = gap; mut.push([who, s, gap]); }, hushed = () => { mut = []; if (line && line.low) { gone = line; gone.off = 0; line = null; } };
  function speak(dt) {
    talkT -= dt; const q = line; if (V.mum && (mumT -= dt) <= 0) { mumT = rnd() < .12 ? .45 : .11 + rnd(.12); V.mouth = mumT > .4 ? 0 : 1 + (rnd(2) | 0); if (V.mouth) Din.say('room', 1); } if (!q) { if (!V.mum) V.mouth = 0; return; } // 내가 딴생각을 하는 동안에도 선생님의 입은 움직인다
    q.t += dt; const L = q.s.length, n = Math.min(L, Math.floor((q.t - .12) * CPS)), high = WHO[q.who].high; if (q.t > L / CPS + .12 + q.hold) q.end = true;
    if (n < L && n > q.n) { const ch = q.s[n - 1]; if (q.who === 'sir') { if (talkT <= 0 && /[가-힣0-9]/.test(ch)) { talkT = .085; V.mouth = 1 + (rnd(2) | 0); Din.say(q.voice ? 'echo' : 'room', q.voice ? .7 : .85); } else if (!V.mum && !/[가-힣0-9]/.test(ch)) V.mouth = 0; } else if (talkT <= 0) { talkT = high ? .1 : .16; if (high) Din.say('room', 1.1, high); else Din.go(S => S.air(620, 340, .05, .05, { type: 'lowpass' })); } } if (q.cue && n >= q.cue[0]) { q.cue[1](); q.cue = null; } if (n >= L && !V.mum) V.mouth = 0; q.n = Math.max(q.n, n);
  }
  /* 초침, 북, 가슴의 고동, 멀리서 싸우는 소리처럼 되풀이되는 것 */
  let mumT = 0, tickT = 0, tock = 0, drumT = 0, beatT = 0, chalkT = 0, warT = 0;
  function clockwork(dt) {
    if (V.tick > .02 && (tickT -= dt) <= 0) { tickT = 1; Din.tick(tock ^= 1, V.tick); } if (V.drum > .02 && (drumT -= dt) <= 0) { drumT = V.drum > .9 ? 1.15 : 1.5; Din.drum(V.drum); V.jolt = Math.max(V.jolt, .0022 * V.drum); if (G.scene) shake(3 * V.drum); }
    if (V.war > .02 && (warT -= dt) <= 0) { warT = rnd(.07, .3) / Math.max(.35, V.war); Din.clash(V.war); }
    if (beat > 0 && (beatT -= dt) <= 0) { beatT = beat; Sound.pitch = 1; Sound.play('beat'); } if (V.arm === 1 && !V.still && (chalkT -= dt) <= 0) { chalkT = 1.1 + rnd(1.6); Din.chalk(); }
    if (V.bit) { const b = V.bit; b.vy += dt * 260; b.y += b.vy * dt; b.x += b.vx * dt; if (b.y > Scene.SIR.y) { b.y = Scene.SIR.y; b.vy *= -.4; b.vx *= .6; } } for (const q of V.words) { const was = q.t; q.t += dt; if (was < q.on && q.t >= q.on) Din.burn(); }
  }

  /* ───────── 족자 ─────────
     화면 중상단에서 좌우로 펼쳐지며 할 일을 알린다. 싸움을 멈추지 않는다. 뒤에 온 것이 있으면 앞의 것은 일찍 말린다 */
  let note = null, notes = [];
  const post = (a, b = '', T = 4.2) => { notes.push({ a, b, T, t: 0 }); }, posting = () => !!note || notes.length > 0, furl = () => { notes = []; if (note && note.t < 1.4 + note.T) note.t = 1.4 + note.T; }; // furl 은 펼쳐 둔 족자를 만다
  function scroll(dt) {
    const s = $('scroll'); if (!note) { if (!notes.length) return; note = notes.shift(); $('scA').textContent = note.a; $('scB').textContent = note.b; s.hidden = false; void s.offsetWidth; s.classList.add('in', 'open'); Din.paper(); return; }
    const was = note.t, hit = x => was < x && note.t >= x; note.t += dt; if (notes.length && note.t > 2.8 && note.t < 1.4 + note.T) note.t = 1.4 + note.T;
    if (hit(.6)) { $('scA').classList.add('on'); Din.brush(); } if (hit(1)) $('scB').classList.add('on'); if (note.t >= 1.4 + note.T) s.classList.remove('open'); if (note.t > note.T + 2.1) s.classList.remove('in'); if (note.t > note.T + 2.5) { shut(); note = null; }
  }
  const shut = () => { const s = $('scroll'); s.className = ''; s.hidden = true; $('scA').className = $('scB').className = ''; };

  /* ───────── 1. 교실 ───────── */
  function* classroom() {
    blank(); Object.assign(V, { show: 'class', black: 1, bars: 1, grey: .3, vig: .08 }); Din.lay('room', .1, 1); yield () => ready;
    to(V, 'black', 0, 2.4); yield .9; V.arm = 1; cap = { s: '2026년, 어느 나른한 오후', t: 0, T: 4.2 }; yield 2;
    to(V, 'muf', .66, 9.5); to(V, 'vig', .4, 10); to(V, 'grey', .55, 9); yield* say('sir', TALK.lecture);
    V.arm = 0; V.mum = 1; to(V, 'muf', 1, 5); to(V, 'vig', .66, 7); to(V, 'grey', 1, 6); to(V, 'fog', 96, 8); to(V, 'cy', 151, 6); to(V, 'zoom', .9, 7); yield 1.7;
    yield* say('me', TALK.bored); to(V, 'fog', 168, 5); yield .6;
    V.mum = 0; V.still = 1; V.stillT = V.t; Din.lay('room', 0, .4); yield 1.5; // 정적
    Din.snap(); V.arm = 2; V.bit = { x: Scene.SIR.x - 18, y: Scene.SIR.y - 46, vx: -16, vy: -40 }; V.jolt = .006; V.ab = 2.4; yield .55;
    to(V, 'black', 1, .3); yield 1.1; yield* say('sir', TALK.weight, { voice: 1, after: .8 }); yield* say('sir', TALK.live, { voice: 1, after: 1 });
  }

  /* ───────── 2. 기억의 침식 ─────────
     네 낱말이 차례로 떠올랐다가 재가 된다. 마지막 하나만은 북이 잦아든 고요 속에서 더 오래 머문다 */
  function* erosion() {
    Din.muffle(0); Object.assign(V, { show: 'dream', t: 0, was: undefined, cx: Scene.ME.x, cy: Scene.ME.y - 34, zoom: .84, vig: .2, grey: 0, black: 0, still: 0, bit: null, light: 0, bars: 1, tick: 1 }); Scene.ash.length = 0; tickT = 0;
    yield 2.1; to(V, 'light', 190, 4.5); yield 1.6; Din.lay('rain', .2, 2.4); to(V, 'rain', 1, 2.6); to(V, 'tick', 0, 6); to(V, 'earth', 1, 9.5); to(V, 'zoom', .74, 12);
    for (const [i, [s, px]] of MEMORY.entries()) {
      const last = i === MEMORY.length - 1; V.words = V.words.filter(q => q.t < q.T); V.words.push({ s, px, t: 0, on: last ? 1.8 : 1.05, T: last ? 3.8 : 2.6 });
      if (i === 1) { V.slump = 1; to(V, 'swap', 1, 6.2); Din.lay('rain', 0, 4.5); to(V, 'rain', 0, 5); Din.lay('dread', .16, 5); } if (i === 2) { V.drum = .45; drumT = 0; to(V, 'drum', 1, 2); to(V, 'red', .85, 6); }
      if (last) { to(V, 'drum', .16, .8); Din.lay('dread', .05, 1); yield 2; Din.cry(.3); to(V, 'drum', 1, 1.2); Din.lay('dread', .16, 1); yield 1; Din.cry(.5); yield .6; } else yield 2.3;
    }
    Din.cry(.6); V.slump = 0; yield 1; to(V, 'white', 1, 1.4); to(V, 'drum', 0, 1); Din.lay('dread', 0, 1.2); yield .5; Din.cry(.35); yield 1.3; V.drum = 0;
  }

  /* ───────── 이야기 무대 ─────────
     G.scene 에 얹는다. fight 를 켜면 싸움 엔진이 그대로 돌고, 끄면 주인공의 몸놀림만 남는다.
     hold 조작을 막는다, eye 눈길 {x, y, k 끌리는 정도, f 빠르기}, look 과 pose 주인공의 차림과 자세, pace 걸음(0.4 면 느리고 구르지 못한다)
     red 붉은 하늘, mix 낮과 저녁을 섞는 정도(없으면 red), vig 좁아지는 가장자리, grey 흑백, inv 반전
     cast 무대가 스스로 그리는 것, folk 길을 찾아 걷는 사람, objs 베이는 것, spots 살펴보거나 만질 곳, war 싸우는 장면이라 몸이 저절로 낫지 않는다 */
  function put(o, x, y) {
    town = Object.assign({ env: Object.assign({}, Pix.ENV[o.day], { amb: Pix.ENV[o.day].amb.slice(), tint: Pix.ENV[o.day].tint.slice() }), red: 0, hold: true, look: Scene.LOOK.hemp, pose: null, eye: null, face: null, zoom: 1, vig: 0, grey: 0, inv: 0, walked: 0, rolled: 0, bell: 0, bellT: 0, swing: 0, goal: null, objs: [], cast: [], folk: [], spots: [], far() {} }, o);
    field(o.w, o.h); G.scene = town; G.stage = town.stage || 0; G.room = 0; clean(); Object.assign(P, { x, y, vx: 0, vy: 0 }); G.cam.x = x; G.cam.y = y; G.mode = 'play'; UI.show(null); $('skipBtn').hidden = true; return town;
  }
  /* 싸움의 찌꺼기를 걷는다. 하던 동작도 멈춘다 */
  function clean() { Object.assign(G, { foes: [], shots: [], zones: [], fx: [], items: [], fires: [], says: [], wave: 0, cold: 0, gim: null, boss: null, clear: 0, intro: 0, over: 0, slow: 0, freeze: 0, skill: null, shake: 0 }); calmDown(); }
  function calmDown() { Object.assign(P, { act: null, chg: null, heft: null, pend: null, stance: 0, z: 0, look: '', draw: 0, dodgeT: 0, parryT: 0, atkCd: 0, vx: 0, vy: 0, prime: 0, inv: 0, hurt: 0, rolls: 0 }); input.buf = 0; G.zones = []; G.shots = []; G.skill = null; G.slow = G.freeze = 0; }
  /* 싸움을 켜고 끈다. 켜면 체력과 무기 칸이 보인다 */
  function fight(on = true) { const s = town; s.fight = on; s.hold = !on; document.body.classList.toggle('war', on); calmDown(); s.halt = null; s.still = false; $('shout').classList.remove('on'); if (!on && P.dead) { P.dead = false; P.hp = Math.max(1, P.s.hpMax * .3); G.over = 0; } /* 마지막 적과 함께 쓰러졌으면 살아남은 것으로 친다 */ if (!on) return hushed(); s.eye = s.pose = s.face = null; s.war = true; UI.slots(); $('vitals').classList.toggle('bare', curW() === 'nat'); }

  /* ───────── 길찾기 ─────────
     A*. 40 간격의 칸에서 막힌 자리를 돌아가는 길을 찾고, 훤히 보이는 칸까지는 곧게 줄인다 */
  const CELL = 40, EDGE_M = 340;
  function route(a, b, r = 13, inside) { // inside 면 싸움터 밖으로는 돌아가지 않는다
    if (clearWay(a, b, r)) return Object.assign([{ x: b.x, y: b.y }], { ok: true }); // 훤히 트였으면 찾을 것도 없다
    const m = EDGE_M, nx = Math.ceil((W + m * 2) / CELL), ny = Math.ceil((H + m * 2) / CELL), ix = x => clamp((x + m) / CELL | 0, 0, nx - 1), iy = y => clamp((y + m) / CELL | 0, 0, ny - 1), X = i => (i % nx + .5) * CELL - m, Y = i => ((i / nx | 0) + .5) * CELL - m, wall = new Uint8Array(nx * ny);
    for (const c of G.covers) { const q = c.r * .8 + r + 3; for (let v = iy(c.y - q); v <= iy(c.y + q); v++) for (let u = ix(c.x - q); u <= ix(c.x + q); u++) { const i = v * nx + u; if (Math.hypot(X(i) - c.x, Y(i) - c.y) < q) wall[i] = 1; } }
    if (inside) for (let i = 0; i < nx * ny; i++) if (X(i) < r + 8 || X(i) > W - r - 8 || Y(i) < r + 20 || Y(i) > H - r - 8) wall[i] = 1; const S = iy(a.y) * nx + ix(a.x), E = iy(b.y) * nx + ix(b.x); wall[S] = wall[E] = 0; const g = new Float32Array(nx * ny).fill(1e9), from = new Int32Array(nx * ny).fill(-1), done = new Uint8Array(nx * ny), open = [S], far = i => Math.hypot(i % nx - E % nx, (i / nx | 0) - (E / nx | 0)); g[S] = 0; let best = S;
    while (open.length) {
      let k = 0, f = 1e9; for (let i = 0; i < open.length; i++) { const q = g[open[i]] + far(open[i]); if (q < f) { f = q; k = i; } } const i = open[k]; open[k] = open[open.length - 1]; open.pop(); if (done[i]) continue; done[i] = 1; if (far(i) < far(best)) best = i; if (i === E) break;
      const x = i % nx, y = i / nx | 0; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { if (!u && !v || x + u < 0 || y + v < 0 || x + u >= nx || y + v >= ny) continue; const j = i + v * nx + u; if (wall[j] || done[j] || u && v && (wall[i + u] || wall[i + v * nx])) continue; const q = g[i] + (u && v ? 1.414 : 1); if (q < g[j]) { g[j] = q; from[j] = i; open.push(j); } }
    }
    const out = [{ x: b.x, y: b.y }]; for (let i = from[best]; i >= 0 && i !== S; i = from[i]) out.unshift({ x: X(i), y: Y(i) }); out.ok = best === E; return out; // ok 는 끝까지 이어진 길인지
  }
  const clearWay = (a, b, r = 13) => { const l = dist(a, b) || 1, u = (b.x - a.x) / l, v = (b.y - a.y) / l; return !G.covers.some(c => { const t = clamp((c.x - a.x) * u + (c.y - a.y) * v, 0, l); return Math.hypot(a.x + u * t - c.x, a.y + v * t - c.y) < c.r * .8 + r; }); };
  /* 한 사람을 goal() 까지 걷게 한다. 한동안 제자리걸음이면 잠깐 옅어졌다가 주인공 곁에서 다시 나타난다 */
  function stroll(e, dt) {
    e.ph += dt * (e.run ? 13 * clamp((e.spd || 340) / 190, .55, 1) : 5); if (e.fade > 0) { const was = e.fade; e.fade -= dt; e.al = Math.min(1, Math.abs(e.fade - .3) / .3); if (was > .3 && e.fade <= .3) beside(e); if (e.fade <= 0) e.al = undefined; return; }
    if (!e.goal) { e.run = false; if (!e.stay) e.ang = angTo(e, P); return; } const g = e.goal(), r = e.r || 13; let near = g.r; for (const c of G.covers) { const m = r + c.r * .8, z = dist(c, g); if (z < m) near = Math.max(near, m - z + 14); } /* 갈 자리가 바위에 묻혀 있으면 그 곁까지만 간다 */ e.run = dist(e, g) > near; if (!e.run) { e.goal = e.path = null; if (!e.stay) e.ang = angTo(e, P); if (e.done) e.done(); return; }
    if (!e.path || (e.think -= dt) <= 0) { e.think = .5; e.path = route(e, g, r); } while (e.path.length > 1 && dist(e, e.path[0]) < 24) e.path.shift(); for (let i = Math.min(9, e.path.length - 1); i > 0; i--) if (clearWay(e, e.path[i], r)) { e.path.splice(0, i); break; }
    const q = angTo(e, e.path[0]), v = (e.spd || 340) * dt; e.ang += angDiff(q, e.ang) * Math.min(1, dt * 14); e.x += Math.cos(q) * v; e.y += Math.sin(q) * v; for (const c of G.covers) { const z = dist(e, c), m = r + c.r * .8; if (z < m && z > 0) { e.x = c.x + (e.x - c.x) / z * m; e.y = c.y + (e.y - c.y) / z * m; } }
    if ((e.st = (e.st || 0) - dt) <= 0) { e.st = .19 * clamp(200 / (e.spd || 340), 1, 2.1); World.dust(e.x, e.y, 2, 46); if (dist(e, P) < 620) Sound.play('step'); }
    if ((e.look4 = (e.look4 || 0) + dt) > 1.1) { if (e.wx !== undefined && Math.hypot(e.x - e.wx, e.y - e.wy) < 60) e.fade = .6; e.wx = e.x; e.wy = e.y; e.look4 = 0; }
  }
  function beside(e) { const a0 = e.goal ? angTo(P, e.goal()) : 0; for (let i = 0; i < 24; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .5, d = i < 12 ? 86 : 130, q = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d }; if (q.x > 10 && q.y > 10 && q.x < W - 10 && q.y < H - 10 && !G.covers.some(c => dist(c, q) < c.r * .8 + 18)) { Object.assign(e, q); break; } } e.path = null; e.wx = undefined; e.look4 = 0; }

  /* ───────── 3. 1592년의 마을 ───────── */
  const GATE = { x: 1064, y: 40 }, BELL = { x: 1246, y: 70 }, STUMP = { x: 372, y: 640 }, SHEAF = [[520, 690], [592, 640], [650, 716]], HOUSE = [[430, 150, 0, 1], [762, 112, 1, 0], [1476, 214, 2, 1]], BARN = [214, 560];
  /* 마을을 둘러싼 나무 */
  const grove = (L = ['#6f9a58', '#5b8a63', '#86a85a', '#4f8068']) => { const T = []; for (let i = 0; i < 26; i++) { const x = -190 + i * 78 + hash(i, 1) * 40; if (Math.abs(x - 1064) > 96) T.push([i, L[i % 4], .95 + hash(i, 2) * .4, x, -170 + hash(i, 3) * 92]); } for (let i = 0; i < 14; i++) T.push([i, L[(i + 1) % 4], 1 + hash(i, 4) * .3, i % 2 ? -150 + hash(i, 5) * 90 : 1560 + hash(i, 5) * 110, 30 + i * 74]); return T; };
  /* 교실과 침식이 흐르는 동안 마을을 조금씩 그려 둔다. 참을 줄 때까지 부른다 */
  let chores = []; const early = () => { const S = Scene, once = f => () => { f(); return true; }; chores = [Pix.landAhead('yard', S.soil()), Pix.backAhead(6), Pix.backAhead(7), ...HOUSE.map(([, , s, o]) => once(() => S.cottage(s, o))), ...[() => S.barn(), () => S.well(), () => S.laundry(), () => S.crocks(0), () => S.crocks(1), () => S.dais(), () => S.guard(0), () => S.guard(1), () => S.belfry(0), () => Pix.tree(24, '#6f9a58', '#7a5244', 1.35)].map(once), ...grove().map(([i, leaf, k]) => once(() => Pix.tree(i % 5 + 20, leaf, '#7a5244', k)))]; };
  /* o 로 다시 찾은 마을을 꾸민다. spring 이면 평상과 큰 나무 자리를 장터로 비우고, leaf 는 나무 빛깔, extra(add) 와 walls(wall) 는 더 놓을 것 */
  function raise(o = {}) {
    const S = Scene; if (!P) makePlayer(); put(Object.assign({ id: 'village', day: 6, dusk: 7, ground: S.yard, far: (k, hz) => S.far(k, hz, town), sickle: true, veil: true }, o), o.x ?? 760, o.y ?? 430); const sp = o.spring; P.bare = true; P.ang = 0;
    const wreck = o.open; /* 3장의 싸움터: 가운데를 넓게 비운다. 집과 종만 남는다 */ town.objs = wreck ? [] : SHEAF.map(([x, y], i) => ({ x, y: y - 6, r: 24, i, hit(a) { if (P.bare) return; this.gone = 1; this.row.y -= 46; Din.straw(); for (let n = 0; n < 26; n++) { const q = a + rnd(-1, 1), v = rnd(40, 240); World.bit(this.x + rnd(-10, 10), this.y, rnd(16, 52), Math.cos(q) * v, Math.sin(q) * v, rnd(60, 260), ['#f6e2a0', '#d6b06a', '#a87a48'][n % 3], rnd(.5, 1.1), 1 + n % 2, 460); } } }));
    town.dress = add => {
      for (const [x, y, s, o] of HOUSE) add(S.cottage(s, o), x, y); if (!wreck) { add(S.barn(), ...BARN); add(S.well(), 930, 566); add(S.laundry(), 1010, 800); add(S.crocks(0), 590, 178); add(S.crocks(1), 1290, 262); add(S.stump(), STUMP.x, STUMP.y); } if (!sp) add(S.dais(), 1240, 470); add(S.guard(0), 984, 24); add(S.guard(1), 1140, 30); add(null, BELL.x, BELL.y, { pic: () => S.belfry(Math.round(town.swing)) });
      for (const [x, y] of [[590, 128], [258, 130], [1500, 440], [1480, 800], [60, 330]]) if (!wreck && (!sp || x < 1400)) add(S.lowWall(x % 5), x, y); for (let i = 0; i < 3; i++) add(Pix.sotdae(i), 916 - i * 34, 6 + i % 2 * 12);
      for (const [i, leaf, k, x, y] of grove(town.leaf)) add(Pix.tree(i % 5 + 20, leaf, '#7a5244', k), x, y); if (!sp) add(Pix.tree(24, '#6f9a58', '#7a5244', 1.35), 1330, 440, { tall: 1 }); if (town.extra) town.extra(add);
      for (let i = 0; i < 60; i++) { const x = hash(i, 6) * (W + 200) - 100, y = hash(i, 7) * (H + 120) - 20; if (y > 60 && !(x > 40 && x < 700 && y > 420) && !(x > 640 && x < 1160 && y > 240 && y < 640)) add(Pix.tuft(i % 7, i % 3 ? '#75a062' : '#b9d684'), x, y, { sway: 0 }); }
    };
    const wall = (x, y, n, gap, r) => { for (let i = 0; i < n; i++) G.covers.push({ x: x + (i - (n - 1) / 2) * gap, y, r }); }; G.covers = []; for (const [x, y] of HOUSE) wall(x, y - 34, 4, 62, 56); if (!wreck) { wall(BARN[0], BARN[1] - 34, 4, 62, 56); wall(930, 552, 1, 0, 44); wall(STUMP.x, STUMP.y - 12, 1, 0, 24); wall(590, 166, 1, 0, 44); wall(1290, 250, 1, 0, 44); } if (!sp) wall(1240, 452, 2, 60, 40); wall(BELL.x, BELL.y - 8, 2, 104, 18); if (!sp) wall(1330, 432, 1, 0, 30); wall(984, 20, 1, 0, 18); wall(1140, 26, 1, 0, 18); for (const [x, y] of [[590, 122], [258, 124], [1500, 434], [1480, 794], [60, 324]]) if (!wreck && (!sp || x < 1400)) wall(x, y - 6, 3, 66, 26); if (o.walls) o.walls(wall);
    town.cast.push({ y: STUMP.y + 1, draw(k) { if (!town.sickle) return; const w = Pix.weapon('nat', 2.2, 1, -1), X = Math.round(k.px(STUMP.x)) + 3, Y = Math.round(k.py(STUMP.y)) - 24; if (town.goal) { glow(k.c, w, X - w.c, Y - w.c, k.T); k.lights.push({ x: STUMP.x, y: STUMP.y, h: 24, r: 130, c: [.5, 1, .84], i: 1.1 }); } k.c.drawImage(w.img, X - w.c, Y - w.c); } });
    for (const o of town.objs) town.cast.push(o.row = { y: o.y + 6, draw(k) { const s = Scene.sheaf(o.i, o.gone ? 1 : 0), X = Math.round(k.px(o.x)), Y = Math.round(k.py(o.y + 6)); k.c.fillStyle = 'rgba(20,8,34,.28)'; for (let v = -3; v < 4; v++) k.c.fillRect(X - 13 + Math.abs(v) * 2, Y + v, 34 - Math.abs(v) * 4, 1); k.c.drawImage(s.img, X - s.ox, Y - s.oy); } }); // 베인 볏단은 사람 뒤로 물러나 발밑에 깔린다
    for (const [x, y] of HOUSE) for (const [u, v, w, h] of [[-46, 84, 8, 26], [4, 104, 11, 34], [52, 80, 8, 22]]) town.cast.push({ y: y + 1, draw(k) { const f = clamp((town.red - .6) / .4, 0, 1); if (f <= 0) return; k.flame(Math.round(k.px(x + u)), Math.round(k.py(y, v)), w, h * f, u + x); if (u === 4) k.lights.push({ x, y, h: 90, r: 280, c: [1, .48, .2], i: f + Math.sin(k.T * 13 + x) * .08 }); } }); // 지붕에 옮겨붙은 불
    return town;
  }
  const hash = Pix.hash;
  /* 건드릴 것을 두르는 옥빛 */
  const glow = (c, o, x, y, T) => { if (!o.jade) { const n = o.jade = Pix.mk(o.img.width + 4, o.img.height + 4), g = n.getContext('2d'); for (let u = -2; u <= 2; u++) for (let v = -2; v <= 2; v++) if (Math.abs(u) + Math.abs(v) < 4) g.drawImage(o.white || o.img, 2 + u, 2 + v); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#6ff0c0'; g.fillRect(0, 0, n.width, n.height); } c.globalAlpha = .7 + .3 * Math.sin(T * 5); c.drawImage(o.jade, x - 2, y - 2); c.globalAlpha = 1; };
  /* 앞사람의 뒤를 따라붙는다. 가까우면 걸음을 늦춰 같은 빠르기로 걷고, 막히면 돌아간다 */
  function tail(s, dt) {
    const e = s.lead, d = dist(P, e), n = e.look ? clamp((d - 50) / 30, 0, 1) : d > e.r ? 1 : 0; if (n < .05) return; let t = e; if (!clearWay(P, e)) { if (!s.way || (s.wayT -= dt) <= 0) { s.way = route(P, e, 13, true); s.wayT = .4; } while (s.way.length > 1 && dist(P, s.way[0]) < 26) s.way.shift(); t = s.way[0]; } else s.way = null;
    const q = angTo(P, t); input.x = Math.cos(q) * n; input.y = Math.sin(q) * n; s.face = q;
  }
  /* 싸움이 없을 때의 한 걸음. 싸움 엔진에서 주인공의 몸놀림만 빌린다 */
  function play(dt) {
    const s = town; if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 34); if (G.freeze > 0) { G.freeze -= dt; return; } if (G.skill && G.skill.auto) { runSkill(dt); tickFx(dt); air(dt); return step(dt); } /* 이야기가 대신 쓰는 필살기(war.js 의 unleash) */ const x = input.x, y = input.y, a = P.x, b = P.y; if (P.rollT > (s.spun || 0)) s.rolled++; s.spun = P.rollT;
    if (s.hold) { input.x = input.y = 0; if (s.lead) tail(s, dt); } if (s.hold || P.bare) { input.attack = input.guard = false; input.buf = 0; } updatePlayer(dt); input.x = x; input.y = y; s.walked += Math.hypot(P.x - a, P.y - b); s.spun = Math.min(s.spun, P.rollT); if (s.hold && s.face !== null) P.ang = s.face; if (!s.war) { P.hp = P.s.hpMax; P.will = 0; } tickFx(dt * (s.slowmo ?? 1));
    let near = null, d = 1e9; for (const q of s.spots) { q.rest = Math.max(0, (q.rest || 0) - dt); const z = dist(q, P); if (!s.hold && !q.rest && z < q.r && z < d) { d = z; near = q; } } s.near = near; air(dt); step(dt);
  }
  /* 싸우는 동안의 한 걸음. 싸움은 game.js 가 하고 여기서는 이야기만 굴린다 */
  function tick(dt) { town.near = null; air(dt); step(dt); }
  function air(dt) {
    const s = town, E = Pix.ENV[s.day], D = Pix.ENV[s.dusk], u = s.mix ?? s.red; for (let i = 0; i < 3; i++) { s.env.amb[i] = E.amb[i] + (D.amb[i] - E.amb[i]) * u; s.env.tint[i] = E.tint[i] + (D.tint[i] - E.tint[i]) * u; }
    if (s.red > .3 && !s.still && Math.random() < dt * 16 * s.red) World.bit(P.x + rnd(-620, 620), P.y + rnd(-420, 420), rnd(160, 420), rnd(-30, 10), rnd(-10, 10), rnd(-40, -10), ['#ffb05e', '#ff6a4a', '#5d4450', '#8a7480'][rnd(4) | 0], rnd(1.6, 3), rnd() < .2 ? 2 : 1, 12);
    if (s.bell > 0 && (s.bellT -= dt) <= 0) { s.bellT = .4; s.bell--; s.side = -(s.side || 1); s.swing = 2 * s.side; Din.bell(s.loud); } s.swing *= Math.exp(-dt * 3); for (const e of s.folk) stroll(e, dt); if (s.tick) s.tick(dt * (s.slowmo ?? 1)); if (s.warm && s.warm.length) { const t = performance.now(), lim = V.black > .9 ? 10 : 3; while (s.warm.length && performance.now() - t < lim) s.warm.pop()(); }
  }
  /* 무대에 사람을 세운다. w 를 주면 무기를 든다 */
  function person(look, x, y, o) { const e = Object.assign({ x, y, r: 13, ang: 1.6, ph: rnd(6), look, goal: null, draw(k, e, dt) { if (e.al < 1) k.c.globalAlpha = e.al; /* 흐린 사람은 든 무기도 함께 흐리다 */ k.actor(e, e.look, e.w || null, e.x, e.y, Object.assign({ ang: e.ang, dt, k: 13, off: .5, lift: .4, pose: e.run ? 'run' : 'idle', i: e.ph, alpha: e.al }, e.pose)); k.c.globalAlpha = 1; } }, o); town.folk.push(e); town.cast.push(e); return e; }
  const hint = (s, t = 99) => UI.hint(s, t), quiet = () => $('hint').classList.remove('on');
  function* village() {
    blank(); raise(); Object.assign(V, { white: 1, bars: 1 }); const T = input.touch, s = town, key = T ? '회피 단추' : 'E';
    s.eye = { x: 900, y: -260, k: 1, f: 99 }; s.face = .3; Din.lay('hush', .02, 2); to(V, 'white', 0, 2.6); yield 3.2; Sound.fade = 2.6; Sound.music = 7; /* 평화로운 마을. 종이 울릴 때 뚝 끊긴다 */ s.eye.f = 5; to(s.eye, 'k', 0, 3); yield 2.4; // 하늘에서 주인공에게로
    s.face = Math.PI - .3; yield 1; s.face = .3; yield .9; to(V, 'bars', 0, 1); s.hold = false; hint(T ? '왼쪽을 밀어 걷는다' : 'WASD로 걷는다. 몸은 마우스가 있는 쪽을 본다');
    yield* say('me', TALK.dream); yield dt => (s.wait = (s.wait || 0) + dt) > 14 || s.walked > 420;
    if (!s.rolled) { let n = 0; hint(T ? '회피 단추로 구른다. 연달아 두 번까지 된다' : 'E 나 스페이스로 구른다. 연달아 두 번까지 된다'); yield dt => s.rolled > 0 || (n += dt) > 12; yield .9; }
    // 종이 울리기 전까지 마을을 둘러본다. 세 곳쯤 보면 넉넉하고, 서두르지 않아도 저절로 넘어간다
    s.spots = SPOTS.map(([x, y, r, t]) => ({ x, y, r, s: t, label: '살펴본다' })); hint(`마을을 둘러본다. 집이나 창고, 우물에 다가가 ${key} 로 살펴볼 수 있다`); let n = 0; const seen = () => s.spots.filter(q => q.seen).length; yield dt => { n += dt; if (n > 12 || seen()) quiet(); return !line && (seen() >= 3 && n > 24 || seen() === s.spots.length || n > 50); }; quiet(); yield 1.6;
    // 종이 울린다. 어른이 달려온다
    s.spots = []; s.loud = .75; s.bell = 26; Sound.fade = .22; Sound.music = 0; Din.lay('hush', 0, .3); yield .9; s.hold = true; s.face = null; to(V, 'bars', 1, .8); s.eye = { x: GATE.x - 40, y: -150, k: 0, f: 5 }; to(s.eye, 'k', .94, 1); s.loud = 1; s.face = angTo(P, GATE); Din.lay('dread', .08, 7); to(s, 'red', .4, 6); yield 2.8;
    const e = person(Scene.LOOK.elder, GATE.x, -210, { run: true, spd: 340 }); s.elder = e; e.goal = () => ({ x: P.x + 66, y: P.y - 18, r: 14 }); yield 1.1; to(s.eye, 'k', 0, 1.3); let late = 0; yield dt => !e.goal || (late += dt) > 9; e.goal = null; e.run = false; if (dist(e, P) > 240) { e.fade = .6; yield .7; }
    s.loud = .4; s.face = angTo(P, e); e.pose = { pose: 'stag', off: 0 }; yield .7; e.pose = null; to(s, 'zoom', .84, 1.2); yield* say('elder', TALK.hurry); to(s, 'zoom', 1, 1); e.goal = () => ({ x: W + 260, y: 700, r: 30 }); V.drum = .2; to(V, 'drum', .4, 8);
    // 창고 앞의 낫
    s.hold = false; to(V, 'bars', 0, .8); s.goal = { x: STUMP.x, y: STUMP.y, h: 46 }; hint('창고로 가서 연장을 챙긴다'); yield () => dist(P, STUMP) < 62; s.sickle = false; s.goal = null; P.bare = false; P.atkCd = .25; Sound.play('sheath'); G.freeze = .08; World.dust(STUMP.x, STUMP.y, 8, 90); quiet(); s.hold = true; s.face = Math.cos(P.ang) < 0 ? 2.7 : .4; yield .5;
  }

  /* ───────── 틀 ─────────
     PART 는 [제너레이터, 이름] 의 줄이고, 1장은 war.js 가 add 로 이어 붙인다. mark 는 한 부분 안에서 다시 일어서는 자리다 */
  const PART = [[classroom, '2026년의 교실'], [erosion, '기억의 침식'], [village, '1592년의 마을']], HEAD = 3;
  /* 장의 차례. [이름, 첫 부분의 번호]. 뒤의 것은 spring.js 와 sarhu.js 가 이어 붙인다 */
  const BOOK = [['프롤로그', 0], ['1장 임진왜란', HEAD]], book = n => BOOK.filter(b => b[1] <= n).pop();
  const camp = v => store.set({ camp: Object.assign({}, store.get().camp, v) });
  /* 셋째 칸에 조건이 있는 부분은 그 갈래로 들어섰을 때만 이어진다(5장의 두 결말). 갈래는 기록의 branch 에 남는다 */
  const after = n => { for (n++; n < PART.length; n++) if (!PART[n][2] || PART[n][2]()) return n; return -1; };
  function* parts(n, m) { for (; n >= 0; n = after(n), m = 0) { at = n; mark = m; if (n) camp({ part: n, v: 3 }); yield* PART[n][0](); } }
  const bare = () => { for (const k of ['title', 'card', 'perk', 'dialog', 'hud', 'touch']) $(k).hidden = true; document.body.classList.remove('play'); releaseAll(); };
  function wide(k) { World.wide = k; resize(); return World.far; }
  function stop() { run = until = line = gone = cap = board = note = null; tw = []; notes = []; mut = []; wait = beat = 0; blank(); Scene.ash.length = 0; Din.hush(); G.scene = town = null; G.skill = null; field(); if (World.far > 1) wide(1); quiet(); shut(); $('skipBtn').hidden = true; document.body.classList.remove('tale', 'war'); $('vitals').classList.remove('bare'); }
  /* make 를 주면 기록을 남기지 않고 그 장면 하나만 튼다(보스전 체험) */
  function begin(n, m, make) {
    const kept = m === undefined || make ? null : G.run; stop(); G.camp = true; Object.assign(G, { stage: 0, room: 0, loop: 0, perks: [], loadout: ['nat'], said: {}, covers: [], run: kept || { parry: 0, exec: 0, falls: 0, time: 0 } }); applyPerks(); makePlayer(); clean(); P.bare = true; Sound.music = 0; document.body.classList.add('tale'); G.mode = 'story'; bare(); chores = []; if (n < 2) { $('skipBtn').hidden = false; early(); } else V.show = 'void';
    ready = !document.fonts; const s = JSON.stringify([TALK, MEMORY, SPOTS, CHAPTER, WHO, BOOK, PART.map(p => p[1])]) + JSON.stringify([Sir.QUIZ, Sir.PAST.map(p => p.year)]) + '임진왜란병자호란44년어느 나른한 오후'; if (!ready) { const L = ['24px "Gowun Dodum"', '24px "East Sea Dokdo"'].map(f => document.fonts.load(f, s)); Promise.race([Promise.all(L), new Promise(r => setTimeout(r, 1500))]).catch(() => {}).then(() => { Scene.warm(); ready = true; }); } if (make) { at = n; mark = 1; run = make(); } else run = parts(n, m || 0);
  }
  /* 어디까지 왔는지. 예전 기록에는 step 만 있고, v 가 없는 기록은 '사내와 걷는 길'이, v 가 2 인 기록은 3장의 '뒷산'(20번)이 끼어들기 전의 차례다 */
  const reached = d => { let n = (d.part ?? (d.step ? HEAD : 0)) + (d.part > HEAD && !(d.v > 1) ? 1 : 0); if (n > 19 && !(d.v > 2)) n++; return clamp(n, 0, PART.length - 1); };
  function open() {
    const d = store.get().camp; let n = d ? reached(d) : 0; if (!n) return begin(0); if (d.first && !d.done && n === HEAD && BOOK[2]) n = BOOK[2][1]; else if (d.first && d.done && BOOK[d.done + 2] && n === BOOK[d.done + 1][1]) n = BOOK[d.done + 2][1]; // 그때까지 쓰인 이야기의 끝을 본 사람은 새로 나온 장부터 잇는다
    UI.dialog(`<h2>캠페인</h2><p>줄거리를 따라가는 모드다. 새로 시작이나 이어하기의 기록과는 따로 적힌다.</p><dl><dt>지금 자리</dt><dd>${book(n)[0]}, ${PART[n][1]}</dd></dl><p>장을 골라 처음부터 볼 수도 있다.</p><footer class="books">${BOOK.map((b, i) => `<button data-a="b${i}">${b[0]}</button>`).join('')}</footer><footer><button data-a="home">처음으로</button><button data-a="go" class="main">이어하기</button></footer>`, a => a === 'home' ? home() : begin(a === 'go' ? n : BOOK[+a.slice(1)][1]));
  }
  const spar = make => begin(PART.length - 1, 0, make), skip = () => { if (run && !G.duel && after(at) > 0) begin(at < 2 ? 2 : after(at), at < HEAD ? undefined : 0); };
  /* 누르면 글이 마저 나오고, 다 나와 있으면 다음으로 간다. 걷고 있을 때의 단추는 뺏지 않는다. 살펴볼 것 앞에서는 회피 단추가 손이 된다. on 을 적은 자리는 그 자판으로만 받고, 다른 단추를 누르면 안내가 다시 번쩍인다(터치는 회피 단추 그대로) */
  function tap(mouse, code) {
    const s = town, q = line; if (code === 'KeyX' && (q || !s || !s.near || s.near.on !== 'X')) return false; if (G.mode === 'play') { if (!s || s.fight) return false; if (!q && !mouse && !s.hold && s.near) { const o = s.near; if (o.on && code && code !== 'Key' + o.on) { asked.o = null; return true; } Sound.play('ui'); if (o.act) o.act(o); else { o.seen = 1; o.rest = 5; line = { who: 'note', s: o.s, t: 0, n: 0, hold: 1.6 + o.s.length * .03, free: 1 }; } return true; } if (!q || !(s.hold || q.free || mouse && P.bare)) return false; } else if (G.mode !== 'story') return false;
    if (q && q.t > .3) { const end = q.s.length / CPS + .13; if (q.t < end) q.t = end; else if (q.t > end + .15) q.end = true; } return true;
  }
  function pause() {
    if (G.mode !== 'play' && G.mode !== 'story') return; back = G.mode; G.mode = 'pause'; mus = Sound.music; Sound.music = 0; Din.hold(true); if (G.duel) return Duel.pause(); const last = after(at) < 0;
    UI.dialog(`<h2>멈춤</h2><p>${book(at)[0]}, ${PART[at][1]}</p>${settingsHtml()}<footer><button data-a="home">처음으로</button>${last ? '' : `<button data-a="skip">${at < 2 ? '마을까지 건너뛰기' : '다음 장면으로 건너뛰기'}</button>`}<button data-a="go" class="main">계속하기</button></footer>`, a => { if (a === 'home') return home(); resume(); if (a === 'skip') skip(); }); bindSettings();
  }
  function resume() { G.mode = back; Sound.music = mus; Din.hold(false); if (back === 'play') { if (P) P.s = calcStats(); if (Grip.need()) Grip.hold(); UI.show(null); } else bare(); }
  /* 쓰러졌다. 그 자리(mark)에서 다시 일어선다 */
  function fell(a = '쓰러졌다', b = '아직 죽지는 않았다.\n이 자리에서 다시 일어선다.') { Sound.music = 0; Din.hold(true); if (G.duel) return Duel.dead(); UI.dialog(`<h2>${a}</h2><p>${b}</p>${G.level ? '<p>너무 버거우면 멈춤 화면에서 난이도를 낮출 수 있다.</p>' : ''}<footer><button data-a="home">처음으로</button><button data-a="go" class="main">다시 일어선다</button></footer>`, a => a === 'home' ? home() : begin(at, mark)); }
  function close() { if (!G.camp) return; stop(); G.camp = false; Object.assign(G, { stage: 0, room: 0, perks: [], covers: [], loadout: WEAPON_ORDER.slice(0, ALL_ARMS ? CARRY : 1) }); }
  /* end 를 주면 결말의 이름이 뜬다: { a 이름, b 한 줄, fork [부분, 자리] 갈림길 } */
  function won(end) {
    G.mode = 'end'; Sound.music = 1; const r = G.run; const [name, from] = BOOK[BOOK.length - 1]; camp({ part: from, step: 1, first: 1, done: BOOK.length - 2, v: 3 });
    if (end) return UI.dialog(`<h2>${end.a}</h2><p>${end.b}</p><dl><dt>난이도</dt><dd>${lv().name}</dd><dt>쳐낸 칼과 화살</dt><dd>${r.parry}번</dd><dt>쓰러진 횟수</dt><dd>${r.falls}번</dd></dl><footer><button data-a="fork">갈림길부터 다시</button><button data-a="again">${name.split(' ')[0]} 다시</button><button data-a="home" class="main">처음으로</button></footer>`, a => a === 'home' ? home() : a === 'fork' ? begin(...end.fork) : begin(from));
    UI.dialog(`<h2>${name}</h2><p>다음 장은 아직 쓰이지 않았다.</p><dl><dt>난이도</dt><dd>${lv().name}</dd><dt>쳐낸 칼과 화살</dt><dd>${r.parry}번</dd><dt>쓰러진 횟수</dt><dd>${r.falls}번</dd></dl><footer><button data-a="again">${name.split(' ')[0]} 다시</button><button data-a="home" class="main">처음으로</button></footer>`, a => a === 'home' ? home() : begin(from));
  }

  /* ───────── 화면에 얹는 것: 띠, 어둠, 말풍선, 옥빛 화살표 ───────── */
  const F = '"Gowun Dodum","Malgun Gothic",sans-serif';
  /* 줄 수를 정하고, 줄마다 길이가 고르게 나눈다 */
  function wrap(c, s, lim) { const w = s.split(' '), m = t => c.measureText(t).width, cut = L => { const out = []; let a = ''; for (const q of w) { const t = a ? a + ' ' + q : q; if (a && m(t) > L) { out.push(a); a = q; } else a = t; } out.push(a); return out; }, n = cut(lim).length; if (n < 2) return [s]; for (let L = m(s) / n; L < lim; L += 8) { const r = cut(L); if (r.length <= n) return r; } return cut(lim); }
  const zoomed = (x, y) => { const z = R3 ? R3.dbg.cu.zoom.value : 1, w = innerWidth / 2, h = innerHeight / 2; return [w + (x - w) / z, h + (y - h) / z]; };
  /* 말하는 이의 머리가 놓인 화면 자리. up 은 말풍선을 그만큼 띄운다 */
  function spot(q) {
    if (q.voice || q.low || q.who === 'note') return null; if (V.show) { if (V.paint) return null; const [w, h, s] = World.size, k = s / Math.min(devicePixelRatio || 1, 2), [x, y, up] = q.who === 'sir' ? [Scene.SIR.x, Scene.SIR.y - 55, 24] : [Scene.ME.x, Scene.ME.y - 42, 6], p = zoomed((x - V.cx + w / 2) * k, (y - V.cy + h / 2) * k); return [...p, up * k]; }
    const o = q.on || (q.who === 'me' ? P : town && town.elder); return o ? [...zoomed(...World.project(o.x, o.y, o.voiceH || 112)), 8] : null; // voiceH 는 키 큰 사람의 머리 높이
  }
  function bubble(c, q, k, al) {
    const who = WHO[q.who], note = q.who === 'note', f = Math.round((note ? 22 : 24) * Math.max(.85, k)), w = innerWidth, h = innerHeight; c.font = `${f}px ${F}`; if (!q.rows || q.fw !== w) { q.fw = w; q.rows = wrap(c, q.s, Math.min(w - 150, (q.low ? 540 : 680) * Math.max(.85, k))); } const rh = f * 1.45, W2 = Math.max(...q.rows.map(s => c.measureText(s).width)), H2 = q.rows.length * rh, p = spot(q), n = Math.floor((q.t - .12) * CPS), pop = (1 - Math.min(1, q.t / .25)) * 8;
    let x = w / 2, y = q.low && $('hint').classList.contains('on') ? Math.min(h * .72, $('hint').getBoundingClientRect().top - H2 / 2 - f) : h * (q.low ? .84 : note ? .8 : .5); if (p) { x = clamp(p[0], W2 / 2 + 60, w - W2 / 2 - 60); y = clamp(p[1] - p[2] - H2 / 2 - f * 1.1, (V.show ? h * .022 : h * .085 * V.bars) + H2 / 2 + f * 1.9, h - H2 / 2 - f * 2) + pop; }
    blot(c, x, y, W2 + f * 2.6, H2 + f * .3, f, al); if (!V.show) blot(c, x, y, W2 + f, H2, f, al * .6); if (p && p[1] > y + H2 / 2 + f) { const y0 = y + H2 / 2 + f * .7, X = clamp(p[0], x - W2 * .4, x + W2 * .4); for (let i = 0; i < 4; i++) { const u = (i + .5) / 4, v = y0 + (p[1] - y0) * u; if (p[1] - y0 < f * .8 && i > 1) break; c.globalAlpha = al * .72; c.fillStyle = '#07040c'; c.beginPath(); c.ellipse(X + (p[0] - X) * u, v, f * (.42 - .08 * i), f * (.34 - .06 * i), 0, 0, TAU); c.fill(); } }
    if (who.name) nameTag(c, who.name, x - W2 / 2, y - H2 / 2, f, al, who.col); c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = `${f}px ${F}`;
    const rows = (m, dx, dy, a, col) => { if (a <= 0 || m <= 0) return; c.globalAlpha = a; c.fillStyle = col; q.rows.forEach((s, i) => { if (m > 0) c.fillText(s.slice(0, m), x - W2 / 2 + dx, y + (i - (q.rows.length - 1) / 2) * rh + dy); m -= s.length + 1; }); };
    if (q.voice) for (let i = 3; i > 0; i--) { const u = (q.t * .55 + i / 3) % 1; rows(n - i * 3, 0, -u * f * 1.6, al * .3 * (1 - u), '#a9c3d6'); rows(n - i * 3, 0, u * f * 1.6, al * .22 * (1 - u), '#a9c3d6'); } // 메아리
    rows(n, 0, 0, al, q.voice ? '#e6eef2' : note ? who.col : q.who === 'me' && V.show ? '#ddd6ee' : '#f6ead0'); c.globalAlpha = 1; c.textBaseline = 'alphabetic';
  }
  /* 다가간 것 위에, 또는 시간이 멈춘 순간에 뜨는 단추. 크게 쓰고 뒤를 어둡게 받친다. 뜨는 순간 한 번 번쩍이고, 그 뒤로는 자판이 눌리듯 까딱인다 */
  const asked = { o: null, t: 0, last: 0 };
  function prompt(c, o, k) {
    const now = performance.now() / 1000, big = o === (town && town.halt), q = asked; if (q.o !== o || now - q.last > .4) { q.o = o; q.t = now; } q.last = now;
    const t = now - q.t, pop = 1 + .5 * Math.max(0, 1 - t / .16), f = Math.round((big ? 34 : 28) * Math.max(.72, k)), F2 = `700 ${f}px ${F}`, key = o.key || (input.touch ? '회피' : o.on || 'E'); c.save(); c.textBaseline = 'middle'; c.font = F2;
    const a = Math.max(f * 1.5, c.measureText(key).width + f * .8), b = c.measureText(o.label).width, g = f * .55, w = a + g + b, H2 = f * .78, [px, py] = zoomed(...World.project(P.x, P.y, 112)), x = clamp(px, w / 2 + f, innerWidth - w / 2 - f), y = Math.max(f * 2.2 + innerHeight * .085 * V.bars, py - f * (big ? 1.9 : .7)), X = -w / 2;
    if (o.low) c.translate(innerWidth / 2, innerHeight * .77); else c.translate(x, y); /* low 면 1인칭 화면이라 겨눈 자리를 비우고 아래에 띄운다 */ blot(c, 0, 0, w + f * 1.6, f * 1.2, f * .9, .94); blot(c, 0, 0, w + f * .4, f * .8, f * .8, .8); c.scale(pop, pop);
    const down = t > .7 && (t - .7) % 1.1 < .16 ? f * .1 : 0, lit = Math.max(0, 1 - t / .45), ring = (t % 1.1) / 1.1; c.globalAlpha = (1 - ring) * .75; c.strokeStyle = '#6ff0c0'; c.lineWidth = Math.max(2, f * .08); const r = f * .1 + ring * f * .5; c.strokeRect(X - r, -H2 - r, a + r * 2, H2 * 2 + r * 2);
    c.globalAlpha = 1; c.fillStyle = '#1d7a63'; c.fillRect(X, -H2 + f * .14, a, H2 * 2); c.fillStyle = '#6ff0c0'; c.fillRect(X, -H2 + down, a, H2 * 2); if (lit) { c.globalAlpha = lit; c.fillStyle = '#fff'; c.fillRect(X, -H2 + down, a, H2 * 2); c.globalAlpha = 1; }
    c.fillStyle = '#0a2422'; c.textAlign = 'center'; c.fillText(key, X + a / 2, down + 1); c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = f * .2; c.strokeStyle = '#0b0612'; c.strokeText(o.label, X + a + g, 1); c.fillStyle = '#fff5dc'; c.fillText(o.label, X + a + g, 1); c.restore(); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  }
  /* 화면 한가운데의 큰 글 두 줄 */
  function boardOf(c, q, w, h, k) {
    if (q.ink) { const f = Math.round(27 * k), a = clamp(q.t / 1.2, 0, 1) * (q.off ? clamp(1 - (q.t - q.off) / 1.2, 0, 1) : 1); c.font = `${f}px ${F}`; c.textAlign = 'center'; const l = c.measureText(q.b).width; blot(c, w / 2, h * .2, l + f * 2.4, f * 1.5, f, a * .8); blot(c, w / 2, h * .2, l + f, f, f, a * .6); c.globalAlpha = a; c.fillStyle = '#f3e4c4'; c.fillText(q.b, w / 2, h * .2 + f * .34); c.globalAlpha = 1; c.textAlign = 'left'; return; } // 밝은 모래 위에 띄우는 글. 뒤에 먹을 받친다
    const f = Math.round(54 * k), a = clamp(q.t / 1.2, 0, 1) * (q.off ? clamp(1 - (q.t - q.off) / 1.2, 0, 1) : 1), b = clamp((q.t - 1.8) / 1.4, 0, 1) * (q.off ? clamp(1 - (q.t - q.off) / 1.2, 0, 1) : 1); c.textAlign = 'center'; c.globalAlpha = a; c.font = `${f}px "East Sea Dokdo","Nanum Brush Script",cursive`; c.fillStyle = '#f3e4c4'; c.fillText(q.a, w / 2, h * .46); c.globalAlpha = a * .7; c.fillStyle = '#a3281b'; const l = Math.min(1, q.t / 1.6) * f * 5.6; if (q.a) c.fillRect(w / 2 - l, h * .46 + f * .42, l * 2, Math.max(2, f * .04)); c.globalAlpha = b; c.font = `${Math.round(23 * k)}px ${F}`; c.fillStyle = '#cfd6e4'; c.fillText(q.b, w / 2, h * .46 + f * 1.35); c.globalAlpha = 1; c.textAlign = 'left'; }
  function overlay() {
    if (!G.camp || !(G.mode === 'story' || G.mode === 'pause' && run || G.scene && (G.mode === 'play' || G.mode === 'dead'))) return; const c = cx, d = view.d, w = innerWidth, h = innerHeight, k = Math.max(.72, Math.min(w / 1280 * 1.2, h / 720)); c.setTransform(d, 0, 0, d, 0, 0); c.globalAlpha = 1;
    if (!R3 && town) { if (town.red > 0) { c.fillStyle = `rgba(150,34,30,${(.3 * town.red).toFixed(2)})`; c.fillRect(0, 0, w, h); } if (town.vig > 0 || town.grey > 0) { const g = c.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .62); g.addColorStop(0, 'rgba(5,3,8,0)'); g.addColorStop(1, `rgba(5,3,8,${clamp(town.vig * .3 + town.grey * .3, 0, .95).toFixed(2)})`); c.fillStyle = g; c.fillRect(0, 0, w, h); } } // 3D 를 못 쓰는 기기에서는 조명 대신 붉은 막과 어두운 가장자리를 얹는다
    if (town && town.glint > 0 && !V.show) glint2(c, town.glint);
    if (V.white > 0) { c.globalAlpha = V.white; c.fillStyle = '#fff7e4'; c.fillRect(0, 0, w, h); } if (V.black > 0) { c.globalAlpha = V.black; c.fillStyle = '#050308'; c.fillRect(0, 0, w, h); } c.globalAlpha = 1; if (V.bars > 0) { const b = h * .085 * V.bars; c.fillStyle = '#050308'; c.fillRect(0, 0, w, b); c.fillRect(0, h - b, w, b); }
    if (town && town.goal && G.mode === 'play') { const [x, y] = zoomed(...World.project(town.goal.x, town.goal.y, 20)), m = 60 * k; if (x > 0 && y > 0 && x < w && y < h) { const s = World.size[2] / Math.min(devicePixelRatio || 1, 2) / (R3 ? R3.dbg.cu.zoom.value : 1), Y = y - (town.goal.h * 1.1 + Math.round(Math.abs(Math.sin(performance.now() / 300)) * 5)) * s; for (const [z, col] of [[2, '#0a2422'], [0, '#6ff0c0']]) { c.fillStyle = col; for (let i = -z; i < 8 + z; i++) { const n = Math.max(0, 8 + z - i - (i < 0 ? -i - z : 0)); c.fillRect(x - n * s, Y + i * s, n * 2 * s, s + .6); } } } else { const X = clamp(x, m, w - m), Y = clamp(y, m, h - m); c.save(); c.translate(X, Y); c.rotate(Math.atan2(y - Y, x - X)); c.beginPath(); c.moveTo(22 * k, 0); c.lineTo(-11 * k, -16 * k); c.lineTo(-4 * k, 0); c.lineTo(-11 * k, 16 * k); c.closePath(); c.lineWidth = 8 * k; c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,28,28,.9)'; c.stroke(); c.fillStyle = '#6ff0c0'; c.fill(); c.restore(); } }
    if (cap) { c.globalAlpha = Math.min(1, cap.t / .8) * clamp((cap.T - cap.t) / .8, 0, 1); c.font = `${Math.round(21 * k)}px ${F}`; c.textAlign = 'left'; c.fillStyle = '#efe4d2'; c.shadowColor = '#000'; c.shadowBlur = 6; c.fillText(cap.s, 34 * k, h - h * .0425 + 7 * k); c.shadowBlur = 0; c.globalAlpha = 1; }
    if (board) boardOf(c, board, w, h, k); if (town && G.mode === 'play' && (town.halt || town.near && !line)) prompt(c, town.halt || town.near, k); if (town && town.paint && G.mode === 'play') town.paint(c, k); if (gone) bubble(c, gone, k, 1 - gone.off / .3); if (line) bubble(c, line, k, Math.min(1, line.t / .18));
  }
  /* 갓 그늘 아래를 스치는 흰 안광. p 는 1 에서 0 으로 잦아든다 */
  function glint2(c, p) { const s = World.size[2] / Math.min(devicePixelRatio || 1, 2) / (R3 ? R3.dbg.cu.zoom.value : 1), f = Math.cos(P.ang) < 0 ? -1 : 1, [x, y] = zoomed(...World.project(P.x, P.y, 0)), Y = y - 17 * s, l = Math.sin(Math.min(1, (1 - p) * 1.6) * Math.PI) * 30; c.fillStyle = '#ffffff'; for (const u of [1.4, 4.4]) { c.globalAlpha = Math.min(1, p * 2); c.fillRect(x + u * f * s - s, Y - s * .5, 2 * s, s); } for (const [m, h, a] of [[1, .5, .9], [.55, 1.4, .5]]) { c.globalAlpha = a * Math.min(1, p * 2); c.fillRect(x + 3 * f * s - l * m * s, Y - h * s / 2, l * 2 * m * s, h * s); } c.globalAlpha = 1; }
  const painter = (c, w, h) => { if (V.paint) V.paint(c, w, h, V); else if (V.show === 'class') Scene.classroom(c, w, h, V); else if (V.show === 'dream') Scene.dream(c, w, h, V); else Scene.empty(c, w, h, V); };
  /* war.js 가 빌려 쓰는 것 */
  const kit = { V, WHO, PART, BOOK, to, SPOTS, say, mutter, post, posting, furl, hint, quiet, put, clean, calmDown, fight, person, stroll, route, clearWay, raise, glow, hash, wide, zoomed, blot, blank, won, STUMP, GATE, get branch() { return store.get().camp && store.get().camp.branch || ''; }, set branch(v) { camp({ branch: v }); }, set beat(v) { beat = v; }, get beat() { return beat; }, set cap(s) { cap = s && { s, t: 0, T: 4.2 }; }, set board(q) { board = q; }, get board() { return board; }, get mark() { return mark; }, set mark(v) { mark = v; } };
  return { V, kit, step, play, tick, open, begin, again: trip, spar, skip, tap, pause, resume, fell, close, overlay, get live() { return !!run; }, get reel() { return V.show ? painter : null; }, get lens() { return V; }, get town() { return town; }, get at() { return at; }, get mark() { return mark; }, get line() { return line; }, posting };
})();
