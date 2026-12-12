# I merged PR #10 b3ed84b into PR #11 with one king-face rule

SolomonXI and I each fixed the hidden king face at 280×480. The two `.character-sprite` rules conflicted in `apps/web/src/game.css`. Mine sets `top` for this portrait; applying both would also apply the 47vh height, which my position calculation does not account for.

I kept my rule (this portrait only, up to 400px wide and 600px tall) and left out the 320px rule that enlarges the sprite to 47vh. I did not run the other combinations. Both sets of browser assertions are in the merged test file and both pass with this rule. The shorter-panel and flex rules were identical on both branches.

## Checks at merge commit 4212470

On my Mac (macOS 13, Node 26.14.0, Google Chrome through my local Playwright helper): typecheck, lint, format check, content validation, 43/43 tests, build and the browser flow pass. The tree I tested before committing is the tree in the commit.

## PR #10 head b3ed84b on its own

The browser flow fails at `tools/verify-browser-flow.mjs:618`, the height-based 280px label check: height 11 on my Mac, height 10 in hosted run 47905838744. The run stops there, so the new face assertion on that head is not reached. PR #11 carries the line-count replacement from `a974cd7`.

## Captures and remaining problems

I inspected `gameplay/20261207T200056Z-imtj13-face-merge-combined-280x480.png` and `gameplay/20261207T200100Z-imtj13-face-merge-combined-320x568.png`. The face shows in both. Two problems remain:

- At 320×568 the `History-inspired fiction` label crowds the top of the transcript.
- At 280×480 the transcript shows the king's reply but not the player's message.

I tested no physical device.
