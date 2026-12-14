# I recorded and fixed a stale API test setup

While adding a browser assertion that the chapter HUD uses the episode's authored title, the test initially failed with an empty heading. The source and production build contained the new field, but the already-running API process still served an older response without `episodeTitle`. A direct request to that process confirmed the field was missing. After restarting the API from the current checkout, the same request returned the authored title and the browser assertion passed.

I updated this folder's run instructions to remind both developers to restart `npm run dev` after changing API or shared-engine code. The earlier failure is retained here as a test-environment issue, not hidden as an application regression.

## Retest

- After restarting the API from the current branch, `npm run test:browser` passed, including the episode-title and two-stat HUD assertions.
- On the same source revision, 38 unit tests, typecheck, lint, format check, content validation and production build also passed.
- The browser run explicitly skipped the Yeonsangun story because that episode is not in the A branch.
