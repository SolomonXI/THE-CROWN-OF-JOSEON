# Browser-local journey chronicle export

At application commit `28cc1217086383986e61a2897e9f21994e6bbfef`, the pause menu offers a player-controlled Markdown download. The file is built in the browser and is never sent to the API. It carries the game and chapter titles, route, typed conversation, recorded decisions, historical note, invented-scene disclosure and the chapter's citations. Player-entered Markdown punctuation is escaped so a pasted URL or formatting fragment cannot become active markup in the exported copy. The filename is built from a normalised chapter title and the selected route.

I added an end-to-end browser check for a 360×640 phone context. It selects the first chapter, commits a choice, verifies its memory in the decision record, triggers the pause-menu download, and checks the downloaded filename, transcript, choice memory, source URL, fictional-dialogue notice and escaped player text. It also checks the download button's minimum 44px touch height. The evidence helper can now capture this pause-menu state with `--flow journey-record`.

## Verification

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for all authored chapters and routes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5198/ npm run test:browser`: passed, including the downloadable chronicle and saved-journey removal flow. The isolated preview used API port 34130 through `API_PROXY_TARGET`; it did not rely on the older shared preview.
- `npm run evidence:capture -- --author SolomonXI --name journey-record-download --why "Checks the private journey-record action beside pause-menu controls on a short phone" --width 360 --height 640 --flow journey-record --route historical --chapter-id first-encounter --url http://127.0.0.1:5198/`: passed on the clean application revision above. I inspected `gameplay/20261212T162254Z-solomonxi-journey-record-download-360x640.png`; the menu fits the viewport and the download action is visible with its surrounding controls.
- `git diff --check`: passed.

During test development, one draft assertion looked for a decision memory in the conversation instead of in the separate decision-record dialog. I corrected the test to follow the actual player interface. A second draft regex did not match escaped literal Markdown punctuation, so the final assertion checks the exact exported string. The focused browser download check and complete browser flow then passed.

## Related hosted check

While this branch was being developed, I independently re-ran the failed browser job for PR #23 at its exact head `a7e51ef9e60ba7fca8771f510d30815fb38ec01c`. The original run had timed out while waiting for the imagined margin in “The Day Was Kept”; the full local browser flow reached that ending successfully against the dedicated API preview. The rerun completed successfully. `gh pr checks 23` subsequently reported both “Tests and browser flow” runs and GitGuardian as successful. This is a check on PR #23's head, not on this chronicle-export commit.

The app was served from a dedicated Vite port because another worktree already held Vite's default project lock. The local machine runs Node `26.7.0` while the repository pins `26.14.0`; hosted CI ran the repository-pinned version. No physical phone was tested.
