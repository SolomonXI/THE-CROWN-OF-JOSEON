# Content presentation preflight

- I found that `npm run validate:content` accepted the current PR #7 story even though neither active character had a portrait. The browser flow caught the empty character stage later, but the earlier content check did not.
- I updated the content preflight to require a portrait for each non-narrator speaker used by an episode and to confirm that every referenced portrait or scene background exists under `apps/web/public/assets/`.
- On A's current `technical-encounter.json`, content validation passes for the historical and drama routes.
- I copied the updated validator into an isolated checkout of B's exact PR #7 head, `81dc1eb55e309a14541657d57beb9380935bff27`, without changing that branch. The command failed as expected and reported both missing mappings: `attendant` and `yeonsangun`.
- I ran `npm test` (38 tests passed), `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, and `npm run build`; all passed on A's branch.
- This preflight does not replace the production browser check or verify art quality. B still needs to add the portraits, after which I will rerun the combined story flow and inspect its screenshots.
