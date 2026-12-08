# Decision record safe-area verification

Date: 2026-12-08 UTC
Author: SolomonXI
Feature base: PR #7 head `60b258542570de2e8a633802fd2d989479dea196`
Application commits: initial fix `17c7fddc29297b3086b458647d5c1f082cbd7ba2`; review follow-up `1813e37ff6adbb7ceb706249eb66da0f5a108101`

## Change

The decision-record overlay now pads its contents by the larger of the existing 1.5rem spacing and each device safe-area inset. Its scrollable height uses the same effective top and bottom spacing, so the max-height cap matches the dialog padding. The browser flow injects deterministic safe-area values and checks dialog bounds at both 360x640 and short-landscape 844x390, then removes the overrides and restores the 280x480 viewport for keyboard, focus-return, reopen and reload checks.

## Verification

Environment: Linux, Node v26.7.0, Playwright 1.65.2. The repository declares Node v26.14.0. No physical device was tested and no screenshot was captured.

Before the CSS fix, the new browser assertion failed as intended: with a 48px left safe-area inset, the decision record began at x=24px. After the fix, the following checks passed on application commit `17c7fdd`:

- `npm run format:check`
- `npm run test:browser`, including the new safe-area bounds assertion and existing historical, dramatic, recovery, reduced-motion, pause, and responsive flows
- `npm test` (43/43)
- `npm run typecheck`
- `npm run lint`
- `npm run validate:content`
- `npm run build`

The first format check stopped because Prettier needed to reflow the added CSS declaration. I ran Prettier on `apps/web/src/game.css`; the subsequent format check passed. The first post-fix combined verification command completed all checks above successfully.

Imtj13 independently reviewed the first implementation at `b732acc` and confirmed the CSS fix, but found that the browser test did not exercise the max-height cap in a short landscape viewport and left later checks at 360x640 instead of 280x480. I added the 844x390 bounds assertion, restored the compact viewport after safe-area cleanup, and aligned the CSS cap with the larger safe-area-or-spacing padding. The browser flow and all listed local checks passed again after these updates. No physical device was tested.

This is a focused modal-layout fix. It does not resolve PR #7's Korean-reader or classical-Chinese source gate. Hosted verification on PR #17 head `b732acc94472e10c607ced6f0187bd4b27e4a8f2` passed: both Tests and browser flow runs (`47957213842`, `47957220663`) and GitGuardian Security Checks passed. After the evidence-only update at `9cc49c7`, both hosted Tests and browser flow runs (`47957766903`, `47957775998`) and GitGuardian passed again. The subsequent code and regression-test changes were pushed as `1813e37ff6adbb7ceb706249eb66da0f5a108101`. Both hosted Tests and browser flow runs (`47958497305`, `47958505023`) and GitGuardian passed on review head `94981e2c467dc304ff28f539819aaafc64521a1b`. PR #17 was then integrated into the PR #7 feature branch as merge commit `ce33268d2f2510f852e5d6c544f7405905fecf01`; both hosted test runs (`47958939259`, `47958950346`) and GitGuardian also passed on that exact integrated head.
