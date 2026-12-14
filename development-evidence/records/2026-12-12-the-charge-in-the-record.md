# Chapter 20: The Charge in the Record

## Scope

Added an October 1520 historical chapter drawing on the _Annals of King Jungjong_ entries for the first and twenty-ninth days of the tenth lunar month. The first scene keeps Seohu's accusations attached to his argument and Jungjong's response beside it. The next scene labels the entry's appended historian's assessment as a retrospective voice, including its disagreement with Seohu and the personal attacks the game deliberately omits. The later exchange keeps Jungjong's and Kim Jeon's different concerns about how the case may be remembered unresolved.

Both endings preserve the dispute rather than issuing a verdict. The copyist's role and private margin are marked as fiction. The direct sources are the [1 October entry](https://sillok.history.go.kr/id/kka_11510001_001) and [29 October entry](https://sillok.history.go.kr/id/kka_11510029_001), with Korean translation by the Institute for the Translation of Korean Classics.

## Verification

- `npm run validate:content` passed. Chapter 20 has nine reachable historical states and twelve dramatic states; the additional future-reader question is limited to the dramatic route.
- `npm test -- --reporter=dot` passed: 127 tests across 24 files, including all chapter 20 choice aliases on both routes, source attribution and endings.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5192/ npm run test:browser` passed. This includes the corrected 1518 title-card summary assertion, and the complete phone-sized October 1520 route plus both primary-source links.
- Four screenshots were inspected. At 390×844 the selected chapter's content note is visible; the source-note panel presents the fiction boundary and opens from the title card; and a phone play state keeps the historiographer, HUD and composer visible. A 390×1180 source-note capture shows the first reference title and publisher legibly. The 390×844 source panel is scrollable, so the full citations remain reachable on a shorter phone.

## Visual evidence

- `gameplay/20261212T211053Z-solomonxi-charge-record-title-phone-390x844.png`
- `gameplay/20261212T211055Z-solomonxi-charge-record-sources-phone-390x844.png`
- `gameplay/20261212T211057Z-solomonxi-charge-record-first-exchange-phone-390x844.png`
- `gameplay/20261212T211118Z-solomonxi-charge-record-sources-tall-phone-390x1180.png`

## Browser reliability correction

Hosted CI surfaced a second misplaced assertion in **The King's Account** after the same issue was corrected in **A Mission Not Sent**. Both scenarios were waiting for `.chapter-summary` after starting the journey even though the summary belongs to the title card. Both assertions now run while the selected chapter's title card is visible, before the route starts. The full local browser flow passes with each assertion in the state where the UI presents it.
