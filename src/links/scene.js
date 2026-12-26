// The links page. The links are 3D icons in a ring that turns around the portrait, passing in front of it and behind.
// Scrolling shrinks the portrait to a round picture, still inside the ring, then every icon flies to its row in the list.
// Plain WebGL2, no libraries. World units are CSS pixels from the middle of the screen: y up, z towards you.
{
const root = document.documentElement, $ = (s) => document.querySelector(s);
const flow = root.dir === 'rtl' ? -1 : 1;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const outBack = (x) => { x = clamp(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

/* ---------- the page itself ---------- */
const rows = [...document.querySelectorAll('.row')], N = rows.length;
const items = rows.map((a) => ({ a, name: a.querySelector('strong').innerHTML, sub: a.querySelector('small').innerHTML, world: a.dataset.world, ink: a.dataset.ink, tile: a.dataset.tile.split(' '), glyph: a.dataset.glyph, line: a.dataset.line, path: a.querySelector('.tile path')?.getAttribute('d') }));
const share = $('.share'), shareText = share.querySelector('span'), shareLabel = shareText.textContent;
share.addEventListener('click', async () => {
  const url = $('link[rel=canonical]').href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: document.title, url }); } catch { /* closed without sharing */ } return; }
  try { await navigator.clipboard.writeText(url); shareText.textContent = share.dataset.done; setTimeout(() => { shareText.textContent = shareLabel; }, 2000); } catch { prompt('', url); }
});

// A username to copy: it goes on the clipboard, and a note says what to do with it.
const note = $('.note'), noteName = note.querySelector('strong'), noteTitle = note.querySelector('p');
let noteFrom = null;
const copyText = async (text) => {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* some in-app browsers refuse; try the old way */ }
  const box = document.createElement('textarea'); box.value = text; box.style.cssText = 'position:fixed;opacity:0'; document.body.append(box); box.select();
  try { return document.execCommand('copy'); } catch { return false; } finally { box.remove(); }
};
const closeNote = () => { if (note.hidden) return; note.hidden = true; root.classList.remove('launching'); document.dispatchEvent(new Event('noteclose')); noteFrom?.focus({ preventScroll: true }); noteFrom = null; };
document.addEventListener('click', async (e) => {
  const a = e.target.closest('a[data-copy]');
  if (!a) { if (!note.hidden && !e.target.closest('.note a, .note strong')) closeNote(); return; }
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); noteFrom = a;
  const ok = await copyText(a.dataset.copy);
  noteTitle.textContent = ok ? note.dataset.done : note.dataset.failed; noteName.textContent = a.dataset.copy;
  note.hidden = false; root.classList.add('launching'); note.querySelector('a').focus({ preventScroll: true });
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNote(); });

const canvas = $('#sky'), me = $('.me');
const gl = root.classList.contains('fx') ? canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }) : null;
const plain = () => { root.classList.remove('fx'); me.src = me.dataset.src; };
if (!gl) plain(); else start().catch((e) => { console.warn(e); plain(); });

async function start() {
/* ---------- shaders ---------- */
const HEAD = `#version 300 es
precision highp float; precision highp int;
uniform vec4 uView; // width, height, camera distance, time
vec4 project(vec3 p){ float d=uView.z, e=d-p.z, n=d*.2, f=d*2.4; return vec4(p.x*2./uView.x, p.y*2./uView.y, ((f+n)*e-2.*f*n)/(f-n)/d, e/d); }
`;
const LIGHT = `
uniform vec3 uWorld;
vec3 lin(vec3 c){ return pow(c,vec3(2.2)); }
vec3 env(vec3 r){
  vec3 w=lin(uWorld); vec3 c=mix(w*.12,mix(w,vec3(.9,.93,1.),.35),smoothstep(-.1,1.,r.y));
  c+=vec3(1.,.97,.92)*2.6*smoothstep(.83,.93,dot(r,normalize(vec3(-.45,.72,.55))));
  c+=vec3(.86,.92,1.)*1.1*smoothstep(.09,.02,abs(r.x-.78))*smoothstep(-.7,.1,r.y);
  c+=vec3(.9,.94,1.)*.5*smoothstep(.12,.02,abs(r.x+.9))*smoothstep(-.6,.2,r.y);
  return c; }
`;
const program = (vs, fs) => {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
  const at = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i += 1) { const name = gl.getActiveUniform(p, i).name; at[name.replace('[0]', '')] = gl.getUniformLocation(p, name); }
  return { p, at };
};

// The backdrop is a wash of paint, like the one in the photo. A new colour bleeds into it from the front icon.
const wash = () => program(HEAD + `out vec2 v; void main(){ vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; v=a; gl_Position=vec4(a*2.-1.,0.,1.); }`, HEAD + `
in vec2 v; out vec4 o; uniform sampler2D uNoise; uniform vec3 uBase; uniform vec3 uInk[3]; uniform vec4 uDrop[3]; uniform vec3 uGlow; uniform float uDrift;
void main(){
  vec2 p=(v-.5)*uView.xy, q=p/900.+vec2(0.,uDrift); float t=uView.w*.006;
  vec4 a=texture(uNoise,q*.55+t), b=texture(uNoise,q*1.6-t*1.4), g=texture(uNoise,q*7.);
  float blot=a.r*.62+b.g*.38;
  vec3 c=uBase; float rim=0.;
  for(int i=0;i<3;i++){ if(uDrop[i].z<=0.) continue;
    float far=length(vec2(uView.x,uView.y))*1.15, d=length(p-uDrop[i].xy)+((b.b-.5)*230.+(a.b-.5)*300.)*smoothstep(-.05,.45,uDrop[i].z)+(g.r-.5)*26.;
    float e=uDrop[i].z*far-d-30.; float in_=smoothstep(0.,5.,e);
    c=mix(c,uInk[i],in_); rim=max(rim*(1.-in_),smoothstep(46.,0.,e)*in_*(1.-uDrop[i].z)); }
  float shade=.88+.24*smoothstep(.28,.74,blot);
  shade*=1.-.07*smoothstep(.0,.03,blot-.47)*smoothstep(.16,.03,blot-.47);
  shade*=.965+.07*g.g;
  float glow=exp(-dot(p-uGlow.xy,p-uGlow.xy)/(uGlow.z*uGlow.z));
  shade*=mix(.80,1.13,glow);
  shade=mix(shade,1.,.55*smoothstep(.30,.75,dot(c,vec3(.3,.59,.11)))); // light colours take gentler paint
  c*=shade*(1.-.28*rim);
  o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.); }`);

const person = () => program(HEAD + `uniform vec4 uBox; uniform vec4 uAt; out vec2 v; out vec3 w; // box: left, bottom, width, height, all from the face
uniform vec4 uRound;
void main(){ vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1), lo=uBox.xy, hi=uBox.xy+uBox.zw; float r=uRound.x+2.; // the photo, or the round plate once there is one
 if(uRound.y>0.){ lo=vec2(-r); hi=vec2(r); } else { lo=max(lo,vec2(-r)); hi=min(hi,vec2(r)); }
 vec2 p=mix(lo,hi,a); v=(p-uBox.xy)/uBox.zw; v.y=1.-v.y; w=vec3(p.x*cos(uAt.w),p.y,p.x*sin(uAt.w))+uAt.xyz; gl_Position=project(w); }`, HEAD + LIGHT + `
in vec2 v; in vec3 w; out vec4 o; uniform sampler2D uTex; uniform vec4 uAt; uniform vec4 uRound; uniform vec3 uMist; uniform vec4 uShade[5]; uniform int uShades; // round: radius, disc, fade in; mist: from, to, amount
void main(){
  float ring=smoothstep(uRound.x,uRound.x-1.5,length(w.xy-uAt.xy)); if(ring<=0.) discard;
  float x=clamp(v.x,.002,.998)*.5; vec3 c=texture(uTex,vec2(x,v.y)).rgb; float a=texture(uTex,vec2(.5+x,v.y)).r*step(0.,v.x)*step(v.x,1.)*step(0.,v.y)*step(v.y,1.);
  float soft=textureLod(uTex,vec2(.5+clamp(v.x,.03,.97)*.5,v.y),4.6).r, edge=1.-smoothstep(.35,.95,soft);
  c=mix(c,c*.35+mix(uWorld,vec3(1.),.25)*.65,edge*.5);
  if(a>0.) for(int i=0;i<uShades;i++){ vec2 d=(w.xy-uShade[i].xy)/uShade[i].z; c*=1.-uShade[i].w*exp(-dot(d,d)); }
  float low=smoothstep(uMist.x,uMist.y,w.y); c=mix(c,mix(uWorld,c,.35),(1.-low)*uMist.z); a*=mix(1.,smoothstep(0.,.75,low),uMist.z);
  vec3 plate=mix(uWorld,vec3(1.),.26); float back=(1.-a)*uRound.y;
  o=vec4(c*a+plate*back,a+back)*ring*uRound.z; }`);

const icon = () => program(HEAD + `layout(location=0) in vec3 a; layout(location=1) in vec3 b; uniform mat3 uRot; uniform vec4 uPos; out vec3 n; out vec3 w; out vec2 t; out float f;
void main(){ w=uRot*(a*uPos.w)+uPos.xyz; n=uRot*b; t=a.xy; f=b.z; gl_Position=project(w); }`, HEAD + LIGHT + `
in vec3 n; in vec3 w; in vec2 t; in float f; out vec4 o; uniform mat3 uRot; uniform sampler2D uFace; uniform sampler2D uBump; uniform vec4 uTile; uniform float uHot;
vec2 at(vec2 q){ return uTile.xy+(clamp(vec2(q.x,-q.y)*.5+.5,.012,.988))*uTile.zw; }
void main(){
  float s=f<0.?-1.:1.; vec2 q=vec2(t.x*s,t.y); float front=smoothstep(.35,.75,abs(f)); vec2 px=dFdx(t)*.5*uTile.zw, py=dFdy(t)*.5*uTile.zw; vec3 base=lin(textureGrad(uFace,at(q),px,py).rgb); // the logo is on the back too
  float e=.035, h1=textureLod(uBump,at(q-vec2(e,0.)),1.3).r, h2=textureLod(uBump,at(q+vec2(e,0.)),1.3).r, h3=textureLod(uBump,at(q-vec2(0.,e)),1.3).r, h4=textureLod(uBump,at(q+vec2(0.,e)),1.3).r;
  vec3 m=normalize(normalize(n)-front*1.1*(uRot[0]*(h2-h1)*s+uRot[1]*(h4-h3)));
  vec3 v=normalize(vec3(0.,0.,uView.z)-w), l=normalize(vec3(-.42,.75,.62)), r=reflect(-v,m);
  float d=max(dot(m,l)*.5+.5,0.), fr=.04+.55*pow(1.-max(dot(m,v),0.),4.);
  vec3 c=base*(.30+.98*d*d)+base*lin(uWorld)*.25; c+=env(r)*fr*1.15+vec3(1.)*pow(max(dot(r,l),0.),70.)*.55; c+=base*uHot*.25;
  o=vec4(pow(c/(1.+c*.16),vec3(1./2.2)),1.); }`);

// Paint that splashes out when the colour changes.
const splash = () => program(HEAD + `uniform float uDpr; uniform vec4 uFrom; uniform float uBig; out float s; // from: xyz, age 0..1
float h(float n){ return fract(sin(n*91.345)*47453.5453); }
void main(){ float i=float(gl_VertexID), a=uFrom.w, th=h(i+1.)*6.2831853, up=.35+h(i+2.)*.9, sp=(.45+h(i+3.)*1.1)*uBig;
  vec3 p=uFrom.xyz+vec3(cos(th)*sp*1.5*a,(up*2.1*a-2.7*a*a)*uBig*1.35,(.2+sin(th)*.6+h(i+4.)*.4)*sp*1.3*a);
  gl_Position=project(p); s=(.022+.060*pow(h(i+5.),2.5))*uBig*(1.-smoothstep(.55,1.,a))*smoothstep(0.,.06,a); gl_PointSize=s*2.*uDpr/gl_Position.w; }`, HEAD + LIGHT + `
in float s; out vec4 o; uniform vec3 uPaint;
void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; vec3 n=vec3(p.x,-p.y,sqrt(1.-r)); float d=dot(n,normalize(vec3(-.42,.75,.62)))*.5+.5;
  vec3 c=lin(uPaint)*(.35+1.*d*d)+env(reflect(vec3(0.,0.,-1.),n))*(.05+.4*pow(1.-n.z,3.)); float a=smoothstep(1.,.86,r); o=vec4(pow(c,vec3(1./2.2))*a,a); }`);

/* ---------- textures ---------- */
const texture = (unit, wrap, fill) => {
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); fill();
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
};
const noise = (() => { // four sheets of soft tiling noise
  const S = 256, out = new Uint8Array(S * S * 4); let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let c = 0; c < 4; c += 1) {
    const sum = new Float32Array(S * S); let amp = 1, total = 0;
    for (let cells = 4 + c; cells <= 96; cells *= 2) {
      const g = Float32Array.from({ length: cells * cells }, rnd); total += amp;
      for (let y = 0; y < S; y += 1) { const fy = (y / S) * cells, y0 = Math.floor(fy), ty = ease(fy - y0), y1 = (y0 + 1) % cells;
        for (let x = 0; x < S; x += 1) { const fx = (x / S) * cells, x0 = Math.floor(fx), tx = ease(fx - x0), x1 = (x0 + 1) % cells;
          sum[y * S + x] += amp * mix(mix(g[y0 * cells + x0], g[y0 * cells + x1], tx), mix(g[y1 * cells + x0], g[y1 * cells + x1], tx), ty); } }
      amp *= 0.52;
    }
    for (let i = 0; i < S * S; i += 1) out[i * 4 + c] = clamp((sum[i] / total - 0.5) * 1.5 + 0.5) * 255;
  }
  return { S, out };
})();
const COLS = 3, ROWS = Math.ceil(N / COLS), CELL = 384;
const faces = () => {
  const sheets = [0, 1].map(() => { const c = document.createElement('canvas'); c.width = COLS * CELL; c.height = ROWS * CELL; return c; });
  const [face, bump] = sheets.map((c) => c.getContext('2d'));
  bump.fillStyle = '#000'; bump.fillRect(0, 0, COLS * CELL, ROWS * CELL);
  items.forEach((it, i) => {
    const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL, g = face.createLinearGradient(x + CELL * 0.2, y, x + CELL * 0.8, y + CELL);
    it.tile.forEach((c, n) => g.addColorStop(n / (it.tile.length - 1), c));
    face.fillStyle = g; face.fillRect(x, y, CELL, CELL);
    for (const [ctx, color] of [[face, it.glyph], [bump, '#fff']]) {
      ctx.save(); ctx.fillStyle = color;
      if (it.path) {
        const k = (CELL * 0.54) / 24; ctx.translate(x + CELL / 2 - 12 * k, y + CELL / 2 - 12 * k); ctx.scale(k, k);
        const p = new Path2D(it.path);
        if (it.line) { ctx.strokeStyle = ctx === face ? it.line : '#fff'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke(p); }
        ctx.fill(p);
      } else {
        ctx.font = `700 ${CELL * 0.62}px Alexandria`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        const m = ctx.measureText('م'); ctx.fillText('م', x + CELL / 2 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, y + CELL / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      }
      ctx.restore();
    }
  });
  return sheets;
};
const photo = new Image(); photo.src = '/assets/img/me-sheet.webp';
await Promise.all([photo.decode(), document.fonts.load(`700 200px Alexandria`, 'م').catch(() => {})]);
const [faceSheet, bumpSheet] = faces();

/* ---------- shapes ---------- */
const iconMesh = (() => { // a thick, soft-edged app icon
  const M = 72, D = 0.17, B = 0.13, v = [], ix = [], rings = [];
  for (const r of [0, 0.4, 0.75]) rings.push([r * (1 - B), D + 0.035 * (1 - r * r), 0.07 * r, 1]);
  for (let i = 0; i <= 7; i += 1) { const a = (i / 7) * Math.PI * 0.5; rings.push([1 - B + B * Math.sin(a), D - B + B * Math.cos(a), Math.sin(a), Math.cos(a)]); }
  for (let i = 0; i <= 5; i += 1) { const a = (i / 5) * Math.PI * 0.5; rings.push([1 - B + B * Math.cos(a), -D + B - B * Math.sin(a), Math.cos(a), -Math.sin(a)]); }
  rings.push([0, -D, 0, -1]);
  const e = 4.6;
  for (const [r, z, nr, nz] of rings) for (let j = 0; j <= M; j += 1) {
    const a = (j / M) * TAU, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e), x = c * k, y = s * k;
    let nx = Math.sign(x) * Math.abs(x) ** (e - 1), ny = Math.sign(y) * Math.abs(y) ** (e - 1); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const q = Math.hypot(nr, nz); v.push(x * r, y * r, z, (nx * nr) / q, (ny * nr) / q, nz / q);
  }
  for (let i = 0; i < rings.length - 1; i += 1) for (let j = 0; j < M; j += 1) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
  return { v: new Float32Array(v), ix: new Uint16Array(ix), size: 6, parts: [3, 3] };
})();
const upload = (m) => {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
  let off = 0; m.parts.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, m.size * 4, off * 4); off += n; });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, n: m.ix.length };
};

let P, iconGeo, empty;
const setup = () => {
  P = { wash: wash(), person: person(), icon: icon(), splash: splash() };
  iconGeo = upload(iconMesh); empty = gl.createVertexArray();
  const from = (src) => () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  texture(0, gl.REPEAT, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, noise.S, noise.S, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise.out));
  texture(1, gl.CLAMP_TO_EDGE, from(photo)); texture(2, gl.CLAMP_TO_EDGE, from(faceSheet)); texture(3, gl.CLAMP_TO_EDGE, from(bumpSheet));
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
};
setup();

/* ---------- layout: everything is measured from the page ---------- */
// The cut-out photo is 664 by 964. In it: the top of the head, the middle of the face, the width of the body, and the round crop.
const PIC = { w: 664, h: 964, x: 326, head: 18, face: 172, wide: 575, round: 172 }, TILT = 0.40;
const hero = $('.hero'), pin = $('.pin'), stage = $('.stage'), list = $('.list ul'), taps = $('.taps'), openBtn = $('.open'), roll = $('.open .roll'), moreBtn = $('.more'), heading = $('.list h2');
const fades = [$('h1'), $('.role'), openBtn, moreBtn];
let W = 0, H = 0, dpr = 1, cap = 2, travel = 1;
const G = { s: 1, face: 0, R: 150, y: 0, D: 1000, icon: 50, mist: [0, 1], round: 80 }, line = { x: 0, first: 0, pitch: 92, slot: 58, head: 0 };
const sharpness = () => {
  dpr = Math.min(devicePixelRatio || 1, cap);
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
};
const layout = () => {
  W = canvas.clientWidth; H = canvas.clientHeight; sharpness();
  travel = Math.max(1, hero.offsetHeight - pin.offsetHeight);
  const top = stage.offsetTop, low = openBtn.offsetTop, tall = low - top;
  // as large as fits, but the photo's lower edge always ends behind the button
  const need = tall + openBtn.offsetHeight * 0.6; G.s = Math.max(need / 940, Math.min(need / 790, (W * 0.68) / PIC.wide));
  G.R = Math.min((W / 2 - 6) / 1.23, G.s * 385); G.D = Math.max(G.R * 5.4, 600); G.icon = clamp(G.R * 0.36, 34, 100);
  // the ring hangs so that its front icon sits just above the button, with more air on a phone held upright
  const air = W < 900 && H > W ? 18 : 8;
  G.y = (H / 2 - (low - G.icon * 0.70 - air)) * (1 - (G.R * Math.cos(TILT)) / G.D) + G.R * Math.sin(TILT);
  G.face = H / 2 - (top + 4 + (PIC.face - PIC.head) * G.s);
  G.mist = [H / 2 - (low + openBtn.offsetHeight * 0.62), H / 2 - (low - tall * 0.16)];
  G.round = Math.min(W * 0.205, H * 0.15, 120);
  // the rows slide while they appear, so measure the list items around them
  const y = scrollY, slots = rows.map((r) => r.parentElement.getBoundingClientRect());
  line.slot = rows[0].querySelector('.slot').offsetWidth; line.x = (flow < 0 ? slots[0].right - line.slot / 2 : slots[0].left + line.slot / 2) - W / 2;
  line.first = slots[0].top + slots[0].height / 2 + y; line.pitch = N > 1 ? (slots[N - 1].top - slots[0].top) / (N - 1) : 92;
  line.head = heading.getBoundingClientRect().top + heading.offsetHeight / 2 + y;
};

/* ---------- colour ---------- */
const NIGHT = '#14304f', themeMeta = $('meta[name=theme-color]');
let base = rgb(NIGHT), now = NIGHT; const drops = [], splashes = [];
const paint = (hex, ink, x, y, z = 0, big = 1) => {
  if (hex === now) return;
  now = hex;
  if (drops.length === 3) base = drops.shift().c;
  drops.push({ c: rgb(hex), x, y, t: 0 });
  if (big) { splashes.push({ hex, x, y, z, t: 0, big: G.R * big }); if (splashes.length > 2) splashes.shift(); }
  root.style.setProperty('--world', hex); root.style.setProperty('--ink', ink === 'dark' ? '#17130a' : '#ffffff'); themeMeta.content = hex;
  document.body.style.backgroundColor = hex; // Safari on iPhone shows it behind its bars
};
const worldNow = [0, 0, 0];
// rows and icons bow out as they slide under the top bar
const under = (y) => ease((y - 46) / 56); let shown = true;

/* ---------- the icons: turning, dragging, choosing ---------- */
let turn = 0, aim = 0, speed = 0, front = -1, held = false, moved = 0, lastTouch = -1e9, nextAuto = 4.6, hover = -1, launched = -1, launchT = 0, launchAt = 0;
const near = (q) => ((Math.round(q) % N) + N) % N;
const links = items.map((it) => { const a = document.createElement('a'); a.href = it.a.href; if (it.a.dataset.copy) a.dataset.copy = it.a.dataset.copy; a.tabIndex = -1; a.draggable = false; taps.append(a); return a; });
const show = (i) => {
  const it = items[i];
  openBtn.href = it.a.href; if (it.a.dataset.copy) openBtn.dataset.copy = it.a.dataset.copy; else delete openBtn.dataset.copy;
  const old = roll.cloneNode(true); roll.innerHTML = `<strong>${it.name}</strong><small>${it.sub}</small>`;
  roll.animate([{ opacity: 0, transform: 'translateY(60%) rotateX(-70deg)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.2,1)' });
  old.setAttribute('aria-hidden', 'true');
};
let sx = 0, sTurn = 0, vx = 0, px = 0, pt = 0;
stage.addEventListener('pointerdown', (e) => { if (e.button) return; held = true; moved = 0; sx = px = e.clientX; pt = e.timeStamp; vx = 0; sTurn = turn; });
addEventListener('pointermove', (e) => {
  if (!held) return;
  const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
  if (moved > 6) { aim = sTurn - ((dx / G.R) * N) / TAU * flow; lastTouch = clock; const dt = Math.max(1, e.timeStamp - pt); vx = mix(vx, (e.clientX - px) / dt, 0.5); }
  px = e.clientX; pt = e.timeStamp;
});
const letGo = () => { if (!held) return; held = false; if (moved > 6) { aim = Math.round(aim - ((vx * 190) / G.R) * (N / TAU) * flow); lastTouch = clock; } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
stage.addEventListener('dragstart', (e) => e.preventDefault());
stage.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && scrollY < travel * 0.3 && !e.metaKey && !e.altKey && !e.ctrlKey) { aim = Math.round(aim) + d * flow; lastTouch = clock; } });

const BACK = 5; // seconds until a link that did not open lets its icon go back
const wait = $('.wait'), waitText = wait.firstElementChild; // the loading sign under the icon
let lift = 0, holding = false; // holding: the note is open, so the icon waits above it
const land = () => { launched = -1; launchT = lift = 0; holding = false; closeNote(); root.classList.remove('launching', 'opening'); waitText.textContent = ''; };
document.addEventListener('noteclose', () => { if (holding) { holding = false; launchAt = performance.now() - BACK * 1000; } });
// Opening a link: its icon flies to the middle of the screen, and only then does the link open.
// The wait stays under a second: past that, iPhones no longer count it as the visitor's own tap and stop opening apps.
const ARRIVE = 0.5, OPEN = 640;
const launch = (i, e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const { a, world, ink } = items[i], copies = !!a.dataset.copy;
  if (!copies) {
    e.preventDefault(); if (launched >= 0) return;
    root.classList.add('opening'); waitText.textContent = wait.dataset.say;
    const hint = document.createElement('link'); hint.rel = 'preconnect'; hint.href = new URL(a.href).origin; document.head.append(hint); // use the wait to get the next page ready
    setTimeout(() => { if (launched === i) location.href = a.href; }, OPEN);
  }
  launched = i; launchAt = performance.now(); launchT = lift = 0; holding = copies; root.classList.add('launching');
  paint(world, ink, spots[i].sx, spots[i].sy, 0, 1.4);
};
links.forEach((a, i) => a.addEventListener('click', (e) => launch(i, e)));
openBtn.addEventListener('click', (e) => launch(front < 0 ? 0 : front, e));
rows.forEach((a, i) => {
  a.addEventListener('click', (e) => launch(i, e));
  const enter = (e) => { if (e.pointerType === 'touch') return; hover = i; spin[i] += TAU; paint(items[i].world, items[i].ink, spots[i].sx, spots[i].sy, 0, 0); };
  a.addEventListener('pointerenter', enter); a.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hover = -1; });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) enter({}); }); a.addEventListener('blur', () => { hover = -1; });
});
addEventListener('pageshow', (e) => { if (e.persisted) { land(); hover = -1; } });
document.addEventListener('visibilitychange', () => { if (!document.hidden) land(); });

let mx = 0, my = 0, tx = 0, ty = 0;
if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });

const spots = items.map(() => ({ sx: 0, sy: 0, z: 0 })), spin = items.map(() => 0), spun = items.map(() => 0), hot = items.map(() => 0);

// Once an icon has landed it becomes a picture of itself inside its row, so the browser scrolls both as one piece.
const PAD = 1.3, stills = [...rows.map((r) => r.querySelector('.slot')), heading].map((home) => { const c = document.createElement('canvas'); c.className = 'still'; c.setAttribute('aria-hidden', 'true'); home.append(c); return { c, key: '', on: false }; });
const bake = (still, draw) => {
  const css = line.slot * PAD, k = Math.min(devicePixelRatio || 1, 3), n = Math.round(css * k), key = `${n} ${W} ${H}`;
  if (still.key === key) return false;
  const color = gl.createRenderbuffer(), depth = gl.createRenderbuffer(), flat = gl.createRenderbuffer(), fb = gl.createFramebuffer(), out = gl.createFramebuffer(), px = new Uint8Array(n * n * 4), many = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  gl.bindRenderbuffer(gl.RENDERBUFFER, color); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.RGBA8, n, n);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, gl.DEPTH_COMPONENT16, n, n);
  gl.bindRenderbuffer(gl.RENDERBUFFER, flat); gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, n, n);
  gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, flat);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
  gl.viewport(Math.round(-(line.x + W / 2 - css / 2) * k), Math.round(-(H / 2 - css / 2) * k), Math.round(W * k), Math.round(H * k));
  gl.enable(gl.BLEND); gl.depthMask(true); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  draw();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteFramebuffer(out); for (const b of [color, depth, flat]) gl.deleteRenderbuffer(b);
  still.c.width = still.c.height = n; const to = still.c.getContext('2d'), img = to.createImageData(n, n);
  for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) { const a = ((n - 1 - y) * n + x) * 4, b = (y * n + x) * 4, o = px[a + 3]; if (o) { for (let c = 0; c < 3; c += 1) img.data[b + c] = Math.min(255, (px[a + c] * 255) / o); img.data[b + 3] = o; } }
  to.putImageData(img, 0, 0);
  still.c.style.width = still.c.style.height = `${css}px`; still.key = key;
  return true;
};

const lines = [{ el: heading, words: [heading.querySelector('span')] }, ...rows.map((el) => ({ el, words: [el.querySelector('.what'), el.querySelector('.go')] }))];

/* ---------- each frame ---------- */
let glide = scrollY, still = 0; // the scroll position, smoothed, and how long it has rested
let clock = 0, before = 0, lastY = scrollY, push = 0, slow = 0, inList = false;
let intro = scrollY > 30 ? 9 : 0, tick = 0;
const frame = (ms) => {
  requestAnimationFrame(frame);
  if (gl.isContextLost()) return;
  const real = (ms - before) / 1000 || 0.016, dt = Math.min(0.04, real); before = ms; clock += dt; intro += dt;
  // phones that save power draw 30 times a second on purpose, so only slower than that counts
  slow = real > 0.040 && real < 0.2 ? slow + 1 : Math.max(0, slow - 2);
  if (slow > 45 && cap > 1.25) { cap = Math.max(1.5, dpr - 0.25); slow = 0; sharpness(); }
  const y = scrollY, k = 1 - Math.exp(-dt * 7);
  still = y === lastY ? still + dt : 0;
  glide = mix(glide, y, 1 - Math.exp(-dt * 16)); if (Math.abs(glide - y) < 0.3) glide = y;
  const p = clamp(glide / travel);
  if (p > 0.02 && intro < 3) intro += dt * 5; // someone in a hurry: finish the entrance
  push = mix(push, clamp((y - lastY) * 0.9, -26, 26), 1 - Math.exp(-dt * 5)); lastY = y;
  tx = mix(tx, mx, k); ty = mix(ty, my, k);

  // the story, from 0 to 1: the portrait becomes a round picture with the icons circling it, then all of it becomes the list
  const small = ease(p / 0.42), home = ease((p - 0.52) / 0.28), out = 1 - (1 - clamp(intro / 0.8)) ** 3;

  // turning
  if (!held && p < 0.05 && clock - lastTouch > 9 && clock > nextAuto && !document.hidden) { aim = Math.round(aim) + 1; nextAuto = clock + 4.4; }
  const idle = clock - lastTouch > 3; // by itself it glides, then rests with an icon exactly in the middle; under a finger it snaps
  speed += ((aim - turn) * (idle ? 46 : 58) - speed * (idle ? 12 : 11.5)) * dt; turn += speed * dt;
  const f = near(turn);
  if (f !== front && intro > 1.05 && p < 0.04) { front = f; show(f); }

  // colour of the world
  const wantList = p > 0.5;
  if (launched < 0) {
    if (hover >= 0 && wantList) { const it = items[hover]; paint(it.world, it.ink, spots[hover].sx, spots[hover].sy, 0, 0); }
    else if (wantList) paint(NIGHT, 'light', 0, 0, 0, 0);
    else if (front >= 0) { const s = spots[front]; if (p < 0.1 || inList) paint(items[front].world, items[front].ink, s.sx, s.sy, s.z, 1); }
  }
  inList = wantList; root.classList.toggle('past', p > 0.3);
  for (const d of drops) d.t += dt / 1.25;
  while (drops.length && drops[0].t >= 1) base = drops.shift().c;
  worldNow.splice(0, 3, ...base); for (const d of drops) { const e = ease(d.t * 1.7); for (let i = 0; i < 3; i += 1) worldNow[i] = mix(worldNow[i], d.c[i], e); }

  /* draw */
  gl.viewport(0, 0, canvas.width, canvas.height); gl.depthMask(true); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT);
  let u;
  const use = (q, world = worldNow) => { gl.useProgram(q.p); u = q.at; gl.uniform4f(u.uView, W, H, G.D, clock); if (u.uWorld) gl.uniform3fv(u.uWorld, world); };

  use(P.wash); gl.bindVertexArray(empty); gl.disable(gl.BLEND); gl.depthMask(false); gl.disable(gl.DEPTH_TEST);
  gl.uniform1i(u.uNoise, 0); gl.uniform3fv(u.uBase, base); gl.uniform1f(u.uDrift, -glide / 3000);
  const ink = new Float32Array(9), drop = new Float32Array(12);
  drops.forEach((d, i) => { ink.set(d.c, i * 3); const e = d.t; drop.set([d.x, d.y, 1 - (1 - clamp(e)) ** 2.2, 0], i * 4); });
  gl.uniform3fv(u.uInk, ink); gl.uniform4fv(u.uDrop, drop); gl.uniform3f(u.uGlow, 0, mix(G.face, 0, small), Math.max(W, H) * 0.62);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  // where each icon is. The ring keeps turning while it closes in on the round picture
  const R = mix(G.R, G.round * 1.92, small), lean = mix(TILT + ty * 0.10, 0.66, small), cy = mix(G.y, 0, small), sinL = Math.sin(lean), cosL = Math.cos(lean), roll2 = tx * 0.10 * (1 - small);
  // a tapped icon: 0 where it was, 1 in the middle. If the page is still here after a while, it goes back
  if (launched >= 0) { // by the clock, not by frames, so a slow phone still gets there in time
    launchT = (performance.now() - launchAt) / 1000; if (holding) launchT = Math.min(launchT, BACK - 0.1);
    lift = launchT < BACK ? 1 - (1 - clamp(launchT / ARRIVE)) ** 3 : 1 - ease((launchT - BACK) / 0.4); if (launchT > BACK + 0.4) land();
  }
  const seats = items.map((it, i) => {
    let d = (i - turn) / N; d -= Math.round(d); d = d * flow + p * 0.55 * flow;
    const th = d * TAU, sn = Math.sin(th), c = Math.cos(th), near = (c + 1) / 2, bob = Math.sin(clock * 1.15 + i * 1.9);
    const sway = bob * (1 - 0.8 * Math.max(0, c) ** 8); // the icon in front stands straight
    const born = outBack((intro - 0.5 - ((i * 4) % N) * 0.06) / 0.75), fly = ease((p - 0.50 - i * 0.02) / 0.26), arc = Math.sin(fly * Math.PI);
    // on the ring; at the start they burst out from behind the portrait
    const r = R * mix(0.2, 1, clamp(born)), X = r * sn, Y = cy - r * sinL * c + (1 - born) * (G.face - G.y) * 0.5 + bob * G.icon * 0.07;
    let z = r * cosL * c; const wide = G.D / (G.D - z);
    let x = (X - Y * roll2 + cy * roll2) * wide, yy = (Y + X * roll2) * wide;
    let size = G.icon * mix(0.76, 1.22, near ** 1.4) * born * mix(1, 0.84, small);
    // home, beside the row
    const ry = H / 2 - (line.first + i * line.pitch - y);
    hot[i] = mix(hot[i], hover === i ? 1 : 0, k); spun[i] = mix(spun[i], spin[i], 1 - Math.exp(-dt * 5));
    x = mix(x, line.x, ease((fly - 0.25) / 0.75)); yy = mix(yy, ry, ease(fly * 1.4)); // spread out first, then line up
    z += arc * G.R * 0.9; size = mix(size, line.slot, fly) * (1 + hot[i] * 0.16) * mix(1, under(H / 2 - ry), fly);
    const live = 1 - ease((fly - 0.55) / 0.44); // they hold still as they land
    let yaw = mix(sn * 0.75 + sway * 0.08, Math.sin(clock * 0.9 + i * 0.8) * 0.2 * live, fly) + spun[i] + (1 - clamp(born)) * 5 + fly * TAU * -flow + tx * 0.5 * live;
    let pitch = -0.10 * c * (1 - fly) + (Math.sin(clock * 0.8 + i * 2.1) * 0.07 + ty * 0.4 + clamp(push * 0.02, -0.5, 0.5) * fly) * live, tilt = sway * 0.05 * (1 - fly);
    if (launched === i) { // straight to the middle of the screen, alone
      x = mix(x, 0, lift); yy = mix(yy, H / 2 - innerHeight * (items[i].a.dataset.copy ? 0.31 : 0.5), lift); z = mix(z, G.R * 1.3, lift); size = mix(size, Math.min(W, innerHeight) * 0.42, lift); yaw = mix(yaw, 0, lift) + lift * TAU; pitch *= 1 - lift; tilt *= 1 - lift;
    } else size *= 1 - lift;
    const w = G.D / (G.D - z), s = spots[i]; s.sx = x; s.sy = yy; s.z = z;
    return { i, x: x / w, y: yy / w, z, size: size / w / 2, full: size, yaw, pitch, tilt, sx: x, sy: yy, c, home: fly >= 1 && live <= 0, back: z < 0 && fly < 0.4 && launched !== i };
  });
  const icon1 = (s) => {
    const a = Math.cos(s.yaw), b = Math.sin(s.yaw), c = Math.cos(s.pitch), d = Math.sin(s.pitch), e = Math.cos(s.tilt), g = Math.sin(s.tilt);
    const X = [a, d * b, -c * b], Y = [0, c, d], Z = [b, -d * a, c * a]; // turn and nod, then lean
    gl.uniformMatrix3fv(u.uRot, false, [...X.map((v, n) => v * e + Y[n] * g), ...Y.map((v, n) => v * e - X[n] * g), ...Z]);
    gl.uniform4f(u.uPos, s.x, s.y, s.z, s.size); gl.uniform1f(u.uHot, hot[s.i]);
    gl.uniform4f(u.uTile, (s.i % COLS) / COLS, Math.floor(s.i / COLS) / ROWS, 1 / COLS, 1 / ROWS);
    gl.drawElements(gl.TRIANGLES, iconGeo.n, gl.UNSIGNED_SHORT, 0);
  };
  const icons = (list, side, world) => {
    use(P.icon, world); gl.bindVertexArray(iconGeo.vao); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.uniform1i(u.uFace, 2); gl.uniform1i(u.uBump, 3);
    for (const s of list) if (s.size >= 0.5 && side === (s.back ? -1 : 1) && Math.abs(s.sy) < H / 2 + 120) icon1(s);
    gl.disable(gl.CULL_FACE);
  };
  stills.forEach((t, i) => { const on = !!t.key && (i < N ? seats[i].home : home >= 1) && launched !== i; if (on !== t.on) { t.on = on; t.c.style.visibility = on ? 'visible' : 'hidden'; } });
  const flying = seats.filter((s) => !stills[s.i].on);
  icons(flying, -1);
  // the portrait: standing, then round in the middle, then beside the list's title
  const headY = H / 2 - (line.head - y), px0 = mix(0, line.x, home), py0 = mix(mix(G.face - (1 - out) * 70, 0, small), headY, home) + Math.sin(clock * 0.9) * 2 * (1 - small);
  const crop = PIC.round * (1300 / PIC.round) ** (1 - small), scale = mix(G.s * (G.round / PIC.round / G.s) ** small, line.slot / 2 / PIC.round, home);
  const portrait = (x0, y0, sc, fade, sm, radius, world) => { // sm: 0 standing, 1 round
    use(P.person, world); gl.bindVertexArray(empty); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.uniform1i(u.uTex, 1);
    gl.uniform4f(u.uBox, -PIC.x * sc, -(PIC.h - PIC.face) * sc, PIC.w * sc, PIC.h * sc);
    gl.uniform4f(u.uAt, x0, y0, 0, tx * 0.2 * (1 - sm));
    gl.uniform4f(u.uRound, radius * sc, ease((sm - 0.45) / 0.4), fade, 0);
    gl.uniform3f(u.uMist, G.mist[0], G.mist[1], 1 - ease(sm / 0.6));
    // soft shadows of the icons in front, on the clothes
    const dark = sm > 0.4 ? [] : seats.filter((s) => s.c > 0).slice(0, 5); gl.uniform1i(u.uShades, dark.length);
    if (dark.length) gl.uniform4fv(u.uShade, dark.flatMap((s) => [s.sx + s.full * 0.08, s.sy - s.full * 0.2, Math.max(1, s.full * 0.62), 0.36 * ease(s.c * 1.6) * (1 - ease(sm * 2.5))]));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST);
  };
  if (!stills[N].on && Math.abs(py0) < H / 2 + PIC.h * scale) portrait(px0, py0, scale, out * mix(1, under(H / 2 - headY), home) * (1 - lift), small, crop);
  icons(flying, 1);
  use(P.splash); gl.bindVertexArray(empty); gl.depthMask(false); gl.uniform1f(u.uDpr, dpr);
  for (const s of splashes) { s.t += dt / 1.05; if (s.t < 1) { gl.uniform4f(u.uFrom, s.x, s.y, s.z, s.t); gl.uniform1f(u.uBig, s.big); gl.uniform3fv(u.uPaint, rgb(s.hex)); gl.drawArrays(gl.POINTS, 0, 34); } }
  while (splashes.length && splashes[0].t >= 1) splashes.shift();

  // make the still pictures while the page rests, one every few frames, so no scroll ever waits for them
  if (intro > 2.2 && still > 0.25 && (tick += 1) % 5 === 0) {
    const night = rgb(NIGHT);
    if (!stills.slice(0, N).some((t, i) => bake(t, () => icons([{ i, x: line.x, y: 0, z: 0, sy: 0, size: line.slot / 2, yaw: 0, pitch: 0, tilt: 0, back: false }], 1, night)))) bake(stills[N], () => portrait(line.x, 0, line.slot / 2 / PIC.round, 1, 1, PIC.round, night));
  }

  if (!canvas.classList.contains('ready')) { canvas.classList.add('ready'); root.classList.add('ready'); }

  // the page follows
  const gone = clamp(p / 0.22);
  for (const el of fades) { const o = Math.round((1 - gone) * 100) / 100; if (el.o !== o) { el.o = o; el.style.opacity = o; el.style.transform = o < 1 ? `translateY(${(el === openBtn || el === moreBtn ? 1 : -1) * gone * 34}px)` : ''; el.style.visibility = o ? '' : 'hidden'; } }
  if (p > 0.3 || shown) {
    shown = p > 0.3;
    lines.forEach((l, i) => {
      const top = Math.round((i ? under(line.first + (i - 1) * line.pitch - y) : under(line.head - y)) * 50) / 50, o = Math.round(ease((p - 0.79 - i * 0.015) / 0.07) * 50) / 50;
      if (l.top !== top) { l.top = top; l.el.style.opacity = top; }
      if (l.o !== o) { l.o = o; for (const w of l.words) { w.style.opacity = o * (w.matches('.go') ? 0.75 : 1); w.style.transform = o < 1 ? `translateX(${(1 - o) * 46 * flow}px)` : ''; } l.el.style.pointerEvents = o > 0.4 ? '' : 'none'; }
    });
  }
  taps.style.visibility = p < 0.12 && intro > 1.2 ? 'visible' : 'hidden';
  if (p < 0.12) { const b = stage.getBoundingClientRect(); seats.forEach((s, i) => { const l = links[i]; l.style.transform = `translate(${(s.sx + W / 2 - b.left).toFixed(1)}px,${(H / 2 - s.sy - b.top).toFixed(1)}px) scale(${(s.full / 60).toFixed(2)})`; l.style.zIndex = Math.round(s.z) + 999; l.style.pointerEvents = s.back && Math.abs(s.sx) < 270 * G.s ? 'none' : ''; }); }
};
layout();
let was = `${innerWidth}`;
addEventListener('resize', () => { layout(); if (was !== `${innerWidth}`) was = `${innerWidth}`; });
new ResizeObserver(layout).observe(list); document.fonts.ready.then(layout);
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault());
canvas.addEventListener('webglcontextrestored', () => { setup(); stills.forEach((t) => { t.key = ''; }); });
if (location.hash === '#all') { $('#all').scrollIntoView({ behavior: 'instant' }); intro = 9; glide = scrollY; }
requestAnimationFrame(frame);
}
}
