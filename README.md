# Manish Kumar — Portfolio

Personal portfolio website built with **zero-build HTML, CSS, vanilla JavaScript, and Three.js**—featuring a 3D WebGL2 CRT boot intro, an interactive colored halftone particle hero, a shuffling stylized card deck, a sticky horizontal CRT Work reel with live previews, a tabbed archival Résumé, and a live FM radio tuner.

## Highlights

- **3D WebGL2 Boot Intro (`intro.js` + `tv.js`):** Procedural retro CRT computer setup with zoom-into-screen transition, CSS fallback when WebGL2 is unavailable, and instant replay on reload.
- **Interactive Particle Portrait (`hero.js`):** Samples the transparent halftone portrait PNG into colored animated particles with entrance scatter, idle shimmer, pointer dispersion, and click shockwave ripples.
- **Editorial About Section (`sections.js`):** Warm paper grid (`#f3f2ed`), scroll-highlighted bio words, and a 3-card fanned portrait deck with 3D hover tilt & click-to-shuffle.
- **Horizontal CRT Work Reel (`projects.js` + `previews.js`):** 5 featured projects with live HTML/CSS/Canvas previews, CRT static bursts, B&W toggle, drag-to-scrub, keyboard navigation (`←`/`→`), and lightbox zoom:
  1. **GitWrapped Retro** — Retro GitHub Wrapped with 3D Code City & analytics ([Live](https://gitwrapped-retro.mannish01.workers.dev/) · [GitHub](https://github.com/mannish01/gitwrapped-retro))
  2. **TaskFlow** — Brutalist terminal MERN + TypeScript task manager ([Live](https://taskflow-lac5.onrender.com) · [GitHub](https://github.com/mannish01/TaskFlow))
  3. **ApplyLens** — AI-powered opportunity intelligence platform ([GitHub](https://github.com/mannish01/ApplyLens))
  4. **Focus Assistance** — OpenCV, MediaPipe & YOLOv8 desk focus monitor ([GitHub](https://github.com/mannish01/focus-assistance))
  5. **Travel Explorer** — Travel discovery website with PHP backend ([GitHub](https://github.com/mannish01/Travel-Explorer))
- **Tabbed Résumé & Live Clock:** Downloadable PDF + WebP preview, interactive `01 Skills` / `02 Shipped` / `03 Profile` tabs, live **IST (`Asia/Kolkata`)** navbar clock, custom waving cyber-cat mascot, and streaming FM radio tuner (`radio.js`).

## Local Development

No build step or dependencies required—serve the root folder with any static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deployment (GitHub Pages)

1. Push changes to the `main` branch (`.nojekyll` is already included).
2. In your GitHub repo, open **Settings → Pages → Deploy from branch (`main` / `/ (root)`)**.

## Credits & Structure

- Inspired by the editorial/CRT portfolio design of [Mohammed-Shazeb.github.io](https://github.com/Mohammed-Shazeb/Mohammed-Shazeb.github.io).
- Self-hosted fonts in `fonts/` (`Instrument Serif`, `Bricolage Grotesque`, `Mona Sans`, `JetBrains Mono`) and vendored Three.js (`three.module.min.js`, `three.core.min.js`).
