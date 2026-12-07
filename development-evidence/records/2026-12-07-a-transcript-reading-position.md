# Transcript reading and follow-to-latest behaviour

- Developer: SolomonXI
- Branch: `feat/typed-chat-game-slice`
- Reviewed code head: `7b0759f333f7151bd97b51cf63acbf99be80a0c0`
- Follow-up review: Imtj13 comment review on `04428346d2cebf1b39dd62a5cec2cb087eeb122c`
- Date: 2026-12-07, Europe/London

## Initial interpretation and correction

I initially interpreted the transcript moving down 427 pixels after a player submitted a new line as a product defect. My first regression expected the transcript to remain at the top after that turn. That expectation was wrong for this game: every character reply follows a player-submitted line, so the new player line and reply should come into view together. Imtj13's review of `7b0759f` correctly identified that retaining the old position after a send could hide the current exchange. I reclassified the initial browser failure as a mistaken test assumption, not a product defect. The 427-pixel scroll was the intended follow-to-latest behaviour; the remaining 12-pixel gap is within the app's 24-pixel bottom-follow threshold.

An intermediate retest also reported a 265-pixel jump because my test setup had scrolled back to the bottom before submitting while still expecting to remain at the top. I retained that failed run in the history and corrected the test setup and expected behaviour.

## Final behaviour

The chat preserves an older reading position when the viewport resizes. When the player submits a valid line, the interface returns the transcript to the latest exchange so both the player's line and the character's reply are visible. Starting a replacement journey resets the same follow state. This addresses both non-blocking suggestions from Imtj13's review.

## Verification

The browser regression scrolls to older lines, changes the viewport and verifies the position stays put; it then submits a new line, waits for the reply and verifies the latest exchange is visible within the 24-pixel follow threshold. The browser flow also checks that the latest player and character lines fit in the transcript. The full technical-episode browser flow and local PR #6 suite passed after this correction: 39 tests, typecheck, lint, format check, content validation and production build all pass. The separate Yeonsangun assertions are skipped in PR #6 because that content lives on PR #7.

The first format check after the test adjustment caught a line that Prettier wanted wrapped differently. I ran Prettier and then reran the format check successfully; this was a formatting-only failure with no code behaviour impact.

The initial 427-pixel movement, the mistaken expected failure and the corrected final behaviour are all documented here rather than presenting my first interpretation as a confirmed defect.
