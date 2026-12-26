'use strict';
/* 효과음은 모두 Web Audio 로 합성한다. 배경음은 사용자가 준 세 곡(songs.js)이고, 곡을 풀지 못하는 곳에서만 합성한 장단이 대신 울린다.
   한 소리를 바람, 날, 살, 저음, 울림으로 나눠 겹치고 매번 높낮이를 조금씩 바꾼다. */
/* 측정한 크기를 보고 맞춘 소리별 보정 */
const LOUD = { step: 6, swing: 5, swing3: 2.2, heavy: 1.9, heft: 3, maul: 1.5, hum: 1.6, surge: 1.4, dull: 1.6, crush: 2.2, crushbig: 1.7, clang: 1.9, jump: 1.6, quake: 2.1, smash: 1.1, ready: 4, graze: 4, peril: 2.5, glint: 3.2, tell: 12, now: 1.8, fake: 3, dodge: 4.5, load: 2.4, heal: 2, bow: 1.4, parry: .8, gun: 1.9, gunbig: 1.75, club: 2, gparry: 1.6, sweep: 3.4, trip: 2, slam: 2, mount: 2, forge: 1.9, forgeend: 1.2, nock: 3, notch: 2.2, bowready: 1.8, bowmid: 1.5, beat: 2 };
/* 배경음 세 곡. a 에서 b 까지를 되풀이한다(초). 마디가 맞아떨어지고 센 박자가 막 떨어지는 두 자리라, 1분에서 뚝 잘린 곡이 끊김 없이 돈다. x 는 이음매에서 두 자리를 녹여 겹치는 길이, v 는 크기 */
const TUNE = { day: { a: 18.312, b: 54.119, x: .35, v: .3 }, war: { a: 16.794, b: 50.358, x: .18, v: .5 }, sad: { a: 29.36, b: 58.626, x: .9, v: .3 } };
/* 음악 번호마다 트는 곡과 세기. 1(고요)은 흐르던 곡이 있으면 벽 너머로 듣듯 낮춘다. 6 은 5 와 같은 곡을 작게 틀어, 사내와 걷던 길의 가락이 그를 보낼 때 크게 돌아온다 */
const SCORE = { 2: ['war', .8], 3: ['war', 1], 4: ['war', 1], 5: ['sad', 1], 6: ['sad', .6], 7: ['day', 1], 8: ['sad', .85] };
const Sound = {
  ctx: null, on: true, music: 0, pitch: 1, step: 0, next: 0, bar: 0, last: {},
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(), sr = c.sampleRate, G = v => { const g = c.createGain(); g.gain.value = v; return g; };
    this.out = G(this.on ? .62 : 0); const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 5; lim.attack.value = .002; lim.release.value = .14; this.out.connect(lim);
    const half = G(.5), sc = c.createWaveShaper(), k = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const v = (i / 512 - 1) * 2, a = Math.abs(v); k[i] = Math.sign(v) * (a < .6 ? a : .6 + .37 * Math.tanh((a - .6) / .5)); } sc.curve = k; lim.connect(half); half.connect(sc); sc.connect(c.destination); // 큰 소리가 겹쳐도 깨지지 않게 둥글린다
    this.sfx = G(1); this.sfx.connect(this.out); this.bgm = G(.8); this.bgm.connect(this.out); this.stage = G(1); this.stage.connect(this.out); this.load(); // 큰 타격 때 음악만 잠깐 눌러 준다. stage 는 곡이 지나는 길
    const ir = c.createBuffer(2, sr * 1.5, sr); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.4); }
    this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = G(.5), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260; this.rev.connect(hp); hp.connect(rg); rg.connect(this.out);
    const n = this.noise = c.createBuffer(1, sr, sr), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = this.curve = new Float32Array(257); for (let i = 0; i < 257; i++) w[i] = Math.tanh((i / 128 - 1) * 3);
    const h = this.hard = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; h[i] = Math.sign(x) * Math.min(1, Math.abs(x) * 7) * .8 + Math.sin(x * 19) * .2; }
  },
  set(on) { this.on = on; if (this.ctx) this.out.gain.value = on ? .62 : 0; },
  _env(t, len, vol, atk, wet, bus) { if (!bus) vol *= this.gain || 1; const g = this.ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0004, t + atk + len); g.connect(bus || this.sfx); if (wet) { const w = this.ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rev); } return g; },
  tone(f, f2, len, vol, type = 'sine', at = 0, wet = 0, atk = .002, bus) {
    if (!this.ctx) return; const t = this.ctx.currentTime + at, o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(18, f2), t + len + atk); o.connect(this._env(t, len, vol, atk, wet, bus)); o.start(t); o.stop(t + len + atk + .03);
  },
  /* 필터가 f 에서 f2 로 움직이는 잡음 */
  air(f, f2, len, vol, o = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; b.type = o.type || 'bandpass'; b.Q.value = o.q ?? 1; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); s.connect(b); b.connect(this._env(t, len, vol, o.atk || .002, o.wet || 0, o.bus)); s.start(t, Math.random() * .8); s.stop(t + len + .1);
  },
  /* 찌그러뜨린 저음 한 방 */
  thump(f, f2, len, vol, at = 0) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), w = c.createWaveShaper(); w.curve = this.curve; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len * .7); o.connect(w); w.connect(this._env(t, len, vol, .001, 0)); o.start(t); o.stop(t + len + .05); },
  /* 거칠게 찢는 소리: 잡음을 세게 깎고 빠르게 떨어 준다 */
  grit(f, f2, len, vol, o = {}) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime + (o.at || 0), s = c.createBufferSource(), b = c.createBiquadFilter(), w = c.createWaveShaper(), g = c.createGain(), l = c.createOscillator(), d = c.createGain(), hp = c.createBiquadFilter(); s.buffer = this.noise; s.loop = true; b.type = 'bandpass'; b.Q.value = o.q ?? 1.6; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); w.curve = this.hard; hp.type = 'highpass'; hp.frequency.value = o.hp || 240;
    g.gain.value = .55; l.type = 'sawtooth'; l.frequency.setValueAtTime(o.r || 150, t); l.frequency.exponentialRampToValueAtTime((o.r || 150) * .45, t + len); d.gain.value = .45; l.connect(d); d.connect(g.gain); s.connect(b); b.connect(w); w.connect(g); g.connect(hp); hp.connect(this._env(t, len, vol, o.atk || .001, o.wet || 0)); s.start(t, Math.random() * .8); s.stop(t + len + .1); l.start(t); l.stop(t + len + .1);
  },
  /* 가슴을 치는 저음: 짧은 충격 하나와 길게 깔리는 바닥 하나 */
  sub(v, len = .5, f = 120, at = 0) { this.thump(f * 1.9, f * .4, .07, v * .7, at); this.thump(f, 24, len, v, at + .002); this.tone(f * .5, 26, len * 1.25, v * .7, 'sine', at); },
  /* 쾅: 맞닿는 순간의 짧은 충격, 뚝 떨어지는 굵은 몸통, 그 뒤를 받치는 바닥. 작은 스피커에서도 들리도록 몸통은 100~300Hz 를 찌그러뜨려 채운다 */
  bang(v, f = 150, len = .5, at = 0) {
    this.air(3600, 520, .03, v * 1.5, { type: 'lowpass', at, atk: .001 }); this.thump(f * 3.6, f * 1.1, .06, v * .9, at); this.thump(f * 2, f * .6, .12, v * 1.1, at); this.thump(f * 1.1, f * .4, len * .42, v * .8, at + .003); this.tone(f * .5, 32, len * .9, v * .62, 'sine', at + .004);
    this.air(1500, 130, len * .34, v * 1.4, { type: 'lowpass', at: at + .002 }); this.grit(620, 110, len * .36, v * .8, { r: 52, q: .7, at: at + .002 });
  },
  /* 총통을 돌려 재는 소리: 철컥 */
  cock(at, v) { this.air(3100, 1700, .022, v, { q: 2.4, at }); this.metal(1150, .06, v * .3, .08, at, 3); this.air(2100, 900, .032, v * 1.25, { q: 2, at: at + .075 }); this.metal(760, .09, v * .36, .1, at + .075, 3); this.thump(170, 70, .04, v * .7, at + .075); },
  /* 무너져 내리는 돌부스러기 */
  debris(n, t, v, at = .1) { for (let i = 0; i < n; i++) { const w = at + Math.pow(Math.random(), 1.4) * t, k = 1 - (w - at) / t * .7, f = 180 + Math.random() * 760; this.air(f * 1.8, f, .025 + Math.random() * .05, v * k * (.4 + Math.random() * .6), { q: 2.4, at: w, wet: .15 }); if (i % 3 === 0) this.thump(f * .34 + 50, 38, .07, v * k * .8, w); } },
  /* 쇠 울림: 어긋난 배음 */
  metal(f, len, vol, wet = .5, at = 0, n = 6, bus) { [1, 1.483, 2.09, 2.756, 3.61, 4.87, 6.2].slice(0, n).forEach((k, i) => this.tone(f * k, f * k * .994, len * Math.pow(.76, i), vol * Math.pow(.72, i), i % 2 ? 'triangle' : 'sine', at, wet, .002, bus)); },
  duck(a = .3, t = .25) {
    if (!this.ctx) return; const g = this.bgm.gain, n = this.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(a, n); g.linearRampToValueAtTime(.8, n + t);
    const s = this.stage.gain, k = t >= 1.5 ? a / .8 : .5 + a * .6; s.cancelScheduledValues(n); s.setValueAtTime(s.value, n); s.linearRampToValueAtTime(Math.min(1, k), n + .02); s.linearRampToValueAtTime(1, n + .02 + t); // 이어지는 곡은 칠 때마다 푹 꺼지면 귀에 거슬리므로 얕게 누른다. 시간이 멎는 큰 기술에서만 완전히 비운다
  },
  /* 곡을 하나씩 푼다. 누르는 순간 멈칫하지 않게 나눠서 하고, 다 풀리기 전에는 조용히 기다린다. songs[k] 는 아직이면 없음, 못 풀면 false */
  songs: {}, song: null, left: {}, fade: 0,
  load() {
    const L = ['war', 'day', 'sad'], fail = k => { this.songs[k] = false; }; if (typeof SONGS === 'undefined') { L.forEach(fail); return; }
    const next = () => { const k = L.shift(); if (!k) return; const go = () => setTimeout(next, 120); try { const s = atob(SONGS[k]), n = s.length, d = new Uint8Array(n); for (let i = 0; i < n; i++) d[i] = s.charCodeAt(i); SONGS[k] = ''; this.ctx.decodeAudioData(d.buffer, b => { try { this.songs[k] = this.knit(b, TUNE[k]); } catch (e) { console.error(e); fail(k); } go(); }, () => { fail(k); go(); }); } catch (e) { console.error(e); fail(k); go(); } }; setTimeout(next, 250);
  },
  /* 이음매: b 로 다가가는 끝자락을 a 로 다가가는 자락으로 녹여 둔다. 그러면 b 에서 a 로 건너뛰어도 소리가 이어진다 */
  knit(b, o) {
    const r = b.sampleRate, A = Math.round(o.a * r), B = Math.min(b.length, Math.round(o.b * r)), n = Math.min(A, Math.round(o.x * r)); if (B - A < r) return { b, a: 0, z: b.duration };
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { const u = (i + 1) / n * Math.PI / 2; d[B - n + i] = d[B - n + i] * Math.cos(u) + d[A - n + i] * Math.sin(u); } } return { b, a: A / r, z: B / r };
  },
  /* 지금 번호에 맞는 곡을 틀고, 바꾸고, 멈춘다. 잠깐 멈췄다 돌아오면 멈춘 자리에서 이어진다. fade 를 적어 두면 다음 한 번만 그 시간에 걸쳐 바뀐다 */
  tune() {
    const c = this.ctx, n = c.currentTime, m = this.music, S = SCORE[m], q = this.song, low = m === 1 && q; let k = low ? q.k : S && this.songs[S[0]] ? S[0] : null; const v = k && TUNE[k].v * (low ? .5 : S[1]); if (!this.on || document.hidden) k = null;
    if (q && q.k !== k) { const T = this.fade || (q.k === 'war' ? .3 : .8), z = this.songs[q.k]; let p = q.p + n - q.t; if (p > z.z) p = z.a + (p - z.a) % (z.z - z.a); this.left[q.k] = [p, n]; q.g.gain.cancelScheduledValues(n); q.g.gain.setValueAtTime(q.g.gain.value, n); q.g.gain.linearRampToValueAtTime(0, n + T); q.s.stop(n + T + .05); this.song = null; if (!k) this.fade = 0; }
    if (k && !this.song) {
      const z = this.songs[k], l = this.left[k], on = l && n - l[1] < 30, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = on ? l[0] : .3, T = this.fade || (on ? .3 : k === 'war' ? .03 : 1.4); this.fade = 0; s.buffer = z.b; s.loop = true; s.loopStart = z.a; s.loopEnd = z.z; f.type = 'lowpass'; f.Q.value = .5; f.frequency.value = 20000;
      g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + T); s.connect(f); f.connect(g); g.connect(this.stage); s.start(0, p); this.song = { k, s, f, g, p, t: n, v, low: false };
    } else if (k && (q.v !== v || q.low !== !!low)) { q.v = v; q.low = !!low; q.g.gain.cancelScheduledValues(n); q.g.gain.setValueAtTime(q.g.gain.value, n); q.g.gain.linearRampToValueAtTime(v, n + .7); q.f.frequency.cancelScheduledValues(n); q.f.frequency.setTargetAtTime(low ? 620 : 20000, n, low ? .12 : .3); }
  },
  play(k) { try { this.voice(k); } catch (e) { console.error(e); } }, // 소리 하나가 탈 나도 게임은 이어진다
  voice(k) {
    if (!this.ctx || !this.on) return; const n = this.ctx.currentTime, gap = { slash: .035, hit: .04, blood: .05, shot: .05, boom: .06, crush: .035, crushbig: .05, club: .1, step: .1, kill: .05 }[k]; if (gap && n - (this.last[k] || 0) < gap) return; this.last[k] = n; this.gain = LOUD[k];
    const r = .93 + Math.random() * .14;
    switch (k) {
      case 'step': if (typeof G !== 'undefined' && G.scene && G.scene.sand) { this.air(3100 * r, 1500, .085, .045, { q: .7, atk: .02 }); this.air(2300 * r, 1100, .05, .03, { q: 1.1, at: .06 }); } this.air(420 * r, 190, .05, .05, { type: 'lowpass' }); break; // 모래밭에서는 서걱거린다
      case 'swing': this.air(620 * r, 4200 * r, .11, .22, { q: 1.4, atk: .03 }); this.grit(2600 * r, 900, .08, .05, { atk: .025, r: 210, hp: 900 }); this.air(6400, 2600, .07, .06, { q: 3, atk: .02 }); break;
      case 'swing3': this.air(300 * r, 4600, .19, .36, { q: 1.1, atk: .05, wet: .2 }); this.grit(3600, 500, .17, .12, { atk: .05, r: 170, hp: 500, wet: .2 }); this.air(7000, 2200, .16, .09, { q: 4, atk: .05 }); this.tone(120, 46, .22, .3, 'sine', .03); break;
      // 철편: 드는 소리, 휘두르는 바람, 뭉툭하게 으깨는 소리
      case 'heft': this.air(170, 480 * r, .13, .2, { q: 1, atk: .06 }); this.tone(66, 84, .11, .14, 'sine', 0, 0, .03); break;
      case 'maul': this.air(130 * r, 1050, .2, .56, { q: .8, atk: .04 }); this.grit(680, 190, .17, .15, { atk: .04, r: 70 }); this.tone(92, 36, .28, .42, 'sine', .02); break;
      case 'smash': this.duck(.22, .5); this.air(150, 1200, .1, .45, { q: .8, atk: .03 }); this.bang(1.05, 158 * r, .46, .045); this.metal(118 * r, .22, .12, .2, .045, 4); this.debris(5, .34, .3, .12); break;
      case 'crush': this.bang(.62, 186 * r, .22); this.grit(1000 * r, 220, .08, .34, { r: 96 }); this.metal(232 * r, .13, .08, .15, 0, 4); break;
      case 'crushbig': this.duck(.14, .6); this.bang(1.1, 166 * r, .5); this.grit(1500, 120, .2, .55, { r: 70, wet: .15 }); this.metal(154 * r, .3, .14, .3, 0, 5); this.debris(4, .3, .24, .08); break;
      case 'heavy': this.air(200 * r, 1500, .22, .42, { q: 1, atk: .06 }); this.grit(900, 260, .18, .1, { atk: .06, r: 90 }); this.tone(100, 44, .22, .28, 'sine', .04); break;
      // 베임: 날이 먼저 지나가고, 살이 갈라지고, 저음이 받친다
      case 'slash': this.air(8600 * r, 3000, .035, .55, { type: 'highpass' }); this.grit(3300 * r, 620, .1, .34, { at: .004, r: 190 }); this.air(1200 * r, 300, .13, .5, { q: .7, at: .008 }); this.sub(.62, .17, 135 * r, .003); this.metal(2100 * r, .13, .045, .3, 0, 3); break;
      case 'slashbig': this.air(9500, 2400, .05, .7, { type: 'highpass' }); this.grit(4600 * r, 380, .26, .5, { r: 130, wet: .25 }); this.air(1100, 170, .28, .7, { q: .6, at: .01 }); this.sub(1.05, .42, 112 * r, .004); this.metal(1180 * r, .5, .09, .6, 0, 5); this.air(2400, 380, .3, .16, { q: 2, at: .08, wet: .5 }); this.duck(.3, .35); break;
      case 'hit': this.air(2400 * r, 500, .06, .34, { q: .8 }); this.grit(1500 * r, 420, .06, .16, { r: 220 }); this.thump(190 * r, 52, .11, .44); break;
      case 'kill': this.sub(.85, .4, 100); this.grit(900, 160, .26, .26, { r: 80, at: .02, wet: .2 }); this.air(700, 130, .3, .35, { q: .7, at: .02, wet: .3 }); break;
      // 패링: 짧은 정적처럼 음악을 누르고, 맑은 쇳소리와 묵직한 바닥음
      case 'ready': this.air(1800, 5200, .07, .1, { q: 3, atk: .02 }); this.tone(1500, 1900, .05, .03, 'triangle'); break;
      case 'parry': this.duck(.06, .8); this.air(9500, 5200, .04, .9, { type: 'highpass' }); this.grit(6800, 2200, .13, .42, { r: 260, hp: 1400 }); this.metal(523 * r, 1.1, .16, .8, 0, 7); this.metal(1568 * r, .8, .12, .8, .01, 6); this.sub(1.15, .55, 104); this.air(3200, 9000, .3, .1, { q: 5, at: .05, wet: .8, atk: .12 }); break;
      case 'clang': this.duck(.04, .9); this.metal(233 * r, .62, .2, .5, 0, 6); this.bang(1.25, 172 * r, .5); this.air(5200, 160, .62, .7, { type: 'lowpass', wet: .4, atk: .004 }); this.grit(2600, 150, .34, .6, { r: 84, wet: .25 }); this.air(240, 60, .7, .5, { type: 'lowpass', at: .06, atk: .05, wet: .3 }); this.debris(6, .4, .26, .12); break;
      case 'empty': this.tone(210, 120, .09, .2, 'triangle'); this.air(700, 300, .05, .16); break;
      case 'graze': this.air(900, 6500, .22, .24, { q: 4, atk: .09, wet: .5 }); this.tone(880, 1760, .16, .06, 'sine', 0, .6); break;
      case 'guard': this.metal(410 * r, .22, .13, .25, 0, 4); this.grit(2600, 800, .08, .2, { r: 200 }); this.sub(.5, .16, 120); break;
      // 신호: 올라가는 소리 다음에 맑은 한 점
      case 'glint': this.metal(1900, .3, .04, .6, 0, 3); this.tone(620, 1240, .45, .06, 'triangle', 0, .2, .08); break;
      case 'tell': this.air(500, 1200, .2, .09, { q: 5, atk: .1 }); break;
      case 'peril': this.duck(.12, .5); this.metal(277, .5, .12, .5, 0, 4); this.tone(139, 131, .55, .3, 'triangle', 0, .3); this.tone(196, 185, .5, .16, 'sawtooth', 0, .4); this.air(300, 2400, .3, .16, { q: 2.4, atk: .06 }); break;
      case 'now': this.tone(1760, 1760, .12, .2, 'triangle', 0, .3); this.tone(2637, 2637, .1, .1, 'sine', 0, .3); break;
      case 'fake': this.tone(1100, 640, .2, .06, 'triangle', 0, .4); break;
      case 'hurt': this.duck(.2, .5); this.thump(130, 34, .32, .95); this.air(900, 200, .16, .5, { q: .7 }); this.tone(320, 110, .2, .12, 'sawtooth'); break;
      case 'dodge': this.air(300, 1700, .17, .26, { q: 1.2, atk: .05 }); this.air(1700, 500, .12, .1, { at: .12 }); break;
      // 승자총통: 귀를 찢는 첫소리, 가슴을 치는 몸통, 굴러가는 꼬리. 쏜 뒤에는 쇠가 철컥 맞물린다
      case 'gun': this.duck(.2, .4); this.air(7600, 2400, .045, 2.6, { type: 'highpass' }); this.grit(5200, 1500, .07, .9, { r: 240, hp: 1800 }); this.bang(.92, 168 * r, .4); this.grit(2300 * r, 260, .15, .5, { r: 120, wet: .15 }); this.air(1500, 90, .42, .55, { type: 'lowpass', wet: .45, at: .02 }); this.cock(.2, .22); break;
      case 'gunbig': this.duck(.08, .8); this.air(8200, 2000, .06, 2.8, { type: 'highpass' }); this.grit(5600, 1200, .1, 1, { r: 210, hp: 1600 }); this.bang(1.25, 132 * r, .66); this.grit(2600, 160, .3, .7, { r: 84, wet: .3 }); this.air(1700, 70, .8, .8, { type: 'lowpass', wet: .6, at: .02 }); this.debris(5, .4, .24, .14); this.cock(.36, .26); break;
      case 'club': this.air(170 * r, 1500, .17, .5, { q: .8, atk: .04 }); this.grit(900, 260, .14, .14, { atk: .04, r: 84 }); this.tone(96, 40, .22, .34, 'sine', .02); this.cock(.27, .34); break;
      case 'gparry': this.duck(.05, .8); this.metal(311 * r, .55, .2, .5, 0, 6); this.metal(1320 * r, .3, .1, .5, .005, 4); this.air(9000, 2400, .04, .9, { type: 'highpass' }); this.bang(1.05, 156 * r, .46, .012); this.grit(2400, 200, .24, .5, { r: 96, wet: .25, at: .012 }); this.cock(.27, .34); break;
      case 'sweep': this.air(220, 2300, .2, .5, { q: .9, atk: .06 }); this.grit(420, 1300, .2, .22, { atk: .05, r: 60 }); break;
      case 'trip': this.bang(.6, 200 * r, .2); this.grit(1300, 240, .12, .34, { r: 90 }); this.air(900, 200, .18, .3, { at: .05 }); break;
      case 'slam': this.bang(.95, 128, .44); this.air(700, 120, .3, .5, { type: 'lowpass' }); this.debris(4, .24, .22, .05); break;
      case 'mount': this.duck(.06, .7); this.bang(1, 112, .4); this.grit(700, 160, .12, .3, { r: 60 }); this.metal(420, .22, .07, .3, .05, 4); this.cock(.12, .4); break;
      // 벼림질: 살에 박힌 총구에서 막힌 폭음이 쾅. 마지막은 한꺼번에 터져 나가는 펑
      case 'forge': { const p = this.pitch; this.pitch = 1; this.duck(.05, .5); this.air(7800, 1900, .05, 2.2, { type: 'highpass' }); this.grit(4200, 900, .09, .9, { r: 190, hp: 1100 }); this.bang(1.45, 146 * r / p, .6); this.sub(.6, .42, 78 / p, .004); this.thump(330 * r, 62, .1, .9); this.thump(150, 52, .07, .5, .27); this.debris(4, .3, .22, .16); this.metal(392 * p, .16, .05, .25, .004, 4); this.air(1500, 64, .5, .7, { type: 'lowpass', wet: .55, at: .03 }); this.cock(.3, .24); break; }
      case 'forgeend': this.pitch = 1; this.duck(.02, 1.6); this.air(8600, 1600, .07, 2.6, { type: 'highpass' }); this.grit(5200, 700, .16, 1, { r: 170, hp: 900 }); this.bang(1.6, 118 * r, .95); this.thump(520, 74, .2, 1.1, .004); this.air(2600, 110, .55, 1.5, { type: 'lowpass', wet: .5, at: .012, atk: .012 }); this.sub(1, 1.1, 82, .02); this.air(900, 60, 1.6, .7, { type: 'lowpass', wet: .7, at: .08, atk: .05 }); this.debris(12, 1, .32, .2); break;

      case 'shot': this.air(2600 * r, 300, .2, .4, { type: 'lowpass', wet: .4 }); this.thump(150, 50, .12, .3); break;
      // 각궁: 살을 먹이고, 당길수록 뿔이 우는 소리, 놓으면 시위가 튕긴다. 다 당긴 살은 바람보다 먼저 닿는다
      case 'nock': this.air(1900 * r, 900, .03, .14, { q: 3 }); this.thump(240, 120, .03, .14); this.grit(300, 520, .16, .05, { r: 24, q: 3, atk: .05 }); break;
      case 'notch': { const p = this.pitch; this.pitch = 1; this.metal(392 * p, .32, .05, .5, 0, 3); this.grit(260 * p, 640 * p, .14, .1, { r: 30 * p, q: 3, atk: .02 }); this.air(700, 2600 * p, .14, .08, { q: 3, atk: .05 }); break; }
      case 'bowready': this.pitch = 1; this.metal(587, .8, .1, .8, 0, 5); this.metal(1175, .5, .05, .9, .015, 3); this.air(1200, 6800, .22, .16, { q: 3, atk: .06, wet: .5 }); this.tone(98, 104, .3, .16, 'sine', 0, .2, .03); break;
      case 'bow': this.tone(300 * r, 130, .11, .24, 'triangle'); this.air(2400, 5200, .1, .16, { q: 2 }); break;
      case 'bowmid': this.tone(270 * r, 104, .16, .34, 'triangle', 0, .1); this.air(1900, 6800, .14, .28, { q: 1.8, wet: .2 }); this.thump(130, 54, .09, .3); break;
      case 'bowfull': this.duck(.35, .3); this.air(9400, 3600, .04, .8, { type: 'highpass' }); this.tone(236, 74, .24, .46, 'triangle', 0, .25); this.tone(471, 150, .16, .2, 'sawtooth', 0, .2); this.grit(6200 * r, 900, .2, .36, { r: 230, hp: 900, wet: .4 }); this.air(1400, 8400, .26, .34, { q: 1.6, wet: .5, at: .01 }); this.sub(.62, .3, 104); break;
      case 'skewer': this.air(7600 * r, 2400, .035, .5, { type: 'highpass' }); this.grit(4200 * r, 420, .16, .42, { r: 150, wet: .2 }); this.air(1200, 260, .16, .44, { q: .8, at: .006 }); this.sub(.72, .24, 122 * r, .003); break;
      case 'inhale': this.duck(.04, 4.6); this.air(300, 2100, .92, .34, { q: 1.3, atk: .7, wet: .3 }); this.air(1100, 3800, .8, .12, { q: 2.4, atk: .66, wet: .5 }); this.tone(58, 66, 1, .28, 'sine', 0, 0, .5); this.metal(196, 1.6, .06, .9, 0, 5); this.sub(.6, .26, 64); break;
      case 'awake': this.air(5200, 600, .5, .16, { q: 1, wet: .7 }); this.metal(294, 1.4, .06, 1, 0, 5); this.sub(.5, .4, 58); break;
      case 'beat': { const p = this.pitch; this.pitch = 1; this.thump(74 * p, 34, .13, .55); this.thump(62 * p, 30, .12, .36, .17); break; }
      case 'brim': this.pitch = 1; this.duck(.02, 2); this.metal(440, 1.7, .13, 1, 0, 6); this.metal(1760, 1, .05, 1, .02, 4); this.air(900, 9000, .5, .22, { q: 3, atk: .16, wet: .7 }); this.sub(.8, .5, 70); this.tone(110, 116, 1.2, .16, 'sawtooth', 0, .5, .2); break;
      case 'snipe': { const p = this.pitch; this.pitch = 1; this.duck(0, 2.2); this.air(9800, 1800, .07, 1.2 + p, { type: 'highpass' }); this.tone(190, 40, .4, .6, 'triangle', 0, .3); this.grit(7600, 260, .5 + .3 * p, .8, { r: 190, wet: .5 }); this.bang(.7 + .7 * p, 138, .6); this.air(500, 9600, .6, .6, { q: 1.1, atk: .1, wet: .6, at: .04 }); this.sub(1 + .5 * p, .9, 104); this.metal(330, 1.6, .1, 1, .02, 6); break; }
      case 'snipeend': this.air(9000, 700, .3, .8, { type: 'highpass', wet: .5 }); this.grit(3600, 130, .8, .7, { r: 74, wet: .5 }); this.bang(1.1, 120, .8, .02); this.air(4200, 70, 1.4, .7, { type: 'lowpass', wet: .7, at: .03 }); this.debris(8, .9, .26, .16); break;
      case 'boom': this.air(900, 60, .6, .95, { type: 'lowpass', wet: .35 }); this.thump(95 * r, 24, .55, .95); this.air(3400, 900, .12, .2); break;
      case 'break': this.duck(.08, .9); this.metal(494, 1.2, .17, .9, 0, 7); this.sub(1.1, .8, 96); this.grit(5600, 340, .42, .45, { r: 110, wet: .5 }); this.air(6000, 700, .4, .3, { q: .8, wet: .6 }); break;
      // 투지와 무기 스킬
      case 'will': this.sub(.4, .4, 78); this.metal(392, 1.1, .06, .8, .02, 4); this.air(400, 2600, .4, .1, { q: 2, atk: .25, wet: .5 }); break;
      case 'stance': this.duck(.22, 1.1); this.air(260, 2600, .52, .3, { q: 1.6, atk: .4, wet: .2 }); this.air(1900, 420, .42, .16, { q: 1.4, at: .54, atk: .08, wet: .3 }); this.grit(1500, 5200, .13, .16, { at: .02, r: 240, hp: 900 }); this.tone(52, 58, 1.05, .34, 'sine', 0, 0, .2); this.sub(.5, .2, 66); this.sub(.42, .2, 62, .5); break;
      case 'exhale': this.air(1500, 260, .4, .22, { q: 1.2, atk: .06, wet: .3 }); this.tone(120, 60, .2, .14, 'sine'); break;
      case 'still': this.duck(.0, 2.5); this.air(9800, 5200, .04, 1, { type: 'highpass' }); this.grit(7400, 1500, .2, .6, { r: 280, hp: 1200, wet: .3 }); this.metal(440, 2.3, .15, .9, 0, 7); this.metal(1760, 1.5, .07, 1, .01, 5); this.air(9900, 7000, .22, .3, { type: 'highpass', at: .03, wet: .6 }); this.sub(1.4, 1, 92); this.air(5200, 120, .75, .42, { type: 'lowpass', at: .03, wet: .6 }); this.tone(38, 31, .9, .5, 'sine', .1, 0, .3); break;
      case 'draw': this.grit(1700, 8200, .24, .5, { r: 320, hp: 1000, wet: .4, q: 2.4 }); this.metal(2480, .6, .09, .9, .1, 5); this.air(2200, 9000, .2, .24, { q: 3, atk: .08, wet: .4 }); break;
      case 'scut': { const p = this.pitch * r; this.air(9800, 3200, .035, .8, { type: 'highpass' }); this.grit(5600 * p, 520 * p, .19, .62, { r: 170 * p, wet: .3, hp: 320 }); this.metal(1320 * p, .36, .08, .8, 0, 5); this.sub(.95, .24, 118 * p, .004); this.air(3400 * p, 7600, .16, .12, { q: 4, at: .03, wet: .6 }); break; }
      case 'sheath': this.air(6400, 1800, .2, .16, { q: 2.4, atk: .1, wet: .5 }); this.metal(1660, .5, .13, .9, .2, 5); this.thump(210, 90, .06, .5, .2); this.air(3000, 1200, .03, .5, { at: .2 }); break;
      case 'sfinal': this.duck(.0, 1.6); this.air(9800, 2600, .07, 1.1, { type: 'highpass', wet: .3 }); this.grit(6800, 190, .8, 1, { r: 120, wet: .5 }); this.grit(3000, 120, .5, .6, { r: 60, at: .1, wet: .4 }); this.air(9900, 6200, .32, .55, { type: 'highpass', at: .02, wet: .5 }); this.metal(262, 2.6, .24, .9, 0, 7); this.metal(1046, 1.4, .1, 1, .02, 6); this.sub(1.7, 1.3, 124); this.sub(1.2, 1, 70, .11); this.air(5200, 80, 1.3, .8, { type: 'lowpass', at: .02, wet: .6 }); break;
      case 'cast': this.duck(.15, .6); this.grit(2600, 700, .16, .4, { r: 140, wet: .2 }); this.sub(.9, .4, 88); this.metal(330, .7, .1, .8, 0, 5); break;
      // 땅울림: 모을수록 높아지는 맥, 단계가 오를 때의 쇠울림, 뛰는 소리, 내려찍기. pitch 로 모은 정도를 넘겨받는다
      case 'hum': { const p = this.pitch; this.tone(46 * p, 60 * p, .22, .3 + p * .08, 'sine', 0, 0, .05); this.grit(230 * p, 560 * p, .15, .07 * p, { r: 33 * p, q: 2, atk: .04 }); break; }
      case 'surge': { const p = this.pitch; this.duck(.35, .4); this.metal(294 * p, 1, .13, .8, 0, 5); this.sub(.75, .36, 88 * p); this.air(480, 3400 * p, .32, .22, { q: 2, atk: .12, wet: .5 }); break; }
      case 'jump': this.duck(.2, .6); this.bang(.6, 140, .26); this.air(230, 2400, .36, .5, { q: 1, atk: .06 }); break;
      case 'quake': { // 쾅 하고 찍힌 다음, 땅이 갈라지며 낮게 구르고 돌이 쏟아진다
        const p = this.pitch; this.duck(0, .9 + 1.3 * p); this.bang(1.35 + .45 * p, 160 - 24 * p, .6 + .5 * p); this.metal(98, .3 + .2 * p, .14, .3, 0, 5);
        if (p > .3) this.bang(.2 + .26 * p, 112, .4 + .2 * p, .2); this.grit(300, 60, .7 + .9 * p, .2 + .14 * p, { r: 27, q: .8, at: .08, wet: .2 }); this.air(420, 60, .8 + 1.2 * p, .4 + .2 * p, { type: 'lowpass', at: .08, atk: .03, wet: .35 });
        for (let i = 0; i < 2 + 5 * p; i++) this.grit(1500 + Math.random() * 1500, 260, .05 + Math.random() * .06, .32, { r: 60 + Math.random() * 60, at: .06 + i * .07 + Math.random() * .05 }); this.debris(8 + 18 * p | 0, .6 + 1.1 * p, .42, .16); break; }
      case 'pierce': this.duck(.08, .9); this.air(9800, 2200, .06, 1, { type: 'highpass' }); this.grit(7600, 700, .4, .7, { r: 210, wet: .5 }); this.air(1500, 9000, .34, .4, { q: 1.6, wet: .5 }); this.sub(1.3, .6, 116); this.tone(196, 65, .4, .4, 'triangle', 0, .3); break;
      case 'whirl': this.air(200, 3600, .3, .6, { q: .9, atk: .09, wet: .3 }); this.grit(4200, 300, .36, .6, { atk: .05, r: 110, wet: .3 }); this.sub(1.1, .5, 92, .06); this.metal(660, .8, .09, .8, .05, 5); break;
      case 'say': this.air(700, 320, .07, .1, { type: 'lowpass' }); this.thump(120, 70, .06, .16); break;
      case 'load': this.air(2600, 1500, .04, .3, { q: 3 }); this.metal(900, .08, .07, .1, .06, 3); break;
      case 'ui': this.thump(300, 170, .05, .28); this.air(2200, 1200, .03, .16, { q: 2 }); break;
      case 'roar': this.duck(.15, 1.4); this.grit(190 * r, 560, 1, .62, { r: 36, q: 1.1, atk: .14, wet: .5 }); this.tone(88, 196, .55, .34, 'sawtooth', 0, .5, .12); this.tone(196, 62, 1, .3, 'sawtooth', .4, .6, .1); this.metal(392, 1.8, .07, .9, .1, 6); this.air(480, 3200, 1, .26, { q: 1.5, atk: .35, wet: .6 }); break;
      case 'beam': this.duck(.12, 1.2); this.air(5200, 900, .12, .6, { type: 'highpass' }); this.air(700, 2600, 2.6, .34, { q: .9, atk: .06, wet: .3 }); this.tone(98, 82, 2.7, .24, 'sawtooth', 0, .3, .05); this.tone(392, 370, 2.6, .07, 'triangle', 0, .6, .1); this.metal(660, 1.6, .08, .8, 0, 5); break;
      case 'star': this.metal(1320 * r, .7, .07, .8, 0, 4); this.tone(2100 * r, 1400 * r, .22, .06, 'sine', 0, .6); break;
      case 'dull': this.thump(96 * r, 34, .2, .8); this.thump(210 * r, 60, .09, .6); this.air(520, 120, .16, .7, { type: 'lowpass' }); break;
      case 'gong': this.metal(98, 3, .32, .8, 0, 6); this.thump(74, 42, .8, .6); this.air(400, 120, 1.2, .1, { wet: .6 }); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this.tone(f, f, .3, .1, 'triangle', i * .07, .6)); break;
    }
  },
  /* 이야기의 음악(war.js). 4 행진: 큰북과 장구, 꽹과리 위로 오르는 관악. 5 애도: 활로 길게 긋는 현 */
  bow(f, at, len, v) { for (const [k, z] of [[1, 1], [1.004, .7], [.5, .5]]) this.tone(f * k, f * k * .998, len, v * z, k < 1 ? 'triangle' : 'sawtooth', at, .7, len * .36, this.bgm); },
  march(s, at) {
    const b = this.bgm, D = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2, 392], root = [73.4, 73.4, 87.3, 98][this.bar % 4]; if (!s) this.bar++;
    if ([0, 6, 8].includes(s)) { this.tone(s === 6 ? 82 : 70, 30, .42, s ? .42 : .66, 'sine', at, .3, .002, b); this.air(420, 120, .07, .24, { type: 'lowpass', at, bus: b }); } if ([3, 5, 9, 10, 11].includes(s)) { this.tone(150, 86, .1, .15, 'sine', at, .1, .002, b); this.air(1900, 1200, .035, s === 11 ? .16 : .09, { q: 2.4, at, bus: b }); }
    if (s % 3 === 0) this.tone(1480, 1420, .14, s ? .022 : .04, 'square', at, .6, .002, b); if (!s) { this.tone(root, root, 1.9, .16, 'sawtooth', at, .3, .1, b); this.tone(root * 1.498, root * 1.498, 1.9, .07, 'sawtooth', at, .4, .14, b); }
    const M = [[0, 3, 4], [5, 4, 3], [2, 4, 5], [6, 5, 3], [0, 3, 5], [7, 6, 5], [4, 3, 2], [3, 3, 0]][this.bar % 8]; if (s % 4 === 0) { const f = D[M[s >> 2]] * 2; this.tone(f * .985, f, s === 8 ? .75 : .5, .052, 'sawtooth', at, .6, .035, b); this.tone(f * .5, f * .5, .5, .045, 'triangle', at, .4, .03, b); }
  },
  /* 봄날: 따뜻한 가야금. 낮은 현이 천천히 받치고, 높은 현이 네 마디짜리 가락을 뜯는다. 가끔 줄을 흘려(농현) 숨을 넣는다 */
  spring(s, at) {
    const N = [174.6, 196, 220, 261.6, 293.7, 349.2, 392, 440, 523.3, 587.3], B = this.bar % 8, M = [[7, , 5, 6, 7, , 8, , 7, , 5, ], [6, , 5, , 4, , 5, , , , 3, ], [5, , 6, 7, 8, , 9, , 8, , 7, ], [6, , 7, , 5, , , , , , , ], [8, , 9, , 8, 7, 6, , 7, , 5, ], [6, , 5, 4, 3, , 4, , 5, , , ], [7, , 6, 5, 4, , 5, , 3, , 4, ], [5, , , , , , , , , , , ]][B][s], low = [[0, 3], [1, 4], [3, 5], [0, 2], [2, 4], [1, 3], [2, 1], [0, 3]][B];
    if (M !== undefined) { this.pluck(N[M], at + Math.random() * .012, s ? .05 : .062); if (s % 6 === 4 && Math.random() < .5) this.pluck(N[M] * 1.122, at + .09, .02); }
    if (s === 0) this.pluck(N[low[0]] / 2, at, .07); if (s === 6) this.pluck(N[low[1]] / 2, at, .05); if (s === 3 || s === 9) this.pluck(N[low[s === 3 ? 1 : 0]], at, .02);
  },
  /* 재회: 활로 따뜻하게 긋는 현. 낮은 현이 길게 받치고 뜯는 현이 그 밑에서 걷는다 */
  warm(s, at) {
    const N = [196, 220, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3], B = this.bar % 8, M = [[4, , , , 5, , , , 6, , , ], [7, , , , , , 6, , 5, , , ], [4, , , , 5, , , , 3, , , ], [2, , , , , , , , , , , ], [4, , , , 5, , , , 7, , , ], [8, , , , , , 7, , 6, , , ], [5, , , , 4, , , , 3, , 4, ], [2, , , , , , , , , , , ]][B], root = [130.8, 110, 87.3, 98, 130.8, 110, 98, 130.8][B];
    if (M[s] !== undefined) { let l = 1; while (s + l < 12 && M[s + l] === undefined) l++; this.bow(N[M[s]], at, l * .3, .042); this.bow(N[M[s]] / 2, at + .02, l * .28, .02); }
    if (!s) { this.bow(root, at, 3.1, .046); this.bow(root * 1.498, at, 3.1, .026); } if (s % 3 === 0) this.pluck(root * [2, 3, 4, 3][s / 3], at, .026);
  },
  /* 장근쌤의 무대. 네 박 북 위에 장구의 덩 덕 쿵덕, 꽹과리, 태평소처럼 꺾어 부는 전자 피리가 얹힌다. 10 은 더 빠르고, 낮은 합창과 종이 붙는다 */
  rave(s, at, big) {
    const b = this.bgm, B = this.bar % 8, root = [73.4, 73.4, 87.3, 65.4, 73.4, 98, 87.3, 110][B], N = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2, 392, 440, 523.3];
    if (s % 3 === 0) { this.tone(148, 40, .2, .5, 'sine', at, 0, .002, b); this.air(3200, 600, .02, .12, { at, bus: b }); } if (s % 3 === 2 || s % 3 === 1 && B % 2) this.air(8200, 6400, .035, s % 3 === 2 ? .1 : .04, { type: 'highpass', at, bus: b });
    if (s === 3 || s === 9) { this.air(1900, 900, .13, .26, { q: .8, at, bus: b, wet: .2 }); this.tone(210, 140, .1, .12, 'triangle', at, 0, .002, b); }
    if ([0, 6].includes(s)) this.tone(s ? 92 : 78, 42, .26, .26, 'sine', at, .1, .002, b); if ([2, 4, 5, 8, 10, 11].includes(s)) { this.air(2300, 1500, .035, s === 11 || s === 5 ? .17 : .1, { q: 3, at, bus: b }); this.tone(190, 120, .07, .07, 'sine', at, 0, .002, b); }
    if ([0, 4, 6, 10].includes(s)) this.tone(1500, 1440, .13, s ? .02 : .034, 'square', at, .6, .002, b);
    if (s % 3) { const f = root * (s % 6 > 3 ? 2 : 1); this.tone(f, f * .996, .13, .13, 'sawtooth', at, 0, .006, b); this.tone(f * 1.006, f, .13, .07, 'square', at, 0, .006, b); }
    { const A = [0, 2, 4, 7][s % 4] + (B % 4 === 3 ? 1 : 0); this.tone(N[A] * 4, N[A] * 4, .07, big ? .024 : .018, 'square', at, .45, .002, b); }
    const M = [[7, , , 8, , 7, 6, , 5, 6, , ], [5, , , 4, , 5, 3, , , , , ], [5, , 6, 7, , , 8, , 9, 8, , 7], [6, , , , , , 7, 6, 5, , , ], [7, , , 8, , 9, 8, , 7, 6, , 5], [4, , , 5, , , 6, , 7, , , ], [8, , 7, 6, , 5, 6, , , 4, , ], [5, , , , , , , , 3, 4, 5, 6]][B][s];
    if (M !== undefined && this.bar > 1) { const f = N[M] * 2, l = big ? .3 : .34; this.tone(f * .94, f, .06, .034, 'sawtooth', at, .4, .004, b); this.tone(f, f * 1.004, l, .05, 'sawtooth', at + .05, .55, .01, b); this.tone(f * .5, f * .502, l, .04, 'square', at + .05, .3, .01, b); }
    if (big && !s) { for (const k of [1, 1.498, 2, 2.378]) this.tone(root * 2 * k, root * 2 * k * 1.003, 1.8, .032, 'sawtooth', at, .8, .4, b); this.metal(root * 4, 2.2, .06, .9, at, 5, b); } if (big && s === 6 && B % 2) this.metal(root * 6, 1.4, .035, .9, at, 4, b); if (s === 11) this.bar++;
  },
  /* 장단. 9 와 10 은 장근쌤의 무대다(sir.js, byeongja.js. 곡 없이 늘 합성한다). music 0 없음, 1 고요, 2 전투, 3 보스, 4 행진, 5 애도, 6 길 위(5 와 같은 가락을 뜯는다), 7 봄날, 8 재회. 2 부터는 세 곡이 울리고(SCORE), 아래의 합성은 곡을 못 푸는 곳에서만 쓴다. 북, 장구 채편, 꽹과리, 뜯는 현 */
  pluck(f, at, v) { this.tone(f * 1.012, f, .9, v, 'triangle', at, .45, .003, this.bgm); this.tone(f * 2, f * 2, .35, v * .35, 'sawtooth', at, .2, .002, this.bgm); },
  tick() {
    if (!this.ctx) return; this.tune(); if (!this.music || !this.on || this.song || SCORE[this.music] && this.songs[SCORE[this.music][0]] !== false) { this.next = 0; return; } // 곡이 있으면 합성한 장단은 쉰다
    const now = this.ctx.currentTime, m = this.music, len = m === 10 ? .144 : m === 9 ? .1587 : m === 8 ? .32 : m === 7 ? .3 : m === 6 ? .4 : m === 5 ? .62 : m === 4 ? .168 : m === 3 ? .148 : m === 2 ? .178 : .36; if (this.next < now) this.next = now + .05;
    while (this.next < now + .15) {
      const s = this.step++ % 12, at = this.next - now, sc = [146.8, 174.6, 196, 220, 261.6, 293.7, 349.2], b = this.bgm; if (m === 4) { this.march(s, at); this.next += len; continue; } if (m > 8) { this.rave(s, at, m > 9); this.next += len; continue; } if (!s) this.bar++;
      if (m === 5) { const L = [220, 0, 261.6, 0, 293.7, 261.6, 220, 0, 174.6, 196, 146.8, 0], f = L[s] * (this.bar % 2 && s > 5 ? 1.122 : 1); if (f) this.bow(f * 2, at, L[(s + 1) % 12] ? .75 : 1.6, .034); if (s % 4 === 0) this.bow([73.4, 87.3, 65.4][s >> 2], at, 2.6, .05); this.next += len; continue; }
      if (m === 8) { this.warm(s, at); this.next += len; continue; } if (m === 7) { this.spring(s, at); this.next += len; continue; }
      if (m === 6) { const L = [220, 0, 261.6, 0, 293.7, 261.6, 220, 0, 174.6, 196, 146.8, 0], f = L[s] * (this.bar % 2 && s > 5 ? 1.122 : 1); if (f) this.pluck(f * 2, at, .05); if (s % 6 === 0) this.pluck([110, 87.3, 98, 73.4][this.bar % 2 * 2 + s / 6], at, .06); if (s % 6 === 3) this.pluck(146.8, at, .028); this.next += len; continue; } // 나중에 현으로 다시 울릴 가락을 가볍게 뜯는다
      if (m > 1) {
        if ([0, 3, 7, 9].includes(s)) { this.tone(s ? 98 : 78, s ? 52 : 36, s ? .2 : .32, s ? .26 : .5, 'sine', at, .12, .002, b); this.air(600, 200, .03, .12, { at, bus: b }); }
        if ([2, 5, 8, 10, 11].includes(s)) this.air(2100, 1500, .03, s === 11 ? .13 : .07, { q: 3, at, bus: b });
        if (m === 3 && [0, 4, 6, 10].includes(s)) this.tone(1480, 1430, .12, .028, 'square', at, .5, .002, b);
        if (m === 3 && s % 3 === 0) this.tone(73.4 * (this.bar % 4 > 2 ? 1.189 : 1), 73, .2, .16, 'sawtooth', at, 0, .01, b);
      }
      const mel = [0, 3, 2, 4, 3, 1, 0, 5][(this.bar * 3 + (s >> 2)) % 8]; if (s % 4 === 0 && Math.random() < (m === 1 ? .55 : .62)) this.pluck(sc[mel] * (m === 3 ? 1 : Math.random() < .2 ? 2 : 1), at, .075); else if (Math.random() < .06) this.pluck(sc[Math.random() * 7 | 0], at, .04);
      this.next += len;
    }
  }
};
