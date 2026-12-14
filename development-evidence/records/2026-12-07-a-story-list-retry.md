# Story-list connection retry

## Finding

When the initial `/api/episodes` request failed, the title screen kept the start action disabled with a loading label. There was no way to retry without reloading the page. A reload is an unnecessarily fragile recovery step on a phone or an unstable connection.

## Change

I added an explicit loading state, a clear unavailable label and a `Retry story connection` action. The retry clears the old error, requests the episode list again and only enables `Begin journey` after a story has loaded.

## Verification

- The browser regression aborts both startup requests used by React development StrictMode, confirms that the title screen offers a retry and cannot start while no story is available, then allows the next request and confirms that the journey starts.
- The full two-route browser flow passed, including the new retry regression.
- `npm test`: 43 tests passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build` passed.
- The first browser-test attempt exposed two test-only mistakes: an exact accessible-name lookup omitted the decorative arrow in the button name, and development StrictMode replayed the initial episode request. I corrected the locator and made the offline simulation fail both expected startup requests. The final browser run passed.
- A phone-sized capture shows the error and retry affordance: `../gameplay/20261207T0245Z-solomonxi-story-connection-retry-phone-390x844.png` and its adjacent JSON manifest.

## Review boundary

These checks were run against the local working tree based on PR #7 code commit `709f0c9bd7b128163155c255e702bc05eec8f00a`. This is not an independent review from Imtj13. The PR's hosted checks last passed on documentation head `421c646b955b191797eb56bf2f80ee740da2fc88`; the new application changes still need their own hosted run and B's exact-head review.
