# A Place in the College

## Scope

Added chapter 13, continuing the fictional copyist's index to 29 August 1515.
The cited Annals entry lists appointments for Kim Anguk, Cho Bang-eon and Cho
Gwangjo, then gives a historian's separate comments on Kim and Cho Bang-eon.
The scene asks the player to keep each official with the office named in the
appointment line and to avoid extending comments to a person they do not
discuss. A dramatic-only branch lets the invented copyist wonder whether
neighbouring lines are connected, while its ending states that the source
does not make that connection.

The copyist and questions are explicitly fictional. The chapter does not
claim that the attached comments motivated any appointment. The English text
is credited as a game paraphrase of the Korean translation.

## Source reviewed

- [Annals of King Jungjong, year 10, eighth lunar month, day 29, item 2
  (1515)](https://sillok.history.go.kr/id/kka_11008029_002), National Institute
  of Korean History. The Korean translation is credited to the Institute for
  the Translation of Korean Classics. The entry records the three
  appointments and then separately comments on Kim Anguk and Cho Bang-eon.

## Verification

- `npm run validate:content` passed, including both routes and all reachable
  states for chapter 13.
- `npm test` passed: 99 tests across 17 files. The new tests cover the exact
  source, date and attribution, every authored alias in reachable states, and
  the dramatic-only question about juxtaposition.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build`
  and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5192/ npm run test:browser` passed. The mobile
  flow selected the chapter, opened its direct primary-source citation, made
  both historical choices by typed text, and reached the attributed ending
  without page errors. The existing multi-viewport dialogue, recovery,
  reduced-motion, accessibility and export flows passed in the same run.
- Inspected captures at 390×844:
  `gameplay/20261212T194802Z-solomonxi-a-place-in-the-college-title-mobile-390x844.png`
  and
  `gameplay/20261212T194804Z-solomonxi-a-place-in-the-college-opening-mobile-390x844.png`.
  Their manifests identify application revision
  `8c63f7d0edd24626c03bcb89bac9f4e979a017c9`; application files matched that
  revision. The opening manifest also notes two pending evidence files, which
  are the preceding title capture and its manifest.

## Self-review

The chapter follows the source's order and does not misattribute the
historiographical comments to the appointment line or to Cho Gwangjo. Its
historical route can only preserve what the entry states. The speculative
connection between adjacent lines is available only as marked drama and is
explicitly rejected as a source claim in the ending. The entry does not
explain the appointment decisions or establish a causal relationship between
the offices and the comments.
