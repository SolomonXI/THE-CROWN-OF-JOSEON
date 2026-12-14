# Study Among the Daily Affairs

## Scope

Added chapter 14, continuing the copyist's index to 12 December 1516. Two
entries dated that day record an evening lecture on the *Great Learning for
Rulers* and a related clarification about what it meant for a ruler to be
alone. The first entry records Cho Gwangjo, Han Chung and Yun Hui-in's
discussion of learning, governing principles and daily work. The second
records the Secretariat explaining that solitude meant quiet for study, not
expelling palace attendants; the king affirms the value of study while
stating that decrees also need attention.

The player is still a fictional copyist and does not join the lecture. The
historical route keeps the speakers and the king's qualification distinct.
Only the dramatic route can add the copyist's invented question about quiet
study in an active court, and the ending marks it as absent from the entries.
English text is credited as a game paraphrase of the Korean translation.

## Sources reviewed

- [Annals of King Jungjong, year 11, twelfth lunar month, day 12, item 3
  (1516)](https://sillok.history.go.kr/id/kka_11112012_003), National Institute
  of Korean History. Records the evening lecture and the officials'
  discussion.
- [Annals of King Jungjong, year 11, twelfth lunar month, day 12, item 4
  (1516)](https://sillok.history.go.kr/id/kka_11112012_004), National Institute
  of Korean History. Records the clarification about quiet study, the
  secretary's warning about public business, and the king's final statement
  that decrees must not be neglected.

Both Korean translations are credited to the Institute for the Translation
of Korean Classics. The playable English text is a paraphrase prepared for
this game, not a quoted or official English translation.

## Verification

- `npm run validate:content` passed, including both routes and every reachable
  state for chapter 14.
- `npm test` passed: 103 tests across 18 files. The new tests cover both
  direct source links, the recorded qualification, all authored aliases in
  reachable states, and the dramatic-only question.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`
  and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5193/ npm run test:browser` passed. The mobile
  flow opened both primary-source links, followed the typed historical route
  and reached the ending without page errors. The same run passed the full
  existing responsive, storage-recovery, reduced-motion, accessibility and
  export flows.
- Inspected captures at 390×844:
  `gameplay/20261212T195435Z-solomonxi-study-among-daily-affairs-title-mobile-390x844.png`
  and
  `gameplay/20261212T195437Z-solomonxi-study-among-daily-affairs-opening-mobile-390x844.png`.
  Both manifests identify application revision
  `05a15d6437e032796583c04f8f885eee81eaf71c`; application files matched that
  revision. The opening manifest notes two pending evidence files, the title
  capture and its manifest.

## Self-review

The two entries are dated the same day, and the chapter presents them as
separate but related records without asserting a precise interval or an
unrecorded causal link. It retains the differing speakers' attributed
positions and the king's qualification that public decrees remain important.
The fictional question is excluded from the historical route. The sources
record a lecture and a response, not the copyist's participation, questions or
interpretation.
