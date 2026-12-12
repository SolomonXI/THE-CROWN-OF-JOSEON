# Chapter 21: The School Is Remembered

## Scope

Added a November 1520 chapter about officials' scheduled turns at Sungkyunkwan. Its sole primary source is the _Annals of King Jungjong_, year 15, eleventh lunar month, day 16, item 3. Pak Ho describes the Three Councillors' spring and autumn visits and the other councillors' quarterly turns. He worries that students could read infrequent attendance as diminished respect for their school, proposes monthly turns for the other councillors, and receives Jungjong's agreement.

The chapter keeps the concern attached to Pak Ho, identifies the monthly timetable as the decision in the entry and does not present it as evidence that later visits occurred. The imagined copyist and private question about subsequent practice are confined to the dramatic route. Source: [National Institute of Korean History, translated entry](https://sillok.history.go.kr/id/kka_11511016_003).

## Verification

- `npm run validate:content` passed. Chapter 21 has nine reachable historical states and twelve dramatic states; the question about later practice is dramatic-route-only.
- The chapter-specific test validates the source link and source boundary, checks all authored aliases on each reachable route state, and checks both the historical ending and dramatic margin.
- `tools/verify-browser-flow.mjs` now checks that the chapter appears in sequence, exposes the cited source, and completes its historical route on a 390×844 phone viewport without page errors.
- Additional formatting, type, lint, build, full-suite and browser-flow results will be recorded after verification on the combined feature head.

## Self-review

The primary entry records a proposal and the king's assent. This chapter does not claim that the scheduled attendance was subsequently carried out, and its interpretive question is explicitly fictional.
