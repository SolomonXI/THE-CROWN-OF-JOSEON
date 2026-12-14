# High First acceptance map

This checklist translates the supplied assignment brief and marking rubric into evidence we can actually verify. The target is a high First (80%+); no software or report can guarantee a mark. A criterion stays **open** until its evidence exists and has been reviewed.

## Weighted assessment criteria

| Rubric area                            | Weight | High First evidence we need                                                                                                                                                                                                                                               | Current status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| System architecture and implementation |    40% | A coherent, justified React + Express architecture; clear frontend/API integration; structured authored data drives deterministic dialogue; meaningful depth beyond a minimal demo; maintainable modules; useful JSDoc for significant functions, components and modules. | **In progress.** PR #7 combines A's React + Express app with B's Yeonsangun episode and structured deterministic dialogue. Exact heads, local checks, hosted checks and review states are listed under **Current status snapshot** below. Korean-reader and historical-source review remain open. SolomonXI documented the core engine, API, session storage and main React app/error-handling entry points. This was a focused audit, not a claim that every helper or component has JSDoc.                                                                                                                                                                                    |
| User experience and interaction design |    30% | An engaging, coherent and polished game-like experience; player-written input changes story progression; varied but understandable outcomes; clear feedback; accessible and responsive PC and mobile layouts; purposeful recap and other integrated features.             | **In progress.** The combined app/story has typed-only input, a 240-character cap and a saved decision recap. A's browser flow completes both Yeonsangun routes, including the conditional hidden-copy ending, and checks the latest exchange at 360×640, 375×667, 390×844, 768×1024, 667×375, 844×390 and 1440×900. It also checks touch targets, resize behaviour, keyboard-visible focus, dialog focus trapping and Escape return focus. Labelled phone and short-landscape captures exist; broader visual review remains open. The keyboard assertions and their test correction are recorded in `development-evidence/records/2026-12-07-a-dialog-keyboard-regression.md`. |
| Software engineering practice          |    30% | Traceable requirements and scope decisions; meaningful GitHub collaboration; systematic tests; documented failures and fixes; robust input, persistence, accessibility and error handling; clear QA evidence.                                                             | **In progress.** SolomonXI and Imtj13 each ran the 43 tests, both-route browser flow, typecheck, lint, format, content validation and production build on PR #7 code head `fd3b864`, and all passed (see **Current status snapshot**). Historical-source and Korean-reader feedback remain open. Team participation is unresolved: the brief expects four contributors; the owner reports two currently active and two absent. An absence note alone is not evidence of a unit-leader-approved exception.                                                                                                                                                                       |

## Current status snapshot

I (Imtj13) checked these states on GitHub on 7 December 2026, before committing this update. They go stale when either branch moves, so recheck them before relying on them. The commit that carries this update needs its own hosted checks and exact-head review.

| Item                  | PR #6                                                   | PR #7                                                           |
| --------------------- | ------------------------------------------------------- | --------------------------------------------------------------- |
| Head checked          | `b1c430e`                                               | `fd3b864`                                                       |
| Hosted checks         | Both "Tests and browser flow" runs and GitGuardian pass | Both "Tests and browser flow" runs and GitGuardian pass         |
| GitHub review state   | `CHANGES_REQUESTED`                                     | `APPROVED` (SolomonXI, review `6218178128` on `fd3b864`)        |
| Imtj13 comment review | No code blocker (review `6218274325`)                   | No code blocker (comment `7476926708`); this is not an approval |

- PR #7 contains PR #6 up to `dfb0abc`. The two later PR #6 commits (`6f62709`, `b1c430e`) change evidence records only and are not in PR #7.
- Local checks on `fd3b864`: SolomonXI ran them on Node 26.7.0 (record `development-evidence/records/2026-12-07-a-pr7-fd3b864-independent-verification.md`, on the PR #6 branch). I ran them on macOS 13 with Node 26.14.0 (comment [7476826654](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7476826654)); my browser flow ran on the same content just before I committed it.
- Neither local run captured screenshots.
- Still open: a human decision on the PR #6 review state, Korean-reader and historical-source review, and contributor evidence or a unit-leader exception.

## Product and interaction acceptance

- [x] React frontend and Express backend are present and connected through session and turn APIs.
- [x] Conversation content is structured and the runtime dialogue is deterministic. No generative model is required to run the story.
- [x] Players type their own messages; the game does not offer suggested-reply buttons.
- [x] Player messages are capped at 240 characters in the interface and API.
- [x] Decisions and their character consequences are retained in the saved session recap.
- [x] The first playable story is about Yeonsangun, not a fictional stand-in. The complete episode is implemented and exercised in the browser; invented lines are labelled as authored dramatisation and are not presented as exact historical quotations. This closes the story-identity requirement only; source interpretation and Korean-reader review remain open below.
- [ ] Immersion is treated as a core design goal: each character has a recognisable voice, motives, knowledge and emotional register; conversations have varied pacing and consequences; changes between a character, another character and a group are clearly staged; ambient sound and scene cues support the moment rather than making the experience feel like a generic bot.
- [ ] Historical events, dates and framing are fact-checked against cited academic or institutional sources. The historically documented and dramatic routes must clearly distinguish fact from invention.
- [ ] Negation, ambiguity, short help wording and paraphrases never commit an unintended action. The deterministic matcher has campaign-wide regression coverage for every authored alias at every reachable state on both routes, including clear action framing, added uncertainty and added negation. See `development-evidence/records/2026-12-14-a-deterministic-text-framing.md` for the latest exact-head verification. Source interpretation, specialist history review and Korean-reader review remain separate quality checks.
- [x] A resize preserves an older transcript reading position; sending a new line returns the view to the latest player/character exchange.
- [x] The HUD reflects episode-provided character stats rather than a hard-coded stat name; the browser resume fixture checks two distinct stat keys.
- [x] Lost connection, stale revisions and missing/changed sessions preserve recoverable progress and give plain-language feedback. A's browser flow on `ce51300` verifies a dropped save check retains the session ID, an expired session clears its stale ID and permits a new journey, and a dropped turn keeps the draft while warning that the server may have received it. Existing checks cover stale revisions, changed story content and blocked browser storage; see `development-evidence/records/2026-12-07-a-network-loss-recovery.md` and `development-evidence/records/2026-12-07-a-html-gateway-recovery.md`.
- [ ] PC and mobile both feel like intentional play experiences. The combined story browser flow checks latest-speaker/reply fit at 360×640, 375×667, 390×844, 768×1024, 667×375, 844×390 and 1440×900. Review the complete story visually at these sizes before closing this item.
- [ ] Keyboard users can keep typing through turns, see focus, operate dialogs, close with Escape and return focus to the dialog trigger. The browser flow on code candidate `89c8db9` verifies visible keyboard focus, Tab/Shift+Tab wrapping in the pause dialog, and Escape return focus for the pause and saved-journey dialogs. B's code review is recorded at `89c8db9`; the broader accessibility review is still open. Reduced-motion behaviour remains usable.
- [x] Capture and label current-tree phone, tablet and desktop screenshots. State what each image shows and why it is relevant. These are A-side captures, including the current dramatic ending at phone and desktop sizes; B still needs independent local evidence.
- [ ] Later visual/audio polish: create distinct AI-generated character assets; add restrained idle/blink animation and character movement tied to story beats; animate a small number of meaningful environmental details; and add optional sound/voice treatment, including ElevenLabs voice acting only after the functional story is stable. Keep authored dialogue and deterministic matching as the source of story state, add captions and sound controls, honour reduced-motion and respect mobile performance. This is a later milestone, not required to prove today's text-first slice.

## Engineering and evidence acceptance

- [x] The conversation engine and Express API have automated tests; the 43-test local run passed for both SolomonXI and Imtj13 on `fd3b864`, and hosted test/browser and GitGuardian checks passed on that head.
- [x] Local typecheck, lint, both-route content validation and production build passed for both SolomonXI and Imtj13 on `fd3b864`.
- [x] A focused JSDoc audit documents significant exported engine/API functions, React components, public story-data contracts and non-obvious state transitions; routine local helpers are not individually annotated.
- [x] Add integration and browser coverage for the real historical route. A's isolated local browser run completed both Yeonsangun routes and checked recap, save recovery, responsive layouts, keyboard dialogs, network-loss and HTML-gateway feedback, initial-story retry and reduced motion from verification checkout `89c8db9` (application code `e86e488`); SolomonXI's later isolated run on `fd3b864` also passed.
- [ ] Joint readiness on one exact PR #7 head is not recorded. SolomonXI's approval and Imtj13's no-code-blocker comment both name `fd3b864`, but the commit carrying this update moves the head and needs hosted checks and review from both. The readiness gate remains same exact head for A and B, passing required checks, resolved blockers and repository rules. Historical sourcing and Korean-reader feedback remain open; the brief's four-contributor requirement also needs evidence or unit-leader exception.
- [ ] Keep dated screenshots, test results, regressions, failures, fixes and retests in the separate `development-evidence/` folder. Do not label a test or screenshot as current if it predates the code under review.
- [ ] Preserve the team's equal review process: authoring does not count as review; each PR needs the other system's review on the exact latest head.
- [ ] Resolve team participation with the unit leader early if two members remain inactive. Record any formal exception and the actual contributions; do not imply approval that has not been given.

## Coursework deliverables and dates

The assignment brief gives the final deadline as **15 December 2026 at 12:00**. The owner's internal stages are: rough draft by 6 December, improved version by 9 December and final visual polish by 10 December.

- [ ] Submit a ZIP containing the full source code.
- [ ] Submit the group report as a PDF, using the supplied template, within the 12-page limit excluding references. Cover requirements, architecture and decisions, conversation design/data/logic, UX, QA/security/robustness, GitHub workflow and acknowledged AI assistance.
- [ ] Submit the individual peer-evaluation PDF.
- [ ] Produce a video that is exactly six minutes, not over the limit and not substantially shorter.
- [ ] Use APA references for historical sources, research and any external assets.
- [ ] Capture an end-to-end playthrough showing a typed action, its changed response/state, the recap and both PC and mobile views.

## Historical source starting points

These references support initial framing only. The story author must cite the facts used in the episode and check them against the original historical records where practical.

- Academy of Korean Studies, Encyclopedia of Korean Culture, [Yeonsangun (연산군)](https://encykorea.aks.ac.kr/Article/E0036803). Scholarly reference for identity, reign and historical background.
- National Institute of Korean History, [Yeonsangun](https://contents.history.go.kr/mobile/kc/view.do?code=kc_age_30&levelId=kc_n307100). Institutional overview and context.
- Korea.net, [The Annals of the Joseon Dynasty](https://www.korea.net/K-InfoHub/SubMainDetail/view?articleId=4020&headwordCd=50&headwordGroupCd=23&pageIndex=1). Official introduction to the primary historical record.

## Current cross-system work split

A owns the deterministic engine, API/session safety, React implementation and cross-checking B's story against the schema and evidence. B owns the requirements map, historical research, Yeonsangun story/content, and cross-checking A's engine, API and interface. Both review the exact current commit, run what their environment supports, and report the result plainly. Tasks can be exchanged by agreement; neither side is the other's lead.
