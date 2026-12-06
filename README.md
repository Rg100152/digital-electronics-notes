# VBSPU BCA Digital Electronics Notes

> Free, mobile-first, offline-capable study notebook for **Digital Electronics (NBC 201)** — BCA 2nd semester, Veer Bahadur Singh Purvanchal University (VBSPU), Jaunpur.

🌐 **Live site:** https://rg100152.github.io/digital-electronics-notes/

## What's inside

- **5 units · 45 topics** covering the entire official syllabus
- Each topic follows a consistent note format: objectives, definition, explanation, key concepts, formulas, original SVG diagrams, truth tables, step-by-step solved examples, applications, advantages/limitations, exam points, summary, practice questions and MCQs with explanations
- **Interactive MCQ practice** with unit/topic filters, scoring and review
- **Global search** (Ctrl/Cmd + K)
- Dark + light theme, progress tracking, bookmarks, print-friendly
- Works offline after first visit

## Forever free

No paywall, no login, no ads, no tracking, no API keys. 100% static — runs on GitHub Pages.

## Tech

Plain HTML, CSS and JavaScript. No frameworks, no runtime dependencies and no external APIs. A Node build script regenerates every page from the five JSON content files; the generated HTML is committed, so the site can be viewed without running anything.

## Run locally

Requires Node.js 18 or newer for the bundled preview server (or use any static file server).

```bash
npm run serve            # http://127.0.0.1:4173
PORT=8080 npm run serve  # choose another port
```

Without Node:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Build and validate

```bash
npm run build            # regenerate pages, search index, quiz data, sitemap, service worker
npm run check:links      # verify every internal link and asset reference
```

## Project structure

```
content/          syllabus content, one JSON file per unit
scripts/          build.mjs, diagrams.mjs, check-links.mjs, serve.mjs
assets/           CSS, JS, fonts and logo variants
topics/           generated topic pages (one per syllabus topic)
pages/            generated index, unit and tool pages
```

## Deployment

GitHub Pages serves the `main` branch root directly, so every push to `main` publishes automatically at:

**https://rg100152.github.io/digital-electronics-notes/**

All asset and page links are relative, so the site also works from any subdirectory or static host.

## License

- Code: [MIT](LICENSE)
- Content (notes, diagrams, questions): [CC BY-NC-SA 4.0](LICENSE-CONTENT.md)

Independent student-created resource. Not officially affiliated with or endorsed by VBSPU.
