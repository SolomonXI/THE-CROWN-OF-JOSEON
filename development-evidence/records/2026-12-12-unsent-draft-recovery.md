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

Both GitHub runs for PR head `c6fee6853cf2b384c8d53116d48c5a5808a95357` failed in the existing 1503 dramatic-route browser scenario, waiting for the expected ending text. The recovery scenario and checks through the 1502 route had passed. I tightened the 1503 test to wait for the selected route and verify the active scene route before sending its dramatic choices. That test-only adjustment is commit `3d2f39922958ff486152acf6ba5806815a09d73a`. At head `840bd78da349da2b7386fbd79f2cb9afb6d5bcc1`, both the push and pull request GitHub runs passed, including the complete browser gameplay suite.

## Malformed local transcript recovery

When a saved session had valid JSON in its local transcript key but the value was not a transcript (for example `{}`), resume trusted the cast and passed the malformed value to the UI. Resume now accepts only non-empty arrays of player/character lines with string names and text, otherwise restoring the saved scene's opening line. The browser resume flow seeds a malformed transcript and verifies the opening scene remains visible before continuing and restoring the unsent draft.

At the time of this addition, the malformed-transcript recovery change is locally verified but not yet included in a hosted run.

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5175/ npm run test:browser`: passed across the full seven-chapter browser suite, including resume with a malformed transcript and draft recovery.
- `git diff --check`: passed.

The transcript guard is a storage-recovery behaviour change; it does not change the approved game layout, so a new screenshot would not add useful evidence. I reviewed the exact application and browser test changes. This coherent recovery addition will be batched into existing PR #25 rather than opening another PR.

## Hosted browser-check follow-up for transcript recovery

The first hosted runs for head `ae401d602cbd1d2ee5864d147bb2fae3289194f9` passed the unit, type, lint, format, content and build steps but failed later in the existing 1505 dramatic-route scenario while waiting for its dramatic-only ending. The test had not confirmed that the route selector had switched before starting the scene. I added a wait for the selected dramatic route and for the started scene to report that route, matching the state assertions in the earlier dramatic-route scenario. The complete browser suite then passed locally on this correction, including the transcript recovery case. GitHub push and pull request runs on head `35a7eef36f0a7adefc07adc18c2e914342cc7006` subsequently passed.

## Campaign-wide route completion

The title chapter picker now reports completed journeys against the complete authored campaign, with a native progress bar derived from the seven chapter route lists and the locally stored completion flags. The browser flow checks the denominator against all 14 routes and verifies that completing the first historical route changes the display to `1 of 14 journeys completed`. The chapter row now reports `1 of 2 journeys complete`, rather than incorrectly labelling a chapter complete after only one of its two routes is finished. The indicator stays within the existing chapter-picker hierarchy and requires no extra screen or route.

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5188/ npm run test:browser`: exited successfully; all chapter, save-recovery, responsiveness, and route flows passed, including the campaign-progress assertions.
- `git diff --check`: passed after the source, browser-test and evidence edits.
- Phone title-screen evidence: `development-evidence/gameplay/20261212T171348Z-solomonxi-campaign-wide-progress-390x844.png` and its manifest. The image confirms the new count and bar fit in the existing picker; lower route controls remain available by scrolling as before.
- Partial-completion evidence: `development-evidence/gameplay/20261212T171819Z-solomonxi-one-of-two-routes-completed-390x844.png` and its manifest. The browser flow verifies that the count and chapter row agree after completing one route.

This is a local change on the existing chapter-progress PR #25 branch. Hosted verification is pending for the campaign-wide indicator. I reviewed the exact UI, style, browser assertion and evidence changes; this does not alter the story layout or authored route content.
