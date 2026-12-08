# Raise small-phone speaker labels to 12px

Date: 2026-12-07 UTC  
Author: SolomonXI  
Branch: `a-mobile-dialog-scroll-20261207`, PR #13 follow-up at base commit `f001ed907d1fce410279231f36e0b435c30382da`

## Review note

Imtj13 noted that the compact route and transcript speaker labels were 10.9px and 10.2px on a 280×480 viewport, below a typical 12px floor. This was a non-blocking legibility concern, not a request to redesign the layout. The note also flagged that the shared pause shade had not been exercised with the leave-confirmation group open. I addressed both in the PR #13 follow-up.

## Change

The phone breakpoint now uses 12px for `.hud-caption`, the route `.speaker-line small`, and `.chat-speaker`. The browser assertion checks that the route and transcript speaker labels each compute to at least 12px at 280×480. The pause interruption flow now opens “Leave this journey” at 280×480, verifies the confirmation dialog is reachable, checks that “Keep playing” restores the pause menu, and checks that “Continue story” returns to the dialogue.

My first typography test run exposed that my initial CSS edit had changed a different `.speaker-line small` rule: the phone route label still measured 10.88px, so the new threshold failed with actual application CSS. I corrected the mobile override and reran the full flow. The initial pause-menu draft also incorrectly expected the unexpanded menu to overflow; it fits at 280×480. I moved the reachability assertion to the expanded confirmation state. These were test-development failures, not regressions in the final implementation.

## Verification

On the final working tree, before commit:

- `APP_URL=http://127.0.0.1:5339/ npm run test:browser` passed (exit 0), including the 12px label threshold and pause-confirmation interruption flow.
- `npm run format:check` passed.
- `npm test` passed (43/43 tests across four files).
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run validate:content` passed for both routes in both content files.
- `npm run build` passed.
- `git diff --check` passed.

The local runtime is Node v26.7.0; the repository workflow uses Node v26.14.0. Browser verification was on local Linux Chromium. This does not establish macOS/Chrome reproducibility, physical-device or screen-reader behavior, or PR #7 readiness. The Korean-reader and source review gate on PR #7 remains open.

After pushing the code, I captured and visually inspected a 280×480 conversation at exact revision `f87626fca757a2734a0c7421db28417da92a605a`. Both speaker labels are readable on screen, the dialogue remains within the viewport, and the lower composer remains available. The PNG and its clean-tree manifest are `../gameplay/20261208T000930Z-solomonxi-small-phone-speaker-labels-280x480.png` and `../gameplay/20261208T000930Z-solomonxi-small-phone-speaker-labels-280x480.json`.

## Review source

Imtj13's observations are recorded in [the PR #13 review comment](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/pull/13#issuecomment-7499860201). The application and browser-flow changes are on PR #13; no direct `main` changes were made.
