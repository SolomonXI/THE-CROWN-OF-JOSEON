# Landscape character stage and composer fit

## Finding

After the first short-landscape fix, the 844×390 view kept the player's message and the king's reply visible, but the character art was cut off above the frame. I changed the stage to reserve the right side for the character and kept the dialogue panel on the left.

That exposed a second problem at 667×375. The exchange and character were visible, but the composer was clipped below the bottom of the dialogue panel. The 667×375 capture at code head `cecd755c628345ab5238bae48e196731da060090` preserves this failure. The test had not yet asserted that the chat input stayed inside the frame.

## Fix

At code head `00cfb12`, I tightened landscape transcript spacing and message line height, kept the player composer full-width in the dialogue panel, and added browser assertions for both the latest player/character exchange and the composer bounds. The stage check verifies that an available portrait stays between the HUD and viewport edges, beside the panel.

## Verification

On A's branch at `00cfb12`, unit/API tests (38), typecheck, lint, format check, content validation, production build and browser checks passed. The A branch has only the technical fixture, so the Yeonsangun-specific browser check skipped there.

For cross-branch verification, I merged PR #7 head `81dc1eb55e309a14541657d57beb9380935bff27` with A branch head `6c05045d1f1a17ef6fa5093940b02065282f53ff` in an isolated local worktree, producing review candidate `4626e6a178be7917af0b7f38325e553dd88f6d75`. At that exact tree, all 40 tests, typecheck, lint, format check, content validation and production build passed. The updated browser flow passed the typed Yeonsangun hand-off, latest player/reply geometry and composer visibility at 390×844, 375×667, 844×390 and 667×375. It then failed the explicit portrait assertion because `first-encounter.json` has no portrait map for King Yeonsangun. I captured this gap at 667×375; the reserved stage is empty. The integration candidate was not pushed.

## Captures

- `gameplay/20261206T212710Z-solomonxi-landscape-character-stage-844x390-844x390.png` shows the wide-landscape stage and typed exchange at `cecd755`.
- `gameplay/20261206T212710Z-solomonxi-narrow-landscape-character-stage-667x375-667x375.png` preserves the clipped-composer failure at `cecd755`.
- `gameplay/20261206T212710Z-solomonxi-portrait-phone-after-landscape-pass-390x844.png` checks the portrait phone layout at `cecd755`.
- `gameplay/20261206T213116Z-solomonxi-landscape-game-stage-composer-844x390-844x390.png` and `...213118Z-solomonxi-narrow-landscape-game-stage-composer-667x375-667x375.png` show the passing typed exchange, visible input and fully framed character at the two landscape sizes. Their manifests identify app code `00cfb12` (captured at evidence head `6c05045`).
- `gameplay/20261206T213319Z-solomonxi-yeonsangun-king-portrait-gap-667x375-667x375.png` preserves the exact combined candidate `4626e6a` with the player/king dialogue visible and the missing Yeonsangun portrait evident.
