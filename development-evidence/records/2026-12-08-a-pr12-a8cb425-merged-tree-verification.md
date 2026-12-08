# PR #12 merged-tree verification at `a8cb425`

Date: 2026-12-08 UTC
Author: SolomonXI
Target: PR #12 exact head `a8cb4255e89001d2e4224b7840b5af386dd4ea7b`
Base: PR #7 exact head `c3f15953505c5d63c443ac4d68c67f17e1af96bc`

## Exact tree

I fetched the PR #12 feature branch after PR #13 merged. GitHub and the fetched remote ref reported PR #12 at `a8cb4255e89001d2e4224b7840b5af386dd4ea7b`. The merge commit's tree is `dc3a2f107e4b00c8f6693fb98dae9d4524b6dae7`, identical to PR #13 head `0689d0d19a8876b594eb25e90b2d44c8d1c3a1ed`. I ran the checks below from a clean local checkout of that identical tree.

## Local checks

The environment is Node v26.7.0; this repository declares Node v26.14.0. These checks nevertheless completed successfully:

- `npm run format:check`
- `npm test` (43/43)
- `npm run typecheck`
- `npm run lint`
- `npm run validate:content` (historical route: 44 states/44 transitions; drama route: 49 states/50 transitions; technical route: 6 states/5 transitions)
- `npm run build`
- `npm run test:browser` with API and Vite dev servers running; all browser-flow assertions passed, including saved-story recovery, historical and dramatic routes, responsive layouts through 280×480 and landscape sizes, pause interruption, and reduced motion.

The first standalone `npm run test:browser` attempt failed before opening a browser because the required Vite server was not running (`ECONNREFUSED 127.0.0.1:5173`). I started the documented API/web development stack and reran the unchanged browser flow successfully. This was a test setup failure, not an application failure. The browser emitted the expected reduced-motion diagnostic while the suite exercised reduced motion.

## Hosted checks

On exact PR #12 head `a8cb4255e89001d2e4224b7840b5af386dd4ea7b`:

- Verify game run `47952415385`: success.
- Verify game run `47952421936`: success.
- GitGuardian Security Checks: success.

## Review status and limits

This is A's independent verification record for the merged tree. It does not itself record B's readiness on PR #12's new head. B's issue #1 note `7500506802` explicitly withheld readiness while the hosted checks were running; a fresh exact-head response is still required. No physical handset or macOS/Chrome run was performed by A. PR #7's Korean-reader and classical-Chinese source gate remains open, and no content or application change was made in this evidence-only verification.
