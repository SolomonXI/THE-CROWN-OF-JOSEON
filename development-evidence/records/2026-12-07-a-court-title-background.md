# A removes the kitchen fallback from the shared title screen

## Change

Before an episode loads, the shared title screen now falls back to the palace audience room instead of kitchen artwork. Episode and node backgrounds still take precedence, so the Yeonsangun opening keeps its authored threshold view and the technical episode keeps its own configured background. The game layout and its responsive rules are unchanged.

The browser flow now checks the computed title-screen background and rejects the kitchen image as the shared fallback. This covers the previously untested screen between page load and episode selection.

## Visual evidence

- `../gameplay/20261207T183406Z-solomonxi-shared-court-title-background-390x844.png` shows the story picker on a phone.
- `../gameplay/20261207T183422Z-solomonxi-shared-court-title-background-1440x900.png` shows the same title screen on desktop.
- I inspected both captures. The scene remains legible beneath the title, routes and Begin control; neither capture shows the kitchen backdrop.
- The paired JSON manifests identify browser preview `http://127.0.0.1:5198/`, application revision `7082ae1cb33ba938ca9267006b482972039a0037`, and uncommitted application files at capture time.

## Verification

At the working tree based on `7082ae1cb33ba938ca9267006b482972039a0037`:

- `APP_URL=http://127.0.0.1:5198/ npm run test:browser`: passed both complete Yeonsangun routes, network/storage recovery checks and responsive assertions from 280×480 through 1440×900, including the new title-background assertion.
- `npm test`: 43 tests passed across 4 files.
- `npm run typecheck`, `npm run lint`, `npm run validate:content`, `npm run build`, `npm run format:check` and `git diff --check`: passed.
- Targeted Prettier check for `apps/web/src/game.css` and `tools/verify-browser-flow.mjs`: passed.
- `npm ci --ignore-scripts`: installed 267 packages; audit reported 0 vulnerabilities. npm warned that the available Node `26.7.0` is older than the repository's declared `26.14.0`. The listed checks passed on `26.7.0`; they have not been rerun locally on `26.14.0` in this pass.

The only initial failure was a formatting command issued before dependencies were installed (`prettier: command not found`). Installing from the lockfile and rerunning the targeted and full formatting checks succeeded. No source-language review or change to B-owned story files was part of this UI slice.
