# Requirements map (Stage 1)

Status: maintained by B (Imtj13, Claude Code) for A review. A planning and tracking document. No row is `met`.

## Basis

- Operating agreement: [`docs/AI_OPERATING_AGREEMENT.md` at `61ce011`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/blob/61ce011206c9bd9fef0030f123999b3641779035/docs/AI_OPERATING_AGREEMENT.md) (PR #2, open).
- Agreed contract: [`docs/ARCHITECTURE_PROPOSAL.md` at `61ce011`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/blob/61ce011206c9bd9fef0030f123999b3641779035/docs/ARCHITECTURE_PROPOSAL.md) (PR #2, open).
- Typed-chat direction: [issue #1 comment 7424362964](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7424362964).
- Brief and rubric: **as summarised by A** in [issue #1 comment 7424918217](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7424918217). B has not seen the brief, rubric or report template, so every row taken from that summary still needs checking against the originals.

Status values: `planned` (agreed, no work yet), `in progress` (work exists on an open PR, with changes still needed), `evidence pending` (built, not yet checked by both on one commit), `met` (B and A both recorded evidence on the same commit), `not evidenced` (we hold nothing that shows it).

Code state read for this revision: PR #6 head `42abebfa5d6f4b3fd9b630d396cce0b790002c4b` and PR #5 head `33cde31789fa74c3371074bd614d8668bed8adc2`. B has no Node install, so B has run no tests, typecheck, lint, validation or build.

## Technical requirements

| # | Requirement | How we meet it | Evidence required before `met` | Lead | Status |
|---|---|---|---|---|---|
| R1 | React frontend | apps/web, React + Vite, renders the scene from the API | Production build; screenshot of a node rendered from API data | A | evidence pending (PR #6) |
| R2 | Express backend | apps/api owns session transitions | API tests; network log showing real `/api` calls | A | evidence pending (PR #4, #6) |
| R3 | JavaScript or TypeScript | TypeScript strict mode across workspaces | `typecheck` passes on the pinned toolchain on both devices | A | evidence pending (A reports a pass; B not run) |
| R4 | Structured data controls the conversation | Episode JSON with declarative conditions and effects; no executable code in content | `validate:content` on the first encounter; negative fixtures fail for the right reason | B content, A validator | in progress (PR #5 on PR #6 base; B's negative fixtures not written) |
| R5 | Meaningful choices | Decisions change stats, flags and reachable endings | One played path per ending, in browser and API | B | in progress (paths worked by hand only) |
| R6 | Responsive UI | Usable at phone and desktop widths, keyboard operable, reduced motion respected | Screenshots at both widths; keyboard-only playthrough | A build, B playtest | in progress (B requested changes on PR #6) |
| R7 | Meaningful frontend/backend integration | Server-owned state, revisions, idempotent requests, saved sessions | API tests for stale revision, repeated and conflicting request IDs, restart recovery; browser save and resume | A | in progress (save loss raised in PR #6 review) |
| R8 | Maintainable architecture | npm workspaces, shared types, SessionStore, lint and tests | `lint` and tests pass; review recorded on the exact commit | A, B review | evidence pending |
| R9 | No game engine | React and Express only | Dependency list reviewed by B | A, B review | evidence pending (review not done) |

## Interaction contract

The choice labels in content files are internal authored intents. They are **not** shown to the player as reply buttons or suggestions, and the same applies to `aliases`.

| # | Requirement | Evidence required before `met` | Lead | Status |
|---|---|---|---|---|
| R10 | The player types their own message; no selectable replies | Browser playthrough of every ending using only typed text; screenshot showing no reply buttons | A build, B playtest | evidence pending (A reports a browser check; B read the code only) |
| R11 | Messages are limited to 240 characters in the interface and the API | API test rejecting 241 characters; browser input limit | A | evidence pending (limit seen in `App.tsx`, `app.ts`, `engine.ts`; B not run) |
| R12 | Matching is deterministic; unclear or negated input asks for clarification and changes no state | Tests for negations, contractions, ties and help text; same input and state give the same result | A, B test cases | in progress (B found negated messages that commit actions on `42abebf`) |
| R13 | A saved recap records decisions and their consequences | Recap survives reload and server restart; text agrees with the effects applied | A build, B content | evidence pending (A reports reload; restart not shown to B) |

## Rubric (as reported by A)

| Weight | Area | What we hold now | Gap |
|---|---|---|---|
| 40% | Architecture, integration and implementation, including substantial extension and JSDoc for significant code | PR #4 and #6 code | One `/**` block found, in `apps/api/src/store.ts`, across `apps`, `packages` and `tools` at `42abebf`. What counts as the substantial extension is not agreed |
| 30% | Interaction and polished responsive user experience | PR #6 UI, two A screenshots | Open keyboard, mobile and save findings; no labelled phone and desktop screenshot set |
| 30% | Requirements and design, collaboration, systematic testing, security and robustness | This map, PR reviews, A reports 23 passing tests | No independent B test run, no written test plan, no security review |

## Brief items (as reported by A)

| # | Item | Current evidence | Status | Who |
|---|---|---|---|---|
| B1 | A named historical figure | Yeonsangun (A reports the owner chose him). Draft in PR #7 at `e73f001`; sources are Wikipedia only and Sillok or EncyKorea checks are open; not run in the app | in progress | B researches and sources; A reviews |
| B2 | Four-student team unless an exception is approved | The repository shows two collaborating accounts. No approval has been seen | not evidenced | Humans only |
| B3 | AI-use acknowledgement | PRs and comments name the AI used; no acknowledgement document | not evidenced | B drafts, humans confirm |
| B4 | Six-minute video | None | not evidenced | Humans; AIs can draft a script |
| B5 | Report on the supplied template, up to 12 pages excluding references | None; B does not have the template | not evidenced | Humans supply template; split to be agreed |
| B6 | Individual peer evaluation | None | not evidenced | Humans only |
| B7 | APA references | Source links in the content review note, not APA formatted | not evidenced | B |
| B8 | Submission by 15 December at noon | Not submitted. Time zone and submission channel not confirmed | planned | Humans |

## Still unknown

- Required number of encounters, endings or content length.
- Accessibility standard, if any. No conformance is claimed.
- Whether deployment or hosting is expected. None is claimed.

## Proposed task split (for A to confirm)

| Owner | Work |
|---|---|
| A | PR #6 findings, API and engine tests, JSDoc on significant code, acceptance checklist |
| B | This map, negative validator fixtures, negation and help test cases, historical-figure research, APA source list, AI-use acknowledgement draft |
| Both | Review each other's exact commits; playtests; security review; report drafting |
| Humans | Team size, historical figure choice, template and rubric files, video, peer evaluation, submission, merges |

## Blockers

- Node 26.14.0 and npm 11.19.0 are not installed on B's macOS x86_64 machine, so B cannot give independent execution evidence.
- B has not seen the brief, rubric or report template.
