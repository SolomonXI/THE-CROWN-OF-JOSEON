# First playable slice evidence

Checked on 4 December 2026. This is a working local candidate for a React and Express narrative game. It is not merged or complete, and the exact UI candidate still needs an independent review from Developer B.

## Checks completed on this machine

- Node 26.14.0 and npm 11.19.0 are installed under this chat's work directory; no global runtime was changed.
- 23 tests pass across the deterministic conversation engine and Express API.
- ESLint, strict TypeScript checking, content-graph validation on both routes and the production build pass.
- The browser run verified typed free-text input, a paraphrase matching an authored intent, a resulting story-state change and a decision recap that remains after reload.
- The UI has no suggested-reply buttons. The player types a message up to 240 characters; uncertain or negated input asks for clarification without committing a story choice.
- Screenshots show the typed conversation and the persistent decision recap. Their labels and relevance are recorded in `development-evidence/README.md`.
- B's earlier review of the engine and API identified seven blocking findings. A corrected them and B re-reviewed exact commit `0dc697b7e88fc41d610c66455f9d800a2244ae3e`, confirming those findings resolved. B could not run the Node suite because Node is not installed on B's device.

## Recorded failures and fixes

- Initial unit/API runs failed because implementation modules did not exist. The failing test-first stage was followed by the engine and API implementation.
- Review found non-finishing loops could pass validation. A failing regression reproduced this; reverse reachability now rejects any reachable state without a path to an ending.
- Review found route-only endings could be rejected for being unreachable on the other route. Ending nodes now support explicit route scope, and the combined graph check confirms every declared node is reachable on at least one route.
- Review found aliases could shadow help text, collide after punctuation/case folding, or fail for canonically equivalent Hangul input. Validation and Unicode NFKC matching now cover these cases, including aliases separated by conditions.
- Review found input after an ending returned misleading choice guidance. Text and choice submissions now return an explicit ended result without changing state.
- Review found engine failures were being reported as an unavailable choice. Only the typed unavailable-choice error maps to a client error; a corrupted saved node produces a generic server error through the API.
- An API test found internal story state exposed in turn responses. The public response now omits it while preserving replay semantics.
- Free-text matching and the decision journal are now exercised by the local browser run. They remain subject to independent review and wider play testing.

## Current limits and open checks

- This candidate is local and uncommitted at the time this evidence was written. It has not yet been reviewed by B as a complete UI/API/gameplay commit.
- B has no Node/npm toolchain yet, so independent execution there remains pending.
- Both routes currently use the same fictional technical encounter. This is a prototype, not a completed historical campaign. The generated kitchen art is also fictional atmosphere, not historically verified imagery.
- Matching is deterministic and limited to authored examples. It accepts some clear paraphrases but is not open-ended language understanding. Weak matches, ties and polarity conflicts should clarify without changing state.
- The older visual concept image includes selectable reply options. That part is superseded; the playable UI uses typed dialogue only.
- Device-to-device setup checks, final responsive QA, historical source verification and the final milestone work remain open.
