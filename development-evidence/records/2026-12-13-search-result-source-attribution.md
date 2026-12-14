# Search result source attribution

## Change

When a chapter matched because the search term occurs in a citation's title, publisher, or description, its archive result now labels the matching citation. The cue uses the same title-screen result row, wraps within the chapter title column on narrow phones, and does not imply a source match for title or summary searches. The README now describes the citation cue.

## Verification

- `npm run typecheck` passed.
- `npm test -- --reporter=dot` passed: 179 tests in 36 files.
- `npm run lint`, `npm run format:check`, `npm run build`, and `npm run validate:content` passed.
- `APP_URL=http://127.0.0.1:53912/ npm run test:browser` passed. The search flow checks that a publisher query returns the expected episode and displays its citation title; the full browser flow also checks the chapter picker at 280 × 480.
- `git diff --check` passed.

The isolated Vite process emitted the existing Motion diagnostic advising that reduced-motion settings suppress animations. The browser test intentionally enables reduced motion; the flow completed successfully.

## Self-review

Search and attribution share a single trimmed, case-insensitive query. Source metadata is optional, and the chapter search continues to index all source titles, publishers and descriptions. The attribution is derived from the first cited source containing the query in those fields. Other matching chapter text does not produce a source label. The attribution span stays within the chapter-choice button, uses the existing small-text hierarchy, and is included in the narrow-phone browser assertion via the live result text.
