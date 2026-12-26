'use strict';
/* 신의 빛. 슈퍼 장근의 모든 기술에 붙는 3D 조명과 이펙트. 규칙은 건드리지 않고, 벌어진 일만 읽어 그린다(blaze.js 와 같은 틀).
   색의 약속: 안전한 틈은 하늘에서 내려온 푸르고 흰 빛의 장막(gap), 닿으면 아픈 것은 심이 희고 테가 붉은 빛(ire). 금빛은 쳐낼 수 있는 탄과 칼의 몫이라 쓰지 않는다.
   모두 사람 발밑에 두거나(ov) 뒤에서 비춘다. 주인공, 붉은 바닥, 밝은 틈, 장근쌤의 얼굴을 가리지 않는다.
     halo   등 뒤에서 도는 세 겹의 고리와 후광      veil   틈의 테두리를 따라 선 빛의 장막      rise   전장이 터질 때 붉은 곳마다 솟는 빛기둥
     lance  책에서 뿜는 빛줄기                      column 하늘에서 내리꽂히는 빛               text   밀려오는 글기둥 */
function makeDivine(K) {
  const { T, mat, V1, under, UU, GRID, QUAD, FACE, rand, push, drop, emit, shard, light, scene, KY, KH, ring } = K, num = v => ({ value: v }), v3 = a => ({ value: new T.Vector3(...a) });
  const SKY = [.62, 1.12, 1.9], ICE = [1.5, 2.05, 2.7], WHITE = [2.7, 2.9, 3.1], IRE = [2.7, .34, .3], ROSE = [2.6, 1.35, 1.2], LIT = [.62, .84, 1], HURT = [1, .5, .46];
  const mesh = (geo, vs, fs, u, c, order = 4, add = 1) => { const un = fs.includes('ov()'), m = new T.Mesh(geo, mat(vs, fs, Object.assign({ hd: num(1) }, un ? UU : null, u), add)); m.under = un; m.renderOrder = order; m.frustumCulled = false; m.material.uniforms.c.value.setRGB(...c); return m; };
  const at = (m, x, h, y, a = 0) => { m.position.set(x, h, y); m.rotation.y = -a; return m; }, live = (m, t, wait = 0) => { m.userData = { t: -wait, T: t }; m.visible = !wait; push(m); return m; }, U = m => m.material.uniforms;

  /* ───────── 셰이더 ───────── */
  /* 고리: 제 평면에서 도는 가는 띠. 눈금과 글자 조각이 박혀 있다 */
  const HOOP_V = 'uniform float rad,wd;varying vec2 v;void main(){v=uv;float a=uv.x*6.28318,r=rad+(uv.y-.5)*wd;gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,sin(a)*r,0.,1.);}';
  const HOOP_F = under('uniform float hd,n,g;void main(){float y=abs(v.y*2.-1.),a=v.x*n,k=fract(a),e=smoothstep(.16,.02,abs(y-.86)),tk=smoothstep(.12,.04,abs(k-.5))*step(y,.8),b=step(.55,hh(vec2(floor(a),s)))*step(abs(k-.5),.34)*step(y,.52)*step(.42,hh(vec2(floor(a*5.),floor(v.y*7.)+s)));float w=.62+.38*sin(v.x*12.566+uT*1.7+s);gl_FragColor=vec4(c*(e*.9+tk*.55+b*.8+.05)*w*g*hd,1.);}');
  /* 후광: 가운데에서 뻗어 천천히 도는 햇살. 얼굴이 놓이는 가운데는 비운다 */
  const GLORY_F = under('uniform float hd,g;void main(){float l=length(v),a=atan(v.y,v.x),q=ns(vec2(a*3.+uT*.11,s))*.6+ns(vec2(a*8.-uT*.17,s+4.))*.4,r=smoothstep(.42,.86,q)*smoothstep(.14,.36,l)*pow(sat(1.-l),1.35);r+=.32*smoothstep(1.,.1,l)*smoothstep(.05,.3,l)*(.7+.3*sin(uT*1.3));r*=.12+.88*smoothstep(-.42,.02,v.y);gl_FragColor=vec4(c*r*g*hd,1.);}');
  /* 틈의 장막: 테두리를 따라 선 빛. 아래가 밝고 위로 갈수록 풀린다. 마지막 순간에 하얗게 선다 */
  const VEIL_V = 'attribute float d;uniform float tall;varying vec2 v;varying float q;void main(){v=uv;q=d;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,uv.y*tall,position.z,1.);}';
  const VEIL_F = under('varying float q;uniform float hd,g,hot;void main(){float y=v.y,n=ns(vec2(q*.035+s,y*1.5-uT*.9))*.6+ns(vec2(q*.11-uT*.4,y*3.-uT*1.6))*.4,a=pow(1.-y,1.7)*(.28+1.05*n*n)+smoothstep(.06,0.,y)*.9;a*=1.+hot*1.6;gl_FragColor=vec4(mix(c,vec3(2.6,2.8,3.),hot*.6)*a*g*hd,1.);}');
  /* 하늘에서 틈으로 비스듬히 드는 빛 */
  const BEAMS_F = under('uniform float hd,g;void main(){float y=v.y*.5+.5,x=v.x,w=mix(.62,.95,1.-y);float n=ns(vec2(x*4.+s,uT*.35))*.6+ns(vec2(x*10.-uT*.2,s))*.4;gl_FragColor=vec4(c*smoothstep(w,w*.3,abs(x))*(.25+n*.75)*smoothstep(0.,.12,y)*pow(1.-y,.8)*g*hd,1.);}');
  /* 솟는 빛기둥 여럿을 한 번에: 자리 o.xy, 차례 o.z, 씨앗 o.w */
  const RISE_V = 'attribute vec4 o;uniform float tall,fat,run,p;varying vec2 v;varying float pp,sd;void main(){v=position.xy;pp=clamp(p*(1.+run)-o.z*run,0.,1.);sd=o.w*41.;float k=.6+.8*fract(o.w*7.3),y=position.y*.5+.5;vec4 m=modelViewMatrix*vec4(o.x,0.,o.y,1.);m.xy+=vec2(position.x*fat*k*(1.-.45*pp),y*tall*k);gl_Position=projectionMatrix*m;}';
  const RISE_F = under('varying float pp,sd;uniform float hd;uniform vec3 rim;void main(){if(pp<=0.||pp>=1.)discard;float y=v.y*.5+.5,x=abs(v.x),g=1.-pow(1.-sat(pp*3.6),3.);float w=(.9-.55*y)*(1.-.4*pp),st=ns(vec2(v.x*3.+sd,y*1.6-pp*2.6))*.6+ns(vec2(v.x*8.+sd,y*3.-pp*5.))*.4,a=smoothstep(w,0.,x)*smoothstep(g,g*.25,y)*(.35+1.1*st*st)*pow(1.-pp,1.25);float co=smoothstep(w*.42,0.,x);gl_FragColor=vec4((rim*a+c*a*co*1.2)*hd,1.);}');
  /* 빛줄기: 예고 동안은 가는 심만 떨고, 터지면 굵게 타올랐다 가늘어진다. mode 1 이면 한동안 이어진다 */
  const LANCE_V = 'uniform float len,wd,roll;varying vec2 v;void main(){v=vec2(uv.x,uv.y*2.-1.);float y=v.y*wd;gl_Position=projectionMatrix*modelViewMatrix*vec4(uv.x*len,y*sin(roll),y*cos(roll),1.);}';
  const LANCE_F = under('uniform float hd,ln,mode;uniform vec3 rim;void main(){float x=v.x,y=abs(v.y),q=mode>.5?1.:p,w=mode>.5?.62+.05*sin(uT*31.):mix(.95,.05,smoothstep(.12,1.,q))*smoothstep(0.,.05,q+.02);float n=ns(vec2(x*ln-uT*9.,v.y*2.+s))*.6+ns(vec2(x*ln*2.6-uT*17.,v.y*5.+s))*.4;w*=.82+.36*n;float co=smoothstep(w*.55,w*.18,y),bo=smoothstep(w,w*.45,y),ha=pow(sat(1.-y),2.6)*.35;float cap=smoothstep(0.,.012,x)*smoothstep(1.,.9,x),f=mode>.5?1.:1.-smoothstep(.45,1.,q);gl_FragColor=vec4((c*co+rim*(bo-co*.7)+rim*ha)*cap*f*hd,1.);}');
  const LINE_F = under('uniform float hd,g;void main(){float y=abs(v.y),x=v.x;gl_FragColor=vec4(c*smoothstep(.12+.1*g,0.,y)*smoothstep(0.,.01,x)*(.35+.65*g)*(.7+.3*sin(x*90.-uT*40.))*hd,1.);}');
  /* 책 앞에 모여드는 빛의 동그라미 */
  const SIGIL_F = under('uniform float hd,g;void main(){float l=length(v),a=atan(v.y,v.x);float r=smoothstep(.05,.0,abs(l-mix(.95,.42,g)))+smoothstep(.035,0.,abs(l-mix(.7,.3,g)))*step(.35,fract(a*1.9099+uT*1.5));r+=exp(-l*l*mix(60.,14.,g))*g*1.6;gl_FragColor=vec4(c*r*hd*smoothstep(0.,.15,g),1.);}');
  /* 땅에 번지는 충격: 흰 테와 붉은 그늘 */
  const WAVE_V = 'uniform vec2 sz;varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x*sz.x,0.,position.y*sz.y,1.);}';
  const WAVE_F = under('uniform float hd;uniform vec3 rim;void main(){float l=length(v),r=1.-pow(1.-p,2.6),a=atan(v.y,v.x),n=ns(vec2(a*5.+s,l*4.-p*3.));float e=smoothstep(.13,0.,abs(l-r*.93))*(.55+.9*n),i=smoothstep(r,r*.35,l)*pow(1.-p,2.)*.6*n;gl_FragColor=vec4((c*e+rim*i)*pow(1.-p,1.2)*hd,1.);}');
  /* 글기둥: 글자 조각이 흘러내리는 빛의 줄. 선 벽은 내려다보는 눈에 옆날만 보이므로 땅 위에 눕혀 그린다. 틈의 양 끝은 또렷하게 희다 */
  const TEXT_V = 'uniform float a0,a1,wd;varying vec2 v;varying float q;void main(){v=vec2(uv.x,uv.y*2.-1.);q=mix(a0,a1,uv.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(v.y*wd,0.,q,1.);}';
  const TEXT_F = under('varying float q;uniform float hd,edge;uniform vec3 rim;void main(){float y=abs(v.y),z=q/22.-uT*5.+s;vec2 g=vec2(v.y*4.2,fract(z)*5.),i=vec2(floor(g.x),floor(g.y)+floor(z)*9.);float b=step(.48,hh(i))*step(.22,fract(g.x))*step(.25,fract(g.y))*step(y,.46)*step(.12,fract(z)),e=smoothstep(.07,0.,edge>.5?1.-v.x:v.x)*step(y,.6),gl=pow(sat(1.-y),2.2);gl_FragColor=vec4((rim*gl*(.75+.25*sin(uT*9.+q*.05))+c*b*.95+c*e*1.1)*hd,1.);}');

  /* ───────── 묶음 그림 ───────── */
  const grove = n => { const g = new T.BufferGeometry(), P1 = [], I = []; for (let i = 0; i < n; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P1.push(x, y, 0); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } g.setAttribute('position', new T.Float32BufferAttribute(P1, 3)); g.setAttribute('o', new T.BufferAttribute(new Float32Array(n * 16), 4)); g.setIndex(I); return g; };
  /* 돌려 쓰는 기둥 숲 네 벌. 터질 때마다 새로 만들면 메모리가 쌓여 멈칫한다 */
  const N0 = 64, GROVE = Array.from({ length: 4 }, () => grove(N0)); let turnG = 0;
  function rise(L, tall, fat, t, o = {}) {
    if (!L.length) return; const g = GROVE[turnG = (turnG + 1) % GROVE.length], A = g.attributes.o; L.sort((a, b) => a[1] - b[1]); for (let i = 0; i < N0; i++) { const q = L[i] || [0, 0, 9, 0]; for (let j = 0; j < 4; j++) A.setXYZW(i * 4 + j, q[0], q[1], q[2], q[3]); } A.needsUpdate = true; g.setDrawRange(0, Math.min(N0, L.length) * 6);
    return live(at(mesh(g, RISE_V, RISE_F, { tall: num(tall / KH), fat: num(fat), run: num(o.run ?? .5), rim: v3(o.rim || IRE), hd: V1(o.hd ?? .8) }, o.c || WHITE, 5), 0, 1, 0), t, o.wait);
  }
  const wave = (x, y, r, t, c = ICE, rim = IRE, hd = 1) => live(at(mesh(QUAD, WAVE_V, WAVE_F, { sz: { value: new T.Vector2(r, r) }, rim: v3(rim), hd: V1(hd) }, c, 3), x, 2, y), t);
  /* 하늘에서 꽂히는 빛 하나 */
  const column = (x, y, w, tall, t, o = {}) => rise([[x, y, 0, .31], [x, y + 1, .1, .77]], tall, w, t, Object.assign({ run: .15, hd: .9 }, o));

  /* ───────── 이어지는 것들 ───────── */
  const held = new Map(); let stamp = 0, ids = new WeakMap(), nid = 0; const id = o => { if (!ids.has(o)) ids.set(o, ++nid); return ids.get(o); };
  const keep = (k, make) => { let m = held.get(k); if (!m) { m = make(); scene.add(m); held.set(k, m); } m.seen = stamp; return m; };
  const god = () => G.boss && !G.boss.dead && G.boss.look && G.boss.look.rig === 'god' ? G.boss : null, mine = z => z.holy || z.src && z.src.look && z.src.look.rig === 'god';
  let glow = 0, dim = 0, base = null, spin = 0;

  /* 등 뒤의 고리와 후광. 국면이 오를수록 밝고 빠르며, 지치거나 무너지면 꺼져 든다 */
  function halo(e, dt) {
    const rest = e.tired || e.stag > 0 || e.kneel || e.turning && e.kneel, goal = (e.rise ?? 1) * (rest ? .16 : .62 + .13 * e.phase + (e.gather > 0 ? .5 : 0)); glow += (goal - glow) * Math.min(1, dt * (goal < glow ? 5 : 2.4)); spin += dt * (rest ? .12 : .3 + .12 * e.phase); const cx = e.x, y = e.y - 30, h = 236 / KH, tone = e.phase > 3 ? [.95, 1.05, 1.75] : SKY;
    const g = keep('glory', () => mesh(QUAD, FACE, GLORY_F, { sz: { value: new T.Vector2(720, 520) }, rot: num(0), g: num(0), hd: V1(.8) }, SKY, 1)); at(g, cx, h, y); U(g).g.value = glow; U(g).c.value.setRGB(...tone);
    [[206, 34, 60, .12, 0, .5], [262, 24, 44, -.42, .5, -.7], [316, 18, 90, .3, -.6, .45], [372, 12, 132, -.2, .85, -.3]].slice(0, 1 + e.phase).forEach(([r, w, n, tx, ty, v], i) => { const m = keep('hoop' + i, () => { const m = mesh(GRID, HOOP_V, HOOP_F, { rad: num(r), wd: num(w), n: num(n), g: num(0), hd: V1(1) }, i ? SKY : ICE, 2); m.rotation.order = 'YXZ'; return m; }); m.position.set(cx, h, y - 10); m.rotation.set(tx + .16 * Math.sin(spin * .8 + i), ty + spin * v * .55, spin * v); U(m).g.value = glow * (i ? .8 : 1); });
    World.lights.push({ x: cx, y: e.y - 20, h: 220 / KH, r: 560, c: rest ? [.8, .76, .7] : LIT, i: .34 * glow }); if (e.gather > 0) World.lights.push({ x: P.x, y: P.y, h: 20, r: 240, c: LIT, i: .5 });
    if (Math.random() < dt * (rest ? 5 : 16)) emit({ add: 1, x: World.cam.x + rand(-600, 600), z: World.cam.y + rand(-300, 330), h: rand(0, 60), vx: rand(-14, 14), vz: rand(-8, 8), vh: rand(26, 80), c: ICE, c1: SKY, s0: rand(3, 6), s1: 1, T: rand(1, 2.2), drag: .2, a: .55 });
  }
  /* 틈의 테두리를 잇는 장막 하나로 만든다 */
  function outline(L) {
    const P1 = [], UV = [], D = [], I = [], seg = (pts, close) => { let d = 0; const n = pts.length, b = P1.length / 3; for (let i = 0; i < n + (close ? 1 : 0); i++) { const q = pts[i % n], r = pts[(i + n - 1) % n]; if (i) d += Math.hypot(q[0] - r[0], q[1] - r[1]); for (const v of [0, 1]) { P1.push(q[0], 0, q[1]); UV.push(0, v); D.push(d); } if (i) { const k = b + i * 2; I.push(k - 2, k, k - 1, k, k + 1, k - 1); } } };
    for (const h of L) { if (h.k === 'circle') seg(Array.from({ length: 36 }, (_, i) => [h.x + Math.cos(i / 36 * TAU) * h.r, h.y + Math.sin(i / 36 * TAU) * h.r]), true); else if (h.k === 'fan') for (const s of [-1, 1]) { const a = h.a + s * h.arc / 2; seg(Array.from({ length: 12 }, (_, i) => [h.x + Math.cos(a) * (60 + i * 90), h.y + Math.sin(a) * (60 + i * 90)]).filter(q => q[0] > -40 && q[0] < W + 40 && q[1] < H + 40)); } else { const x0 = Math.max(0, h.x - h.w / 2), x1 = Math.min(W, h.x + h.w / 2), y0 = Math.max(0, h.y - h.h / 2), y1 = Math.min(H, h.y + h.h / 2); if (x1 - x0 > W - 2) { seg([[x0, y0], [x1, y0]]); seg([[x0, y1], [x1, y1]]); } else if (y1 - y0 > H - 2) { seg([[x0, y0], [x0, y1]]); seg([[x1, y0], [x1, y1]]); } else seg([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P1, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('d', new T.Float32BufferAttribute(D, 1)); g.setIndex(I); return g;
  }
  const veils = new WeakMap(), tallOf2 = L => L.length > 6 ? 46 : L[0].k === 'circle' ? 150 : L[0].k === 'fan' ? 74 : 92;
  function veil(z) {
    const L = holesOf(z), left = z.T - z.t, p = clamp(z.t / z.T, 0, 1), k = 'v' + id(z), one = z.drift, m = keep(k, () => { const m = mesh(outline(one ? [Object.assign({}, L[0], { x: 0, y: 0 })] : L), VEIL_V, VEIL_F, { tall: num(tallOf2(L)), g: num(0), hot: num(0), hd: V1(.55) }, SKY, 4); m.own = 1; return m; }), u = U(m), out = z.fired && !one ? 1 - clamp((z.t - z.T) / Math.max(.05, z.live), 0, 1) : 1; at(m, one ? L[0].x : 0, 1, one ? L[0].y : 0); u.g.value = Math.min(1, p * 5) * out * (one && z.fired ? .75 : 1); u.hot.value = z.fired ? one ? 0 : 1 : clamp(1 - left / tempo() / .24, 0, 1);
    let near = L[0], d0 = 1e9; for (const h of L) { const d = Math.hypot(h.x - P.x, h.y - P.y); if (d < d0) { d0 = d; near = h; } } const x = near.k === 'fan' ? near.x + Math.cos(near.a) * 330 : near.w > W ? P.x : near.x, y = near.k === 'fan' ? near.y + Math.sin(near.a) * 330 : near.h > H ? P.y : near.y;
    if (L.length < 7) { const b = keep('b' + id(z), () => mesh(QUAD, FACE, BEAMS_F, { sz: { value: new T.Vector2(near.k === 'circle' ? near.r * 1.05 : Math.min(130, near.w || 100), 250) }, rot: num(-.1), g: num(0), hd: V1(.13) }, ICE, 3)); at(b, near.k === 'box' && near.h > H ? near.x : x, 235 / KH, near.k === 'box' && near.w > W ? near.y : y); U(b).g.value = u.g.value; }
    World.lights.push({ x, y, h: 16, r: 190, c: LIT, i: .3 * u.g.value * (.6 + .4 * p) });
  }
  /* 전장이 터진다: 붉은 곳마다 빛기둥이 솟는다. 틈과 내 둘레는 비운다 */
  function burstOf(z) {
    const L = holesOf(z), Q = [], e = god(), few = calm; for (let i = 0; i < 150 && Q.length < (few ? 26 : N0); i++) { const x = P.x + rand(-690, 690), y = rand(40, H + 30); if (x < -30 || x > W + 30 || Math.hypot(x - P.x, (y - P.y) * 1.2) < 84 || L.some(h => inHole(h, { x, y }, 26)) || e && Math.hypot(x - e.x, y - e.y) < 120) continue; const d = Math.min(1, Math.hypot(x - P.x, y - P.y) / 700); Q.push([x, y, d * .8 + rand(0, .15), (i * .381) % 1]); }
    rise(Q, 250, 30, .52, { run: .4, hd: .62 }); for (const q of Q.slice(0, 18)) shard(q[0], rand(10, 50), q[1], rand(-60, 60), rand(120, 420), rand(-40, 40), Math.random() < .5 ? ROSE : WHITE, rand(.25, .6), rand(1.6, 3), .06, -40); light(P.x + rand(-160, 160), P.y - 60, 60, HURT, .8, .3, 620); K.jolt(.5);
  }
  /* 책에서 나오는 빛줄기의 예고: 모여드는 동그라미와 떨리는 심 */
  function charge(z) {
    const p = clamp(z.t / z.T, 0, 1), k = id(z); if (z.fired) return; if (!z.bare) { const s = keep('s' + k, () => mesh(QUAD, FACE, SIGIL_F, { sz: { value: new T.Vector2(46, 40) }, rot: num(0), g: num(0), hd: V1(1) }, ICE, 6)); at(s, z.x + Math.cos(z.a) * 20, 34, z.y + Math.sin(z.a) * 20); U(s).g.value = p; U(s).rot.value = uTime() * 1.5; }
    const l = keep('l' + k, () => mesh(GRID, LANCE_V, LINE_F, { len: num(z.len), wd: num(16), roll: num(0), g: num(0), hd: V1(.7) }, ROSE, 4)); at(l, z.x, 20, z.y, z.a); U(l).g.value = p;
  }
  let clock = 0; const uTime = () => clock;
  /* 오래 도는 빛(시곗바늘) */
  function sweep(z) { if (!z.fired) return charge(Object.assign(z, { bare: 1 })); for (const r of [0, 1.35]) { const m = keep('w' + r + id(z), () => mesh(GRID, LANCE_V, LANCE_F, { len: num(z.len), wd: num(z.w * (r ? .5 : .8)), roll: num(r), ln: num(z.len / 90), mode: num(1), rim: v3(IRE), hd: V1(.6) }, WHITE, r ? 6 : 5)); at(m, z.x, 24, z.y, z.a); } }
  function lance(z) {
    const t = z.w > 90 ? .5 : .4; for (const r of [0, 1.35]) live(at(mesh(GRID, LANCE_V, LANCE_F, { len: num(z.len), wd: num(z.w * (r ? .5 : .72)), roll: num(r), ln: num(z.len / 90), mode: num(0), rim: v3(IRE), hd: V1(r ? .6 : .8) }, WHITE, r ? 6 : 5), z.x, 26, z.y, z.a), t);
    const u = Math.cos(z.a), w = Math.sin(z.a), d = clamp((P.x - z.x) * u + (P.y - z.y) * w, 60, z.len - 60), x = z.x + u * d, y = z.y + w * d; light(x, y, 30, HURT, .5, .22, 260); if (!z.bare) live(at(mesh(QUAD, WAVE_V, WAVE_F, { sz: { value: new T.Vector2(80, 80) }, rim: v3(IRE), hd: V1(.9) }, WHITE, 3), z.x, 30, z.y), .3); for (let i = 0; i < 9; i++) { const q = d + rand(-330, 330), s = Math.random() < .5 ? 1 : -1; shard(z.x + u * q - w * s * z.w * .4, rand(12, 40), z.y + w * q + u * s * z.w * .4, -w * s * rand(80, 260) + u * 160, rand(20, 200), u * s * rand(80, 260) + w * 160, i % 3 ? ROSE : WHITE, rand(.2, .45), rand(1.4, 2.6), .06, 200); } K.jolt(z.w > 90 ? .8 : .3);
  }
  /* 밀려오는 글기둥 */
  function text1(z) {
    const x = z.fired ? wallAt(z) : z.v > 0 ? 6 : W - 6, a = z.gap - z.gw / 2, b = z.gap + z.gw / 2; for (const [i, p, q] of [[1, 40, a], [0, b, H + 10]]) { if (q <= p) continue; const m = keep('t' + i + id(z), () => mesh(GRID, TEXT_V, TEXT_F, { a0: num(p), a1: num(q), wd: num(42), edge: num(i), rim: v3([1.5, .2, .24]), hd: V1(.75) }, ICE, 4)); m.position.set(x, 16, 9); U(m).hd.value = (z.fired ? .75 : .3) * (calm ? .6 : 1); }
  }

  /* ───────── vfx.js 가 부르는 것 ───────── */
  function begin(f) {
    const x = f.x, y = f.y; if (f.k === 'smite') { wave(x, y, f.s * 1.25, .5); column(x, y, 74, 420, .5, { rim: SKY }); light(x, y, 50, LIT, 1.3, .35, 460); K.jolt(.8); return true; }
    if (f.k === 'shaft') { column(x, y, 58, 460, .7, { rim: SKY, hd: .8 }); wave(x, y, 110, .5, ICE, SKY, .7); light(x, y, 50, LIT, 1, .5, 320); return true; }
    if (f.k === 'pull') { const u = Math.cos(f.a), w = Math.sin(f.a); for (let i = 0; i < 34; i++) shard(x + rand(-190, 190) - u * 120, rand(6, 74), y + rand(-130, 130) - w * 120, u * rand(500, 1000), rand(-10, 30), w * rand(500, 1000), i % 3 ? SKY : WHITE, rand(.22, .5), rand(1.6, 3.2), .09, 0); wave(x, y, 120, .4, ICE, SKY, .8); return true; }
    return false;
  }
  function zone(z) {
    if (!mine(z) || !god()) return false; if (z.k === 'flood') { if (!z.drift) burstOf(z); return true; } if (z.k === 'rect' && z.holy === 1) { lance(z); return true; }
    if (z.k === 'rect' && z.holy === 2) { const n = 9, L = []; for (let i = 0; i < n; i++) for (const s of [-.28, .28]) { const d = (i + .5) / n * z.len, x = z.x + Math.cos(z.a) * d - Math.sin(z.a) * s * z.w, y = z.y + Math.sin(z.a) * d + Math.cos(z.a) * s * z.w; if (Math.hypot(x - P.x, y - P.y) > 60) L.push([x, y, rand(0, .5), (i * .381 + s) % 1]); } rise(L, 330, Math.min(70, z.w * .3), .55, { run: .3, hd: .7 }); return true; }
    if (z.k === 'circle' && z.r > 100) { wave(z.x, z.y, z.r * 1.15, .5); const L = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, d = z.r * (i % 2 ? .82 : .45); return [z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, rand(0, .3), (i * .381) % 1]; }).filter(q => Math.hypot(q[0] - P.x, q[1] - P.y) > 54); rise(L, 260, 26, .5, { hd: .7 }); light(z.x, z.y, 40, HURT, 1, .3, 380); return true; } return false;
  }
  function tick(dt) {
    stamp++; clock += dt; const e = god(); if (e) { for (const z of G.zones) if (mine(z) && !z.done || z.k === 'flood' && mine(z)) { if (z.k === 'flood') veil(z); else if (z.k === 'wall') text1(z); else if (z.spin) sweep(z); else if (z.holy === 1) charge(z); } halo(e, dt); }
    /* 신이 설 때 세상은 조금 어두워지고, 그의 빛만 남는다. 지치면 도로 밝아진다 */
    const env = World.env, k = e && !G.skill ? e.tired || e.stag > 0 ? .06 : .08 + .08 * e.phase : 0; dim += (k - dim) * Math.min(1, dt * 2.5); if (e && env && env.amb && (!base || base.env !== env)) { if (base) base.env.amb = base.amb; base = { env, amb: env.amb }; } if (base) { base.env.amb = base.amb.map((v, i) => v * (1 - dim * [.95, .95, .45][i])); if (!e && dim < .01) { base.env.amb = base.amb; base = null; dim = 0; } }
    for (const [k, m] of held) if (m.seen !== stamp) { if (m.own) m.geometry.dispose(); drop(m); held.delete(k); }
  }
  const clear = () => { for (const m of held.values()) { if (m.own) m.geometry.dispose(); drop(m); } held.clear(); };
  const warm = [[HOOP_V, HOOP_F, 1], [FACE, GLORY_F, 1], [VEIL_V, VEIL_F, 1], [FACE, BEAMS_F, 1], [RISE_V, RISE_F, 1], [LANCE_V, LANCE_F, 1], [LANCE_V, LINE_F, 1], [FACE, SIGIL_F, 1], [WAVE_V, WAVE_F, 1], [TEXT_V, TEXT_F, 1]];
  return { begin, zone, tick, clear, warm, get under() { for (const m of held.values()) if (m.under) return true; return false; } };
}