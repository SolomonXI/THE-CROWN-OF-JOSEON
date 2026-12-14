# Chapter search

**Date:** 13 December 2026
**Branch:** `solo/title-screen-play-guide-20261212`
**Starting revision:** `17c3cc7afb5f26e5ff44f9e9a492bc51a5d582f2`

The title screen now filters the chapter picker by chapter title or historical summary, including dates. The live result count, no-results message, and clear control make filtering understandable and reversible. Filtering does not silently change the selected chapter; a note identifies the retained selection when it is outside the results. Campaign numbers remain in their original order. The README now reports 34 public chapters, matching the live episode endpoint rather than the 35 JSON files that include the technical test fixture.

## Browser evidence

At 390 × 844, searching `27 September` returns the single chapter **Two Questions Before Court**, keeps its campaign number, and shows the chapter summary and content note. The result was selected before capturing the screenshot:

![Chapter finder filtered to the 27 September 1521 entry](../gameplay/20261213T011033Z-solomonxi-chapter-search-390x844.png)

The browser flow also verifies year search against a historical summary, the live match count, the retained selection note, the no-results state, clearing the query, and search control fit at 280 × 480.

## Checks

- `APP_URL=http://127.0.0.1:53432/ npm run test:browser` — passed on the branch preview, including the full existing browser suite.
- `npm run typecheck` — passed.
- `npm test` — passed, 179 tests across 36 files.
- `npm run lint` — passed.
- `npm run format:check` — passed.
- `npm run validate:content` — passed.
- `npm run build` — passed.
- `git diff --check` — passed.
- Screenshot visually inspected at 390 × 844.

## Verification notes

The first browser invocation used the default port 5173, where a different local preview exposed only two chapters; its existing selection-persistence check therefore timed out. Rerunning against this branch's port 53432 removed that environment mismatch. Subsequent runs caught and corrected the expected campaign index and selected-title assertions in the new search test. The full browser suite then passed. A later viewport-inset assertion exposed that its own preceding scroll was retained between viewport sizes; the test now resets page and shell scroll position before measuring the inset. The final full run passed with that deterministic reset.
