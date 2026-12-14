# A Question in the Hall: sourced 1504 chapter and pre-play notice

## Scope and source

Added `content/a-question-in-the-hall.json` as chapter 03. Its historical frame follows the entry for Yeonsangun year 10, fourth lunar month, day 9 (1504): Uigeumbu official An Cheo-jik reports about Yi Se-jwa after conveying a royal death sentence; the king asks about Yi's demeanour and consults two royal secretaries. The chapter does not reenact the death or reproduce its method. It puts a clear content note on the chapter-selection screen before the player can begin.

The [primary Annals entry](https://sillok.history.go.kr/id/kja_11004009_006) is the National Institute of Korean History's record with a Korean translation credited to the Institute for the Translation of Korean Classics. The in-game English synopsis and scene text are original paraphrases of that entry, not historical quotations. The junior registrar, the abstract, all scene framing and every player choice are identified as invented. The history panel links directly to the cited item and separates its documented account from the fictional editorial exercise.

## Play and interface

The player prepares a fictional archive abstract in two typed exchanges. The historical route has two concise endings that preserve the fixed historical account. The dramatic route adds a conditional imagined-margin ending, explicitly excluded from the source. The content note is carried by the typed `HistoricalContext` contract, validated by the shared engine, returned through the chapter API, and rendered before play.

The first short-phone visual review, `gameplay/20261212T122632Z-solomonxi-question-in-hall-content-note-short-phone-layout-320x568.png`, showed that the notice and full route descriptions pushed **Begin journey** below the fold. The follow-up keeps the warning, selected chapter and both route names visible, hides only the route sublines and generic route reminder on short portrait screens, and retains the primary action in the viewport. `20261212T123145Z...compact-retest-320x568.png` shows the correction; `...tall-phone-review-390x844.png` and `20261212T123220Z...desktop-review-1440x900.png` show the full premise, warning, route details and action at larger sizes. The initial failure and retests are retained separately in `gameplay/` with their manifests.

After the feature commit, captures at `20261212T123954Z` were made from application revision `09dba746881b5d153b0e0e12cb0a0df1300a3e82` with a clean application tree. The 320×568, 390×844 and 1440×900 screenshots were visually inspected and retained with their manifests.

## Verification

- `npm test`: 56 tests passed across 7 files, including graph reachability and every authored typed alias on both routes, the dramatic-only ending gate, and API propagation of the content note.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build`: passed on the candidate tree.
- `APP_URL=http://127.0.0.1:5176/ npm run test:browser`: passed. The complete flow checks the 320×568 notice and visible start action, source link, both chapter routes and ending, then continues through the existing Yeonsangun routes, recovery, keyboard, resize and reduced-motion regressions.
- Visually inspected the 320×568, 390×844 and 1440×900 title captures listed above.
- One complete browser run timed out while waiting for the dramatic-only ending. A direct isolated Playwright reproduction reached it; the regression now waits for the dramatic route label and threshold before sending the conditional choice. A later run exposed that the test expected the accessible stat label to contain the visually padded value (`03`), while the interface correctly labels it with the numeric value (`3`). The selector was corrected; the complete browser flow then passed.
- An initial graph test tried submitting a route-hidden choice by ID, which the engine correctly rejects. The regression now submits the typed phrase and expects clarification, matching the player's real interface.
- The browser assertion that the game subtitle never collides initially failed after the compact portrait layout intentionally hid that subtitle. The assertion now accepts a hidden subtitle or a visible non-overlapping one; the short-landscape and title-accessibility checks remain in the full browser flow.
- The hosted checks currently observed on PR #22 belong to its previous head `7857ab5`; these new changes still need their own hosted checks after the feature branch is updated.

Local checks used Node.js 26.7.0. The repository specifies 26.14.0, so the local run does not establish the exact requested Node version. Screenshots are local browser captures, not hosted deployment evidence. No independent human or peer review is claimed.
