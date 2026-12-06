# Imtj13 exact-head checks at e5b9e44, 6 December 2026

Code revision checked: `e5b9e443e96eefd5f326a96e3dba8d5fc6e0d591` (PR #7 head, which merges SolomonXI's PR #6 head `b38471476e6e72ae2262f795547b5f02c651565b`). All results are from my Mac (macOS 13). This record replaces the "Still pending" and failing `test:browser` lines in `2026-12-06-b-local-setup-and-browser-check.md`, which described the earlier head `ee7c8a7`.

## Checks

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm run format:check` | pass |
| `npm run validate:content` | pass, 4 routes (first-encounter historical and drama, technical-encounter historical and drama) |
| `npm test` | pass, 36 of 36 |
| `npm run build` | pass |
| `npm run test:browser` flow (`tools/verify-browser-flow.mjs`) | pass |

## Browser path exercised

I started `npm run dev` (API plus web on `127.0.0.1:5173`) and ran `tools/verify-browser-flow.mjs` and `tools/capture-evidence.mjs` against it, using the installed Google Chrome through a local Playwright channel helper (not committed) that answers only `/favicon.ico` with an empty 204. `npm run evidence:install-browser` does not work on macOS 13. The flow script uses the technical fixture, so this run does not prove the full Yeonsangun episode played in the browser. The captures below do load the Yeonsangun route and one typed message.

## Captures

Both labels read: Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204.

- `../gameplay/20261206T184137Z-imtj13-phone-375x667-play-375x667.png`: the transcript shows the eunuch's opening, my typed line and the fallback reply. The HUD stays clear of the dialogue panel.
- `../gameplay/20261206T184142Z-imtj13-short-landscape-844x390-play-844x390.png`: HUD and speaker header no longer collide (the earlier overlap finding is closed). The panel shows only the latest reply at this height.

## Still open

- The background is still the kitchen. SolomonXI recommends the palace threshold; the next art pass for it is not started.
- A longer Yeonsangun playthrough with hand-off capture is not done.
