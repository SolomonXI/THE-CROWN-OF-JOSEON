# Chapter completion on the story shelf

At application commit `8e519f6936f65d709f52efe5a99bce9eb44eab0f`, the chapter picker distinguishes an unfinished saved journey from a completed route. Completed routes are labelled `Review ending`, the chapter row identifies completion, and the prior ending can be reopened without replacing its saved decisions. A confirmed replay clears the completion marker. If the server confirms a saved session has expired, its completion marker is removed with the stale save.

Completion markers live in browser storage alongside the existing per-chapter save index. They do not change the API or the story graph. Invalid marker data is ignored. The feature keeps the existing Resume action for unfinished sessions and retains each finished session so the player can review its ending, decision record and journey export.

## Verification

- `npm test`: 75 tests passed across 11 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed after formatting the evidence-capture helper.
- `npm run validate:content`: passed for all seven chapters and both routes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser`: passed, including the complete historical ending, completion badge, reopening the saved ending, replay reset, stale-session cleanup, route-specific saves and journey export.
- `git diff --check`: passed.
- The evidence helper captured [`gameplay/20261212T163637Z-solomonxi-chapter-completion-progress-360x640.png`](../gameplay/20261212T163637Z-solomonxi-chapter-completion-progress-360x640.png) and its manifest on the clean application commit above. I inspected the image: the completed chapter status and review action are visible at 360×640, with no horizontal overflow.

During test development, the first review assertion attempted to find the ending controls while the chapter picker was still open. The flow now activates `Review ending` first. The replay-reset assertion initially checked browser storage before the asynchronous new-session request had completed; it now waits for the authored opening scene before checking that the marker was cleared. Both cases passed in the final full browser run. The browser-flow script takes roughly a minute and was run against an isolated API/Vite preview because other worktrees already held default preview ports. No physical phone was tested.

## Review and branch state

I reviewed exact application commit `8e519f6936f65d709f52efe5a99bce9eb44eab0f`, the matching successful screenshot manifest, and the final test diff. The workspace was clean when the capture was made. This feature branch is stacked on the journey-chronicle export PR so the completion shelf and the prior export arrive in sequence. The parent PR's hosted browser checks were still in progress at the time of this record; I did not treat them as passing or merge either branch.
