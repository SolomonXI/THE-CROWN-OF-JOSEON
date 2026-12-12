# The Report Before the Rite

## Feature slice

Added player-facing chapter 28, following the March 1521 court response with a sourced sequence from 18 to 27 April. The player indexes the changing status of news about the Zhengde Emperor's death: the court first debates indirect private reports, interpreters then relay accounts that disagree about the reported successor's age, and a provincial report finally leads Jungjong to order a mourning rite. The text distinguishes what officials heard from what they witnessed and from the court's action.

The 26 April entry also reports a coercive imperial demand to select young women and child eunuch candidates for transfer. A pre-play content note names the subject plainly; the chapter records the demand without turning it into player spectacle or asserting that it was fulfilled. Its dramatic route permits a fictional question about the relay of news, clearly marked as the copyist's invention.

## Primary sources

- [Annals of King Jungjong, year 16, fourth lunar month, day 18, item 4](https://sillok.history.go.kr/id/kka_11604018_004): Jungjong's deliberation about indirect reports and the mourning rite.
- [Annals of King Jungjong, year 16, fourth lunar month, day 26, item 1](https://sillok.history.go.kr/id/kka_11604026_001): interpreters' relay of the envoys' conflicting accounts, including the coercive demand.
- [Annals of King Jungjong, year 16, fourth lunar month, day 27, item 2](https://sillok.history.go.kr/id/kka_11604027_002): the provincial report and Jungjong's order to hold the mourning rite.

## Verification

- `npm run validate:content`: passed; historical and dramatic graphs are reachable.
- `npx vitest run packages/shared/test/the-report-before-the-rite.test.ts`: 5 tests passed, including all reachable authored aliases, source and content-note boundaries, route-specific ending, and the distinction between rumour, relay and action.
- `npm test -- --reporter=dot`: 160 tests passed across 32 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:5197/ npm run test:browser`: passed, including the full phone-sized historical route, all three exact source URLs, the visible pre-play note and the chapter's place in authored sequence.

The first browser attempt used the still-running API process, which had loaded its chapter catalogue before this content file existed; the test exposed the stale catalogue. Restarting the API loaded the new content. A subsequent assertion initially searched for phrasing not present in the authored scene; it was corrected to match the actual report. The final full browser run passed after both issues were fixed.

## Inspected captures

- `../gameplay/20261212T230352Z-solomonxi-april-report-before-the-rite-title-390x844.png` shows chapter 28 selected with its summary, pre-play content note and both route descriptions at 390×844.
- `../gameplay/20261212T230500Z-solomonxi-april-report-before-the-rite-opening-scene-390x844.png` shows the opening historical exchange at the same viewport.

Both screenshots were visually inspected. Their manifests identify application revision `3c17c3cd1d31ffb2f3c1d8fb1f33ab40b80ae15c`; the application files match that revision. An exploratory end-of-route capture exposed an awkward clipped fragment from earlier transcript history at the top of the compact-phone conversation; I kept the cleaner title and opening captures instead.
