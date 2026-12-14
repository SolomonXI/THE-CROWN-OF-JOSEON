# A Winter Without Ice

The 42nd chapter follows two entries dated 14 December 1521. One records the three chief councillors' interpretation of unusual winter weather as a heavenly rebuke, their resignation request and Jungjong's reply. A separate entry records a letter to provincial governors asking them to examine criminal judgments and local grievances. The story attributes the historical cosmology to the court, distinguishes the debate from the separate letter and stops before any unrecorded inquiry result.

The primary sources are the [14 December entry, item 1](https://sillok.history.go.kr/id/kka_11612014_001) and [item 4](https://sillok.history.go.kr/id/kka_11612014_004), published by the National Institute of Korean History and translated by the Institute for the Translation of Korean Classics. Both official translated pages were fetched and read directly. The first records warm weather out of season, yellow haze and the river not freezing, the councillors' interpretation, Jungjong's refusal to assign blame to them alone and the court's agreed response. The fourth records the separate instruction to provincial governors. The chapter explicitly distinguishes that cosmology from modern scientific evidence.

## Verification

- `npm test`: passed, 211 tests across 44 files.
- `npm run validate:content`: passed; both chapter routes validate with six reachable states each.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:54032/ npm run test:browser`: passed, including mobile selection, the pre-play cosmology note, both exact source links, a full historical route and the limit on claims about the inquiry's outcome; no page errors.
- The [mobile title capture](../gameplay/20261213T041235Z-solomonxi-2021-winter-without-ice-title-390x844.png) and [mobile sources dialog](../gameplay/20261213T041236Z-solomonxi-2021-winter-without-ice-sources-390x844.png) were inspected. The sources dialog uses its own scroll panel; the browser flow verified that both source links are present.

## Self-review

The chapter attributes the explanation of weather to the councillors and never presents it as modern evidence of political causation. It distinguishes their proposal, Jungjong's reply and the separate provincial letter. The ending records only the instructions and leaves the inquiries' findings open. All aliases resolve to the authored choices on both routes.
