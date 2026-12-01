# shubham.

Personal portfolio of **Shubham Singh**: AI product engineer, ML engineer and open-source maintainer.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FFirePheonix%2Fworks-shubham&project-name=shubham-portfolio&repository-name=shubham-portfolio)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/FirePheonix/works-shubham)

It's a static site with no build step: plain HTML, CSS and JavaScript, so any static host works. On Vercel or Netlify, import the repo and keep the defaults (no framework, no build command, output directory = repo root).

## Run locally

```bash
npx serve .
```

Open the printed URL. Use a local server rather than opening `index.html` directly, because `js/main.js` is an ES module.

## Structure

```
index.html        page markup
css/style.css     all styles
js/main.js        content (projects, experience, FAQ) and interactions
assets/           project screenshots, brand work, logos, favicon
scripts/          tooling to re-capture project screenshots
```

## Editing content

Everything lives at the top of `js/main.js`:

- `P`: projects. `b` is the number of brand/design images (`assets/<id>-b1.webp`, …) and `sh` the number of site screenshots (`assets/<id>-1.webp`, …). The first image is the cover.
- `FEAT` / `STRIP`: which projects appear in "Things I've built" and the hero strip.
- `EX`: experience cards. `LG` maps each one to a logo in `assets/logos/`.
- `F`: FAQ.

## Re-capturing screenshots

```bash
cd scripts
npm install
node shots.mjs            # everything
node shots.mjs cronex     # one project
```

This uses your local Chrome (or Edge) through `puppeteer-core` and writes WebP files plus `-th` thumbnails into `assets/`.

## Credits

Smooth scrolling by [Lenis](https://github.com/darkroomengineering/lenis). Type set in [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque).
