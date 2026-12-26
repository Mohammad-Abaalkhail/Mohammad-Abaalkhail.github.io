// Builds the static pages from src/. No dependencies: node build.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { en, ar, links } from './src/content.mjs';
import { page, notFound } from './src/template.mjs';
import * as linkWords from './src/links/content.mjs';
import { linksPage } from './src/links/template.mjs';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const write = (f, s) => { writeFileSync(new URL(f, import.meta.url), s); console.log(f, `${(Buffer.byteLength(s) / 1024).toFixed(1)} KB`); };

const css = read('./src/style.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
const js = read('./src/app.js').trim();
const scene = read('./src/scene.js');
const version = createHash('sha256').update(scene).digest('hex').slice(0, 8);
write('./assets/scene.js', scene);

mkdirSync(new URL('./ar/', import.meta.url), { recursive: true });
write('./index.html', page(en, css, js, version));
write('./ar/index.html', page(ar, css, js, version));
write('./404.html', notFound(en, ar, css));

// the links page
const tidy = (f) => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n+/g, '\n').trim();
const linkScene = read('./src/links/scene.js');
const linkVersion = createHash('sha256').update(linkScene).digest('hex').slice(0, 8);
write('./assets/links.js', linkScene);
mkdirSync(new URL('./links/en/', import.meta.url), { recursive: true });
write('./links/index.html', linksPage(linkWords.ar, tidy('./src/links/style.css'), linkVersion));
write('./links/en/index.html', linksPage(linkWords.en, tidy('./src/links/style.css'), linkVersion));

const alt = `<xhtml:link rel="alternate" hreflang="en" href="${links.site}/"/><xhtml:link rel="alternate" hreflang="ar" href="${links.site}/ar/"/>`;
write('./sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
<url><loc>${links.site}/</loc>${alt}</url>
<url><loc>${links.site}/ar/</loc>${alt}</url>
${['/links/', '/links/en/'].map((p) => `<url><loc>${links.site}${p}</loc><xhtml:link rel="alternate" hreflang="ar" href="${links.site}/links/"/><xhtml:link rel="alternate" hreflang="en" href="${links.site}/links/en/"/></url>`).join('\n')}
</urlset>
`);
write('./robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${links.site}/sitemap.xml\n`);
write('./.nojekyll', '');
