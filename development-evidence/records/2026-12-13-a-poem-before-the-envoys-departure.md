# A Poem Before the Envoy's Departure

This 40th chapter follows the 11 December 1521 entry about the Ming envoy's requested feast and a poem sent to Jungjong by the vice envoy. It adds the court report as a playable, deterministic chapter, a source-scope test, and a mobile browser path. The choices distinguish the reported feast from the poem and keep formal diplomatic praise attributed to the envoy rather than treating it as independently verified private feeling.

The primary source is the [Annals of King Jungjong, year 16, twelfth lunar month, day 11, item 1](https://sillok.history.go.kr/id/kka_11612011_001), published by the National Institute of Korean History. The Institute's translated entry says the officials returned from Byeokje and reported the feast request, then Yun Hui-in reported that the vice envoy gave him a poem for the king. The chapter does not quote or invent dialogue beyond that report, and it does not turn the envoy's compliments into evidence of private feeling.

## Verification

- `npm test`: passed, 203 tests across 42 files.
- `npm run validate:content`: passed; both routes of the new chapter validate with six reachable states each.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:53932/ npm run test:browser`: passed, including mobile selection, exact primary-source link, full historical route, attribution at the ending, and no page errors.
- An initial browser run against port 5173 reached an older API catalog (the chapter selector could not find an existing early chapter). A separate API on port 53931 and Vite preview on port 53932 resolved that environment collision; the full suite then passed. No application change was made for the stale server.
- The [phone title preview](../gameplay/20261213T034943Z-solomonxi-2021-envoy-departure-title-390x844.png) and [source dialog](../gameplay/20261213T034945Z-solomonxi-2021-envoy-departure-sources-390x844.png) were inspected at 390×844. Their [capture manifests](../gameplay/20261213T034943Z-solomonxi-2021-envoy-departure-title-390x844.json) and [source-dialog manifest](../gameplay/20261213T034945Z-solomonxi-2021-envoy-departure-sources-390x844.json) record code revision `64d6965af3f31788be4f228a1f75bb79165b3aa5`; both report that application files match that revision.

## Self-review

The source distinguishes the officials' report from the envoy's own prose. The story presents compliments and regret as attributed translation, not as verified inner thoughts; no later consequence is inferred. Both authored choices on both routes resolve to the expected deterministic state, and the browser flow opens and returns from the primary-source dialog before completing the story.
