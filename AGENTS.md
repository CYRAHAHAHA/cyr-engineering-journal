# Repository guidance

This repository is a personal software-engineering learning journal. Keep learner-specific content in JSON under `content/` and keep layout, presentation and interaction in `src/`.

## Content editing

- Add or revise lesson content in `content/lessons/<lesson-id>.json`.
- Edit the cumulative overview in `content/overview.json`.
- Preserve dated assessment snapshots as `content/assessments/YYYY-MM-DD.json`. Update `latestAssessment` in `content/overview.json` to match the newest snapshot.
- Use matching files under `content/fixtures/` for local examples and visual preview. Fixtures are sample content and must not be copied into production as verified history without checking the original source.
- Keep dates in ISO `YYYY-MM-DD` format and retain the Singapore timezone where lesson data requires one.
- Link only lesson IDs whose content is present and whose title matches `linkedLessonTitles`. Leave unsupported references as plain text.
- Keep assessments evidence-based. Distinguish what was independently derived, guided, taught, introduced but unverified, and unresolved. Do not add grades or invented proficiency scores.
- Preserve transcript provenance and completeness labels. Never reconstruct missing student messages as verbatim transcript.

Routine content updates should be JSON-only. Change React or CSS only when the content contract or requested interaction changes. Run `npm run build` after edits. Do not publish or deploy unless the user explicitly requests it.
