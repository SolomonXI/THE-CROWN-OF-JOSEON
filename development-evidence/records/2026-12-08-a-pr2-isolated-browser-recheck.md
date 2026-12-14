# Isolated browser recheck on PR #2

Date: 2026-12-08 (UTC)  
Exact tested application head: `626d10be8640e08db3f3fd76f3eb668839a23097`

I reran the browser suite against the current PR #2 checkout. My first invocation used the default `APP_URL` (`http://127.0.0.1:5173/`) and failed at the title subtitle assertion. The browser had reached a pre-existing Vite process from the separate `THE-CROWN-OF-JOSEON-responsive-ui` worktree, whose Yeonsangun-specific subtitle was not expected by this story-free PR #2 checkout. This was a test-environment collision, not an application failure. I retained the failed result here rather than treating it as a pass.

I isolated the checkout by starting its API on port 3031 and Vite on port 5175, with Vite proxying `/api` to that API, then ran:

```sh
APP_URL=http://127.0.0.1:5175/ npm run test:browser
```

The isolated run exited 0. The responsive, typed conversation, save recovery, reduced-motion, generic background transition and pending-turn retry checks passed. The story-specific browser section was explicitly skipped because PR #2 does not include the `first-encounter` episode. No screenshot was captured.

The local runtime was Linux x86_64, Node `26.7.0`, Playwright `1.65.2` and Chrome for Testing `159.0.8154.6`. The repository declares Node `26.14.0`, so this local run does not replace CI coverage on the declared version. At this exact head, hosted workflow runs `47968964733` and `47968970655` and GitGuardian passed.

This is A's local verification only. It is not B's review or joint readiness to merge PR #2.
