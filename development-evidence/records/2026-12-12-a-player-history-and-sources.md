# Player-facing history and sources

## Change

On code commit `72bdc8a746f2c69775b72a49b9366716ad849547`, episode data can carry a short historical summary, a clear dramatization note and HTTPS citations. The API returns that context with the episode list. The title and pause menus open a scrollable, keyboard-contained source panel; closing it restores focus to the button that opened it. The episode validator rejects malformed, non-HTTPS, credential-bearing and empty source lists. The project README now describes the playable Yeonsangun routes and the available source panel.

The first-encounter episode cites the *Annals of King Yeonsangun* for the four-line wooden warning plaque ordered for palace eunuchs, an Annals entry on the 1498 order concerning Kim Il-son's draft records, and two Academy of Korean Studies encyclopedia entries for Yeonsangun's reign and the 1498 purge. The player-facing copy paraphrases the records and explicitly says that the junior recorder, meeting, audience and dialogue are invented, not historical quotations.

## Self-review and corrections

- The first short-phone capture placed focus on the first citation, which scrolled the panel past its title and summary. Those initial captures remain labelled as diagnostics at `20261212T110547Z` and `20261212T110550Z`. The source dialog now takes initial focus itself, remains at `scrollTop === 0`, and moves focus to its first control when the player tabs. The browser regression verifies the initial position and focus restoration from both title and pause menus.
- The browser test initially matched two Annals links by a shared accessible name. It now selects the exact 1504 record URL. An initial copy assertion also expected different wording from the episode; it now checks the authored dramatization disclosure.
- The source summary and dramatization note are visible at 320×568; the full source list fits the desktop panel at 1440×900. The final screenshots below were visually inspected.

## Verification

On the application tree at `72bdc8a`:

- `npm test`: 47 tests passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- `npm run test:browser`: passed with exit code 0. The browser run checked the source dialog, primary citation URL, focus return, both story routes, reduced-motion and pause behaviour, recovery paths and layouts from 280×480 through 1440×900.
- Local Node was 26.7.0; the repository declares 26.14.0. These are local results only. No hosted checks have been run for this candidate.

Final captures, each with a JSON manifest identifying code revision `72bdc8a` and confirming that application files matched it:

- `gameplay/20261212T111331Z-solomonxi-historical-sources-phone-final-320x568.png` shows the opening source-panel content at a short phone size. The citation list continues below the scrollable panel.
- `gameplay/20261212T111333Z-solomonxi-historical-sources-desktop-final-1440x900.png` shows all four references in the desktop panel.

## Limits

I checked the cited pages and the claims summarised above, but this is not a scholarly review. The original Korean and Classical Chinese phrasing has not been reviewed by a Korean-language historian or translator. The in-game prose is an English paraphrase; the story's dialogue remains invented.
