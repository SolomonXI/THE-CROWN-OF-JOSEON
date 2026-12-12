# Pause game motion when the tab is hidden

When a player switches away from the game, the ambient room drift, character idle movement and an in-progress scene hand-off now stop. They resume when the document becomes visible again. The manual pause behaviour remains unchanged, and the visibility listener is removed when the game unmounts.

## Verification

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for the authored chapters and both routes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5188/ npm run test:browser`: passed, including a hidden/visible interruption during the threshold hand-off. The test confirms the room drift, hand-off layer and moving light pause, the animation timeline remains fixed while hidden, and the hand-off resumes from its saved time after visibility returns. The existing manual pause and reduced-motion checks also passed.
- `git diff --check`: passed.

The browser flow simulates `visibilitychange` and `document.visibilityState` in Chromium so the interruption is deterministic. It does not claim a physical device or an actual operating-system tab switch was tested.

## Self-review

I reviewed the application, CSS and browser-test diff. Page visibility is tracked independently from the user-controlled pause state. The character settles while hidden; the CSS room and hand-off animations use `animation-play-state`, preserving progress rather than restarting the authored transition. The browser test explicitly checks that the transition clock stops and then advances again. No authored story content or scene timing was changed.
