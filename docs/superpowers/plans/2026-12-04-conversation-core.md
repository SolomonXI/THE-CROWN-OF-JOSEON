# Deterministic Conversation Core Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans to implement task-by-task with tests first.

**Goal:** Testable authored conversation transitions and durable Express sessions.
**Architecture:** Shared pure engine validates content and resolves text without side effects; the API owns atomic saved-state transitions.
**Tech Stack:** TypeScript strict, npm workspaces, Vitest, Express, Supertest, node:sqlite.
**Spec:** docs/superpowers/specs/2026-12-04-conversation-core-design.md

## Global constraints

No runtime AI; immutable historical/drama route; no guessed commitments; help never advances story; no merges; no full visual UI before its review gate.

## Review focus

- Prototype keys and malformed recursive content: reject rather than execute or crash.
- Ambiguous/unknown free text: clarify without changing state.
- Duplicate and conflicting requests: preserve exactly-once consequences.
- Restart/content updates: restore or return explicit version conflict.
- Conditional dead ends/route restrictions: validation must detect reachable failures.

### Task 1: Shared engine and validation

Files: packages/shared/src/{engine,types}.ts, packages/shared/test/engine.test.ts, content/technical-encounter.json and root/workspace configuration.
Interfaces: validateEpisode(input: unknown): Episode; initialState(episode,route): StoryState; view(episode,state): SceneView; turn(episode,state,input): TurnResult; explore(episode,route,limits): Coverage.
- [x] Write meaningful tests for reachable endings, clamping, exact/ambiguous aliases, non-advancing help, route filters, malformed schemas and dead-end limits.
- [x] Run and observe failing tests before writing implementation.
- [x] Implement pure shared contract and engine with bounded validation.
- [x] Run tests and strict typecheck; commit candidate.

### Task 2: Durable Express API

Files: apps/api/src/{app,store,server}.ts, apps/api/test/api.test.ts.
Interfaces: createApp(store,episodes); SessionStore.create/get/applyTurn with transactional replay records.
- [x] Write failing Supertest tests for end-to-end branch progress, stale revision, duplicate/conflicting request IDs, restart recovery, route tampering, malformed input and unknown sessions.
- [x] Implement SQLite store and structured API errors; never expose graph or internal paths.
- [x] Run unit/API/type/build checks and record actual results; commit.

### Task 3: Peer review and visual direction

- [ ] Publish scoped candidate PR with test evidence and remaining gaps. B independently reviews it.
- [ ] Research current references and produce materially different desktop/mobile concept artefacts before visual implementation.
- [ ] Obtain direction selection and prototype motion review before broad frontend build.
