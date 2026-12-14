# Continuing the story from its ending

The chapter ending now offers **Next chapter: [title]** when a later authored chapter exists. Choosing it returns to the chapter picker with the next chapter selected, then lets the player begin it on the same route. The current chapter's completed save remains intact, and it is not presented as a save for the next chapter. The final authored chapter has no next-chapter action. Replay and return-to-picker remain available.

The new action shares the ending navigation area with the existing return action. I checked the composition at 844×390 and 667×375; a first browser pass exposed roughly 1.2 CSS pixels of clipping in the shorter landscape view. Reducing the transcript's short-landscape maximum height from 120px to 108px brought both ending actions inside the viewport without changing the larger layout.

## Verification

On implementation revision `f0402e5e2c462e5c294ecb1ada31d8a801a16537`:

- `npm run format:check`, `npm run typecheck`, `npm run lint`, `git diff --check`, `npm test` (70 tests across 10 files), `npm run validate:content`, and `npm run build` passed.
- `APP_URL=http://127.0.0.1:5198/ npm run test:browser` passed the complete browser flow. New assertions cover next-chapter availability and selection, route preservation, old-save isolation, returning to the previous story, no successor after the final chapter, and the next action's viewport bounds at 844×390 and 667×375.
- The browser check first failed on the 667×375 clipping described above. After the height adjustment, the complete browser flow passed.
- Local verification used Node 26.7.0 while the repository pins 26.14.0. The local version mismatch remains an environment limitation.

The inspected 667×375 ending screenshot is `gameplay/20261212T151252Z-solomonxi-chapter-progression-short-landscape-667x375.png`; its capture manifest is `gameplay/20261212T151252Z-solomonxi-chapter-progression-short-landscape-667x375.json`. The manifest records application revision `f0402e5e2c462e5c294ecb1ada31d8a801a16537`. I visually checked that Replay, Next chapter and Return to chapter selection fit within the captured viewport.

## Self-review

I reviewed the exact implementation diff and confirmed that the next chapter is chosen by authored sequence, stays on the selected route, and does not overwrite the completed chapter's save. The final chapter has no successor. The test checks both short-landscape geometry and the progression state. The feature is a candidate for the existing pull request and remains unmerged.
