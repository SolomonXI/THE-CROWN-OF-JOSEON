# Chapter title merge and hidden king at 280×480

## What I merged

I merged PR #10 head `a6b71c15a73d7f263c1957f7f9ec549d93528dd3` into my PR #11 branch as `f2668d8`. The only conflict was in `development-evidence/README.md`, where I kept both sets of entries.

## Checks on `f2668d8`

Node 26.14.0 on my Mac (macOS 13): typecheck, lint, content validation, 43/43 tests and build pass. `format:check` passed on the resolved tree just before I committed the merge. The full browser flow passes using Google Chrome through my local Playwright channel helper, which answers only `/favicon.ico` with an empty 204.

## Visual result

`CHAPTER 01` sits on one line at 280×480 and 360×640. At 360×640 the king's face is visible above the dialogue panel.

**Failure at 280×480:** the king's face is hidden. Only a dark part of the sprite shows behind the stat names. With the same route and typed message, my capture at `a974cd7` (`gameplay/20261207T192910Z-imtj13-route-label-merged-280x480.png`) showed the face.

- Failing capture: `gameplay/20261207T194225Z-imtj13-chapter-title-merged-280x480.png`
- Passing capture: `gameplay/20261207T194229Z-imtj13-chapter-title-merged-360x640.png`

The likely cause is the new `max-width: 400px` rule in `apps/web/src/game.css`, which moves the sprite from `bottom: 49vh; height: 39vh` to `bottom: 45vh; height: 35vh`. At 480px height that puts the sprite top near y=96, while the dialogue panel starts near y=134. I estimated these from the CSS and the capture, not from measured element boxes. The browser flow passes because it checks that the sprite clears the HUD, not that the face stays visible above the dialogue panel.

I have not changed the CSS. The fix is a layout choice to agree on PR #10 or PR #11.
