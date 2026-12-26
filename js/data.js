'use strict';
/* 게임 수치와 글. 밸런스 조정은 대부분 이 파일에서 끝난다. */

/* tint: 무기 테마색(글자용). 이펙트에 쓰는 같은 계열의 색은 vfx.js 의 THEME 에 있다 */
const WEAPONS = {
  hwando: { name: '환도', tint: '#8fd0ff', type: 'melee', dmg: 15, posture: 7, rate: .30, range: 82, arc: 2.0,
    use: '빠른 3연격', parry: '패링: 기력 회복, 짧은 출혈',
    skill: { name: '멈춘 숨', use: '1초 안에 받아치면 시간을 멈추고 벤다' },
    memo: '녹을 닦으니 앞사람의 손자국이 나왔다.' },
  cheolpyeon: { name: '철편', tint: '#ffc53a', type: 'melee', dmg: 34, posture: 26, rate: .60, range: 84, arc: 1.9, wind: .13,
    use: '한 박자 늦지만 한 대가 무겁다', parry: '패링: 자세를 크게 무너뜨리고 바로 반격',
    skill: { name: '땅울림', use: '꾹 눌러 버티며 모았다가 뛰어올라 내려찍는다', hold: 1.8, wait: 1.4, take: .3 },
    memo: '날이 없어 무뎌질 일도 없다. 부러운 물건이다.' },
  chongtong: { name: '승자총통', tint: '#ff4f60', type: 'gun', dmg: 2.3, pellets: 9, posture: 2.5, core: .5, mag: 2, rate: .44, reload: 1.9,
    club: { dmg: 12, posture: 16, rate: .56, range: 84, arc: 2.6 },
    use: '두 발 쏘고, 휘둘러 치며 장전한다. 가까울수록 아프다', parry: '패링: 1발 장전, 다음 한 발은 파고드는 반격',
    skill: { name: '벼림질', use: '발을 걸어 넘어뜨리고 올라탄다. 클릭하여 격발', shots: 5, gap: .5, time: 4.5, reach: 300 },
    memo: '심지가 타는 동안은 누구나 기도를 한다.' },
  gakgung: { name: '각궁', tint: '#f3e8cf', type: 'bow', dmg: 65, posture: 24, rate: .25, draw: 1.25, tire: 20, hold: 5, // tire: 끝까지 당길 때 쓰는 기력, hold: 다 당긴 채 버틸 때 1초마다 쓰는 기력
    use: '길게 당길수록 세고 빠르며 모두 꿰뚫는다. 당길 때 기력을 쓴다', parry: '패링: 다음 화살을 단숨에 끝까지 당긴다',
    skill: { name: '꿰뚫는 살', use: '시간을 멈추고 제 눈으로 겨눈다. 길게 당겼다가 놓는다', draw: 1.7, time: 6, min: .3, power: 4.4, posture: 115 },
    memo: '비 오는 날엔 아교가 풀린다. 내 어깨도 그렇다.' },
  woldo: { name: '월도', tint: '#ff6a7c', type: 'melee', dmg: 32, posture: 13, rate: .66, range: 124, arc: 3.4,
    use: '넓게 휩쓰는 장병기', parry: '패링: 주변 탄막 소거, 넉백',
    skill: { name: '큰바람', use: '세 바퀴 돌며 탄을 지우고 날려 보낸다' },
    memo: '젊은 날엔 들지 못했다. 이제는 내려놓지 못한다.' }
};
const WEAPON_ORDER = ['hwando', 'cheolpyeon', 'chongtong', 'gakgung', 'woldo'];
const CARRY = 2; // 한 번에 들고 나갈 수 있는 무기 수
const ALL_ARMS = true; // true: 처음부터 다섯 무기를 다 고른다. false: 전장마다 하나씩 얻는다. pack.ps1 이 뽑는 파일에서는 저절로 false 가 된다

/* 나이에 따른 몸(위 셋: 내려감)과 숙련(아래: 올라감) */
const AGES = [
  { speed: 240, dodge: 640, regen: 36, parry: .26, guard: .40, reload: 1.00, skill: 1.00 },
  { speed: 224, dodge: 600, regen: 34, parry: .28, guard: .50, reload: .9, skill: 1.12 },
  { speed: 210, dodge: 560, regen: 32, parry: .30, guard: .60, reload: .81, skill: 1.24 },
  { speed: 196, dodge: 520, regen: 30, parry: .32, guard: .68, reload: .72, skill: 1.37 },
  { speed: 182, dodge: 480, regen: 28, parry: .34, guard: .76, reload: .64, skill: 1.52 },
  { speed: 232, dodge: 620, regen: 36, parry: .30, guard: .68, reload: .72, skill: 1.50 } // 광성 토벌: 모두가 같은 몸으로 겨룬다
];
const STAT_ROWS = [
  ['걸음', a => a.speed / 250], ['회피 거리', a => a.dodge / 660], ['숨', a => a.regen / 38],
  ['패링 판정', a => a.parry / .36], ['방어', a => a.guard / .82], ['장전 속도', a => .5 / a.reload], ['무기 숙련', a => a.skill / 1.6]
];

/* talk: 보스가 싸우며 하는 말. 키는 패턴 이름이거나 stag(무너짐) low(빈사) down(내가 쓰러짐)
   hero: 주인공의 말. still(환도 스킬 첫 성공) low(보스전에서 위태로울 때) end(보스의 마지막 말 뒤). 전장마다 한 번씩 */
const STAGES = [
  { year: '1597년, 열여섯', name: '임진왜란', place: '불타는 남원성', weapon: 'hwando',
    mono: '징집 문서에서 내 이름 자리는 비어 있었다.\n칼은 내 팔보다 길었고, 성 밖은 이미 타고 있었다.',
    theme: { ground: '#6d5a40', g2: '#5c4a35', g3: '#846e4e', edge: '#2d231c', cover: 'jar', fx: 'ember', tint: 'rgba(190,60,20,.13)', deco: 'burn' },
    foe: { robe: '#4a3a5c', trim: '#a33a2c', hat: 'jingasa' },
    rooms: [[['spear'], ['spear', 'spear', 'gun']], [['sword', 'spear', 'gun'], ['sword', 'sword', 'bomb', 'gun']]],
    talk: { waves: '칼이 닿지 않는 거리란 없다.', gimmick: '받아 보아라. 그리고 돌려보내라.', rush: '한 걸음이면 족하다.', drop: '머리 위가 비었다.', pursue: '물러서는 발소리가 들린다.', flurry: '세지 마라. 세는 동안 늦는다.', fire: '(칼날에 불이 번진다) 성 하나를 태운 불이다.', stag: '(무릎이 꺾인다) …훌륭하다.', low: '선봉이 먼저 눕는 법은 없다.', down: '(칼을 거둔다) 이름을 묻지 않은 것이 아쉽구나.' },
    hero: { still: '(숨을 삼킨다) …보인다.', low: '(이를 악문다) 아직… 서 있어.', end: '(칼을 놓지 못한다) 손이… 안 펴져.' },
    boss: { key: 'genzo', name: '겐조', alias: '붉은 도깨비, 왜군 선봉장', hp: 1350, posture: 230,
      shout: '칼을 들었으면, 나이는 묻지 않겠다.', mid: '세 합이면 끝날 줄 알았다. …사과하마.', last: '아이가 칼을 이리 쓰는가. …이 전쟁, 길어지겠구나.',
      look: { robe: '#9c2a20', trim: '#e0b050', hat: 'kabuto', weapon: 'nodachi', armor: 1, scale: 1.45, rig: 'oni', top: 325, tall: 150 } } }, // rig: 그림은 oni.js 가 따로 그린다. top 은 머리 위 표시의 높이
  { year: '1619년, 서른여덟', name: '사르후 전투', place: '심하의 벌판', weapon: 'cheolpyeon',
    mono: '남의 전쟁에 강을 건너왔다.\n모래바람이 눈을 가렸고, 말발굽이 먼저 도착했다.',
    theme: { ground: '#a08a5a', g2: '#8d784c', g3: '#b59f6e', edge: '#5b4c31', cover: 'rock', fx: 'dust', tint: 'rgba(215,180,90,.13)', deco: 'steppe' },
    foe: { robe: '#5f7fa0', trim: '#e8dcc0', hat: 'manchu' },
    rooms: [[['spear', 'spear', 'bow'], ['horse', 'bow', 'sword']], [['horse', 'horse', 'bow'], ['heavy', 'sword', 'bow', 'bow']]],
    talk: { charges: '땅이 우는 소리를 들어라!', circle: '활을 걸어라. 고슴도치로 만들어라!', pass: '스치기만 해도 목이 떨어진다!', leap: '(고삐를 챈다) 넘어라!', stampede: '전부 밟아라! 한 놈도 남기지 마라!', stance: '(창을 눕힌다) 와 보아라.', stag: '말이… 놀랐을 뿐이다!', low: '초원은 물러서는 법을 가르치지 않는다.', down: '벌판이 또 하나 삼켰군.' },
    hero: { still: '(숨을 고른다) …느리군.', low: '(피를 닦는다) 여기서 누울 수는 없지.', end: '…갈 곳이 없었다.' },
    boss: { key: 'cavalry', name: '하르가', alias: '벌판을 밟는 자, 후금 기병장', hp: 2000, posture: 280,
      shout: '말머리를 돌리지 마라. 짓밟고 지나간다!', mid: '창을 겨눠라. 저놈은 서서 죽겠다는군!', last: '너는… 왜 도망치지 않았지.',
      look: { robe: '#2f5f8f', trim: '#e8c860', hat: 'manchu', weapon: 'spear', armor: 1, horse: 1, scale: 1.3 } } },
  { year: '1624년, 마흔셋', name: '이괄의 난', place: '안현 고갯길', weapon: 'chongtong',
    mono: '이번엔 적이 우리말로 외친다.\n쓰러진 자의 사투리가 내 고향 것이었다.',
    theme: { ground: '#5f7048', g2: '#52623e', g3: '#75855a', edge: '#28361f', cover: 'tree', fx: 'leaf', tint: 'rgba(60,90,40,.10)', deco: 'hill' },
    foe: { robe: '#d8d0bc', trim: '#b03a2a', hat: 'band' },
    rooms: [[['sword', 'sword', 'gun'], ['gun', 'gun', 'spear', 'spear']], [['heavy', 'sword', 'bomb'], ['sword', 'sword', 'gun', 'gun', 'bomb']]],
    talk: { feint: '어느 쪽이 진짜겠느냐.', chain: '(등 뒤에서) 늦다.', iai: '(칼집에 손을 얹는다) ……', offbeat: '박자를 믿지 마라.', draw: '(숨을 모은다) 이 한 칼로 끝낸다.', storm: '산허리째 갈라 주마.', cross: '관군의 칼은 곧기만 하지.', guns: '칼은 피해도 총알은 못 피한다.', stag: '…제법이군. 누구에게 배웠나.', low: '돌아갈 곳이 없기는 나도 같다.', down: '편히 누워라. 부럽구나.' },
    hero: { still: '…한 번뿐이다.', low: '(무릎을 짚는다) 더한 날도 있었다.', end: '(눈을 감는다) …그래. 맛은 없었지.' },
    boss: { key: 'rebel', name: '곽무진', alias: '두 번 번뜩이는 칼, 반군 지휘관', hp: 1550, posture: 310,
      shout: '번뜩인다고 다 칼이더냐. 잘 보아라!', mid: '북방에서 스무 해다. 네놈도 알 텐데!', mid2: '(칼집을 버린다) 다시 넣을 일은 없겠지.', last: '우리는… 같은 밥을 먹었지.',
      look: { robe: '#3a3f4a', trim: '#c23c2a', hat: 'helm', weapon: 'katana', armor: 1, scale: 1.4 } } },
  { year: '1627년, 마흔여섯', name: '정묘호란', place: '안주성 안뜰', weapon: 'gakgung',
    mono: '숨이 먼저 차고, 손은 나중에 따라온다.\n그래도 손은 틀리지 않는다.',
    theme: { ground: '#79807c', g2: '#6b726f', g3: '#8f9691', edge: '#3a403f', cover: 'stone', fx: 'rain', tint: 'rgba(40,60,90,.17)', deco: 'fort' },
    foe: { robe: '#7a4638', trim: '#e8dcc0', hat: 'manchu' },
    rooms: [[['bow', 'bow', 'spear', 'sword'], ['horse', 'bow', 'bomb', 'spear']], [['heavy', 'bow', 'bow', 'bomb'], ['heavy', 'horse', 'sword', 'bow']]],
    talk: { mace: '비켜라, 잔돌멩이!', slam: '(뛰어오른다) 깔려라!', drill: '포수! 북소리에 맞춰 쏴라!', walls: '불을 밀어 넣어라!', frenzy: '(철퇴를 움켜쥔다) 내 손으로 부순다!', charge: '성문도 이렇게 부쉈다!', shells: '포수, 발밑을 갈아엎어라!', creep: '(땅을 내리친다) 갈라져라!', arrows: '하늘을 덮어라!', blast: '전 포문, 일제히!', stag: '성벽도… 이렇게 버티진 않았다!', low: '무너지지 않는 벽은 없다!', down: '이제야 벽이 열렸군.' },
    hero: { still: '(어깨를 떤다) …손은 기억한다.', low: '(숨이 찬다) 숨이 먼저 가는군.', end: '…성벽은 벌써 무너졌다.' },
    boss: { key: 'siege', name: '부얀투', alias: '성벽을 허무는 자, 공성 지휘관', hp: 1700, posture: 330,
      shout: '성벽이 버티면, 성벽째로 무너뜨려라!', mid: '포를 더 당겨라! 안뜰까지 닿게!', mid2: '(갑옷을 벗어 던진다) 벽이 없으면 맨손으로 허물지!', last: '늙은이 하나가… 성벽이었군.',
      look: { robe: '#7c2f28', trim: '#d8a850', hat: 'manchu', weapon: 'mace', armor: 1, scale: 1.65 } } },
  { year: '1636년, 쉰다섯', name: '병자호란', place: '남한산성, 눈', weapon: 'woldo',
    mono: '눈이 무릎까지 쌓였다.\n달릴 수 없으니, 서 있기로 했다.',
    theme: { ground: '#c3d0d8', g2: '#afbfca', g3: '#dde7ec', edge: '#455a68', cover: 'snowrock', fx: 'snow', tint: 'rgba(30,55,100,.24)', deco: 'snow' },
    foe: { robe: '#39496b', trim: '#d6b45a', hat: 'manchu' },
    rooms: [[['horse', 'sword', 'bow'], ['heavy', 'bomb', 'bow', 'bow']], [['horse', 'horse', 'spear', 'spear'], ['heavy', 'heavy', 'bow', 'bomb', 'sword']]],
    talk: { glaive: '늙은 뼈는 잘 부러지지.', carpet: '줄을 맞춰 쏴라. 한 뼘도 남기지 마라.', cannon: '곧게. 산까지 꿰뚫어라.', whirl: '(눈이 휘몰아친다) 물러서라.', gust: '바람을 베어 보아라.', dive: '(눈 위로 솟구친다) 내려다보마.', drill: '북을 쳐라. 차례대로 묻어라.', duel: '포는 필요 없다. 너와 나뿐이다.', gathering: '(숨을 모은다) 겨울이여.', blast: '산째로 묻어라.', stag: '…아직도 힘이 남았나.', low: '봄을 볼 생각은 마라. 너도, 나도.', down: '(투구를 벗는다) 눈이 덮어 줄 것이다.' },
    hero: { still: '(하얀 김이 샌다) …겨울도 멎는군.', low: '(눈 위로 피가 번진다) 서 있기로 했다.', end: '(대답하지 않는다) ……' },
    boss: { key: 'winter', name: '아르순', alias: '겨울을 끌고 온 자, 청군 공성 장수', hp: 2700, posture: 380,
      shout: '산이 얼기를 기다렸다. 이제 포를 열어라.', mid: '불을 꺼라. 추위가 끝낼 것이다.', mid2: '포를 물려라. …이 늙은이는 내가 상대한다.', last: '…네 이름이 무엇이냐.',
      look: { robe: '#263a66', trim: '#e6cf7a', hat: 'helm', weapon: 'glaive', armor: 1, scale: 1.6 } } },
  /* 숨은 보스. 다섯 전장을 모두 끝내면 처음 화면에서 도전한다. 이야기와는 따로 돌고, 걸린 시간으로 순위를 매긴다 */
  { year: '해가 뜨지 않는 밤', name: '광성 토벌', place: '하늘 제단',
    mono: '다섯 전장의 하늘에 늘 같은 별이 떠 있었다.\n오늘 밤, 그 별이 내려온다.',
    theme: { cover: 'star' }, foe: { robe: '#39496b', trim: '#d6b45a', hat: 'manchu' }, rooms: [[], []],
    talk: { pass: '네 걸음을 세어 보았다.', breath: '눈을 감아도 보일 것이다.', stars: '일곱을 이어 보아라.', halo: '달아날 곳은 둥글다.', coil: '품어 주마.', orb: '받아 보아라. 놓치지 말고.', dawn: '새벽이 온다.', prism: '빛은 한 갈래가 아니다.', tide: '달이 바다를 당긴다.', meteor: '별은 떨어질 때 가장 밝다.', fury: '이제 네 차례다, 늙은 병사.', genesis: '(별들이 숨을 멈춘다) 처음의 빛을 보아라.', stag: '…사람의 손이, 여기까지 닿는가.', low: '저물지 않는 별은 없다 했지.', down: '돌아가거라. 네 밤은 아직 남았다.' },
    hero: { still: '…별도 숨을 쉬는군.', low: '(고개를 든다) 아직 어둡지 않다.', end: '(하늘을 본다) …이제야 어둡군.' },
    boss: { key: 'dragon', name: '광성', alias: '별이 된 용, 빛의 용', hp: 3400, posture: 420,
      shout: '이름 없는 자가 여기까지 걸어왔구나.', mid: '고개를 들어라. 해에도 무리가 진다.', mid2: '(달이 가려진다) 어둠 속에서도 칼을 들겠느냐.', mid3: '(온몸이 타오른다) 내 이름을 보아라. 광성이다.', last: '네 이름을… 내 자리에 걸어 두마.',
      look: { drake: 1, scale: 1.4 } } }
];

const ENDING = '문은 결국 안에서 열렸다.\n이긴 적이 없는데, 다섯 번을 살아남았다.\n\n마지막 장수가 이름을 물었을 때\n나는 대답하지 않았다. 문서에 없는 이름이었다.';

/* 변질: 얻기만 하고 잃는 것은 없다. m 은 배율 객체(newMods 참고) */
const PERKS = [
  { id: 'callus', name: '굳은살', up: '패링 판정 +18%', f: m => { m.parry *= 1.18; } },
  { id: 'powder', name: '마른 화약', up: '장전·당기기 25% 빠르게', f: m => { m.reload *= .75; } },
  { id: 'shoulder', name: '무거운 어깨', up: '근접 피해 +18%', f: m => { m.melee *= 1.18; } },
  { id: 'limp', name: '저는 다리', up: '방어 시 받는 피해 25% 더 감소', f: m => { m.guard *= .75; } },
  { id: 'scar', name: '아문 흉터', up: '최대 체력 +22', f: m => { m.hp += 22; } },
  { id: 'hawk', name: '먼눈', up: '원거리 피해 +22%', f: m => { m.range *= 1.22; } },
  { id: 'return', name: '되받는 손', up: '반사한 탄 피해 +70%', f: m => { m.reflect *= 1.7; } },
  { id: 'breath', name: '긴 숨', up: '최대 기력 +25', f: m => { m.stam += 25; } },
  { id: 'iron', name: '쇠의 무게', up: '자세 피해 +28%', f: m => { m.posture *= 1.28; } },
  { id: 'blood', name: '질긴 목숨', up: '무너진 적을 처치하면 체력 +8', f: m => { m.exe += 8; } },
  { id: 'hunger', name: '벼랑의 힘', up: '체력이 낮을수록 피해 최대 +45%', f: m => { m.rage += .45; } },
  { id: 'hands', name: '바꿔 쥐는 손', up: '무기 교체 직후 첫 공격 +50%', f: m => { m.swap += .5; } }
];
const newMods = () => ({ hp: 0, stam: 0, regen: 1, speed: 1, dodge: 1, tire: 1, parry: 1, guard: 1, reload: 1, melee: 1, range: 1, posture: 1, reflect: 1, atk: 1, swap: 0, exe: 0, rage: 0, heal: 1 });

const ROLES = {
  spear: { hp: 44, posture: 42, speed: 105, weapon: 'spear', dmg: 13 },
  sword: { hp: 52, posture: 46, speed: 128, weapon: 'katana', dmg: 12 },
  gun: { hp: 34, posture: 30, speed: 82, weapon: 'musket', dmg: 14 },
  bow: { hp: 34, posture: 30, speed: 95, weapon: 'bow', dmg: 10 },
  bomb: { hp: 38, posture: 32, speed: 90, weapon: 'bomb', dmg: 18 },
  horse: { hp: 78, posture: 60, speed: 135, weapon: 'spear', dmg: 18, horse: 1, r: 25 },
  heavy: { hp: 140, posture: 95, speed: 74, weapon: 'mace', dmg: 20, armor: 1, scale: 1.3, r: 24 }
};
/* 난이도 세 단계. 보스는 어려움에 맞춰 만들고, 나머지는 거기서 던다
   pace 적의 시간이 흐르는 빠르기(예고, 탄, 장판, 쉬는 틈이 함께 느려진다)   take 받는 피해   hp, mob 보스와 졸개의 체력   post 보스의 자세   parry 패링 판정
   rest 보스가 쉬는 틈   sore 욕심내도 참아 주는 정도   link 쉬지 않고 잇는 확률   fake 가짜 번뜩임이 나올 확률   air 전장에서 오는 위협의 간격   twin 두 패턴을 겹쳐 쓰는 정도(0 이면 하나씩)   off 엇박을 섞는 정도(0 이면 고른 박자)   heal 물약   show 칸 포격을 숨기지 않는다
   again 쓰러졌을 때: 0 전장 처음부터, 1 보스는 보스 앞에서, 2 언제나 그 방에서
   rush 보스의 시간에만 pace 에 더 곱하는 빠르기. 1.5 면 보스의 예고, 칼, 탄, 장판, 쉬는 틈이 모두 절반 더 빠르다. 졸개는 그대로다(game.js 의 tempo) */
const LEVELS = [
  { name: '쉬움', use: '적이 느리고 덜 아프다. 보스의 빈틈도 길다.', fall: '쓰러지면 그 방에서 다시 싸운다', pace: .8, take: .5, hp: .62, mob: .75, post: .75, parry: 1.3, rest: 1.5, sore: 2, link: .25, fake: .4, air: 1.6, twin: 0, off: 0, heal: 1.5, show: true, again: 2, rush: 1 },
  { name: '보통', use: '적이 조금 느리고 숨 돌릴 틈이 있다.', fall: '보스에게 쓰러지면 보스 앞에서 다시 싸운다', pace: .9, take: .72, hp: .8, mob: .9, post: .88, parry: 1.12, rest: 1.2, sore: 1.4, link: .6, fake: .75, air: 1.25, twin: 0, off: 0, heal: 1.25, show: false, again: 1, rush: 1 },
  { name: '어려움', use: '두 가지 공격이 겹치고, 박자를 어긋내며, 쉴 틈 없이 몰아친다. 보스는 절반 더 빠르다.', fall: '쓰러지면 전장의 처음부터 다시 싸운다', pace: 1, take: 1.2, hp: 1, mob: 1, post: 1, parry: 1, rest: .55, sore: .7, link: 2, fake: 1, air: .8, twin: 1, off: 1, heal: 1, show: false, again: 0, rush: 1.5 }
];
const DIFF = { hp: [1, 1.3, 1.6, 1.95, 2.35, 1], dmg: [1, 1.02, 1.05, 1.05, 1.05, 1.05] };
