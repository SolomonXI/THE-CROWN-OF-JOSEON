# A 1505 court record on royal observances

Added **The Day Was Kept** between the 1503 memorial chapter and the 1506 court change. The chapter lets the player index the recorded proposal and its later retrospective note. It keeps the invented copyist out of the historical event, does not speculate about the king's or officials' motives, and offers the imagined margin only on the dramatic route. The 1506 conclusion is now sequence 7.

## Verification

On implementation revision `a91c2ffa2a006ed9312d08e13e6199d786b96c7c`:

- `npm run format:check`, `npm run validate:content`, `npm test` (74 tests across 11 files), `npm run typecheck`, `npm run lint`, `npm run build`, and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5198/ npm run test:browser` passed the complete browser flow, including the source link, historical ending, dramatic-only margin, and chapter order.
- An initial browser run against the older shared preview at port 5173 failed because its API did not serve the latest chapter set. I started a dedicated API on port 34130 and Vite preview on port 5198; the full flow passed against that matching worktree. The older shared preview was left running.
- Local verification used Node 26.7.0; the repository pins 26.14.0.

At 390×844, I captured and inspected the mobile historical-source panel and the opening playable exchange. The screenshots and manifests are `gameplay/20261212T154000Z-solomonxi-the-day-was-kept-source-panel-390x844.{png,json}` and `gameplay/20261212T154002Z-solomonxi-the-day-was-kept-opening-390x844.{png,json}`. Both manifests identify the implementation revision above, and confirm the application files matched it.

## Self-review

I reviewed the exact implementation diff. The source note distinguishes the proposal, officials' assent and retrospective account; choice aliases resolve to the same authored transitions on both routes; and only the dramatic route exposes the fictional margin after the candour condition. The test suite covers graph reachability and every alias, while the browser check verifies ordering and both endings. The feature is on the existing pull request branch and remains unmerged.
