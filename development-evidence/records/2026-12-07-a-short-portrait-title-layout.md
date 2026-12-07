# A fixes the short portrait title layout

## Discovery and correction

While extending the responsive check to a 320×568 handset, I measured the title screen at 573px inside a 568px shell whose vertical overflow was hidden. The opening screen could clip at the bottom. I made the title shell scrollable for narrow, short portrait viewports and moved the title into normal flow. A first capture then showed the persistent title HUD overlapping the emblem, so I hid that redundant HUD at the same breakpoint.

The browser flow now asserts that the shell scrolls, the title HUD is hidden and the route note can be scrolled fully into view at 320×568. The existing 360×640, 375×667, tablet, landscape and desktop flows remain in the same run.

## Evidence

The application and browser-test change is commit `4e83205cba94216a80a60258600c5e05a299b269` on branch `a-responsive-ui-followup-20261207`, stacked on PR #10's prior head `b08fdbb1f29dd125063c0757a50536bfeb21fa76` and PR #7's base head `c94223f00be8d201c9f06af8518af06a678c6db6`.

- `../gameplay/20261207T180234Z-solomonxi-short-portrait-title-4e83205-320x568.png` is the corrected short-portrait title capture. I inspected it after hiding the overlapping HUD; the seal, title, route choices, begin action and route note are visible.
- `../gameplay/20261207T180147Z-solomonxi-short-portrait-title-final-320x568.png` records the intermediate scrolling-only layout. Visual review showed the HUD still covering the emblem; this is retained as discovery evidence, not as the final layout.
- The earlier browser probe reported a 573px title box in a 568px shell with hidden overflow. The later check covers the route note's viewport bounds after scrolling.

These are headless Chromium captures at a simulated viewport size, not a physical handset rendering.

## Verification

On exact application commit `4e83205`:

- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`: passed, including both story routes, the existing responsive checks and the new 320×568 short-portrait assertions.
- `npm test`: 43/43 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- Local Node was `v26.7.0`; the repository declares `26.14.0`.

The hosted checks for this new head have not yet run. PR #10 remains open and Imtj13's review is still pending; I have not recorded peer readiness or a merge decision.
