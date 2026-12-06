# A verification: PR #6 at `7497077`

**Checked:** 6 December 2026, 21:39 UTC  
**Code tested:** `74970774b21c62a340c30f6d906281be6ce5fdb7`  
**Scope:** A's typed-chat game branch before adding this evidence record.

## Result

All checks on the current A branch passed:

- `npm test`: 38 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: both technical routes passed validation.
- `npm run build`: passed.
- `npm run test:browser`: passed the technical conversational flow, including transcript fit at seven viewport sizes, landscape stage placement, mobile composer, reduced motion, saved decisions, pause/resume and speaker hand-off.

I also captured and visually inspected the typed exchange at 390×844 and 844×390. Both show the player line, attendant reply, composer and character stage together:

- `development-evidence/gameplay/20261206T214145Z-solomonxi-recheck-technical-chat-phone-390x844.png`
- `development-evidence/gameplay/20261206T214147Z-solomonxi-recheck-technical-chat-landscape-844x390.png`

Each image has a companion JSON manifest with the reason for capture and the code revision.

The browser suite explicitly skipped the Yeonsangun-specific flow because the A checkout does not contain `first-encounter.json`. This is not evidence that the historical story works end to end.

## Test setup note

The local Vite server was already running on port 5173. A second `npm run dev` attempt exited because Vite held its project lock, so I reused the existing web and API servers. The browser suite and API health check then completed successfully. I left the existing server running.

## Remaining collaboration blocker

The last combined local check of PR #7 at `81dc1eb` with A's app code reached the Yeonsangun king scene but failed the browser assertion because that active speaker has no portrait mapping. The details and failed capture are recorded in `2026-12-06-a-landscape-composer-and-character-stage.md`. B owns the story assets; this verification does not treat the story route as ready.
