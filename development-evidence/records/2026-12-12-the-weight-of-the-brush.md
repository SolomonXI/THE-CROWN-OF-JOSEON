# The Weight of the Brush

## Scope

Added chapter 11 to continue the fictional copyist's story from the 1508
attendance instruction to a 1514 order about historian selection. Jungjong
directed the Ministry of Personnel to select historians of talent and
character, describing record-writing as a weighty duty. The cited entry names
no one selected in response and does not explain how character was judged.
The fictional copyist, conversation and dramatic-only margin remain clearly
separate from the record.

The historical route preserves the stated standard and leaves any appointment
unnamed. A second historical choice cross-references a neighbouring instruction
without merging the entries. Only the dramatic route permits an imagined margin
questioning how character could be judged. The follow-up question and its
ending both identify that question as invented.

## Source reviewed

- [Annals of King Jungjong, year 9, eleventh lunar month, day 16, item 5
  (1514)](https://sillok.history.go.kr/id/kka_10911016_005), National Institute
  of Korean History; Korean translation by the Institute for the Translation
  of Korean Classics. This item includes multiple orders. The relevant passage
  describes historians' writing duty as weighty and orders the Ministry of
  Personnel to select people of talent and character. It does not name a
  historian selected in response or define a method for evaluating character.

## Verification

- `npm run validate:content` passed for all authored chapters and routes.
- `npm test` passed: 91 tests across 15 files, including the complete new
  chapter's aliases, stat effects, route restrictions, and both ending paths.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`
  and `git diff --check` passed.
- The full
  `APP_URL=http://127.0.0.1:5191/ npm run test:browser` flow passed, including
  mobile selection, typed choice, and the sourced ending for both the 1508 and
  1514 chapters. The 1508 addition initially left old picker-count assertions;
  they were updated and the full flow passed on rerun.
- Inspected the 390×844 opening capture
  `gameplay/20261212T192713Z-solomonxi-weight-of-the-brush-opening-mobile-390x844.png`.
  It shows chapter 11, the historiographer portrait, the documented selection
  standard, the player's typed choice, and the follow-up question in the phone
  layout. Its manifest identifies application commit
  `923c0932fd0112277a56a2167d2552026fb6e64a`; application files match that
  revision, with two earlier evidence files pending at capture time.

## Self-review

The chapter stays within the source's limits: an order to select according to
talent and character does not establish an appointment or explain assessment.
The route gating prevents the invented character-assessment question from
appearing on the historical route. The historical choice about neighbouring
education content links the context without claiming both orders are one event.
This is one entry and a later instruction, not a complete history of historian
selection or daily record-keeping.
