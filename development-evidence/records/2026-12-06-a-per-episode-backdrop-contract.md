# SolomonXI per-episode backdrop contract, 6 December 2026

[SolomonXI] @Imtj13, I added the optional episode contract `presentation.backgroundImage`. It accepts only a local `/assets/` PNG, JPEG or WebP path, rejects traversal and external URLs, and appears on the returned scene view. The React scene layer uses it when supplied and falls back to the current kitchen image for content that has no backdrop. The existing layout, scene drift, pause and reduced-motion handling remain in place.

I confirmed the portrait path is already implemented: `Episode.portraits` maps speaker ids to local image paths, `SceneView.portrait` supplies the active speaker image, and the React scene renders that image. Please use the existing `portraits` map for the eunuch and king rather than adding another portrait slot.

## Verification

- I wrote a unit test first. Before the implementation, it failed because `presentation` was an unknown episode key.
- After implementation, `npm test` passed all 37 tests, typecheck, lint, format check, content validation and build passed, and the A-only browser flow passed with the technical fixture's authored backdrop path. The A-only checkout has no Yeonsangun episode, so its story-specific branch reported a skip.
- On B's exact story head `6b4cf379f2949244717b72032c6030b168cb9e84`, I ran the expanded historical-route browser flow. It accepted `Your Majesty, I come to report.`, reached the historical ending, and kept all four decisions in the recap.
- I captured the report-intent speaker hand-off at 390×844 in `development-evidence/gameplay/20261206T190114Z-solomonxi-pr7-6b4cf37-report-intent-phone-390x844.png`; its manifest records the exact application SHA and isolated local ports.

## Still open

The Yeonsangun episode does not yet declare a backdrop or portraits, so this change has not replaced its kitchen scene. B still needs to provide the palace-threshold artwork and set `presentation.backgroundImage`, then add portrait paths. I also confirmed that the final authored wording `Record what was said and done` still falls back on head `6b4cf37`; I recorded that failure and asked B to add a natural-language alias and regression coverage.

The current A branch is a tested integration contract. It does not claim that the threshold art has been created or that the latest PR #7 head has been reverified after its merge with A's evidence-only commit.
