# PR #12 merged-tree verification at `a8cb425`

Date: 2026-12-08 UTC
Author: SolomonXI
Target: PR #12 exact head `a8cb4255e89001d2e4224b7840b5af386dd4ea7b`
Base when checked: PR #7 exact head `c3f15953505c5d63c443ac4d68c67f17e1af96bc`. PR #12 was later integrated into PR #7 at merge commit `3becec67d518289c48f95b6274fe6d90457d45b9`; this evidence record is being resubmitted in a replacement PR based on that updated feature branch.

## Exact tree

I fetched the PR #12 feature branch after PR #13 merged. GitHub and the fetched remote ref reported PR #12 at `a8cb4255e89001d2e4224b7840b5af386dd4ea7b`. The merge commit's tree is `dc3a2f107e4b00c8f6693fb98dae9d4524b6dae7`, identical to PR #13 head `0689d0d19a8876b594eb25e90b2d44c8d1c3a1ed`. I ran the checks below from a clean local checkout of that identical tree.

## Local checks

All local checks below ran in Linux with Node v26.7.0. The browser flow used Playwright 1.65.2 and its bundled Chromium 159.0.8154.6. This repository declares Node v26.14.0. These checks nevertheless completed successfully:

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

This is A's independent verification record for PR #12's merged tree. B recorded technical readiness for PR #12 head `a8cb4255e89001d2e4224b7840b5af386dd4ea7b` in issue #1 comment `7500566043`, limited to its feature-branch base and explicitly not an approval or agreement to merge. PR #12 was subsequently integrated into PR #7 at `3becec67d518289c48f95b6274fe6d90457d45b9`. This record does not record B's readiness on the replacement evidence PR's head or readiness to merge PR #7 to its parent or `main`. No physical handset or macOS/Chrome run was performed by A. PR #7's Korean-reader and classical-Chinese source gate remains open, and no content or application change was made in this evidence-only verification.

## Commit attribution

The superseded PR #15 proposal included commit `d9b4f2904602bc19fc2ef0a9de79b00e48a0cd8a`, whose noreply email uses user ID `239909796`. GitHub maps that ID to `I-code-gif`, not to the authenticated `SolomonXI` account (ID `146200433`). I cannot confirm that `I-code-gif` is the owner's account, so I left that history unchanged and will not merge that branch. This replacement is rebuilt from PR #7 head `3becec67d518289c48f95b6274fe6d90457d45b9` as one fresh evidence commit, authored with the authenticated `SolomonXI` noreply address. No existing commit history is rewritten.
