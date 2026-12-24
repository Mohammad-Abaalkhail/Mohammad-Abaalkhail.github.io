# mohammad-abaalkhail.github.io

Personal site in English (`/`) and Arabic (`/ar/`). Plain static files, no dependencies.

- Words, both languages: `src/content.mjs`
- Page structure: `src/template.mjs`
- Styles and script: `src/style.css`, `src/app.js`
- The 3D scroll story (WebGL, no libraries): `src/scene.js`

After any change, rebuild and commit the result:

```bash
node build.mjs
```

`assets/scene.js`, `index.html`, `ar/index.html`, `404.html`, `sitemap.xml` and `robots.txt` are generated, so don't edit them by hand.

The Alexandria font is under the SIL Open Font License (`assets/fonts/OFL-Alexandria.txt`).
