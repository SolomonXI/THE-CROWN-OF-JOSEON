# PR #31 main-sync verification

- PR: [#31](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/pull/31), `feat: add 1523 chapter and robust typed choices`.
- Original PR head checked: `f65a32f99b4a713d0173ba89632908f63ba7030c`.
- Merged the updated PR #30 feature branch into an isolated PR #31 feature branch to carry its main-sync commit and evidence. No direct `main` push.
- First sync commit: `524f957` (merge of the updated PR #30 feature candidate). After PR #30 merged to `main` at `b417ce1e84b92b047a99288269cf62436233d3b4`, I synced that exact main commit into the PR #31 branch. Final sync commit: `0793867ed158266b30561e77c2646ac9ea085c75`.
- Local validation on final sync `0793867`: `npm test` passed 430 tests in 51 files; typecheck, lint, formatting, content validation and production build passed.
- `npm run test:browser` completed on `0793867` with 65 passing browser assertions and no failures. It covered the complete chapter archive and selection flow, all 1520–1523 campaign routes, mobile and landscape layouts, title and chapter persistence, typed choices, saved decisions, exports, offline catalogue fallback, and motion interruption. The local API and web app were started from this worktree.
- Environment note: local Node was 26.7.0 while the repository declares 26.14.0. `npm ci` and all checks completed on the installed runtime; hosted checks remain authoritative.
- Self-review: the new 1523 chapter remains source-linked and validates as a separate route; the typed-choice changes preserve the free-text player input contract. The separate Korean and Classical Chinese reader review remains an open content limitation and is not represented as completed.
