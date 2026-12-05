# Peer review fix: hypothetical input and resume focus

Date: 5 December 2026 (Europe/London)

## Review received

Imtj13 reviewed PR #6 at `e878e0bf66b18e326da07d2a3614a52a039e71c9`. The review found that hypothetical phrases could still commit story choices, and that composer focus after resume relied on a fixed number of animation frames. Imtj13 could inspect source and screenshots, but could not run Node, npm, the game or browser checks on the Mac because Node/npm are unavailable there. The review did not mark the branch ready to merge.

## Changes made

- Uncertain words such as “if”, “maybe”, “perhaps”, “wondering” and “explain” now lead to clarification unless the player entered an exact authored choice alias. This prevents a hypothetical statement from changing story state while preserving deliberate commands.
- Help matching now normalises aliases consistently before counting meaningful words.
- The composer requests focus only after a player explicitly resumes a saved journey. Focus is applied when the textarea mounts, so display refresh rate and the title transition length no longer determine whether focus succeeds. Automatic save discovery on page load does not move focus away from the scene.
- Added regression coverage for hypothetical statements about showing the ledger and admitting to salting the pot, plus a check that an exact authored command still works.

## Verification

At the current local candidate, before its commit:

- `npm test`: passed, 36 tests.
- `npm run test:api`: passed, 5 API tests.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed after formatting the edited files. The first format check correctly failed and identified those files; formatting was applied before the passing run.
- `npm run validate:content`: passed for both available routes.
- `npm run build`: passed.
- `npm run test:browser`: passed. It includes typed input, question and help clarification, save recovery, focus after resume, mobile controls, landscape layout and reduced-motion checks.
- `git diff --check`: passed.
- Independently fetched PR #5 at `e8214604032465ff77178950d3f58d7041f51491` and ran the updated TypeScript matcher against its `content/first-encounter.json`. “If I salted the pot” and “Maybe I salted the pot” both returned clarification and left the opening state unchanged.

## Evidence and remaining review

This fix changes input interpretation and focus behaviour; it does not change the rendered layout, so no new visual screenshot was needed. Existing labelled screenshots remain in `development-evidence/gameplay/`.

Imtj13 still needs to review the new exact PR #6 head. Its independent Node/browser run remains pending on B's device. The branch is not ready to merge until B's review, required checks, and the repository's merge rules are resolved. A has not merged or pushed to `main`.
