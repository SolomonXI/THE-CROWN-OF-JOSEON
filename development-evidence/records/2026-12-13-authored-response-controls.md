# Authored response controls

The dialogue now offers the chapter's authored actions as direct buttons. A selection posts its stable `choiceId` to the deterministic turn API and appears in the transcript under the same authored label. The free-text composer remains available for players who want to phrase their own action. A saved draft is cleared only after a direct choice succeeds and only if it is still the same draft.

The response disclosure opens by default when the dialogue panel has room. It starts collapsed on viewports up to 700px high, and is hidden on landscape screens up to 400px high so the latest exchange and composer remain readable. Free-text play remains available in those compact layouts. The help panel now explains both ways to play.

## Verification

- `APP_URL=http://127.0.0.1:53432/ node tools/verify-browser-flow.mjs` passed the complete browser flow. It checks the direct-choice request has `choiceId: "keep_the_matters_distinct"` and no `text`, the transcript label, the short-height disclosure behaviour, and conversation geometry at phone, short-phone, tablet, short-landscape, narrow-landscape and desktop sizes.
- `npm test`: 179 tests passed across 36 files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build`, and `git diff --check` passed.
- The 390x844 mobile capture is paired with [the evidence JSON](../gameplay/20261213T005508Z-solomonxi-authored-responses-390x844.json).

## Iteration notes

The first browser run showed that expanded choices squeezed the latest exchange on a 280x480 screen. After collapsing the list, short-landscape and 375x667 checks found further composer overflow. The final layout yields the choices' space on short screens and hides the disclosure only on very short landscape screens. The final full browser flow passed with those adjustments.
