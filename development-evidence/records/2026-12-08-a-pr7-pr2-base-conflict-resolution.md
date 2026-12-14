# A's PR #7 integration of the current PR #2 base

- Date: 2026-12-08 (UTC)
- PR #7 review head before integration: `c42356d87c75e057800ceba957ef9f6a3e02da78`
- PR #7 base fetched for integration: `a0bd2437990f92aee2d7784d48683ebb1438b0f9` (`docs/ai-operating-agreement`)
- Environment: Linux x86_64, Node `26.7.0` (the repository declares `26.14.0`), Playwright `1.65.2`, Chrome for Testing `159.0.8154.6`

## Why this change exists

GitHub reported PR #7 as `mergeable: false`, `mergeable_state: dirty`. A local `git merge-tree` between its head and its base found conflicts in `apps/web/src/App.tsx`, `apps/web/src/game.css`, `tools/verify-browser-flow.mjs` and `development-evidence/README.md`. I resolved those conflicts on a PR #7 feature branch so the content work and current application base can be reviewed and tested together.

## Resolution

- Retained PR #2's pending-turn request id so retries after a lost response reuse the same id and expected revision.
- Combined PR #2's outgoing-background transition for any authored background change with PR #7's threshold-to-audience scene; both use the shared `.scene-handoff` animation and its reduced-motion and pause rules.
- Updated the browser flow selectors and animation assertions to the shared class. Its story-specific transition assertions and generic background-change regression both remain.
- Kept the history-inspired route description and PR #7 story changes, and combined both evidence-index additions.
- Removed trailing whitespace in five imported PR #2 evidence records so the integrated tree passes `git diff --check`.

## Verification

- `git diff --check`: passed after conflict resolution.
- `npm run format:check`: passed.
- `npm run typecheck`: passed.
- `npm test`: 4 files and 43 tests passed.
- `npm run validate:content`: passed for both routes in both episodes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5175/ npm run test:browser`: passed. This exercised the complete historical and dramatic story flows, technical flow, responsive assertions, threshold transition, reduced motion, pause interruption, and the newly integrated retry and generic-scene-transition regressions.
- One initial browser invocation against port `5174` failed its API health assertion because Vite had been started through the root workspace script with a positional port argument and did not proxy `/api`. I stopped it and reran with Vite started directly from `apps/web`, proxying to the isolated API on `3031`; the complete browser flow then passed.
- No screenshots were created in this run. These local checks were on the unresolved local merge result, not yet on a pushed commit or a hosted Actions run.

## Limits

This is an application integration and verification record. It is not a Korean-reader or Classical Chinese source review, not joint readiness, and not permission to merge PR #7. The historical-language gate and B's review of the resulting exact commit remain open.
