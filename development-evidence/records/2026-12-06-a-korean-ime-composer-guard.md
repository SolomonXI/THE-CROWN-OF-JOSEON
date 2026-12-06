# Korean IME composer guard

- I checked the typed-message composer at the current A branch head before editing. Pressing Enter submits immediately, which can interrupt a Korean input method while it is still composing a word.
- I changed the composer to submit on Enter only when the native keyboard event is not marked as an active composition. Shift+Enter still inserts a line break.
- I added a browser regression check using a Korean draft and an Enter key event with `isComposing: true`. The draft remains in the composer and the conversation line count does not change.
- I ran `npm test` (38 tests passed), `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, and `npm run test:browser`; all passed.
- The browser test dispatches a synthetic composition event. It verifies the UI guard, but does not replace a manual check with a physical Korean keyboard/OS input method.
- I did not change the visual layout, so this behaviour-only fix has no new screenshot. Existing labelled phone and landscape captures remain in `development-evidence/gameplay/`.
