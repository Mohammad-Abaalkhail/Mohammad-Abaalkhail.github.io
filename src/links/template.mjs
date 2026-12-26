import { handle } from './content.mjs';

const site = 'https://mohammad-abaalkhail.github.io';
const arrow = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const down = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg>';
const shareIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M12 15V3.500m-4.500 4L12 3l4.500 4.500M6 11.500H5V21h14v-9.500h-1"/></svg>';

const copyIcon = '<svg class="go" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M9 9V5.500A1.500 1.500 0 0 1 10.500 4h8A1.500 1.500 0 0 1 20 5.500v8a1.500 1.500 0 0 1-1.500 1.500H15M5.500 9h8A1.500 1.500 0 0 1 15 10.500v8a1.500 1.500 0 0 1-1.500 1.500h-8A1.500 1.500 0 0 1 4 18.500v-8A1.500 1.500 0 0 1 5.500 9Z"/></svg>';

const tile = (l) => `<i class="tile" style="background:linear-gradient(150deg,${l.tile.join(',')});color:${l.glyph}">${l.path ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor"${l.line ? ` stroke="${l.line}" stroke-width="1.200" stroke-linejoin="round" paint-order="stroke"` : ''} d="${l.path}"/></svg>` : '<b>م</b>'}</i>`;

const row = (l) => `<li><a class="row" href="${l.href}" data-world="${l.world}" data-ink="${l.ink}" data-tile="${l.tile.join(' ')}" data-glyph="${l.glyph}"${l.copy ? ` data-copy="${l.copy}"` : ''}${l.line ? ` data-line="${l.line}"` : ''}>
<span class="slot">${tile(l)}</span><span class="what"><strong>${l.name}</strong><small>${l.sub}</small></span>${l.copy ? copyIcon : arrow}</a></li>`;

export const linksPage = (t, css, version) => {
  const first = t.links[0];
  return `<!DOCTYPE html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
<meta name="theme-color" content="#14304f">
<link rel="canonical" href="${site}${t.path}">
<link rel="alternate" hreflang="ar" href="${site}/links/"><link rel="alternate" hreflang="en" href="${site}/links/en/">
<link rel="icon" href="/assets/img/links-favicon-48.png?v=2" sizes="48x48" type="image/png"><link rel="icon" href="/assets/img/links-favicon-192.png?v=2" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/assets/img/links-apple-touch-icon.png?v=2">
<meta property="og:type" content="profile"><meta property="og:title" content="${t.title}"><meta property="og:description" content="${t.description}">
<meta property="og:url" content="${site}${t.path}"><meta property="og:locale" content="${t.locale}"><meta property="og:image" content="${site}/assets/img/og-links-${t.lang}.jpg?v=2"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${t.photo}">
<meta name="twitter:card" content="summary_large_image">
<script>try{document.createElement("canvas").getContext("webgl2")&&document.documentElement.classList.add("fx")}catch(e){}</script>
<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/fonts/alexandria-${t.lang === 'ar' ? 'arabic' : 'latin'}-700-normal.woff2">
<link rel="preload" as="image" type="image/webp" href="/assets/img/me-sheet.webp">
<style>${css}</style>
<script defer src="/assets/links.js?v=${version}"></script>
</head>
<body>
<canvas id="sky" aria-hidden="true"></canvas>
<header class="top"><button class="share" type="button" data-done="${t.copied}">${shareIcon}<span>${t.share}</span></button>
<p class="handle" dir="ltr">@${handle}</p>
<a class="lang" href="${t.other.path}" lang="${t.other.lang}" hreflang="${t.other.lang}">${t.other.label}</a></header>
<main>
<section class="hero"><div class="pin">
<h1><span>${t.first}</span> <span>${t.last}</span></h1>
<p class="role"><span>${t.role[0]}</span><i aria-hidden="true"></i><span>${t.role[1]}</span></p>
<div class="stage"><img class="me" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-src="/assets/img/me.webp" width="664" height="964" alt="${t.photo}"><div class="taps" aria-hidden="true"></div></div>
<a class="open" href="${first.href}" aria-hidden="true" tabindex="-1"><span class="roll"><strong>${first.name}</strong><small>${first.sub}</small></span>${arrow}</a>
<a class="more" href="#all">${t.all}${down}</a>
</div></section>
<section class="list" id="all"><h2><span>${t.all}</span></h2><ul>
${t.links.map(row).join('\n')}
</ul></section>
</main>
<footer><p dir="ltr">@${handle}</p></footer>
<div class="wait" role="status" data-say="${t.opening}"><span class="sr"></span></div>
<div class="note" role="dialog" aria-modal="true" aria-labelledby="note-title" data-done="${t.note.done}" data-failed="${t.note.failed}" hidden><p id="note-title" aria-live="polite"></p><strong dir="ltr"></strong><p>${t.note.how}</p><a href="https://discord.com/channels/@me">${t.note.go}</a><button type="button">${t.note.back}</button></div>
</body>
</html>
`;
};
