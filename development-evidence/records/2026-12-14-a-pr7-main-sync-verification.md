# PR #7 main sync and verification

I synced the current `main` tree, including the merged PR #20 deterministic browser waits, into the Yeonsangun story branch before integrating it. This avoids replacing those test improvements with the older browser-flow file in the story branch.

## Exact revisions and integration

- Story branch before sync: `bfc34520a2f9970599b93fd549851e69bae95841`.
- `main` before sync: `d99ddd4912f3f65ff8dfc783a3b989d2ba7e572e`, containing merged PR #2 and PR #20.
- The merge is committed on the story feature branch, not directly on `main`.
- `development-evidence/README.md` had one content conflict. I kept both histories: the PR #7 integration records and the PR #20 deterministic-scroll record.

## Verification

On the combined story branch, I ran `npm ci`, `npm test` (43 tests), `npm run typecheck`, `npm run lint`, `npm run format:check`, Prettier on the changed evidence files, `npm run validate:content`, and `npm run build`; all passed. Content validation reports 44 states/44 transitions for the historical route and 49 states/50 transitions for the dramatic route.

The first `npm run test:browser` attempt failed because the required local app server was not running (`ECONNREFUSED` on `127.0.0.1:5173`). After starting the API and Vite development server from this worktree, I reran the same browser suite; all ten flow groups passed, including both complete story routes, narrow and landscape layouts, storage failures, retry identity and generic scene hand-off. `git diff --check` also passed.

The local runtime is Node 26.7.0; the repository requires 26.14.0. The hosted checks on the updated exact PR head remain the runtime confirmation. This application and browser verification does not constitute Korean-language or Classical Chinese source review. The story's existing source limitations and fiction labels remain in place.

## Self-review

The merge retains PR #20's condition-based scroll and character-motion checks, adds the story branch on top of current `main`, and preserves both sides of the README conflict. No story JSON or application source was altered by this synchronization. Hosted checks should pass before PR #7 is integrated.
