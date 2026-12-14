# Conversation scrollback navigation

## Outcome

When a player scrolls up through a long conversation, a keyboard- and touch-friendly `Latest exchange` action appears beneath the transcript. Choosing it returns to the newest reply. Returning to a saved journey also opens at the latest exchange, including after the scene has been re-mounted by the title-screen transition. The action takes up its own space instead of covering dialogue, and it disappears when the player returns to the latest position.

## Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm test` passed, 75 tests.
- `npm run format:check` passed.
- `npm run validate:content` passed.
- `npm run build` passed.
- `git diff --check` passed.
- The complete Playwright browser flow passed against the isolated API on port 3002 and Vite preview on port 5181. It creates enough conversation to overflow the transcript, verifies the action appears and meets a 44px touch target, jumps back to the latest exchange, and checks a saved long conversation resumes at its latest reply. Existing chapter, source, storage, retry, reduced-motion and responsive flows passed as part of the same run.

## Visual evidence

- `../gameplay/20261212T183331Z-solomonxi-transcript-latest-390x844.png` shows the action beneath the visible transcript on a phone viewport after the player scrolls up.
- Its JSON manifest records the candidate base revision and uncommitted application files at capture time. The screenshot was inspected after capture.

## Self-review and limits

The browser flow first failed because its initial conversation did not overflow at the narrow viewport. After extending it, the suite exposed a real compact-layout overlap and showed that restoring a long save could leave the transcript at its first line while the exit animation delayed mounting the transcript. The frame now constrains the log within the compact dialogue layout, the action occupies normal layout space, and the scene-entry animation aligns the latest exchange when following is active. The full flow passed after those fixes. This is local-device transcript navigation; it does not add cross-device chat sync. No external review was requested for this solo change.
