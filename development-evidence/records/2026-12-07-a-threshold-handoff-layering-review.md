# Threshold hand-off layering and paint timing

Imtj13's exact-head review of PR #10 head `3143d1bed71cbb563e21493748a423c8b250dbe6` identified two issues in the new room transition: the retained threshold layer painted after the world shade, and passive-effect timing could expose the new room before React installed the previous-room overlay.

## Changes

- Moved `.world-shade` after `.threshold-handoff` in the scene DOM so the shade paints over both room images.
- Changed the scene-transition bookkeeping to `useLayoutEffect`, installing the previous-room layer before paint.
- Added a browser assertion that the shade follows the hand-off layer in paint order.
- The first retest caught a 0.034ms animation-clock increment while CSS had just switched to paused. The browser check now waits for both the CSS and Web Animations API paused states and two animation frames before measuring, then allows less than 0.1ms clock variance. It still checks that the time does not advance materially during the pause.

## Verification

- Browser flow passed on the complete Yeonsangun historical and dramatic routes, including the shade-order assertion, pause interruption and reduced-motion direct cut.
- `npm test`: 43/43 passed; `typecheck`, `lint`, `format:check`, `validate:content` and `build` passed.
- The midpoint screenshot and paired JSON manifest are `../gameplay/20261207T190954Z-solomonxi-threshold-handoff-shade-review-390x844.png` and `.json`. I visually inspected the image: the retained threshold is visible under the king's audience room, while the scene shade remains over both images and the phone HUD and dialogue remain legible.
- The capture manifest identifies code revision `20acf933bdb87aa176ba345a16c8a0d92c01b084` with uncommitted application changes. Local Node is `26.7.0`; the repository specifies `26.14.0`.

The changes are prepared on A's PR #10 branch. This review does not record joint readiness or merge either PR.
