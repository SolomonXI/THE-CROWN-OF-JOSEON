# A Ring Around the Sun

## Source and narrative boundary

Added a short chapter on the third article for 1 January 1523, following the courtyard meal notice. The National Institute of Korean History's Annals article [kka_11801001_003](https://sillok.history.go.kr/id/kka_11801001_003) is titled `햇무리가 지다` and gives the one-line observation `○日暈。` (a halo appeared around the sun). The source gives no cause, interpretation, or forecast. The chapter therefore keeps the observation narrow, identifies the copyist and marginal question as fiction, and does not treat the halo as an omen.

The new story is sequence 48 in `content/a-ring-around-the-sun.json`. Both routes can end with the observation; the dramatic route can instead leave a clearly fictional, unanswered margin question. Its authored aliases are exercised over all reachable states by the shared-engine test.

## Browser and visual evidence

`development-evidence/gameplay/20261213T084405Z-solomonxi-a-ring-around-the-sun-title-390x844-390x844.png` records the selected chapter on a 390 by 844 mobile viewport. The archive is bounded to its own scroll region, and selecting a chapter moves focus to the visible Begin journey action. The content note, both route descriptions, and the action remain visible together.

`tools/verify-browser-flow.mjs` also covers the exact source link, the content boundary, the dramatic ending, absence of page errors, and the narrow-screen focus/visibility contract at both 390x844 and 280x480. The latter is the smallest supported phone viewport and verifies the action fits without horizontal overflow.

## Checks run

- `npm test` passed: 236 tests across 50 files.
- `npm run typecheck`, `npm run lint`, and `npm run format:check` passed.
- `npm run validate:content` passed for both routes of the new story and the complete authored content set.
- `npm run build` passed.
- `APP_URL=http://127.0.0.1:5173/ npm run test:browser` passed. Its output confirmed the halo-specific mobile chapter flow and all existing chapter, responsive, save, interruption, accessibility, and recovery flows.
- Initial manual browser verification exposed the archive pushing the primary action below the viewport; the bounded results region and post-selection focus/scroll behaviour address that defect. The mobile screenshot was reviewed visually.
