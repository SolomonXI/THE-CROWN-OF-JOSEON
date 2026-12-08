# Yeonsangun story draft: sources, invention and checks

Author: Imtj13 (Developer B), drafted with Claude Code. File: `content/first-encounter.json`. Status: draft, revised after A's review 6198810074. It keeps the id `first-encounter` so the app picks it, and it replaces the kitchen story proposed in PR #5.

## What the player meets

A junior court recorder (the player, invented) is stopped at a door by a palace eunuch (invented), answers King Yeonsangun, decides whether he may read the draft, then decides what goes into the record. There are no violent scenes.

## Documented claims

Sources, read on 2026-12-05 UTC through Claude Code's page-fetch subagent, which reported the Korean and classical Chinese pages in English. A reader of Korean should confirm the originals. No Korean reader has reviewed them yet.

Second check on S1, 2026-12-06 (reported by SolomonXI on issue #1, comment 7466892627): SolomonXI opened the S1 page directly. It is dated 1504-03-13, is titled as a warning text given to the eunuchs, and its published Korean translation (credited on the page to the Korean Classics Translation Institute) says four lines were carved on a wooden plaque that all eunuchs wore. SolomonXI did not check the classical Chinese nuances. This supports the plaque claim and its date. It is a reading of the official translation, not a review by a Korean reader.

Independent source check by SolomonXI, 2026-12-07: I reopened S1 and checked its page date, title, and published translation. It says that four lines were carved into a wooden plaque and all eunuchs wore it. I also checked S2 and S3 directly: S2 identifies Yeonsangun's reign as 1494 to 1506, describes the 1498 and 1504 purges, and states that the 1506 coup deposed him; S3 describes the 1498 purge's connection to the compilation of the Seongjong Annals and Kim Il-son's draft records. These institutional sources support the limited claims listed below. This check used the published Korean translation and encyclopedia entries; it is not a review of the classical Chinese text or a substitute for a Korean reader reviewing the sources and terminology.

- S1: [Annals of King Yeonsangun, 13th day, 3rd month, year 10 (1504)](https://sillok.history.go.kr/id/kja_11003013_008)
- S2: [Encyclopedia of Korean Culture, Yeonsangun](https://encykorea.aks.ac.kr/Article/E0036803)
- S3: [Encyclopedia of Korean Culture, the 1498 literati purge](https://encykorea.aks.ac.kr/Article/E0019174)
- S4: [Encyclopedia of Korean Culture, Seoul](https://encykorea.aks.ac.kr/Article/E0028073), Joseon section. Added 2026-12-07 after SolomonXI pointed out the missing mapping; I read it through Claude Code's page-fetch subagent. It says the capital moved to Hanyang in 1394 and Hanyangbu was renamed Hanseongbu the following year.
- S5: [Encyclopedia of Korean Culture, City (도시)](https://encykorea.aks.ac.kr/Article/E0015742), early Joseon section. Second source for the same row, added 2026-12-07 at SolomonXI's request (issue #1, comment 7477543538). I read it through Claude Code's page-fetch subagent. It says the capital moved to Hanyang in 1394 and Hanyang became Hanseongbu in 1395.
- S6: [Annals of King Yeonsangun, 11th day, 7th month, year 4 (1498)](https://sillok.history.go.kr/id/kja_10407011_001)
- S7: [Annals of King Yeonsangun, 13th day, 7th month, year 4 (1498), item 3](https://sillok.history.go.kr/id/kja_10407013_003)

SolomonXI found S6 and S7 and checked their published translations (issue #1, comment 7499825465). I then opened both pages on 2026-12-07 and read the published Korean translations with Claude Code. Each page also shows the classical Chinese text, which I have not reviewed. This is not a review by a Korean reader.

| Claim                                                                                                            | Used where                                                 | Source |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ------ |
| Yeonsangun reigned 1494 to 1506 and was deposed in the 1506 coup                                                 | help "who is the king", historical endings                 | S2     |
| Purges in 1498 and 1504                                                                                          | help "what is real"                                        | S2     |
| The 1498 purge arose from Kim Il-son's draft record, which officials reported to the king                        | background only                                            | S2, S3 |
| In 1498 the king ordered Kim Il-son's drafts into the palace; officials objected, then sent six excerpts         | background only                                            | S6     |
| Kim Il-son stated that he had copied Kim Jong-jik's lament for the Emperor Yi into his draft                     | background only                                            | S7     |
| In 1504 the king ordered all eunuchs to wear a wooden plaque with a four-line warning about the mouth and tongue | eunuch's first line (paraphrase), help "what is the token" | S1     |
| Hanyang became the Joseon capital in 1394 and was renamed Hanseongbu (Hanseong) the following year               | help "where am i"                                          | S4, S5 |

## Not documented

I earlier wrote that no source here showed Yeonsangun asking to read a recorder's draft. S6 corrects that for 1498: the king ordered all of Kim Il-son's drafts into the palace, the compiling officials objected that a ruler does not read draft histories, he repeated the order, and he accepted six excerpted passages. S6 does not show that he received the complete drafts. I have searched only these two Annals entries for 1498.

None of these sources shows a face-to-face request to a junior recorder, or any such request in 1504. The scene remains fiction.

## Invented material

The player, the eunuch, the meeting, the room, the date of the meeting within 1504, the request to read the player's draft, every spoken line, how the eunuch wears the plaque in this scene, and all five endings. The meeting is imagined as taking place after the order recorded for the 13th day of the third lunar month in Yeonsangun year 10 (1504). I am not asserting a Gregorian equivalent for that date. No line in the game is a quotation.

## Routes

| Route      | What differs                                                                                                            |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| Historical | Two endings. Each says the player's page is invented, changes no known event, and states the 1506 removal               |
| Drama      | Three endings, each opening with "Invented ending." The hidden-copy choice exists only here and needs honesty 3 or more |

The scenes before the endings are the same on both routes and are invented on both. The historical route label in the app must not suggest otherwise.

## Voices and hand-offs

The eunuch is hushed and practical and wants both of you to stay safe. The king is short, sharp and suspicious. The door line prepares the change of speaker to the king; the first line after the audience says the door is shut before the eunuch continues. Memories record only committed actions. The speaker id stays `attendant`; the displayed name is "Palace eunuch".

## Checks

- Candidate head: `070f3d0953217e4df05e4027db431c84c733840c` on `content/yeonsangun-first-audience` (PR #7), which includes `feat/typed-chat-game-slice` at `92c56da`. This note was updated afterwards and changes docs only.
- Run by B on `070f3d0`, in a detached checkout with Node 26.14.0: `typecheck`, `lint`, `format:check`, `validate:content`, `test` (40/40) and `build` passed. `tools/verify-browser-flow.mjs` against a local dev server on that checkout printed both PASS lines (Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper).
- Run by A on `070f3d0` (A's PR #6 record `2026-12-06-a-review-imtj13-pr7-070f3d0.md`, commit `c8e0c70`): the same checks in an isolated checkout with its own API (port 3317) and web preview (port 5178). 40/40 tests passed; content validation covered 44/44 historical and 49/50 drama states and transitions; the browser flow passed, including the Yeonsangun hand-off at phone, short-phone and landscape sizes, the 240-character composer, the saved four-choice recap and the ending. A's first run used an older preview and skipped the story scenario; A reran it on the isolated servers and does not count the first run.
- Later commits on this branch changed docs and evidence only, so the code checks above were not rerun on them.
- Run by B on the first draft: a Python port of the earlier matcher and a graph walk found no dead ends, orphans, shared aliases or unreachable endings. It was not rerun against the current engine.
- The app labels the historical route "History-inspired fiction", which matches the invented material above.
- Not done by anyone: a review of the Korean and classical Chinese originals by a Korean reader.

## Known problems

Resolved at `070f3d0`:

1. The eunuch now has a declared portrait, as does the king, and both files exist under `apps/web/public/assets/`.
2. The story uses the palace threshold background on the door scene instead of the kitchen one.

Still open:

3. The schema has no field for citations, so sources live in this file and in two help answers.
4. No Korean reader has reviewed the sources or the Korean names and terms in the story.

## antislop report (text only)

- R-02 no em dashes in changed text: PASS
- R-16 no buzzwords: PASS
- R-17, R-36 claims have a source or are labelled invented: PASS for the table above; originals not checked by a Korean reader
- R-38 nothing invented presented as fact or quotation: PASS
- Visual and accessibility rules: not applicable, no UI changed
