# Free-text alias coverage on the Yeonsangun story

- Developer: SolomonXI
- Date: 2026-12-07, Europe/London
- Starting PR #7 head: `ce7d9fe7c0efd71c923654def9ac9d06e919188f`
- Scope: test-only regression coverage for authored free-text aliases in both story routes.

## What I checked

I added a traversal over reachable story states for the historical and dramatic routes. For every available choice at each state, the test submits each authored alias as player text and checks that it commits to the same state as selecting that choice directly. This makes the test exercise the interface the player actually uses: typed messages matched against authored aliases.

## False start and correction

My first draft also tried the visible choice descriptions as free-text commands. That was the wrong contract: the player is not given suggested-choice buttons, and a description is not necessarily one of the authored aliases. Those phrases correctly produced clarification replies, so I removed them from the acceptance test rather than widening matching behaviour or changing the story. The final test checks only authored aliases. An initial Prettier check also failed on this new test file; I applied Prettier and reran the check successfully.

These were test-design and formatting mistakes, not confirmed game defects. The first draft was never committed or pushed.

## Verification

- Focused alias test: 2 route cases passed.
- Full test suite: 43 tests passed.
- Typecheck, lint, format check, content validation and production build: passed.
- Browser flow against this checkout at `http://127.0.0.1:5181/`, proxied to its API at `127.0.0.1:3011`: all story, responsive, typed-chat, recap, save-recovery, reduced-motion and storage-failure assertions passed.
- No visual change was made, so I did not create a screenshot for this test-only update. The existing labelled captures remain tied to their recorded code revisions.

## Review boundary

This is additional regression coverage on PR #7. It does not replace a Korean-reader or classical-Chinese review, and it does not clear the older formal PR #6 review state.

## Assessment-map follow-up

I also updated `docs/HIGH_FIRST_ACCEPTANCE_MAP.md` because it still described the Yeonsangun episode as absent from the combined branch and reported the earlier 39-test app run. The map now records the integrated story, the 43-test result and the pending exact-head B review and hosted checks. My first formatting check on the map failed; I ran Prettier and then confirmed both changed Markdown files pass its check. This documentation update does not change the application or story code.

## Dramatic-route browser regression

I extended the browser flow to play the dramatic route through typed input and verify the conditional hidden-copy ending and four-decision recap. My first attempt took the flattery branch after raising honesty, which lowered the stat below the ending's authored threshold. The app correctly did not expose that ending, so the test waited for an unreachable response; I stopped that run and recorded it as a test-path failure, not a game defect. I corrected the path to take the truthful branch, which preserves honesty above the threshold. The complete browser flow then passed for both historical and dramatic routes. No game content or UI changed.
