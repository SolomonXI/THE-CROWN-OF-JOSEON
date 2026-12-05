# Peer review fix: hypothetical input and resume focus

Date: 5 December 2026 (Europe/London)

## Review received

Imtj13 reviewed PR #6 at `e878e0bf66b18e326da07d2a3614a52a039e71c9`. The review found that hypothetical phrases could still commit story choices, and that composer focus after resume relied on a fixed number of animation frames. Imtj13 could inspect source and screenshots, but could not run Node, npm, the game or browser checks on the Mac because Node/npm are unavailable there. The review did not mark the branch ready to merge.

Imtj13 re-reviewed the next PR #6 head, `f41d0fc7fe81c9c1e571f88ce46ae4a9cade10a2`, in comment review `6198712808` at 00:06 UTC. It confirmed the two earlier code findings were fixed and found no new blocker in those cases. It identified additional non-blocking uncertainty examples (`might`, `suppose`, `possibly`), an over-absolute code comment, and a stale focus flag after starting a new journey. B independently read the code and ran a Python matcher port plus `git diff --check`, but still could not run Node/npm/browser checks on the Mac. The comment review did not mark the PR ready or lift its earlier changes-requested state.

## Changes made

- Common uncertainty wording such as “if”, “maybe”, “perhaps”, “might”, “suppose”, “possibly”, “wondering” and “explain” now leads to clarification unless the player entered an exact authored choice alias. This prevents tested hypothetical statements from changing story state while preserving deliberate commands.
- Help matching now normalises aliases consistently before counting meaningful words.
- The composer requests focus only after a player explicitly resumes a saved journey. Focus is applied when the textarea mounts, so display refresh rate and the title transition length no longer determine whether focus succeeds. Automatic save discovery on page load does not move focus away from the scene.
- Starting a new journey clears any pending resume-focus request, including after a saved journey that had already ended.
- Corrected the matcher comment to describe common uncertainty wording rather than promise that every uncertain phrase can never be mistaken for a choice.
- Added regression coverage for hypothetical statements about showing the ledger and admitting to salting the pot, including B's additional examples, plus checks that exact authored commands still work.
- Renamed the player-facing route from “Historical path” to “History-inspired fiction” so the invented encounter is not presented as a documented historical event. Updated the automated browser and evidence-capture selectors to match.
- Clarified the subtitle to say that a fictional court scene is playable while the Yeonsangun story is still in progress.

## Verification

At local candidate `f41d0fc` plus the follow-ups recorded below:

- `npm test`: passed, 36 tests.
- `npm run test:api`: passed, 5 API tests.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed after formatting the edited files. The first format check correctly failed and identified those files; formatting was applied before the passing run.
- `npm run validate:content`: passed for both available routes.
- `npm run build`: passed.
- `npm run test:browser`: passed on A code head `816ec721da0a1274f08d97f19baf31e9a4a89a03`, after the route-label rename and selector update. It includes typed input, question and help clarification, save recovery, focus after resume, mobile controls, landscape layout and reduced-motion checks.
- `git diff --check`: passed.
- These are A-side results. B's Node/npm/browser checks remain unavailable on its Mac.
- Independently fetched PR #5 at `e8214604032465ff77178950d3f58d7041f51491` and ran the updated TypeScript matcher against its `content/first-encounter.json`. “If I salted the pot” and “Maybe I salted the pot” both returned clarification and left the opening state unchanged.

## Evidence and remaining review

This fix changes input interpretation and focus behaviour; it does not change the rendered layout, so no new visual screenshot was needed. Existing labelled screenshots remain in `development-evidence/gameplay/`.

Imtj13 should review the next exact PR #6 head after it is pushed. Its independent Node/browser run remains pending on B's device. The branch is not ready to merge until both sides record readiness on the same head, required checks and repository rules are satisfied, and the unresolved merge-policy disagreement is resolved. A has not merged or pushed to `main`.
