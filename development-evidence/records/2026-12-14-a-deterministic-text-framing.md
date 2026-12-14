# Deterministic free-text framing and polarity

**Branch:** `solo/new-year-sun-halo-20261213` (PR #31)

**Verified source base:** `af3dd551158d8eb881f12f44e15e2f728b80b2f6` plus the working-tree changes described below
**Local runtime:** Node `v26.7.0`, npm `11.19.0`; the repository requests Node `26.14.0`.

## Finding and change

An exhaustive pass through public chapter aliases exposed two deterministic text-matching defects. First, comparing only whether a phrase contained any negation missed a second negation introduced by wording such as “I do not want to” around an already-negative authored alias. Second, an explicit choice could be mistaken for a question because its authored subject included words such as “might” or “should I”.

The engine now compares the number of polarity markers, rejects negative phrases whose principal action conflicts with the authored negative action, and accepts a complete authored alias inside a clear action frame. It still clarifies when the message adds uncertainty, an extra negation, a competing intent, or a question mark. Clarification and help remain non-mutating.

## Verification

- Focused engine and campaign phrasing tests: 2 test files, 230 tests passed.
- Full Vitest suite: 51 test files, 430 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for all public chapters on both routes; every reachable state retains a path to an ending.
- `npm run build`: passed.
- `npm run test:browser`: passed, including the full Yeonsangun routes, mobile layouts, typed replies, persistence/recovery and reduced-motion behaviour.
- `git diff --check`: passed.

The browser run emitted Motion's informational reduced-motion warning because the test environment has reduced motion enabled. The reduced-motion browser assertions passed. Local checks ran on Node `26.7.0`, not the repository-pinned `26.14.0`; hosted checks on the pushed PR head should be checked before relying on them.

## Limits and next review

Player messages are free-form up to the existing 240-character cap, but decisions are still resolved against authored aliases using deterministic rules. The game cannot safely promise to understand every possible sentence or intended meaning. Unsupported, ambiguous, negated or uncertain messages receive clarification instead of advancing state. The regression test walks every reachable state of every public chapter on both historical and dramatic routes; it does not replace historical-source review, Korean-language review, or qualitative playtesting.

PR #31 remains an unmerged feature candidate. Recheck its current head and hosted checks after pushing this change. No readiness or review is attributed to another developer.

## Visual play evidence

`gameplay/20261214T195637Z-solomonxi-1523-halo-typed-opening-390x844.png` and its JSON manifest show the final public chapter at 390×844 after the player types “Please, record the halo around the sun.” The transcript displays the committed player line and the recorder's next reply while keeping the free-text composer visible. I inspected the capture; the phone layout fits without horizontal overflow. The manifest records code revision `18d79386348a9bf21a209f77e4f873033e28df5e` and confirms application files match it.
