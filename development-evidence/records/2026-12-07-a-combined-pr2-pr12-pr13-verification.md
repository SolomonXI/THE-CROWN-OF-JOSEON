# Combined PR2, PR12 and PR13 feature-branch verification

Reviewer: SolomonXI. This record covers a disposable integration preview only. It does not change a Git branch or create an A/B readiness record.

## Exact inputs

- PR #2 feature head: `15b36ae121801effe053adcb8034ee376250ceb7`
- PR #12 head: `e86ce17b460b5b9220c026fe639f70e1a2f598c7`
- PR #13 head: `2422e2bab4c56c5870318586f5b842a379162c28`
- `git merge-tree --write-tree` of PR #2 with PR #12 produced tree `a60546f7c25d0d4e1fa6ec3952d1cbc4a40fbc88`, without conflicts.
- The same preview with PR #13 produced tree `872b16ebd198c957bc586edd8902722f6caf9d34`, without conflicts. PR #13 includes PR #12 and the PR #7 content base.
- I exported tree `872b16e` to a temporary directory. No checked-out feature branch was changed.

## Local checks on the combined tree

Using Node 26.7.0 and the available workspace dependencies:

- `npm run format:check`: passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm test`: 43 tests passed.
- `npm run validate:content`: passed; first-encounter had 44 historical-route states and 49 drama-route states; technical-encounter had 6 states on each route.
- `npm run build`: passed.
- `npm run test:browser`: passed both recovery scenarios, initial story connection retry and HTML gateway-error retry.

The hosted checks available at the time passed on PR #13 head `2422e2b` and PR #7 head `c3f1595`. They ran on those commits, not on synthetic tree `872b16e`; local Node 26.7.0 also differs from the workflow's 26.14.0.

## Failed harness attempts and correction

The first browser launch attempted to pass another `--host` to the repository's `dev:web` npm script, which already supplies `--host 127.0.0.1`. Vite exited with `Unused args: 5196` before the browser flow ran. The next npm invocation passed the port as a positional argument; Vite selected port 5177 while the readiness loop waited for 5196, so the browser flow again did not run. I then launched the local Vite binary directly with `--host 127.0.0.1 --port 5196`; both servers became healthy and the browser flow passed. These were harness invocation failures, not application failures.

## Review limits

This confirms that the current feature-branch changes combine without conflicts and pass the listed local checks in the disposable tree. It is not a merge test on `main`, a hosted run for the synthetic tree, a Korean-reader review, a classical-Chinese review, or joint readiness. PR #7's source-language gate remains open. PR #2 remains unmerged.
