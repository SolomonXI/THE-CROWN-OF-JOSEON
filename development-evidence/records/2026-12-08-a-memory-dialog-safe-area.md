# Decision record safe-area verification

Date: 2026-12-08 UTC
Author: SolomonXI
Feature base: PR #7 head `60b258542570de2e8a633802fd2d989479dea196`
Application change: `17c7fddc29297b3086b458647d5c1f082cbd7ba2`

## Change

The decision-record overlay now pads its contents by the larger of the existing 1.5rem spacing and each device safe-area inset. The record's scrollable height also reserves the top and bottom safe areas. The browser flow injects deterministic safe-area values and checks the dialog bounds at 360x640, then removes the overrides.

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

This is a focused modal-layout fix. It does not resolve PR #7's Korean-reader or classical-Chinese source gate. Hosted verification on PR #17 head `b732acc94472e10c607ced6f0187bd4b27e4a8f2` passed: both Tests and browser flow runs (`47957213842`, `47957220663`) and GitGuardian Security Checks passed. The three required hosted checks are green; the PR remains open for independent review.
