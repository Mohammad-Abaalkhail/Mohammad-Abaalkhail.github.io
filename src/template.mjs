import { links } from './content.mjs';

const icon = {
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.200.2 2.500.6 3.600.1.4 0 .8-.2 1z"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" d="m5 12.500 4.500 4.500L19 7.500"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/></g></svg>',
  arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>',
};

const pill = `<svg class="pill" viewBox="0 0 200 120" aria-hidden="true">
<defs><linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfd3e2"/></linearGradient>
<linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7a5ff"/><stop offset="1" stop-color="#7a3ff0"/></linearGradient>
<clipPath id="pc"><rect x="30" y="26" width="140" height="58" rx="29"/></clipPath></defs>
<ellipse cx="100" cy="104" rx="58" ry="7" fill="#7a3ff0" opacity=".35"/>
<g clip-path="url(#pc)"><path fill="url(#pw)" d="M30 26h70v58H30z"/><path fill="url(#pl)" d="M100 26h70v58h-70z"/>
<g fill="#4a4f63"><circle cx="52" cy="46" r="6"/><circle cx="68" cy="60" r="6.500"/><circle cx="50" cy="66" r="5.500"/><circle cx="72" cy="42" r="5"/><circle cx="86" cy="52" r="5.500"/><circle cx="84" cy="70" r="5"/></g>
<path fill="#fff" opacity=".5" d="M48 32h104a10 10 0 0 1 8 5H40a10 10 0 0 1 8-5z"/></g></svg>`;

// Kuwait Towers at dusk: the sample clip inside the plugin illustration.
const scene = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b6cb7"/><stop offset="1" stop-color="#f3b9a0"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b86b8"/><stop offset="1" stop-color="#23466f"/></linearGradient>
<linearGradient id="ball" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ee0e6"/><stop offset="1" stop-color="#1d6f8c"/></linearGradient>
<symbol id="towers" viewBox="0 0 180 320"><path fill="url(#sky)" d="M0 0h180v240H0z"/><circle cx="142" cy="196" r="17" fill="#ffe3b8"/>
<path fill="url(#sea)" d="M0 232h180v88H0z"/><path fill="#ffe3b8" opacity=".5" d="M126 240h34v3h-34zM132 249h24v3h-24zM137 258h14v3h-14z"/>
<path fill="#e9e4dc" d="M76 262 81 40l2-26 2 26 5 222z"/><path fill="#b9b2a8" d="M83 14l2 26 5 222h-7z"/>
<circle cx="83" cy="138" r="25" fill="url(#ball)"/><circle cx="83" cy="84" r="14" fill="url(#ball)"/>
<path fill="none" stroke="#fff" stroke-opacity=".35" d="M59 132q24 9 48 0M61 146q22 8 44 0M70 82q13 5 26 0"/>
<path fill="#e9e4dc" d="m33 262 4-166 2-20 2 20 4 166z"/><path fill="#b9b2a8" d="m39 76 2 20 4 166h-6z"/><circle cx="39" cy="156" r="20" fill="url(#ball)"/>
<path fill="none" stroke="#fff" stroke-opacity=".35" d="M20 152q19 7 38 0"/>
<path fill="#e9e4dc" d="m113 262 3-150 1-16 1 16 3 150z"/><path fill="#1c3b45" d="M0 262q50-9 100-4t80-1v63H0z"/></symbol></defs></svg>`;

const ext = (href, t, cls, label) =>
  `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}<span class="sr"> (${t.newTab})</span></a>`;

const stage = (name) => `<div class="stage3d" data-scene="${name}" aria-hidden="true"></div>`;

// An act holds its content in the middle of the screen while scrolling plays it.
// travel: how much scrolling it lasts. fx: which part of that turns the 3D pieces.
const act = (html, travel, fx = '') => `<div class="hold" style="--travel:${travel}svh"${fx ? ` data-fx="${fx}"` : ''}><div class="pin">${html}</div></div>`;

const head = (t, p, extra = '') => `<div class="intro">
<p class="status">${p.status}</p>
<h3>${p.name}${p.alt ? ` <span class="alt" lang="${t.lang === 'en' ? 'ar' : 'en'}">${p.alt}</span>` : ''}</h3>
<p class="lede">${p.text}</p>${extra}</div>`;

const tabs = (id, label, intro, items, panel) => `<div class="tabs" data-tabs>
${act(intro, 135)}
<div class="tablist" role="tablist" aria-label="${label}"><i class="glide" aria-hidden="true"></i>${items.map((x, i) =>
  `<button type="button" role="tab" id="${id}-t-${x[0]}" aria-controls="${id}-p-${x[0]}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${x[1]}</button>`).join('')}</div>
${act(`<div class="panels">${items.map((x, i) => `<div class="panel" role="tabpanel" id="${id}-p-${x[0]}" aria-labelledby="${id}-t-${x[0]}"${i ? ' data-later' : ''}>${panel(x, i)}</div>`).join('\n')}</div>`, 100, '0.06 0.62')}</div>`;

const call = (t) => {
  const c = t.call;
  const end = (state, ic, title, note) => `<div class="end" data-show="${state}"><span class="badge ${state}">${ic}</span><strong>${title}</strong><p>${note}</p><button type="button" class="soft" data-go="ringing">${c.again}</button></div>`;
  return `<div class="device" id="call" data-state="ringing" role="group" aria-label="${c.label}" data-speech="${c.speech}">
${[1, 2, 3, 4, 5, 6, 7].map((n) => `<i class="slab" style="--n:${n}"></i>`).join('')}
<div class="screen">
<div class="bar" aria-hidden="true"><span>9:41</span><i></i></div>
<p class="chip">${icon.phone}${c.chip}</p>
<p class="med">${c.med}</p><p class="dose">${c.dose}</p>
<div class="stage"><span class="ring"></span><span class="ring"></span><span class="ring"></span>${pill}</div>
<div class="act" data-show="ringing">
<p class="small">${c.incoming}</p>
<button type="button" class="soft" data-go="snoozed">${icon.clock}${c.snooze}</button>
<div class="pair"><button type="button" class="round yes" data-go="talking"><span>${icon.phone}</span>${c.answer}</button>
<button type="button" class="round no" data-go="missed"><span>${icon.phone}</span>${c.decline}</button></div></div>
<div class="act" data-show="talking"><p class="small timer" dir="ltr">0:00</p><p class="caption">${c.caption}</p>
<button type="button" class="solid" data-go="taken">${icon.check}${c.take}</button></div>
${end('taken', icon.check, c.taken, c.takenNote)}${end('missed', icon.phone, c.missed, c.missedNote)}${end('snoozed', icon.clock, c.snoozed, c.snoozedNote)}
<p class="sr" role="status"></p>
</div></div>`;
};

// [start %, width %, label]
const plan = (p) => ({
  edit: [['video', [[0, 22, `${p.clip} 1`], [22.5, 20, `${p.clip} 2`], [43, 23, `${p.clip} 3`], [66.500, 33.500, `${p.clip} 4`]]], ['music', [[0, 100, p.beat]]]],
  captions: [['video', [[0, 58, `${p.clip} 1`], [58.500, 41.500, `${p.clip} 2`]]], ['captions', [[2, 28, 'مساء الخير'], [31, 27, 'من الكويت'], [60, 38, 'وهذي أبراجها']]]],
  motion: [['video', [[0, 100, `${p.clip} 1`]]], ['titles', [[12, 46, p.lower]]]],
  color: [['video', [[0, 48, `${p.clip} 1`], [48.500, 51.500, `${p.clip} 2`]]], ['color', [[0, 100, p.warm]]]],
});

const overlay = {
  edit: '<span class="cut"></span>',
  captions: '<b class="cap" lang="ar" dir="rtl">مساء الخير <em>من الكويت</em></b>',
  motion: '<b class="lower"></b>',
  color: '<span class="warm"></span>',
};

const editor = (t) => {
  const p = t.plugin, pl = plan(p);
  return tabs('fx', p.tabsLabel, `<div class="open">${head(t, p)}${stage('effectcraft')}</div>`, p.tabs, ([k, , ask]) => `<div class="editor">
<div class="frame ${k}"><svg viewBox="0 0 180 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#towers"/></svg>${k === 'motion' ? `<b class="lower">${t.lang === 'ar' ? 'سارة أحمد' : 'Sara Ahmed'}</b>` : overlay[k]}</div>
<div class="desk"><p class="ask"><span>${p.you}</span>${ask}</p>
<div class="tracks" dir="ltr"><div class="ruler" aria-hidden="true"><span>0:00</span><span>0:10</span><span>0:20</span><span>0:30</span></div>${pl[k].map(([tr, clips]) => `<div class="track"><span dir="${t.dir}">${p.tracks[tr]}</span><div class="lane ${tr}">${clips.map(([s, w, l]) => `<i style="left:${s}%;width:${w}%"><span dir="auto">${l}</span></i>`).join('')}</div></div>`).join('')}<span class="playhead" aria-hidden="true"><i></i></span></div></div></div>`);
};

export const headTags = (t, css, { title = t.title, noindex = false } = {}) => {
  const url = links.site + t.path;
  const person = { '@type': 'Person', '@id': `${links.site}/#person`, name: 'Mohammad Ahmad Abaalkhail', alternateName: ['محمد أحمد أباالخيل', 'Mohammad Abaalkhail'], url: `${links.site}/`, jobTitle: t.jobTitle, address: { '@type': 'PostalAddress', addressCountry: 'KW' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'Public Authority for Applied Education and Training (PAAET)' }, sameAs: [links.linkedin, links.github, links.all] };
  const graph = { '@context': 'https://schema.org', '@graph': [person,
    { '@type': 'ProfilePage', url, inLanguage: t.lang, name: t.title, mainEntity: { '@id': person['@id'] } },
    { '@type': 'MobileApplication', name: 'Dawaee', alternateName: 'دوائي', operatingSystem: 'iOS 17.0 or later', applicationCategory: 'MedicalApplication', url: links.dawaee, datePublished: '2026-12-01', inLanguage: ['ar', 'en'], offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, author: { '@id': person['@id'] } }] };
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${t.description}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${links.site}/">
<link rel="alternate" hreflang="ar" href="${links.site}/ar/">
<link rel="alternate" hreflang="x-default" href="${links.site}/">`}
<meta name="theme-color" content="#07463e">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/assets/img/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="/assets/img/favicon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Mohammad Ahmad Abaalkhail">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.description}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:image" content="${links.site}/assets/img/og-${t.lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
${(t.lang === 'ar' ? ['arabic-400', 'arabic-700'] : ['latin-400', 'latin-700']).map((f) => `<link rel="preload" href="/assets/fonts/alexandria-${f}-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
<style>${css}</style>${noindex ? '' : `
<script type="application/ld+json">${JSON.stringify(graph)}</script>`}`;
};

export const page = (t, css, js, version) => {
  const { hero: h, dawaee: d, hader: hd, plugin: p, me7war: m, about: a, contact: c } = t;
  return `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
${headTags(t, css)}
<script>try{matchMedia("(prefers-reduced-motion: reduce)").matches||document.createElement("canvas").getContext("webgl2")&&document.documentElement.classList.add("fx")}catch(e){}</script>
<script defer src="/assets/scene.js?v=${version}"></script>
</head>
<body id="top">
<div class="sky" aria-hidden="true"><canvas></canvas></div>
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><canvas class="roof" aria-hidden="true"></canvas><div class="wrap">
<a class="mark" href="#top" aria-label="${t.top}"><i></i></a>
<nav aria-label="${t.nav.label}"><a href="#projects">${t.nav.projects}</a><a href="#about">${t.nav.about}</a><a href="#contact">${t.nav.contact}</a></nav>
<a class="lang" href="${t.other.href}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a>
</div></header>

<main id="main">
<section class="hero"><div class="wrap">
<div class="who">
<h1><span>${h.name[0]}</span> <span>${h.name[1]}</span></h1>
<p class="role">${h.role}</p>
<p class="lede">${h.text}</p>
<p class="cta">${ext(links.dawaee, t, 'btn light', h.cta)}<a class="btn ghost" href="#projects">${h.more}</a></p>
</div>
<div class="demo">${call(t)}<p class="note">${h.note}</p></div>
</div></section>

<div id="projects">
<h2 class="sr">${t.nav.projects}</h2>
<section class="band dawaee" id="dawaee"><div class="wrap">
${act(`<div class="open"><div>${head(t, d)}
<div class="side"><img class="appicon" src="/assets/img/icon-dawaee.webp" width="88" height="88" alt="" loading="lazy">${ext(links.dawaee, t, 'btn dark', d.cta)}<p class="spec">${d.spec}</p></div></div>${stage('dawaee')}</div>`, 140)}
${act(`<ul class="rail" tabindex="0" aria-label="${d.railLabel}">${d.shots.map(([k, cap, alt], i) => `<li style="--i:${i}"><img src="/assets/img/dawaee-${k}-${t.lang}-280.webp" srcset="/assets/img/dawaee-${k}-${t.lang}-280.webp 280w, /assets/img/dawaee-${k}-${t.lang}-560.webp 560w" sizes="(min-width:900px) 18vw, 220px" width="280" height="595" alt="${alt}" loading="lazy" decoding="async"><span>${cap}</span></li>`).join('')}</ul>`, 85, '0 0.62')}
<dl class="facts">${d.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p class="fine">${d.fine}</p>
</div></section>

<section class="band hader" id="hader"><div class="wrap">
${tabs('hd', hd.tabsLabel, `<div class="open flip">${head(t, hd)}${stage('hader')}</div>`, hd.tabs, ([k, , cap, alt]) => `<figure><div class="laptop"><div class="lid"><div class="view"><img src="/assets/img/hader-${k}-1600.webp" srcset="/assets/img/hader-${k}-800.webp 800w, /assets/img/hader-${k}-1600.webp 1600w" sizes="(min-width:1240px) 980px, 78vw" width="1600" height="1000" alt="${alt}" loading="lazy" decoding="async"></div><i class="cover"></i></div><i class="deck"></i></div><figcaption>${cap}</figcaption></figure>`)}
<p class="fine">${hd.fine}</p>
</div></section>

<section class="band plugin" id="effectcraft-video"><div class="wrap">
${scene}${editor(t)}
<div class="under"><div class="code"><p id="inst">${p.install}</p><pre dir="ltr" tabindex="0" aria-labelledby="inst"><code>claude plugin marketplace add Mohammad-Abaalkhail/effectcraft-video
claude plugin install effectcraft-video@effectcraft-video</code></pre><button type="button" class="copy" data-done="${p.copied}">${p.copy}</button></div>
<p class="cta">${ext(links.plugin, t, 'btn dark', p.cta)}${ext(links.agensi, t, 'btn line', p.cta2)}</p></div>
<p class="fine">${p.fine}</p>
</div></section>

<section class="band me7war" id="me7war"><div class="wrap">${act(`<div class="open flip">${head(t, m)}${stage('me7war')}</div>`, 135)}
${act(`<ul class="fan" tabindex="0" aria-label="${m.railLabel}">${m.shots.map(([k, alt], i) => `<li style="--i:${i}"><img src="/assets/img/me7war-${k}.webp" width="400" height="869" alt="${alt}" loading="lazy" decoding="async"></li>`).join('')}</ul>`, 90, '0.02 0.6')}
</div></section>
</div>

<section class="band about" id="about"><div class="wrap">
${act(`<div class="open"><div><h2>${a.title}</h2><p class="lede">${a.text}</p>
<p class="gpa"><b dir="ltr">${a.gpa}</b><span>${a.of}</span><small>${a.gpaNote}</small></p></div>${stage('about')}</div>`, 135)}
<div class="cols">${a.lists.map(([k, v]) => `<div><h3>${k}</h3><ul>${v.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('')}<div class="vy"><h3>${a.vyouth[0]}</h3><p>${a.vyouth[1]}</p></div></div>
<h3 class="yt">${a.yearTitle}</h3>
<ol class="year">${a.year.map(([k, v]) => `<li><b>${k}</b>${v}</li>`).join('')}</ol>
</div></section>
</main>

<footer class="band contact" id="contact"><div class="wrap">
${act(`<div class="open"><div><h2>${c.title}</h2><p class="lede">${c.text}</p>
<ul class="rows">${c.rows.map(([k, n, s]) => `<li><a href="${links[k]}" target="_blank" rel="noopener"><strong>${n}</strong><span>${s}</span>${icon.arrow}<span class="sr"> (${t.newTab})</span></a></li>`).join('')}</ul></div>${stage('contact')}</div>`, 120)}
<p class="sign"><span>${t.footer}</span><a href="#top">${t.top}</a></p>
</div></footer>
<script>${js}</script>
</body>
</html>
`;
};

export const notFound = (en, ar, css) => `<!DOCTYPE html>
<html lang="en">
<head>
${headTags(en, css, { title: 'Page not found | Mohammad Ahmad Abaalkhail', noindex: true })}
</head>
<body>
<main class="lost">${[[en, 'ltr'], [ar, 'rtl']].map(([t, dir], i) => `<div lang="${t.lang}" dir="${dir}"><h${i + 1}>${t.notFound[0]}</h${i + 1}><p>${t.notFound[1]}</p><a class="btn light" href="${t.path}">${t.notFound[2]}</a></div>`).join('')}</main>
</body>
</html>
`;
