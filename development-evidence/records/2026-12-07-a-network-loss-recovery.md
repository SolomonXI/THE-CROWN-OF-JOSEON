# Network-loss and missing-save recovery

## What changed

I found an untested recovery path while checking the acceptance map. The app already kept a typed draft after failed turns, but a dropped `fetch` exposed the browser's raw `Failed to fetch` message. The recovery path for an expired server session also had no browser assertion.

In `709f0c9bd7b128163155c255e702bc05eec8f00a`, the request helper now converts connection failures into a safe, readable game error. A failed turn explains that the server may or may not have received the message, while the last confirmed scene and draft remain visible. This wording avoids falsely promising that a network request was not processed. Browser coverage now also verifies that a confirmed expired session clears its stale local ID and lets the player begin again. Existing coverage continues to exercise stale revisions, changed story content and blocked browser storage.

## Failures and corrections

- The first new offline-save assertion expected “saved on this device”, but the existing title screen says “stored on this device”. That was a test-copy mismatch, not a product defect; I changed the assertion to match the actual text.
- The next browser run reproduced a product defect on a dropped turn request: the visible alert was the raw browser message `Failed to fetch`. I wrapped rejected `fetch` calls in `GameRequestError` and added context-specific player guidance.
- I adjusted the final assertion to check the cautious wording about the uncertain request outcome, then reran the complete browser flow successfully.

## Verification

- Isolated API on `127.0.0.1:34127` and Vite preview on `127.0.0.1:5197`; `APP_URL=http://127.0.0.1:5197/ npm run test:browser`: passed. Both Yeonsangun routes ran, including the expired-save cleanup and offline resume/turn cases, alongside the responsive, accessibility, recap, storage and motion checks.
- `npm test`: 43 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: all four route/episode combinations passed (44, 49, 6 and 6 reachable states).
- `npm run build`: passed.
- Both isolated preview servers were stopped after the run.

The code change is on PR #7 at `709f0c9bd7b128163155c255e702bc05eec8f00a`. These are A-side results; B's exact-head review and hosted checks for this updated candidate are still required.
