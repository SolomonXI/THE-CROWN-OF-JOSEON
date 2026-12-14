# A local verification: replay an uncertain turn on PR #2

Date: 2026-12-08 02:07 UTC  
Exact tested application head: `2e56c5e11234205d3ca4e4aa6295dcac523adb9c`  
Parent: story-free UI port `b7214c343979a07d8466903c62a847e531623403`

B identified that `makeTurn` generated a new request ID for every send. If the server committed a turn but the response was lost, submitting the same draft could no longer replay the server's stored receipt. I now retain the request ID with the session, expected revision and text until the turn succeeds; a changed action or revision receives a fresh ID.

The browser regression let the API commit a turn, deliberately aborted its first response, then resubmitted the unchanged draft. The retry reused the same request ID and expected revision, received the stored reply, and displayed the player exchange once. The run also passed the short-screen and generic background-transition cases. The story-specific browser section remained skipped because this PR has no `first-encounter` episode.

| Check | Result |
| --- | --- |
| `npm test` | Pass, 39 tests across 2 files |
| `npm run typecheck` | Pass |
| `npm run lint` | Pass |
| `npm run format:check` | Pass |
| `npm run validate:content` | Pass for both technical-encounter routes |
| `npm run build` | Pass |
| `APP_URL=http://127.0.0.1:5174 npm run test:browser` | Pass, including the committed-turn/lost-response replay regression |
| `git diff --check` | Pass |

The browser run used the detached PR #2 checkout's API on port 3101 and Vite on 5174. Node was `26.7.0` and Playwright was `1.65.2`; the repository declares Node `26.14.0`. The supported-version result is therefore delegated to hosted CI.

This records A's local result only. It is not B's review or joint readiness to merge PR #2.

## Hosted verification

At exact PR head `6a3f54c65c186dc7c3c1dd1740d926613d15bf9c`, both hosted `Tests and browser flow` runs passed: [47968366417](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/47968366417) and [47968368883](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/47968368883). GitGuardian Security Checks also passed. These results cover the repository's pinned runtime for the tested PR head; the local Node version caveat above applies only to the separate local run.
