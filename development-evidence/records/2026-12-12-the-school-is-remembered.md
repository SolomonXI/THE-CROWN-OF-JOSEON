# Chapter 21: The School Is Remembered

## Scope

Added a November 1520 chapter about officials' scheduled turns at Sungkyunkwan. Its sole primary source is the _Annals of King Jungjong_, year 15, eleventh lunar month, day 16, item 3. Pak Ho describes the Three Councillors' spring and autumn visits and the other councillors' quarterly turns. He worries that students could read infrequent attendance as diminished respect for their school, proposes monthly turns for the other councillors, and receives Jungjong's agreement.

The chapter keeps the concern attached to Pak Ho, identifies the monthly timetable as the decision in the entry and does not present it as evidence that later visits occurred. The imagined copyist and private question about subsequent practice are confined to the dramatic route. Source: [National Institute of Korean History, translated entry](https://sillok.history.go.kr/id/kka_11511016_003).

## Verification

- `npm run validate:content` passed. Chapter 21 has nine reachable historical states and twelve dramatic states; the question about later practice is dramatic-route-only.
- `npm test -- --reporter=dot` passed: 131 tests across 25 files. The chapter-specific test checks its source link and source boundary, every authored alias on each reachable state, and the historical and dramatic endings. The first run caught a mismatch between an assertion's wording and the already-correct summary; I fixed the assertion, then reran the full suite successfully.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5193/ npm run test:browser` passed the full browser flow, including the new source dialog, historical route and chapter sequence check at 390×844.

## Visual evidence

I inspected each capture. The selected chapter's dated summary and both routes fit on the title screen. The source panel at 390×844 is scrollable; at 390×1180 the note, citation and publisher are legible. The first dialogue capture shows the Pak Ho attribution, court recorder response and both chapter-specific HUD values on a phone.

- `gameplay/20261212T212543Z-solomonxi-school-is-remembered-title-phone-390x844.png`
- `gameplay/20261212T212549Z-solomonxi-school-is-remembered-source-phone-390x844.png`
- `gameplay/20261212T212556Z-solomonxi-school-is-remembered-first-exchange-phone-390x844.png`
- `gameplay/20261212T212610Z-solomonxi-school-is-remembered-source-tall-phone-390x1180.png`

## Self-review

The primary entry records a proposal and the king's assent. This chapter does not claim that the scheduled attendance was subsequently carried out, and its interpretive question is explicitly fictional.
