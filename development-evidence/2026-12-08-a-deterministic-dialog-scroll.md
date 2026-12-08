# Deterministic saved-journey dialog scroll check

## Change

On branch `a-deterministic-scroll-wait-20261208`, based on PR #2 head
`a0bd2437990f92aee2d7784d48683ebb1438b0f9`, replace the fixed 600 ms pause
after each wheel gesture with a bounded browser condition wait. The browser
flow now waits until the selected dialog target is fully inside the viewport,
and reports a failure if the target is no longer mounted or is not reachable
within two seconds.

## Verification

- `node --check tools/verify-browser-flow.mjs`: passed.
- Prettier check for `tools/verify-browser-flow.mjs`: passed.
- `git diff --check`: passed.
- Browser flow on the PR #2 base: passed three consecutive runs using the
  isolated API on port 3318 and web preview on port 5187. The story-specific
  flow was skipped on this base because it does not include the story content.
- Browser flow on exact PR #7 head `bfc34520a2f9970599b93fd549851e69bae95841`
  with the same test change applied locally: passed, including both story
  routes, the saved-journey dialog, and responsive viewports.
- The installed runtime was Node 26.7.0, while the repository pins Node
  26.14.0. This local run does not verify the pinned runtime.

## Setup failure retained for context

The first local browser attempt did not reach the game: Vite was started from
the repository root rather than `apps/web`, producing a 404, and the next
attempt had no API process behind the configured proxy, producing a 502. I
corrected the preview root and started an isolated API and preview before the
successful runs above. These were harness setup failures, not game failures.
