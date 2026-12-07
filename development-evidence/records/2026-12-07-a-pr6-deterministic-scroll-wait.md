# PR #6 browser-flow scroll wait hardening

Checked 7 December 2026 at 06:44 UTC in the `feat/typed-chat-game-slice` checkout, based on `96c40fe300ef2878fc7b3a6c54838cc3e1a407cd`. The application change replaces a fixed 150 ms delay after a player submits a line from transcript history with a Playwright `waitForFunction` that waits until the transcript is within 24 px of its bottom. The existing assertion then reports the measured scroll geometry if the expected state is not reached.

## Verification

- `npm test`: passed, 39 tests across 2 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for both technical routes (6 reachable states and 5 transitions per route).
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:45047/ npm run test:browser`: passed. Responsive, storage-failure, interruption, typed-chat and transcript-fit checks passed. The Yeonsangun-specific section explicitly skipped because this PR #6 checkout does not contain B's `first-encounter` episode. No screenshots were taken.
- `git diff --check` and Prettier check on the edited browser runner: passed.

## Exact-head rerun

At 07:00 UTC, I reran the verification on PR #6 head `7e12fceb3e9d2471bf964e87db283d9a5218ae68`. The local runtime remained Node `v26.7.0`, not the declared `26.14.0`.

- `npm test`: passed, 39 tests across 2 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`: passed.
- `GET /api/health` through the Vite proxy returned `{"status":"ok"}`. `APP_URL=http://127.0.0.1:5173/ npm run test:browser` passed the technical-route responsive, keyboard, storage, typed-chat and transcript checks at seven viewport sizes. The Yeonsangun-specific section skipped because this PR does not contain `first-encounter`. No screenshots were taken.
- GitHub's current PR #6 head is `7e12fce`; both hosted test/browser jobs and GitGuardian passed on that exact head. The formal PR review decision remains `CHANGES_REQUESTED`; this test rerun and evidence update do not clear it.

## Setup failures and environment limit

- The first local browser invocation used npm argument forwarding incorrectly. Vite started on its fallback port 5177, where `/api/health` returned 404, so the runner stopped at its health precondition before testing the game. I stopped that Vite process and did not count this as a product failure.
- The corrected run used a Vite process started directly from `apps/web` on port 45047 and the API process started from this checkout on port 3001. I verified `GET /api/health` through the Vite proxy returned `{"status":"ok"}` before rerunning the browser flow.
- The installed runtime reported Node `v26.7.0`; `package.json` declares Node `26.14.0`. All listed local commands completed successfully under 26.7.0, but this is not an exact match to the repository's declared runtime. Hosted checks on the pre-edit PR #6 head `96c40fe` passed; these do not cover this new test change.
- The first Prettier check on the new predicate failed formatting. I ran Prettier on the edited file and repeated the check successfully.

These results are from the code tree immediately after the browser-runner edit. They do not claim hosted checks or B's review on the resulting new commit, and they do not clear the existing formal PR #6 `CHANGES_REQUESTED` review.
