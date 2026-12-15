# Free-text interaction and browser fix

**Date:** 15 December 2026
**Code revision:** [`1ec3cbe`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/commit/1ec3cbe825fd3607f512c0a98fbec1a9ecb1b5ce)
**Repository:** [SolomonXI/THE-CROWN-OF-JOSEON](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON)
**Pull request:** [#33, Guide newcomers through free-text questions](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/pull/33)

## What changed

The conversation engine now answers the words the player types with a short, scene-aware response. An absurd line such as `KFC` is treated as unfamiliar speech in the court, not as a special case and not as an action. Unsupported text leaves the story, character standing and recorded decisions unchanged. Greetings, nerves, confusion, humour, apologies and objections receive distinct deterministic replies. Questions about the current scene can receive an answer grounded in the chapter's cited historical notes; otherwise the game says what the sources do not establish instead of inventing a fact.

The opening question parser now returns the current interrogative sentence, not a long stretch of preceding narration. The “chest” clue is resolved to the wooden plaque only when both the active scene and the cited source support that connection. Unknown replies are kept concise so a typed message and its answer remain visible on small screens. The authored question bank currently contains **232 phrases**. Players still type their own replies; the game does not show a list of dialogue choices.

No composer code change was needed. The browser flow showed that Enter submitted the message, but the old generic response made the interaction feel unresponsive. The existing image assets also loaded in the browser and appear in the final captures.

## Failures found and retested

1. **Old live response:** the first screenshot showed a generic response to “Who are you?”. The API process was running an older shared-engine build; it does not hot-reload this source. Restarting it loaded the edited engine. The first-run screenshot is retained as a failure exhibit, not presented as the final experience.
2. **Narrow-screen clipping:** browser checks found long fallback replies could scroll the player's own line partly out of view at 280 px and at the largest reading size. The replies were shortened, then checked again at phone, tablet, landscape and desktop viewports.
3. **Brittle browser expectations:** the browser script still looked for superseded reply wording and counted only character lines even when a guide answer was the newest response. Assertions now wait for the next assistant line and check the visible exchange and unchanged state rather than depending on retired copy.

## Verified results

- `npm test`: **53 files, 470 tests passed**.
- `npm run test:browser`: **passed, exit code 0**. It exercises Enter submission, typed-only dialogue, the 240-character input, clarification without progression, source answers, character hand-offs, and fit at 280 × 480, 360 × 640, 390 × 844, 375 × 667, 768 × 1024, 667 × 375, 844 × 390 and 1440 × 900.
- `npm run typecheck`, `npm run lint`, `npm run build`, the Prettier check for the changed source and test files, and `npm run validate:content`: **passed**. The content validator checked 102 episode-route combinations.
- The final phone captures show the palace portrait and scene art loaded, a contextual answer to “Who are you?”, a cited wooden-plaque answer, an empathetic response to “I am nervous”, and a court-aware response to the absurd `KFC` example.

## Evidence images

- [First live run, old generic answer](../assets/2026-12-15-before-restart-live-response.png)
- [Absurd off-topic text](../gameplay/20261215T042215Z-solomonxi-kfc-absurd-final-390x844.png), [manifest](../gameplay/20261215T042215Z-solomonxi-kfc-absurd-final-390x844.json)
- [“Who are you?”](../gameplay/20261215T042218Z-solomonxi-who-are-you-final-390x844.png), [manifest](../gameplay/20261215T042218Z-solomonxi-who-are-you-final-390x844.json)
- [Chest clue and cited answer](../gameplay/20261215T042220Z-solomonxi-chest-question-final-390x844.png), [manifest](../gameplay/20261215T042220Z-solomonxi-chest-question-final-390x844.json)
- [Nervous player response](../gameplay/20261215T042222Z-solomonxi-nervous-player-final-390x844.png), [manifest](../gameplay/20261215T042222Z-solomonxi-nervous-player-final-390x844.json)

## Remaining boundary

This remains a deterministic, offline conversation engine, not a general-purpose language model. It recognises authored action phrases and a broad set of questions and social statements. When it cannot safely infer intent, it acknowledges unfamiliar wording, offers a way to clarify or ask for context, and does not move the story. This avoids pretending that every possible sentence has been understood.
