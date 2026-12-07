# Ending dialogue layout on short screens

- Developer: SolomonXI
- Date: 7 December 2026, Europe/London
- PR #7 source head before this change: `e2646e8dde119af5089ca9a3565907a18e32899d`
- PR #7 fix commit: `e86e4884aaed793ce30891585675cb1c8f17e300`
- Scope: keep the active speaker, final narration and return action readable at tablet and short-landscape sizes.

## What I found and changed

I inspected the dramatic-ending screenshots at 768×1024, 844×390 and 667×375. On the landscape captures the first transcript line had moved under the active-speaker row, and the return action was partly below the fixed scene panel. The cause was `scrollIntoView` scrolling both the transcript and its outer dialogue panel when a new reply arrived. I now scroll the transcript directly, preserve the player's follow-to-latest behaviour, and keep the latest line in view when the viewport changes. On short landscape endings, a smaller transcript viewport leaves room for the ending label and return action; extra scroll space lets the final narration align cleanly without a fragment of an older line peeking beneath the speaker row.

I also acted on B's exact-head review nit at `e2646e8`: the connection error was written in first person while other interface guidance is neutral or addressed to the player. I changed it to “The game server could not be reached. Check your connection and try again.” The historical-source review and Korean-reader limit remain outside this UI fix.

## Failed attempts retained

- The first browser invocation omitted `APP_URL` and therefore exercised the unrelated default preview on port 5173. It timed out waiting for that preview's story retry control. I reran against this isolated worktree's port 5197; that corrected launch passed.
- My first short-landscape transcript-height reduction hid part of the latest player message. The browser geometry assertion caught this; I restored the normal conversation height and limited the compact transcript to ending scenes only.
- The first ending-state geometry check used exact fractional pixel bounds and rejected a 0.1-pixel edge. I changed the assertion to allow a 1-pixel rendering tolerance while still checking that the full line lies within the transcript.
- The earlier successful captures at `034157Z`, `034654Z` and `034756Z` are retained as intermediate visual iterations. They exposed, respectively, insufficient ending height and a small remnant of the preceding player line. The final `035051Z` captures are the verified versions.

## Verified results

On the working tree based on `e2646e8`, before committing this fix:

- `npm test`: passed, 43 tests across 4 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for both routes of both episodes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5197/ npm run test:browser`: passed, including the new final-narration and return-action checks at 844×390 and 667×375.

I visually inspected the corrected ending captures at 844×390, 667×375 and 768×1024. The final narration, speaker label and return action are visible, and the dialogue panel itself remains at scroll position zero on the landscape tests.

- `../gameplay/20261207T035051Z-solomonxi-landscape-ending-verified-844x390.png`
- `../gameplay/20261207T035051Z-solomonxi-short-landscape-ending-verified-667x375.png`
- `../gameplay/20261207T035051Z-solomonxi-tablet-ending-verified-768x1024.png`

Each capture has an adjacent JSON manifest. They record the pre-fix Git head `e2646e8` and correctly state that application files were modified in the working tree. The original defect captures remain at `033739Z`, `033742Z` and `033744Z` with their manifests.

## Review boundary

These captures were taken from the working tree immediately before the fix was committed; their manifests accurately identify base `e2646e8` and the modified application tree. The fix is now pushed to PR #7 as `e86e488`. Both hosted “Tests and browser flow” jobs and GitGuardian passed on that exact head. B's review of `e2646e8` found no defect in that earlier head and listed Korean-reader review and the PR #6 formal review state as open. B's exact-head review of `e86e488` is still pending. I have not merged PR #7 or claimed joint readiness.
