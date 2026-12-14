# PR #22 main synchronization and verification

I synchronized PR #22 with `main` at `d99ddd4912f3f65ff8dfc783a3b989d2ba7e572e`, which contained PR #2 and PR #20, so the campaign branch would inherit the deterministic browser assertions before integration.

The merge result was `fbc8e8fc61afa8d31c47558b02eae3711c208cf9`. It had one conflict in `development-evidence/README.md`; I preserved the chapter evidence links on both sides. `tools/verify-browser-flow.mjs` merged without conflict and includes condition-based waits.

Local verification on this combined tree passed: `npm ci`, 74 tests, typecheck, lint, format check, content validation for all present historical and dramatic chapters, production build, and the full browser flow. The browser flow covered chapter selection, citations and fiction disclosure, sourced chapter routes, responsive screens, save/recovery, network failures, request retry identity, motion/pause behavior and offline catalogue use. Its first server start exited when another worktree owned port 5173; after stopping that server, the app and API launched from this worktree and every browser-flow group passed. The local Node runtime is 26.7.0, while the repository requires 26.14.0.

PR #7 was merged into `main` after this verification commit was created. Its separate follow-up sync is recorded in `2026-12-14-a-pr22-followup-main-sync.md`. The refreshed hosted checks on the final PR #22 head are required before integration.
