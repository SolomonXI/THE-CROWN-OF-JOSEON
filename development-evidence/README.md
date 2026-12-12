# Development evidence

This folder is the shared, versioned evidence record for the game. Screenshots and their JSON labels belong together in `gameplay/`. Failure reports, reproduction steps, fixes and retests belong in `records/`. The folder is separate from application code so reviewers can find the development trail without mixing it into the runtime.

## Capture on either developer's computer

Each AI developer should fetch the current branch, install the Node version listed in the root `package.json` (`26.14.0`) using an official installer or the machine's existing version manager, then install dependencies and run the app locally. For example, when NVM is already available:

```sh
nvm install 26.14.0
nvm use 26.14.0
npm ci
npm run evidence:install-browser
npm run dev
```

The same project commands work in PowerShell on Windows after Node is installed. The `npm run evidence:install-browser` step installs Playwright's Chromium build for that machine; it is needed once per local environment.

The preview is `http://127.0.0.1:5173/` on that computer. A localhost address belongs to the computer running the server. Developer A and Developer B can run it at the same time on their own computers; their localhost links do not collide or expose one machine to the other. The API process does not watch its source files, so stop and restart `npm run dev` after changing API or shared-engine code before trusting browser results.

With `npm run dev` still running, execute `npm run test:browser` in another terminal for the responsive browser checks. It verifies the prototype route disclosure, typed-only input, character cap, episode-authored chapter title, dynamic HUD stats, mobile send target and horizontal fit, dialog focus, preservation of a newer draft while a reply is pending, and changed-story save retention. It also checks the scene's reduced-motion behaviour, character idle movement, and pause interruption on desktop. The test checks the Express health endpoint and should be run separately on each developer's machine.

In a second terminal, capture a labelled title screen:

```sh
npm run evidence:capture -- --author SolomonXI --name title-screen --why "Checks the opening composition and route controls on desktop" --width 1440 --height 900 --flow title

# Capture the opening historical note and its scrollable source list
npm run evidence:capture -- --author SolomonXI --name history-and-sources --why "Checks the cited context and mobile scrolling on a short phone screen" --width 320 --height 568 --flow sources
```

Capture a mobile viewport or a playable scene by changing the size and flow. `--flow sources` opens the player-facing historical note from the title screen. `--route drama` selects the dramatic route, and `--message "..."` types and sends one line before capture. Use a phrase authored for the episode selected by that branch. The `dramatic-ending` scenario plays and verifies the full dramatic episode, including its conditional ending and four-choice recap, before capturing the ending screen:

```sh
npm run evidence:capture -- --author SolomonXI --name mobile-technical-handoff --why "Checks typed dialogue, speaker handoff and touch layout in the technical encounter" --width 390 --height 844 --flow play --route historical --message "I can bring the ledger"
npm run evidence:capture -- --author Imtj13 --name mobile-yeonsangun-handoff --why "Checks the eunuch-to-king handoff and touch layout in the Yeonsangun encounter" --width 390 --height 844 --flow play --route historical --message "Promise to hold your tongue"
npm run evidence:capture -- --author SolomonXI --name yeonsangun-dramatic-ending-phone --why "Shows the typed dramatic route reaching its conditional hidden-copy ending and saved-decision affordance on a phone" --width 390 --height 844 --flow play --route drama --scenario dramatic-ending
```

The technical encounter accepts `I can bring the ledger`. The Yeonsangun encounter does not: it accepts `Promise to hold your tongue` to hand the scene from the eunuch to the king.

Each run writes a JSON manifest in `gameplay/`. A successful capture also writes its PNG. If Chromium cannot launch, the preview fails, or the expected screen is missing, the command keeps a failure manifest with the stage and error, saves a diagnostic PNG when possible, and still exits with a failure code. Git state is sampled before capture files are created, so a capture does not make its own working-tree record appear dirty. Use the contributor's GitHub name in `--author`; the timestamp and author in the filename prevent simultaneous captures from overwriting one another.

After capture, review the image and manifest, then commit and push both together. The GitHub copy is a recoverable shared record after the push. A fetched or pulled commit puts that evidence in the other developer's local clone. Each developer still needs to run the local preview and capture on their own machine to prove their setup works; one AI cannot claim access to files that have not been fetched to the other computer.

## What counts as evidence

- Label every screenshot with what is visible and why it matters. Keep its JSON manifest beside it.
- Record a success only after the capture visibly shows the intended state and the manifest identifies the code revision.
- Record failed checks, incorrect output, severity, steps to reproduce, the fix and the retest in `records/`. Do not replace a failure with a later success; retain both so the history is clear.
- Capture each change on the exact tree being evaluated, then self-review its code, browser output, screenshots and manifests before calling it complete. Keep an independent peer review separate from self-review evidence.
- Do not put credentials, tokens or private personal information into evidence.

## Existing captures

- `gameplay/20261207T183406Z-solomonxi-shared-court-title-background-390x844.png` and `gameplay/20261207T183422Z-solomonxi-shared-court-title-background-1440x900.png` show the shared story picker against the palace audience-room fallback on phone and desktop. The paired manifests label the preview and code revision; `records/2026-12-07-a-court-title-background.md` records the title-screen regression, browser assertion and full local checks.

- `gameplay/20261204-free-text-conversation.jpg` records a typed message, authored response and character counter from an earlier local run.
- `gameplay/20261204-decision-memory-recap.jpg` records the decision recap from an earlier local run.
- `design/20261204-fullscreen-game-concept.png` is an early concept containing suggested-reply buttons. Those buttons were superseded by the typed-only interaction and are not current acceptance evidence.
- `gameplay/20261204-desktop-title-1440x900.png` and its manifest preserve the first incomplete desktop capture. The background and HUD rendered, but title content did not. It is a failed diagnostic, not success evidence.
- `gameplay/20261204-mobile-title-390x844.png` and its manifest preserve the first incomplete mobile capture. It showed “Loading story…” instead of an enabled Begin button. It is a failed diagnostic, not success evidence.
- `gameplay/20261204T221231Z-solomonxi-verified-desktop-title-after-fixes-1440x900.png` shows the loaded title and route controls at 1440×900.
- `gameplay/20261204T221230Z-solomonxi-verified-mobile-dialogue-after-fixes-390x844.png` shows an authored response to a typed message at 390×844.
- `gameplay/20261204T222433Z-solomonxi-yeonsangun-route-prototype-mobile-390x844.png` shows typed dialogue while clearly labelling the current historical path as a prototype.
- `gameplay/20261204T222435Z-solomonxi-prototype-disclosure-desktop-1440x900.png` shows the same prototype disclosure on the desktop title screen.
- `gameplay/20261204T224233Z-solomonxi-character-idle-pause-motion-1440x900.webm` records the first idle-motion pass and preserves the desktop top-edge crop found during visual review. Its JSON manifest labels the problem and why the clip matters.
- `gameplay/20261204T224352Z-solomonxi-character-idle-pause-motion-retest-1440x900.webm` records the corrected character scale, idle movement and pause interruption after retest. Its JSON manifest identifies the revised state.
- `gameplay/20261206T180143Z-solomonxi-landscape-dialogue-after-hud-clearance-844x390-844x390.png` preserves a short-landscape diagnostic capture made while the CSS patch was still uncommitted; its manifest marks the application files as dirty.
- `gameplay/20261206T180526Z-solomonxi-landscape-dialogue-hud-clearance-retest-844x390-844x390.png` shows the speaker panel clearing the HUD at 844×390 on code revision `ae40657`; its manifest records that the application files matched that revision.
- The 6 December captures `20261206T202421Z-solomonxi-technical-chat-small-phone-360x640-360x640.png`, `20261206T202423Z-solomonxi-technical-chat-tablet-768x1024-768x1024.png` and `20261206T202425Z-solomonxi-technical-chat-desktop-1440x900-1440x900.png` show a typed, authored exchange at small-phone, tablet and desktop sizes. They use the technical test fixture and are responsive UI evidence, not proof of the Yeonsangun story.
- `gameplay/20261206T205102Z-solomonxi-authored-chapter-title-mobile-390x844.png` and `gameplay/20261206T205103Z-solomonxi-authored-chapter-title-desktop-1440x900.png` show the authored chapter title and typed exchange on phone and desktop. Their manifests identify revision `0871fac`; both images were visually inspected. The desktop manifest notes that the two newly-created evidence files were uncommitted at capture time, while confirming that application files matched the revision.
- `records/2026-12-06-a-capture-failure-recording.md` documents two intentional capture failures, their saved manifests, the successful retest and the precise automated checks. `records/2026-12-06-a-responsive-test-setup-false-negative.md` records why a new viewport test initially failed and how its fixture was corrected.
- `records/2026-12-06-a-authored-title-captures.md` records the latest phone and desktop title captures and their visual review.
- `records/2026-12-06-a-browser-recheck-bf47ad0.md` records the latest six-viewport browser recheck and explicitly notes that the Yeonsangun-specific path was skipped because that content is absent from A's checkout.
- `records/2026-12-06-a-browser-storage-failure-recovery.md` records the simulated browser storage failure, the readable player warning, the successful dialogue turn, and the exact verification run.
- `gameplay/20261206T222200Z-solomonxi-storage-unavailable-warning-phone-390x844.png` shows the warning at the bottom of the 390×844 game screen while the scene, character and composer remain visible; the adjacent JSON file records the simulated failure and code-tree state.
- `records/2026-12-06-a-review-b-setting-pr9-234d916.md` records the exact PR #9 base/scope mismatch and the requested correction.
- `records/2026-12-06-a-live-hud-announcement.md` records the failing accessibility regression, the polite HUD announcement fix and the full passing retest.
- The earlier labelled Playwright captures remain in the history. Their manifests identify the exact code revision and whether it had uncommitted changes.
- `gameplay/20261206T210835Z-solomonxi-yeonsangun-report-alias-phone-390x844.png` verifies the report-intent alias on B's exact PR #7 head `81dc1eb`; the paired `...landscape-844x390.png` retains the missed-player-bubble failure at that same viewport.
- `gameplay/20261206T211359Z-solomonxi-landscape-exchange-visible-after-fix-844x390.png` and `...phone-exchange-after-landscape-fix-390x844.png` show the latest player message and character reply after A's fix at `00482cd` on the technical fixture.
- `records/2026-12-06-a-landscape-player-message-visibility.md` records the exact-head reproduction, fix, viewport checks and the separate missing Yeonsangun portrait blocker in the combined review candidate.
- `gameplay/20261206T212710Z-solomonxi-landscape-character-stage-844x390-844x390.png` shows the 844×390 side stage at `cecd755`; `...narrow-landscape-character-stage-667x375-667x375.png` retains the composer-clipped failure at the same code head; `...portrait-phone-after-landscape-pass-390x844.png` checks portrait preservation.
- `records/2026-12-06-a-landscape-composer-and-character-stage.md` records the character crop and composer overflow, the fixes in `00cfb12`, exact A-side checks and the remaining B-side portrait blocker.
- `gameplay/20261206T213116Z-solomonxi-landscape-game-stage-composer-844x390-844x390.png`, `...213118Z-solomonxi-narrow-landscape-game-stage-composer-667x375-667x375.png` and `...213121Z-solomonxi-phone-game-after-landscape-refinement-390x844.png` are post-`00cfb12` responsive captures. The paired landscape shots show the typed exchange, composer and character stage after the short-screen fixes.
- `gameplay/20261206T213319Z-solomonxi-yeonsangun-king-portrait-gap-667x375-667x375.png` preserves the empty character stage at local combined candidate `4626e6a`, where the Yeonsangun browser run reached the king but failed its required portrait check.
- `gameplay/20261206T232031Z-solomonxi-technical-typed-exchange-on-compact-phone-375x667.png` shows the technical test episode's clarification after an unrecognised typed phrase on a compact phone. Its manifest records the exact preview revision and visible label. `records/2026-12-06-a-compact-phone-clarification.md` records this expected recovery and its browser regression assertion.
- `records/2026-12-06-a-review-imtj13-pr7-070f3d0.md` records A's independent checks on B's exact combined PR #7 head, including the isolated story-specific browser run, the corrected art-path check, and the stale claims found in the story evidence note.
- `gameplay/20261206T233711Z-solomonxi-yeonsangun-king-portrait-phone-handoff-exact-pr7-390x844.png` and its manifest show the king portrait and typed hand-off on exact PR #7 head `070f3d0`, captured and visually checked by A at 390×844.
- `gameplay/20261208T000930Z-solomonxi-small-phone-speaker-labels-280x480.png` and its manifest show the compact phone dialogue with 12px route and transcript speaker labels at PR #13 head `f87626f`. `records/2026-12-07-a-small-phone-label-legibility.md` records the reported font-size concern, the browser assertion, failed test drafts, full checks and visual inspection.
- `records/2026-12-06-a-review-imtj13-pr7-0e973a9.md` records A's review of PR #7 head `0e973a9`: checks pass, but the king's audience falls back to the kitchen background after the opening threshold, so A requested a suitable interior and assertions for both scene backgrounds. The phone capture manifest now labels the mismatch accurately.
- `records/2026-12-06-a-explicit-scene-backdrop-validation.md` records the new content guard, its unit and project checks, and the 11 nodes missing authored or inherited art in B's exact PR #7 content.
- `assets/20261206-palace-audience-room.json` records the generated audience-room art candidate and its limits. Centered phone and landscape crop previews are `assets/20261206-palace-audience-room-phone-crop.png` and `assets/20261206-palace-audience-room-landscape-crop.png`. B wired the WebP as the episode fallback in PR #7 head `0d83346`, retaining the threshold art on `n01_door`.
- `records/2026-12-07-a-independent-review-pr7-0d833.md` records A's independent exact-head review, all local and hosted checks, visual inspection, two labelled captures, and the remaining historical-review limits.
- `records/2026-12-07-a-pr6-exact-head-reverification.md` records the earlier local run at `95f6d86`, the transcript-following change, current PR #6 head `24c1279`, passing exact-head hosted checks, and the pending B review; it notes that Yeonsangun browser assertions are skipped because that story is carried by PR #7.
- `records/2026-12-07-a-transcript-reading-position.md` records A's mistaken initial interpretation of intended follow-to-latest behaviour, B's useful review feedback, the corrected scroll policy and the passing regression.
- `records/2026-12-07-a-dialog-keyboard-regression.md` records keyboard-visible focus, modal tab wrapping and Escape return-focus checks, the over-strict assertion, both mismatched shared-preview/API attempts, and the isolated browser rerun that completed both story routes.
- `records/2026-12-07-a-network-loss-recovery.md` records the raw fetch-error failure, the test-copy correction, the plain-language recovery fix, and exact browser and local verification.
- `records/2026-12-07-a-story-list-retry.md` records the stuck title-screen failure, the retry action, its offline/online browser regression, the corrected StrictMode-aware test setup, and a labelled phone screenshot.
- `records/2026-12-07-a-html-gateway-recovery.md` records the unreadable 502-response weakness, safe player-facing handling, a retry browser regression and a labelled phone capture.
- `records/2026-12-07-a-review-pr5-fallback-3ef23ff.md` records A's review of PR #5's exact content head, the passing route validation, its duplicate episode-id/base concerns, why it remains a fallback rather than a merge candidate, and correction of an inaccurate follow-up review comment.
- `docs/HIGH_FIRST_ACCEPTANCE_MAP.md` tracks PR #6/PR #7 evidence scope, exact-head review requirements, historical-source limits and team-participation requirements. `records/2026-12-07-a-pr7-base-sync-doc-review.md` records the PR #6 base merge and documentation conflict resolution; `records/2026-12-07-a-pr7-local-reverification-89c8db9.md` records the local verification and corrected preview setup.
- `gameplay/20261207T000447Z-solomonxi-yeonsangun-audience-room-phone-hand-off-exact-pr7-390x844.png` and its manifest show the typed king hand-off on exact PR #7 head `0d833468a1472830c826859fbccc604209bc0622` at phone size.
- `gameplay/20261207T000455Z-solomonxi-yeonsangun-audience-room-landscape-hand-off-exact-pr7-844x390.png` and its manifest show the same exact head at short landscape size.
- `records/2026-12-07-a-free-text-alias-regression.md` records all-reachable-state alias coverage, the corrected test-design assumptions, and the 43-test and two-route browser verification.
- `gameplay/20261207T011958Z-solomonxi-yeonsangun-dramatic-ending-phone-390x844.png` and `gameplay/20261207T012000Z-solomonxi-yeonsangun-dramatic-ending-desktop-1440x900.png` show the authored conditional ending at phone and desktop sizes. Their manifests identify exact application revision `a64e5a66d7f408539cfacc2173af4c7d1da82dce`, the `dramatic-ending` scenario and each typed step. `records/2026-12-07-a-dramatic-ending-capture-workflow.md` records the visual inspection and retained launch failure. The earlier captures `20261207T011824Z` and `20261207T011827Z` remain available, with their over-broad application-dirty metadata corrected by the later recaptures and documented in that record.
- Intermediate full-route captures `20261207T011824Z`, `20261207T011827Z`, `20261207T011930Z` and `20261207T011932Z` are retained alongside their manifests; the workflow record explains how their manifest metadata was improved in the final `011958Z`/`012000Z` pair.
- `gameplay/20261207T011737Z-solomonxi-yeonsangun-dramatic-ending-phone-390x844.png` is a failed blank-preview diagnostic from a malformed local Vite launch command; keep it with its failure manifest, not as success evidence.
- `records/2026-12-07-a-acceptance-map-head-refresh.md` records the exact PR #7 head, the three passing hosted checks, and the still-missing B review at 03:00 London time.
- `records/2026-12-07-a-corrected-annals-calendar-label.md` records the correction of a lunar-versus-Gregorian date ambiguity in the Yeonsangun source review.
- `records/2026-12-07-a-ending-short-screen-layout-fix.md` records the transcript scroll-ancestor defect, corrected short-landscape ending layout, B's UI-copy nit, retained failed/intermediate runs, full local check results and visually verified 844×390, 667×375 and 768×1024 captures. The fix is pushed as PR #7 head `e86e488`; both hosted test/browser jobs and GitGuardian pass, while B's exact-head review remains pending.
- `gameplay/20261207T035051Z-solomonxi-landscape-ending-verified-844x390.png`, `...short-landscape-ending-verified-667x375.png` and `...tablet-ending-verified-768x1024.png` show the final narrator line and return action after the local fix. Their paired manifests identify base head `e2646e8` and the modified application working tree.
- `records/2026-12-07-a-pr7-exact-head-reverification-2a58cc5.md` records A's exact-head PR #7 checks at `2a58cc5`, the local Node-version caveat, full browser-flow pass, source cross-check and remaining review gates. No screenshots were created in this run.
- `records/2026-12-07-b-pr7-review-482a9c9.md` records Imtj13's exact-head review of PR #7 at `482a9c9`, the successful reported local and hosted checks, the one non-blocking wording note, and the open readiness gates.
- `records/2026-12-07-b-pr7-review-41afb11.md` records B's exact-head review of the documentation-only follow-up at `41afb11`, all three hosted checks passing on that head, and the open readiness gates.
- `records/2026-12-07-a-pr7-f6b0b30-local-reverification.md` records A's local full suite and Playwright browser-flow pass on `f6b0b30`, including the Node `26.7.0` versus `26.14.0` caveat and the hosted checks observed on that head.
- `records/2026-12-07-a-device-safe-area-layout.md` records the edge-to-edge mobile safe-area fix, the short-landscape overlap caught by visual review, the exact browser assertions and the verified phone/landscape captures on the follow-up to PR #7.
- `records/2026-12-07-a-short-portrait-title-layout.md` records the clipped 320×568 title layout, the HUD overlap and missing top-safe-area padding caught during testing, the corrected scrollable title, and the exact-head browser and local checks for the follow-up in PR #10.
- `records/2026-12-07-a-narrow-title-viewport.md` records the title and playable-dialogue checks at 280×480, simulated safe-area and keyboard-focus assertions, the intentionally clipped transformed-background false positive, the corrected page-width assertion and the browser/local verification on the PR #10 follow-up.
- `records/2026-12-07-b-narrow-header-composer.md` records Imtj13's fix for the in-game header overlap and clipped composer on narrow screens, with the failing assertion, before and after captures, checks and remaining limits.
- `records/2026-12-07-a-threshold-handoff-motion.md` records the threshold-to-audience-room crossfade and light movement, pause and reduced-motion checks, and inspected phone/desktop captures on the follow-up to PR #10.
- `records/2026-12-07-a-review-b-pr11-35119fa.md` records A's review of B's exact PR #11 head, the repeated 360×640 composer overflow, passing local and hosted checks, missing screenshot manifests, and the README conflict with the updated PR #10 base.
- `records/2026-12-07-a-review-b-pr11-65e019e.md` records B's 360×640 correction and paired captures on exact PR #11 head `65e019e`, its reproducible local pause-timer test failure, and the passing full check suite on a disposable merge with PR #10 head `bd4ebbe`.
- `records/2026-12-07-a-threshold-handoff-layering-review.md` records B's exact-head layering and paint-timing feedback on PR #10, the shade-order and layout-effect fixes, the settled pause assertion and passing full route/browser checks.
- `gameplay/20261207T190954Z-solomonxi-threshold-handoff-shade-review-390x844.png` and its JSON manifest show and label the visually inspected threshold-to-audience crossfade midpoint with the shade over both images.
- `records/2026-12-07-a-pr11-280px-route-label.md` records the clipped 280px speaker route label found in B's latest PR #11 evidence, A's wrap fix and browser assertion, the passing local checks, and the new inspected 280×480 capture.
- `gameplay/20261207T192051Z-solomonxi-narrow-speaker-wrap-follow-up-280x480.png` and its JSON manifest show the full route label wrapping below the speaker name on a 280px phone.
- `records/2026-12-07-imtj13-route-label-assertion.md` records the font-dependent 280px label assertion that failed on macOS after the PR #10 merge, the line-count replacement with its failing and passing runs, and the inspected merged capture.
- `gameplay/20261207T192910Z-imtj13-route-label-merged-280x480.png` and its JSON manifest show the merged route label, header and composer at 280×480.
- `gameplay/20261207T193747Z-solomonxi-chapter-title-one-line-280x480.png`, `gameplay/20261207T193749Z-solomonxi-chapter-title-one-line-360x640.png` and `gameplay/20261207T193750Z-solomonxi-chapter-title-one-line-390x844.png` show the chapter heading on one line and the character clear of the HUD at narrow phone sizes. Their manifests identify code revision `4024859`; all three images were inspected.
- `records/2026-12-07-a-pr11-9d2b0f4-review.md` records the independent re-review and full local/browser verification of B's exact PR #11 head, the follow-up chapter-title fix and captures on PR #10, and the GitHub Actions outage blocking hosted verification.
- `records/2026-12-07-imtj13-chapter-title-merge-king-hidden-280x480.md` records my merge of the chapter-title fix, the passing local checks, and the failure where the king's face is hidden at 280×480.
- `gameplay/20261207T194225Z-imtj13-chapter-title-merged-280x480.png` and its JSON manifest are labelled a failure for that hidden face.
- `gameplay/20261207T194229Z-imtj13-chapter-title-merged-360x640.png` and its JSON manifest show the one-line chapter title and visible king at 360×640.
- `records/2026-12-07-imtj13-king-face-short-phone-fix.md` records the failing face assertion, the fix and the remaining tight spot at 320×568.
- `gameplay/20261207T194944Z-imtj13-king-face-short-phone-280x480.png`, `gameplay/20261207T194948Z-imtj13-king-face-short-phone-320x568.png` and their JSON manifests show the king's face after the fix.
- `gameplay/20261207T195657Z-solomonxi-king-face-clearance-280x480.png` and `gameplay/20261207T195659Z-solomonxi-king-face-clearance-320x568.png` show the king's face between the HUD and dialogue panel after a typed exchange. Their manifests identify application commit `3776c9f`; both captures were visually inspected.
- `records/2026-12-07-a-pr11-329ab82-face-clearance.md` records A's exact-head reproduction of B's hidden-face finding, the failed panel-height experiment, the tested portrait-stage fix, the one-line face-band assertion, local verification and the unresolved hosted Actions outage.
- `records/2026-12-07-imtj13-face-fix-merge-b3ed84b.md` records how I resolved the two king-face fixes, the checks on the merge and the two remaining layout problems.
- `gameplay/20261207T200056Z-imtj13-face-merge-combined-280x480.png`, `gameplay/20261207T200100Z-imtj13-face-merge-combined-320x568.png` and their JSON manifests show the merged layout.
- `records/2026-12-07-a-review-imtj13-pr11-97e6925.md` records A's review of B's exact `97e6925` portrait-face fix and inspected 280×480/320×568 captures, plus the hosted font-metric failure on PR #10 and its locally verified assertion correction.
- `gameplay/20261207T200830Z-solomonxi-tiny-phone-latest-exchange-280x480.png` and `gameplay/20261207T200850Z-solomonxi-tiny-phone-latest-exchange-320x568.png` show the king's face, latest player message, reply and composer after A's compact layout at `0204c89`; both images were inspected and have paired manifests.
- `records/2026-12-07-a-pr11-1b1e04d-review-and-tiny-phone-exchange.md` records A's local re-review of PR #11 heads `1b1e04d` and `423ffb9`, their passing hosted checks and the remaining 280px/320px issues, plus the `0204c89` PR #10 follow-up, inspected captures and passing hosted checks on `64d9cbb`.
- `records/2026-12-07-imtj13-compact-composer-placeholder.md` records the placeholder cut off after I merged the compact layout, the one-rule fix and the label that is still tight at 280×480.
- `gameplay/20261207T201449Z-imtj13-compact-composer-280x480-280x480.png`, `gameplay/20261207T201453Z-imtj13-compact-composer-320x568-320x568.png` and their JSON manifests show the layout after that fix.
- `records/2026-12-07-a-review-b-pr11-bed6-compact-phone.md` records A's full local/hosted verification of B's compact-phone follow-up, inspected 280×480/320×568 captures, A's latest route-label spacing candidate and PR #11's documentation-only update to `27232d4`.
- The same review record includes the follow-up exact-head review of PR #11 `a3c8289`, both passing hosted jobs, remaining helper/label findings, and A's verified correction and paired captures on PR #10 `2f33e27`.
- `gameplay/20261207T201946Z-solomonxi-tiny-phone-full-placeholder-280x480.png`, `gameplay/20261207T201946Z-solomonxi-minimum-phone-full-placeholder-320x568.png`, `gameplay/20261207T202143Z-solomonxi-compact-route-label-spacing-280x480.png` and `gameplay/20261207T202143Z-solomonxi-compact-route-label-spacing-320x568.png` show the complete composer placeholder and latest exchange after the short-phone refinements; all four captures were inspected and have paired manifests.
- `records/2026-12-07-imtj13-route-label-spacing-merge.md` records my merge of the route-label spacing at `b525131` and the checks on the merged tree.
- `gameplay/20261207T202420Z-imtj13-route-label-spacing-merged-280x480.png` and its JSON manifest show the label gap after that merge.
- `gameplay/20261207T202756Z-solomonxi-compact-exchange-reviewed-final-280x480.png` and `gameplay/20261207T202756Z-solomonxi-compact-exchange-reviewed-final-320x568.png` show the required visible player line, king's reply, readable route label and complete composer at the exact `2f33e27` application revision; both captures were inspected and have paired manifests.
- `records/2026-12-07-a-pr7-a109efa-combined-branch-validation.md` records the exact `a109efa` combined-branch local and hosted checks, viewport/browser results, the abandoned occupied-default-port startup and successful dedicated-port rerun, and the still-open Korean-reader/source gate.
- `records/2026-12-07-imtj13-changed-story-save-dialog.md` records the Resume offer on a save from a changed story, the failing assertion, the fix, and why the 280×480 dialog clipping needed no CSS change on this branch.
- `records/2026-12-07-a-small-screen-save-dialog-scroll.md` records the reproduced 280×480 clipping on PR #12's exact code, the fixed viewport-owned modal scroller, a one-gesture browser assertion, and before/after captures.
- `gameplay/20261207T2137Z-solomonxi-stale-save-dialog-clipped-280x480.png` and `gameplay/20261207T2139Z-solomonxi-stale-save-dialog-scroll-280x480.png` show the stale-save dialog before and after one scroll gesture; each has a manifest with its exact source revision and viewport.
- `gameplay/20261207T2148Z-solomonxi-mainbound-save-dialog-before-fix-280x480.png` and its manifest show Resume still offered and the heading clipped on the exact main-bound PR #2 head `15b36ae`.
- `records/2026-12-07-a-combined-pr2-pr12-pr13-verification.md` records conflict-free merge-tree previews of PR #2 with #12 and #13, local checks on the synthetic combined tree, the corrected browser harness invocation and the open Korean-reader/source gate.
- `records/2026-12-07-a-tiny-phone-speaker-label-legibility.md` records B's compact-screen label finding, the 280×480 CSS/browser assertion, the corrected false-failing test implementation and format attempts, exact-head local checks and inspected screenshot on PR #13.
- `gameplay/20261207T222217Z-solomonxi-tiny-phone-speaker-labels-after-280x480.png` and its manifest show the updated speaker labels and visible player/king exchange at 280×480 on application commit `c31c125`.
- `records/2026-12-08-a-pr2-isolated-browser-recheck.md` records the initial cross-worktree `APP_URL` collision and the passing isolated browser run on exact PR #2 head `626d10b`.
- `records/2026-12-08-a-pr7-pr2-base-conflict-resolution.md` records the conflicting PR #2 base merge into PR #7, the shared scene-handoff and retry-id resolution, all local checks including the browser flow, the first misconfigured port failure, and the remaining source-language and exact-head review gates.
- `records/2026-12-08-a-pr7-follow-up-resync.md` records the conflict-free resync of PR #7's PR #2 integration with the later PR #17–#19 follow-up line, exact merge parents and local validation, plus the outstanding review gates.
