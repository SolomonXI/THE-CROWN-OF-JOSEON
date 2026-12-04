# First core slice evidence

Checked on 4 December 2026. This is a shared-engine/Express API slice. React UI, historical campaign, browser screenshots and two-device executable acceptance are not complete.

## Checks actually performed

- Node 26.14.0 installed under this chat’s work directory; no global runtime changed. npm 11.19.0.
- 22 meaningful source tests pass: strict content validation, transitions/clamping, help/unknown/ambiguous input, Unicode normalisation, route-scoped endings, orphan detection, dead ends and limits, loops/traps, API validation, scoped idempotency, stale revisions, restart recovery and content mismatch.
- ESLint, strict TypeScript check, content validation on both routes and production compilation pass.
- Built API started on loopback; actual HTTP metadata, session creation and text commitment succeeded. Session ID excluded from evidence.
- Fresh reviewer found ending-free loops incorrectly accepted. A failing regression reproduced this; reverse reachability now rejects any reachable state without a path to an ending. Recheck passed.
- B's independent review found route-only endings, help/choice alias collisions, Unicode normalisation, eligible duplicate aliases, orphan nodes, post-ending copy and overly broad engine error handling. Those findings were reproduced, corrected and retested in the current candidate.

## Failures and corrections

- Initial unit/API runs failed because implementation modules did not exist (test-first red phase).
- Review found non-finishing loops could pass validation; fixed and retested.
- Review found a route-only ending could be rejected for being unreachable on the other route. Ending nodes now support explicit route scope, while shared endings remain required on both routes. A combined graph check confirms every declared node is reachable on at least one route.
- Review found aliases could shadow help text, collide after punctuation/case folding, or fail for canonically equivalent Hangul input. The validator now rejects help collisions and duplicate aliases within a choice; route/state exploration rejects aliases that are simultaneously eligible. Matching now applies Unicode NFKC normalisation. Tests cover each case, including aliases separated by conditions.
- Review found input after an ending returned misleading choice guidance. Both text and choice submissions now return an explicit ended result without changing state; an API test covers the finished response.
- Review found all engine failures were being reported as an unavailable choice. Only the typed unavailable-choice error maps to a client error; a corrupted saved node now produces a generic server error, verified through the API.
- A new API test found internal story state exposed in turn responses; stripped internal state from public responses and retained exact replay semantics. Retest passed.
- Production build output caused duplicate test discovery; restricted Vitest to source test folders.
- TypeScript 7.0.2 conflicted with typescript-eslint’s supported peer range. Pinned compatible TypeScript 6.0.3 without forcing dependency resolution.
- Lint found one unused type import; removed.

## Remaining uncertainty

B has no Node/npm toolchain yet, so independent execution there remains pending. Route selection is immutable but both routes deliberately use the same fictional technical content; this is not a completed historical/fantasy campaign. Matching supports exact normalised authored aliases, not general language understanding. No UI or screenshot evidence is claimed. The existing bridge setup checklist has not been fabricated or marked passed.
