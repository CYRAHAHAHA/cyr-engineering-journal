# Repository guidance

This repository is a personal software-engineering learning journal. Keep learner-specific content in JSON under `content/` and keep layout, presentation and interaction in `src/`.

## Ownership

- **ChatGPT Tutor** owns the educational records and their scheduled publication to `main`. The protected production paths are `content/lessons/`, `content/assessments/`, `content/ledger.json` `content/overview.json` and `content/assets/`. Routine tutor publishing is limited to those JSON files and educational assets.
- **Codex Frontend Developer** owns presentation, navigation, interactions and frontend dependencies. Use `content/fixtures/` for sample data and development experiments, including diagrams under `content/fixtures/assets/`.
- **Shared contracts** are `AGENTS.md`, `content/README.md`, `src/lib/content.ts` and `src/lib/overview.ts`. Read `content/README.md` when working on data loading, schema compatibility or content imports. Keep existing production JSON readable. Propose schema changes before editing the contract and prefer backward-compatible additions.

During frontend work, leave protected production content intact. Do not delete, overwrite, rename, move or regenerate it. Keep authentic transcripts, student answers, teacher assessments and learning observations verbatim in storage. Preserve historical assessment snapshots as immutable records.

## Tutor publishing

- Add or revise lessons in `content/lessons/<lesson-id>.json` and update `content/ledger.json` and `content/overview.json` as needed.
- Preserve dated assessment snapshots as `content/assessments/YYYY-MM-DD.json`. Update `latestAssessment` in `content/overview.json` to match the newest snapshot.
- Keep dates in ISO `YYYY-MM-DD` format and retain the Singapore timezone where lesson data requires one.
- Link only lesson IDs whose content is present and whose title matches `linkedLessonTitles`. Leave unsupported references as plain text.
- Keep assessments evidence-based. Distinguish what was independently derived, guided, taught, introduced but unverified, and unresolved. Do not add grades or invented proficiency scores.
- Preserve transcript provenance and completeness labels. Never reconstruct missing student messages as verbatim transcript.

## Calendar and streaks

Count only completed lessons on their recorded `completedAt` date. Never use start dates, scheduled dates or intermediate activity for calendar highlights, day counts or streaks. Multiple completions on one day count as one day and list all completed lessons.

## Frontend Git workflow

1. At the start of frontend development, fetch `origin` and check `origin/main` for newer tutor changes. Reconcile any incoming updates while preserving local work and the tutor's production records.
2. Before committing or pushing, fetch and check again. Review the working and staged diffs, then stage only the intended frontend, configuration, documentation and fixture paths. Confirm the staged diff contains no protected production changes from frontend work.
3. Run `npm run build` against the reconciled production content. Preserve remote educational records in any conflict and never force-push.

Publish or deploy only with user authorization.

Read the Educational Markdown and Conversation diagrams sections in `content/README.md` when authoring rich content or changing its renderer. Keep production records as Markdown strings with no HTML and use fixture files to exercise renderer changes.
