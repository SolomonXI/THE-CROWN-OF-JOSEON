# Character idle and scene motion

## Change

The in-world character now has a restrained breathing-like idle movement, and the kitchen background drifts slowly while a journey is active. Pausing the game stops both. The character returns to a resting pose, and the background animation is disabled for players who request reduced motion. The character movement is anchored at the feet to avoid sliding across the floor.

This uses the existing approved scene composition and Motion for React. It does not add eye blinking or articulated gestures: the current character is one flat image, so those require a layered or frame-based character asset.

## Finding and retest

The first 1440×900 motion clip showed the character's hair touching the top edge. This was a medium visual framing issue. I reduced the desktop sprite from 69vh to 60vh and set its transform origin to the bottom centre. The retest clip shows clear headroom and keeps the feet anchored. The initial clip is retained as a diagnostic; it has not been replaced.

`npm run test:browser` passed with checks that the character moves when motion is allowed, stops after Pause is opened, and that the scene camera obeys reduced-motion preference and pauses. The test also checks browser errors. The full format, typecheck, lint, 32 unit tests, content validation and production build passed after the code change.

## Captures

- `gameplay/20261204T224233Z-solomonxi-character-idle-pause-motion-1440x900.webm` and its JSON label preserve the initial visual framing issue.
- `gameplay/20261204T224352Z-solomonxi-character-idle-pause-motion-retest-1440x900.webm` and its JSON label show the corrected framing, idle movement and pause state.
