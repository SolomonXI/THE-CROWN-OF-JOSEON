# Character handoff and dialogue pacing

## Change

The conversation now keeps the active character visible in a `NOW SPEAKING` line. Incoming and player messages enter from opposite sides with a short, restrained movement, so a new line reads as a response rather than appearing without context. The animation is skipped for reduced-motion users. The existing layout and authored conversation flow remain unchanged.

## Verification

- The mobile browser flow starts with the Attendant, sends `I can bring the ledger`, then confirms the returned scene and reply are both attributed to the King.
- `npm run test:browser`, `npm run test`, `npm run validate:content`, `npm run typecheck`, `npm run lint`, and `npm run build` passed.
- I inspected the mobile and desktop captures. The speaker label and reply are clear at both widths; the narrow layout wraps `The King` onto two short lines but remains legible and does not overlap the route label.

## Test adjustment

The first browser assertion expected the reply label's source casing (`The King`), while the game intentionally displays speaker labels in uppercase (`THE KING`). That assertion failed even though the displayed speaker was correct. I changed it to compare case-insensitively, reran the browser flow, and it passed. This was a test expectation mismatch, not a game runtime failure.

## Captures

- `gameplay/20261204T225205Z-solomonxi-speaker-handoff-mobile-390x844.png` shows the mobile conversation after the Attendant hands the scene to the King.
- `gameplay/20261204T225207Z-solomonxi-speaker-handoff-desktop-1440x900.png` shows the same handoff at desktop resolution.

Both manifests identify the typed action, viewport, purpose, and source revision. The source revision is the prior commit because these captures were made before committing this change; the manifests explicitly mark the working tree as changed.
