# Chapter 17: The King's Account

## Scope

Added a playable 1519 chapter connecting the officials' appeal over a proposed severe penalty with Jungjong's retrospective proclamation. The authored choices distinguish a proposed legal basis from an enacted sentence, attribute the proclamation to the king, and leave a clearly labelled fictional margin available only on the dramatic route. The pre-play note identifies imprisonment, execution and exile without graphic detail. Source text is attributed as an English paraphrase and links directly to both dated entries in the Annals of King Jungjong.

The chapter content was checked against the National Institute of Korean History's entries for [16 November 1519, item 11](https://sillok.history.go.kr/id/kka_11411016_011) and [27 December 1519, item 1](https://sillok.history.go.kr/id/kka_11412027_001). The first records the officials' objection and Cho Gwangjo's prison memorial; its grave penalty is a proposal discussed in the proceedings, not a sentence established by that entry. The latter is Jungjong's own retrospective explanation and self-reproach, not an independent or complete verdict.

## Verification

- `npm run format:check` passed.
- `npm run validate:content` passed with the new seventeenth chapter.
- `npm test -- --reporter=dot` passed: 115 tests across 21 files, including graph reachability and all authored aliases on both routes.
- `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser` initially failed because the route assertion expected a date string absent from the chapter summary. The assertion was changed to match the authored summary. The next run reached the ending but a second selector expected a phrase not present in the authored text. That selector was corrected to the chapter wording. The complete rerun passed, including the new historical and dramatic routes and all existing browser flows.

## Visual evidence

Three 390×844 phone captures show the title/content note and route selection, the citations and fictionalisation note, and the first typed historical exchange. They were visually inspected. Their manifests identify base code revision `fdf9176aef184e28e1f39bad21dd7fc05f87ebf5` with uncommitted chapter application files present at capture time. The exact files are:

- `gameplay/20261212T202202Z-solomonxi-the-kings-account-title-phone-390x844.png`
- `gameplay/20261212T202202Z-solomonxi-the-kings-account-sources-phone-390x844.png`
- `gameplay/20261212T202202Z-solomonxi-the-kings-account-opening-phone-390x844.png`
