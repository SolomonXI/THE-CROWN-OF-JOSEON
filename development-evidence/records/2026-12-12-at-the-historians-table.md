# An Order to Attend

## Scope

Added a tenth playable chapter, `An Order to Attend`, to continue the
copyist's story with a narrow, verifiable source from 1508. The Jungjong
Annals record an order that historians attend banquets given to officials of
the Royal Lectures. The source does not confirm that a banquet took place or
explain the reason for the order, so the chapter states those limits in its
summary, dramatization, help text and endings. The apprentice and dramatic
margin remain explicitly fictional.

The historical route ends by preserving the order without asserting an event.
The dramatic route can add an imagined witness question only after the player
chooses to cross-reference the lecture setting. Added validation for both
routes and all authored aliases, a route-gating regression test, and a full
browser path through chapter selection and the historical ending.

## Source reviewed

- [Annals of King Jungjong, year 3, second lunar month, day 28, item 4
  (1508)](https://sillok.history.go.kr/id/kka_10302028_004), National Institute
  of Korean History and Korean translation by the Institute for the
  Translation of Korean Classics. The entry's translation states that
  historians are also to attend when a banquet is given to officials of the
  Royal Lectures. It does not say that a banquet happened on that date.

## Verification

- `npm run validate:content` passed for all authored chapters and routes.
- `npm test` passed: 87 tests across 14 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run
  build` passed.
- Full `APP_URL=http://127.0.0.1:5191/ npm run test:browser` passed, including
  the nine-chapter picker, mobile selection, typed opening action and historical
  ending. The first run exposed two stale chapter-count expectations after the
  addition; updated them to nine chapters and eighteen possible route journeys
  and reran the full flow successfully. Vite also declined a second dev server
  while another project server held its lock; the isolated preview was started
  with `--bypass-lock` and passed without touching the other process.
- Captured and inspected the chapter picker and opening exchange at 390×844:
  `gameplay/20261212T192711Z-solomonxi-order-to-attend-title-mobile-390x844.png`
  and `gameplay/20261212T192915Z-solomonxi-order-to-attend-opening-mobile-390x844.png`.
  Both identify application commit `923c0932fd0112277a56a2167d2552026fb6e64a`;
  the title capture has a clean tree and the opening capture has only earlier
  evidence files pending, with application files still matching the commit.
  Earlier captures at `74740f5` show the provisional title and are retained as
  history, not as the final title evidence. Two later capture attempts also
  exposed operator mistakes: one used the default preview at port 5173 instead
  of the isolated 5191 server, and one supplied prose not authored as a choice
  alias. The final capture explicitly selects port 5191 and uses a listed
  alias; its visible reply and next speaker confirm the intended transition.

## Self-review

The source is a single conditional instruction, not a record of a banquet.
The final title, `An Order to Attend`, describes the source's actual scope.
Player choices
only shape the fictional index; they do not add historical participants,
dialogue, or motives. The dramatic-only ending repeats the distinction between
the invented question and the documented order. This focused chapter adds
historical texture, but it does not by itself establish the actual attendance
practice beyond the one cited instruction.
