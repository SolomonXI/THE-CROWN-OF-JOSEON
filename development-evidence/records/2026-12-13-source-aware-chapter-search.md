# Source-aware chapter search

## Change

The title-screen chapter archive search now includes chapter dramatization and content notes, along with each cited source's title, publisher, and description. Players can find a chapter by the institution or record they want to read, including when browsing the locally cached catalogue. The search placeholder now names sources as a supported search target.

## Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm test -- --reporter=dot` passed: 179 tests in 36 files.
- `APP_URL=http://127.0.0.1:53912/ npm run test:browser` passed, including a source-publisher lookup that returns the citing chapter. The isolated test API exposed 34 catalogue entries.
- The first browser attempt against the pre-existing shared development server failed because it exposed an unrelated two-entry catalogue and incompatible test fixture state. A clean isolated API and Vite pair on ports 53911 and 53912 passed the complete browser suite. The shared processes were left untouched.

## Self-review

Source metadata is optional in chapter summaries, so the search uses optional access when collecting citations. The browser fixture includes a chapter with citations and chapters without them; the full browser suite passed across both shapes. Search remains case-insensitive and keeps the existing progress-filter and non-selection behaviour.
