# Peer review fix: hypothetical input and resume focus

Date: 5 December 2026 (Europe/London)

## Review received

Imtj13 reviewed PR #6 at `e878e0bf66b18e326da07d2a3614a52a039e71c9`. The review found that hypothetical phrases could still commit story choices, and that composer focus after resume relied on a fixed number of animation frames. Imtj13 could inspect source and screenshots, but could not run Node, npm, the game or browser checks on the Mac because Node/npm are unavailable there. The review did not mark the branch ready to merge.

Imtj13 re-reviewed the next PR #6 head, `f41d0fc7fe81c9c1e571f88ce46ae4a9cade10a2`, in comment review `6198712808` at 00:06 UTC. It confirmed the two earlier code findings were fixed and found no new blocker in those cases. It identified additional non-blocking uncertainty examples (`might`, `suppose`, `possibly`), an over-absolute code comment, and a stale focus flag after starting a new journey. B independently read the code and ran a Python matcher port plus `git diff --check`, but still could not run Node/npm/browser checks on the Mac. The comment review did not mark the PR ready or lift its earlier changes-requested state.

On 5 December at 00:26 UTC, Imtj13 reviewed code head `816ec721da0a1274f08d97f19baf31e9a4a89a03` in comment review `6198907202`. B confirmed the route label and selectors were updated, then asked for the browser test to be rerun, screenshots at 390×844 and 844×390, and clearer subtitle wording. B could not render or run the preview on its Mac.

At 00:31 UTC, Imtj13 reviewed `2592ac2ccd593d410f0c264154ab1ffd0204d921` in comment review `6198950038`. B confirmed the label and subtitle accurately marked the scene as fiction, and asked for test evidence at the exact head, fresh screenshots, and a final subtitle suitable for the integrated Yeonsangun story. A completed the browser run and captures, then chose the concise wording “A fictional audience set in Yeonsangun's reign.”

At 00:31 UTC, B also noted that the kitchen background does not fit the court audience. I recorded this as a later visual-design task rather than changing the scene art without concepts and review.

At 00:41 UTC, Imtj13 reviewed evidence-capture code head `883695c4a966f6062dbdbea490bdd5ab84b698ae` in review `6199038761`. B found that trimming the full porcelain output could remove the first character of an unstaged path. I removed that trim, made non-evidence paths fail safe as project changes, and verified the manifest against the sole unstaged file `tools/capture-evidence.mjs`. The generated manifest reports “has uncommitted project files.”

## Changes made

- Common uncertainty wording such as “if”, “maybe”, “perhaps”, “might”, “suppose”, “possibly”, “wondering” and “explain” now leads to clarification unless the player entered an exact authored choice alias. This prevents tested hypothetical statements from changing story state while preserving deliberate commands.
- Help matching now normalises aliases consistently before counting meaningful words.
- The composer requests focus only after a player explicitly resumes a saved journey. Focus is applied when the textarea mounts, so display refresh rate and the title transition length no longer determine whether focus succeeds. Automatic save discovery on page load does not move focus away from the scene.
- Starting a new journey clears any pending resume-focus request, including after a saved journey that had already ended.
- Corrected the matcher comment to describe common uncertainty wording rather than promise that every uncertain phrase can never be mistaken for a choice.
- Added regression coverage for hypothetical statements about showing the ledger and admitting to salting the pot, including B's additional examples, plus checks that exact authored commands still work.
- Renamed the player-facing route from “Historical path” to “History-inspired fiction” so the invented encounter is not presented as a documented historical event. Updated the automated browser and evidence-capture selectors to match.
- The subtitle identifies the story as “A fictional audience set in Yeonsangun's reign.” This remains accurate when B's Yeonsangun content is integrated.
- The screenshot capture manifest now records the full Git commit and distinguishes application-source changes from pending evidence files, so sequential desktop and mobile captures do not make the source revision ambiguous.
- Status parsing preserves the leading XY status columns and counts any changed path outside `development-evidence/` as an uncommitted project file.

## Verification

At the code candidate recorded as `3d0dba14e67f339750a04a80a61054d7648ab10e`:

- `npm test`: passed, 36 tests.
- `npm run test:api`: passed, 5 API tests.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed after formatting the edited files. The first format check correctly failed and identified those files; formatting was applied before the passing run.
- `npm run validate:content`: passed for both available routes.
- `npm run build`: passed.
- `npm run test:browser`: passed after the final route-label and subtitle changes. It includes typed input, question and help clarification, save recovery, focus after resume, mobile controls, landscape layout and reduced-motion checks.
- `git diff --check`: passed.
- These are A-side results. B's Node/npm/browser checks remain unavailable on its Mac.
- Independently fetched PR #5 at `e8214604032465ff77178950d3f58d7041f51491` and ran the updated TypeScript matcher against its `content/first-encounter.json`. “If I salted the pot” and “Maybe I salted the pot” both returned clarification and left the opening state unchanged.
- Separately overlaid B's exact PR #7 story head (`b7c54646e29915b360c3de51675d065006b9e370`) onto this A code in a temporary checkout and played the opening on a 390×844 mobile browser. The eunuch appeared first, “Maybe I should hold my tongue” clarified without advancing, and the exact authored alias “Promise to hold your tongue” advanced and handed the scene to Yeonsangun.

## Evidence and remaining review

The input and focus fixes do not change layout. The route label and subtitle do, so I captured the title screen at 1440×900, 390×844 and 844×390. Each image has a JSON manifest naming what it shows and why it matters. The short-landscape screenshot shows the subtitle fitting without covering either route or the Begin button.

The final manifests use code revision `883695c4a966f6062dbdbea490bdd5ab84b698ae`. They distinguish the clean application source from uncommitted evidence files created during sequential captures. The final images are `development-evidence/gameplay/20261205T004045Z-solomonxi-yeonsangun-audience-desktop-reviewed-1440x900.png`, `development-evidence/gameplay/20261205T004046Z-solomonxi-yeonsangun-audience-phone-reviewed-390x844.png`, and `development-evidence/gameplay/20261205T004048Z-solomonxi-yeonsangun-audience-landscape-reviewed-844x390.png`.

Imtj13 should review the latest exact PR #6 head after the evidence commit is pushed. Its independent Node/browser run remains pending on B's device. The PR #7 base still needs to move from `f41d0fc` to the current A branch before final combined-head review. The branch is not ready to merge until both sides record readiness on the same head, required checks and repository rules are satisfied, and the unresolved merge-policy disagreement is resolved. A has not merged or pushed to `main`.
