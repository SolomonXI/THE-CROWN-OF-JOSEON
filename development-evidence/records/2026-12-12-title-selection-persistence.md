# Title-screen chapter and route persistence

The title screen now remembers the last chapter and story route chosen on this device. Returning to the title or advancing to the next chapter updates that selection, so a reload does not silently send the player back to the opening chapter and historical route. Restoring a choice also checks it against the live chapter catalogue and falls back to the opening historical route if saved data is malformed or names a chapter that is no longer available. Existing journey saves and reading-size preferences remain separate.

## Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm test` passed: 75 tests across 11 files.
- `npm run format:check` passed.
- `npm run build` passed.
- `APP_URL=http://127.0.0.1:5181/ npm run test:browser` passed against the local API health endpoint. Its new browser flow selects *The Day Was Kept* and the dramatic route, reloads, verifies both selections, starts the journey and checks the resulting chapter and route. A second isolated browser context seeds an unknown chapter and invalid route and verifies the historical opening fallback.
- `git diff --check` passed before commit.

The first browser-test attempt exposed an overly broad locator in the new assertion because the status bar contains the chapter title, several standing values and the decision-record count. The assertion now targets `.chapter-mark strong` specifically, and the complete browser suite passed on the corrected test.

The stored preference contains only the selected authored chapter ID and route. It does not replace, alter or remove any saved journey. Browser storage restrictions can still prevent this convenience preference from surviving a reload; the existing storage warning remains the recovery signal.
