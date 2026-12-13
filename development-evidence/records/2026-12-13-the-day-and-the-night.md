# The Day and the Night

## Change

Added public chapter 37, based on two entries in the Annals for 11 November 1521. The first records Jungjong's instruction to Kim An-ro to pass on guidance about a princess's future household role to his son, who was to marry Princess Hyo Hye. The second, separate item records an earthquake in the capital that night. The source says nothing about damage, cause or response and does not link the events. The chapter attributes the historical gendered advice, does not claim it reached the princess, and keeps the entries separate in both routes.

Primary sources:

- [Annals of King Jungjong, year 16, eleventh lunar month, day 11, item 1](https://sillok.history.go.kr/id/kka_11611011_001)
- [Annals of King Jungjong, year 16, eleventh lunar month, day 11, item 3](https://sillok.history.go.kr/id/kka_11611011_003)

## Verification

- `npm test`: 191 tests passed across 39 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, and `git diff --check` passed.
- The first full browser run passed the new chapter flow but caught the catalogue's expected ID list ending at chapter 36. I added chapter 37 to that explicit list and reran the full browser flow successfully. The rerun covered the new mobile route, exact source links and content note, then the rest of the catalogue and browser regression flows.
- Phone captures and manifests will be recorded after the exact application commit is captured.

## Self-review

The short earthquake entry could invite an invented description or a causal connection to the earlier instruction. Neither appears in the sources, so both routes explicitly preserve the chronological and evidentiary boundary. The chapter's note also makes clear that the marriage advice reflects the source's gendered expectations rather than the game's endorsement, and that the source does not record the princess's response.
