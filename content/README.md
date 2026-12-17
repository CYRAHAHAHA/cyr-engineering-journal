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

## Conversation diagrams

A message can carry an optional `diagrams` array. Each entry has a unique `id` within the message, a `title`, a plain-text `description`, and `provenance` of `original` or `reconstructed`. Set `type` to `mermaid` with a `source` string, `svg` with an SVG `src`, or `image` with a PNG, JPEG or WebP `src`. Asset paths such as `assets/003/index-tree.svg` are relative to the content directory. Use lowercase extensions and include the asset in the same publication as the lesson.

Place `[[diagram:index-tree]]` on its own line between Markdown blocks to show that diagram inline. Keep placeholders outside code fences. Diagrams without placeholders appear at the end of the message in array order. The legacy `diagram` field still displays its text description.

See `fixtures/lessons/003.json` and `fixtures/assets/003/` for working examples of all three types. Production assets belong in `content/assets/`. Development assets belong in `content/fixtures/assets/`.

## Assessment history

Use `date` for the day the assessment was written. Set `assessmentType` to `retrospective` when backfilling and use `evaluatedThrough` for the last day of learning it covers. Contemporary assessments can use `contemporaneous`. The history opens on the newest learning period and falls back to the written date for older records without an evaluation date. If you write multiple snapshots on the same date, append the revision to the filename and keep each snapshot.

Optional fields include `coveredLessonIds` (lesson ID strings), `evidenceReferences` (objects with `lessonId` and `description`), `changesSincePrevious` (strings) and `remainingUncertainties` (strings). Add a snapshot after each completed lesson when publishing a fresh cumulative assessment.

## Educational Markdown

Use Markdown strings for messages, lesson summaries, teacher reports, assessment text, outcomes and supporting evidence. In JSON, encode line breaks as `\n`. Use blank lines between blocks, and keep `format: "markdown"` for messages.

Use headings, emphasis, ordered and unordered lists, blockquotes, horizontal dividers, links, GFM tables and inline code as usual. Use fenced code blocks with a language tag such as `sql`, `javascript`, `typescript`, `python`, `bash`, `json` or `yaml` for syntax highlighting. Use `$…$` for inline math and `$$…$$` for display math.

A fenced `mermaid` block renders a diagram at that location. Use the structured `diagrams` array when you need a title, description or provenance. For an image, use `![Alternative description](assets/003/index-tree.svg "Optional title")`. Put it on its own line for an expandable figure. The renderer resolves local SVG, PNG, JPEG and WebP assets under the deployed site base. Include informative alt text. Use ordinary Markdown links for external sources. Raw HTML and remote image embeds are ignored.
