# Chapter 22: A Case Marked Uncertain

## Scope

Added a December 1520 chapter based on the _Annals of King Jungjong_, year 15, twelfth lunar month, day 15, item 2. During a royal lecture, Go Hyeongsan warns that long peace had weakened attention to military affairs and proposes training younger men for command. He praises Lee Jang-gil's planning but acknowledges the censors' continued criticism and limits his own knowledge. Jungjong says the ministers view the matter as unclear and rejects the censors' request.

The chapter keeps Go's qualified defence, the censors' criticism and the royal ruling in distinct voices. It avoids repeating personal allegations in the source and does not turn rejection of the petition into a verdict on every disputed claim. It also does not invent the outcome of the suggested training. Source: [National Institute of Korean History, translated entry](https://sillok.history.go.kr/id/kka_11512015_002).

## Verification

- `npm run validate:content` passed. Chapter 22 has nine reachable historical states and twelve dramatic states; the copyist's question about missing evidence is available only on the dramatic route.
- The chapter-specific test validates the source and content note, checks every choice alias across reachable states, and confirms the historical ruling and dramatic-only margin.
- `tools/verify-browser-flow.mjs` checks the ordered chapter catalogue, exact source URL and the full historical route at 390×844, including the pre-play content note and the attributed defence and criticism.
- `npm test -- --reporter=dot` passed: 135 tests across 26 files. `npm run typecheck`, `npm run lint`, `npm run format:check` and `npm run build` passed.
- `APP_URL=http://127.0.0.1:5194/ npm run test:browser` passed the full Playwright suite against the local API and Vite preview. It includes chapter 22's source-panel link and the complete historical route on a 390×844 phone viewport.
- Both hosted browser checks on head `86f875e` later timed out waiting for chapter 21's historical ending after its final typed choice. The browser flow now waits for the second choice's narrated response before submitting the last choice in chapters 21, 22 and 23. The full local Playwright suite passed again with these synchronisation points on the chapter 23 head; that push's hosted results are still being checked.
- Three reviewed 390×844 captures show the selected chapter and content note, its dated source note, and the first typed historical exchange. Their manifests identify application commit `85df9b95e8424bb5e0054b29431b2421fec4f213` and confirm the application files match that revision:
  - `gameplay/20261212T213926Z-solomonxi-uncertain-title-phone-390x844.png`
  - `gameplay/20261212T213926Z-solomonxi-uncertain-source-phone-390x844.png`
  - `gameplay/20261212T213926Z-solomonxi-uncertain-opening-phone-390x844.png`

## Self-review

The source includes allegations and personal material not required to explain its military-readiness debate. The playable text preserves the competing positions and petition outcome but leaves the contested conduct and later policy execution unresolved.

## Self-review

The source text gives Go's proposal and qualified defence, the censors' continued criticism, and Jungjong's description of the issue as unclear. The historical branch ends at that ruling; only the dramatic branch adds the copyist's question about other records. Both branches stop short of claiming what happened to Lee Jang-gil or whether the proposed training followed.
