# Aryaman Agarwal's portfolio

A static site: five full-screen sections, each under its own pixel landscape, plus a page per project. No framework and no dependencies.

**Live:** https://aryaman-aga.github.io/portfolio/

## Change something

Everything the site says is in `content.mjs`. Edit it, push to `main`, and the site redeploys itself.

| File | What it holds |
|---|---|
| `content.mjs` | Work, projects, wins and links |
| `build.mjs` | Page templates; writes `dist/` |
| `static/art.js` | Every drawing, as code |
| `static/style.css`, `static/app.js` | Look and interactions |

## Run it

Needs Node 22 or newer, and Python 3 for the local server.

```bash
npm run dev   # http://localhost:4321
npm test      # builds, then checks every local link
```

`vercel.json` is included, so importing the repository on Vercel works with no settings.

## Credit

The design is modelled on [funinkina.com](https://funinkina.com) by Aryan Kushwaha. The code and drawings here were written from scratch.
