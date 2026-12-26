'use strict';
/* 겐조의 불. 겐조가 쓰는 모든 기술의 3D 이펙트. 규칙은 건드리지 않고, 벌어진 일만 읽어 그린다.
   색이 곧 대처법이다: 쳐낼 수 있는 공격은 속이 노란 금빛 불(gold), 피해야 하는 공격은 심이 희고 끝이 검게 탄 붉은 불(red).
   땅에 붙은 불은 사람 발밑에 두고(ov), 칼이 그은 불은 사람 위에서 비치게 한다(veil). 어느 쪽도 적과 나를 가리지 않는다.
   vfx.js 가 도구를 넘겨주며 부른다. begin 은 순간의 기술, zone 은 장판이 터질 때, tick 은 칼에 붙은 불, 돌진, 칼바람, 퍼지는 고리, 남은 불길처럼 이어지는 것 */
function makeBlaze(K) {
  const { T, mat, V1, under, UU, GRID, QUAD, FACE, rand, push, drop, emit, shard, light, scene, KY, KH, tones } = K;
  const FIRE = {
    gold: { k0: [.62, .07, .02], kd: [1.45, .22, .03], k1: [2.2, .66, .06], k2: [2.65, 1.52, .18], k3: [3, 2.5, 1.25], li: [1, .6, .22] },
    red: { k0: [.03, .006, .012], kd: [.50, .02, .035], k1: [2.0, .15, .07], k2: [2.7, .62, .17], k3: [3.2, 2.4, 1.8], li: [1, .3, .16] },
    low: { k0: [.03, .006, .012], kd: [.42, .02, .035], k1: [1.5, .10, .05], k2: [2.2, .42, .10], k3: [2.7, 1.3, .42], li: [1, .3, .14] } // 바닥에 오래 남는 불. 심이 희지 않아 금빛 신호보다 어둡다
  };
  const BIG = 1.4; // 불의 크기. 그림만 커지고 맞는 범위는 그대로다. 둘레 쓸기, 퍼지는 고리, 바닥 불길의 반지름은 맞는 범위를 따르므로 두께와 높이만 커진다
  const v3 = a => ({ value: new T.Vector3(...a) }), num = v => ({ value: v }), veil = (fs, k) => under(fs).replace('1.-ov()', `1.-${k}*ov()`);

  /* ───────── 불의 결 ─────────
     cel: 뜨거운 정도(h)를 테, 속불, 몸통, 심으로 또렷하게 끊어 칠한다. lick: 말려 올라가는 불꽃 혀의 무늬 */
  const CEL = 'uniform vec3 k0,kd,k1,k2,k3;uniform float hd;vec4 cel(float h){vec3 k=mix(k0,kd,smoothstep(.05,.11,h));k=mix(k,k1,smoothstep(.18,.24,h));k=mix(k,k2,smoothstep(.38,.46,h));k=mix(k,k3,smoothstep(.66,.78,h));return vec4(k,smoothstep(0.,.05,h)*hd);}float lick(vec2 q){vec2 w=vec2(ns(q*1.3+s),ns(q*1.3+s+5.2))-.5;return ns(q*vec2(1.7,1.)+w*1.6)*.6+ns(q*vec2(4.2,2.3)+w*2.3+9.)*.4;}';
  /* 칼이 그은 불: 가늘게 들어가 넓게 끝나는 초승달. 날(y=.66) 바깥으로 불꽃 혀가 뒤로 누우며 뜯겨 나가고, 안쪽부터 먹혀 들어가 조각으로 흩어진다 */
  const ARC_V = 'uniform float arc,dir,rad,wide,cup,lag,p;varying vec2 v;varying float t;void main(){v=uv;float q=min(1.,p*3.4),h=1.-pow(1.-q,3.);float e=clamp((p-lag)/(1.-lag),0.,1.),b=e*e*(3.-2.*e)*.72;t=mix(b,h,uv.x);float a=(-arc*.5+arc*t+p*.18)*dir,w=wide*(.05+.95*pow(smoothstep(0.,.86,uv.x),1.2)),r=rad*(1.+p*.05+w*(uv.y-.66)),y=cup*rad*(sin(t*3.14159)*.3+(1.-uv.y)*w*1.1)+max(0.,uv.y-.66)*w*rad*(.5+p);gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,y,sin(a)*r,1.);}';
  const ARC_F = veil(`${CEL}varying float t;uniform float ln;void main(){float x=v.x,y=v.y,l=t*ln,up=max(0.,(y-.66)/.34),dn=max(0.,(.66-y)/.66);vec2 q=vec2(l*.9+up*.9+dn*.55+p*1.1,(y-.66)*2.4-p*1.7+s);float n=lick(q);float er=smoothstep(.16,1.,p);float h=.93-up*1.15-dn*mix(2.1,1.,x)+(n-.5)*(1.25+.5*up+.4*er)+(x-.74)*.5-er*(1.1+.55*(1.-x));h*=smoothstep(0.,.10,x)*smoothstep(1.,.95,x+(n-.5)*.12);gl_FragColor=cel(h);}`, '.72');
  /* 날이 지나간 가는 줄 */
  const EDGE_F = 'varying float t;uniform float hd;void main(){float g=pow(sat(1.-abs(v.y-.5)*2.),1.3)*smoothstep(0.,.55,v.x)*smoothstep(1.,.86,v.x)*(1.-smoothstep(.25,.9,p));gl_FragColor=vec4(c*g*hd,1.);}';
  /* 땅에 선 불의 장막. 호, 곧은 줄, 닫힌 고리를 따라 선다(ends 0, 1, 2) */
  const CURT_V = 'uniform float arc,dir,rad,tall,lean,lag,p;varying vec2 v;varying float t;void main(){v=uv;float q=min(1.,p*3.),h=1.-pow(1.-q,3.);float e=clamp((p-lag)/(1.-lag),0.,1.);t=mix(e*e*.6,h,uv.x);float a=(-arc*.5+arc*t)*dir,r=rad+lean*uv.y*tall;gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,uv.y*tall,sin(a)*r,1.);}';
  const LINE_V = 'uniform float len,tall,jag;varying vec2 v;varying float t;void main(){v=uv;t=uv.x;float z=sin(uv.x*len*.021+jag)*7.+sin(uv.x*len*.057+jag*3.)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(uv.x*len,uv.y*tall,z,1.);}';
  const RING_V = 'uniform float rad,tall,lean;varying vec2 v;varying float t;void main(){v=uv;t=uv.x;float a=uv.x*6.28318-1.5708,r=rad+lean*uv.y*tall;gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,uv.y*tall,sin(a)*r,1.);}';
  const WALL_F = under(`${CEL}varying float t;uniform float ln,ends;void main(){float g=ends==1.?1.-pow(1.-sat(p*4.5),2.):1.;if(v.x>g+.001)discard;float y=v.y,n=lick(vec2(t*ln+s,y*1.2-uT*2.4)),old=ends==1.?p-v.x*.16:p;float tip=ends==1.?smoothstep(g+.002,g-.05,v.x):ends==0.?smoothstep(0.,.12,v.x)*smoothstep(1.,.94,v.x):1.;float h=(1.02-y*1.3+(n-.5)*1.8*(.3+y)-smoothstep(.22,1.,old)*1.55)*tip;gl_FragColor=cel(h);}`);
  /* 불꽃 여럿을 한 번에: 자리 o.xy, 솟는 차례 o.z, 씨앗 o.w. 불꽃은 늘 화면을 보고 선다 */
  const BED_V = 'attribute vec4 o;uniform vec2 ex;uniform float tall,fat,run,p,sk;varying vec2 v;varying float pp,sd;void main(){v=position.xy;pp=clamp(p*(1.+run)-o.z*run,0.,1.);sd=o.w*37.;float k=.62+.7*fract(o.w*7.3);vec4 m=modelViewMatrix*vec4(o.x*ex.x,0.,o.y*ex.y,1.);float y=position.y*.5+.47;m.xy+=vec2(position.x*fat*k+sk*y*y,y*tall*k);gl_Position=projectionMatrix*m;}';
  const BED = k => `${CEL}varying float pp,sd;uniform float fade;void main(){if(pp<=0.||pp>=1.)discard;float y=v.y*.5+.5,x=v.x,z=uT+sd,up=1.-pow(1.-sat(pp/min(.3,fade*.7)),3.),y1=y/max(up,.06);x+=(ns(vec2(y*2.1-z*2.2,sd))-.5)*1.*y;float n=ns(vec2(x*2.1+sd,y*2.-z*3.1))*.62+ns(vec2(x*4.6+sd,y*4.2-z*5.2))*.38,w=mix(.82,.10,pow(sat(y1),.8))*sqrt(sat(y1*4.+.02));float h=1.08-abs(x)/w*.72-y1*.66+(n-.5)*1.4-smoothstep(fade,1.,pp)*1.7;h*=smoothstep(0.,.07,y)*smoothstep(1.,.8,abs(v.x));gl_FragColor=cel(h);}`, BED_F = under(BED()), CLING_F = veil(BED(), '.72');
  /* 창: 줄을 따라 놓인 띠. roll 을 달리해 두 장을 엇걸면 속이 찬 불창이 된다 */
  const STRIP_V = 'uniform float len,wd,roll;varying vec2 v;void main(){v=vec2(uv.x,uv.y*2.-1.);float y=v.y*wd;gl_Position=projectionMatrix*modelViewMatrix*vec4(uv.x*len,y*sin(roll),y*cos(roll),1.);}';
  const LANCE_F = veil(`${CEL}uniform float ln;void main(){float g=1.-pow(1.-sat(p*4.5),3.),u=v.x/max(g,.01);if(u>1.)discard;float n=lick(vec2(v.y*1.4,v.x*ln*.3+p*3.6)),w=.14+.84*pow(u,.9)*smoothstep(1.,.76,u);float h=1.12-abs(v.y)/w*.95+(n-.5)*1.45-smoothstep(.12,.95,p+(1.-u)*.26)*1.75;gl_FragColor=cel(h*smoothstep(0.,.05,v.x));}`, '.6');
  /* 달려드는 몸이 끄는 불꼬리. x 0 이 몸, 1 이 꼬리 끝. g 는 붙은 정도 */
  const WAKE_F = under(`${CEL}uniform float g;void main(){float x=v.x,n=lick(vec2(v.y*1.3,x*1.5-uT*4.6)),w=.12+.84*pow(1.-x,.75);float h=(1.02-abs(v.y)/w*.85+(n-.5)*1.5-x*.6)*smoothstep(0.,.06,x)-(1.-g)*1.7;gl_FragColor=cel(h);}`);
  /* 창을 감고 도는 나선 */
  const SPIR_V = 'uniform float len,rr,turn,wd,p,s;varying vec2 v;void main(){v=uv;float x=uv.x,a=x*turn*6.28318-p*7.+s,R=rr*(.3+.9*x)*(.55+.9*p);gl_Position=projectionMatrix*modelViewMatrix*vec4(x*len+(uv.y-.5)*wd,sin(a)*R,cos(a)*R,1.);}';
  const LASH_F = veil(`${CEL}uniform float ln;void main(){float x=v.x,y=abs(v.y*2.-1.),g=1.-pow(1.-sat(p*3.4),2.4),tl=smoothstep(.15,1.,p);float n=lick(vec2(v.y*1.2,x*ln*.35-p*3.));float h=(.9-y*1.1+(n-.5)*1.4-tl*.5)*smoothstep(g+.01,g-.12,x)*smoothstep(tl-.06,tl+.22,x);gl_FragColor=cel(h);}`, '.6');
  /* 칼날에 붙은 불. up 은 화면의 위쪽으로 더 길게 핥는 정도 */
  const BRAND_F = `${CEL}uniform float g,up;void main(){float x=v.x*.5+.5,y=v.y,n=lick(vec2(x*2.-uT*2.2,y*.9-uT*1.2*up)),w=(.24+.62*smoothstep(0.,.7,x)*smoothstep(1.05,.86,x))*(1.+.75*up*sign(y));float h=(1.-abs(y)/max(w,.05)+(n-.5)*1.7)*smoothstep(0.,.1,x)*g-(1.-g)*.5;gl_FragColor=cel(h);}`;
  /* 맞은 자리를 꿰뚫는 불창 */
  const SPEAR_F = veil(`${CEL}void main(){float g=1.-pow(1.-sat(p*5.),3.),x=abs(v.x)/max(.02,g);if(x>1.)discard;float th=pow(1.-x,.85)*(1.-smoothstep(.2,1.,p)*.8)+.01,n=ns(vec2(v.x*5.+s,v.y*2.-p*3.));float h=(1.-abs(v.y)/th)*1.1+(n-.5)*.6-smoothstep(.3,1.,p)*1.;gl_FragColor=cel(h);}`, '.7');
  /* 칼바람: 알들이 놓인 반달을 따라 선 불의 날. 앞날(y=.8)은 또렷한 흰 줄이고 뒤로 갈기가 흐른다. on 은 살아 있는 알, sg 는 되돌아갈 때 뒤집힌 좌우 */
  const GALE_V = 'uniform float n,mid,sg,thick,rise;varying vec2 v;varying float ix;void main(){v=uv;float i=uv.x*(n+1.6)-1.3;ix=i;float o=(i-mid)*27.*sg,k=1.-abs((i-(n-1.)*.5)/(n*.5+.8)),b=1.-uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(-o*o*.0036+(uv.y-.8)*thick*(.22+.78*pow(max(k,0.),.7)),rise*pow(b,1.25)*(.3+.7*k),o,1.);}';
  const GALE_F = veil(`${CEL}varying float ix;uniform float n,ink,on[15];void main(){int a=int(clamp(floor(ix),0.,n-1.)),b=int(clamp(ceil(ix),0.,n-1.));if(on[a]*on[b]<.5)discard;float y=v.y,up=max(0.,(y-.8)/.2),dn=max(0.,(.8-y)/.8),k=1.-abs((ix-(n-1.)*.5)/(n*.5+.8)),q=lick(vec2(ix*.8+s+dn*sin(uT*3.+ix*.5)*.25,y*1.25+uT*2.9));float h=.70-up*2.4-dn*.84+(q-.5)*2.1*(.25+dn)-smoothstep(.5,1.,dn)*.85-smoothstep(.22,0.,k)*.6;float r=h;h=max(h,smoothstep(.055,.02,abs(y-.81))*smoothstep(0.,.18,k)*.9);vec4 f=cel(h);vec3 K=vec3(.022,.006,.012);float o=smoothstep(0.,.07,r+(.05+.3*dn)*smoothstep(1.,.8,dn)*smoothstep(0.,.12,k)),b2=lick(vec2(ix*1.25+s+7.,y*1.5+uT*2.6));vec4 g=vec4(mix(K,f.rgb,smoothstep(.03,.11,h)),max(o*hd,f.a));g.rgb=mix(g.rgb,K,.94*smoothstep(.53,.57,b2)*smoothstep(.1,.3,dn));gl_FragColor=mix(f,g,ink);}`, '.62'); // ink: 날아올 때만 섞이는 검은 기운. 앞날은 금빛 그대로라 쳐낼 때를 읽을 수 있다

  const mesh = (geo, vs, fs, u, q, order = 5, add) => { const un = fs.includes('ov()'), m = new T.Mesh(geo, mat(vs, fs, Object.assign({ hd: num(1), ln: num(4), sk: num(0) }, un ? UU : null, { k0: v3(q.k0), kd: v3(q.kd), k1: v3(q.k1), k2: v3(q.k2), k3: v3(q.k3) }, u), add)); m.under = un; m.renderOrder = order; m.frustumCulled = false; return m; };
  const at = (m, x, h, y, a = 0) => { m.position.set(x, h, y); m.rotation.y = -a; return m; }, live = (m, t, wait = 0) => { m.userData = { t: -wait, T: t }; m.visible = !wait; push(m); return m; }, U = m => m.material.uniforms, tint = (m, q) => { const u = U(m); if (m.tn === q) return; m.tn = q; for (const k of ['k0', 'kd', 'k1', 'k2', 'k3']) u[k].value.set(...q[k]); };
  /* 불꽃이 놓일 자리 묶음. 뒤에 선 것부터 그려 앞의 불꽃이 위에 온다 */
  const bed = L => { const g = new T.BufferGeometry(), P = [], O = [], I = []; L.sort((a, b) => a[1] - b[1]).forEach((o, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, 0); O.push(...o); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('o', new T.Float32BufferAttribute(O, 4)); g.setIndex(I); return g; };
  const disc = n => bed(Array.from({ length: n }, (_, i) => { const a = i * 2.4, d = Math.sqrt((i + .4) / n) * .86; return [Math.cos(a) * d, Math.sin(a) * d, d, (i * .381 + .13) % 1]; })), hoop = n => bed(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283; return [Math.cos(a), Math.sin(a), (i * .618) % 1 * .4, (i * .381 + .13) % 1]; })), rowOf = n => bed(Array.from({ length: n }, (_, i) => [(i + .5) / n, Math.sin(i * 2.7) * .8, (i + .5) / n, (i * .381 + .13) % 1]));
  const SMALL = disc(6), WIDE = disc(15), CROWN = hoop(18), ROW = rowOf(16), CLING = bed([[-.9, .2, .1, .21], [.85, .5, 0, .47], [.1, .9, .2, .73], [-.35, .7, .3, .92]]);
  /* 솟는 불꽃 묶음. ex 는 퍼진 넓이 [가로, 세로], run 은 차례로 솟는 정도 */
  const pyre = (geo, x, y, ex, tall, fat, t, q, o = {}) => live(at(mesh(geo, BED_V, o.cling ? CLING_F : BED_F, { ex: { value: new T.Vector2(...ex) }, tall: num(tall), fat: num(fat), run: num(o.run ?? .5), fade: num(o.fade ?? .35), hd: V1(o.hd ?? .95) }, q, o.order ?? 4), x, o.h || 1, y, o.a), t, o.wait);
  /* 불티: 짧은 줄로 튀어 떠오르며 식는다 */
  const cinders = (x, y, h, a, n, v, sp, up, q) => { for (let i = 0; i < n; i++) { const b = a + rand(-sp, sp), d = v * rand(.2, 1); shard(x, h + rand(-10, 10), y, Math.cos(b) * d, rand(-.1, 1) * up, Math.sin(b) * d, i % 3 ? q.k2 : i % 2 ? q.k3 : q.k1, rand(.22, .62), rand(1.9, 4), .06, rand(-90, 140)); } };
  const motes = (x, y, n, sp, up, q) => { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), d = Math.sqrt(rand(0, 1)) * sp; emit({ add: 1, x: x + Math.cos(a) * d, z: y + Math.sin(a) * d, h: rand(2, 26), vx: rand(-26, 26), vz: rand(-26, 26), vh: rand(.3, 1.3) * up, c: q.k3, c1: q.k1, s0: rand(4, 8), s1: 2, T: rand(.5, 1.2), drag: .9, g: -24 }); } };
  const smoke = (x, y, n, sp, v) => { for (let i = 0; i < n; i++) { const a = rand(0, 6.28); emit({ x: x + Math.cos(a) * sp, z: y + Math.sin(a) * sp * .8, h: rand(6, 22), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: rand(30, 90), c: i % 2 ? [.055, .024, .03] : [.13, .055, .05], T: rand(.4, .75), s0: 20, s1: 58, a: .5, drag: 3 }); } };

  /* ───────── 기술 ───────── */
  let last = null; // 방금 그은 불. 쳐내면 불이 꺾여 흩어진다
  const big = e => e.phase > 1 ? 1 : 0;
  /* 금빛 칼. 자세에 따라 위에서 떨어지고(fall), 아래에서 솟고(rise), 머리 위에서 쪼갠다(cleave) */
  function swing(f, e) {
    const q = FIRE.gold, b = big(e), a = f.a, dir = f.d || 1, flip = Math.cos(a) < 0 ? -1 : 1, cleave = f.arc >= 2.2, fall = -(e.sd || 1) * flip > 0, tx = cleave ? .62 : fall ? .42 : -.36, arc = Math.min(4.6, f.arc * (cleave ? 1.45 : 1.5)), r = f.s * 1.22, x = f.x, y = f.y + 18, g = new T.Group();
    const put = (vs, fs, u, order, d = 0, add) => { const m = mesh(GRID, vs, fs, Object.assign({ arc: num(arc), dir: num(dir), rad: num(r), wide: num(.6), cup: num(.2), lag: num(.2) }, u), q, order, add); m.rotation.order = 'YZX'; m.rotation.set(tx * dir, -a, cleave ? .16 : .06); m.userData.d = d; g.add(m); return m; };
    put(ARC_V, ARC_F, { wide: num(cleave ? .98 : .84), ln: num(r * arc / 72), hd: V1(1) }, 5); put(ARC_V, ARC_F, { rad: num(r * .8), wide: num(.66), arc: num(arc * .8), lag: num(.34), ln: num(r * arc / 90), hd: V1(.8) }, 4, -.09);
    const l = put(ARC_V, EDGE_F, { rad: num(r * 1.005), wide: num(.035), lag: num(.36), hd: num(1) }, 6, 0, 1); U(l).c.value.setRGB(3, 2.5, 1.5);
    g.position.set(x, cleave ? 44 : 36, y); g.under = true; g.userData = { t: 0, T: (cleave ? .5 : .42) + .05 * b, kids: 1 }; push(g); last = g;
    live(at(mesh(GRID, CURT_V, WALL_F, { arc: num(arc * .86), dir: num(dir), rad: num(r * .93), tall: num((26 + 16 * b + 12 * cleave) * BIG), lean: num(.35), lag: num(.3), ends: num(0), ln: num(r * arc / 36), hd: V1(.9) }, q, 2), x, 1, y - 6, a), .5 + .14 * b); // 칼끝이 스친 땅에 잠깐 붙는 불
    const n = 7 + 5 * b + 4 * cleave; for (let i = 0; i < n; i++) { const t = a + rand(-.5, .5) * arc, d = r * rand(.75, 1.1), v = rand(120, 380); shard(x + Math.cos(t) * d, rand(14, 56), y + Math.sin(t) * d, -Math.sin(t) * dir * v + Math.cos(t) * 90, rand(20, 190), Math.cos(t) * dir * v + Math.sin(t) * 90, i % 3 ? q.k2 : q.k1, rand(.24, .6), rand(1.4, 2.8), .055, rand(-80, 120)); }
    if (cleave) pyre(SMALL, x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, [46, 36], (58 + 20 * b) * BIG, 17 * BIG, .5, q, { run: .4 }); light(x + Math.cos(a) * 60, y + Math.sin(a) * 60, 34, q.li, .7 + .2 * b, .24, 280);
  }
  /* 붉은 둘레 쓸기: 몸을 한 바퀴 감는 불의 고리 */
  function whirl(f, e) {
    const q = FIRE.red, b = big(e), r = f.s, x = f.x, y = f.y + 14, g = new T.Group(); for (const [k, w, tx, tz, hd, d] of [[1, .66, .05, .03, 1, 0], [.76, .68, -.09, .05, .85, -.08]]) { const m = mesh(GRID, ARC_V, ARC_F, { arc: num(5.9), dir: num(f.d || 1), rad: num(r * k), wide: num(w), cup: num(.1), lag: num(.3), ln: num(r * 5.9 / 76), hd: V1(hd) }, q, 5); m.rotation.order = 'YZX'; m.rotation.set(tx, -f.a, tz); m.userData.d = d; g.add(m); }
    g.position.set(x, 30, y); g.under = true; g.userData = { t: 0, T: .52, kids: 1 }; push(g);
    live(at(mesh(GRID, CURT_V, WALL_F, { arc: num(6.2), dir: num(f.d || 1), rad: num(r * .95), tall: num((48 + 12 * b) * BIG), lean: num(.3), lag: num(.4), ends: num(0), ln: num(r * 6 / 40), hd: V1(.95) }, q, 2), x, 1, y, f.a), .62); pyre(CROWN, x, y, [r * .92, r * .92], 46 * BIG, 15 * BIG, .7, q, { run: .5 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, v = rand(160, 420); shard(x + Math.cos(a) * r * .8, rand(10, 50), y + Math.sin(a) * r * .8, -Math.sin(a) * v + Math.cos(a) * v * .5, rand(20, 200), Math.cos(a) * v + Math.sin(a) * v * .5, i % 3 ? q.k2 : q.k1, rand(.25, .6), rand(1.4, 3), .055, 40); } smoke(x, y, 5, r * .7, 90); light(x, y, 30, q.li, 1.2, .34, 400); K.jolt(.7);
  }
  /* 붉은 찌르기: 속이 찬 불창과, 그것을 감고 도는 나선 */
  function lance(f, e) {
    const q = FIRE.red, x = f.x, y = f.y + 18, len = f.s * 1.12, u = Math.cos(f.a), w = Math.sin(f.a), H0 = 74, dip = m => { m.rotation.order = 'YZX'; m.rotation.z = -Math.atan2(H0 - 34, len); return m; }; // 칼을 쥔 가슴 높이에서 내 몸으로 내리꽂힌다
    for (const roll of [0, 1.35]) live(dip(at(mesh(GRID, STRIP_V, LANCE_F, { len: num(len), wd: num((roll ? 32 : 40) * BIG), roll: num(roll), ln: num(len / 46), hd: V1(roll ? .85 : 1) }, q, roll ? 5 : 6), x, H0, y, f.a)), .46);
    for (const [s0, wd] of [[0, 30], [3.14, 22]]) { const m = mesh(GRID, SPIR_V, LASH_F, { len: num(len * .96), rr: num(34 * BIG), turn: num(1.7), wd: num(wd * BIG), ln: num(len / 40), hd: V1(.95) }, q, 7); U(m).s.value = s0 + 1; live(dip(at(m, x, H0, y, f.a)), .52); }
    pyre(ROW, x, y, [len, 14], 40 * BIG, 13 * BIG, .75, q, { a: f.a, run: .8 }); cinders(x + u * len * .9, y + w * len * .9, 36, f.a, 16, 620, .5, 160, q); smoke(x + u * 30, y + w * 30, 3, 14, 80); light(x + u * len * .55, y + w * len * .55, 34, q.li, 1.2, .3, 340); K.jolt(.7);
  }
  /* 땅을 가르는 붉은 줄: 앞으로 달리며 솟는 불벽. 진검승부의 참격과 '벤 자리'가 함께 쓴다 */
  function rift(f, e, k) {
    const q = FIRE.red, y = f.y + 18; live(at(mesh(GRID, LINE_V, WALL_F, { len: num(f.s), tall: num((34 + 34 * k) * BIG), jag: num(rand(0, 9)), ends: num(1), ln: num(f.s / 36), hd: V1(.95) }, q, 3), f.x, 1, y, f.a), .5 + .22 * k); const n = Math.ceil(f.s / 420);
    for (let i = 0; i < n; i++) { const d = f.s * i / n, X = f.x + Math.cos(f.a) * d, Y = y + Math.sin(f.a) * d; if (X < -300 || X > W + 300 || Y < -300 || Y > H + 300) continue; pyre(ROW, X, Y, [f.s / n, 16], (44 + 40 * k) * BIG, (13 + 5 * k) * BIG, .62 + .2 * k, q, { a: f.a, run: .5, wait: .05 * i }); }
    K.fissure(f.x, y, f.a, f.s, 26 + 13 * k, .8 + .5 * k, [2.2, .42, .1]); const m = clamp((P.x - f.x) * Math.cos(f.a) + (P.y - f.y) * Math.sin(f.a), 0, f.s), X = f.x + Math.cos(f.a) * m, Y = y + Math.sin(f.a) * m; cinders(X, Y, 14, f.a, 10, 420, .8, 240, q); light(X, Y, 26, q.li, .8 + .5 * k, .3, 320);
  }
  /* 붉은 움켜쥐기: 다섯 손가락이 긁고 간 불 */
  function claw(f) {
    const q = FIRE.red, x = f.x, y = f.y + 4, dir = Math.cos(f.a) < 0 ? -1 : 1, g = new T.Group(); for (let i = 0; i < 4; i++) { const r = f.s * (.62 + .2 * i), m = mesh(GRID, ARC_V, ARC_F, { arc: num(1.75 - i * .12), dir: num(dir), rad: num(r), wide: num(.27), cup: num(.25), lag: num(.22), ln: num(r * 1.6 / 40), hd: V1(1) }, q, 5 + (i & 1)); m.rotation.order = 'YZX'; m.rotation.set((.7 - i * .1) * dir, -f.a, .12); m.userData.d = -i * .035; g.add(m); }
    g.position.set(x, 42, y); g.under = true; g.userData = { t: 0, T: .46, kids: 1 }; push(g); const X = x + Math.cos(f.a) * f.s * .72, Y = y + Math.sin(f.a) * f.s * .72; pyre(SMALL, X, Y, [52, 40], 76 * BIG, 20 * BIG, .55, q, { run: .3 }); cinders(X, Y, 34, f.a, 14, 460, 1.1, 220, q); light(X, Y, 32, q.li, 1.1, .3, 320); K.jolt(.6);
  }
  /* 불에 데인 순간: 불창 둘이 몸을 꿰고 불덩이가 달라붙었다 떨어진다. 내 몸은 늘 비쳐 보인다 */
  function scorch(f) {
    const q = f.red ? FIRE.red : FIRE.gold, h = 40, r = Math.atan2(-Math.sin(f.a) * KY, Math.cos(f.a)); for (const [d, l, w] of [[rand(-.15, .15), 146, 8], [rand(.8, 1.2), 108, 9]]) live(at(mesh(QUAD, FACE, SPEAR_F, { sz: { value: new T.Vector2(l, w) }, rot: num(r + d), hd: V1(1) }, q, 7), f.x, h, f.y), .34);
    pyre(CLING, f.x, f.y + 6, [24, 10], 64, 15, .62, q, { cling: 1, run: .3, order: 6 }); cinders(f.x, f.y, h, f.a, 16, 520, .9, 200, q); light(f.x, f.y, h, q.li, 1, .26, 300);
  }
  /* 뛰어 내려찍기: 디딘 땅에서 불이 터지고, 닿은 자리에서 불기둥이 솟는다 */
  function land(z, e) {
    const q = FIRE.red, r = z.r, x = z.x, y = z.y; pyre(WIDE, x, y, [r * .88, r * .82], 118 * BIG, 27 * BIG, .74, q, { run: .55 }); live(at(mesh(GRID, CURT_V, WALL_F, { arc: num(6.26), dir: num(1), rad: num(r * .95), tall: num(52 * BIG), lean: num(.5), lag: num(.5), ends: num(0), ln: num(r * 6 / 36), hd: V1(.95) }, q, 2), x, 1, y), .55);
    K.crackle(x, y, r * 1.3, 1.1, [2.4, .5, .12]); for (let i = 0; i < 7; i++) K.fissure(x, y, i / 7 * 6.283 + rand(-.25, .25), r * rand(1, 1.5), 26, 1.1, [2.4, .5, .12]); cinders(x, y, 14, 0, 30, 620, 3.2, 420, q); motes(x, y, 14, r * .8, 90, q); smoke(x, y, 7, r * .6, 150); light(x, y, 30, q.li, 1.5, .5, 460); K.jolt(1.3); K.ring(x, y, 4, r * 1.9, q.k1, .4);
  }
  /* 국면이 바뀌며 칼에 불이 붙는다 */
  function ignite(f) { const q = FIRE.red, x = f.x, y = f.y; pyre(WIDE, x, y, [150, 130], 150 * BIG, 32 * BIG, 1, q, { run: .7 }); for (const [r, h, w] of [[96, 70, 0], [f.s * .62, 54, .1], [f.s * .95, 38, .2]]) live(at(mesh(GRID, CURT_V, WALL_F, { arc: num(6.27), dir: num(1), rad: num(r), tall: num(h * BIG), lean: num(.35), lag: num(.5), ends: num(0), ln: num(r * 6.28 / 38), hd: V1(.95) }, q, 2), x, 1, y, rand(0, 6)), .75, w); // 밖으로 번지는 불 고리 셋
    for (const [s0, wd] of [[0, 34], [2.1, 26], [4.2, 20]]) { const m = mesh(GRID, SPIR_V, LASH_F, { len: num(280), rr: num(86), turn: num(1.9), wd: num(wd * BIG), ln: num(9), hd: V1(1) }, q, 7); U(m).s.value = s0 + 1; m.rotation.set(0, 0, Math.PI / 2); m.position.set(x, 4, y); live(m, .95); } // 몸을 감아 오르는 불줄기
    K.crackle(x, y, 260, 1.6, [2.4, .5, .12]); cinders(x, y, 20, 0, 40, 700, 3.2, 480, q); motes(x, y, 30, 130, 130, q); smoke(x, y, 8, 80, 190); light(x, y, 40, q.li, 1.7, .9, 560); K.jolt(1.5); }

  const mine = e => !!e && e.key === 'genzo';
  /* 처리했으면 true */
  function begin(f) {
    if (f.k === 'parry') { if (last && last.userData.t < .16) { last.userData.T = Math.min(last.userData.T, last.userData.t + .13); cinders(f.x, f.y, 36, f.a, 12, 520, 1.1, 240, FIRE.gold); } last = null; return false; } // 쳐낸 자리의 이펙트는 든 무기의 것이고, 여기서는 꺾인 불만 흩뿌린다
    const e = f.by; if (!mine(e)) return false;
    if (f.k === 'slash') f.red ? whirl(f, e) : swing(f, e); else if (f.k === 'thrust') f.line ? rift(f, e, f.line > 1 ? 1 : 0) : lance(f, e); else if (f.k === 'claw') claw(f); else if (f.k === 'scorch') scorch(f); else if (f.k === 'ring') ignite(f); else return false; return true;
  }
  /* 장판이 터진 순간. 이어지는 불길과 고리는 tick 이 맡는다 */
  const zone = z => { if (z.by) return mine(z.by); if (!mine(z.src)) return false; if (z.k === 'circle' && z.boom !== false) { land(z, z.src); return true; } return false; };

  /* ───────── 이어지는 불 ───────── */
  const held = new Map(), keep = (key, make) => { let m = held.get(key); if (!m) { m = make(); scene.add(m); held.set(key, m); } m.seen = stamp; return m; }; let stamp = 0;
  /* 칼바람. 되돌아갈 때는 내가 든 무기의 색을 띤다 */
  function gale(S) {
    const b = S.find(q => q.life > 0), foe = b.foe, mid = foe ? S.length >> 1 : (S.find(q => q.life > 0 && !q.mute) || {}).i ?? (b.mute ? b.mute.i : S.length >> 1), sg = foe ? 1 : -1, H0 = b.heat || 0, q = foe ? FIRE.gold : tones[curW()] || tones.hwando, a = Math.atan2(b.vy, b.vx), l = sg * (b.i - mid) * 27, k = l * l * .0036, x = b.x + Math.cos(a) * k + Math.sin(a) * l, y = b.y + 16 + Math.sin(a) * k - Math.cos(a) * l;
    for (const i of [0, 1]) { // 위로 갈기가 서는 장과 아래로 깔리는 장. 두 장이 날에서 만나 쐐기꼴이 된다
      const m = keep(`w${i}` + id(S), () => mesh(GRID, GALE_V, GALE_F, { n: num(S.length), mid: num(mid), sg: num(sg), thick: num(1), rise: num(0), ink: num(1), on: { value: new Float32Array(15).fill(1) }, hd: V1(i ? .8 : 1) }, q, i ? 5 : 6)), u = U(m); tint(m, q); u.mid.value = mid; u.sg.value = sg; u.ink.value = foe ? 1 : 0; u.thick.value = (i ? 70 : 108) * BIG + H0 * 18; u.rise.value = i ? -26 : (40 + H0 * 9) * BIG; for (let j = 0; j < S.length; j++) u.on.value[j] = S[j].life > 0 ? 1 : 0; at(m, x, 32, y, a);
    }
    if (foe && Math.random() < .55) { const j = rand(-.5, .5) * S.length * 27, X = x - Math.sin(a) * j - Math.cos(a) * (j * j * .0036 + 34), Y = y + Math.cos(a) * j - Math.sin(a) * (j * j * .0036 + 34); if (Math.random() < .5) emit({ x: X, z: Y, h: rand(24, 60), vx: b.vx * .16, vz: b.vy * .16, vh: rand(14, 50), c: [.03, .01, .016], T: rand(.35, .6), s0: 14, s1: 42, a: .55, drag: 2 }); else shard(X, rand(24, 66), Y, b.vx * .3, rand(0, 90), b.vy * .3, FIRE.red.k0, rand(.3, .55), rand(2.4, 4.4), .06, -20); } // 뒤로 흘리는 검은 김과 재
    World.lights.push({ x, y, h: 32, r: 210 + H0 * 25, c: q.li || [1, .8, .5], i: .55 }); if (Math.random() < .8) { const j = rand(-.45, .45) * S.length * 27, X = x - Math.sin(a) * j - Math.cos(a) * j * j * .0036, Y = y + Math.cos(a) * j - Math.sin(a) * j * j * .0036; shard(X, rand(20, 50), Y, Math.cos(a) * rand(40, 200), rand(10, 120), Math.sin(a) * rand(40, 200), Math.random() < .5 ? q.k2 : q.k1, rand(.25, .5), rand(1.4, 2.6), .055, -40); }
  }
  let ids = 0; const names = new WeakMap(), id = o => { let n = names.get(o); if (!n) names.set(o, n = ++ids); return n; };
  /* 땅에 남은 불길: 터질 때 높이 솟았다가 낮게 탄다 */
  function hearth(z, dt) {
    if (!z.fired) { if (z.two) { const p = clamp(z.t / z.T, 0, 1), h = 360 * (1 - p) ** 1.4 + 14; emit({ add: 1, x: z.x + rand(-5, 5) + 70 * (1 - p), z: z.y, h: h + rand(-6, 6), vh: 30, c: FIRE.red.k3, c1: FIRE.red.k1, s0: 26, s1: 5, T: .26, a: .8, drag: 1 }); } return; } // 불티가 하늘에서 떨어진다
    const u = z.t - z.T, m = keep('z' + id(z), () => { cinders(z.x, z.y, 10, 0, 7, 260, 3.2, 330, FIRE.red); light(z.x, z.y, 24, FIRE.red.li, .8, .3, 230); return at(mesh(SMALL, BED_V, BED_F, { ex: { value: new T.Vector2(z.r * .74, z.r * .66) }, tall: num(1), fat: num(z.r * .38), run: num(0), fade: num(.86), hd: V1(.92) }, FIRE.low, 3), z.x, 1, z.y); }), q = U(m); q.p.value = clamp(u / z.live * .985 + .012, 0, 1); q.tall.value = z.r * (.9 + 1.6 * Math.exp(-u * 7)); if (Math.random() < dt * 3) motes(z.x, z.y, 1, z.r * .7, 70, FIRE.red);
    if (id(z) % 3 === 0) World.lights.push({ x: z.x, y: z.y, h: 20, r: 190, c: FIRE.red.li, i: .5 * (1 - u / z.live) + .1 });
  }
  /* 퍼지는 충격 고리 위에 선 불 */
  function halo(z) {
    if (!z.fired) return; const r = ringR(z), u = (z.t - z.T) / z.live, m = keep('r' + id(z), () => at(mesh(GRID, RING_V, WALL_F, { rad: num(r), tall: num(44 * BIG), lean: num(-.35), ends: num(2), hd: V1(.95) }, FIRE.red, 2), z.x, 1, z.y)), q = U(m); q.rad.value = r; q.ln.value = Math.round(4 + r * 6.28 / 46); q.p.value = clamp((u - .8) * 4, 0, .8);
    for (let i = 0; i < 2; i++) if (Math.random() < .5) { const a = rand(0, 6.28); shard(z.x + Math.cos(a) * r, 16, z.y + Math.sin(a) * r, Math.cos(a) * 160, rand(40, 180), Math.sin(a) * 160, FIRE.red.k2, rand(.2, .4), 2, .055, 60); }
  }
  /* 칼날의 불과 돌진의 불꼬리 */
  const mind = new WeakMap();
  function body(e, dt) {
    let m = mind.get(e); if (!m) mind.set(e, m = { g: 0, w: 0, red: false, hop: null, from: null }); const st = e.stag > 0 || e.dead || e.counter > 0 || e.turning && e.pose !== 'hit' || G.intro > 0, wind = e.pose === 'wind', act = wind || e.pose === 'hit' || !!e.dash; if (e.peril > 0) m.red = true; else if (wind && !e.peril && !(e.dash && e.mv === 'ram')) m.red = e.mv === 'ram' || e.mv === 'slam' || !!e.hop;
    const q = m.red ? FIRE.red : FIRE.gold, goal = st ? 0 : act ? 1 : e.phase > 1 ? .5 : 0; m.g += (goal - m.g) * Math.min(1, dt * (goal > m.g ? 9 : 5));
    if (m.g > .03 && e.blade && !G.skill) { // 칼에 붙은 불
      const [x0, h0, x1, h1] = e.blade, sx = x1 - x0, sy = (h1 - h0) * KH, l = Math.hypot(sx, sy) || 1, r = Math.atan2(sy, sx), b = keep('b' + id(e), () => mesh(QUAD, FACE, BRAND_F, { sz: { value: new T.Vector2(1, 1) }, rot: num(0), g: num(0), up: num(0), hd: V1(1) }, q, 5)), u = U(b); tint(b, q); at(b, x0 + sx * .57, h0 + (h1 - h0) * .57, e.y + 2); u.sz.value.set(l * .62, (8 + 5 * m.g + 2 * big(e)) * BIG); u.rot.value = r; u.g.value = m.g; u.up.value = Math.cos(r); const k = rand(.3, 1); if (Math.random() < m.g * dt * 22) emit({ add: 1, x: x0 + sx * k, z: e.y + 2, h: h0 + (h1 - h0) * k, vx: rand(-20, 20), vh: rand(30, 110), c: q.k3, c1: q.k1, s0: rand(5, 9), s1: 2, T: rand(.3, .7), drag: 1, g: -30 }); World.lights.push({ x: (x0 + x1) / 2, y: e.y, h: (h0 + h1) / 2, r: 130 + 60 * m.g, c: q.li, i: .55 * m.g });
    }
    const run = e.dash && !e.hop && !e.airy && (e.mv === 'ram' || e.mv === 'skim' || e.mv === 'skimcut'); m.w += ((run ? 1 : 0) - m.w) * Math.min(1, dt * (run ? 18 : 9)); if (run) { if (!m.from) m.from = { x: e.x, y: e.y, red: e.mv === 'ram' }; m.a = Math.atan2(e.dash.vy, e.dash.vx); m.tone = e.mv === 'ram' ? FIRE.red : FIRE.gold; }
    if (m.w > .04 && m.tone) for (const i of [0, 1]) { // 몸 뒤로 끌리는 불꼬리와, 앞을 가르는 불의 뱃머리
      const o = keep(`d${i}` + id(e), () => mesh(GRID, STRIP_V, WAKE_F, { len: num(1), wd: num(1), roll: num(i ? 1.4 : 0), g: num(0), hd: V1(.95) }, m.tone, 4)), u = U(o); tint(o, m.tone); at(o, e.x + Math.cos(m.a) * 30, 46, e.y + 6 + Math.sin(m.a) * 30, m.a + Math.PI); u.len.value = (120 + 190 * m.w) * BIG; u.wd.value = (i ? 72 : 62) * BIG; u.g.value = m.w;
      const d = i ? 1 : -1, b = keep(`n${i}` + id(e), () => { const b = mesh(GRID, ARC_V, ARC_F, { arc: num(1.9), dir: num(d), rad: num(74 * BIG), wide: num(.66), cup: num(.3), lag: num(.9), ln: num(3), hd: V1(1) }, m.tone, 5); b.rotation.order = 'YZX'; return b; }), w = U(b); tint(b, m.tone); at(b, e.x + Math.cos(m.a) * 8, 40, e.y + 6 + Math.sin(m.a) * 8, m.a - d * .95); w.p.value = .3 + (1 - m.w) * .6; w.s.value -= dt * 2.6;
    }
    if (m.from) { // 달려간 자리에 잠깐 남는 불. 달리는 동안 함께 길어진다
      const F = m.from, d = Math.hypot(e.x - F.x, e.y - F.y), a = Math.atan2(e.y - F.y, e.x - F.x), t = F.red ? FIRE.red : FIRE.gold, make = () => mesh(GRID, LINE_V, WALL_F, { len: num(d), tall: num((F.red ? 46 : 32) * BIG), jag: num(F.j ??= rand(0, 9)), ends: num(2), ln: num(d / 36), hd: V1(.9) }, t, 2);
      if (run) { if (d > 24) { const o = keep('t' + id(e), make), u = U(o); at(o, F.x, 1, F.y + 6, a); tint(o, t); u.jag.value = F.j; u.len.value = d; u.tall.value = (F.red ? 46 : 32) * BIG; u.ln.value = d / 36; u.p.value = .12; } } else { if (d > 24) { const o = live(at(make(), F.x, 1, F.y + 6, a), .55); o.userData.t = .07; cinders(e.x, e.y, 20, m.a, 10, 420, .7, 160, t); } m.from = null; }
    }
    if (e.hop && e.hop !== m.hop) { pyre(SMALL, e.x, e.y, [58, 46], 70 * BIG, 19 * BIG, .5, FIRE.red, { run: .3 }); cinders(e.x, e.y, 10, 0, 12, 360, 3.2, 260, FIRE.red); smoke(e.x, e.y, 4, 26, 130); } m.hop = e.hop; if (e.hop) { // 내려꽂히는 몸 뒤로 불꼬리가 솟는다
      const v = e.hop.t / e.hop.T, h = 4 * e.hop.h * v * (1 - v), g = clamp((v - .42) * 3.4, 0, 1); if (g > .02) { const o = keep('h' + id(e), () => mesh(SMALL, BED_V, BED_F, { ex: { value: new T.Vector2(40, 8) }, tall: num(1), fat: num(1), run: num(0), fade: num(.9), sk: num(0), hd: V1(.95) }, FIRE.red, 4)), u = U(o); at(o, e.x, h + 6, e.y); u.sk.value = e.dash ? clamp(-e.dash.vx * .16, -90, 90) : 0; u.p.value = .5; u.tall.value = (60 + 190 * g) * BIG; u.fat.value = (14 + 14 * g) * BIG; if (Math.random() < .5) shard(e.x + rand(-22, 22), h + rand(20, 110), e.y, rand(-50, 50), rand(80, 260), 0, Math.random() < .5 ? FIRE.red.k2 : FIRE.red.k1, rand(.2, .45), rand(1.6, 3), .055, 0); }
    }
  }
  function tick(dt) {
    stamp++; for (const b of G.shots) if (b.k === 'wave' && b.set.seen !== stamp && b.life > 0) { b.set.seen = stamp; gale(b.set); }
    for (const z of G.zones) if (mine(z.by) && !z.done) { if (z.fire) hearth(z, dt); else if (z.k === 'ring') halo(z); } for (const e of G.foes) if (mine(e) && e.spawn <= 0) body(e, dt);
    for (const [k, m] of held) if (m.seen !== stamp) { drop(m); held.delete(k); }
  }
  const clear = () => { if (held.size) { for (const m of held.values()) drop(m); held.clear(); } last = null; };
  /* 미리 만들어 둘 셰이더 */
  const warm = [[ARC_V, ARC_F], [ARC_V, EDGE_F, 1], [CURT_V, WALL_F], [LINE_V, WALL_F], [RING_V, WALL_F], [BED_V, BED_F], [BED_V, CLING_F], [STRIP_V, LANCE_F], [STRIP_V, WAKE_F], [SPIR_V, LASH_F], [FACE, BRAND_F], [FACE, SPEAR_F], [GALE_V, GALE_F]];
  return { begin, zone, tick, clear, warm, get under() { for (const m of held.values()) if (m.under) return true; return false; } };
}
