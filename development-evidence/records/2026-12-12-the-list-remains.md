# Chapter 18: The List Remains

## Scope

Added a playable January 1520 chapter that continues the court debate after the 1519 purge. On 10 January, officials ask Jungjong to cancel the previous year's special-examination list, and he refuses; the entry also records disagreement over the exam claims and whether punishment has swept too widely. On 19 January, the Annals preserve the outline of a memorial by Nam Se-jun and others, which makes a sweeping indictment of Cho Gwangjo's circle and also attributes part of the crisis to the king's rapid appointments. The scenes keep each position attached to its speaker or document. The historical route ends with the arguments attributed; a clearly fictional margin about what a list can establish is available only on the dramatic route.

The chapter was checked against the National Institute of Korean History's [10 January 1520 entry](https://sillok.history.go.kr/id/kka_11501010_001) and [19 January 1520 entry](https://sillok.history.go.kr/id/kka_11501019_002). The cited site provides Korean translations by the Institute for the Translation of Korean Classics. The game's text is an English paraphrase. The memorial's accusations are not presented as independently established facts, and the chapter does not imply that the 10 January refusal settles the allegations about the examination.

## Verification

- `npm run validate:content` passed for every authored chapter and both routes; chapter 18 has five reachable historical states and seven dramatic states, with the extra dramatic ending route-gated.
- `npm test -- --reporter=dot` passed: 119 tests across 22 files, including all chapter 18 aliases, graph validation, route-only choice visibility and ending distinction.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser` passed, including selecting the new chapter on a phone viewport, opening its two primary-source references and playing the historical route through the ending.
- The first browser attempt on the already-running port 5173 reached an older API instance and timed out on a chapter that was not in that instance's catalogue. Re-running with this branch's API on 3112 and Vite preview on 5182 showed the new chapter in the catalogue. The first new-chapter source-dialog assertion used the wrong accessible dialog name; correcting it to the rendered “History and sources” name allowed the full browser suite to pass.

## Visual evidence

The following 390×844 captures were inspected. The title capture shows the selected chapter and route controls; the source-note capture shows the historical summary and the explicit fiction boundary; the gameplay capture shows the accepted first choice and the historiographer's dated response. Browser assertions also verify both source links are reachable in the scrollable note.

- `gameplay/20261212T204755Z-solomonxi-the-list-remains-title-phone-390x844-390x844.png`
- `gameplay/20261212T204755Z-solomonxi-the-list-remains-sources-phone-390x844-390x844.png`
- `gameplay/20261212T204835Z-solomonxi-the-list-remains-first-exchange-phone-390x844-390x844.png`

The initial gameplay capture used a phrase that was not an authored choice alias and therefore correctly displayed the game's clarification response. That capture was removed and replaced with the accepted-choice exchange above.
