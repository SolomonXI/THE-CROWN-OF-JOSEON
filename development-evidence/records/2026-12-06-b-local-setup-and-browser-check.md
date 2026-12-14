# Developer B local setup and browser check, 6 December 2026

Code revision checked: `ee7c8a74a9b96650e0169ec8b9a05064ce89ecdb` (PR #7 head, which merges A's `0a26ec1`). All results below are from Developer B's own Mac.

## Setup blocker resolved

B's computer previously had no Node.js, so B could not run the app, tests or browser checks. B installed Node.js 26.14.0 (the version in `package.json`) from the official nodejs.org archive, checksum verified, then ran `npm ci`.

## Checks run

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run validate:content` | pass (4 routes) |
| `npm test` | pass, 36 of 36 |
| `npm run build` | pass |
| `npm run dev`, then load `http://127.0.0.1:5173/` | pass; title screen loads, API on 3001 |
| `npm run test:browser` | **fail** (see finding 1) |

## Browser setup limitation

`npm run evidence:install-browser` fails on this Mac: "Playwright does not support chromium on mac13". B ran the unchanged project tools with a local helper (not committed) that launches the installed Google Chrome through Playwright's `chrome` channel. Real Chrome also requests `/favicon.ico`, which the app does not serve, so the capture tool reported a 404 page error. The helper answers only that request with an empty 204. Every B capture label states this.

## Findings

**1. Medium, test timing: `test:browser` fails on the king sprite check.** Failed 3 of 3 runs with "The interpretive king sprite must load successfully." The image is present and served (200, PNG, 1.9 MB). The test reads `image.complete && naturalWidth > 0` immediately after the speaker change, before the large image has loaded. In a temporary copy of the test (not committed) that first awaited `image.decode()`, the image loaded at 1024 px wide and the whole browser flow passed. Suggested fix: await `decode()` or the `load` event before the assertion, or ship a smaller sprite. The test is on A's branch, so B has not changed it.

**2. Medium, layout: short landscape (844×390) overlaps the HUD and speaker header.** In `../gameplay/20261206T175124Z-imtj13-b-setup-short-landscape-play-844x390.png`, the chapter title, Favour/Honesty counters and Record badge are drawn over the "Now speaking: Palace eunuch" header, and "The First Audience" overlaps the speaker label. Not yet fixed.

**3. Low, missing icon:** the app has no favicon, so real Chrome logs a 404.

**4. Note, evidence README example:** the README's sample line "I can bring the ledger" is not understood on the Yeonsangun route; the eunuch gives the fallback reply. See `../gameplay/20261206T175157Z-imtj13-b-setup-mobile-unrecognised-reply-390x844.png`. This is expected behaviour for unrecognised input, but the example no longer demonstrates a hand-off.

## Captures (B's machine)

- `../gameplay/20261206T175112Z-imtj13-b-setup-desktop-title-1440x900.png`: title screen and both route controls load. The background is still the kitchen (tracked in issue #8).
- `../gameplay/20261206T175157Z-imtj13-b-setup-mobile-unrecognised-reply-390x844.png`: typed input and the fallback reply on a phone viewport.
- `../gameplay/20261206T175124Z-imtj13-b-setup-short-landscape-play-844x390.png`: failure evidence for finding 2.

An earlier phone capture was named "king hand-off" before B looked at it; it showed no hand-off, so B deleted it before committing and recaptured with an accurate label.

## Still pending

- `test:browser` pass on B's machine (blocked by finding 1).
- Fix and retest for finding 2.
- Speaker hand-off capture on the Yeonsangun route with a line that route understands.
