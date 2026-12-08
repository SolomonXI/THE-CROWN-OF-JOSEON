# Condition-based motion checks

## Change

On top of `32e297bfd3549893faf4324f012aa75885d23af3`, the browser flow now
waits for the character's first measurable idle movement instead of sleeping
for 1.4 seconds and then another 700 ms. The pause-interruption assertion waits
for a stable character frame for 180 ms, bounded by a 700 ms browser-side check,
instead of sampling after fixed 250 ms and 450 ms sleeps. This keeps the checks
tied to visible behaviour and can finish as soon as the animation reaches the
expected state.

## Verification

- `node --check tools/verify-browser-flow.mjs`: passed.
- Prettier check for `tools/verify-browser-flow.mjs`: passed.
- `git diff --check`: passed.
- Browser flow passed three times on PR #2 base `a0bd2437990f92aee2d7784d48683ebb1438b0f9`; its story-specific case was skipped because that base does not contain story content.
- Browser flow passed once with the same test changes applied locally to exact PR #7 head `bfc34520a2f9970599b93fd549851e69bae95841`; both story routes passed.
- Local Node was `v26.7.0`; the repository pins `26.14.0`.
- The Playwright browser flow passed on the installed browser. No screenshot was created.

This is test-only work. It does not change the game UI or production runtime.
