{
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lang = document.documentElement.lang;

// The Dawaee call: ringing, talking, then taken, missed or snoozed.
const call = document.getElementById('call');
const timer = call.querySelector('.timer');
const live = call.querySelector('[role=status]');
let tick;
const voice = () => speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
const speak = () => {
  if (!('speechSynthesis' in window)) return;
  const v = voice();
  if (lang === 'ar' && !v) return; // no Arabic voice on this device: the caption is enough
  const u = new SpeechSynthesisUtterance(call.dataset.speech);
  u.lang = v ? v.lang : lang;
  if (v) u.voice = v;
  u.rate = 0.95;
  speechSynthesis.speak(u);
};
if ('speechSynthesis' in window) speechSynthesis.getVoices(); // starts loading the list
const go = (state) => {
  clearInterval(tick);
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  call.dataset.state = state;
  const view = call.querySelector(`[data-show=${state}]`);
  if (state === 'talking') {
    let s = 0;
    timer.textContent = '0:00';
    tick = setInterval(() => { s += 1; timer.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
    speak();
  }
  live.textContent = state === 'ringing' ? '' : [...view.querySelectorAll('strong,p:not(.timer)')].map((e) => e.textContent).join('. ');
  view.querySelector(state === 'ringing' ? '.yes' : 'button').focus({ preventScroll: true });
};
call.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
addEventListener('pagehide', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); });

// Tabs. Without this script every panel simply shows.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const flow = document.dir === 'rtl' ? -1 : 1;
const SOFT = 'cubic-bezier(.2,.8,.2,1)', TURN = 'cubic-bezier(.65,0,.2,1)';
const play = (el, frames, duration, delay = 0, easing = SOFT) => el && el.animate(frames, { duration, delay, easing, fill: 'backwards' });

// The laptop screen turns like a cube: the old page leaves on one face, the new one arrives on the next.
const turnScreen = async (old, now, dir) => {
  const img = now.querySelector('.view img'), was = old.querySelector('.view img:not(.gone)'), view = now.querySelector('.view');
  const ghost = was.cloneNode();
  ghost.className = 'gone'; ghost.alt = ''; ghost.loading = 'eager';
  view.append(ghost);
  if (!img.complete) await Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 700))]);
  if (now.hidden) { ghost.remove(); return; }
  const half = view.clientWidth / 2, face = (deg) => ({ transform: `translateZ(${-half}px) rotateY(${deg}deg) translateZ(${half}px)` });
  const deep = (deg) => ({ transform: `translateZ(${-half * 1.5}px) rotateY(${deg}deg) translateZ(${half}px)`, offset: 0.5 });
  play(img, [face(90 * dir), deep(45 * dir), face(0)], 900, 0, TURN);
  play(ghost, [face(0), deep(-45 * dir), face(-90 * dir)], 900, 0, TURN).onfinish = () => ghost.remove();
  play(now.querySelector('.lid'), [{ rotate: 'x 0deg' }, { rotate: 'x -11deg', offset: 0.35 }, { rotate: 'x 3deg', offset: 0.75 }, { rotate: 'x 0deg' }], 1000, 0, 'ease-in-out');
  play(now.querySelector('figcaption'), [{ opacity: 0, transform: `translateX(${60 * dir}px)` }, { opacity: 1, transform: 'none' }], 600, 300);
};
// The editor rebuilds itself: the clip flips over and the blocks drop onto the timeline.
const rebuild = (now, dir) => {
  play(now.querySelector('.frame'), [{ rotate: `y ${100 * dir}deg` }, { rotate: 'y 0deg' }], 800);
  play(now.querySelector('.ask'), [{ opacity: 0, translate: `${70 * dir}px 0` }, { opacity: 1, translate: '0 0' }], 600, 100);
  now.querySelectorAll('.lane i').forEach((c, n) => play(c, [{ opacity: 0, transform: 'perspective(500px) translateY(-70px) rotateX(75deg)' }, { opacity: 1, transform: 'none' }], 620, 180 + n * 90, 'cubic-bezier(.3,1.4,.5,1)'));
};

for (const box of $$('[data-tabs]')) {
  const tabs = $$('[role=tab]', box), panels = $$('[role=tabpanel]', box), list = box.querySelector('[role=tablist]'), glide = box.querySelector('.glide');
  let at = 0;
  const slide = () => { const t = tabs[at]; glide.style.cssText = `width:${t.offsetWidth}px;height:${t.offsetHeight}px;transform:translate(${t.offsetLeft}px,${t.offsetTop}px)`; };
  const pick = (i, focus) => {
    const old = at, dir = (i > old ? 1 : -1) * flow;
    at = i;
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; panels[n].hidden = n !== i; });
    if (focus) tabs[i].focus();
    slide();
    if (i === old) return;
    list.classList.add('moved');
    document.dispatchEvent(new CustomEvent('tabchange', { detail: { id: tabs[i].id.split('-')[0], i } }));
    if (calm) { play(panels[i], [{ opacity: 0 }, { opacity: 1 }], 220); return; }
    $$('.gone', box).forEach((g) => g.remove());
    box.getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSAnimation) && !(a instanceof CSSTransition)) a.cancel(); });
    if (panels[i].querySelector('.view')) turnScreen(panels[old], panels[i], dir); else rebuild(panels[i], dir);
  };
  list.classList.add('glides');
  pick(0);
  new ResizeObserver(slide).observe(list);
  // fetch the other pages as soon as the section is near, so a switch never shows a blank screen
  new IntersectionObserver((seen, io) => { if (seen.some((e) => e.isIntersecting)) { io.disconnect(); $$('img', box).forEach((im) => { im.loading = 'eager'; }); } }, { rootMargin: '300px' }).observe(list);
  tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement), n = tabs.length;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const to = step ? (i + step * flow + n) % n : { Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); pick(to, true); }
  });
}

// Copy the install commands.
const copy = document.querySelector('.copy');
const label = copy.textContent;
copy.addEventListener('click', async () => {
  const code = document.querySelector('.code code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = copy.dataset.done;
    setTimeout(() => { copy.textContent = label; }, 2000);
  } catch { getSelection().selectAllChildren(code); }
});
}
