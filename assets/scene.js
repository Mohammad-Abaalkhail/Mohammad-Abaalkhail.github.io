// The scroll story. One capsule leaves the phone, opens, and its beads rebuild
// themselves as each project on the way down. Everything runs backwards on the way up.
// Plain WebGL2, no libraries. World units are CSS pixels: x right, y up, z towards you.
{
const root = document.documentElement;
// Without the `fx` class (set in the page head) there is no 3D and nothing is held or moved: the page is a calm,
// ordinary one. That is what people who ask their device for less motion get, and browsers without WebGL2.
let still = !root.classList.contains('fx');
const less = matchMedia('(prefers-reduced-motion: reduce)'), lessAtStart = less.matches;
less.addEventListener('change', () => { if (less.matches !== lessAtStart) location.reload(); });
const rtl = document.dir === 'rtl' ? -1 : 1;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;

/* ---------- page elements that turn in 3D as they scroll in ---------- */
const movers = still ? [] : [...document.querySelectorAll('[data-fx]')].map((el) => { const [from, to] = el.dataset.fx.split(' ').map(Number); return { el, from, to, p: 1, set: -1 }; });
const device = document.getElementById('call');

/* ---------- acts: hold a scene in the middle of the screen while it plays ---------- */
const TOP = 64; // the sticky bar at the top
const acts = [...document.querySelectorAll('.hold')].map((el) => { const stage = el.querySelector('.stage3d'); return { el, pin: el.querySelector('.pin'), stage, say: stage && stage.parentElement.querySelector(':scope > :not(.stage3d)'), on: false, top: 0, travel: 1, pinned: 0, w: -1 }; });
const actOf = new Map(acts.map((a) => [a.el, a]));
// The scene plays alone in the middle first. Its words arrive when it is done, and it moves over to make room.
const WORDS = [0.52, 0.74];
const fit = (w, h) => {
  const phone = w < 900;
  for (const a of acts) { a.el.classList.remove('on'); a.w = -1; for (const v of ['--room', '--dx', '--dy', '--up', '--w']) a.el.style.removeProperty(v); }
  for (const b of document.querySelectorAll('.tabs')) b.classList.remove('dock');
  if (!still) for (const a of acts) {
    a.free = h - TOP - (a.el.closest('.tabs') ? (phone ? 78 : 92) : 28);
    a.room = 0;
    if (a.stage && phone) { a.room = Math.min(h * 0.38, a.free - a.say.offsetHeight - 40); a.on = a.room >= 110; }
    else a.on = a.stage ? Math.max(a.say.offsetHeight, a.stage.offsetHeight - 40) <= a.free : a.pin.firstElementChild.offsetHeight <= a.free;
  }
  // a tab bar only floats when both of its halves are held
  for (const b of document.querySelectorAll('.tabs')) { const own = acts.filter((a) => b.contains(a.el)); const all = own.every((a) => a.on); own.forEach((a) => { a.on = all; }); b.classList.toggle('dock', all); }
  for (const a of acts) { a.el.classList.toggle('on', a.on); if (a.on && a.room) a.el.style.setProperty('--room', `${a.room}px`); }
  for (const a of acts) {
    a.pinned = a.pin.offsetHeight;
    if (!a.on || !a.stage) continue;
    // how far the scene is from the middle once its words are showing
    const p = a.pin.getBoundingClientRect(), r = a.stage.getBoundingClientRect(), below = parseFloat(getComputedStyle(a.pin).paddingBottom);
    a.el.style.setProperty('--dx', `${p.left + p.width / 2 - r.left - r.width / 2}px`);
    a.el.style.setProperty('--dy', `${p.top + (p.height - below) / 2 - r.top - r.height / 2}px`);
    a.el.style.setProperty('--up', phone ? Math.max(0, Math.min(h * 0.44, w * 0.9) / a.room - 1).toFixed(3) : Math.max(0, Math.min(0.14, a.free / r.height - 1)).toFixed(3));
  }
  // links to a held section land where its words are already showing
  for (const s of document.querySelectorAll('#projects, .band[id]')) {
    const a = actOf.get(s.querySelector('.hold'));
    s.style.scrollMarginTop = a && a.on ? `${-(a.el.getBoundingClientRect().top - s.getBoundingClientRect().top + 0.82 * (a.el.offsetHeight - a.pinned))}px` : '';
  }
};
const readActs = (y) => { for (const a of acts) { const r = a.el.getBoundingClientRect(); a.top = r.top + y - TOP; a.h = r.height; a.travel = Math.max(1, r.height - a.pinned); } };
// 0 when an act reaches the middle of the screen, 1 when it is let go
const through = (a, y, h) => (a.on ? (y - a.top) / a.travel : (h * 0.8 - (a.top + TOP - y + Math.min(a.h, h) / 2)) / (h * 0.4));
const hero = document.querySelector('.hero');
let px = 0, py = 0, tx = 0, ty = 0, heroP = 0;
if (!still && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
}

/* ---------- the top bar wears the colours of the section behind it ---------- */
const bar = document.querySelector('.top'), roof = bar.querySelector('.roof');
const chrome = document.querySelector('meta[name=theme-color]');
const bands = [hero, ...document.querySelectorAll('.band')].map((el) => ({ el, bg: '', ink: '', at: 0 }));
let worn = '', floorBg = '', barH = 64;
const edgeLine = document.createElement('i');
edgeLine.className = 'edge-line'; edgeLine.setAttribute('aria-hidden', 'true');
document.body.append(edgeLine);
const tint = () => { for (const b of bands) { const s = getComputedStyle(b.el); b.bg = s.backgroundColor; b.ink = s.color; } worn = floorBg = ''; };
tint();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { tint(); requestAnimationFrame(still ? frame : () => {}); });
const dress = () => {
  // Safari colours the strip under its own buttons from what touches the bottom edge, so a thin line there wears the section's colour
  const low = bands.filter((b) => b.at < H).pop() || bands[0];
  if (low.bg !== floorBg) { floorBg = low.bg; document.body.style.backgroundColor = edgeLine.style.backgroundColor = floorBg; }
  const h = barH;
  let over = bands[0], next = null, cut = h;
  for (const b of bands) { if (b.at <= 0) over = b; else { if (b.at < h) { next = b; cut = Math.round(b.at * 2) / 2; } break; } }
  const key = `${over.bg}${next ? next.bg + cut : ''}`;
  if (key === worn) return;
  worn = key;
  // while two sections meet inside the bar, it shows both, split exactly where they meet
  bar.style.background = next ? `linear-gradient(${over.bg} ${cut}px, ${next.bg} ${cut}px)` : over.bg;
  const lead = next && cut < h / 2 ? next : over;
  bar.style.color = lead.ink;
  chrome.content = lead.bg;
};

/* ---------- beads: one set, seven shapes ---------- */
const N = 880;
let seed = 7;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = Array.from({ length: 5 }, () => Float32Array.from({ length: N }, rnd));
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const any = (list, i) => list[Math.floor(hash[4][i] * list.length)];

const shape = (fill) => {
  const s = { pos: new Float32Array(N * 3), rad: new Float32Array(N), col: new Float32Array(N * 3), tag: new Float32Array(N), who: new Float32Array(N), n: 0 };
  const add = (x, y, z, r, c, tag = 0, who = 0) => {
    if (s.n >= N) return;
    s.pos.set([x, y, z], s.n * 3); s.rad[s.n] = r; s.col.set(rgb(c), s.n * 3); s.tag[s.n] = tag; s.who[s.n] = who; s.n += 1;
  };
  fill(add, s);
  return s;
};

const PILLS = ['#8b5cf6', '#c9a7ff', '#14a08c', '#0b7a6a', '#f2a7c3', '#5fd0bd'];
// Loose beads around the open capsule.
const burst = shape((add) => {
  for (let i = 0; i < N; i++) {
    const a = rnd() * TAU, b = Math.acos(2 * rnd() - 1), r = 0.14 + 0.36 * Math.cbrt(rnd());
    add(r * Math.sin(b) * Math.cos(a) * 1.05, r * Math.cos(b) * 0.95, r * Math.sin(b) * Math.sin(a), 0.007 + 0.018 * rnd() ** 2, any(PILLS, i));
  }
});
// An even dotted outline around the classroom floor, from whatever beads are left.
const floor = (add, s) => { const left = N - s.n; for (let i = 0; i < left; i++) { const t = i / left * 4, u = t % 1, sd = Math.floor(t); add([-0.55 + u * 1.1, 0.55, 0.55 - u * 1.1, -0.55][sd], -0.2, [-0.5, -0.5 + u * 1.1, 0.6, 0.6 - u * 1.1][sd], 0.0075, '#5f78d6'); } };
// Hader: a board, rows of desks, students, and hands going up.
const classroom = shape((add, s) => {
  for (let r = 0; r < 11; r++) for (let c = 0; c < 28; c++) {
    const edge = r === 0 || r === 10 || c === 0 || c === 27;
    const bar = [0, 3, 5, 4, 7, 6][Math.floor((c - 4) / 4) + 1] || 0;
    const on = !edge && c > 3 && c < 24 && c % 4 !== 3 && r - 1 < bar;
    add((c - 13.5) * 0.033, 0.03 + r * 0.033, -0.44, 0.0165, edge ? '#8fc1ff' : on ? '#3dd598' : '#26376f');
  }
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const x = (c - 2) * 0.2, z = -0.2 + r * 0.21, k = r * 5 + c + 1;
    for (let i = 0; i < 18; i++) add(x + ((i % 6) - 2.5) * 0.023, -0.12, z + (Math.floor(i / 6) - 1) * 0.023, 0.0125, '#dfe8ff');
    add(x, -0.105, z + 0.075, 0.042, '#6f86ff', 0, k);
    add(x, -0.032, z + 0.072, 0.034, k === 8 ? '#ffc93f' : k === 14 ? '#ff8a7a' : '#5fe0a8', 0, k);
    for (let i = 0; i < 3; i++) add(x + 0.045, -0.08 + i * 0.03, z + 0.07, 0.0125, '#ffd9b8', k + i / 10, k);
  }
  floor(add, s);
});
// Grades tab: every student turns into a column as tall as their mark.
const MARKS = [92, 78, 96, 70, 88, 84, 99, 73, 90, 81, 67, 94, 86, 97, 76, 89, 80, 100, 71, 93];
const grades = shape((add, s) => {
  for (let k = 0; k < 20; k++) {
    const x = (k % 5 - 2) * 0.2, z = -0.2 + Math.floor(k / 5) * 0.21, m = MARKS[k], top = Math.round((m - 58) / 2.8);
    const ink = m >= 90 ? '#3dd598' : m >= 80 ? '#6ba8ff' : m >= 72 ? '#ffc93f' : '#ff8a7a';
    for (let h = 0; h < top; h++) for (let q = 0; q < 4; q++) add(x + (q % 2 - 0.5) * 0.034, -0.18 + h * 0.034, z + (q > 1 ? 0.5 : -0.5) * 0.034, 0.0185, h === top - 1 ? '#ffffff' : ink);
  }
  floor(add, s);
});
// Reports tab: a printed page with a header, a chart and lines of text, and a second page behind it.
const report = shape((add, s) => {
  const bars = [4, 6, 5, 8, 7, 9];
  for (let r = 0; r < 28; r++) for (let c = 0; c < 21; c++) {
    const b = Math.floor((c - 2) / 3), inBar = c >= 2 && c < 20 && (c - 2) % 3 < 2 && r >= 7 && r < 17 && 17 - r <= bars[b];
    const line = r >= 19 && r < 26 && r % 2 === 1 && c >= 2 && c < [19, 0, 16, 0, 18, 0, 11][r - 19];
    add((c - 10) * 0.034, (13.5 - r) * 0.034, 0.05, 0.0185, r < 4 ? (r === 2 && c > 1 && c < 13 ? '#ffffff' : '#6f5cf0') : inBar ? '#23b57e' : line ? '#7f93c9' : '#f4f7ff');
  }
  for (let r = 0; r < 28; r++) for (let c = 0; c < 21; c++) if (r < 3 || c > 17) add((c - 10) * 0.034 + 0.09, (13.5 - r) * 0.034 + 0.07, -0.07, 0.0185, r < 3 ? '#4d3fc4' : '#c3cdf0');
  while (s.n < N) add((hash[0][s.n] - 0.5) * 1.1, (hash[1][s.n] - 0.5) * 1.1, -0.2 - 0.2 * hash[2][s.n], 0.005, '#8fc1ff');
});
// Effectcraft-Video: a play button over a three-track timeline.
const timeline = shape((add, s) => {
  for (let i = 0; i < 92; i++) { const a = i / 92 * TAU; add(Math.cos(a) * 0.215, 0.235 + Math.sin(a) * 0.215, 0.08, 0.0105, '#1d1700'); }
  for (let z = 0; z < 2; z++) for (let r = 0; r < 13; r++) for (let c = 0; c < 11; c++) {
    if (Math.abs(r - 6) <= 6 - c * 0.6) add(-0.085 + c * 0.0205, 0.235 + (r - 6) * 0.0185, 0.06 + z * 0.05, 0.0118, '#1d1700');
  }
  const cuts = [[13, 25, 36], [], [8, 9, 21, 22, 38]];
  const inks = ['#2563eb', '#0c8a5f', '#6a3df0'];
  for (let k = 0; k < 3; k++) for (let c = 0; c < 50; c++) for (let r = 0; r < 3; r++) {
    if (cuts[k].includes(c)) continue;
    const wave = k === 1 ? 0.35 + 0.65 * Math.abs(Math.sin(c * 0.9) * Math.cos(c * 0.37)) : 1;
    add((c - 24.5) * 0.0208, -0.13 - k * 0.115 + (r - 1) * 0.0225 * wave, 0.12 - k * 0.12, 0.0112, inks[k]);
  }
  for (let i = 0; i < 26; i++) add(-0.5, -0.045 - i * 0.0155, 0.17, 0.0095, '#ffffff', 1);
  for (let i = 0; i <= 50; i++) add((i - 25) * 0.0208, -0.05, 0.12, i % 10 ? 0.0045 : 0.0095, '#6b5200');
  while (s.n < N) add(0, -0.05, 0.12, 0, '#6b5200');
});
// Captions tab: a speech bubble with a highlighted word.
const bubble = shape((add, s) => {
  for (let z = 0; z < 2; z++) for (let r = 0; r < 15; r++) for (let c = 0; c < 28; c++) {
    const cx = Math.min(c, 27 - c), cy = Math.min(r, 14 - r);
    if (cx + cy < 3 || (z && cx > 0 && cy > 0)) continue;
    const x = rtl < 0 ? 27 - c : c, one = r > 3 && r < 7, two = r > 8 && r < 12;
    const pop = one && x > 16 && x < 24, word = !z && (pop || (one && x > 3 && x < 15) || (two && ((x > 3 && x < 9) || (x > 10 && x < 20))));
    add((c - 13.5) * 0.035, 0.08 + (7 - r) * 0.035, 0.03 - z * 0.05, 0.019, word ? (pop ? '#a884ff' : '#ffffff') : '#1d1700');
  }
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6 - r; c++) add(-0.25 + c * 0.033, -0.2 - r * 0.033, 0.03, 0.019, '#1d1700');
  while (s.n < N) add((hash[0][s.n] - 0.5) * 1.2, (hash[1][s.n] - 0.5) * 0.95, -0.15 - 0.3 * hash[2][s.n], 0.004 + 0.006 * hash[3][s.n], any(['#6a3df0', '#2563eb', '#0c8a5f'], s.n));
});
// Motion graphics tab: big type, sampled below with the closing letter.
const title = shape((add) => { for (let i = 0; i < N; i++) add((hash[0][i] - 0.5) * 0.9, (hash[1][i] - 0.5) * 0.5, 0, 0.012, '#1d1700'); });
// Colour tab: a turning colour wheel.
const hue = (h, sat) => { const f = (n) => { const k = (n + h * 12) % 12, l = 0.56; const v = l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
const wheel = shape((add, s) => {
  for (let k = 0; k < 12; k++) { const r = 0.09 + k * 0.031, n = Math.floor(TAU * r / 0.032); for (let i = 0; i < n; i++) { const a = i / n; add(Math.cos(a * TAU) * r, Math.sin(a * TAU) * r, 0.05 * Math.cos(k / 11 * Math.PI / 2), 0.0172, hue(a, 0.35 + 0.6 * k / 11)); } }
  const left = Math.min(110, N - s.n);
  for (let i = 0; i < left; i++) add(Math.cos(i / left * TAU) * 0.475, Math.sin(i / left * TAU) * 0.475, 0, 0.0145, '#1d1700');
  while (s.n < N) add(0, 0, -0.02, 0, '#1d1700');
});
// Me7war: the month calendar it launched with. Busy days pop forward one after another.
const EVENTS = { 3: '#3f8cff', 6: '#25b37c', 10: '#ff9a1f', 12: '#3f8cff', 17: '#ff4f8b', 18: '#ff4f8b', 22: '#25b37c', 26: '#ff9a1f', 30: '#3f8cff' };
const month = shape((add, s) => {
  const u = 0.034;
  for (let r = 0; r < 26; r++) for (let c = 0; c < 29; c++) {
    const gc = c - 1, gr = r - 7, col = Math.floor(gc / 4), row = Math.floor(gr / 4), cell = gc >= 0 && gc < 27 && gc % 4 < 3 && gr >= 0 && gr < 19 && gr % 4 < 3;
    const day = cell ? row * 7 + col - 1 : 0, real = day > 0 && day < 32, ink = real && EVENTS[day];
    const head = r < 4, name = head && (r === 1 || r === 2) && c > 9 && c < 19, week = r === 5 && gc >= 0 && gc % 4 === 1;
    add((c - 14) * u, (12.5 - r) * u, 0, 0.0186, name ? '#ffffff' : head ? '#ff6fa3' : week ? '#8a78e8' : ink || (real ? '#ddd5ff' : '#ffffff'), ink ? Object.keys(EVENTS).indexOf(String(day)) + 1 : 0);
  }
  for (const c of [6, 11, 17, 22]) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; add((c - 14) * u, 12.5 * u + 0.01 + Math.sin(a) * 0.055, Math.cos(a) * 0.045, 0.0125, '#ffd36b'); }
  for (let i = 0; i < 28; i++) add((i - 13) * u + 0.012, -13.6 * u, -0.05, 0.0186, '#c3b6ff');
  while (s.n < N) add(0, 0, -0.05, 0, '#ffffff');
});
// About: a graduation cap.
const cap = shape((add, s) => {
  for (let l = 0; l < 2; l++) for (let r = 0; r < 17; r++) for (let c = 0; c < 17; c++) {
    const x = (c - 8) * 0.042, z = (r - 8) * 0.042;
    add((x - z) * 0.7071, 0.12 - l * 0.026, (x + z) * 0.7071, 0.0215, r % 16 && c % 16 ? '#138a78' : '#5fd0bd');
  }
  for (let r = 0; r < 5; r++) for (let i = 0; i < 38; i++) { const a = i / 38 * TAU; add(Math.cos(a) * 0.23, 0.07 - r * 0.036, Math.sin(a) * 0.23, 0.019, '#0f6d60'); }
  add(0, 0.155, 0, 0.034, '#c9a7ff');
  for (let i = 0; i < 18; i++) add(i / 17 * 0.44, 0.15, i / 17 * 0.12, 0.012, '#c9a7ff');
  for (let i = 0; i < 14; i++) add(0.445, 0.14 - i * 0.018, 0.122, 0.012, '#c9a7ff');
  while (s.n < N) { const t = rnd(); add(0.445 + (rnd() - 0.5) * 0.05 * (0.5 + t), -0.12 - t * 0.12, 0.122 + (rnd() - 0.5) * 0.05, 0.012, '#a87dff'); }
});
// Contact: the first letter of the name, sampled from the site's own font.
const letter = shape((add) => { for (let i = 0; i < N; i++) add((hash[0][i] - 0.5) * 0.5, (hash[1][i] - 0.5) * 0.5, (hash[2][i] - 0.5) * 0.5, 0.012, any(['#d3bbff', '#ffffff', '#b79bff'], i)); });
const drawText = async (into, text, tall, front, behind) => {
  try { await document.fonts.load('700 200px Alexandria', text); } catch { /* the fallback font still works */ }
  const c = document.createElement('canvas'), w = 760, h = 460;
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = '700 300px Alexandria, "SF Arabic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillText(text, w / 2, 260);
  const d = g.getImageData(0, 0, w, h).data;
  const grid = (step) => { const out = []; for (let y = step / 2, k = 0; y < h; y += step * 0.866, k++) for (let x = (k % 2 ? 1 : 0.5) * step; x < w; x += step) if (d[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) out.push([x, y]); return out; };
  let step = 4, pts = grid(step);
  while (pts.length > N / 2 && step < 40) { step += 0.1; pts = grid(step); }
  if (pts.length < 40) return;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, k = Math.min(tall / (Math.max(...ys) - Math.min(...ys)), 1 / (Math.max(...xs) - Math.min(...xs)));
  for (let i = 0; i < N; i++) {
    const p = pts[i % pts.length], back = i >= pts.length;
    into.pos.set([(p[0] - cx) * k, (cy - p[1]) * k, back ? -0.045 : 0.045], i * 3);
    into.rad[i] = i < pts.length * 2 ? step * k * 0.56 : 0;
    into.col.set(rgb(back ? behind : front), i * 3);
  }
};

/* ---------- WebGL ---------- */
const sky = document.querySelector('.sky');
const canvas = sky.querySelector('canvas');
const open3d = (c) => c.getContext('webgl2', { alpha: true, antialias: true, depth: false, powerPreference: 'high-performance' });
const gl = still ? null : open3d(canvas);
const DEPTH = 1500;
let draw = null, drawRoof = null;
const live = new Float32Array(N * 7); // position, radius and colour of every bead, back to front

const setup = (gl) => {
  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(t);
      gl.shaderSource(s, `#version 300 es\nprecision highp float;\n${src}`); gl.compileShader(s); gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
    return new Proxy({ p }, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k))) });
  };
  const beads = program(`layout(location=0) in vec2 q; layout(location=1) in vec4 b; layout(location=2) in vec3 c;
uniform vec2 view; uniform float lift; out vec2 v; out vec3 col; out float px;
void main(){ float k=${DEPTH}./max(${DEPTH}.-b.z,60.); v=q*1.12; col=c; px=b.w*k; gl_Position=vec4((b.xy*k+v*px-vec2(0.,lift))/view,0.,1.); }`,
  `in vec2 v; in vec3 col; in float px; uniform float dpr; out vec4 o;
void main(){ float d=length(v); float e=1./max(px*dpr,.5); float a=1.-smoothstep(1.-e,1.+e,d); if(a<.004) discard;
vec3 n=vec3(v,sqrt(max(0.,1.-d*d))); vec3 l=normalize(vec3(-.45,.75,.65));
float dif=max(dot(n,l),0.); float sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),28.);
vec3 s=col*(.46+.68*dif)+col*.16*pow(1.-n.z,2.)+vec3(.62)*sp; o=vec4(min(s,1.)*a,a); }`);
  const shell = program(`layout(location=0) in vec3 p; layout(location=1) in vec3 n; uniform mat3 r; uniform vec3 at; uniform float size; uniform vec2 view; uniform float lift; out vec3 nn; out float along;
void main(){ vec3 w=r*(p*size)+at; nn=r*n; along=p.x; float k=${DEPTH}./max(${DEPTH}.-w.z,60.); gl_Position=vec4((w.xy*k-vec2(0.,lift))/view,0.,1.); }`,
  `in vec3 nn; in float along; uniform vec4 tint; uniform vec3 rim; uniform float side; uniform float fade; out vec4 o;
void main(){ vec3 n=normalize(nn)*side; vec3 l=normalize(vec3(-.45,.75,.65)); float f=pow(1.-abs(n.z),2.2);
float dif=max(dot(n,l),0.); float sp=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),42.); float soft=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),6.);
vec3 c=mix(tint.rgb,rim,f*.75)*(.62+.5*dif)+vec3(.12)*soft; float lip=smoothstep(.09,.0,along)*.35;
float a=clamp(mix(tint.a,1.,f*.85)+lip,0.,1.); if(side<0.) a*=.75; a=clamp(a+sp,0.,1.)*fade; o=vec4(min(c*a+vec3(sp)*fade,a),a); }`);

  const bufs = [];
  const buffer = (data, use = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); bufs.push(b); return b; };
  const beadVao = gl.createVertexArray();
  gl.bindVertexArray(beadVao);
  buffer(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const liveBuf = buffer(live, gl.DYNAMIC_DRAW);
  for (const [loc, size] of [[1, 4], [2, 3]]) { gl.enableVertexAttribArray(loc); gl.vertexAttribDivisor(loc, 1); }
  const point = (from) => { gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, from * 28); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 28, from * 28 + 16); };

  // Half a capsule, radius 1, open end at x = 0.
  const prof = [[0, 1, 0], [0.7, 1, 0], [1.415, 1, 0]];
  for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push([1.415 + Math.sin(a), Math.cos(a), Math.sin(a)]); }
  const verts = [], SEG = 56;
  const vert = ([x, r, nx], j) => { const a = j / SEG * TAU, m = Math.sqrt(1 - nx * nx); verts.push(x, r * Math.cos(a), r * Math.sin(a), nx, m * Math.cos(a), m * Math.sin(a)); };
  for (let i = 0; i + 1 < prof.length; i++) for (let j = 0; j < SEG; j++) {
    vert(prof[i], j); vert(prof[i + 1], j); vert(prof[i + 1], j + 1); vert(prof[i], j); vert(prof[i + 1], j + 1); vert(prof[i], j + 1);
  }
  const shellVao = gl.createVertexArray();
  gl.bindVertexArray(shellVao);
  buffer(new Float32Array(verts));
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  const count = verts.length / 6;

  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // tall: height of the window onto the scene. lift: how far its middle sits above the middle of the screen
  return { render(W, tall, lift, dpr, halves, split) {
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const run = (from, n) => { if (n <= 0) return; gl.useProgram(beads.p); gl.uniform2f(beads.view, W / 2, tall / 2); gl.uniform1f(beads.lift, lift); gl.uniform1f(beads.dpr, dpr); gl.bindVertexArray(beadVao); point(from); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    const skin = (front) => {
      gl.useProgram(shell.p); gl.bindVertexArray(shellVao); gl.enable(gl.CULL_FACE); gl.cullFace(front ? gl.BACK : gl.FRONT);
      gl.uniform2f(shell.view, W / 2, tall / 2); gl.uniform1f(shell.lift, lift); gl.uniform1f(shell.side, front ? 1 : -1);
      for (const h of halves) { gl.uniformMatrix3fv(shell.r, false, h.r); gl.uniform3fv(shell.at, h.at); gl.uniform1f(shell.size, h.size); gl.uniform4fv(shell.tint, h.tint); gl.uniform3fv(shell.rim, h.rim); gl.uniform1f(shell.fade, h.fade); gl.drawArrays(gl.TRIANGLES, 0, count); }
      gl.disable(gl.CULL_FACE);
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, liveBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, live);
    if (halves.length) { skin(false); run(0, split); skin(true); run(split, N - split); } else run(0, N);
  } };
};

/* ---------- the story ---------- */
// Column-major 3x3: turn around z, then y, then x.
const turn = (x, y, z) => {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  return [cy * cz, sx * sy * cz + cx * sz, -cx * sy * cz + sx * sz, -cy * sz, -sx * sy * sz + cx * cz, cx * sy * sz + sx * cz, sy, -sx * cy, cx * cy];
};
const mul = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];

// The space a shape needs over all the angles it is seen from, so it can be scaled to fit its place exactly.
const span = (s, poses, extra = 0) => {
  let l = 9, r = -9, b = 9, t = -9;
  for (const m of poses) for (let i = 0; i < N; i++) {
    if (!s.rad[i]) continue;
    const v = mul(m, s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]), k = 1 / (1 - v[2] * 0.22), q = s.rad[i] * k;
    l = Math.min(l, v[0] * k - q); r = Math.max(r, v[0] * k + q); b = Math.min(b, v[1] * k - q); t = Math.max(t, v[1] * k + q);
  }
  t += extra;
  return { cx: (l + r) / 2, cy: (b + t) / 2, w: r - l, h: t - b };
};
const sway = (x, y, by) => [-by, 0, by].map((d) => turn(x, y + d, 0));

const stages = [device.querySelector('.stage'), ...document.querySelectorAll('[data-scene]')];
const copyOf = (s) => ({ pos: s.pos.slice(), rad: s.rad.slice(), col: s.col.slice(), tag: s.tag, who: s.who });
const shapes = [burst, burst, copyOf(classroom), copyOf(timeline), month, cap, letter];
// Tabs reshape the beads of their own section. `base` is how much of the first shape's own movement is left.
const decks = {
  hd: { n: 2, list: [classroom, classroom, grades, report], spans: [], from: null, last0: 0, i: 0, m: 1, base: 1, last: 0, second: 0 },
  fx: { n: 3, list: [timeline, bubble, title, wheel], spans: [], from: null, last0: 0, i: 0, m: 1, base: 1, last: 0, second: 0 },
};
const spans = [];
const measure = () => {
  const room = [...sway(0.5, rtl * 0.42, 0.12), ...sway(0.5, rtl * 0.12, 0.12)];
  const desk = span(classroom, room, 0.03);
  decks.hd.spans = [desk, desk, span(grades, room), span(report, sway(0.08, rtl * 0.2, 0.2))];
  const lean = sway(0.18, rtl * -0.3, 0.18);
  decks.fx.spans = [span(timeline, sway(0.18, rtl * -0.5, 0.18)), span(bubble, lean), span(title, lean), span(wheel, lean)];
  spans[4] = span(month, sway(0.16, rtl * 0.32, 0.16), 0.02);
  spans[5] = span(cap, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => turn(0.42, i / 8 * TAU, 0)));
  spans[6] = span(letter, sway(0.08, 0, 0.5));
};
measure();
// while a tab changes, its place and size glide from the old shape's to the new one's
const spanOf = (d) => { const a = d.spans[d.last0], b = d.spans[d.i], e = ease(d.m); return { cx: mix(a.cx, b.cx, e), cy: mix(a.cy, b.cy, e), w: mix(a.w, b.w, e), h: mix(a.h, b.h, e) }; };
let rush = 0, kick = 0;
const reshape = (d, dt) => {
  const k = 1 - Math.exp(-dt * 5);
  d.base = mix(d.base, d.i === 0 || (d.n === 2 && d.i === 1) ? 1 : 0, k);
  d.second = mix(d.second, d.i === 1 ? 1 : 0, k);
  d.last = mix(d.last, d.i === 3 ? 1 : 0, k);
  if (d.m >= 1) return;
  d.m = Math.min(1, d.m + dt / 1.25);
  const s = shapes[d.n], a = d.from, b = d.list[d.i];
  for (let i = 0; i < N; i++) {
    const e = ease(d.m * 1.55 - hash[3][i] * 0.55), out = Math.sin(e * Math.PI) * 0.34;
    s.rad[i] = mix(a.rad[i], b.rad[i], e);
    for (let q = 0; q < 3; q++) { const j = i * 3 + q; s.pos[j] = mix(a.pos[j], b.pos[j], e) + out * (hash[q][i] - 0.5); s.col[j] = mix(a.col[j], b.col[j], e); }
  }
};
document.addEventListener('tabchange', ({ detail }) => {
  const d = decks[detail.id];
  if (!d || d.i === detail.i) return;
  const s = shapes[d.n];
  d.from = { pos: s.pos.slice(), rad: s.rad.slice(), col: s.col.slice() };
  d.last0 = d.i; d.i = detail.i; d.m = 0; kick = 1;
});
const LAST = stages.length - 1;
let W = 0, H = 0, CH = 0, dpr = 1, T = 0, open = 0, dose = 1, before = 0, clock = 0, first = true;
const pos = new Float32Array(N * 7), depth = new Float32Array(N), order = Array.from({ length: N }, (_, i) => i);

const size = () => {
  const w = root.clientWidth, h = innerHeight;
  if (w === W && Math.abs(h - H) < 130) return; // ignore a phone's toolbar sliding in and out
  W = w; H = h; CH = Math.round(H * 1.3);
  dpr = Math.min(devicePixelRatio || 1, W < 900 ? 1.75 : 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(CH * dpr); canvas.style.height = `${CH}px`;
  barH = bar.offsetHeight; roof.width = canvas.width; roof.height = Math.round(barH * dpr);
  fit(W, H);
};

const story = (y, dt) => {
  const box = stages.map((s) => { const r = s.getBoundingClientRect(); return { x: r.left + r.width / 2 - W / 2, y: H / 2 - r.top - r.height / 2, mid: r.top + r.height / 2 + y, w: r.width, h: r.height, s: Math.min(r.width, r.height) }; });
  // each scene: the scroll position where it is centred (a), and where it is let go (b)
  const when = stages.map((s, n) => { const w = actOf.get(s.closest('.hold')); if (w && w.on) return { a: w.top, b: w.top + w.travel, len: w.travel }; const a = box[n].mid - H * 0.52; return { a, b: a + H * 0.22, len: H * 0.22 }; });
  // the capsule never rides up with the phone: once it reaches this height on the screen it stays there
  const keep = Math.min(0.37 * H, box[0].mid);
  let goal = 0;
  for (let i = 0; i < LAST; i++) {
    const next = when[i + 1];
    if (!i) { goal += clamp((y - (box[0].mid - keep)) / Math.max(0.2 * H, next.a - (box[0].mid - keep))); continue; }
    // let go, stream down the margins, then gather only once the next scene is in the middle
    const t0 = when[i].b - 0.06 * H, t1 = t0 + 0.42 * H, t2 = Math.max(t1, next.a - 0.1 * H), t3 = Math.max(t2 + 0.1 * H, next.a + 0.38 * next.len);
    goal += y < t0 ? 0 : y < t1 ? 0.3 * (y - t0) / (t1 - t0) : y < t2 ? 0.3 + 0.38 * (y - t1) / (t2 - t1) : Math.min(1, 0.68 + 0.32 * (y - t2) / (t3 - t2));
  }
  const wide = clamp((y - when[1].a - 0.05 * when[1].len) / (0.38 * when[1].len));
  const k = first ? 1 : 1 - Math.exp(-dt * 7);
  T = mix(T, goal, k);
  open = mix(open, wide, k);
  dose = mix(dose, device.dataset.state === 'taken' && goal < 0.25 ? 0 : 1, 1 - Math.exp(-dt * 5));

  const { hd, fx } = decks;
  reshape(hd, dt); reshape(fx, dt);
  kick *= Math.exp(-dt * 2.2); rush += kick * dt * 0.9;
  const twirl = (d) => rtl * (1 - ease(d.m)) * 1.5;

  const seg = Math.min(Math.floor(T), LAST - 1), raw = T - seg, t = clock;
  const talk = device.dataset.state === 'talking' ? Math.sin(t * 7) * 0.05 : 0;

  // capsule
  const fly = ease(T), A = box[0], B = box[1];
  const spread = Math.min(B.w, B.h, W * 0.86), R = mix(A.w * 0.118 * (1 + talk) * dose, spread * 0.125, fly);
  const C = [mix(A.x, B.x, fly), mix(Math.min(A.y, H / 2 - keep), B.y + Math.max(0, when[1].a - y), fly), Math.sin(fly * Math.PI) * 200];
  const o = ease(open), gone = ease((T - 1) / 0.3);
  const spin = turn(0.25 * Math.sin(t * 0.8) + ty * 0.6, 0.35 * Math.sin(t * 0.6) + tx * 0.8 + fly * TAU * rtl, mix(0.06 * Math.sin(t), 0.55 * rtl, fly) + fly * TAU * rtl + (1 - dose) * 5);
  const halves = [];
  if (T < 1.3 && R > 0.5) for (const h of [1, -1]) {
    const tilt = turn(0, 0, h * o * 0.35), out = h * (o * 1.5 + gone * 2.5) * R, r = [];
    // the second half is the same mesh, turned around
    for (let c = 0; c < 3; c++) { const f = c === 1 ? 1 : h; r.push(...mul(spin, tilt[c * 3] * f, tilt[c * 3 + 1] * f, tilt[c * 3 + 2] * f)); }
    const d = mul(spin, out, h * o * 0.25 * R, 0);
    halves.push({ r, at: [C[0] + d[0], C[1] + d[1], C[2] + d[2]], size: R * (h > 0 ? 1.02 : 0.98) * (1 - gone * 0.6), fade: 1 - gone, tint: h > 0 ? [0.72, 0.52, 1, 0.92] : [0.96, 0.96, 1, 0.3], rim: h > 0 ? [0.47, 0.22, 0.92] : [0.66, 0.66, 0.84] });
  }

  // where bead i sits in scene n
  const pose = { 2: turn(0.5 - 0.42 * hd.last + ty * 0.3, rtl * (0.42 - 0.3 * ease((T - 1.6) / 0.8)) + 0.12 * Math.sin(t * 0.35) + tx * 0.5 + twirl(hd), 0), 3: turn(0.18 + ty * 0.3, rtl * -0.5 * mix(0.6, 1, fx.base) + 0.18 * Math.sin(t * 0.45) + tx * 0.6 + twirl(fx), 0), 4: turn(0.16 + ty * 0.3, rtl * 0.32 + 0.16 * Math.sin(t * 0.5) + tx * 0.5, 0), 5: turn(0.42 + ty * 0.3, t * 0.35 + (T - 5) * 2, 0.08 * Math.sin(t * 0.6)), 6: turn(0.08 + ty * 0.4, 0.5 * Math.sin(t * 0.5) + tx * 0.8, 0) };
  spans[2] = spanOf(hd); spans[3] = spanOf(fx);
  // scale and centre each shape so that it fills its place and never spills out of it
  const place = box.map((b, n) => { const p = spans[n]; if (!p) return null; const S = 0.95 * Math.min(Math.min(b.w, W * 0.88) / p.w, b.h / p.h); return { S, x: b.x - p.cx * S, y: b.y - p.cy * S }; });
  const sit = (n, i, out) => {
    const s = shapes[n], j = i * 3;
    let x = s.pos[j], yy = s.pos[j + 1], z = s.pos[j + 2], r = s.rad[i];
    if (n < 2) {
      // inside the closed capsule, then drifting out as it opens
      const a = hash[0][i] * TAU, q = Math.sqrt(hash[1][i]) * 0.84, lx = (hash[2][i] * 2 - 1) * 2.05, tight = Math.sqrt(1 - Math.max(0, Math.abs(lx) - 1.415) ** 2 * 1.05);
      const e = ease(o * 1.5 - hash[3][i] * 0.5), w = 1 + 0.05 * Math.sin(t * 0.9 + hash[4][i] * TAU);
      const v = mul(spin, mix(lx * R, x * spread * 0.86 * w, e), mix(Math.cos(a) * q * tight * R, yy * spread * 0.86 * w, e), mix(Math.sin(a) * q * tight * R, z * spread * 0.86 * w, e));
      out[0] = C[0] + v[0]; out[1] = C[1] + v[1]; out[2] = C[2] + v[2]; out[3] = mix(R * 0.088, r * spread, e);
      return;
    }
    const at = place[n], S = at.S;
    if (n === 2 && s.tag[i]) { const id = Math.floor(s.tag[i]), up = Math.max(hd.second, ease(Math.sin(t * 0.7 + id * 2.4) * 3 - 1.9)); yy += (up * 0.075 - (1 - up) * 0.02) * hd.base; r *= mix(1, up, hd.base); }
    // Live lesson: a wave runs through the class
    if (n === 2 && s.who[i]) yy += hd.second * hd.base * 0.075 * Math.max(0, Math.sin(t * 3.4 - ((s.who[i] - 1) % 5) * 0.8 - Math.floor((s.who[i] - 1) / 5) * 0.35)) ** 2;
    if (n === 3 && s.tag[i]) x += (0.5 + 0.5 * Math.sin(t * 0.55 - 1.2)) * fx.base;
    if (n === 3 && fx.last > 0.001) { const w = t * 0.6 * fx.last, c = Math.cos(w), d = Math.sin(w), o = x; x = o * c - yy * d; yy = o * d + yy * c; }
    if (n === 4 && s.tag[i]) z += 0.075 * Math.max(0, Math.sin(t * 1.5 - s.tag[i] * 0.75)) ** 2;
    const v = mul(pose[n], x * S, yy * S, z * S);
    out[0] = at.x + v[0]; out[1] = at.y + v[1]; out[2] = v[2]; out[3] = r * S;
  };

  const p0 = [0, 0, 0, 0], p1 = [0, 0, 0, 0], ca = shapes[seg].col, cb = shapes[seg + 1].col;
  const edge = Math.max((W - 1240) / 2, W * 0.05, 20), small = W < 900;
  for (let i = 0; i < N; i++) {
    const j = i * 7, m = i * 3, late = hash[3][i] * 0.5;
    let c = 0;
    if (seg === 0) sit(0, i, p0);
    else {
      const w1 = ease((raw / 0.3 - late) / 0.5), w2 = ease(((raw - 0.68) / 0.32 - late) / 0.5);
      if (w1 < 1) sit(seg, i, p0);
      if (w1 > 0 && w2 < 1) {
        // between scenes the beads stream down the margins, clear of the text
        const side = hash[0][i] < 0.5 ? -1 : 1, fall = (hash[1][i] + (y / H) * (0.25 + 0.3 * hash[2][i]) + t * 0.015 + rush) % 1;
        const fz = -160 * hash[2][i], f = [side * (W / 2 - edge * (0.04 + 0.78 * hash[4][i])) * (1 - fz / DEPTH), (fall - 0.5) * H * 1.3, fz, (small ? (i % 3 ? 0 : 2.6) : 2.2 + 5 * hash[2][i] ** 3) * (1 + kick)];
        for (let q = 0; q < 4; q++) p0[q] = w1 < 1 ? mix(p0[q], f[q], w1) : f[q];
        p0[2] += Math.sin(w1 * Math.PI) * 260 * hash[4][i];
        if (w1 < 1 && (small || side * box[seg].x < 0)) p0[3] *= 1 - 0.6 * Math.sin(w1 * Math.PI);
      }
      if (w2 > 0) { sit(seg + 1, i, p1); for (let q = 0; q < 4; q++) p0[q] = mix(p0[q], p1[q], w2); p0[2] += Math.sin(w2 * Math.PI) * 260 * hash[2][i]; if (small || (hash[0][i] - 0.5) * box[seg + 1].x < 0) p0[3] *= 1 - 0.6 * Math.sin(w2 * Math.PI); }
      c = clamp(raw * 2 - 0.5);
    }
    pos.set(p0, j); depth[i] = p0[2];
    for (let q = 0; q < 3; q++) pos[j + 4 + q] = mix(ca[m + q], cb[m + q], c);
  }
  order.sort((a, b) => depth[a] - depth[b]);
  let split = 0;
  const face = C[2] + R;
  for (let i = 0; i < N; i++) { const j = order[i] * 7; if (depth[order[i]] < face) split = i + 1; for (let q = 0; q < 7; q++) live[i * 7 + q] = pos[j + q]; }
  canvas.style.transform = `translate3d(0,${y - (CH - H) / 2}px,0)`;
  draw.render(W, CH, 0, dpr, halves, split);
  // the same beads again inside the top bar, behind its links, so they carry on to the top of the screen
  if (drawRoof) drawRoof.render(W, barH, (H - barH) / 2, dpr, halves, split);
};

const frame = (now) => {
  const dt = Math.min(0.05, (now - before) / 1000 || 0.016), y = scrollY;
  before = now;
  if (!still) clock += dt;
  size();
  // read the page first, write to it afterwards
  readActs(y);
  for (const b of bands) b.at = b.el.getBoundingClientRect().top;
  const k = first ? 1 : 1 - Math.exp(-dt * 8);
  tx = mix(tx, px, k); ty = mix(ty, py, k);
  heroP = mix(heroP, clamp(y / hero.offsetHeight), k);
  dress();
  if (draw) story(y, dt);
  for (const a of acts) {
    if (!a.on || !a.stage) continue;
    const w = Math.round(ease(((y - a.top) / a.travel - WORDS[0]) / (WORDS[1] - WORDS[0])) * 500) / 500;
    if (w !== a.w) { a.el.style.setProperty('--w', w); a.w = w; }
  }
  if (!still) movers.forEach((m) => {
    m.p = mix(m.p, clamp((through(actOf.get(m.el), y, H) - m.from) / (m.to - m.from)), k);
    const q = Math.round((1 - m.p) * 1000) / 1000;
    if (q !== m.set) { m.el.style.setProperty('--q', q); m.set = q; }
  });
  if (!still && heroP < 1) device.style.transform = `perspective(1500px) translateY(${heroP * -30}px) rotateX(${5 - ty * 10 + heroP * 26}deg) rotateY(${rtl * (-15 + heroP * 52) + tx * 14}deg)`;
  first = false;
  if (!still) requestAnimationFrame(frame);
};

if (gl) {
  try {
    draw = setup(gl);
    const top = open3d(roof);
    if (top) drawRoof = setup(top);
    Promise.all([drawText(letter, 'م', 0.92, '#e4d6ff', '#8f66f0'), drawText(title, rtl < 0 ? 'أبج' : 'Abc', 0.6, '#1d1700', '#6a3df0')]).then(measure); } catch (e) { console.warn(e); }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); draw = null; });
  canvas.addEventListener('webglcontextrestored', () => { draw = setup(gl); });
  roof.addEventListener('webglcontextlost', (e) => { e.preventDefault(); drawRoof = null; });
  roof.addEventListener('webglcontextrestored', () => { drawRoof = setup(open3d(roof)); });
}
if (!draw) { still = true; root.classList.remove('fx'); }
size();
// the held scenes make the page longer, so go to the linked section again
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
document.fonts.ready.then(() => fit(W, H));
requestAnimationFrame(frame);
if (still) for (const e of ['scroll', 'resize']) addEventListener(e, () => requestAnimationFrame(frame), { passive: true });
}
