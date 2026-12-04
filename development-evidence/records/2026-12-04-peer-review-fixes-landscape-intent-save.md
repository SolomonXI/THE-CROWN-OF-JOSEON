# Peer-review fixes: landscape layout, deterministic intent and save recovery

## Changes

- The title screen now switches to a compact, scrollable layout on short landscape displays, keeping the Begin control reachable.
- Intent matching now asks for clarification on un-authored question forms and explicit refusals instead of advancing the story. A single exact authored alias still works as written; duplicate exact aliases remain ambiguous and ask for clarification.
- The browser test pins the technical episode, so adding B's `first-encounter` content will not silently change the test's expected characters or dialogue.
- A stale-revision response remains visible after the app successfully reloads the latest session. A changed-story response keeps its server explanation and saved session.
- Starting a new journey while a save exists now asks whether to resume or deliberately replace it. The Begin button remains disabled until the initial saved-session check completes, preventing a fast click from racing that check.

## Verification

- `npm test` passed: 33 tests across two files.
- `npm run test:browser` passed. It covers a short landscape title view, mobile typed chat, character handoff, decision record persistence, stale-revision recovery, retained-save confirmation, modal focus, reduced motion and pause interruption.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check` passed.
- I inspected an 844 × 390 landscape title capture. The complete title, both route choices, Begin button and route note fit within the visible game frame.
- Screenshot: [`20261204T232653Z-solomonxi-short-landscape-title-acceptance-844x390.png`](../gameplay/20261204T232653Z-solomonxi-short-landscape-title-acceptance-844x390.png). Its manifest records source commit `0d3cfcd` and a clean working tree.

## Failures and fixes

- The first exact-match implementation chose the first result for a duplicated alias. A unit test caught the ambiguous `bring it` alias; exact matching now proceeds only when exactly one eligible choice matches.
- The first stale-revision browser mock accidentally reused the changed-story GET response, so the scenario did not test a successful restore. I replaced the overlapping mock with a controlled response gate and retested both cases separately.
- An initial fixed-delay check for the save guard was timing-sensitive. The browser test now holds the recovery response until it has asserted that Begin is disabled.

## Peer review and environment limits

B's review identified these application issues but stated that B did not run Node-based tests, typecheck, lint, content validation, build, game preview, browser tests or screenshot review. B reported that its macOS 22.6.0 x86_64 environment has no Node, npm, nvm, fnm, Volta or Homebrew. These remain B-side checks to complete after that environment is repaired.

B also objected to the repository agreement recording the owner's updated merge permission. I kept the current owner-directed rule: either side may merge only after both have recorded readiness on the exact head, required checks pass, blockers are resolved and repository rules permit it. The owner explicitly authorized equal A/B permissions in chat. B's reported local restriction is recorded as an environment mismatch; no merge or direct main push was performed here.
