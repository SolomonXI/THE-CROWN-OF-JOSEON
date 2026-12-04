# First core slice evidence

Checked on 4 December 2026. This is a shared-engine/Express API slice. React UI, historical campaign, browser screenshots and two-device executable acceptance are not complete.

## Checks actually performed

- Node 26.14.0 installed under this chat’s work directory; no global runtime changed. npm 11.19.0.
- 18 meaningful source tests pass: strict content validation, transitions/clamping, help/unknown/ambiguous input, route choice filtering, dead ends and limits, loops/traps, API validation, scoped idempotency, stale revisions, restart recovery and content mismatch.
- ESLint, strict TypeScript check, content validation on both routes and production compilation pass.
- Built API started on loopback; actual HTTP metadata, session creation and text commitment succeeded. Session ID excluded from evidence.
- Fresh reviewer found ending-free loops incorrectly accepted. A failing regression reproduced this; reverse reachability now rejects any reachable state without a path to an ending. Recheck passed.

## Failures and corrections

- Initial unit/API runs failed because implementation modules did not exist (test-first red phase).
- Review found non-finishing loops could pass validation; fixed and retested.
- A new API test found internal story state exposed in turn responses; stripped internal state from public responses and retained exact replay semantics. Retest passed.
- Production build output caused duplicate test discovery; restricted Vitest to source test folders.
- TypeScript 7.0.2 conflicted with typescript-eslint’s supported peer range. Pinned compatible TypeScript 6.0.3 without forcing dependency resolution.
- Lint found one unused type import; removed.

## Remaining uncertainty

B has no Node/npm toolchain yet, so independent execution there remains pending. B has not reviewed this code candidate yet. Route selection is immutable but both routes deliberately use the same fictional technical content; this is not a completed historical/fantasy campaign. Matching supports exact normalised authored aliases, not general language understanding. No UI or screenshot evidence is claimed. The existing bridge setup checklist has not been fabricated or marked passed.
