# A Mission Not Sent, 1518

I added chapter 16, following the two entries dated 17 August 1518 in the *Annals of King Jungjong*. The first records Cho Gwangjo warning about a surprise capture when there was no current border disturbance, Yu Damnyeon urging the court to heed frontier expertise, and the king's order for further consultation. The second records the censors' memorial and the king's decision not to send Yi Jibang. The earlier raid is described only as a claim in the censors' memorial, not as a separately verified event.

The chapter gives the copyist a narrow role: indexing the distinction between deliberation and the later decision. Its historical route links those entries without inventing what happened between them. Its dramatic route may add a fictional question about that gap, clearly marked as the copyist's imagined margin. The pre-play content note discloses the proposed capture and risk of border conflict.

Sources:

- [Annals of King Jungjong, year 13, eighth lunar month, day 17, item 1](https://sillok.history.go.kr/id/kka_11308017_001)
- [Annals of King Jungjong, year 13, eighth lunar month, day 17, item 2](https://sillok.history.go.kr/id/kka_11308017_002)

Validation on the authored working tree:

- `npm test -- --reporter=dot`: 111 tests passed across 20 files.
- `npm run validate:content`: passed for all 16 chapters and both routes.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` and `git diff --check`: passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser`: passed, including phone selection, the pre-play content note, both direct source links, the typed historical route and the proposed-versus-decided distinction.
- An initial browser-flow attempt clicked the source button after starting the story while its scene was transitioning; Playwright timed out on the replacing control. I moved source verification to the pre-play chapter preview, matching the established source-panel flow, then reran the complete browser suite successfully.

Visual evidence at 390x844:

- `gameplay/20261212T200931Z-solomonxi-a-mission-not-sent-title-phone-390x844.png` shows chapter 16 selected, the full content note and its route choices. The selected title remains visible in the long chapter list and the start action is reachable at the bottom of the viewport.
- `gameplay/20261212T200931Z-solomonxi-a-mission-not-sent-sources-phone-390x844.png` shows the dated historical framing, limits on fictionalisation and the source panel. The panel is scrollable; the second citation continues below the captured viewport.
- `gameplay/20261212T201138Z-solomonxi-a-mission-not-sent-opening-phone-390x844.png` shows the typed historical route and second-entry decision. I inspected the image and noticed a faint strip of earlier transcript text behind the speaker header during this long exchange; the browser geometry assertions pass, but this visual detail remains worth a separate look before treating narrow-phone transcript rendering as fully settled.

The screenshot manifests were captured from a local preview while the chapter was in the working tree. They record the preceding commit `fb6a343023ee793aa3f5819d0fcc0ef2c759f0d7` and mark application files as modified, so they are evidence of the local candidate, not a clean-commit capture.
