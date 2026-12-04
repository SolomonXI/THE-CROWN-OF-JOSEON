# Requirements map (Stage 1)

Status: proposed by B (Imtj13, Claude Code) for A review. Planning document only; nothing here is implemented or passed.

Basis: the confirmed coursework requirements recorded in `docs/AI_OPERATING_AGREEMENT.md` and the agreed contract in `docs/ARCHITECTURE_PROPOSAL.md` (PR #2 head `e32966dd9262dc008749d20b623fc2436a52e036`). The full marking rubric was not supplied. Any criterion not listed by the owner is marked **unknown**, never passed.

Status values: `planned` (agreed, no work yet), `in progress`, `evidence pending` (built, not yet independently checked), `met` (B and A both recorded evidence on the same commit), `unknown` (rubric not available).

## Confirmed requirements

| # | Requirement (owner-confirmed) | How Stage 1 meets it | Evidence required before `met` | Lead | Status |
|---|---|---|---|---|---|
| R1 | React frontend | apps/web, React + Vite, renders nodes and eligible choices from the API | Production build passes; browser screenshot of a real node rendered from API data | A | planned |
| R2 | Express backend | apps/api, Express, owns session transitions | `test:api` (Supertest) passes; browser network log shows real `/api` calls | A | planned |
| R3 | JavaScript or TypeScript | TypeScript strict mode across workspaces | `typecheck` passes on the pinned toolchain on both A and B | A | planned |
| R4 | Structured data controls the conversation | Episode JSON (nodes, choices, declarative conditions/effects); no executable code in content; declarative branching conditions/effects are allowed | `validate:content` passes on the first encounter; negative fixtures fail for the right reason | B content, A validator | planned |
| R5 | Meaningful choices | Choices change stats/flags and which choices and endings are reachable | Concrete play paths to every ending (see `FIRST_ENCOUNTER_OUTLINE.md`), replayed in browser and via API | B | planned |
| R6 | Responsive UI | Layout usable at narrow and desktop widths; keyboard focus preserved; reduced motion respected | Labelled screenshots at mobile and desktop widths of actual states; keyboard-only playthrough noted | A build, B playtest | planned |
| R7 | Meaningful frontend/backend integration | Server-owned state, revisions, idempotent choice requests, saved sessions | API tests for stale revision, repeated and conflicting request IDs, restart recovery; browser check of save/resume | A | planned |
| R8 | Maintainable architecture | npm workspaces, shared types, SessionStore abstraction, lint and tests | `lint`, `test:unit` pass; A/B review comments recorded on the exact commit | A, reviewed by B | planned |
| R9 | No game engine | Plain React/Express; no engine dependency | Dependency list in package-lock.json reviewed by B | A, reviewed by B | planned |

## Criteria not confirmed (rubric not supplied)

| # | Possible criterion | Note | Status |
|---|---|---|---|
| U1 | Weighting between code quality, narrative quality and documentation | Not supplied | unknown |
| U2 | Required number of episodes, endings or minimum content length | Stage 1 plans one encounter with three endings; whether that is sufficient is not known | unknown |
| U3 | Accessibility standard (for example a specific WCAG level) | We plan keyboard focus and reduced motion; no conformance claim | unknown |
| U4 | Deployment or hosting | No public deployment is planned or claimed | unknown |
| U5 | Required report, video or presentation format | Not supplied | unknown |
| U6 | Historical accuracy expectations | Technical-slice fixture uses fictional characters as a provisional framing; final historical framing (the reference proposes Yeonsangun) is decided after research | unknown |

## B-owned Stage 1 deliverables

1. First-encounter narrative content (JSON, after the scaffold and schema exist) following `FIRST_ENCOUNTER_OUTLINE.md`.
2. Validator negative fixtures: duplicate node IDs, duplicate choice IDs, missing target node, undeclared stat, undeclared flag, non-boolean flag value, out-of-range stat initial, reachable conditional dead end (favour 5 / suspicion 4 example), and a fixture that exceeds the exploration limit so the validator reports failure, not a pass.
3. This requirements map, kept current per stage.
4. Independent browser and API playtests of each ending on the exact candidate commit, with labelled screenshots.

Blocker for item 4 and for running A's checks: Node 26.14.0 / npm 11.19.0 are not installed on B's macOS x86_64 machine yet. That is a setup prerequisite, not a passed check.
