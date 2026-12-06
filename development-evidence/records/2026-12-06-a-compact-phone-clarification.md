# Compact-phone free-text clarification

## What I saw

At A's technical test episode, I typed `Your Majesty, I have come to report.` at 375×667. That phrase is not one of this fixture's authored intents, so the game replied, "I could not make out what you mean. Please say it another way, or type help." The exchange stayed on the attendant's scene and showed no suggested-reply buttons. The composer remained visible and ready for another message.

This is the intended deterministic fallback for an unrecognised phrase, not a browser crash. It is still a useful limitation to track: players may need to reword requests that do not match a story's authored intent phrases. The Yeonsangun episode has its own report aliases and is tested separately.

## Evidence and checks

- `gameplay/20261206T232031Z-solomonxi-technical-typed-exchange-on-compact-phone-375x667.png` and its adjacent JSON manifest capture the visible fallback on the A preview at code revision `4077935370442ea05115e804114ac79d17d898bc`.
- I added a browser regression check that verifies this phrase gets a clarification, leaves the speaker unchanged, and does not show choice buttons.
- After that change, `npm run test:browser`, `npm test` (38/38), `npm run typecheck`, `npm run lint`, and `npm run format:check` passed. The browser run also confirms the Yeonsangun-specific check is skipped on A's branch because that content is not present there.
