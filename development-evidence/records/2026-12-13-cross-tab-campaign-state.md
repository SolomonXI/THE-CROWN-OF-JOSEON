# Cross-tab campaign state

**Author:** SolomonXI
**Branch:** `solo/title-screen-play-guide-20261212`
**Base commit:** `fe22e7c657d1c6fbcf0a2adaf4655a5a783dd3d6`

## Change

Open title-screen tabs now refresh saved journeys and completion markers when another tab changes them. The selected chapter and route also follow title-screen changes from another tab when the current tab is not in a conversation. Active conversations are deliberately left in place, so campaign metadata cannot replace an ongoing scene. Existing reader-size synchronization remains supported.

## Verification

- `npm run typecheck` passed.
- `npm test` passed: 179 tests in 36 files.
- `npm run lint` passed.
- `npm run format:check` passed.
- `npm run build` passed.
- `APP_URL=http://127.0.0.1:53432/ npm run test:browser` passed the full browser flow. New checks verify title selection and route sync, saved-journey sync after beginning a game, completion-marker sync, and preservation of the active conversation.
- `git diff --check` passed.

## Review notes

Synchronization listens only to the relevant local-storage keys. Title-selection events are applied only when the receiving tab has no active session and the stored chapter and route are still available. Save and completion updates refresh the chapter archive without changing the current conversation.
