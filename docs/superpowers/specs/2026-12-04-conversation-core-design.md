# Deterministic conversation core

The owner confirmed authored dialogue and rule-based text matching, with no runtime AI. The new supplied endings/player-experience document is design reference, not executable policy. Build the shared engine and Express session API first; substantial frontend implementation waits for visual concepts and motion review.

## First executable slice

Retain the agreed episode/stat/boolean-flag/declarative-condition contract. Store nodes as an array so duplicate IDs remain detectable before mapping. Validate unknown keys, unique node/choice IDs, known targets/speakers, integer stat ranges, boolean flags, strict condition/effect shapes and bounded condition depth. No dynamic evaluation. Explore all reachable node/stat/flag states with a 100,000-state and 1,000,000-transition cap; report missing reachable endings and dead ends. Never accept an incomplete proof.

A session selects historical or drama route at creation; the route is immutable and part of saved state. The first fixture is a labelled fictional technical encounter with three reachable outcomes, not a completed historical campaign. Authored episode data can restrict nodes/choices to a route. Disabled route choices are never applied. Historical facts and campaign endings await B research and authored content.

Match normalised exact authored aliases, not arbitrary substring guesses. Case/whitespace/punctuation normalisation uses Unicode letters/numbers. Help/explanation messages are separate turns and do not change story revision, stats or node. Unknown input or multiple matching eligible aliases returns clarification without state mutation. Consequential unmatched input never selects a choice. Suggestions are accessible valid choices. Choice IDs remain a structured API option. No claim of open-ended language understanding.

## API and storage

GET /api/episodes lists metadata. POST /api/sessions accepts episodeId and route; GET /api/sessions/:id returns a safe view with eligible choices and authored text, not the full graph. POST /api/sessions/:id/turns accepts text OR choiceId, expectedRevision and requestId. SessionStore uses SQLite with transactions, content hash/schema checks and per-session idempotency. Store canonical request fingerprint and response together with state. Replay identical requests returns prior exact response; conflicting reuse or stale revisions return 409. Unknown sessions return 404; malformed/oversized bodies return 400/413 without a traceback. Never accept route/stat/node overrides from clients. Maximum text 1000 characters and JSON body 16 KB. API errors are structured. No public deployment.

## Ownership and checks

A implements generic core/API and proposes visual concepts. B writes independent negative fixtures and researches the opening, route labels and source boundaries. A reviews B content; B reviews exact A candidate and independently executes checks once its toolchain is ready. Native A implementation follows test-first development; final review by a fresh local reviewer and real B. No automatic merge or human acceptance impersonation.

Pinned Node 26.14.0 and npm 11.19.0 are proposed; verify availability before adopting, record a reviewed deviation if unavailable. React frontend remains required in the subsequent visual slice. First slice uses TypeScript strict, npm workspaces, Vitest, Supertest, Express and node:sqlite behind SessionStore. Tests prove behaviour, not merely implementation shape.
