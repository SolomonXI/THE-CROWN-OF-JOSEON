# Save replacement dialog scrolls on short screens

Date: 2026-12-07 UTC
Author: SolomonXI
Branch: `a-mobile-dialog-scroll-20261207`, based on PR #12 head `e86ce17b460b5b9220c026fe639f70e1a2f598c7`

## Reproduction

I ran the changed-story save flow at 280×480 with mobile emulation, using a saved session that returns `409 content_changed`. On PR #12's exact application files and dialog CSS, the dialog shade had `overflow-y: visible`; `.game-shell` measured 573.5px high and the final 44px action ended at y=504.1 in a 480px viewport. The baseline capture shows the last action clipped.

I also reproduced the reported state on the main-bound PR #2 exact head `15b36ae121801effe053adcb8034ee376250ceb7`. It still offered Resume for the stale save, and the replacement-dialog heading began at y=-97.2 in the 480px viewport. That capture demonstrates why #2 cannot go to `main` before the stacked recovery and scrolling changes are integrated.

The earlier PR #12 browser check needed several wheel gestures because the page and dialog content were separate scroll areas. I verified the clipping and the computed style on the exact `e86ce17` code before changing the CSS.

## Change

The modal shade now stays fixed to the viewport and owns an `overflow-y: auto` scroll area. Safe-area padding keeps the panel clear of device insets; the panel width is constrained inside that padding. The browser flow now checks the shade's scroll style and overflowing content at 280×480, then verifies that one wheel gesture reaches the heading and final action. It exercises both the stale-save replacement dialog and the retryable network-error dialog.

The final capture was inspected after one gesture: the final button occupies y=380 to 424 and is fully inside the viewport. No physical handset or screen reader was tested.

## Checks

At application commit `68a28212eb33a12270ddd7db882d74864750b2dd`, local checks passed:

- `npm run format:check`
- `git diff --check`
- `npm test` (43/43)
- `npm run typecheck`
- `npm run lint`
- `npm run validate:content`
- `npm run build`
- `APP_URL=http://127.0.0.1:5187/ npm run test:browser` (all browser-flow assertions)

The local shell uses Node v26.7.0; the repository workflow explicitly installs Node v26.14.0. Hosted workflow runs `47925684246` (push) and `47925722561` (pull request), both on exact head `1d58689a6a93196e93bd692b0a969c42a359b5c2`, passed all steps including the browser flow. GitGuardian also passed. Vite's first requested port 5179 was already occupied, so I reran successfully on 5187 with the API on 3302.

## Evidence

- `gameplay/20261207T2137Z-solomonxi-stale-save-dialog-clipped-280x480.png` records the clipped baseline on `e86ce17`.
- `gameplay/20261207T2139Z-solomonxi-stale-save-dialog-scroll-280x480.png` records the reachable actions after one gesture on `68a2821`.
- `gameplay/20261207T2148Z-solomonxi-mainbound-save-dialog-before-fix-280x480.png` records the stale Resume action and clipped heading on the exact main-bound PR #2 head `15b36ae`.

This branch is a follow-up to PR #12. It does not merge either PR or resolve PR #7's Korean-reader and source review gate.
