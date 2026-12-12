# Chapter 17: The King's Account

## Scope

Added a playable 1519 chapter connecting the officials' appeal over a proposed severe penalty with Jungjong's retrospective proclamation. It follows three entries in date order: the November appeal, a 14 December dispute about extending punishment, and the 27 December royal proclamation. Authored choices distinguish a proposed legal basis from an enacted sentence, attribute the arguments to their speakers, and leave a clearly labelled fictional margin available only on the dramatic route. The pre-play note identifies imprisonment, execution and exile without graphic detail. Source text is attributed as an English paraphrase and links directly to all three dated entries in the Annals of King Jungjong.

The chapter content was checked against the National Institute of Korean History's entries for [16 November 1519, item 11](https://sillok.history.go.kr/id/kka_11411016_011), [14 December 1519, item 2](https://sillok.history.go.kr/id/kka_11412014_002) and [27 December 1519, item 1](https://sillok.history.go.kr/id/kka_11412027_001). The November entry records the officials' objection and Cho Gwangjo's prison memorial; its grave penalty is a proposal discussed in the proceedings, not a sentence established by that entry. On 14 December, Yi Hang argues for broader punishment and Jungjong warns against punishing the entire associated group; the game attributes both statements. The December 27 proclamation is Jungjong's own retrospective explanation and self-reproach, not an independent or complete verdict.

## Verification

- `npm run format:check` passed.
- `npm run validate:content` passed with the new seventeenth chapter.
- `npm test -- --reporter=dot` passed: 115 tests across 21 files, including graph reachability and all authored aliases on both routes.
- `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser` passed on the extended chapter, including all three entries on the historical route and the dramatic-only fictional margin after the final proclamation. The first two implementation runs exposed mismatched browser selectors for the authored summary and ending wording; both assertions now match the authored text. The first unit run after adding the 14 December scene also caught an outdated expectation that the dramatic-only choice appeared one scene too early; it was corrected so the fictional margin remains available only at the final entry.

## Visual evidence

The current 390×844 captures show the updated title/content note and route selection, the citations and fictionalisation note, the first typed exchange and the 14 December disagreement. They were visually inspected. Their manifests identify base code revision `e691722ddb48d1bf0a767603a950f62d58760b96` with the expanded chapter application files present in the working tree at capture time. The earlier title/source screenshots from the initial draft remain as historical captures; use the new `three-records` title and `three-sources` source-panel shots to assess the current chapter. The exact current files are:

- `gameplay/20261212T203520Z-solomonxi-the-kings-account-three-records-title-phone-390x844.png`
- `gameplay/20261212T203454Z-solomonxi-the-kings-account-three-sources-phone-390x844.png`
- `gameplay/20261212T203456Z-solomonxi-the-kings-account-december-debate-phone-390x844.png`
- `gameplay/20261212T202202Z-solomonxi-the-kings-account-opening-phone-390x844.png`
