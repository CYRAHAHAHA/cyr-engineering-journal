# Content files

Edit these JSON files to update journal text and evidence without changing the interface.

| File | Purpose |
| --- | --- |
| `lessons/<id>.json` | Lesson dates, topics, summaries, teacher report, outcomes and conversation messages |
| `overview.json` | Current cumulative learning log, assessment, reasoning patterns and knowledge landscape |
| `assessments/YYYY-MM-DD.json` | Dated, preserved cumulative assessment revisions |
| `ledger.json` | Completion status and connections used by the journal |
| `fixtures/` | Clearly labelled sample content used by the local development preview |

The frontend data contract is typed in `src/lib/content.ts` and `src/lib/overview.ts`. Keep dates as ISO strings. The current assessment is stored in `overview.json` and also retained as a dated file under `assessments/`. Keep `linkedLessonTitles` limited to lesson IDs and exact titles that exist in `lessons/`, so an evidence link cannot lead to an unrelated lesson.

Use `npm run dev` to preview fixture content and `npm run build` to verify JSON imports and production output. The development preview selects files from `fixtures/`. The production build selects files from the root content directories.
