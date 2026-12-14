# Resume a saved route from chapter selection

Chapter selection now exposes a direct **Resume · [route]** action for each saved route. A player can return to the exact chapter and route without first selecting the chapter and toggling its route. When one chapter has saves on both routes, both resume actions are shown and the chapter status reports two journeys. The chapter and route saves remain independent. The existing **Resume this chapter** action remains available when the player has selected a saved chapter and route.

The route actions use the same recovery path as the existing resume control, including restoring the composer focus and surfacing stale or unavailable save feedback. The capture helper now targets the route-choice controls directly so the new resume action cannot make its route selector ambiguous.

## Verification

On implementation revision `d081f3866b8d9317e5a5f85463438c69ea59f8fd`:

- `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test` (70 tests across 10 files), `npm run validate:content`, `npm run build`, and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5198/ npm run test:browser` passed the complete browser flow. The save regression now starts two chapters on different routes, resumes each directly from the picker without changing the current selection first, verifies the restored session and dramatic route, then deletes one save and confirms the other remains. This scenario runs at 320×568.
- An initial browser pass exposed a strict locator collision because the chapter's saved marker and the new resume button both included the chapter title. The test now targets the chapter-choice element by its stable episode ID. A follow-up test sequencing issue was also corrected to distinguish the leave-confirmation dialog from the title screen.
- The first evidence capture pass exposed the same route-name collision in the capture helper. Its route selector is now scoped to `.route-choice`; the saved-route capture succeeded afterwards.
- The phone screenshot is `gameplay/20261212T152804Z-solomonxi-chapter-saved-route-options-phone-390x844.png`; its manifest is `gameplay/20261212T152804Z-solomonxi-chapter-saved-route-options-phone-390x844.json`. I inspected it at 390×844 and verified the chapter badge, selected state and route-specific resume action are readable.
- Local verification used Node 26.7.0; the repository pins 26.14.0.

## Self-review

I reviewed the exact implementation diff. Saved route buttons are derived from each episode's own supported routes and the chapter-title/route save keys, and invoke the existing session restore path by saved ID. This preserves route identity when resuming an earlier chapter and avoids creating a new journey or replacing another save. The full browser regression covers route restoration and independent deletion. The feature is a candidate on the existing pull request and remains unmerged.
