# A Meal in the Courtyard

Chapter 47 follows the 1 January 1523 entry that says food was served to elderly people in the palace courtyard. The whole source statement is brief. The chapter preserves the action and place, identifies the imagined copyist and dialogue as fiction, and leaves attendee names, number, ages, menu and occasion unstated. Its dramatic-only ending asks what another record might add without supplying an answer.

## Primary source

- _Annals of King Jungjong_, year 18, first lunar month, day 1, item 1 (1523): <https://sillok.history.go.kr/id/kka_11801001_001>
- National Institute of Korean History; Korean translation by the Institute for the Translation of Korean Classics. I verified the translated text, original and classification on the official page. The translated article states that food was served to elderly people in the palace courtyard; it does not give further particulars.

## Verification

- `npm run validate:content` passed; the new chapter graph reaches the expected historical and dramatic endings.
- The focused unit tests passed (5 tests), including all authored aliases on both routes, the source URL, the historical ending's limits and the dramatic-only unanswered margin.
- `npm test` passed: 232 tests across 49 files. `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5177/ npm run test:browser` passed the full browser flow (exit code 0). Its new 390×844 mobile scenario checks chapter selection, the pre-play source boundary, exact citation link, primary-action visibility, typed choices, bounded ending and browser errors.
- An initial browser run against port 5175 failed because its pre-existing proxy/API served an older seven-chapter catalogue, not this branch's current 47-chapter source. I started a clean API on 33021 and Vite on 5177; the full run then passed. No pre-existing server was stopped or changed.
- `development-evidence/gameplay/20261213T051903Z-solomonxi-january-1523-courtyard-title-390x844.png` exposed that, after selecting a chapter with a longer source note, optional reading preferences pushed the Begin button below the initial phone viewport. I moved reading and backup preferences after the primary action and added a browser assertion for button visibility. The final 390×844 capture is `development-evidence/gameplay/20261213T052017Z-solomonxi-january-1523-courtyard-title-review-390x844.png`; I inspected it and confirmed the chapter note, both routes and full Begin button are visible together.

## Self-review

I checked the chapter's source claims against the dated official entry, the authored graph and aliases against the deterministic engine, and the mobile path against the live browser. The source does not support details about individual attendees or why the meal was held, so none are asserted. The title-screen adjustment moves optional settings below the immediate route action, while keeping them available by scrolling. The feature branch is an unmerged candidate.
