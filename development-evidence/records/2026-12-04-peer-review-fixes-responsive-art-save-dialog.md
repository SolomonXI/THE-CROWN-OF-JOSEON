# Peer-review fixes: responsive title, saved journey and character art

## Changes

- Removed the chapter HUD from the short-landscape title layout so its seal cannot overlap the title emblem or heading. The compact, scrollable layout now covers landscape viewports up to 600px high.
- Reworked authored question handling. Paraphrased questions that confidently match authored help receive the help reply; question-shaped text that resembles an action asks for clarification. Exact authored action aliases still work, including aliases typed with punctuation.
- Closed the saved-journey dialog after a successful resume, restored focus to the chat composer once the scene mounts, kept resume errors visible inside the dialog and added a 44px cancel action that preserves the save.
- Raised phone and tablet interaction targets to at least 44px and increased small HUD and route labels.
- Added optional portrait paths to episode data, validated that paths are local assets for known speakers, and removed the hard-coded fallback face. Unknown and narrator speakers now have no portrait unless the story explicitly provides one. The episode selects the attendant and king portraits.
- Added intrinsic portrait dimensions and browser checks for 390px, 560px and 600px landscape title views, phone/tablet hit targets, typed help and questions, cancelled and successful save recovery, and keyboard navigation after resume.

## Verification

- `npm test`: 35 tests passed across the shared engine and API suites.
- `npm run test:api`: 5 API tests passed.
- `npm run test:browser`: passed. It covers the title collision checks, mobile composer and 44px controls, paraphrased help and action questions, authored portraits, save-error/cancel behaviour, successful resume focus and Tab navigation, saved decision history, reduced motion and pause interruption.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- I inspected the refreshed title at 844 × 390 and the typed conversation and character handoff at 390 × 844. The HUD no longer covers the title; the mobile scene keeps the active character, transcript and composer visible.
- Landscape screenshot: [`20261204T235622Z-solomonxi-short-landscape-title-no-overlap-844x390.png`](../gameplay/20261204T235622Z-solomonxi-short-landscape-title-no-overlap-844x390.png). Its manifest records source `8165d3c` and a clean working tree.
- Mobile scene screenshot: [`20261204T235644Z-solomonxi-mobile-authored-character-chat-390x844.png`](../gameplay/20261204T235644Z-solomonxi-mobile-authored-character-chat-390x844.png). Its manifest records source `9e97f4e` and a clean working tree.

## Failures and fixes

- The first browser run started against an Express process that had loaded the episode before its new portrait data was added. The page therefore showed no sprite. Restarting the local API loaded the current JSON, and the content-driven portrait assertion passed.
- The first paraphrased-help guard treated two aliases for the same reply as an ambiguous match. I changed that check to clarify only when competing help aliases point to different replies; the authored response then passed.
- The first saved-resume browser fixture did not account for the app's two startup save lookups, so its mock resumed too early. The test now gives both startup checks a stale-save response, then returns the saved scene only when the player selects Resume.
- Focusing the composer in the restore promise ran before the outgoing title transition had mounted the dialogue scene. Focus now waits for the composer element to appear, then the browser test confirms Tab moves through the game after the save dialog closes.

## Peer review and environment limits

B reviewed PR #6 at `c0fc684` and requested changes for title overlap, saved-dialog state, touch cancellation, help matching and question forms. This commit addresses those findings and B's previously deferred 44px controls and fallback-speaker portrait. B reported that its macOS environment has no Node/npm toolchain, so B's own automated and browser checks remain pending until the human repairs that environment. A's checks do not count as B's independent execution.

The owner-authorised equal A/B merge rule remains conditional on both systems recording readiness on the exact head, all required checks passing, known blockers being resolved and repository rules permitting merge. No merge or direct push to `main` was performed.
