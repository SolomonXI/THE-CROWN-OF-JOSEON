# Recovering an unsent reply

At application commit `33b1634b2dd6a52027821b2a35ac226bc368a0c0`, the composer stores an unsent reply against its active session in browser local storage. Restoring the chapter restores that text into the composer. A unique draft token means a completed send removes only the draft that was actually sent; an edit made while the request is pending remains available. Clearing the composer removes its stored draft. Replacing, deleting or confirming an expired session also cleans up its draft, while storage failures keep the game playable and use the existing warning.

Draft text stays on the player's device and is not added to the server-side session record or journey export.

## Verification

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for all seven chapters and both routes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5191/ npm run test:browser`: passed, including storing a reply, reloading and recovering it, submitting the recovered text, and clearing it after the successful response. The full mobile and desktop browser flow also passed.
- `git diff --check`: passed.

This change is behavioural and has no new visual composition, so I did not make a redundant screenshot. I reviewed the exact application commit and browser-flow changes. This feature is added to the existing chapter-progress branch and PR, not a new PR.

## Hosted browser-check follow-up

Both GitHub runs for PR head `c6fee6853cf2b384c8d53116d48c5a5808a95357` failed in the existing 1503 dramatic-route browser scenario, waiting for the expected ending text. The recovery scenario and checks through the 1502 route had passed. The complete browser flow passed locally, but I tightened the 1503 test to wait for the selected route and verify the active scene route before sending its dramatic choices. That test-only adjustment is commit `3d2f39922958ff486152acf6ba5806815a09d73a`. The next hosted run will show whether this removes the CI failure; it is not yet verified by GitHub.
