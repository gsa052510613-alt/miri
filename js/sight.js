'use strict';
/* 1인칭 화면. 각궁의 필살기 '꿰뚫는 살' 동안에만 쓴다. 규칙(겨눔, 당김, 맞음)은 game.js 의 longBreath 가 맡고, 여기서는 G.skill 을 읽어 그리기만 한다.
   전장의 도트 그림(땅, 나무, 성벽, 사람)을 낮은 해상도로 세워 놓고, 손과 활도 도트로 칠한 2D 그림을 그 앞에 댄다. 그 위에 살의 빛만 고해상도 3D 로 얹는다.
   좌표: x 는 세계의 x, z 는 세계의 y, y 는 높이. vfx.js 가 부르고, 만들지 못하면 1인칭 없이 내려다본 필살기로 돌아간다 */
const makeSight = kit => {
  const { T, R, mat, col, rand } = kit, { U } = World, D = T.DoubleSide, V = (x, y, z) => new T.Vector3(x, y, z), ease = u => u * u * (3 - 2 * u), sat = u => clamp(u, 0, 1);
  const RICE = [1.34, 1.23, 1], MILK = [2.35, 2.22, 1.94];

  /* ───────── 멈춘 전장: 도트 그림을 세운다 ───────── */
  const land = new T.Scene(), eye = new T.PerspectiveCamera(62, 16 / 9, 5, 12000), low = new T.WebGLRenderTarget(8, 8, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
  const air = { cold: { value: 1 }, dark: { value: 0 }, amb: { value: V(1, 1, 1) }, fog: { value: V(1, 1, 1) } };
  const VS = 'varying vec2 v;varying float d;uniform vec2 rep;void main(){v=uv*rep;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}';
  /* 멈춘 세계는 쌀빛이 도는 흑백으로 가라앉고, 겨눈 적만 제 색을 지닌다. 스쳐 지나가는 것은 점점이 사라진다 */
  const FS = `varying vec2 v;varying float d;uniform sampler2D t;uniform float cold,dark,live,haze,thin;uniform vec3 amb,fog;float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){vec4 q=texture2D(t,v);if(q.a<.5)discard;if(thin>0.&&d<80.&&hh(gl_FragCoord.xy)>(d-24.)/56.)discard;vec3 k=mix(q.rgb*amb,fog,haze*smoothstep(260.,2300.,d)*.72);float g=dot(k,vec3(.32,.56,.12)),c=cold*(1.-live);k=mix(k,pow(g,1.12)*vec3(1.16,1.02,.82),c);k*=1.-dark*(1.-live*.8);gl_FragColor=vec4(k,1.);}`;
  const paint = (t, o = {}) => new T.ShaderMaterial({ uniforms: Object.assign({ t: { value: t }, live: { value: o.live || 0 }, haze: { value: o.haze ?? 1 }, thin: { value: o.thin ?? 1 }, rep: { value: new T.Vector2(o.rx || 1, o.ry || 1) } }, air), vertexShader: VS, fragmentShader: FS, side: D });
  const tex = (c, wrap, mip) => { const t = new T.CanvasTexture(c); t.magFilter = T.NearestFilter; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.NearestFilter; t.generateMipmaps = !!mip; if (mip) t.anisotropy = 4; if (wrap) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
  const ONE = new T.PlaneGeometry(1, 1); let cards = [], actors = [], made = [], bin = [];
  const own = o => (bin.push(o), o);
  /* 서 있는 그림 하나. (ox, oy) 는 그림 안에서 발이 닿는 점 */
  function card(m, x, y, w, h, ox, oy, lift = 0) { const q = new T.Mesh(ONE, m); q.scale.set(w * U, h * U, 1); q.userData = { x, y, o: (w / 2 - ox) * U, h: (oy - h / 2) * U + lift }; land.add(q); cards.push(q); return q; }
  function wallAt(t, w, h, len, x, y, turn) { const m = new T.Mesh(ONE, own(paint(t, { rx: len / (w * U), thin: 0 }))); m.scale.set(len, h * U, 1); m.position.set(x, h * U / 2 - 2, y); m.rotation.y = turn; land.add(m); made.push(m); }
  function build(K) {
    const S = World.stage(), E = World.env, c3 = (v, a) => v.value.set(...a), hx = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
    c3(air.amb, E.amb.map((a, i) => a * E.tint[i])); c3(air.fog, hx(E.sky[2])); R.getClearColor(clear0); sky0.setRGB(...hx(E.sky[0]));
    // 하늘: 능선과 구름을 둥글게 두른다
    const b = S.back, pan = Pix.mk(b.w, b.h), g = pan.getContext('2d'); for (let x = 0; x < b.w; x += 8) g.drawImage(b.sky, x, 0); g.drawImage(b.far, 0, 0); g.drawImage(b.cloud, 0, -10); g.drawImage(b.near, 0, 0);
    const dome = new T.Mesh(own(new T.CylinderGeometry(5200, 5200, 5200, 48, 1, true)), own(paint(own(tex(pan, true)), { rx: 2, haze: 0, thin: 0 }))); dome.position.set(P.x, 2600 - 260, P.y); land.add(dome); made.push(dome);
    // 땅: 지금 전장의 바닥을 그대로 깐다. 바깥은 같은 흙을 되풀이한다
    const fl = Pix.mk(S.w, S.h); S.floor(fl.getContext('2d')); const gw = W + S.MX * 2, gh = H + S.MY * 2, gr = new T.Mesh(own(new T.PlaneGeometry(gw, gh).rotateX(-Math.PI / 2)), own(paint(own(tex(fl, false, true)), { thin: 0 }))); gr.position.set(W / 2, 0, H / 2); land.add(gr); made.push(gr);
    const far = Pix.mk(128, 128); far.getContext('2d').drawImage(fl, 20, 20, 128, 128, 0, 0, 128, 128); const out = new T.Mesh(own(new T.PlaneGeometry(11000, 11000).rotateX(-Math.PI / 2)), own(paint(own(tex(far, true, true)), { rx: 38, ry: 38, thin: 0 }))); out.position.set(W / 2, -3, H / 2); land.add(out); made.push(out);
    // 둘레. 내려다볼 때는 북쪽만 보이지만 여기서는 네 쪽을 모두 두른다
    if (S.walls) { const i = S.walls.img, t = own(tex(i, true)), q = [i.width, S.walls.h]; wallAt(t, ...q, gw, W / 2, -44, 0); wallAt(t, ...q, gw, W / 2, H + 210, 0); wallAt(t, ...q, H + 254, -190, H / 2 + 83, Math.PI / 2); wallAt(t, ...q, H + 254, W + 190, H / 2 + 83, Math.PI / 2); }
    else for (let i = 0; i < 26; i++) { const o = Pix.tree(i % 5 + 10, i % 3 ? '#3f8f6c' : '#8f6a62', '#6d3c56'); card(sheet(o.img), i * 78 - 230, H + 170 + (i * 53) % 90, o.img.width, o.img.height, o.ox, o.oy); }
    for (const p of S.props) {
      const q = p.flag ? Object.assign({}, p, { o: Pix.flag(p.flag, 2) }) : p, o = q.o; if (dist(p, P) < 46) continue; // 코앞의 풀과 돌은 눈을 가리지 않게 뺀다
      if (p.fire || p.gate !== undefined) { const w = Math.max(o.img.width, 190) + 20, h = o.img.height + 64, a = Pix.mk(w, h), fy = h - (o.img.height - o.oy) - 1; World.figure('prop', q, a.getContext('2d'), w, h, w >> 1, fy); card(own(paint(own(tex(a)))), p.x, p.y, w, h, w >> 1, fy); }
      else card(sheet(o.img), p.x, p.y, o.img.width, o.img.height, o.ox, o.oy);
    }
    for (const e of K.foes) if (!e.dead) {
      const L = e.look, k = L.scale || 1, w = L.drake ? 460 : Math.ceil((L.horse ? 96 : 66) * k + 74), h = L.drake ? 280 : Math.ceil((L.horse ? 66 : 50) * k + (L.rig ? 96 : 52)), q = stand(e), cv = Pix.mk(w, h), t = own(tex(cv)), m = own(paint(t, { live: .55 })), fx = w >> 1, fy = L.drake ? h - 60 : h - (L.rig ? 28 : 16);
      actors.push({ e, g: cv.getContext('2d'), w, h, fx, fy, t, m, key: '', on: 0, card: card(m, q.x, q.y, w, h, fx, fy) });
    }
    for (const b of G.shots) if (b.foe && dist(b, P) > 40) { const cv = Pix.mk(56, 56), r = Math.atan2(b.vy, b.vx) - angTo(P, b), o = Object.create(b, { vx: { value: Math.sin(r) * 300 }, vy: { value: -Math.cos(r) * 120 } }); World.figure('shot', o, cv.getContext('2d'), 56, 56, 28, 31); card(own(paint(own(tex(cv)), { live: .8 })), b.x, b.y + 16, 56, 56, 28, 28, 32); }
  }
  const sheets = new Map(), sheet = img => { let m = sheets.get(img); if (!m) sheets.set(img, m = own(paint(own(tex(img))))); return m; };
  function wipe() { for (const m of [...cards, ...made]) land.remove(m); for (const o of bin) o.dispose(); cards = []; actors = []; made = []; bin = []; sheets.clear(); }

  /* ───────── 손에 든 활 ─────────
     입체 모형이 아니라 도트 그림이다. 줌통, 활채, 시위, 살, 두 손의 자리만 카메라에 붙은 좌표(오른쪽 x, 위 y, 앞 -z)로 잡고,
     그 점들을 화면에 내려 한 칸 한 칸 칠한다. 한 칸의 크기는 CHUNK(가까이 선 적의 도트와 비슷하게). 그래서 당길수록 가까워지고 커져도 겉모습은 전장의 그림과 같은 2D 다 */
  const held = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, .03, 12), lens = Math.tan(25 * Math.PI / 180), off = V();
  /* 길을 따라가는 관(살의 빛과 바람 줄기). put(점, 굵기, 납작한 정도) 로 매 프레임 다시 세운다 */
  function pipe(n, m) {
    const g = new T.BufferGeometry(), N = (n + 1) * (m + 1), p = new Float32Array(N * 3), q = new Float32Array(N * 3), uv = new Float32Array(N * 2), ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; uv[k * 2] = i / n; uv[k * 2 + 1] = j / m; if (i < n && j < m) ix.push(k, k + m + 1, k + 1, k + 1, k + m + 1, k + m + 2); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(ix); const a = V(), b = V(), t = V(), B = V(), M = V(), O = V();
    g.put = (at, r, side, flat = 1) => { for (let i = 0; i <= n; i++) { const s = i / n; at(s, a); at(Math.min(1, s + .01), b); at(Math.max(0, s - .01), O); t.subVectors(b, O).normalize(); B.crossVectors(t, side).normalize(); M.crossVectors(B, t).normalize(); const w = r(s); for (let j = 0; j <= m; j++) { const c = Math.cos(j / m * TAU), d = Math.sin(j / m * TAU), k = (i * (m + 1) + j) * 3; for (const [f, z] of [[0, 'x'], [1, 'y'], [2, 'z']]) { q[k + f] = B[z] * c + M[z] * d; p[k + f] = a[z] + B[z] * c * w + M[z] * d * w * flat; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
    return g;
  }
  const Gp = V(-.03, -.25, -1), CANT = .5, UP = V(-Math.sin(CANT), Math.cos(CANT), 0), SIDE = V(Math.cos(CANT), Math.sin(CANT), 0), Np = V(), Tp = V(), Rs = V(), Dr = V(), Hp = V(), tmp = V(); let bowAt = null;
  /* 뼈대. f 당긴 정도(0~1), snap 놓은 뒤 지난 시간(없으면 -1) */
  function pose(f, snap, t) {
    const ring = snap >= 0 ? Math.exp(-snap * 16) * Math.sin(snap * 95) * .05 : 0, d = snap >= 0 ? 0 : f, L = .66;
    bowAt = (s, o) => { const q = s * 2 - 1, a = Math.abs(q), hook = a > .74 ? ((a - .74) / .26) ** 1.5 : 0, u = L * q * (1 - .13 * d * a), z = (.02 + .30 * d + ring) * a ** 1.7 - hook * (.15 - .05 * d); o.copy(Gp).addScaledVector(UP, u).addScaledVector(SIDE, -hook * .05 + .05 * a * a * (1 + d)); o.z += z; return o; };
    Rs.copy(Gp).addScaledVector(SIDE, .038).add(tmp.set(0, .052, 0)); Np.set(.012 + .048 * d, -.215 + .055 * d, -.76 + .3 * d + ring); Dr.subVectors(Rs, Np).normalize(); Tp.copy(Np).addScaledVector(Dr, .93);
    if (snap < 0) Hp.copy(Np); else Hp.set(.06 + snap * .7, -.16 - snap * .9, -.46 + snap * .5);
    const tr = f > .6 && !calm && snap < 0 ? (f - .6) * .006 : 0; off.set(Math.sin(t * 1.4) * .006 + rand(-tr, tr), Math.sin(t * 2.1) * .007 + rand(-tr, tr) + (snap >= 0 ? .05 * Math.exp(-snap * 9) : 0), snap >= 0 ? .1 * Math.exp(-snap * 8) : 0);
  }

  /* 도트 한 겹. 칠한 자리만 기억했다가 먹선을 두르고 아래 그림에 얹는다 */
  class Cel extends Pix.Buf {
    constructor(w, h) { super(w, h); this.none(); }
    none() { this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = -1; }
    set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[y * this.w + x] = c; if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; }
    lay(to, ink = INK) { const { d, w } = this; if (this.x1 < 0) return; for (let y = this.y0 - 1; y <= this.y1 + 1; y++) for (let x = this.x0 - 1; x <= this.x1 + 1; x++) { const c = this.get(x, y); if (c) to.set(x, y, c); else if (ink && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) to.set(x, y, ink); } for (let y = this.y0; y <= this.y1; y++) d.fill(0, y * w + this.x0, y * w + this.x1 + 1); this.none(); }
  }
  const { ramp } = Pix, INK = Pix.C('#1c1026'), HORN = ramp('#e8dabb', .8), TIPS = ramp('#5b3f52'), SILK = ramp('#c8313c'), HIDE = ramp('#7a5048'), REED = ramp('#cfae78'), STEEL = ramp('#cfd8ea', .8), GLOVE = ramp('#463d60'), PLUME = ramp('#f3e8cf', .8), CHUNK = 4;
  let cel = null, pic = null, pen = null, img = null, bits = null, robe = ramp('#77708f'), trim = ramp('#c4b8a8'), seen = '';
  const sheetM = new T.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D t;void main(){vec4 q=texture2D(t,v);if(q.a<.5)discard;gl_FragColor=vec4(q.rgb,1.);}', depthTest: false, depthWrite: false }), sheetQ = new T.Mesh(new T.PlaneGeometry(2, 2), sheetM); sheetQ.frustumCulled = false; held.add(sheetQ);
  function easel(w, h) { if (pic && pic.w === w && pic.h === h) return; if (sheetM.uniforms.t.value) sheetM.uniforms.t.value.dispose(); cel = new Cel(w, h); pic = new Cel(w, h); const c = Pix.mk(w, h); pen = c.getContext('2d'); img = pen.createImageData(w, h); bits = new Uint32Array(img.data.buffer); sheetM.uniforms.t.value = tex(c); seen = ''; }
  /* 카메라 좌표를 도트 자리로. k 는 그 거리에서 1 이 몇 칸인지 */
  const spot = v => { const z = -(v.z + off.z), k = pic.h / 2 / (z * lens); return { x: pic.w / 2 + (v.x + off.x) * k, y: pic.h / 2 - (v.y + off.y) * k, k }; };
  /* 빛은 왼쪽 위에서 온다. t 는 폭을 가로지른 자리(-1~1). 전장의 인물처럼 몇 덩어리로만 끊는다 */
  const tone = (t, a, b, c) => t < a ? 3 : t < b ? 2 : t < c ? 1 : 0;
  /* 굵기가 변하는 띠. shade(길이, 폭, x, y) 가 칸마다 색을 정한다 */
  function ribbon(p, shade) {
    for (let i = 1; i < p.length; i++) {
      const A = p[i - 1], B = p[i], dx = B.x - A.x, dy = B.y - A.y, l = dx * dx + dy * dy || 1, r = Math.max(A.w, B.w) + 1, x1 = Math.min(cel.w - 1, Math.ceil(Math.max(A.x, B.x) + r)), y1 = Math.min(cel.h - 1, Math.ceil(Math.max(A.y, B.y) + r));
      for (let y = Math.max(0, Math.floor(Math.min(A.y, B.y) - r)); y <= y1; y++) for (let x = Math.max(0, Math.floor(Math.min(A.x, B.x) - r)); x <= x1; x++) { const a = x + .5 - A.x, b = y + .5 - A.y; let u = (a * dx + b * dy) / l; if (u < 0 && i === 1 || u > 1 && i === p.length - 1) continue; u = sat(u); const e = a - dx * u, f = b - dy * u, w = A.w + (B.w - A.w) * u, d = Math.hypot(e, f); if (d <= w) cel.set(x, y, shade(A.s + (B.s - A.s) * u, (dx * f - dy * e > 0 ? d : -d) / w, x, y)); }
    }
  }
  const trace = (n, at, r) => Array.from({ length: n + 1 }, (_, i) => { const s = i / n, q = spot(at(s, V())); return { x: q.x, y: q.y, w: Math.max(.8, r(s) * q.k), s }; });
  /* 활채: 쌀빛 뿔, 붉은 실로 감은 마디, 짙은 고자 */
  const horn = (s, t) => { const a = Math.abs(s * 2 - 1); if (a > .85) return TIPS[tone(t, -.3, .5, 2)]; for (const w of [.2, .33]) if (Math.abs(a / 2 - (.5 - w)) < .014) return SILK[tone(t, -.3, .5, 2)]; return HORN[tone(t, -.35, .4, 2)]; };
  const strap = (s, t) => HIDE[tone(t, -.4, .4, 2)];
  /* 소매: 굵은 주름 몇 줄과 손목의 단 */
  const cloth = side => (s, t) => { t *= side; if (s > .03 && s < .16) return trim[tone(t, -.4, .45, 2)]; const z = s * 3.4 - t * .45, q = z - Math.floor(z); return robe[q < .13 ? 0 : tone(t + (q - .5) * .3, -.6, .3, 2)]; };
  /* 손: 덩어리마다 칠하고 먹선을 둘러 손가락이 갈라져 보이게 한다 */
  const hand = (o, k, a) => { const c = Math.cos(a) * k, s = Math.sin(a) * k; return (p, ...more) => { const put = (p, col) => { const q = []; for (let i = 0; i < p.length; i += 2) q.push(o.x + p[i] * c - p[i + 1] * s, o.y + p[i] * s + p[i + 1] * c); cel.poly(q, col); }; put(p, GLOVE[2]); for (const [q, n, R = GLOVE] of more) put(q, R[n]); cel.lay(pic); }; };
  function paint2(f, snap, glow) {
    const P2 = (v, x, y, z) => tmp.set(v.x + x, v.y + y, v.z + z), g = spot(Gp), b = pic; b.d.fill(0);
    // 왼팔: 소매, 활, 줌통, 활을 쥔 손
    ribbon(trace(9, (s, o) => o.copy(P2(Gp, -.03 - .34 * s, -.05 - .5 * s * (.6 + .4 * s), .05 + .5 * s)), s => .04 + .06 * s), cloth(-1)); cel.lay(b);
    ribbon(trace(46, bowAt, s => { const a = Math.abs(s * 2 - 1); return a > .8 ? .0125 + .012 * (1 - a) : .0275 - .013 * a; }), horn); cel.lay(b);
    ribbon(trace(5, (s, o) => bowAt(.425 + s * .15, o), s => .032 + .005 * Math.sin(s * Math.PI)), strap); cel.lay(b);
    const L = hand(g, g.k / 193 * .96, -CANT);
    L([-18, -7, -12, -14, 4, -14, 4, 15, -4, 18, -14, 15, -19, 6], [[-17, -7, -11, -13, 0, -13, -4, -5, -14, 0], 3], [[-4, 8, 4, 0, 4, 15, -4, 18, -14, 15], 1]);
    for (let i = 3; i >= 0; i--) { const y = -8 + i * 6.8, w = [12, 13.4, 12.4, 10][i]; L([0, y - 3.4, w, y - 3.4, w, y + 3.4, 0, y + 3.4], ...(i ? [] : [[[0, y - 3.4, w, y - 3.4, w, y - .6, 0, y - .6], 3]])); }
    L([-11, -11, -4, -19, 11, -20, 14, -14, 2, -12, -6, -7], [[-9, -13, -4, -19, 11, -20, 11, -17, -1, -16], 3]);
    // 시위와 살
    const n = spot(Np), A = spot(bowAt(.985, V())), B = spot(bowAt(.015, V())); for (const q of [A, B]) { b.line(q.x + 1, q.y, n.x + 1, n.y, 1, INK); b.line(q.x, q.y, n.x, n.y, 1, HORN[3]); }
    if (snap < 0) {
      const q = trace(10, (s, o) => o.copy(Np).addScaledVector(Dr, .93 * s), () => .0092), e = q[10], m = q[8], dx = e.x - m.x, dy = e.y - m.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, z = Math.max(1.6, .021 * spot(Tp).k);
      ribbon(q, (s, t) => REED[Math.abs(s * 3 % 1 - .5) < .05 ? 0 : tone(t, -.1, .6, 2)]); cel.lay(b);
      for (const h of [1, -1]) { const at = (s, w) => { const a = q[Math.floor(s * 10)], c = q[Math.min(10, Math.floor(s * 10) + 1)], u = s * 10 % 1, k = spot(tmp.copy(Np).addScaledVector(Dr, .93 * s)).k, ax = c.x - a.x, ay = c.y - a.y, al = Math.hypot(ax, ay) || 1; return [a.x + ax * u - ay / al * w * k * h, a.y + ay * u + ax / al * w * k * h]; }; cel.poly([...at(.05, .008), ...at(.06, .036), ...at(.16, .034), ...at(.23, .008)], (x, y) => PLUME[h > 0 ? 1 : 2]); cel.lay(b); }
      cel.poly([e.x + ux * z * 2.6, e.y + uy * z * 2.6, e.x - uy * z, e.y + ux * z, e.x - ux * z * .8, e.y - uy * z * .8, e.x + uy * z, e.y - ux * z], STEEL[2]); cel.poly([e.x + ux * z * 2.6, e.y + uy * z * 2.6, e.x + uy * z, e.y - ux * z, e.x - ux * z * .8, e.y - uy * z * .8], STEEL[3]); cel.lay(b);
    }
    // 오른팔: 엄지에 깍지를 끼고 시위를 건 손
    const h = spot(Hp), k = h.k / 254 * .64; ribbon(trace(8, (s, o) => o.copy(P2(Hp, .062 + .44 * s, -.046 - .4 * s, .05 + .1 * s)), s => .031 + .055 * s), cloth(1)); cel.lay(b);
    const Rr = hand(h, k, .12);
    Rr([4, 16, 2, 22, 7, 27, 19, 25, 20, 15], [[2, 22, 7, 27, 19, 25, 19, 22], 1]); Rr([3, 8, -1, 13, 3, 19, 18, 19, 20, 8]);
    Rr([5, -7, 14, -11, 27, -8, 36, 4, 36, 16, 27, 22, 17, 18, 9, 9], [[7, -7, 14, -11, 27, -8, 32, -1, 20, -3, 11, 0], 3], [[17, 18, 20, 13, 36, 9, 36, 16, 27, 22], 1]);
    Rr([-6, 2, -5, 9, 12, 10, 16, 4, 10, 1], [[0, 1, 6, 1, 6, 10, 0, 10], 2, PLUME]); Rr([-7, -3, -4, 3, 15, 2, 18, -4, 13, -9, 1, -9], [[-7, -3, 1, -9, 13, -9, 14, -6, 2, -5], 3]);
    // 살촉의 빛이 닿는 자리: 세 단으로 끊어 밝힌다
    if (glow > .05) { const t = spot(snap < 0 ? Tp : Rs), r = b.h * .46; for (let y = Math.max(0, t.y - r | 0); y < Math.min(b.h, t.y + r); y++) for (let x = Math.max(0, t.x - r | 0); x < Math.min(b.w, t.x + r); x++) { const i = y * b.w + x, c = b.d[i]; if (!c || c === INK) continue; const v = Math.floor(sat(glow) * Math.max(0, 1 - Math.hypot(x - t.x, y - t.y) / r) * 2.6 + .3); if (v < 1) continue; const m = Math.min(2, v) * .13, u = (s, w) => { const q = c >> s & 255; return Math.round(q + (w - q) * m) << s; }; b.d[i] = (255 << 24 | u(16, 205) | u(8, 240) | u(0, 255)) >>> 0; } }
    bits.set(b.d); pen.putImageData(img, 0, 0); sheetM.uniforms.t.value.needsUpdate = true;
  }

  /* ───────── 살의 빛 ───────── */
  const glow = new T.Scene(), veil = new T.Scene(), path = new T.Scene(), flat = new T.Camera(), QUAD = new T.PlaneGeometry(2, 2), PLAIN = 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', BILL = 'uniform vec2 sz;varying vec2 v;void main(){v=position.xy;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*sz;gl_Position=projectionMatrix*m;}';
  const add = (sc, g, m, c, o = 5) => { const q = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = o; col(q, c); sc.add(q); return q; }, uni = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
  // 살을 감싼 빛, 활채를 타고 흐르는 빛
  const sheath = pipe(10, 8), rim = pipe(44, 6), GLOW_F = 'uniform float k;void main(){float a=pow(v.x,2.2),e=.6+.4*sin(uT*31.-v.x*16.);gl_FragColor=vec4((c*.55+vec3(1.1,1.,.8)*a*k)*a*k*e*.8,1.);}', LIMB_F = 'uniform float k;void main(){float a=abs(v.x*2.-1.),n=ns(vec2(a*7.-uT*3.2,v.y*5.+s))*.65+ns(vec2(a*19.-uT*6.,v.y*9.))*.35;gl_FragColor=vec4(c*smoothstep(.42,.86,n+.25*k)*k*smoothstep(0.,.25,a),1.);}';
  const lit = add(glow, sheath, mat(PLAIN, GLOW_F, uni({ k: 0 }), 1), RICE), edge = add(glow, rim, mat(PLAIN, LIMB_F, uni({ k: 0 }), 1), RICE);
  const STAR_F = 'uniform float k;void main(){float l=length(v),w=.85+.15*sin(uT*27.);float a=exp(-abs(v.x)*46.)*exp(-abs(v.y)*4.2)+exp(-abs(v.y)*52.)*exp(-abs(v.x)*2.1);vec2 d=vec2(v.x+v.y,v.x-v.y)*.707;a+=.45*(exp(-abs(d.x)*60.)*exp(-abs(d.y)*8.)+exp(-abs(d.y)*60.)*exp(-abs(d.x)*8.));gl_FragColor=vec4((c*a+vec3(2.4,2.2,1.78)*exp(-l*17.))*k*w*smoothstep(1.,.5,l),1.);}';
  const spark = add(glow, QUAD, mat(BILL, STAR_F, uni({ k: 0, sz: new T.Vector2(.3, .3) }), 1), RICE, 8);
  // 살촉으로 빨려 드는 바람 고리
  const HOOP_F = 'uniform float k;void main(){vec2 q=v*2.-1.;float l=length(q),a=atan(q.y,q.x),n=ns(vec2(cos(a),sin(a))*2.6+s+uT*1.4);float g=exp(-abs(l-.8+.08*n)*26.)*smoothstep(.25,.7,n+.12);gl_FragColor=vec4(c*g*k*smoothstep(1.,.93,l),1.);}', hoops = Array.from({ length: 6 }, () => add(glow, QUAD, mat(PLAIN, HOOP_F, uni({ k: 0 }), 1), RICE, 6));
  // 살촉으로 모여드는 티끌
  const MN = 90, mg = new T.BufferGeometry(); { const p = new Float32Array(MN * 3), q = new Float32Array(MN * 2); for (let i = 0; i < MN; i++) { const a = rand(0, 6.28), r = rand(.25, .9); p.set([Math.cos(a) * r, Math.sin(a) * r * .8, rand(-.5, .55)], i * 3); q.set([rand(0, 1), rand(.7, 1.5)], i * 2); } mg.setAttribute('position', new T.BufferAttribute(p, 3)); mg.setAttribute('q', new T.BufferAttribute(q, 2)); }
  const motes = new T.Points(mg, new T.ShaderMaterial({ uniforms: { uT: kit.time, k: { value: 0 }, at: { value: V() }, px: { value: 6 } }, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, vertexShader: 'attribute vec2 q;uniform float uT,k,px;uniform vec3 at;varying float a;void main(){float t=fract(q.x+uT*q.y),e=t*t;a=smoothstep(0.,.25,t)*k;vec3 p=at+position*(1.-e);p.xy=at.xy+mat2(cos(e*1.6),sin(e*1.6),-sin(e*1.6),cos(e*1.6))*(p.xy-at.xy);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(.6+q.y*.6)/max(.3,-m.z);}', fragmentShader: 'varying float a;void main(){float l=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.6,1.46,1.18)*pow(max(0.,1.-l),1.6)*a,1.);}' })); motes.frustumCulled = false; glow.add(motes);
  // 화면 둘레의 결. o 가 양수면 안으로 빨려 들고 음수면 바깥으로 흩어진다
  const LINES_F = 'uniform float k,o,asp;void main(){vec2 q=(v-.5)*vec2(asp,1.);float l=length(q);vec2 d=q/max(l,.001);float z=ns(d*13.+s),y=ns(d*31.+s*2.);float r=ns(vec2(l*(2.6+3.*z)+uT*o*5.+z*40.,s)),e=smoothstep(mix(.62,.12,step(o,0.)),1.02,l+(z-.5)*.34);float g=smoothstep(.6,.84,y*.62+r*.5)*e,b=smoothstep(.56,.8,1.-y*.6-r*.3)*e;gl_FragColor=vec4(mix(vec3(.035,.026,.024),c,sat(g*1.4)),sat(g*.9+b*.55)*k);}';
  const lines = add(veil, QUAD, mat('varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', LINES_F, uni({ k: 0, o: 1, asp: 1.78 }), 0), RICE);
  // 살이 지나는 길: 감아 도는 바람 세 가닥과 고리의 굴. 카메라가 그 안을 달린다
  const LONG = 1900, coil = [0, 1, 2].map(i => { const g = pipe(260, 4), r = [30, 46, 70][i], w = [.020, -.014, .009][i]; g.put((s, o) => o.set(s * LONG, Math.sin(s * LONG * w + i * 2.1) * r, Math.cos(s * LONG * w + i * 2.1) * r), s => [.34, .5, .8][i], V(1, 0, .001)); return add(path, g, mat(PLAIN, 'uniform float k,at;void main(){float d=v.x*1900.-at;gl_FragColor=vec4(c*k*smoothstep(40.,190.,d)*smoothstep(1300.,300.,d)*(.4+.6*ns(vec2(v.x*90.+s,v.y*3.))),1.);}', uni({ k: 0, at: 0 }), 1), i ? RICE : MILK); });
  const gates = Array.from({ length: 13 }, (_, i) => { const m = add(path, QUAD, mat(PLAIN, HOOP_F, uni({ k: 0 }), 1), i % 3 ? RICE : MILK); m.rotation.y = Math.PI / 2; m.position.x = 90 + i * 130; return m; }), way = new T.Group(); for (const m of [...coil, ...gates]) way.add(m); path.add(way);
  const bolt = add(path, QUAD, mat(BILL, STAR_F, uni({ k: 0, sz: new T.Vector2(60, 60) }), 1), MILK, 8);

  /* ───────── 그리기 ───────── */
  const clear0 = new T.Color(), sky0 = new T.Color(), dir = V(); let K0 = null, fov = 62, up = 0, seenAt = 0;
  function open(K) { wipe(); K0 = K; build(K); fov = 66; up = 0; const L = G.scene && G.scene.look || PLAYER_LOOK[G.stage]; robe = ramp(L.robe); trim = ramp(L.trim); seen = ''; }
  function close() { if (K0) wipe(); K0 = null; }
  function draw(K, dt) {
    const [LW, LH] = World.size, w = 2 * Math.ceil(LW * .75), h = 2 * Math.ceil(LH * .75), asp = (innerWidth || 1280) / (innerHeight || 720); if (low.width !== w || low.height !== h) low.setSize(w, h); easel(Math.ceil(w / CHUNK), Math.ceil(h / CHUNK));
    const shot = K.look === 'shot', rush = K.look === 'rush', f = K.f, on = new Set((shot || rush ? K.hits : K.on || []).map(q => q.e)), go = rush ? sat((K.t - K.mark) / .1) : 0; up = Math.min(1, up + dt * 3.2);
    // 눈
    fov += ((rush ? 96 : shot ? 34 : 64 - 24 * ease(f)) - fov) * (1 - Math.exp(-dt * (rush ? 16 : shot ? 30 : 9))); eye.fov = fov; eye.aspect = cam.aspect = asp; eye.updateProjectionMatrix(); cam.updateProjectionMatrix();
    const ce = Math.cos(K.e), sway = rush ? 0 : (1 - .7 * f) * .0045, a = K.a + Math.sin(K.t * 1.1) * sway * .4, run = rush ? K.run : 0; dir.set(Math.cos(a) * ce, Math.sin(K.e) + Math.sin(K.t * 2.1) * sway * .25, Math.sin(a) * ce); eye.position.set(P.x + dir.x * run, EYE + dir.y * run + 5 * go, P.y + dir.z * run); eye.up.set(0, 1, 0); eye.lookAt(eye.position.x + dir.x, eye.position.y + dir.y - .012 * go, eye.position.z + dir.z); eye.updateMatrixWorld();
    air.cold.value = Math.min(1, .72 + .28 * f); air.dark.value = .16 + .44 * ease(f) + (shot || rush ? .06 : 0);
    // 그림은 늘 눈을 마주 본다
    const th = Math.atan2(-Math.cos(a), -Math.sin(a)), rx = -Math.sin(a), rz = Math.cos(a); for (const m of cards) { const q = m.userData; m.position.set(q.x + rx * q.o, q.h, q.y + rz * q.o); m.rotation.y = th; }
    for (const q of actors) { const lk = on.has(q.e), hit = q.e.flash > 0, key = `${hit}${q.e.dead}`; // 겨눈 적은 밝아지기만 한다. 테두리는 두르지 않는다
      q.m.uniforms.live.value += ((lk || hit ? 1 : .55) - q.m.uniforms.live.value) * Math.min(1, dt * 12); if (key !== q.key) { q.key = key; World.lights.length = 0; const d = angTo(P, q.e); World.figure('foe', q.e, q.g, q.w, q.h, q.fx, q.fy, q.e.ang - d - Math.PI / 2, 'none'); q.t.needsUpdate = true; } }
    // 손과 활: 처음에는 아래에서 올라오고, 놓으면 튕긴 뒤 아래로 빠진다
    const snap = shot ? K.t - K.mark : rush ? .2 + K.t - K.mark : -1; const step = Math.round(f * 18) / 18, gl = Math.round((snap >= 0 ? 1.2 * Math.exp(-snap * 12) : f * f) * 8) / 8; pose(step, snap, K.t); off.y -= .5 * (1 - ease(up)) + (rush ? (K.t - K.mark) * 5 : 0);
    const near = snap < .4, cut = [step, gl, snap < 0 ? -1 : Math.floor(snap * 40), Math.round(off.x * 400), Math.round(off.y * 400)].join(); if (near && cut !== seen) { seen = cut; paint2(step, snap, gl); }
    const was = R.getClearAlpha(); R.setClearColor(sky0, 1); R.setRenderTarget(low); R.clear(); R.render(land, eye); if (!rush || K.t - K.mark < .16) { R.clearDepth(); R.render(held, flat); } R.setClearColor(clear0, was);
    // 살의 빛
    const q = snap >= 0 ? 0 : f, pop = K.pop ? Math.exp(-(K.t - K.pop) * 7) : 0, put = m => m.position.copy(off);
    if (q > .01) { sheath.put((s, o) => o.copy(Np).addScaledVector(Dr, .94 * s), s => .012 + .022 * s * q, UP); rim.put(bowAt, () => .008, SIDE); }
    for (const m of [lit, edge]) put(m); lit.material.uniforms.k.value = q * (1 + pop); edge.material.uniforms.k.value = sat((q - .3) / .7) * .24; spark.position.copy(Tp).add(off); spark.material.uniforms.k.value = (q > 0 ? .12 + q * q * .9 : 0) + pop * 1.1; const z = .07 + .11 * q * q + .2 * pop; spark.material.uniforms.sz.value.set(z * (1.4 + q), z);
    hoops.forEach((m, i) => { const t = (K.t * (.7 + 1.1 * q) + i / 6) % 1, r = .035 + .30 * (1 - t) ** 1.5 * (.5 + .5 * q); m.position.copy(Tp).addScaledVector(Dr, .05 + .9 * (1 - t) ** 1.4).add(off); m.scale.set(r, r, 1); m.material.uniforms.k.value = Math.sin(t * Math.PI) * q * 1.1; });
    const mu = motes.material.uniforms; mu.k.value = sat(q * 1.5) * .9; mu.at.value.copy(Tp).add(off); mu.px.value = kit.high() * .013;
    // 결
    const lu = lines.material.uniforms; lu.asp.value = asp; lu.o.value = rush || shot ? -1.7 : .5 + f; lu.k.value = (calm ? .4 : 1) * (rush ? .95 : shot ? .8 : f * f * .72);
    // 달리는 길
    way.visible = bolt.visible = rush || shot; if (rush || shot) {
      way.position.set(P.x, EYE - 7, P.y); way.rotation.order = 'YZX'; way.rotation.set(0, -K.a, Math.atan2(Math.sin(K.e), ce)); const st = run + (shot ? 0 : 60); for (const m of coil) { m.material.uniforms.k.value = shot ? .35 : .6; m.material.uniforms.at.value = st; }
      for (const m of gates) { const d = m.position.x - run, r = 40 + Math.max(0, 260 - d) * .2; m.scale.set(r, r, 1); m.material.uniforms.k.value = d < 24 ? 0 : sat(1.3 - d / 900) * sat((d - 24) / 70) * (shot ? .35 : .7); }
      const lead = shot ? 40 + ((K.t - K.mark) / .16) ** 2 * 900 : 170; bolt.position.set(P.x + dir.x * (run + lead), EYE - 4 + dir.y * (run + lead), P.y + dir.z * (run + lead)); const s = shot ? 80 : 46 + Math.sin(K.t * 60) * 6; bolt.material.uniforms.sz.value.set(s * 1.7, s); bolt.material.uniforms.k.value = shot ? 1 : .8;
    }
  }
  /* 살의 빛을 rt 위에 얹는다 */
  function shine(rush) { R.render(path, eye); if (!rush) R.render(glow, cam); R.render(veil, flat); }

  /* ───────── 겨눔쇠, 눈꺼풀 ───────── */
  function lids(c, K) {
    const w = innerWidth, h = innerHeight, u = K.look === 'blink' ? ease(sat((K.t - K.mark) / .15)) : K.look === 'aim' ? 1 - ease(sat((K.t - K.open - .05) / .42)) : 0; if (u <= 0) return;
    c.save(); c.fillStyle = '#0b0710'; c.beginPath(); c.rect(-2, -2, w + 4, h + 4); const r = h * .95 * (1 - u); if (r > 1) c.ellipse(w / 2, h / 2, w * (.62 + .5 * (1 - u)), r, 0, 0, TAU); c.fill('evenodd'); c.restore();
  }
  /* 당길수록 네 꺾쇠가 가운데로 모이고, 다 차면 둥근 테가 닫힌다. 바깥 테는 남은 숨 */
  function hud(c, K, k) {
    if (K.look !== 'aim') return; const x = innerWidth / 2, y = innerHeight / 2, f = K.f, n = (K.on || []).length, full = f >= 1, pop = K.pop ? Math.exp(-(K.t - K.pop) * 9) : 0, r = k * (46 - 26 * ease(f) + 12 * pop), hue = n ? '#ffffff' : '#f3e8cf', line = (w, s, go) => { c.lineWidth = w * k; c.strokeStyle = s; c.beginPath(); go(); c.stroke(); };
    c.save(); c.globalAlpha = sat((K.t - K.open - .2) / .25); c.lineCap = 'round'; c.lineJoin = 'round';
    const tick = () => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, u = Math.cos(a), v = Math.sin(a), l = (n ? 13 : 9) * k, X = x + u * r, Y = y + v * r; c.moveTo(X - Math.sign(u) * l * .1, Y - Math.sign(v) * l); c.lineTo(X, Y); c.lineTo(X - Math.sign(u) * l, Y - Math.sign(v) * l * .1); } }, arc = () => c.arc(x, y, 31 * k, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, f));
    for (const [w, s] of [[7, 'rgba(14,8,18,.8)'], [3, hue]]) line(w, s, tick); if (f > .01) for (const [w, s] of [[8, 'rgba(14,8,18,.7)'], [full ? 5 : 3.4, full ? '#ffffff' : '#e8dabb']]) line(w, s, arc);
    for (const [q, s] of [[4.6, 'rgba(14,8,18,.9)'], [2.6, '#ffffff']]) { c.fillStyle = s; c.beginPath(); c.arc(x, y, q * k, 0, TAU); c.fill(); }
    // 바깥의 가는 테는 남은 숨. 줄어들다 다하면 저절로 놓는다
    const L = K.left ?? 1, breath = u => () => c.arc(x, y, 58 * k, Math.PI / 2 - Math.PI * u, Math.PI / 2 + Math.PI * u); line(6, 'rgba(14,8,18,.55)', breath(1)); line(2.4, L < .3 && K.t * 6 % 2 < 1 ? '#ffffff' : '#d8c8a4', breath(Math.max(.001, L)));
    if (n > 1) { c.font = `${26 * k}px "East Sea Dokdo",sans-serif`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 5 * k; c.strokeStyle = 'rgba(14,8,18,.9)'; const s = `${n}명을 꿰뚫는다`; c.strokeText(s, x + 74 * k, y); c.fillStyle = '#fff6e2'; c.fillText(s, x + 74 * k, y); } c.restore();
  }
  /* 처음 쓰는 순간에 끊기지 않게 셰이더를 미리 만든다 */
  { const a = Pix.mk(4, 4), m = new T.Mesh(ONE, paint(tex(a))); land.add(m); pose(0, -1, 0); sheath.put((s, o) => o.copy(Np).addScaledVector(Dr, s), () => .01, UP); rim.put((s, o) => o.copy(Gp).addScaledVector(UP, s), () => .01, SIDE); R.compile(land, eye); easel(8, 8); R.compile(held, flat); for (const s of [glow, path]) R.compile(s, eye); R.compile(veil, flat); land.remove(m); m.material.dispose(); }
  return { eye, dir, low, open, close, draw, shine, lids, hud, get ready() { return K0; } };
};
