# Independent chapter and route saves

## Scope

Replaced the single destructive browser save with one resumable slot for each chapter and route. The title selector marks chapters with saved progress and offers a route-specific Resume action. Starting a different chapter or route leaves the other slots intact. The pause menu now distinguishes returning to chapter selection from deleting the current route's save. Existing single-session localStorage data is migrated into the index when the API can restore it, while stale and unavailable saves remain available for recovery. The selector keeps the same composition and now has a capture flow for a seeded save marker.

## Verification

- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test` (62 tests across eight files), `npm run validate:content`, `npm run build`, and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5177/ npm run test:browser` passed the full Playwright flow. The new journey creates a save, returns to the chapter list without deleting it, starts a second chapter, resumes the first, and deletes only the resumed route while checking the second remains. The sourced 1498 chapter flow also confirms its historical and dramatic routes have separate save slots.
- The first end-to-end attempt found the pause confirmation remained open after returning to chapter selection. `backToTitle` now resets that state. A later assertion ran before the second session creation completed; the test now waits for the dialogue scene before inspecting localStorage, then passed. Earlier intermediate checks also exposed the old single-slot test names and same-chapter route replacement; the harness and slot key now cover the intended per-route behaviour.
- `gameplay/20261212T135220Z-solomonxi-chapter-save-selector-phone-final-390x844.png` and `gameplay/20261212T135222Z-solomonxi-chapter-save-selector-compact-phone-final-320x568.png` show the saved-route marker and both primary actions. Their manifests identify application revision `fb8052ac34fc24199870b267f4330d2a9df6c559`; both note that application files match that revision. The 390×844 capture was made with a clean tree; the 320×568 manifest also records the first capture pair as pending evidence. I inspected both images. At 320×568, the selected chapter, saved marker, route options, Resume action and Begin action all remain visible.

## Review

The application and browser harness are committed at `fb8052ac34fc24199870b267f4330d2a9df6c559` (`feat: preserve chapter and route saves`). I reviewed legacy restore, route-specific slot lookup, chapter switching, stale or missing session cleanup, explicit deletion, local-storage failure messaging, the interruption reset, and the two viewport captures. The feature branch remains unmerged.
