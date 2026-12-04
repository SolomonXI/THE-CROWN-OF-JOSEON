# Capture workflow check, 4 December 2026

## Result

Developer A verified the new capture command on the current local preview at `http://127.0.0.1:5173/`. The desktop title capture at 1440×900 and the mobile typed-reply capture at 390×844 both completed after the tool fixes below. Each has a PNG and JSON manifest in `../gameplay/`. The mobile image shows a typed player message and a deterministic authored response. These checks only prove A's local setup; B still needs to run the same workflow on B's own computer.

## Failures found and corrected

**Medium workflow failure, first run:** Playwright's `page.goto` accepts a URL string, but the first version of the script passed a `URL` object. It stopped before navigation and produced no screenshot. I changed the call to pass `baseUrl.toString()` and reran the capture.

**Medium workflow failure, second run:** the script waited on `.conversation-log`, a selector that does not exist in the current UI. The conversation uses `.chat-transcript`. I corrected the selector and made the capture wait for the submitted line and the end of the typing indicator before it takes the screenshot.

**Earlier incomplete captures:** the Firefox desktop capture showed only the background and HUD because it was taken before the title transition appeared. The mobile capture showed the title but still said “Loading story…” because the episode request had not completed. Both original PNGs remain in `../gameplay/` for traceability and are explicitly marked as diagnostics in the evidence README. The new Playwright script waits for the route controls and enabled Begin button before recording a title-screen success.

## Retest evidence

- `../gameplay/20261204T215709Z-solomonxi-title-screen-1440x900.png` and its JSON manifest show the loaded title screen and both routes at desktop size.
- `../gameplay/20261204T215800Z-solomonxi-mobile-first-reply-390x844.png` and its JSON manifest show the loaded conversation, player-typed message, authored response and input at mobile size.
- The capture script refuses to create a success-labelled screenshot when the browser reports page or console errors.

## Remaining limitation

The mobile capture currently displays the kitchen encounter and a King response. It is a technical proof of typed dialogue and responsive layout, not proof of the agreed Yeonsangun historical story, character-specific pacing or final narrative quality. Those remain content work and must be reviewed separately.
