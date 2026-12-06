# Landscape character stage and composer fit

## Finding

After the first short-landscape fix, the 844×390 view kept the player's message and the king's reply visible, but the character art was cut off above the frame. I changed the stage to reserve the right side for the character and kept the dialogue panel on the left.

That exposed a second problem at 667×375. The exchange and character were visible, but the composer was clipped below the bottom of the dialogue panel. The 667×375 capture at code head `cecd755c628345ab5238bae48e196731da060090` preserves this failure. The test had not yet asserted that the chat input stayed inside the frame.

## Fix

At code head `00cfb12`, I tightened landscape transcript spacing and message line height, kept the player composer full-width in the dialogue panel, and added browser assertions for both the latest player/character exchange and the composer bounds. The stage check verifies that an available portrait stays between the HUD and viewport edges, beside the panel.

## Verification

On A's branch at `00cfb12`, unit/API tests (38), typecheck, lint, format check, content validation, production build and browser checks passed. The A branch has only the technical fixture, so the Yeonsangun-specific browser check skipped there.

For cross-branch verification, I applied A's latest CSS and browser checks to a local integration of the current PR #7 story with A's current app code. The story hand-off and full player/reply/composer geometry passed at 390×844, 375×667, 844×390 and 667×375. The run then stopped at the separate story-portrait check: `first-encounter.json` still has no portrait mapping for the king. This is an outstanding B content/art item, not a failure of the landscape layout. The local integration was not pushed.

## Captures

- `gameplay/20261206T212710Z-solomonxi-landscape-character-stage-844x390-844x390.png` shows the wide-landscape stage and typed exchange at `cecd755`.
- `gameplay/20261206T212710Z-solomonxi-narrow-landscape-character-stage-667x375-667x375.png` preserves the clipped-composer failure at `cecd755`.
- `gameplay/20261206T212710Z-solomonxi-portrait-phone-after-landscape-pass-390x844.png` checks the portrait phone layout at `cecd755`.
- Passing 667×375 and 844×390 captures after `00cfb12` follow once the refreshed capture run is committed.
