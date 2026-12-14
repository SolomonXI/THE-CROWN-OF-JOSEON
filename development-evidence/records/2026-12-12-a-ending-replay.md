# Safe replay from a completed ending

The ending screen now offers both **Replay this route** and **Return to chapter selection**. Replay opens the existing save-replacement dialog for the ended chapter and route. Cancelling leaves the completed save available to resume; replacing it starts a fresh session without changing other chapter or route slots. The existing chapter selection path remains available from every ending.

## Verification

The browser flow completed the historical Yeonsangun route, checked both ending controls at 844×390 and 667×375, opened Replay, cancelled and confirmed the completed journey remained resumable, then opened Replay again and replaced the save. The restarted session returned to the same chapter's opening scene with an empty decision record. The same full browser flow also passed the existing chapter, source, save, responsive-layout, reduced-motion and retry checks.

At application commit `7bcb7ca143fc4fbec666ee1dc3157a850791b5a4`, these checks passed:

- `npm test` (62 tests across 8 files)
- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm run validate:content`
- `npm run build`
- `APP_URL=http://127.0.0.1:5192/ npm run test:browser`
- `git diff --check`

The first browser attempt against port 5173 reached an older API process that did not know the selected chapter and returned “Episode not found”. I isolated the current checkout on API port 3192 and Vite port 5192, then reran the browser flow successfully. The first ending-layout assertion also exposed a few pixels of overflow at landscape sizes; reducing the ending heading's margin resolved it, and both responsive ending-action assertions passed.

I captured and inspected the ending at these viewports. Both manifests identify application revision `7bcb7ca` and report that application files matched that revision:

- `../gameplay/20261212T140633Z-solomonxi-ending-replay-mobile-390x844.png` and its JSON manifest.
- `../gameplay/20261212T140640Z-solomonxi-ending-replay-short-landscape-667x375.png` and its JSON manifest.
