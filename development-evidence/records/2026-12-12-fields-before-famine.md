# Chapter 25: Fields Before Famine

## Scope and source

Added the March 1521 follow-up to the February relief chapter. Jeju Governor Lee Un reports the island's rocky, thin soil and exposure to wind and drought, then asks permission to cultivate idle land in Jeongui and Daejeong as military farms to prepare for famine relief. Jungjong agrees. The source does not say the fields were cultivated, a harvest was gathered or relief succeeded.

Primary source: [Annals of King Jungjong, year 16, third lunar month, day 8, item 4](https://sillok.history.go.kr/id/kka_11603008_004), translated by the National Institute of Korean History and the Institute for the Translation of Korean Classics.

The player indexes the reported conditions and proposal, chooses how to attribute the king's agreement, and ends by distinguishing approval from proof of execution. The drama route may leave a fictional question about the fields; the historical route makes no claim about what happened later.

## Verification

- `npm run validate:content` passed, including both authored routes and all 9 historical / 12 dramatic reachable states.
- `npm test -- --reporter=dot` passed: 147 tests across 29 files.
- TypeScript typecheck and ESLint passed.
- Prettier initially reported the new content and browser flow file; they were formatted, and the subsequent format check and production build passed.
- The full Playwright suite passed after restarting the local API so its episode catalogue included chapter 25 and its final lunar-date wording. The new 390×844 mobile flow checks the exact primary source, all three typed exchanges, historical ending, no page errors, and separation between the speaker context and scrolling transcript.
- The first screenshot command targeted the default preview at port 5173, which did not contain the new chapter; it correctly produced a failure manifest and diagnostic image. Retrying against the active, refreshed preview at port 5195 succeeded. The failed preview-selection record is retained at `gameplay/20261212T221355Z-solomonxi-march-jeju-fields-ending-390x844.json`. An intermediate browser run also timed out on the revised lunar-date copy because the API process predated that content edit; restarting that specific local process made the complete browser suite pass. A first successful capture exposed a crowded speaker heading on narrow portrait screens; I tightened the mobile speaker layout, reran the full browser suite with its speaker/transcript geometry assertion passing, and inspected the corrected final capture at `gameplay/20261212T222819Z-solomonxi-march-jeju-fields-ending-390x844.png`.

## Review note

Historical claims remain tied to Lee Un's report or the king's recorded assent. The interaction does not turn assent into evidence of cultivation, harvest, or famine relief, and the invented copyist is labelled as fiction.
