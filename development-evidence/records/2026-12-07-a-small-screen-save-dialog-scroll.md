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

## Browser assertion timing follow-up

On 2026-12-07, Imtj13 reported that the browser flow failed 3/3 on macOS/Chrome at the final-button reachability assertion on PR #13 head `87c065768fa48af70e27295cc944b5d87fc7aab3`. The final button was at y=452.375 with a 44px height in a 480px viewport. Her trace found that the test checked the heading first, while it was already at scroll position 0, then sent the downward gesture only 100ms later. The scroll position briefly reached 6 and returned to 0. In her temporary test copy, waiting 600ms and scrolling down to the final button before scrolling up to the heading passed once.

I fetched that exact PR head into an isolated detached worktree. My first local browser attempt failed at API health with HTTP 502 because the isolated Vite preview still targeted the default API port 3001 while the test API was on 3317. After setting `API_PROXY_TARGET=http://127.0.0.1:3317`, the unchanged committed flow passed once on Linux Chromium. I applied only Imtj13's two test changes in the temporary worktree: check the final button before the heading, and wait 600ms after each wheel gesture. The full browser flow then passed 3/3 consecutive runs. Each run printed both PASS lines.

On the patched temporary tree, `format:check`, `git diff --check`, `test` (43/43), `typecheck`, `lint`, `validate:content` and `build` all passed. Local Node is v26.7.0 while the repository requires v26.14.0; Imtj13's report used Node 26.14.0. This is a browser-test timing adjustment only; no application CSS changed. It still needs the hosted PR checks and a fresh review on the pushed head. These local runs do not establish macOS reproducibility, physical-device behavior, or PR #7 readiness.

I also took up Imtj13's non-blocking suggestion to cover the shared pause shade when its leave-confirmation text is open. My first draft incorrectly required the initial pause menu to overflow at 280×480; the flow correctly failed that test assertion because the unexpanded menu fits. I moved the reachability check to after opening the leave-confirmation group, and verified that Keep playing returns to the pause actions and Continue story closes the dialog. The full browser flow then passed three consecutive runs with both save-replacement and pause-confirmation states covered. The failed draft was a test-authoring error, not an application failure.
