# Solo chapter selection and compact-phone title layout

## Change

The title screen now displays every episode returned by `/api/episodes` as a selectable chapter. The selected chapter is announced with `aria-pressed` and is the `episodeId` sent when the player begins. The existing preference for `first-encounter` remains when that episode is available; otherwise the first returned episode is selected. The established title and route design remains in place.

At compact portrait sizes the title screen now tightens its vertical spacing so the chapter list, route choices and primary action fit together when possible. The rest of the portrait title remains scrollable when its content exceeds the viewport. A browser fixture supplies two episodes and verifies selection, submission, horizontal fit and the full primary action at 320×568. The production content currently served on this branch still has one episode, so the two-entry fixture verifies the UI contract rather than claiming a second authored story is present.

## Review and retests

- Before the UI change, the new two-episode browser assertion failed because the title exposed zero explicit chapter choices (`0 !== 2`). The selector, selected state and API submission were implemented, after which that fixture passed.
- A first visual review at 320×568 showed the Begin action below the first screen. A dedicated assertion reproduced this. The short-portrait title spacing was tightened; the action now appears in full with both route choices in the same captured viewport.
- Expanding the portrait title's scroll rule also affected the gameplay-stage height at 360×640. The selector was split so the title scrolls at all portrait heights while the prior short-gameplay height rule stays scoped to its original breakpoint. The existing responsive game matrix passed after the correction.
- Adding the chapter list initially left the existing 280×480 Begin-button reachability check short by a fraction of a CSS pixel. Short-phone spacing was refined and the check now passes.
- Final captures were visually inspected: `../gameplay/20261212T103953Z-solomonxi-chapter-picker-phone-final-320x568.png` and `../gameplay/20261212T103955Z-solomonxi-chapter-picker-desktop-final-1440x900.png`. Their manifests identify code revision `c4ce1e90de55e5d6700f064ba6654b97e4182e1d`. The phone image shows the full Begin button and both route options with no horizontal overflow.

## Checks

At code commit `c4ce1e9` on `solo/chapter-selection-20261212`, these local commands passed:

- `npm run test` (39 tests across two files)
- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run validate:content`
- `npm run build`
- `npm run test:browser` (including the new multi-episode phone fixture and existing gameplay/responsive matrix)
- `git diff --check`

The local runtime was Node `v26.7.0`; the repository specifies `26.14.0`. The suite passed on the available version, but a run on the specified Node version remains useful verification.
