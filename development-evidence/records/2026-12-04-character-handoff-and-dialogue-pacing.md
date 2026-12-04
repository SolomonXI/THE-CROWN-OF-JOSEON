# Character handoff and dialogue pacing

## Change

The conversation now keeps the active character visible in a `NOW SPEAKING` line. Incoming and player messages enter from opposite sides with a short, restrained movement, so a new line reads as a response rather than appearing without context. The animation is skipped for reduced-motion users.

The API now returns the stable speaker ID alongside the display name. That ID selects the current character art: the attendant or supervisor keeps the kitchen character, a `king` or `yeonsangun` speaker uses the new interpretive Joseon king sprite, and narrator lines do not show a character pretending to speak. The historical clothing design follows the National Palace Museum of Korea's description of a red dragon robe and black winged cap worn with a jade belt and boots. The generated artwork is an interpretive game illustration, not a verified likeness of Yeonsangun. The mobile sprite is smaller to keep its cap clear of status controls.

## Verification

- The mobile browser flow starts with the Attendant, sends `I can bring the ledger`, then confirms the returned scene and reply are both attributed to the King.
- The browser check confirms the sprite source changes to the king asset and that the image loads. It also checks that the mobile sprite does not overlap the status controls.
- `npm run test:browser`, `npm test` (32 tests), `npm run validate:content`, `npm run typecheck`, `npm run lint`, `npm run format:check`, and `npm run build` passed.
- I inspected mobile and desktop captures. The speaker label and reply are clear at both widths. The narrow layout wraps `The King` onto two short lines but remains legible and does not overlap the route label.

## Test adjustment

The first browser assertion expected the reply label's source casing (`The King`), while the game intentionally displays speaker labels in uppercase (`THE KING`). That assertion failed even though the displayed speaker was correct. I changed it to compare case-insensitively, reran the browser flow, and it passed. This was a test expectation mismatch, not a game runtime failure.

## Failures and fixes

- A first browser run used the already-running Express process, which still served the old response without `speakerId`; the new sprite therefore did not switch. Restarting the old paired dev process also stopped Vite, so the next browser attempt returned HTTP 502. I started the API and Vite in separate managed sessions; the updated API contract, browser flow, and both image loads then passed.
- The first king-sprite mobile capture showed the cap touching and sitting behind the HUD. I reduced the sprite from 47vh to 39vh on narrow screens, added a layout assertion, and captured the corrected retest below. The earlier captures remain as diagnostics.

## Captures

- `gameplay/20261204T225205Z-solomonxi-speaker-handoff-mobile-390x844.png` shows the Attendant-to-King speaker transition before adding character-specific art.
- `gameplay/20261204T225207Z-solomonxi-speaker-handoff-desktop-1440x900.png` shows the same speaker transition at desktop resolution.
- `gameplay/20261204T230023Z-solomonxi-speaker-handoff-king-sprite-mobile-390x844.png` and `gameplay/20261204T230025Z-solomonxi-speaker-handoff-king-sprite-desktop-1440x900.png` preserve the cap/HUD overlap found during visual inspection.
- `gameplay/20261204T230201Z-solomonxi-speaker-handoff-king-sprite-mobile-retest-390x844.png` and `gameplay/20261204T230203Z-solomonxi-speaker-handoff-king-sprite-desktop-retest-1440x900.png` show the corrected character placement.

The capture manifests identify the typed action, viewport, purpose, and source revision. They were made before committing this change, so they identify the prior source commit and mark the working tree as changed.

## Historical reference

- [National Palace Museum of Korea, Joseon royal court attire](https://gogung.go.kr/gogungEn/main/contents.do?menuNo=1000021)

## Exact-head verification at 2026-12-04 23:07 UTC

At source commit `40ebba519f691a52968760a32dbffc791843e807`, I reran `npm test` (32 tests across two files), `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`. Every check passed. The content validator confirmed six states and five transitions on each route. This is a fresh verification record; it does not replace the separate browser and visual checks above.
