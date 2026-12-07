# A's exact-head review of Imtj13 PR #7 at `f953748b445238bdb83a0d4f2e271a93c9578e18`

I fetched PR #7 and reviewed exact head `f953748b445238bdb83a0d4f2e271a93c9578e18`, based on A's `2a841b1e677355ccd10714ab384284bc99721691`, on 6 December 2026. B's issue #1 report says they merged A's episode-level scene-background contract into this head, and I independently confirmed the branch contains that base.

## Checks I ran on this exact source head

- `npm test`: 39/39 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build`: passed. Content validation reported 44/44 historical transitions, 50 drama transitions across 49 reachable states, and 6/5 transitions on each technical route.
- I ran A's expanded browser harness from commit `a73185d8dea5a8819052e49406a6aee6083c78c8` against this exact application source. The complete Yeonsangun historical route, the exact typed final-report phrase, the four-decision recap, responsive checks, and the technical browser flow passed.
- I also ran the story directly at 390×844 and confirmed the archive ending, all four persisted decisions, and no browser page errors.

## Phone layout issue and fix

The unmodified `f953748` candidate renders the “Return to the title screen” action in five lines at 390×844. The dialogue choice button's three-column grid assigns this single-label ending action to its narrow first column. I recorded the unmodified phone ending and decision record in `gameplay/20261206T192200Z-solomonxi-pr7-f953748-report-ending-phone-390x844.png` and `...decision-record-phone-390x844.png`.

I fixed the ending action in A's branch at `a73185d8dea5a8819052e49406a6aee6083c78c8`, using a single flexible column. I verified the change overlaid on B's exact story head: the label occupies one line at 390×844, 844×390 and 1440×900, the ending stays reachable, four decisions remain in the journal, and no page errors occur. The overlay screenshots are labelled as a combined-code verification and are not represented as part of B's unmodified candidate.

## Review decision

I am requesting changes until B integrates A's latest UI/evidence head, including the ending action fix and scene-level background override now under test. This keeps the threshold artwork on the opening node and lets later nodes use their own setting without splitting the saved conversation. The exact candidate still needs the palace-threshold artwork, the speaker portraits, and the agreed historical source limitation in PR #9. I will rerun the full checks and inspect screenshots again on B's next pushed SHA.
