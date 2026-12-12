# A added edge-to-edge device safe-area support

## Scope

On 7 December 2026, I updated the existing responsive game layout so edge-to-edge mobile viewports reserve the device's top, side, and bottom safe-area insets. The viewport now opts into `viewport-fit=cover`; the title, HUD, dialogue, and version marker use safe-area-aware offsets. In short landscape, the dialogue panel now moves below the safe-area-adjusted HUD and sizes itself between the safe top and bottom offsets.

I kept the approved composition and adjusted its existing offsets only. The browser flow now checks a phone title layout, a phone HUD and dialogue, and HUD/panel separation at 844×390 with deterministic simulated insets of 46px top, 42px left/right, and 30px bottom. It also verifies the viewport metadata enables safe-area handling.

## Discovery and correction

The first visual review of the simulated 844×390 safe-area capture showed the HUD overlapping the dialogue panel after the HUD moved below the top inset. I changed the short-landscape dialogue top offset to track the safe-area-adjusted HUD and constrained the panel between its actual safe top and bottom offsets.

The first browser rerun after that change caught an overly conservative height calculation clipping the composer by two pixels at 667×375. I corrected the panel height to use its actual top and bottom positions. The complete browser flow then passed, including the new inset geometry assertions and the existing phone, tablet, short-landscape, and desktop checks.

## Evidence

The application commit is `b7a10f2f73cea391d732285e49aa913bb39f6de4` on branch `a-responsive-ui-followup-20261207`, based on PR #7's exact parent head `c94223f00be8d201c9f06af8518af06a678c6db6`. The screenshots use CSS variables to simulate device insets because headless Chromium does not supply a physical phone's notch or home-indicator values:

- `../gameplay/20261207-safe-area-title-phone-390x844.png` shows the title and route controls inside the simulated horizontal safe area.
- `../gameplay/20261207-safe-area-gameplay-phone-390x844.png` shows the phone status controls, dialogue, and composer with top, side, and bottom insets.
- `../gameplay/20261207-safe-area-gameplay-landscape-844x390.png` shows the short-landscape status row above the dialogue panel, with both clear of the simulated notch and home-indicator areas.

I inspected all three captures after the final CSS correction. The portrait layout preserves the earlier composition; the landscape panel no longer overlaps the HUD. These captures demonstrate the simulated layout only, not a device-specific Safari/Android rendering or actual hardware safe-area values.

## Verification

On the worktree that became application commit `b7a10f2`:

- `npm test`: 43/43 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for both routes in both episodes.
- `npm run build`: passed.
- `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:5190/ npm run test:browser`: passed. It exercised both authored routes, storage failure recovery, reduced motion, existing responsive layouts, and the new simulated-safe-area assertions.

The local runtime used Node `v26.7.0`; the repository declares `26.14.0`. The check outputs above passed on this runtime.

After opening PR #10, I verified the hosted checks on exact head `1d1968ec679a08bad933afcf246f5dd2e119569a`: both the push-triggered and pull-request-triggered `Tests and browser flow` jobs passed, and GitGuardian passed. Imtj13's independent review of PR #10 remains requested; these checks do not record B-side readiness.
