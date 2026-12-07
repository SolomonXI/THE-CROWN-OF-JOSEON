# A fixes the short portrait title layout

## Discovery and correction

While extending the responsive check to a 320×568 handset, I measured the title screen at 573px inside a 568px shell whose vertical overflow was hidden. The opening screen could clip at the bottom. I made the title flow in a scrollable layout for narrow, short portrait viewports. A first capture then showed the persistent title HUD overlapping the emblem, so I hid that redundant HUD at the same breakpoint.

The safe-area browser check first failed with the emblem at y=12 despite a simulated 46px top inset. I added top and bottom inset padding to the compact title. I then corrected the regression setup to scroll both the page and the shell, and reset those positions before the following landscape checks. The browser flow now verifies the emblem clears 46px top and 42px side insets, the route note remains above a 30px bottom inset when scrolled to the end, and the redundant title HUD is hidden at 320×568. The existing 360×640, 375×667, tablet, landscape and desktop flows remain in the same run.

## Evidence

The application and browser-test changes are commits `4e83205cba94216a80a60258600c5e05a299b269` and `2e37b934928d712f245a8bfe7f982125bbbb9e38` on branch `a-responsive-ui-followup-20261207`, stacked on PR #10's prior head `b08fdbb1f29dd125063c0757a50536bfeb21fa76` and PR #7's base head `c94223f00be8d201c9f06af8518af06a678c6db6`.

- `../gameplay/20261207T181026Z-solomonxi-short-portrait-title-safe-area-2e37b93-320x568.png` shows the final title screen on application commit `2e37b93`. I inspected the capture; the seal, title, route choices, begin action and route note are visible.
- `../gameplay/20261207T180147Z-solomonxi-short-portrait-title-final-320x568.png` records the intermediate scrolling-only layout. Visual review showed the HUD still covering the emblem; it is retained as discovery evidence, not as the final layout.
- The earlier browser probe reported a 573px title box in a 568px shell with hidden overflow. The browser check injects deterministic CSS variables to simulate 46px top, 42px side and 30px bottom insets; the screenshot itself uses Chromium's default inset values.

These are headless Chromium captures at a simulated viewport size, not a physical handset rendering.

## Verification

On the final application change at `2e37b93`:

- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`: passed, including both story routes, the existing responsive checks and the new 320×568 short-portrait safe-area assertions.
- `npm test`: 43/43 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- Local Node was `v26.7.0`; the repository declares `26.14.0`.

The hosted checks for the previously pushed PR #10 head `10f5f297d41f98feb98e4ca800435688f4bab66f` were pending when I checked; the later `2e37b93` application commit and this evidence update are awaiting their push. PR #10 remains open and Imtj13's review is still pending; I have not recorded peer readiness or a merge decision.
