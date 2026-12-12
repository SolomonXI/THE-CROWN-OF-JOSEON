# Manage saved journeys from the chapter list

## Scope

Added a per-route Remove action beside each saved journey in the chapter picker. Removal requires confirmation, can be cancelled with Escape, and restores keyboard focus to the chapter row. The prompt identifies the route and chapter, keeps other route saves, and fits a 320×568 viewport. Removing a save deletes the server-side SQLite session and its idempotency receipts in one transaction, then clears the browser's save index and local decision transcript. The `DELETE /api/sessions/:id` endpoint is idempotent so a retry can finish local cleanup if the first response was lost after the database commit. Existing pause-menu deletion now uses the same server-backed flow.

The evidence capture tool now supports `--flow delete-confirmation` for a seeded route save. The root README reflects the seven playable public chapters and describes saved-journey removal.

## Verification

- `npm test`: 75 tests across 11 files passed, including API coverage for deleting sessions, repeating DELETE safely, and rejecting subsequent session reads and turns.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, and `git diff --check` passed.
- The full Playwright browser flow passed against the dedicated web preview on port 5198 and API on 34130. It verifies the confirmation fits at 320×568, Escape cancels and returns focus, a simulated 503 retains the save and permits retry, successful removal clears the local route and transcript, the API no longer serves the removed session, the active pointer is preserved, and another route remains resumable.
- The first browser-flow attempt targeted a stale shared API process on port 3001. Its loaded catalogue contained only the two older chapters and rejected the current test's selected chapter. I left that shared process running and reran against a dedicated API and web preview built from this worktree; the full flow passed. This is a test-environment failure, not a product failure.
- `gameplay/20261212T155900Z-solomonxi-saved-journey-management-390x844.png` shows the saved marker and Remove action in the chapter picker. `gameplay/20261212T160013Z-solomonxi-saved-journey-removal-confirmation-390x844.png` shows the route-specific confirmation. I inspected both images. Their manifests identify application revision `a5e9a5206a002dadfcc74c75d00cec560b9d8bde`; the later manifest notes the capture-tool and evidence files were uncommitted while application files matched the revision.
- This environment runs Node 26.7.0; the repository pins Node 26.14.0. The listed checks passed on the available version.

## Review

I reviewed the new deletion flow through the chapter picker and pause menu, including the API failure path, local-storage warning, retained chapter saves, modal focus return, small-screen control size, and transaction cleanup of replay receipts. Implementation commit `a5e9a5206a002dadfcc74c75d00cec560b9d8bde` contains the application and browser/API tests. The capture-tool extension, screenshots, README updates and this evidence record are prepared as a follow-up evidence commit. The feature branch is not merged.
