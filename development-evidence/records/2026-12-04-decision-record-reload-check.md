# Decision record survives a page reload

## Change

I extended the browser flow to open the in-game decision record after the player types “I can bring the ledger”, confirm the authored choice and its consequence are listed, reload the page, and confirm the same record is still available in the restored session. This checks the player-facing memory feature across the UI, API and saved session.

## Verification

- `npm run test:browser` passed against the running local Express and Vite services. The decision record showed “You carried the ledger when the attendant asked” both before and after reload.
- `npm test` passed: 32 tests across two files.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check` passed.

## Failure and fix

The first formatting check caught the new test's line wrapping. I ran Prettier, then repeated the browser test and all listed repository checks successfully. No application runtime failure occurred.

This is a behavioural regression test, so I did not create a new visual screenshot. The test makes no visual change.
