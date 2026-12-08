# Tiny-phone speaker label legibility

Date: 2026-12-07 UTC
Author: SolomonXI
Branch: `a-mobile-dialog-scroll-20261207` (PR #13)
Application and browser assertion commit: `c31c1257c3d71f77ed9b4841113ffd6d89a6a075`

## Finding and change

B's review notes identified the metadata labels as small on a 280×480 phone. At this viewport the compact stylesheet rendered the route/speaker label at 9.6 CSS px and the transcript speaker label at 8.32 CSS px. I raised these to `0.68rem` and `0.64rem` respectively, and added a browser assertion requiring at least 10.5px and 10px. Existing assertions still require the route label to fit on one line and the latest player/character exchange to remain visible.

## Checks on commit `c31c125`

- `npm run format:check`: pass.
- `npm run typecheck`: pass.
- `npm run lint`: pass.
- `npm test`: 43/43 pass.
- `npm run validate:content`: pass; historical story 44 states/44 transitions, dramatic story 49/50, technical story 6/5 on each route.
- `npm run build`: pass.
- `APP_URL=http://127.0.0.1:5189/ npm run test:browser`: pass, including both story routes, one-line 280px speaker label, visible latest exchange, short-screen save-dialog scroll, keyboard and reduced-motion coverage.
- The capture `gameplay/20261207T222217Z-solomonxi-tiny-phone-speaker-labels-after-280x480.png` is paired with a manifest naming exact code revision `c31c125`. I inspected the screenshot: the larger speaker labels fit, the latest player and king messages remain visible, and the composer remains in the viewport.
- `git diff --check`: pass.

## Corrected verification attempts

- My first browser assertion converted a CSS pixel string with `Number()`, yielding `NaN`; this was an assertion implementation error. I changed it to `Number.parseFloat()`.
- The corrected assertion then failed on the pre-fix styles with measured values of 9.6px and 8.32px, establishing the reported legibility gap.
- My first `format:check` after simplifying that assertion found a Prettier formatting issue in `tools/verify-browser-flow.mjs`. I formatted the file and reran the full format check successfully.
- The first staged `git diff --check` found trailing spaces in this record's Markdown hard-break header. I removed them and reran the staged check successfully.

These were test/evidence authoring issues; the application browser flow passed after the CSS correction.

## Limits

Local Node was `26.7.0`; CI specifies `26.14.0`. Browser verification used the local Playwright Chromium environment. I tested no physical phone or screen reader. At capture time, the only uncommitted non-application item was the temporary `node_modules` symlink to the primary checkout; the manifest records this and confirms application files matched `c31c125`. Hosted checks on the pushed head remain to be verified.

PR #7's Korean-reader and classical Chinese source gate is unrelated and remains open. This UI change records no readiness for integrating PR #7 or merging to `main`.
