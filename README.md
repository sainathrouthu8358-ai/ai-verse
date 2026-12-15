# AI Verse — a complete universe of AI learning

Personal AI knowledge library. React + TypeScript + Tailwind CSS v4 + Lucide, built with Vite.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Adding / editing content (no UI changes needed)

- **New topic:** add one `["Title", "b|i|a", "one-line summary", "optional-slug"]` row to a category in `src/data/curriculum.ts`.
- **Write its article:** create `src/content/<category-slug>/<topic-slug>.md`. Topics without a file show a clearly marked sample outline.

```md
---
description: One or two sentences shown under the title and in search.
difficulty: beginner | intermediate | advanced
keywords: comma, separated, search terms
related: category-slug/topic-slug, category-slug/other-topic
---
## Introduction
...
```

Markdown extras: tables, fenced code with highlighting (js/ts/python/bash/json/html/css), and
`` ```flow `` diagrams — each line is a row, steps separated by `->` (optional first line `title: ...`).

## Structure

`src/components` UI · `src/pages` routes · `src/data` curriculum · `src/content` articles · `src/hooks` bookmarks/recent/search/theme · `src/lib` helpers · `src/types` TypeScript types.

Bookmarks, recently viewed and theme live in `localStorage` (`aiverse:*`). Search is built lazily in the browser on first use.

## Helper scripts

- `node scripts/check-links.mjs` — verifies every internal link and `related:` ref in `src/content` points at a real topic.
- `node scripts/missing.mjs` — lists curriculum topics that don't have an article yet (those show a sample outline page).

## Diagrams

Article diagrams are Mermaid blocks (` ```mermaid `) rendered in the site's colour system with an auto-generated legend.
See `DIAGRAM_GUIDE.md` for conventions. Checks: `node scripts/check-diagrams.mjs [category]` (renders everything in Chrome),
`node scripts/check-decisions.mjs` (flags decision nodes with missing branches). Simple linear sequences still use the lightweight ` ```flow ` block.
