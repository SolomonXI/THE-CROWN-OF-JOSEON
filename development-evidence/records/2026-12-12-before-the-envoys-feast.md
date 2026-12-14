# Before the Envoy's Feast

## Feature slice

Added chapter 29 after the April 1521 reports. On the 25th day of the fifth lunar month, Hongmungwan vice chief Yoon Eunp'il reports that the dispute between the Joseon court and Ming envoy over an imperial edict remains unresolved after more than ten days. He cites a later testament concerning the release of selected women and advises submitting the difficulty to the new emperor. Jungjong agrees that difficult orders should be explained and referred for a reply, then sends the matter back for further deliberation.

The chapter makes clear that this is a debate and recommendation, not a recorded outcome. The pre-play note names the coercive demand without treating it as spectacle. The historical route ends at Jungjong's recorded direction; its fictional copyist only organises the entry and cannot change or complete the diplomatic record.

The first completed-route phone capture exposed a cut-off fragment from the previous reply above the ending. The responsive transcript now leaves enough scroll room to place the complete ending reply at the top, and the "Latest exchange" control follows whether that reply is actually visible. This behaviour is limited to portrait phones; short-landscape scrolling continues to use the existing bottom-of-transcript rule.

## Primary source

- [Annals of King Jungjong, year 16, fifth lunar month, day 25, item 2](https://sillok.history.go.kr/id/kka_11605025_002): Yoon Eunp'il's account of the unresolved dispute, his argument from the testament, his proposed memorial, Jungjong's response, and the direction to reconsider the matter in the State Council.

## Verification

- `npm run validate:content`: passed; authored historical and dramatic routes are reachable.
- `npx vitest run packages/shared/test/before-the-envoys-feast.test.ts --reporter=dot`: 4 tests passed, including all authored aliases, the exact source URL, content-note boundaries and ending at the recorded referral.
- `npm test -- --reporter=dot`: 164 tests passed across 33 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:5198/ npm run test:browser`: passed. It exercised the exact primary source, warning note, phone-sized historical route, cleanly aligned ending reply at 280×480, 320×568 and 390×844, and hidden latest-exchange control; no page errors were reported.

## Inspected captures

- `../gameplay/20261212T231408Z-solomonxi-before-envoys-feast-title-phone-390x844.png` shows chapter 29's lunar-date summary and content note in the mobile chapter picker.
- `../gameplay/20261212T231433Z-solomonxi-before-envoys-feast-opening-phone-390x844.png` shows the opening exchange legibly in the 390×844 phone layout.
- `../gameplay/20261212T232108Z-solomonxi-before-envoys-feast-ending-phone-390x844.png` shows the complete final reply without a clipped prior line or a misleading "Latest exchange" control.

All three screenshots were visually inspected. Their manifests record the local feature branch and its pre-capture commit; the changes captured here were still uncommitted at capture time.
