# Engineering from First Principles

CYR’s personal software engineering learning journal.

## Local design preview

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open the [journal](http://127.0.0.1:5173/) or a [sample lesson](http://127.0.0.1:5173/#/lessons/003). Vite applies edits as you save.

| To change | Start here |
| --- | --- |
| Lesson summaries, dates, reports and conversations | [content/lessons](content/lessons) |
| Cumulative learning log and current overview | [content/overview.json](content/overview.json) |
| Assessment history | [content/assessments](content/assessments) |
| Local example content | [content/fixtures](content/fixtures) |
| Journal layout and interactions | [src/pages](src/pages) and [src/styles](src/styles) |

Routine writing updates belong in the JSON files. See [content/README.md](content/README.md) for the content contract and [docs/overview-data-import-handoff.md](docs/overview-data-import-handoff.md) for the real-data import task.

## Production build

```sh
npm run build
npm run preview
```

The production preview is served under `/cyr-engineering-journal/` on the URL printed by Vite. It uses `content/lessons/`, `content/ledger.json` and `content/overview.json`. Lesson links use URL fragments so GitHub Pages can serve them directly from the same static entry page.

## Classroom backdrop

[Classroom chalkboard](src/assets/classroom-chalkboard.jpg) was made with the built-in ImageGen tool. The prompt requested a straight-on, edge-to-edge photograph of an empty evergreen slate chalkboard, with subtle erased chalk, soft window light, and no lettering or objects. The frontend applies the blue hue.
