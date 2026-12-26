# mohammad-abaalkhail.github.io

Personal site in English (`/`) and Arabic (`/ar/`). Plain static files, no dependencies.

- Words, both languages: `src/content.mjs`
- Page structure: `src/template.mjs`
- Styles and script: `src/style.css`, `src/app.js`
- The 3D scroll story (WebGL, no libraries): `src/scene.js`

The links page (`/links/` in Arabic, `/links/en/` in English) lives in `src/links/`: its words, links and colours are in `content.mjs`, its 3D scene in `scene.js`.

After any change, rebuild and commit the result:

```bash
node build.mjs
```

`assets/scene.js`, `assets/links.js`, `index.html`, `ar/index.html`, `links/`, `404.html`, `sitemap.xml` and `robots.txt` are generated, so don't edit them by hand.

The Alexandria font is under the SIL Open Font License (`assets/fonts/OFL-Alexandria.txt`).
