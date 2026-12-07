# PR #7 combined branch validation at `a109efa`

Date: 2026-12-07 UTC
Reviewer: SolomonXI
Exact tree checked: `a109efa16c94d66f9d48f6890eae1f0b21600c24`
Branch: `content/yeonsangun-first-audience`
Merge parents: PR #7 pre-merge head `c94223f00be8d201c9f06af8518af06a678c6db6` and PR #10 head `a1ee531fd148044990736525bcf9f4c53174c571`

## Change under review

This is the PR #10 responsive UI candidate merged into PR #7's feature branch. The merge changes no Yeonsangun story or source files. The PR #10 head had exact-head readiness from both authors and passing hosted checks before integration. This review covers the resulting combined PR #7 tree; it does not clear the separate Korean-reader/source gate for merging PR #7 to `main`.

## Local verification

I created a detached worktree at the exact `a109efa` SHA and linked the already-installed workspace dependencies. Local Node was `v26.7.0`; the repository pins `26.14.0`, so the hosted checks remain the evidence for the pinned runtime.

Passed on `a109efa`:

- `npm test`: 43 tests in 4 files.
- `npm run typecheck`.
- `npm run lint`.
- `npm run format:check`.
- `npm run validate:content`: historical and drama Yeonsangun routes plus both technical routes validated; the Yeonsangun routes reported 44/44 and 49/50 transitions.
- `npm run build`.
- `APP_URL=http://127.0.0.1:5178/ npm run test:browser`, with the API on port 3301. The full flow passed both Yeonsangun routes, hand-off, recap and recovery checks, reduced-motion interruption, and responsive assertions at 280×480, 360×640, 390×844, 375×667, 768×1024, 667×375, 844×390 and 1440×900.

The first combined server start used default ports already occupied by other local processes and did not keep both processes running. I stopped that attempt and reran with dedicated API and Vite ports. The browser run then completed successfully. Motion emitted its expected reduced-motion environment warning during the reduced-motion checks. I did not capture new screenshots in this validation; previously inspected application captures remain indexed elsewhere in this README.

While preparing this report, the first `git diff --cached --check` flagged trailing Markdown hard-break spaces in four metadata lines. I removed those spaces and reran `git diff --cached --check` successfully before committing the report.

## Hosted verification

Both hosted `Tests and browser flow` jobs and GitGuardian passed on exact PR #7 head `a109efa`:

- Push workflow run [47916483248](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/47916483248).
- Pull request workflow run [47916498116](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/actions/runs/47916498116).
- GitGuardian passed on the same head.

## Remaining review gate

The integration does not settle the requested Korean-reader review of the Korean-language sources and terminology or review of the classical Chinese text. The content review at `development-evidence/content-reviews/yeonsangun-first-audience.md` still marks that gate open. I requested B's review of the new exact PR #7 head in issue comment `7495797031`. No merge to `main` is claimed or attempted here.

## Review correction

Imtj13 identified that the first parent was recorded incorrectly. `git show --no-patch` on `a109efa` confirms the first parent is PR #7 head `c94223f`, not the prior PR #7 base `dfb0abc`. This record now names the actual merge parents; the validation target remains `a109efa`.
