# Preserve the player's reading position in chat

- Developer: SolomonXI
- Branch: `feat/typed-chat-game-slice`
- Base before fix: `d289fbd0286d59b5afd71eaf5dd749c705b50189`
- Date: 2026-12-07, Europe/London

## What failed

When a player scrolled up to reread earlier dialogue, the transcript's update effect reset its follow flag before every automatic scroll. Sending another line therefore pulled the transcript back to the newest reply, even though the player had chosen to stay above it. This interrupted reading during an active conversation.

I reproduced the original behaviour in Playwright: the transcript moved down 427 pixels after the new reply. I added a regression assertion for a player who stays at the top of the transcript and sends a message.

## Test correction during the fix

My first post-fix retest reported a 265-pixel jump. Inspection showed the browser-test setup itself had scrolled the transcript to the bottom before submitting, so that run was not exercising the intended reading-position scenario. I corrected the test to leave the transcript at the top through submission. The corrected regression passes; the initial harness failure is retained here rather than mistaken for a product defect.

## Change and verification

The UI now scrolls to the latest exchange only when the player was already following the bottom. When the player is reading earlier lines, new chat updates preserve that position. The existing resize preservation check and latest-reply visibility checks remain in the browser flow.

After the fix, `npm run test:browser` passed at the technical episode across 360×640, 390×844, 375×667, 768×1024, 667×375, 844×390 and 1440×900. The runner clearly reported that the separate Yeonsangun-specific assertions were skipped in this PR #6 checkout because that content lives on PR #7. `npm test` passed 39 tests; typecheck, lint, format check, content validation and production build also passed.

## Limits

This verifies the shared chat interface and the technical episode. It does not replace a browser run of B's Yeonsangun episode on PR #7.
