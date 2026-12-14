# Cached catalogue recovery

**Author:** SolomonXI

**Branch:** `solo/title-screen-play-guide-20261212`

## Change

The title screen now stores the public chapter catalogue after a successful API response. If a later visit cannot reach the catalogue endpoint, it validates and uses that saved catalogue so the player can still browse chapter descriptions and historical sources. It labels the catalogue as cached and prevents begin, resume, and saved-journey deletion actions until a manual retry reaches the API. Cached source links are restricted to HTTPS. A successful retry replaces the cache and restores the normal begin/resume flow. This supports offline reading and selection, not offline session creation or play.

## Verification

- `npm test -- --reporter=dot` passed: 179 tests across 36 files.
- `npm run build` passed.
- `npm run validate:content` passed.
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run format:check` passed.
- `git diff --check` passed.
- `APP_URL=http://127.0.0.1:53902/ npm run test:browser` passed. The browser flow seeded a cached chapter with historical sources, made `/api/episodes` fail, confirmed the chapter and source note remained browseable and session creation was disabled, then restored the endpoint and confirmed a successful retry re-enabled beginning the journey.

Verification exposed three issues before the final passing run: the test expected the enabled-state button label while the cache correctly changed it to a reconnect label; the source citation needed to be asserted as a link; and the retry control was incorrectly disabled by the cached-state gate itself. The final run passed after aligning the locators with the rendered UI and enabling retry whenever the browser reports online.
