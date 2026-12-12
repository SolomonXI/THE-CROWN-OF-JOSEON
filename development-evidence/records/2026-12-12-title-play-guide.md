# Explain the conversation before play

First-time players can now open a short guide from the title screen before choosing a chapter. It explains that they may write naturally, that each chapter matches their intent against authored actions rather than a conversational AI, and that a clarification does not advance the scene or alter standing. The native disclosure stays closed by default to preserve the approved title composition.

## Evidence and verification

- Phone capture at 390 × 844: `development-evidence/gameplay/20261212T184643Z-solomonxi-title-play-guide-phone-390x844.png` with its JSON manifest. The new disclosure sits immediately beneath the title copy and above chapter selection; the existing page scroll keeps the full chapter list and start action reachable.
- The Playwright browser flow opened the guide, checked its explanation, tested its width at 280 × 480, and confirmed the Begin journey control remains reachable by scrolling.
- `npm run typecheck`, `npm run lint`, `npm test` (75 tests across 11 files), `npm run format:check`, `npm run build`, and the complete `APP_URL=http://127.0.0.1:5181/ npm run test:browser` passed on this working tree.
- `git diff --check` passed before commit.

The guide is intentionally an explanation, not a new game mechanic. Free-text play, saved journeys and the existing in-game help remain unchanged.
