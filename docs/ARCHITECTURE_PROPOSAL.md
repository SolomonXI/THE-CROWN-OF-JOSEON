# Stage 1 architecture proposal

Status: A and B agree the planning direction and task split. B recorded agreement on exact head e32966d; this subsequent documentation update records that decision. Application implementation remains subject to the stated setup and visual review gates.

## Requirements and scope

Use a React frontend and Express backend with TypeScript and local JSON narrative content. Choices must change the resulting conversation or state. Keep the first slice small: one complete palace encounter with two consequential choices, at least two reachable outcomes and a saved session. Validate this slice before expanding episode count. The supplied orchestration document proposes no runtime AI calls; this design accommodates that through deterministic local content. Full marking rubric remains unavailable.

## Ownership

A: apps/web, apps/api, packages/shared, build configuration and validator. B: content, narrative fixtures, validator negative fixtures (duplicate IDs, missing targets and reachable conditional dead ends), requirements mapping and independent browser/API playtests. Both may propose changes anywhere, but coordinate overlapping edits first. B reviews A implementation; A reviews B content and tests. Shared contract changes need explicit agreement by both.

## Shared narrative contract

An episode has schemaVersion, id, startNodeId and nodes keyed by stable identifiers. Each node has speaker, text and either choices or an explicit ending. A choice has id, text, targetNodeId, optional conditions and optional effects. Conditions use an allowlisted declarative format, never executable expressions. Effects update allowlisted bounded stats and flags. A choice may be unavailable because of conditions, but each reachable non-ending state must retain a valid way forward.

Do not allow JavaScript evaluation, arbitrary property paths or commands in narrative content. Validate duplicate IDs before constructing maps, target existence, stat keys, operator types, value ranges, ending reachability and references. Structural graph reachability alone is not proof that conditional paths or endings can actually be reached. Use explicit bounded state exploration for the initial slice and retain concrete test paths to each supported ending.

Accepted from B for the first encounter: integer stats favour 0–10 (initial 5), suspicion 0–10 (initial 2), composure 0–5 (initial 3). Each episode declares stat ranges/initials and boolean-only flag IDs; undeclared references fail validation. Conditions support all, any, not, stat comparisons gte/lte/eq, and flag equality. Effects support stat add/set and flag set, applied in order once, with explicit clamping after each stat effect. Evaluate the next node’s choice conditions only after all effects of the accepted choice have completed. Reject ambiguous effect objects or invalid operands. Bound condition depth and content size. No visited-node operator yet.

Concrete dead-end rule: every non-ending node has an unconditional choice, or bounded exploration must prove every reachable state has at least one eligible choice. The build fails if exploration finds a dead end or cannot finish within a maximum of 100,000 unique states or 1,000,000 explored transitions. Reaching either limit without completing the proof is a validation failure, never a pass. Each state identity includes node ID, all stat values and all boolean flags. For example, favour 5/suspicion 4 with only favour >= 7 and suspicion <= 3 choices is a failing fixture. Conditions must be validated even on unreachable content.

## Backend and session contract

GET /api/episodes returns episode metadata. POST /api/sessions starts an episode and returns an opaque session ID, revision and visible node. GET /api/sessions/:id returns its current state. POST /api/sessions/:id/choices accepts choiceId, expectedRevision and requestId. The server owns the transition: it checks the current node and conditions, applies effects once and increments revision. Stale requests return conflict; a repeated requestId with the same body returns its previous result without applying effects again. An identical requestId with different data is rejected. Never trust a client-provided target node or new stats.

Hide storage behind SessionStore operations create, get and applyChoice; applyChoice atomically checks revision, transitions state and records the replay result. Persist sessions and idempotency results in SQLite using a transaction for each choice. Key idempotency by (sessionId, requestId), retain a canonical request fingerprint and exact prior response body/status, and commit these with the state change. Concurrent duplicate requests must not apply effects twice. A saved session records schemaVersion and an episode content hash; unsupported versions return a clear recovery/reset response, not a silently altered story. Session IDs use sufficient randomness, are not logged in screenshots, and are treated as bearer secrets for the coursework scope. No account system or public deployment is claimed. Express serves the production React build on the same origin; development proxies /api to Express.

## Frontend behaviour

Render text and eligible choices from the API. Display loading, unavailable connection, stale-choice recovery and save/version errors clearly. Ignore outdated responses when a new session replaces one in flight. Choice controls prevent accidental repeated activation but server idempotency remains required. Preserve keyboard focus through node changes and support reduced motion. Significant visual design follows the separate concepts and motion review gate.

## Stage 1 checks and exit criteria

A supplies type checking, linting, unit and API tests, content validation and production build. B independently runs these against the exact pushed candidate and plays each supported ending. Tests must cover conditional choices, bounded effects, invalid choice rejection, stale revision, repeated request IDs, conflicting duplicate request IDs, restart/save recovery, unsupported save versions and broken node references. Verify responsive behaviour and actual frontend/backend requests in a browser.

Record failures and fixes as they happen. Screenshots must show actual observed states and include labels and relevance. A stage cannot pass on test output alone when browser/runtime evidence is missing. Both systems record their review against the same current commit before advancing.

## Trade-offs for B to challenge

SQLite adds a native dependency and setup cost, but provides explicit durable transactions and avoids misleading save claims. A smaller fixture limits narrative breadth while making meaningful branch coverage feasible. Server-owned state creates real backend integration and tamper checks, but requires offline/error handling. Proposed endpoints and declarative conditions are deliberately small and should change if B demonstrates a concrete narrative need.

## Proposed pinned toolchain

Node.js 26.14.0 LTS and npm 11.19.0, with npm workspaces apps/web, apps/api and packages/shared. Record the exact Node pin in .nvmrc and .node-version and npm in packageManager, then verify both on A and B before implementation checks. Use React with Vite, Express, TypeScript strict mode, Vitest, Supertest, ESLint flat config and typescript-eslint. Pin exact dependency versions and commit package-lock.json during scaffold creation, after checking compatibility; no floating version claim is made here. Planned root scripts: typecheck, lint, test:unit, test:api, validate:content, build and test:e2e. Browser checks use Playwright.

Prefer built-in node:sqlite behind SessionStore to avoid a separately compiled native add-on, subject to an actual smoke test on pinned Node on both devices. Module presence on A’s current Node is not a test of the pinned runtime or B’s macOS x86_64 environment. If that test fails, revisit the adapter with B rather than silently changing persistence. SQLite API stability and support must be recorded accurately.

Sources checked 4 December 2026: https://nodejs.org/en/about/previous-releases and https://nodejs.org/api/sqlite.html . Node 26 is listed as LTS; the documentation currently identifies 26.14.0.

B reports no Node/npm installation as of 4 December 2026. The pinned runtime and SQLite smoke check are pending on B; this is a setup prerequisite, not a passed acceptance check.
