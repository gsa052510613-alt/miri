'use strict';
/* 화면, 입력, 저장, 메인 루프 */
const $ = id => document.getElementById(id);
const KEY = 'sewol-front-v1';
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign(this.get(), v))); } catch { /* 저장 불가 환경 */ } } };
const COARSE = matchMedia('(pointer: coarse)').matches;
const unlocked = () => WEAPON_ORDER.slice(0, ALL_ARMS || G.loop || G.hunt ? 5 : G.stage + 1);
const KEYS = /(WASD|마우스 (?:왼쪽|오른쪽)(?: 단추)?|(?:왼쪽|공격|패링|회피|스킬) 단추|좌클릭|우클릭|스페이스|\b[EQ]\b)/;
let hintT = 0, shoutT = 0, snap = null, picks = [];

const UI = {
  show(id) {
    for (const s of ['title', 'card', 'perk', 'dialog']) $(s).hidden = s !== id;
    const play = !id; $('hud').hidden = !play; $('touch').hidden = !(play && input.touch); document.body.classList.toggle('play', play); document.body.classList.toggle('touch', input.touch);
    if (!play) { releaseAll(); if (id !== 'dialog') G.says = []; $('shout').classList.remove('on'); }
    const b = id && ($(id).querySelector('button.main:not([hidden])') || $(id).querySelector('button')); if (b && !COARSE) b.focus({ preventScroll: true });
  },
  save() { if (G.camp) return; store.set({ run: { stage: G.stage, loop: G.loop, perks: G.perks, loadout: G.loadout, stats: G.run } }); },
  shout(a, b, t) { $('shout').innerHTML = `<b>${a}</b><span>${b || ''}</span>`; $('shout').className = 'on' + (G.intro > 0 || t > 3 ? '' : ' small'); shoutT = t; },
  /* 조작 안내. 누를 단추는 옥빛 자판 모양으로 띄우고, 새 글이 뜰 때 한 번 번쩍여 눈에 띄게 한다 */
  hint(s, t = 4) {
    const h = $('hint'), fresh = !h.classList.contains('on') || h.textContent !== s; hintT = t; if (!fresh) return;
    h.replaceChildren(...s.split(KEYS).map((v, i) => { if (!(i % 2)) return v; const b = document.createElement('kbd'); b.textContent = v; return b; })); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
  },
  /* 무기마다 투지가 처음 찼을 때 한 번 알려 준다 */
  skillHint() { const k = curW(), w = WEAPONS[k].skill; this.told = this.told || {}; if (this.told[k] || G.loop) return; this.told[k] = 1; this.hint(`투지가 가득 찼다. ${input.touch ? '스킬 단추' : 'Q'}, ${w.name}: ${w.use}`, 6); },
  room() {
    this.show(null); const S = tale(STAGES[G.stage]);
    $('where').innerHTML = `<b>${S.name}</b>${S.place}, ${G.hunt || G.duel ? `${lv().name}<br><span id="clock"></span>` : G.room < 2 ? `${G.room + 1}/2 전투` : '결전'}`;
    this.slots();
    if (G.stage === 0 && G.room === 0 && !G.loop) tutorial.start(); if (G.stage === 5) this.hint('머리를 벤다. 몸은 빛이라 칼이 닿지 않는다', 6);
  },
  /* 왼쪽 아래의 무기 칸 */
  slots() {
    $('slots').innerHTML = G.loadout.map((w, i) => `<div data-i="${i}"><img src="${Pix.icon(w)}" alt=""><span>${G.loadout.length > 1 && !input.touch ? `${i + 1} ` : ''}${WEAPONS[w].name}<br><em></em></span><i></i></div>`).join('');
  },
  card() {
    G.mode = 'card'; Sound.music = 1; Sound.play('gong'); $('cHead').textContent = G.hunt ? '난이도와 순위' : '몸과 숙련'; $('cGo').textContent = G.hunt ? '토벌 시작' : '출전'; if (G.hunt) return Hunt.card();
    const S = tale(STAGES[G.stage]), a = AGES[G.stage], prev = AGES[G.stage - 1], w = WEAPONS[S.weapon], open = unlocked();
    if (!ALL_ARMS && !G.loop && !G.loadout.includes(S.weapon)) { if (G.loadout.length >= CARRY) G.loadout.shift(); G.loadout.push(S.weapon); }
    snap = { perks: G.perks.slice() };
    $('cName').textContent = S.name; $('cYear').textContent = `${S.year}. ${S.place}${G.loop ? `. ${G.loop + 1}회차` : ''}`;
    $('cFace').style.background = ''; $('cFace').src = Pix.portrait(G.stage); $('cMono').textContent = S.mono + (ALL_ARMS || G.loop ? '' : `\n${w.name}. ${w.memo}`);
    $('cStats').innerHTML = STAT_ROWS.map(([n, f]) => { const v = f(a), p = prev && f(prev); return `<div class="stat${prev && v < p ? ' down' : ''}"><span>${n}</span><div><b style="width:${v * 100}%"></b>${prev ? `<i style="left:${p * 100}%"></i>` : ''}</div></div>`; }).join('');
    document.querySelector('#card .note').hidden = !prev; this.arms(open);
  },
  /* 지닐 무기를 고르고 화면을 연다 */
  arms(open) {
    const draw = () => {
      $('cCount').textContent = open.length > CARRY ? `${G.loadout.length}/${CARRY}` : '';
      $('cWeapons').innerHTML = open.map(k => `<button data-w="${k}" aria-pressed="${G.loadout.includes(k)}"><img src="${Pix.icon(k)}" alt=""><b>${WEAPONS[k].name}</b><span>${WEAPONS[k].use}<em>${WEAPONS[k].parry}</em><em class="sk">${input.touch ? '스킬' : 'Q'} ${WEAPONS[k].skill.name}: ${WEAPONS[k].skill.use}</em></span></button>`).join('');
    };
    $('cWeapons').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const k = b.dataset.w, i = G.loadout.indexOf(k);
      if (i >= 0) { if (G.loadout.length > 1) G.loadout.splice(i, 1); } else { if (G.loadout.length >= CARRY) G.loadout.shift(); G.loadout.push(k); }
      Sound.play('ui'); draw(); $('cWeapons').querySelector(`[data-w=${k}]`).focus();
    };
    draw(); this.show('card'); $('cGo').focus({ preventScroll: true }); $('card').scrollTop = 0;
  },
  begin() { if (G.hunt) return Hunt.begin(); G.room = 0; G.said = {}; applyPerks(); this.save(); makePlayer(); startRoom(); },
  perks() {
    const pool = PERKS.filter(p => !G.perks.includes(p.id)); picks = []; while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.random() * pool.length | 0, 1)[0]);
    $('perks').innerHTML = picks.map((p, i) => `<button data-i="${i}"><b>${p.name}</b><span class="up">${p.up}</span></button>`).join('');
    if (!picks.length) { G.room++; startRoom(); return; }
    this.show('perk');
  },
  dialog(html, on) { $('dialogBody').innerHTML = html; $('dialog').onclick = e => { const b = e.target.closest('button[data-a]'); if (b) { Sound.play('ui'); on(b.dataset.a); } }; this.show('dialog'); },
  dead() {
    if (G.hunt) return Hunt.dead(); if (G.duel) return Duel.dead(); const S = tale(STAGES[G.stage]);
    const here = lv().again === 2 && G.room > 0 || lv().again > 0 && G.room === 2; // 쉬움은 그 방에서, 보통은 보스 앞에서 다시 싸운다
    this.dialog(`<h2>쓰러졌다</h2><p>${S.year.split(', ')[1]}. 아직 죽지는 않았다.\n${here ? G.room === 2 ? '보스 앞에서 다시 일어선다.' : '이 자리에서 다시 일어선다.' : '이 전장의 처음부터 다시 일어선다.'}</p>${G.level ? '<p>너무 버거우면 처음 화면의 설정이나 멈춤 화면에서 난이도를 낮출 수 있다.</p>' : ''}<footer><button data-a="home">처음으로</button>${here ? '<button data-a="card">전장 처음부터</button>' : ''}<button data-a="${here ? 'here' : 'card'}" class="main">다시 일어선다</button></footer>`,
      a => {
        if (a === 'here') { const w = P.w; makePlayer(); P.w = w; startRoom(); return; }
        G.perks = snap.perks.slice(); if (a === 'home') { this.save(); home(); } else { applyPerks(); this.card(); }
      });
  },
  pause() {
    if (Story.live) return Story.pause(); if (G.mode !== 'play') return; G.mode = 'pause'; Sound.music = 0; if (G.hunt) return Hunt.pause(); if (G.duel) return Duel.pause();
    const own = G.perks.map(id => PERKS.find(p => p.id === id));
    this.dialog(`<h2>멈춤</h2>${own.length ? `<p>지금까지의 변질</p><dl>${own.map(p => `<dt>${p.name}</dt><dd>${p.up}</dd>`).join('')}</dl>` : '<p>아직 변한 곳이 없다.</p>'}${settingsHtml()}<footer><button data-a="home">처음으로</button><button data-a="go" class="main">계속하기</button></footer>`,
      a => a === 'home' ? (G.perks = snap.perks.slice(), home()) : this.resume());
    bindSettings();
  },
  resume() { if (Story.live) return Story.resume(); if (Grip.need()) Grip.hold(); G.mode = 'play'; Sound.music = G.boss ? 3 : 2; this.show(null); if (P) P.s = calcStats(); },
  ending() {
    G.mode = 'end'; Sound.music = 1; const r = G.run, m = Math.floor(r.time / 60), s = Math.floor(r.time % 60), next = G.loop + 1;
    store.set({ run: { stage: 0, loop: next, perks: [], loadout: G.loadout, stats: { parry: 0, exec: 0, falls: 0, time: 0 } }, hunt: Object.assign(Hunt.data(), { open: 1 }) });
    this.dialog(`<h2>다섯 번째 겨울 뒤</h2><p>${ENDING}</p><dl><dt>난이도</dt><dd>${lv().name}</dd><dt>쳐낸 칼과 화살</dt><dd>${r.parry}번</dd><dt>무너뜨려 벤 적</dt><dd>${r.exec}명</dd><dt>쓰러진 횟수</dt><dd>${r.falls}번</dd><dt>전장에서 보낸 시간</dt><dd>${m}분 ${s}초</dd></dl><p>${ALL_ARMS ? '다음 생의' : '다음 생에는 다섯 무기 가운데 어느 것이든 골라 시작한다.'} 적은 더 질기고 아프다.</p><p><b>광성 토벌이 열렸다.</b> 다섯 전장의 하늘에 떠 있던 별이 내려온다. 처음 화면에서 언제든 도전할 수 있다.</p><footer><button data-a="home">처음으로</button><button data-a="loop">${next + 1}회차 시작</button><button data-a="hunt" class="main">광성 토벌</button></footer>`,
      a => a === 'home' ? home() : a === 'hunt' ? Hunt.open() : load());
  },
  how() {
    this.dialog(`<h2>조작과 규칙</h2>
      <div class="rule"><svg viewBox="-28 -28 56 56"><circle r="22" fill="none" stroke="#e8ac3e" stroke-width="9"/><circle r="22" fill="none" stroke="#fff" stroke-width="3"/><circle r="6" fill="#241726"/></svg><div>노란 고리가 나를 향해 줄어든다. 금빛 띠에 들어와 하얗게 변하는 순간 <b>패링</b>한다. 성공하면 적이 튕겨 나가고, 바로 이어 치면 강한 <b>반격</b>이 나간다.</div></div>
      <div class="rule"><svg viewBox="-28 -28 56 56"><circle r="20" fill="none" stroke="#66505a" stroke-width="3" stroke-dasharray="5 6"/><path d="M-20 0A20 20 0 0 1 20 0" fill="none" stroke="#e8ac3e" stroke-width="9"/><circle r="6" fill="#241726"/></svg><div>패링은 몇 번이든 쓸 수 있다. 다만 <b>헛치면</b> 잠깐 동안 판정이 절반으로 짧아지니, 마구 누르지 말고 고리를 본다. 보스의 연격은 끝까지 이어서 쳐낼 수 있다.</div></div>
      <div class="rule"><svg viewBox="-28 -28 56 56"><path d="M-22 12C-14-14 8-22 23-15 8-13-4-4-8 12z" fill="#fff" stroke="#241726" stroke-width="4"/><path d="M-19 20H20" stroke="#6f9bd1" stroke-width="6"/></svg><div>투지가 가득 차면 <b>무기 스킬</b>을 쓴다. 투지 하나를 모든 무기가 나눠 쓴다. 환도는 1초 안에 노란 공격을 받아치면 시간을 멈추고 벤다. 못 받아치면 투지 절반을 잃는다.</div></div>
      <div class="rule"><svg viewBox="0 0 56 56"><circle cx="28" cy="28" r="24" fill="#a3281b" stroke="#ff4a30" stroke-width="4"/><path d="M12 40 40 12M20 46 46 20M10 28 28 10" stroke="#ffd9c8" stroke-width="3" opacity=".6"/></svg><div>붉은 빗금 장판은 막을 수 없다. 붉은 고리가 다 닫히기 전에 <b>회피</b>하거나 바위 뒤에 숨는다. 적의 머리 위에 붉은 <b>危</b> 가 뜨면 적 쪽으로 굴러 <b>파고들</b> 수 있다. 자세가 크게 깎인다.</div></div>
      <div class="rule"><svg viewBox="0 0 56 56"><circle cx="17" cy="28" r="12" fill="#241726" stroke="#e8ac3e" stroke-width="5"/><circle cx="41" cy="28" r="12" fill="#241726" stroke="#e0281c" stroke-width="5"/></svg><div>공격하려는 적은 몸에 테두리가 선다. <b>금빛</b>은 쳐낼 수 있고 <b>붉은빛</b>은 피해야 한다. 푸른빛은 받아치려는 자세이니 때리지 않는다.</div></div>
      <div class="rule"><svg viewBox="0 0 56 56"><path d="M6 14H26M2 28H22M6 42H26" stroke="#66505a" stroke-width="4"/><circle cx="40" cy="28" r="10" fill="#241726"/></svg><div>회피는 <b>연달아 두 번</b>까지 이어진다. 두 번 구르면 0.3초쯤 숨을 고른 뒤에 다시 구를 수 있다. 구르다가 바로 패링할 수도 있다.</div></div>
      <div class="rule"><svg viewBox="-28 -28 56 56"><path d="M0-22 4-4 22 0 4 4 0 22-4 4-22 0-4-4z" transform="rotate(45)" fill="none" stroke="#66505a" stroke-width="3" stroke-dasharray="7 5"/></svg><div>흐린 점선 고리는 속임수다. 띠에 닿기 전에 흩어진다. 다음 금빛 고리를 기다린다.</div></div>
      <dl><dt>이동, 조준</dt><dd>WASD, 마우스</dd><dt>공격</dt><dd>좌클릭 (각궁은 길게 당겼다 놓기)</dd><dt>패링, 방어</dt><dd>우클릭 (누르고 있으면 방어)</dd><dt>회피</dt><dd>E 또는 스페이스</dd><dt>무기 스킬</dt><dd>Q (투지가 가득 찼을 때)</dd><dt>무기 교체</dt><dd>R, 휠, 1 2</dd><dt>일시정지</dt><dd>Esc</dd></dl>
      <p>휴대폰에서는 왼쪽을 밀어 움직이고 오른쪽 단추로 싸운다. 조준은 자동이다.\n자세 게이지가 차서 무너진 적은 한 번에 벨 수 있고, 보스는 크게 다친다. 보스는 목숨이 여럿이고, 하나를 잃을 때마다 싸우는 방식이 바뀐다. 쉬는 틈에 너무 욕심내면 받아친다.</p>
      <footer><button data-a="x" class="main">닫기</button></footer>`, () => this.show('title'));
  },
  /* 새로 시작할 때 고른다. 고르면 바로 시작한다 */
  level(had) {
    this.dialog(`<h2>난이도</h2><p>${had ? '고르면 지금까지의 기록을 지우고 열여섯부터 다시 시작한다.\n' : ''}난이도는 멈춤 화면에서 언제든 바꿀 수 있다.</p><div class="levels">${LEVELS.map((l, i) => `<button data-a="${i}"${i === G.level ? ' class="main"' : ''}><b>${l.name}</b><span>${l.use}</span><em>${l.fall}</em></button>`).join('')}</div><footer><button data-a="no">취소</button></footer>`,
      a => { if (a === 'no') return home(); setLevel(+a); saveOpts(); store.set({ run: null }); fresh(); });
  },
  settings() { this.dialog(`<h2>설정</h2>${settingsHtml()}<footer><button data-a="x" class="main">닫기</button></footer>`, home); bindSettings(); },
  hud(dt) {
    if (hintT > 0 && (hintT -= dt) <= 0) $('hint').classList.remove('on');
    if (shoutT > 0 && (shoutT -= dt) <= 0) $('shout').classList.remove('on');
    document.body.classList.toggle('sight', !!(G.skill && G.skill.fp && G.mode === 'play')); if (G.mode !== 'play' || !P) return; if ($('clock')) { const s = mmss(G.run.time); if ($('clock').textContent !== s) $('clock').textContent = s; }
    $('hp').style.transform = `scaleX(${P.hp / P.s.hpMax})`; $('hpText').textContent = `${Math.ceil(P.hp)} / ${P.s.hpMax}`;
    $('st').style.transform = `scaleX(${P.st / P.s.stMax})`; $('st').parentNode.classList.toggle('low', P.st < 15);
    const wi = $('will'), full = P.will >= 100, sk = WEAPONS[curW()].skill.name; wi.style.setProperty('--v', P.chg ? P.chg.p : P.will / 100); wi.classList.toggle('on', full); wi.classList.toggle('use', P.stance > 0 || !!G.skill || !!P.act || !!P.chg); if ($('willName').textContent !== sk) $('willName').textContent = sk; const tb = $('skillBtn'); tb.style.setProperty('--v', P.will * 3.6 + 'deg'); tb.classList.toggle('on', full);
    for (const el of $('slots').children) {
      const i = +el.dataset.i, k = G.loadout[i]; el.classList.toggle('on', i === P.w);
      if (k === 'chongtong') { const g = WEAPONS[k].mag; el.querySelector('em').textContent = P.ammo ? '●'.repeat(P.ammo) + '○'.repeat(Math.max(0, g - P.ammo)) : '장전 중'; el.lastChild.style.width = P.ammo >= g ? '100%' : P.load * 100 + '%'; }
      if (k === 'gakgung') el.lastChild.style.width = P.crit && !P.draw ? '100%' : bowPull() * 100 + '%';
    }
    const b = G.boss; $('boss').hidden = !b;
    if (b) { const v = `scaleX(${clamp(b.hp / b.hpMax, 0, 1)})`; $('bossHp').style.transform = v; $('bossLag').style.transform = v; $('bossPosture').style.width = (b.stag > 0 ? 100 : b.post / b.postMax * 100) + '%'; $('bossPosture').parentNode.classList.toggle('full', b.stag > 0 || b.gather > 0); const n = b.lives + '/' + b.livesMax; if ($('lives').dataset.n !== n) { $('lives').dataset.n = n; $('lives').innerHTML = Array.from({ length: b.livesMax }, (_, i) => `<i class="${i < b.lives ? '' : 'off'}"></i>`).join(''); } if ($('bossName').textContent !== b.name) { $('bossName').textContent = b.name; $('bossAlias').textContent = b.alias.split(', ')[0]; } }
  }
};

/* ───────── 광성 토벌: 숨은 보스와 순위 ─────────
   이야기와 따로 돈다. 무기 둘만 고르고, 몸과 변질은 누구나 같다. 기록은 이 브라우저에 남고, 기록 글로 주고받을 수 있다 */
const mmss = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const GRADES = [[180, '장원'], [240, '갑과'], [330, '을과'], [1e9, '병과']], gradeOf = t => GRADES.find(g => t <= g[0])[1];
const Hunt = {
  data() { return Object.assign({ open: 0, name: '', level: null, arms: null, board: [] }, store.get().hunt); },
  save(v) { store.set({ hunt: Object.assign(this.data(), v) }); },
  get ready() { const s = store.get(); let h = ''; try { h = decodeURIComponent(location.hash); } catch { /* 깨진 주소 */ } return !!this.data().open || (s.run && s.run.loop > 0) || h === '#광성'; },
  open() {
    const d = this.data(); if (!G.hunt) G.base = G.level; G.hunt = true; const own = (d.arms || G.loadout || []).filter(k => WEAPONS[k]); for (const k of WEAPON_ORDER) if (own.length < CARRY && !own.includes(k)) own.push(k);
    Object.assign(G, { stage: 5, loop: 0, room: 2, perks: PERKS.map(p => p.id), loadout: own.slice(0, CARRY) }); setLevel(LEVELS[d.level] ? d.level : G.level); UI.card();
  },
  close() { if (!G.hunt) return; G.hunt = false; G.stage = 0; G.room = 0; G.perks = []; setLevel(G.base); },
  top(l) { return this.data().board.filter(r => r.l === l).sort((a, b) => a.t - b.t); },
  rows(l, n, mark) { const L = this.top(l).slice(0, n); return L.length ? `<ol class="board">${L.map((r, i) => `<li${r === mark || mark && r.t === mark.t && r.n === mark.n ? ' class="me"' : ''}><i>${i + 1}</i><b>${esc(r.n)}</b><span>${r.w.map(k => WEAPONS[k].name).join(', ')}</span><em>${r.h ? `${r.h}대 맞음` : '무상'}</em><u>${gradeOf(r.t)}</u><strong>${mmss(r.t)}</strong></li>`).join('')}</ol>` : '<p class="none">아직 아무도 별을 떨어뜨리지 못했다.</p>'; },
  tabs() { return `<div class="lvs">${LEVELS.map((l, i) => `<button data-l="${i}" aria-pressed="${i === G.level}">${l.name}</button>`).join('')}</div>`; },
  card() {
    const S = STAGES[5]; snap = { perks: [] }; $('cName').textContent = S.name; $('cYear').textContent = `${S.year}. ${S.place}`; $('cFace').src = Pix.portrait(5); document.querySelector('#card .note').hidden = true;
    $('cMono').textContent = `${S.mono}\n변질 열두 가지를 모두 지니고 겨루며, 걸린 시간으로 순위를 매긴다.`; $('cFace').style.background = 'linear-gradient(#17164a,#4a4fae 62%,#2a2d60 62%,#20224c)';
    const side = () => { $('cStats').innerHTML = this.tabs() + this.rows(G.level, 5) + '<button data-board>순위표와 기록 글</button>'; };
    $('cStats').onclick = e => { const b = e.target.closest('button'); if (!b) return; Sound.play('ui'); if ('board' in b.dataset) return this.board(); setLevel(+b.dataset.l); this.save({ level: G.level }); side(); $('cStats').querySelector('[aria-pressed=true]').focus(); }; side(); UI.arms(unlocked());
  },
  begin() { this.save({ level: G.level, arms: G.loadout.slice() }); G.room = 2; G.said = {}; G.run = { parry: 0, exec: 0, falls: 0, time: 0, hits: 0 }; applyPerks(); makePlayer(); startRoom(); },
  left() { const b = G.boss; return b ? `${b.phase}번째 국면, 남은 별 ${b.lives}개` : ''; },
  dead() {
    const b = G.boss, all = b ? 1 - (b.lives - 1 + b.hp / b.hpMax) / b.livesMax : 0; UI.dialog(`<h2>별이 높다</h2><p>${this.left()}. 전체의 ${Math.round(all * 100)}%까지 깎았다.\n${mmss(G.run.time)} 동안 버텼다.</p><footer><button data-a="home">처음으로</button><button data-a="card">무기와 난이도 바꾸기</button><button data-a="go" class="main">다시 도전한다</button></footer>`, a => a === 'home' ? home() : a === 'card' ? UI.card() : this.begin());
  },
  pause() {
    UI.dialog(`<h2>멈춤</h2><p>${this.left()}. ${mmss(G.run.time)}째 싸우고 있다. 멈춘 동안에는 시간이 가지 않는다.</p>${settingsHtml()}<footer><button data-a="home">처음으로</button><button data-a="card">무기와 난이도 바꾸기</button><button data-a="go" class="main">계속하기</button></footer>`, a => a === 'home' ? home() : a === 'card' ? UI.card() : UI.resume()); bindSettings();
  },
  /* 토벌에 성공했다. 이름을 적으면 순위에 오른다 */
  won() {
    G.mode = 'end'; Sound.music = 1; const q = G.run, r = { n: '', t: Math.round(q.time * 10) / 10, h: q.hits || 0, w: G.loadout.slice(), l: G.level, d: Date.now() }, at = this.top(r.l).filter(x => x.t <= r.t).length + 1;
    UI.dialog(`<h2>별이 졌다</h2><p>${lv().name} 난이도에서 광성을 토벌했다. 지금 기록으로 ${at}위.</p><dl><dt>걸린 시간</dt><dd><b>${mmss(r.t)}</b> (${gradeOf(r.t)})</dd><dt>맞은 횟수</dt><dd>${r.h ? `${r.h}번` : '한 번도 맞지 않았다'}</dd><dt>쳐낸 공격</dt><dd>${q.parry}번</dd><dt>무너뜨려 벤 횟수</dt><dd>${q.exec}번</dd><dt>든 무기</dt><dd>${r.w.map(k => WEAPONS[k].name).join(', ')}</dd></dl><label>이름 <input type="text" id="oName" maxlength="8" autocomplete="off" value="${esc(this.data().name)}" placeholder="이름 없는 병사"></label><footer><button data-a="home">남기지 않기</button><button data-a="put" class="main">순위에 올린다</button></footer>`,
      a => { if (a === 'home') return home(); r.n = $('oName').value.trim().slice(0, 8) || '이름 없는 병사'; this.save({ name: $('oName').value.trim().slice(0, 8), open: 1 }); this.add(r); this.board(r); });
    $('oName').focus(); $('oName').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('dialogBody').querySelector('[data-a=put]').click(); };
  },
  /* 난이도마다 열까지만 남긴다 */
  add(r) { const b = this.data().board; if (b.some(x => x.n === r.n && x.t === r.t && x.l === r.l)) return false; b.push(r); this.save({ board: LEVELS.flatMap((_, l) => b.filter(x => x.l === l).sort((p, q) => p.t - q.t).slice(0, 10)) }); return true; },
  board(mark, msg) {
    const me = mark && !mark.f ? mark : this.top(G.level).find(r => !r.f && r.n === (this.data().name || '이름 없는 병사')); UI.dialog(`<h2>토벌 순위</h2>${this.tabs()}${this.rows(G.level, 10, mark)}<p class="tip">순위는 이 브라우저에 남는다. 기록 글을 주고받으면 친구의 기록도 함께 줄을 세운다.</p>${me ? `<label>내 기록 글 <input type="text" id="oCode" readonly value="${this.code(me)}"><button data-a="copy">복사</button></label>` : ''}<label>친구 기록 글 <input type="text" id="oAdd" autocomplete="off" placeholder="받은 글을 붙여 넣는다"><button data-a="add">올리기</button></label><p class="msg" role="status">${msg || ''}</p><footer><button data-a="home">처음으로</button><button data-a="card" class="main">다시 도전한다</button></footer>`,
      a => {
        if (a === 'home') return home(); if (a === 'card') return UI.card(); const say = s => { $('dialogBody').querySelector('.msg').textContent = s; };
        if (a === 'copy') { const i = $('oCode'), old = () => { i.select(); try { return document.execCommand('copy'); } catch { return false; } }, ok = b => say(b ? '기록 글을 복사했다. 친구에게 보내면 된다.' : '복사가 막혀 있다. 글을 직접 골라 복사한다.'); if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(() => ok(true), () => ok(old())); else ok(old()); }
        if (a === 'add') { const r = this.read($('oAdd').value); if (!r) return say('읽을 수 없는 기록 글이다. 빠진 글자가 없는지 살핀다.'); const fresh = this.add(r); setLevel(r.l); this.board(r, fresh ? '친구의 기록을 순위에 올렸다.' : '이미 올라 있는 기록이다.'); }
      });
    $('dialogBody').querySelector('.lvs').onclick = e => { const b = e.target.closest('button'); if (b) { Sound.play('ui'); setLevel(+b.dataset.l); this.save({ level: G.level }); this.board(); } };
  },
  /* 기록 글: 이름과 기록을 담은 짧은 글. 뒤의 확인 글자는 옮기다 틀린 것을 거른다 */
  sum: s => { let h = 2166136261; for (const c of '광성' + s) h = Math.imul(h ^ c.codePointAt(), 16777619); return (h >>> 0).toString(36); },
  code(r) { const s = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([r.n, Math.round(r.t * 10), r.h, r.w.map(k => WEAPON_ORDER.indexOf(k)), r.l, Math.round(r.d / 1000)])))).replace(/=+$/, ''); return `KS1.${s}.${this.sum(s)}`; },
  read(v) {
    const m = /KS1\.([A-Za-z0-9+/]+)\.([a-z0-9]+)/.exec(v || ''); if (!m || this.sum(m[1]) !== m[2]) return null;
    try { const [n, t, h, w, l, d] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt()))), arms = w.slice(0, CARRY).map(i => WEAPON_ORDER[i]); if (!(t > 0 && t < 36000 && h >= 0) || !LEVELS[l] || !arms.length || arms.includes(undefined)) return null; return { n: String(n).slice(0, 8), t: t / 10, h: h | 0, w: arms, l, d: d * 1000, f: 1 }; } catch { return null; }
  }
};

/* ───────── 보스전 체험 ─────────
   보스, 시작할 국면, 난이도, 무기를 골라 곧바로 싸운다. 이야기 기록(run)과 토벌 순위는 건드리지 않고, 마지막에 고른 것만 기억한다.
   번호는 STAGES 의 차례이고, 그 뒤의 둘은 캠페인 5장의 두 장근쌤이다. 이 둘은 캠페인의 전장과 몸으로 싸운다(byeongja.js 의 spar) */
const Duel = {
  data() { return Object.assign({ boss: 0, ph: 1, level: null, arms: null }, store.get().duel); },
  save(v) { store.set({ duel: Object.assign(this.data(), v) }); },
  bosses: () => [...STAGES.map((_, i) => i).filter(i => i < 5 || ALL_ARMS || Hunt.ready), STAGES.length, STAGES.length + 1], // 광성은 열린 뒤에만 보인다. 시험하는 동안(ALL_ARMS)에는 늘 보인다
  tale: i => i >= STAGES.length, foe: i => i < STAGES.length ? STAGES[i].boss : [Sir.SIR, Sir.GOD][i - STAGES.length],
  arms: s => WEAPON_ORDER.slice(0, ALL_ARMS || s >= 5 || store.get().run?.loop ? 5 : s + 1),
  forms(s) { return BOSS[this.foe(s).key].form; },
  /* 그 보스를 만날 때까지 모았을 만큼의 변질 */
  perks(s) { if (this.tale(s)) return []; const pool = PERKS.map(p => p.id), out = []; while (out.length < Math.min(12, s * 2 + 2)) out.push(pool.splice(Math.random() * pool.length | 0, 1)[0]); return out; },
  open() {
    const d = this.data(); Story.close(); if (!G.duel) G.base = G.level; G.duel = true; G.mode = 'card'; G.skill = null; Sound.music = 1; const c = this.c = { boss: this.bosses().includes(d.boss) ? d.boss : 0, ph: d.ph, level: LEVELS[d.level] ? d.level : G.level, arms: d.arms || G.loadout.slice() };
    const fix = () => { const A = this.arms(c.boss); c.arms = c.arms.filter(k => A.includes(k)).slice(0, CARRY); for (const k of A) if (c.arms.length < CARRY && !c.arms.includes(k)) c.arms.push(k); c.ph = clamp(c.ph, 1, this.forms(c.boss).length); };
    const on = (a, v) => `data-a="${a}" aria-pressed="${v}"`, html = () => `<h2>보스전 체험</h2><p>이야기 기록은 그대로 두고 보스와 바로 싸운다. ${this.tale(c.boss) ? '캠페인 5장의 전장에서, 그때의 몸으로 싸운다.' : '변질은 그때쯤 모았을 만큼 아무거나 지닌다.'}</p>
      <div class="foes">${this.bosses().map(i => `<button ${on('b' + i, c.boss === i)}><img src="${Pix.mug(i)}" alt=""><b>${this.foe(i).name}</b><span>${this.foe(i).alias.split(', ').pop()}</span></button>`).join('')}</div>
      <div class="pick"><h3>시작 국면</h3><div class="lvs">${this.forms(c.boss).map((f, i) => `<button ${on('p' + (i + 1), c.ph === i + 1)}>${i + 1}. ${f.name || '처음부터'}</button>`).join('')}</div>
      <h3>난이도</h3><div class="lvs">${LEVELS.map((l, i) => `<button ${on('l' + i, c.level === i)}>${l.name}</button>`).join('')}</div>
      <h3>무기 두 자루</h3><div class="lvs">${this.arms(c.boss).map(k => `<button ${on('w' + k, c.arms.includes(k))}><img src="${Pix.icon(k)}" alt="">${WEAPONS[k].name}</button>`).join('')}</div></div>
      <footer><button data-a="home">처음으로</button><button data-a="go" class="main">싸운다</button></footer>`;
    fix(); UI.dialog(html(), a => {
      if (a === 'home') return home(); if (a === 'go') { this.save({ boss: c.boss, ph: c.ph, level: c.level, arms: c.arms.slice() }); this.own = this.perks(c.boss); return this.begin(); }
      const k = a.slice(1); if (a[0] === 'b') c.boss = +k; if (a[0] === 'p') c.ph = +k; if (a[0] === 'l') c.level = +k; if (a[0] === 'w') { const i = c.arms.indexOf(k); if (i < 0) { if (c.arms.length >= CARRY) c.arms.shift(); c.arms.push(k); } else if (c.arms.length > 1) c.arms.splice(i, 1); }
      if (a[0] === 'b') { c.ph = 1; fix(); } $('dialogBody').innerHTML = html(); $('dialogBody').querySelector(`[data-a="${a}"]`).focus({ preventScroll: true });
    });
  },
  close() { if (!G.duel) return; G.duel = false; Object.assign(G, { stage: 0, room: 0, perks: [] }); setLevel(G.base); },
  begin(ph = this.c.ph) {
    const c = this.c; if (this.tale(c.boss)) { setLevel(c.level); return Story.spar(() => Byeongja.spar(c.boss > STAGES.length, c.arms.slice(), ph)); } Story.close(); Object.assign(G, { stage: c.boss, loop: 0, room: 2, perks: this.own.slice(), loadout: c.arms.slice(), said: {}, foes: [], run: { parry: 0, exec: 0, falls: 0, time: 0, hits: 0 } }); snap = { perks: [] }; setLevel(c.level); applyPerks(); makePlayer(); startRoom();
    const e = G.boss; if (ph > 1) { while (e.phase < ph) turn(e); e.kneel = false; Object.assign(G, { slow: 0, freeze: 0, shake: 0, fx: [] }); P.will = 50; } // 앞 국면을 건너뛰고, 그 국면을 여는 장면부터
  },
  left() { const b = G.boss; return b ? `${b.name}, ${b.phase}번째 국면. 남은 목숨 ${b.lives}개` : ''; },
  end(a) { if (a === 'home') home(); else if (a === 'pick') this.open(); else this.begin(a === 'here' ? G.boss.phase : undefined); },
  dead() {
    const b = G.boss, later = b && b.phase > this.c.ph; Sound.music = 0;
    UI.dialog(`<h2>쓰러졌다</h2><p>${this.left()}.\n${mmss(G.run.time)} 동안 버텼다.</p><footer><button data-a="home">처음으로</button><button data-a="pick">보스 고르기</button>${later ? `<button data-a="here">${b.phase}번째 국면부터</button>` : ''}<button data-a="go" class="main">다시 싸운다</button></footer>`, a => this.end(a));
  },
  pause() {
    UI.dialog(`<h2>멈춤</h2><p>${this.left()}. ${mmss(G.run.time)}째.</p>${settingsHtml()}<footer><button data-a="home">처음으로</button><button data-a="pick">보스 고르기</button><button data-a="again">처음부터 다시</button><button data-a="go" class="main">계속하기</button></footer>`, a => a === 'go' ? UI.resume() : this.end(a)); bindSettings();
  },
  won() {
    G.mode = 'end'; Sound.music = 1; const q = G.run; UI.dialog(`<h2>이겼다</h2><p>${this.foe(this.c.boss).name}, ${lv().name}${this.c.ph > 1 ? `, ${this.c.ph}번째 국면부터` : ''}.</p><dl><dt>걸린 시간</dt><dd>${mmss(q.time)}</dd><dt>맞은 횟수</dt><dd>${q.hits ? `${q.hits}번` : '한 번도 맞지 않았다'}</dd><dt>쳐낸 공격</dt><dd>${q.parry}번</dd></dl><footer><button data-a="home">처음으로</button><button data-a="again">다시 싸운다</button><button data-a="pick" class="main">다른 보스</button></footer>`, a => this.end(a));
  }
};

const tutorial = {
  start() {
    const T = input.touch; this.i = 0; this.base = G.run.parry;
    this.steps = [
      [T ? '왼쪽을 밀어 움직이고, 공격 단추로 벤다' : 'WASD로 움직이고, 좌클릭으로 벤다', () => this.t > 4],
      [`줄어드는 고리가 금빛 띠에 들어오면 ${T ? '패링' : '우클릭'}`, () => G.run.parry > this.base || this.t > 25],
      [`붉은 장판은 막을 수 없다. ${T ? '회피 단추' : 'E 나 스페이스'}로 구른다. 연달아 두 번까지 된다`, () => this.t > 6],
      ['패링은 몇 번이든 쓸 수 있다. 헛치면 잠깐 판정이 짧아진다', () => this.t > 6],
      ['적의 자세가 무너지면 한 번에 벤다', () => this.t > 5]
    ]; this.t = 0; this.on = true;
  },
  tick(dt) {
    if (!this.on || G.mode !== 'play') return; const s = this.steps[this.i];
    if (!s || G.stage || G.room) { this.on = false; $('hint').classList.remove('on'); return; }
    if (this.t === 0) UI.hint(s[0], 99); this.t += dt; if (s[1]()) { this.i++; this.t = 0; }
  }
};

const levelUse = () => `${lv().use} ${lv().fall}.`;
function settingsHtml() { return `${G.hunt ? '' : `<label>난이도 <select id="oLevel">${LEVELS.map((l, i) => `<option value="${i}" ${i === G.level ? 'selected' : ''}>${l.name}</option>`).join('')}</select><small id="oLevelUse">${levelUse()}</small></label>`}<label><input type="checkbox" id="oSound" ${Sound.on ? 'checked' : ''}> 소리</label><label><input type="checkbox" id="oShake" ${G.shakeOn ? 'checked' : ''}> 화면 흔들림</label>${R3 ? `<label>화질 <select id="oQual">${[['auto', '자동'], ['high', '높음'], ['low', '낮음 (느린 기기)']].map(([v, n]) => `<option value="${v}" ${v === qual ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}`; }
let qual = 'auto';
function bindSettings() {
  if ($('oQual')) $('oQual').onchange = e => { qual = e.target.value; R3.setQuality(qual); saveOpts(); };
  $('oSound').onchange = e => { Sound.set(e.target.checked); saveOpts(); }; $('oShake').onchange = e => { G.shakeOn = e.target.checked; saveOpts(); }; if ($('oLevel')) $('oLevel').onchange = e => { setLevel(+e.target.value); $('oLevelUse').textContent = levelUse(); if (G.duel) Duel.save({ level: Duel.c.level = G.level }); saveOpts(); };
}
const saveOpts = () => store.set({ opt: { sound: Sound.on, shake: G.shakeOn, level: G.hunt || G.duel ? G.base : G.level, qual } });
function applyPerks() { G.mods = newMods(); for (const id of G.perks) PERKS.find(p => p.id === id)?.f(G.mods); }
function home() { G.mode = 'title'; G.boss = null; Hunt.close(); Duel.close(); Story.close(); $('huntBtn').hidden = !Hunt.ready; Sound.music = 0; const r = store.get().run; $('continueBtn').hidden = !r; if (r) $('continueBtn').textContent = `이어하기: ${STAGES[r.stage].name}${r.loop ? ` ${r.loop + 1}회차` : ''} (${lv().name})`; $('newBtn').classList.toggle('main', !r); UI.show('title'); }
function load() { const r = store.get().run; if (!r) return; Object.assign(G, { stage: r.stage, loop: r.loop, perks: r.perks, loadout: r.loadout.slice(-CARRY), run: r.stats, room: 0 }); applyPerks(); UI.card(); }
function fresh() { Object.assign(G, { stage: 0, loop: 0, room: 0, perks: [], loadout: WEAPON_ORDER.slice(0, ALL_ARMS ? CARRY : 1), run: { parry: 0, exec: 0, falls: 0, time: 0 } }); applyPerks(); UI.card(); }

$('newBtn').onclick = () => { Sound.init(); UI.level(!!store.get().run); };
$('continueBtn').onclick = () => { Sound.init(); load(); };
$('campBtn').onclick = () => { Sound.init(); Story.open(); };
$('skipBtn').onclick = () => { $('skipBtn').blur(); Story.skip(); };
$('howBtn').onclick = () => { Sound.init(); UI.how(); };
$('duelBtn').onclick = () => { Sound.init(); Duel.open(); };
$('huntBtn').onclick = () => { Sound.init(); Hunt.open(); };
$('setBtn').onclick = () => { Sound.init(); UI.settings(); };
$('cGo').onclick = () => { Sound.init(); UI.begin(); };
$('cBack').onclick = home;
$('pauseBtn').onclick = () => UI.pause();
$('perks').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = picks[+b.dataset.i]; G.perks.push(p.id); applyPerks(); refreshStats(); Sound.play('ui'); G.room++; startRoom(); };

/* ───────── 입력 ───────── */
/* 각궁 필살기 동안에는 마우스를 화면 가운데에 묶는다. 창 밖으로 나가지 않고 얼마든지 옆을 볼 수 있다.
   브라우저가 막으면 묶지 않고, 화면 끝에 대거나 밖으로 나가면 그쪽으로 계속 돈다. 묶인 채 Esc 를 누르면 브라우저가 먼저 풀어 버리므로 그때 멈춤 화면을 연다 */
const Grip = {
  at: -999,
  need: () => !!(G.skill && G.skill.bow && !G.skill.auto && R3 && R3.sight && G.skill.look !== 'back' && G.skill.look !== 'done'),
  hold() { if (input.touch || !cv.requestPointerLock || document.pointerLockElement === cv) return; try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch { /* 묶을 수 없는 환경 */ } },
  tick() { if (document.pointerLockElement === cv && !(G.mode === 'play' && this.need())) document.exitPointerLock(); }
};
document.addEventListener('pointerlockchange', () => { const was = input.lock; input.lock = document.pointerLockElement === cv; input.dx = input.dy = 0; if (was && !input.lock && G.mode === 'play' && Grip.need()) { Grip.at = performance.now(); UI.pause(); } });
document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch' && !input.lock && Grip.need()) { input.mx = e.clientX; input.my = e.clientY; } });
const keys = new Set();
function axis() { input.x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0); input.y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0); }
function releaseAll() { keys.clear(); input.x = input.y = 0; input.attack = input.guard = input.skill = false; input.buf = 0; }
addEventListener('keydown', e => {
  if (e.code === 'Escape' && !e.repeat) { if (performance.now() - Grip.at < 300) return; if (G.mode === 'play' || G.mode === 'story') UI.pause(); else if (G.mode === 'pause') UI.resume(); return; }
  if (Story.live && ['Space', 'Enter', 'KeyE', 'KeyX'].includes(e.code) && !e.repeat && G.mode !== 'pause' && Story.tap(false, e.code)) { e.preventDefault(); return; }
  if (G.mode !== 'play' || e.ctrlKey || e.metaKey) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  keys.add(e.code); axis(); if (e.repeat) return;
  if (e.code === 'KeyE' || e.code === 'Space') tryDodge();
  if (e.code === 'KeyQ') { input.skill = true; useSkill(); if (Grip.need()) Grip.hold(); }
  if (e.code === 'KeyR') swapWeapon();
  if (/^Digit[12]$/.test(e.code)) swapWeapon(+e.code[5] - 1);
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'KeyQ') input.skill = false; if (G.mode === 'play' && !input.touch) axis(); });
addEventListener('blur', () => { releaseAll(); UI.pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) UI.pause(); Sound.tick(); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; if (input.lock) { input.dx += clamp(e.movementX, -300, 300); input.dy += clamp(e.movementY, -300, 300); return; } input.mx = e.clientX; input.my = e.clientY; });
cv.addEventListener('mousedown', e => {
  if (Story.live && G.mode !== 'pause' && Story.tap(true)) return;
  if (G.mode !== 'play') return; e.preventDefault(); if (!input.lock) { input.mx = e.clientX; input.my = e.clientY; if (Grip.need()) Grip.hold(); }
  if (e.button === 0) { input.attack = true; input.buf = .18; } if (e.button === 2) { input.guard = true; tryParry(); }
});
addEventListener('mouseup', e => { if (e.button === 0) input.attack = false; if (e.button === 2) input.guard = false; });
let wheelAt = 0;
addEventListener('wheel', e => { if (G.mode !== 'play' || G.loadout.length < 2 || performance.now() - wheelAt < 140) return; wheelAt = performance.now(); swapWeapon((P.w + (e.deltaY > 0 ? 1 : G.loadout.length - 1)) % G.loadout.length); }, { passive: true });

addEventListener('pointerdown', e => { const t = e.pointerType === 'touch'; if (t !== input.touch && (t || e.pointerType === 'mouse')) { input.touch = t; if (G.mode === 'play') { $('touch').hidden = !t; document.body.classList.toggle('touch', t); } } }, true);
const stick = $('stick'), nub = stick.firstElementChild; let sid = null, sx = 0, sy = 0;
stick.addEventListener('pointerdown', e => { sid = e.pointerId; stick.setPointerCapture(sid); const r = stick.getBoundingClientRect(); sx = e.clientX; sy = e.clientY; nub.style.cssText = `left:${sx - r.left}px;top:${sy - r.top}px;opacity:1`; });
stick.addEventListener('pointermove', e => { if (e.pointerId !== sid) return; let x = (e.clientX - sx) / 46, y = (e.clientY - sy) / 46; const l = Math.max(1, Math.hypot(x, y)); x /= l; y /= l; const dead = Math.hypot(x, y) < .2; input.x = dead ? 0 : x; input.y = dead ? 0 : y; nub.style.setProperty('--x', 50 + x * 34 + '%'); nub.style.setProperty('--y', 50 + y * 34 + '%'); });
for (const t of ['pointerup', 'pointercancel']) stick.addEventListener(t, e => { if (e.pointerId === sid) { sid = null; input.x = input.y = 0; nub.style.opacity = 0; } });
for (const b of document.querySelectorAll('#touch button')) {
  const k = b.dataset.t;
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); if (k === 'attack') { input.attack = true; input.buf = .18; } if (k === 'parry') { input.guard = true; tryParry(); } if (k === 'dodge' && !(Story.live && Story.tap())) tryDodge(); if (k === 'swap') swapWeapon(); if (k === 'skill') { input.skill = true; useSkill(); } });
  for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { if (k === 'attack') input.attack = false; if (k === 'parry') input.guard = false; if (k === 'skill') input.skill = false; });
}

/* ───────── 시작 ───────── */
document.documentElement.style.setProperty('--frame', `url(${Pix.frame()})`);
{ const o = store.get().opt || {}; Sound.on = o.sound !== false; G.shakeOn = o.shake !== false; G.level = LEVELS[o.level] ? o.level : o.easy ? 0 : store.get().run ? 2 : 1; input.touch = COARSE; if (R3 && o.qual && o.qual !== 'auto') R3.setQuality(qual = o.qual); }
resize(); home(); for (const k in WEAPONS) Pix.icon(k); // 무기 그림표는 여기서 다 그려 둔다. 싸움이 켜지는 순간에 그리면 화면이 멈칫한다
/* 글꼴이 글자 묶음별로 늦게 불려 와 캔버스 글씨가 섞여 보이지 않도록 미리 부른다 */
if (document.fonts) { const s = JSON.stringify([WEAPONS, STAGES]) + '무너짐!반격아슬부족투지자세 추가장전약점 포착들이받음너무 멀다파고들기기를 모은다하나둘셋넷일제 포격 신호혹한명을 꿰뚫는다+0123456789'; for (const f of ['East Sea Dokdo', 'Gowun Dodum']) document.fonts.load(`24px "${f}"`, s).catch(() => {}); }
let last = performance.now(), sick = 0, ill = '';
/* 한 가지 일이 탈 나도 게임은 멈추지 않는다. 다음 장을 먼저 예약하고, 탈 난 일만 그 장에서 건너뛴다 */
const safe = f => { try { f(); return true; } catch (e) { const s = String(e && e.stack || e); if (s !== ill) { ill = s; console.error(e); } return false; } };
function frame(now) {
  requestAnimationFrame(frame); const dt = clamp((now - last) / 1000, 0, .05); last = now;
  // 긴 프레임은 잘게 나눠 판정이 새지 않게 한다
  const n = Math.ceil(dt / .017) || 1, ok = safe(() => { for (let i = 0; i < n; i++) update(dt / n); });
  if (ok) sick = 0; else if (++sick > 60 && Story.live) { sick = 0; safe(Story.again); } // 줄거리가 1초 넘게 나아가지 못하면 그 자리에서 다시 시작한다
  safe(() => { Grip.tick(); tutorial.tick(dt); }); safe(() => render(dt)); safe(() => Story.overlay(dt)); safe(() => UI.hud(dt)); safe(() => Sound.tick());
}
requestAnimationFrame(frame);
