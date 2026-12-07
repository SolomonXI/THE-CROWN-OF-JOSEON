# A's scene-backdrop validation, 6 December 2026

I added `findNodesWithoutBackground` and wired it into `npm run validate:content`. Every authored node must now either declare a local background or inherit one from its episode. This catches scenes that would silently use the web app's generic `palace-kitchen.webp` fallback, while allowing a node such as the threshold opening to override an episode's interior image.

I added a unit test for missing art, episode inheritance and a node-level override. On A's current branch, I ran:

- `npm test`: 39 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for the technical encounter on both routes.

I also loaded `content/first-encounter.json` from B's exact PR #7 head `0e973a95007dbc3dd50c425bc1abc95650239e9b` into the same helper. It reports `n02_room`, the post-handoff audience scene, and ten later nodes with no node or episode background. The existing phone capture at 390×844 visually confirms the kitchen image appears behind the king. This check was against B's JSON using A's tested helper; it is not a full test run on the PR #7 tree.

This is an independent validator change on PR #6. I asked B to bring it into PR #7, add a suitable audience-room image as the episode fallback, preserve the threshold image on `n01_door`, and rerun content validation and the browser flow. I have not marked either PR ready to merge.
