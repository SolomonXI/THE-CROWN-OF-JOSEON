# The Silver Must Be Measured

This chapter extends the dated sequence from 14 to 15 December 1521 with one primary entry from the _Annals of King Jungjong_. In the entry, Jungjong connects the observation of two unfrozen shaded streams to his own political reading of court discipline. He then turns to a separate concern: Korea's scarce gold and silver being used in large quantities for Ming envoys, and the possibility that news of this might travel to China. He orders the ministry to consider the matter and avoid excessive use. Secretary Yun Hui-in says the ministers will discuss a rule and report it.

The chapter attributes the weather interpretation to the king, presents no modern causal link between court conduct and weather, and leaves the proposed rule and later spending unresolved because this entry does not record them. It uses an imagined copyist only as the player's framing device.

## Primary source

- _Annals of King Jungjong_, year 16, twelfth lunar month, day 15, item 3 (1521): <https://sillok.history.go.kr/id/kka_11612015_003>
- National Institute of Korean History; Korean translation by the Institute for the Translation of Korean Classics. The entry's translated text and original Chinese were checked in the official browser edition while preparing the chapter on 13 December 2026.

## Verification

- `npm run validate:content` passed; the new episode graph resolves on both routes.
- `npx vitest run packages/shared/test/the-silver-must-be-measured.test.ts` passed (4 tests), including all authored aliases on both routes and the unresolved rule ending.
- `npm test` passed (215 tests across 45 files); typecheck, lint, format check and production build passed.
- The full mobile and desktop `npm run test:browser` flow passed for the new chapter, including catalogue selection, the pre-play note, primary source link, authored inputs and the ending's restraint about the unrecorded rule.

Mobile screenshots at 390 × 844 show the selected chapter and its source panel:

- [`december15-silver-title`](../gameplay/20261213T042421Z-solomonxi-december15-silver-title-390x844.png)
- [`december15-silver-sources`](../gameplay/20261213T042421Z-solomonxi-december15-silver-sources-390x844.png)

The evidence manifests record the preview revision and note that application files were uncommitted during capture; these images document that tested working-tree preview and are not presented as a screenshot of the parent commit alone.
