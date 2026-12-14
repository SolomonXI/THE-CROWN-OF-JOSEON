# Chapter 23: The Arrow and Its Measure

## Scope

Added a January 1521 chapter based on the _Annals of King Jungjong_, year 16, first lunar month, day 16, item 3. Jikjehak Seo Hu presents bows, describes the material limit that prevented the requested 300-geun crossbow from being made at that strength, and reports the range of a new arrow. He says the arrow and a naval cannon are worth trying. Jungjong orders the officials to establish training procedures and directs the Military Equipment Bureau to make the devices.

The historical route records the presentation, attributed measurements and orders but does not claim a later trial or military use. The dramatic route adds only the copyist's fictional question about whether the reported arrow was tested. The chapter does not convert the reported range into a verified result. Source: [National Institute of Korean History, translated entry](https://sillok.history.go.kr/id/kka_11601016_003).

## Verification

- `npm run validate:content` passed. Chapter 23 has nine reachable historical states and twelve dramatic states; asking whether the arrow was tested is limited to the dramatic route.
- The chapter-specific test checks the exact source and source limits, validates every authored alias on both routes, and confirms that the historical ending does not claim later testing.
- `npm test -- --reporter=dot` passed: 139 tests across 27 files. `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5195/ npm run test:browser` passed the complete Playwright suite after adding response waits between the final two typed turns for chapters 21 to 23. It checks the exact source URL and full historical chapter 23 route at 390×844.
- Inspected 390×844 title, source-panel and opening-exchange captures. Their manifests identify application revision `deaf83d57846f5653557e18dfc22d78cecbab145`:
  - `gameplay/20261212T215009Z-solomonxi-arrow-title-mobile-390x844.png`
  - `gameplay/20261212T215009Z-solomonxi-arrow-source-mobile-390x844.png`
  - `gameplay/20261212T215009Z-solomonxi-arrow-opening-mobile-390x844.png`
- Hosted results for this application head will be recorded when GitHub completes verification.

## Self-review

The official entry records Seo Hu's demonstration and claims, and the king's directions, rather than a later field trial. The text attributes the reported range to Seo Hu, treats the royal order as an order, and leaves performance and subsequent use unclaimed. The fiction is restricted to the imagined copyist and their question.
