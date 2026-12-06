# I fixed a browser retry test that depended on development mode

**Reviewed candidate:** local merge of PR #7 `81dc1eb55e309a14541657d57beb9380935bff27` with PR #6 `a10251a1927327a677ae22e0e8899a67a52568e3`  
**Synthetic review commit:** `2b6864dd31124c06b58a32a830f045e85895d5fa`

## What I checked

In an isolated worktree, the combined candidate passed 40 tests, typecheck, lint, format check, content validation and production build. Content validation found 44 historical-route and 49 drama-route states in the Yeonsangun story.

I then ran the browser suite against the production build served by Express. It timed out while waiting for the saved-journey confirmation dialog to close. The application had received the retry, but the test fixture still returned `content_changed` on its second request.

## Why the check failed

The fixture returned two failures by counting requests. That only worked in React development mode, where Strict Mode runs the initial effect twice. Production made one initial request, so the player's explicit retry became request two and received another failure. This was a browser-test setup weakness, not evidence that the resume flow itself was broken.

## Fix and retest

I changed the fixture to return the expected stale-save response until the test explicitly clicks **Resume my saved journey**. From that point it returns the recovered session. The test no longer depends on development versus production request counts.

- `npx prettier --write tools/verify-browser-flow.mjs`: passed; no formatting changes were needed.
- `npx eslint tools/verify-browser-flow.mjs`: passed.
- `npm run test:browser` on A's current development preview: passed; the Yeonsangun-specific route is explicitly skipped because its content is not in A's branch.
- The production browser retest on the updated combined candidate is pending this fix being applied to the isolated review worktree.

The exact first failure is preserved here rather than being represented as an application regression or silently replaced by the development-only pass.
