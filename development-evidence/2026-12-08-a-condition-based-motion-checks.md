# Condition-based motion checks

## Change

On top of `32e297bfd3549893faf4324f012aa75885d23af3`, the browser flow now
waits for the character's first measurable idle movement instead of sleeping
for 1.4 seconds and then another 700 ms. The pause-interruption assertion waits
for a stable character frame for 750 ms, bounded by an 1.8 second browser-side
check, instead of sampling after fixed sleeps. It also deliberately applies a
continuously moving Web Animation and verifies that the same stability helper
rejects it. The regression cancels only the animation handle it created, so it
does not cancel application-owned character animations. This guards against a
short false-positive window near an animation turning point.

The first attempt to apply these test-only changes to PR #7 copied the whole
PR #2 browser script, which failed its PR #7-specific episode-title assertion.
I restored PR #7's original script and applied only the focused wait changes;
the exact PR #7 browser flow then passed. The failed attempt was a test-script
transfer mistake, not a game failure.

## Verification

- `node --check tools/verify-browser-flow.mjs`: passed.
- Prettier check for `tools/verify-browser-flow.mjs`: passed.
- `git diff --check`: passed.
- `npm test`: 39/39 passed.
- On the final rerun, passing Vite flags through `npm run dev:web -- --host ... --port ...` failed because npm forwarded them in an invalid order. Starting the installed Vite binary directly with the same host/port settings worked.
- Browser flow passed three times on PR #2 base `a0bd2437990f92aee2d7784d48683ebb1438b0f9`; its story-specific case was skipped because that base does not contain story content.
- Browser flow passed once with the first focused motion-wait changes applied locally to exact PR #7 head `bfc34520a2f9970599b93fd549851e69bae95841`; both story routes passed. After B's feedback, the strengthened 750 ms stability guard and deliberate-motion negative check passed the PR #2 and PR #7 flows once each.
- Local Node was `v26.7.0`; the repository pins `26.14.0`.
- The Playwright browser flow passed on the installed browser. No screenshot was created.

## Independent review

- Imtj13 reviewed exact candidate `f14f5ec28b4d1003f96edaca08f53e7324eeffdc` and reported no changes required. On `b71b079`, B temporarily removed both `paused` conditions from the character motion image in `apps/web/src/App.tsx`; the browser flow then failed in two runs with the specific paused-character message. B restored the application file and reported a clean checkout; the test code is unchanged in `f14f5ec`.
- B also reports `npm test` 39/39, `format:check`, `lint`, one browser-flow pass on the PR #2 base, both hosted test runs and GitGuardian passing on `f14f5ec`. B did not run typecheck, content validation, build, or the PR #7 overlay. This review is technical only, with no readiness or merge consent.

This is test-only work. It does not change the game UI or production runtime.
