# Handoff — import verified learning data

The Overview interface is implemented. The next task is to replace the current sample portfolio with verified production content, using JSON edits wherever possible.

## Read first

- `AGENTS.md` for repository rules
- `content/README.md` for the content contract
- `content/overview.json` for the production overview shape
- `content/fixtures/overview.json` and `content/fixtures/assessments/2026-12-16.json` for a visual/example fixture based on the supplied overview draft
- `content/lessons/006.json` and `content/fixtures/lessons/` for existing lesson structure

## Import task

1. Recover the actual lesson dates, titles, reports and conversation evidence from the original learning chats and supplied source files available to you. Do not infer missing transcript text.
2. Populate `content/lessons/<id>.json` with verified production lesson data. Preserve message provenance and transcript completeness. Mark missing dates as unavailable rather than inventing them.
3. Update `content/ledger.json` to reflect verified lesson completion and current cross-topic connections.
4. Populate `content/overview.json` with the cumulative milestones, latest dated assessment, recurring reasoning patterns with lesson evidence, knowledge nodes and edges, independently derived discoveries, unresolved questions, and next learning directions.
5. Save the same current assessment as an immutable dated snapshot in `content/assessments/YYYY-MM-DD.json`. Keep the latest version in `overview.json` synchronized with that file. Future revisions should add a new dated file rather than overwrite history.
6. Update `linkedLessonTitles` only for IDs that exist in production lessons and whose titles match exactly. Unsupported evidence references remain plain text.
7. Treat the supplied assessment and milestones in the fixture as candidate sample content. Confirm them against the source chats before copying anything into production. Keep the existing fixtures clearly marked as sample data.
8. Run `npm run build` and report any source gaps or conflicting dates. Do not deploy or publish.

## Intended workflow

Routine journal updates should be data edits under `content/`. Avoid changing `src/` unless the existing JSON contract cannot represent verified source material. The Overview should remain a longitudinal academic portfolio, not a score dashboard. Preserve distinctions between demonstrated knowledge, guided discoveries, taught concepts and unresolved abstractions.
