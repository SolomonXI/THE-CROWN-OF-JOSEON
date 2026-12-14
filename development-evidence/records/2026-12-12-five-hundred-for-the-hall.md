# Five Hundred for the Hall

## Scope

Added a fourth player-facing, source-linked chapter based on the *Daily Records of King Yeonsangun*, year 8, third lunar month, day 5, item 1 (1502): <https://sillok.history.go.kr/id/kja_10803005_001>. The record says officials requested 500 soldiers to help repaint Injeongjeon, explaining that the work required soldiers and infantry were not available, and the king approved. It does not provide a later account of the work or soldiers' experience.

The episode is explicitly framed as an invented junior clerk's abstract. Its outcomes change only that imagined index. Two historical-route endings preserve the documented request and approval; the dramatic-only margin is condition-gated and labels its unknowns as a question, not a historical event.

## Verification

- The primary source page and entry summary were inspected before authoring. The story paraphrases, without quoting, the Korean entry and does not claim a later work outcome.
- `npm run validate:content` passes for both routes: 7 historical states / 6 transitions, and 8 dramatic states / 7 transitions. The dramatic ending is only reachable in the dramatic route after the candour condition is met.
- `npm test` passes all 60 tests across eight files. The new route-complete shared-engine tests validate the graph and every authored free-text alias in every reachable state, and assert that the imagined question is absent from the historical route.
- The complete `APP_URL=http://127.0.0.1:5176/ npm run test:browser` flow passes. It checks the fourth catalogue position, selected chapter preview, direct source link, historical ending and condition-gated dramatic ending. The established responsive matrix also passes through 1440×900 and compact landscape/portrait viewports.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check` pass. `npm run validate:content` reports the expected reachable states and endings for both routes.
- Visual inspection first found the fourth chapter pushing the short-phone start action below the fold, then caught a compact-layout draft hiding the title seal. The final 320×568 layout keeps the seal, sensitive-chapter notice, both route labels and full Begin action visible. The pre-commit layout failures remain in `gameplay/20261212T124915Z-solomonxi-fourth-chapter-keeps-sensitivity-warning-visible-320x568.png` and `gameplay/20261212T125056Z-solomonxi-fourth-chapter-warning-short-phone-recheck-320x568.png`. The final exact-commit capture is `gameplay/20261212T125516Z-solomonxi-content-note-after-commit-four-chapters-320x568.png`; the source panel is `gameplay/20261212T125504Z-solomonxi-1502-chapter-source-after-commit-390x844.png`. Their manifests identify code revision `8abdcd23379c761e356b91478d8ab975329558db` and confirm the application files matched that revision.
- Local verification used the available Node `v26.7.0`; the repository specifies `26.14.0`. CI should be checked against the pushed PR head.
