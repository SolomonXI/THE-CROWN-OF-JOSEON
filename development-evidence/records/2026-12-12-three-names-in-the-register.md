# Three Names in the Register

## Scope

Added chapter 12, continuing the fictional copyist's index into 1515. The
primary entry records Ahn Dang reporting Sungkyunkwan's recommendation of Cho
Gwangjo, Kim Sik and Park Hun. Ahn Dang requests higher appointments so their
conduct can be observed, and Jungjong approves. The same entry includes a
separate historiographical note comparing the three men. The player can index
the sequence of recommendation and ruling, or cross-reference the appended
note without treating it as the cause of the decision.

The historical route preserves the approval and keeps the note's attribution
clear. Only the dramatic route can add an imagined question about how a future
appointment might test a reputation; the entry records no such question or
later assessment. The copyist is not identified in the source, and no dialogue
or scene is presented as a historical quotation.

## Source reviewed

- [Annals of King Jungjong, year 10, sixth lunar month, day 8, item 2
  (1515)](https://sillok.history.go.kr/id/kka_11006008_002), National Institute
  of Korean History. The entry's Korean translation is credited to the
  Institute for the Translation of Korean Classics; the English summary and
  paraphrase are prepared for this game. The translated entry records Ahn
  Dang's statement about the Sungkyunkwan recommendation, his appointment
  request, Jungjong's approval, and a separate historiographical note. It does
  not state that anyone later assessed the men's conduct.

## Verification

- `npm run validate:content` passed for all chapters and routes.
- `npm test` passed: 95 tests across 16 files. The new tests cover the exact
  source, sequence, all authored aliases in reachable states, and the
  dramatic-only reputation question.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`
  and `git diff --check` passed.
- The full `APP_URL=http://127.0.0.1:5191/ npm run test:browser` flow passed,
  including chapter catalogue ordering, the direct source link, the mobile
  typed historical path and ending. The browser emitted the reduced-motion
  notice expected from the test contexts; no page errors were reported for the
  new chapter.
- Inspected the phone title and opening captures at 390×844:
  `gameplay/20261212T193925Z-solomonxi-three-names-register-mobile-title-390x844.png`
  and `gameplay/20261212T193931Z-solomonxi-three-names-register-mobile-opening-390x844.png`.
  Both manifests identify exact application revision
  `35d5a1d8cb4bae172011e1d94c965995a6328e0c`; application files match that
  commit. The opening manifest has two earlier evidence images pending.

## Self-review

The story separates the university's recommendation, Ahn Dang's request and
the king's approval. It does not turn the historiographical note into an
official reason for the order or an account of later conduct. The route gate
keeps the invented reputation question out of the historical route. This
single dated entry does not establish the later careers of the three men or
the broader operation of appointment policy.
