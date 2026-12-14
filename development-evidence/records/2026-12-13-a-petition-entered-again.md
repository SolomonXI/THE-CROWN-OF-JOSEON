# A Petition Entered Again

This 41st chapter follows two consecutive entries in the Annals of King Jungjong. On 12 December 1521, the Censors and the Office of the Inspector-General raised matters concerning six named officials, and Jungjong did not grant the requests. The following day, another entry names three of those officials and records another refusal. The chapter makes the silence in these short entries part of its subject: it does not invent the allegations or read the king's refusal as a verdict.

The primary sources are the [12 December entry, item 3](https://sillok.history.go.kr/id/kka_11612012_003) and the [13 December entry, item 2](https://sillok.history.go.kr/id/kka_11612013_002), published by the National Institute of Korean History and translated by the Institute for the Translation of Korean Classics. Both pages were fetched and read directly from the official site. The chapter's summaries follow their translated text and note that neither brief entry gives the allegations or the reasons for refusal.

## Verification

- `npm test`: passed, 207 tests across 43 files.
- `npm run validate:content`: passed; both routes of the chapter validate with six reachable states each.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:54032/ npm run test:browser`: passed, including the new mobile selection, both exact source links, complete historical route and ending boundary; no page errors.
- The [mobile title capture](../gameplay/20261213T040652Z-solomonxi-2021-repeated-petition-title-390x844.png), [mobile source dialog](../gameplay/20261213T040654Z-solomonxi-2021-repeated-petition-sources-390x844.png), and [tall source dialog](../gameplay/20261213T040716Z-solomonxi-2021-repeated-petition-sources-tall-390x1200.png) were inspected. The source dialog scrolls within its own panel; the browser flow verified that both citation links are present in the panel.
- The first evidence-capture attempt omitted its explicit `--url` and hit the pre-existing default preview on port 5173, whose catalogue did not contain the new chapter. The failed attempt is preserved in its manifest and screenshot. Re-running with the isolated preview at port 54032 captured the three inspected screenshots above. No unrelated server was stopped.

## Self-review

The December 12 article names two offices and six officials, while the December 13 article names three officials. The entry text reports that the requests were not granted but does not give the allegations or reasons. Story dialogue, choices, help copy and endings retain those limits; the choice system changes only the fictional register's attribution and distinction. All authored aliases resolve deterministically on both routes.
