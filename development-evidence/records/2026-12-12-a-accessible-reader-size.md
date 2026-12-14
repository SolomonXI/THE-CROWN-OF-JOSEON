# Accessible story text sizing

## Outcome

Players can choose Standard, Large or Largest story text from the title screen or pause menu. The native disclosure and select are keyboard accessible. The preference is stored locally, survives reloads, and synchronises to other open tabs. If browser storage is unavailable, the selected size still applies in the current page and the existing storage warning is shown.

The choice scales authored dialogue, the player composer and historical source copy, including their compact-screen layouts. It does not enlarge every control or heading. This keeps the current scene composition intact while letting players adjust the text they read most often. When the player is following the latest exchange, changing the size keeps the newest reply in view; when they have scrolled up, the game does not force them back to the bottom.

## Verification

- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run format:check` passed.
- `npm test` passed, 75 tests.
- `npm run validate:content` passed.
- `npm run build` passed.
- `git diff --check` passed.
- The complete Playwright browser flow passed against an isolated API on port 3002 and Vite preview on port 5181. It verified preference persistence after reload, cross-tab synchronisation, both title-screen and pause-menu controls, larger computed text, source-copy scaling, and fit at 280×480 and 844×390. At 280×480 it also entered a 240-character line before switching from Large to Largest, then checked that the latest player and character lines remained visible. Existing historical route checks also passed.

The first isolated browser run exposed two timing assumptions in existing dramatic-route checks: they submitted a second line before the first reply had committed. The checks now wait for the expected scene text before continuing, and the full browser flow passed on the rerun. While extending this reader-size check, a harness run also attempted to activate “Continue story” twice; I removed the redundant action and reran the full flow successfully. An initial attempt to start the default preview also encountered an existing Vite lock; the successful run used isolated ports and left the other preview processes untouched.

## Visual evidence

- `../gameplay/20261212T175441Z-solomonxi-large-reader-phone-390x844.png` shows the Largest setting during the recorder-and-king exchange at 390×844.
- `../gameplay/20261212T175442Z-solomonxi-large-reader-landscape-844x390.png` shows the same exchange at 844×390.

Both screenshots were inspected. Their manifests identify the branch's base revision and explicitly record that `App.tsx` and `game.css` had uncommitted candidate changes at capture time. The screenshots demonstrate the visible result, while the browser assertions verify fit and behaviour.

## Self-review and limits

The setting is a three-value, local-device preference rather than an account setting. Invalid stored values fall back to Standard. Cross-tab updates accept only supported values, and storage failures do not block use in the current tab. The screenshots cover the Largest setting; Standard and Large are exercised by the browser test. No external peer review has been requested for this solo change.
