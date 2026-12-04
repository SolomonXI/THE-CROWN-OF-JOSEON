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

## UI regression recheck, 22:07 London

While fixing B's current PR #6 findings, I found two additional interaction risks: a delayed reply could erase a newer draft typed while the request was in flight, and a dialog could leave keyboard focus outside after its focused action was replaced. I kept the input available while a reply is pending and made the dialog refocus within its current actions when Tab is pressed after focus escapes.

I exercised both cases in a real headless Chromium run against the local React and Express servers. The pause dialog focused its first action, kept focus inside after the leave-confirmation controls changed, and returned focus when closed with Escape. With the turn endpoint delayed by 800 ms, a second draft remained in the input after the earlier reply returned. Both checks passed. The one-off browser probe is not yet part of the committed automated test suite, so repeatable browser regression coverage remains open.

Fresh current-tree visual captures and their JSON labels:

- `../gameplay/20261204T220708Z-solomonxi-interaction-fixes-mobile-dialogue-390x844.png` shows a player-typed line and the authored response at a mobile viewport. It helps review responsive dialogue presentation, but does not prove the delayed-draft case by itself.
- `../gameplay/20261204T220710Z-solomonxi-interaction-fixes-desktop-title-1440x900.png` shows the loaded desktop title screen after the same UI changes.
- After committing the fixes and capture-tool metadata correction at `0ef2c49`, I captured `../gameplay/20261204T221230Z-solomonxi-verified-mobile-dialogue-after-fixes-390x844.png` and `../gameplay/20261204T221231Z-solomonxi-verified-desktop-title-after-fixes-1440x900.png`. Both manifests name code revision `0ef2c49`; the mobile capture records a clean tree, while the desktop capture correctly notes the earlier capture files had been generated but were not yet committed.

The current local verification also passed: Prettier check, TypeScript typecheck, ESLint, 32 unit tests, validation of both authored routes, production build, and `git diff --check`. The Express health endpoint returned `{"status":"ok"}`. These are A-side results only. B-side runtime, historical content, and exact-head review are still pending.

## Exact-head repeat, 22:14 London

I reran the complete check set after the screenshot-tool and evidence updates. The first repeat stopped at the root format check because the starter encounter JSON in the base branch itself was not Prettier-formatted. I made a formatting-only change to that file, then reran the suite successfully: format checks, typecheck, lint, all 32 tests, both-route content validation, production build and whitespace checks. The passing run used the same application code as `4a4dacb`; the only extra local difference during the run was the starter JSON formatting cleanup. I will include that cleanup in the next commit. The focused Chromium checks for modal focus and draft retention also passed on that application code. These are still A-side checks; B has not independently run them.

## Route and browser coverage follow-up, 22:23 London

The review audit found that the route selector still promised a “documented course of events” although the current encounter is fictional. I changed the label to “Historical path (prototype)” and state that the Yeonsangun story and source checks are still in progress. The playable content itself remains unchanged and is still not historically accurate.

I added `npm run test:browser`, a reusable Playwright check for the 360×640 mobile flow. It verifies the route disclosure, absence of suggested-reply buttons, the 240-character limit, 44px send target, no horizontal overflow, dialog focus behaviour, and preservation of a newer draft during a delayed reply. The browser test passed. TypeScript, ESLint, 32 unit tests, both-route validation and the production build also passed; the existing capture command now targets the renamed route. After commit `44e1526`, I captured `../gameplay/20261204T222433Z-solomonxi-yeonsangun-route-prototype-mobile-390x844.png` and `../gameplay/20261204T222435Z-solomonxi-prototype-disclosure-desktop-1440x900.png`. The former manifest records a clean tree. The latter notes that the preceding screenshot had been created but not yet committed.
