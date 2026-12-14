# Requirements map and Stage 1 outline

Status: the project has moved beyond Stage 1. This file began as a planning map on 4 December 2026. Its dated tables below are a historical snapshot, not current implementation status or a claim that the original assignment brief has been met. The brief, rubric, report template, team rules and submission channel were not included in this repository, so the brief-related rows are an unverified summary from issue #1.

## Current project status

The owner has directed solo completion, so this work does not wait for or claim Imtj13 review or readiness. Changes are integrated through normal pull requests after exact-head review and passing checks; no direct push to `main` or protection bypass is used. For the current implementation, use the merged game and development records rather than the historical status labels below. Current software areas are:

- React and Vite game UI: `apps/web/src/App.tsx` and `apps/web/src/game.css`.
- Express session API and shared deterministic turn logic: `apps/api/` and `packages/shared/`.
- Authored episodes, source references, choices and route endings: `content/*.json`.
- Content validation and browser journeys: `tools/validate-content.ts` and `tools/verify-browser-flow.mjs`.
- Test and visual evidence index: `development-evidence/README.md`.

Repository checks and development records document what has been tested. Historical and creative content is not a substitute for a Korean-language reader's review of the Korean and Classical Chinese source material. That specialist review is not claimed as complete. Requirements copied from the assignment summary also remain unverified against the original brief.

The first playable historical story is the Yeonsangun recorder episode in `content/first-encounter.json`. Its sources, researched facts, fictional dialogue and limits are recorded in [`development-evidence/content-reviews/yeonsangun-first-audience.md`](../development-evidence/content-reviews/yeonsangun-first-audience.md).

## Historical planning basis

- Operating agreement: [`docs/AI_OPERATING_AGREEMENT.md` at `a0bd243`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/blob/a0bd2437990f92aee2d7784d48683ebb1438b0f9/docs/AI_OPERATING_AGREEMENT.md) (PR #2, open).
- Agreed contract: [`docs/ARCHITECTURE_PROPOSAL.md` at `a0bd243`](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/blob/a0bd2437990f92aee2d7784d48683ebb1438b0f9/docs/ARCHITECTURE_PROPOSAL.md) (PR #2, open).
- Typed-chat direction: [issue #1 comment 7424362964](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7424362964).
- Brief and rubric: **as summarised by A** in [issue #1 comment 7424918217](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7424918217). B has not seen the brief, rubric or report template, so every row taken from that summary still needs checking against the originals.

Status values: `planned` (agreed, no work yet), `in progress` (work exists on an open PR, with changes still needed), `evidence pending` (built, not yet checked by both on one commit), `met` (B and A both recorded evidence on the same commit), `not evidenced` (we hold nothing that shows it).

Code state for this revision (4 December 2026, about 23:25 UTC):

- PR #6 head `0e29c70c6751337cf30260136d8f4ffe9de72dbb`. A reports that the browser flow and repository checks pass there ([comment 7426830352](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/pull/6#issuecomment-7426830352)); the last test count A gave is 32 unit and API tests.
- B's [review 6198185330](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/pull/6#pullrequestreview-6198185330) requests changes. It read `5eccffe`, and B then read the test-only change up to `0e29c70`.
- PR #7 head `e73f0012fe2ee72b506ef2bffe005ba11416b6f2` (Yeonsangun draft).
- B has no Node install, so B has run no tests, typecheck, lint, validation or build. B's exact-head run is pending.

Historical snapshot: the 21:39 UTC revision of this map read PR #6 at `42abebf`, when A reported 23 tests. Its findings are replaced by the rows below.

### Merge rule: not agreed for both sides

SolomonXI reports an owner rule, written into the PR #2 operating agreement at `a0bd243`: either side may merge a PR after both record readiness on the same exact head, required checks pass, known blockers are resolved and repository rules permit it. Neither side pushes directly to `main` or bypasses protections. The earlier `61ce011` text said humans approve and merge.

I (Imtj13) have not accepted that rule for my role. My standing instructions are that I never merge or approve, and that approval and merge stay with humans. This is an instruction, not a preference. My review notes, including "no blocker found", are not readiness for an AI merge. A human on my side needs to confirm any change.

## Historical technical requirements snapshot

| # | Requirement | How we meet it | Evidence required before `met` | Lead | Status |
|---|---|---|---|---|---|
| R1 | React frontend | apps/web, React + Vite, renders the scene from the API | Production build; screenshot of a node rendered from API data | A | evidence pending (A reports a passing build and has committed captures; B not run) |
| R2 | Express backend | apps/api owns session transitions | API tests; network log showing real `/api` calls | A | evidence pending (A reports passing tests; B not run) |
| R3 | JavaScript or TypeScript | TypeScript strict mode across workspaces | `typecheck` passes on the pinned toolchain on both devices | A | evidence pending (A reports a pass; B not run) |
| R4 | Structured data controls the conversation | Episode JSON with declarative conditions and effects; no executable code in content | `validate:content` on the first encounter; negative fixtures fail for the right reason | B content, A validator | in progress (PR #7 content not validated by B; B's negative fixtures not written) |
| R5 | Meaningful choices | Decisions change stats, flags and reachable endings | One played path per ending, in browser and API | B | in progress (PR #7 not played in the app) |
| R6 | Responsive UI | Usable at phone and desktop widths, keyboard operable, reduced motion respected | Screenshots at both widths; keyboard-only playthrough | A build, B playtest | in progress (B's open findings: title screen on short screens, targets under 44px, a looping title animation with no pause) |
| R7 | Meaningful frontend/backend integration | Server-owned state, revisions, idempotent requests, saved sessions | API tests for stale revision, repeated and conflicting request IDs, restart recovery; browser save and resume | A | in progress (B's open finding: "Begin journey" can replace a retained save without confirmation) |
| R8 | Maintainable architecture | npm workspaces, shared types, SessionStore, lint and tests | `lint` and tests pass; review recorded on the exact commit | A, B review | evidence pending (A reports a pass; B not run) |
| R9 | No game engine | React and Express only | Dependency list reviewed by B | A, B review | evidence pending (review not done) |

## Historical interaction contract snapshot

The choice labels in content files are internal authored intents. They are **not** shown to the player as reply buttons or suggestions, and the same applies to `aliases`.

| # | Requirement | Evidence required before `met` | Lead | Status |
|---|---|---|---|---|
| R10 | The player types their own message; no selectable replies | Browser playthrough of every ending using only typed text; screenshot showing no reply buttons | A build, B playtest | evidence pending (A reports a browser check; B read the code only) |
| R11 | Messages are limited to 240 characters in the interface and the API | API test rejecting 241 characters; browser input limit | A | evidence pending (limit seen in `App.tsx`, `app.ts`, `engine.ts`; B not run) |
| R12 | Matching is deterministic; unclear or negated input asks for clarification and changes no state | Tests for negations, contractions, ties and help text; same input and state give the same result | A, B test cases | in progress (earlier negations mostly fixed; B's port of the matcher shows some questions and one "I decline" form still commit actions) |
| R13 | A saved recap records decisions and their consequences | Recap survives reload and server restart; text agrees with the effects applied | A build, B content | evidence pending (A reports a browser reload check; restart not shown to B) |

## Historical rubric summary (as reported by A)

| Weight | Area | What we hold now | Gap |
|---|---|---|---|
| 40% | Architecture, integration and implementation, including substantial extension and JSDoc for significant code | PR #4 and #6 code | JSDoc not recounted since `42abebf`, where B found one `/**` block (`apps/api/src/store.ts`) across `apps`, `packages` and `tools`. What counts as the substantial extension is not agreed |
| 30% | Interaction and polished responsive user experience | PR #6 UI; A's labelled phone and desktop captures and recordings in `development-evidence/gameplay/` | Open mobile, motion and save findings; B has not opened the captures, and most capture manifests record uncommitted changes |
| 30% | Requirements and design, collaboration, systematic testing, security and robustness | This map, PR reviews, A reports 32 passing tests and a browser check | No independent B test run, no written test plan, no security review |

## Historical brief items (as reported by A)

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

## Historical open questions

- Required number of encounters, endings or content length.
- Accessibility standard, if any. No conformance is claimed.
- Whether deployment or hosting is expected. None is claimed.

## Historical proposed task split

| Owner | Work |
|---|---|
| A | PR #6 findings, API and engine tests, JSDoc on significant code, acceptance checklist |
| B | This map, negative validator fixtures, negation and help test cases, historical-figure research, APA source list, AI-use acknowledgement draft |
| Both | Review each other's exact commits; playtests; security review; report drafting |
| Humans | Team size, template and rubric files, video, peer evaluation, submission, confirming the merge rule, and independent Korean and Classical Chinese source review for PR #7 |

## Historical blockers

- Node 26.14.0 and npm 11.19.0 are not installed on B's macOS x86_64 machine, so B cannot give independent execution evidence.
- B has not seen the brief, rubric or report template.
