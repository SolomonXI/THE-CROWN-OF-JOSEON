# Stage 1 architecture proposal

Status: proposed by A, awaiting independent B review. No application implementation is authorised by this document alone.

## Requirements and scope

Use a React frontend and Express backend with TypeScript and local JSON narrative content. Choices must change the resulting conversation or state. Keep the first slice small: one complete palace encounter with two consequential choices, at least two reachable outcomes and a saved session. Validate this slice before expanding episode count. The supplied orchestration document proposes no runtime AI calls; this design accommodates that through deterministic local content. Full marking rubric remains unavailable.

## Ownership

A: apps/web, apps/api, packages/shared, build configuration and validator. B: content, narrative fixtures, requirements mapping and independent browser/API playtests. Both may propose changes anywhere, but coordinate overlapping edits first. B reviews A implementation; A reviews B content and tests. Shared contract changes need explicit agreement by both.

## Shared narrative contract

An episode has schemaVersion, id, startNodeId and nodes keyed by stable identifiers. Each node has speaker, text and either choices or an explicit ending. A choice has id, text, targetNodeId, optional conditions and optional effects. Conditions use an allowlisted declarative format, never executable expressions. Effects update allowlisted bounded stats and flags. A choice may be unavailable because of conditions, but each reachable non-ending state must retain a valid way forward.

Do not allow JavaScript evaluation, arbitrary property paths or commands in narrative content. Validate duplicate IDs before constructing maps, target existence, stat keys, operator types, value ranges, ending reachability and references. Structural graph reachability alone is not proof that conditional paths or endings can actually be reached. Use explicit bounded state exploration for the initial slice and retain concrete test paths to each supported ending.

B review needed: sufficient condition/effect operators for the first encounter, stat names and ranges, save semantics and conditional dead-end examples. Do not write a large episode until this contract is agreed.

## Backend and session contract

GET /api/episodes returns episode metadata. POST /api/sessions starts an episode and returns an opaque session ID, revision and visible node. GET /api/sessions/:id returns its current state. POST /api/sessions/:id/choices accepts choiceId, expectedRevision and requestId. The server owns the transition: it checks the current node and conditions, applies effects once and increments revision. Stale requests return conflict; a repeated requestId with the same body returns its previous result without applying effects again. An identical requestId with different data is rejected. Never trust a client-provided target node or new stats.

Persist sessions and idempotency results in SQLite using a transaction for each choice. A saved session records schema/content version; unsupported versions return a clear recovery/reset response, not a silently altered story. Session IDs use sufficient randomness, are not logged in screenshots, and are treated as bearer secrets for the coursework scope. No account system or public deployment is claimed. Express serves the production React build on the same origin; development proxies /api to Express.

## Frontend behaviour

Render text and eligible choices from the API. Display loading, unavailable connection, stale-choice recovery and save/version errors clearly. Ignore outdated responses when a new session replaces one in flight. Choice controls prevent accidental repeated activation but server idempotency remains required. Preserve keyboard focus through node changes and support reduced motion. Significant visual design follows the separate concepts and motion review gate.

## Stage 1 checks and exit criteria

A supplies type checking, linting, unit and API tests, content validation and production build. B independently runs these against the exact pushed candidate and plays each supported ending. Tests must cover conditional choices, bounded effects, invalid choice rejection, stale revision, repeated request IDs, conflicting duplicate request IDs, restart/save recovery, unsupported save versions and broken node references. Verify responsive behaviour and actual frontend/backend requests in a browser.

Record failures and fixes as they happen. Screenshots must show actual observed states and include labels and relevance. A stage cannot pass on test output alone when browser/runtime evidence is missing. Both systems record their review against the same current commit before advancing.

## Trade-offs for B to challenge

SQLite adds a native dependency and setup cost, but provides explicit durable transactions and avoids misleading save claims. A smaller fixture limits narrative breadth while making meaningful branch coverage feasible. Server-owned state creates real backend integration and tamper checks, but requires offline/error handling. Proposed endpoints and declarative conditions are deliberately small and should change if B demonstrates a concrete narrative need.
