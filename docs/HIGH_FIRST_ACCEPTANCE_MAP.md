# High First acceptance map

This checklist translates the supplied assignment brief and marking rubric into evidence we can actually verify. The target is a high First (80%+); no software or report can guarantee a mark. A criterion stays **open** until its evidence exists and has been reviewed.

## Weighted assessment criteria

| Rubric area                            | Weight | High First evidence we need                                                                                                                                                                                                                                               | Current status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| System architecture and implementation |    40% | A coherent, justified React + Express architecture; clear frontend/API integration; structured authored data drives deterministic dialogue; meaningful depth beyond a minimal demo; maintainable modules; useful JSDoc for significant functions, components and modules. | **In progress.** PR #6 is at `5ffeff2`; its hosted tests/browser runs and GitGuardian pass. The Yeonsangun narrative is on open PR #7 at `3a1db5e`, which targets PR #6. B recorded plain-comment readiness on that PR #7 head, while A has not recorded exact-head readiness there. Historical sourcing and Korean-reader review remain open. I documented the core engine, API, session storage and main React app/error-handling entry points. This was a focused audit, not a claim that every helper or component has JSDoc. |
| User experience and interaction design |    30% | An engaging, coherent and polished game-like experience; player-written input changes story progression; varied but understandable outcomes; clear feedback; accessible and responsive PC and mobile layouts; purposeful recap and other integrated features.             | **In progress.** The UI has typed-only input, a 240-character cap and a saved decision recap. The browser suite checks the latest speaker and reply at 360×640, 375×667, 390×844, 768×1024, 844×390 and 1440×900, plus touch targets, resize behaviour and return-to-latest after a player sends a new line. A-side screenshots cover phone, tablet and desktop. PR #7's hosted browser flow passes with the historical episode. B has recorded plain-comment readiness at exact head `3a1db5e`; A's formal approval is on an earlier head, so exact-head readiness is not yet mutual. Korean-reader review remains open. |
| Software engineering practice          |    30% | Traceable requirements and scope decisions; meaningful GitHub collaboration; systematic tests; documented failures and fixes; robust input, persistence, accessibility and error handling; clear QA evidence.                                                             | **In progress.** PR #6's exact head is `5ffeff2`; its hosted test/browser runs and GitGuardian pass. A's local 39-test, typecheck, lint, format, content-validation, build and browser-flow run was on code tree `24c1279`; commits through `5ffeff2` add evidence only. B's latest PR #6 review is at `43731fd`, before the subsequent transcript-following fix in `57946c8`; GitHub still reports `CHANGES_REQUESTED` at `5ffeff2`. The browser run on PR #6 skips Yeonsangun because that story is supplied by PR #7. Historical-source, Korean-reader and four-contributor evidence questions remain open. |

## Product and interaction acceptance

- [x] React frontend and Express backend are present and connected through session and turn APIs.
- [x] Conversation content is structured and the runtime dialogue is deterministic. No generative model is required to run the story.
- [x] Players type their own messages; the game does not offer suggested-reply buttons.
- [x] Player messages are capped at 240 characters in the interface and API.
- [x] Decisions and their character consequences are retained in the saved session recap.
- [ ] The first playable story is about Yeonsangun, not a fictional stand-in. Keep invented lines clearly labelled as authored dramatisation; never present them as exact historical quotations without a verified source.
- [ ] Immersion is treated as a core design goal: each character has a recognisable voice, motives, knowledge and emotional register; conversations have varied pacing and consequences; changes between a character, another character and a group are clearly staged; ambient sound and scene cues support the moment rather than making the experience feel like a generic bot.
- [ ] Historical events, dates and framing are fact-checked against cited academic or institutional sources. The historically documented and dramatic routes must clearly distinguish fact from invention.
- [ ] Negation, ambiguity, short help wording and paraphrases never commit an unintended action. A's current tests cover the regressions from B's review; B must re-review the exact new commit.
- [x] A resize preserves an older transcript reading position; sending a new line returns the view to the latest player/character exchange.
- [x] The HUD reflects episode-provided character stats rather than a hard-coded stat name; the browser resume fixture checks two distinct stat keys.
- [ ] Lost connection, stale revisions and missing/changed sessions preserve recoverable progress and give plain-language feedback.
- [ ] PC and mobile both feel like intentional play experiences. The technical browser fixture now checks latest-speaker/reply fit at 360×640, 390×844, 768×1024 and 1440×900, as well as short phone and landscape sizes. Review the complete historical story at those sizes before closing this item.
- [ ] Keyboard users can keep typing through turns, see focus, operate dialogs, close with Escape and return focus to the dialog trigger. Reduced-motion behaviour remains usable.
- [x] Capture and label current-tree phone, tablet and desktop screenshots. State what each image shows and why it is relevant. These are A-side captures; B still needs independent local evidence.
- [ ] Later visual/audio polish: create distinct AI-generated character assets; add restrained idle/blink animation and character movement tied to story beats; animate a small number of meaningful environmental details; and add optional sound/voice treatment, including ElevenLabs voice acting only after the functional story is stable. Keep authored dialogue and deterministic matching as the source of story state, add captions and sound controls, honour reduced-motion and respect mobile performance. This is a later milestone, not required to prove today's text-first slice.

## Engineering and evidence acceptance

- [x] The conversation engine and Express API have automated tests; A's 39-test local run passed on code tree `24c1279`. Both hosted test/browser runs pass on current PR #6 head `5ffeff2`.
- [x] A's local typecheck, lint, technical-fixture content validation and production build passed at code tree `24c1279`; hosted verification passes on `5ffeff2`.
- [ ] Add and maintain JSDoc for significant exported engine/API functions, React components and non-obvious state transitions.
- [ ] Independently verify the historical route from both systems. PR #7's browser flow passes on its current head, but B's exact-head review and a Korean-reader review of sources and terminology remain open.
- [ ] Independently inspect and test the exact candidate from both A and B. If B cannot install or run Node, record that check as pending rather than treating A's pass as B's verification.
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
