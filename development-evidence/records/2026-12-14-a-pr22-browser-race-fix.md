# PR #22 browser-flow race fix

The first hosted browser check on the synchronized PR #22 candidate `132e25b283b4272169d4ef508849d9893320f2a9` failed in the 1505 dramatic-route flow. It timed out waiting for the final answer after the test submitted a second message immediately after the first `Enter`, without waiting for the first server response. A second local run reproduced the same ordering problem in the adjacent 1503 dramatic-route flow.

I added response-state waits after each first turn in both scenarios: the 1503 memorial reply and the 1505 officials-approved reply. The 1503 and 1505 scenarios now submit their follow-up typed message only after the expected scene text appears. This makes the test follow the browser-visible state and removes dependence on API timing.

On the corrected worktree, `npm run test:browser` passed the full suite, including both formerly racy dramatic routes and every chapter route. The run also covers responsive viewport checks, source citations, save/recovery, lost-response idempotency, offline storage, reduced motion and pause. The local run uses Node 26.7.0 rather than the repository's required 26.14.0; hosted checks on the updated head provide that runtime validation. The failure log from the hosted run remains available at [run 49385389365](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/49385389365).

This browser-only fix does not change episode content or application behavior. Fresh hosted tests and browser flow must pass on the updated PR head before integration.
