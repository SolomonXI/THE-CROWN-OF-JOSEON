# Chapter progress filters

**Author:** SolomonXI
**Branch:** `solo/title-screen-play-guide-20261212`
**Base:** `c57e223026791482fb1f3e14b10207ef206784a0`
**Captured:** 2026-12-13 01:21 UTC

## Change

The chapter archive can now show all chapters, chapters not started, chapters with a saved or partial route, or chapters where every authored route has an ending recorded. The progress filter combines with title/year search. Filtering does not change the selected chapter, and the archive explains when that selection is hidden. Controls retain a 44px target and fit a 320px viewport.

## Verification

- `npm run typecheck` passed.
- `npm test` passed: 179 tests in 36 files.
- `npm run lint` passed.
- `npm run format:check` passed.
- `npm run build` passed.
- `npm run validate:content` passed.
- `APP_URL=http://127.0.0.1:53432/ npm run test:browser` passed the full browser flow, including new checks for fully completed, partial/saved, and unstarted chapters, combined search and progress filtering, preserved selection, and a narrow phone layout.
- `git diff --check` passed.
- Screenshot `development-evidence/gameplay/20261213T012143Z-solomonxi-chapter-progress-390x844.png` was captured from the local branch preview at 390x844 and visually inspected.

## Review notes

The browser fixture includes one saved-only chapter, one partially completed two-route chapter, and one chapter with both routes complete. A partial chapter remains in progress until every route is complete. No player progress is rewritten by changing the archive filter.
