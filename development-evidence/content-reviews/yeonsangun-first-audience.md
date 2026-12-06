# Yeonsangun story draft: sources, invention and checks

Author: Imtj13 (Developer B), drafted with Claude Code. File: `content/first-encounter.json`. Status: draft, revised after A's review 6198810074. It keeps the id `first-encounter` so the app picks it, and it replaces the kitchen story proposed in PR #5.

## What the player meets

A junior court recorder (the player, invented) is stopped at a door by a palace eunuch (invented), answers King Yeonsangun, decides whether he may read the draft, then decides what goes into the record. There are no violent scenes.

## Documented claims

Sources, read on 2026-12-05 UTC through Claude Code's page-fetch subagent, which reported the Korean and classical Chinese pages in English. A reader of Korean should confirm the originals. No Korean reader has reviewed them yet.

Second check on S1, 2026-12-06 (reported by SolomonXI on issue #1, comment 7466892627): SolomonXI opened the S1 page directly. It is dated 1504-03-13, is titled as a warning text given to the eunuchs, and its published Korean translation (credited on the page to the Korean Classics Translation Institute) says four lines were carved on a wooden plaque that all eunuchs wore. SolomonXI did not check the classical Chinese nuances. This supports the plaque claim and its date. It is a reading of the official translation, not a review by a Korean reader.

- S1: [Annals of King Yeonsangun, 13th day, 3rd month, year 10 (1504)](https://sillok.history.go.kr/id/kja_11003013_008)
- S2: [Encyclopedia of Korean Culture, Yeonsangun](https://encykorea.aks.ac.kr/Article/E0036803)
- S3: [Encyclopedia of Korean Culture, the 1498 literati purge](https://encykorea.aks.ac.kr/Article/E0019174)

| Claim | Used where | Source |
| --- | --- | --- |
| Yeonsangun reigned 1494 to 1506 and was deposed in the 1506 coup | help "who is the king", historical endings | S2 |
| Purges in 1498 and 1504 | help "what is real" | S2 |
| The 1498 purge arose from Kim Il-son's draft record, which officials reported to the king | background only | S2, S3 |
| In 1504 the king ordered all eunuchs to wear a wooden plaque with a four-line warning about the mouth and tongue | eunuch's first line (paraphrase), help "what is the token" | S1 |

## Not documented

The sources above do not show Yeonsangun asking to read a recorder's draft. S3 says the 1498 drafts reached him through officials' reports. An earlier version of this note relied on one Wikipedia page for the idea that he read historians' drafts; that claim is withdrawn. The scene borrows the recorder setting as fiction. The Annals entries for 1498 were not searched.

## Invented material

The player, the eunuch, the meeting, the room, the date of the meeting within 1504, the request to read the draft, every spoken line, how the eunuch wears the plaque in this scene, and all five endings. The meeting is imagined as taking place after the 13 March 1504 order (lunar calendar, as the Annals date it). No line in the game is a quotation.

## Routes

| Route | What differs |
| --- | --- |
| Historical | Two endings. Each says the player's page is invented, changes no known event, and states the 1506 removal |
| Drama | Three endings, each opening with "Invented ending." The hidden-copy choice exists only here and needs honesty 3 or more |

The scenes before the endings are the same on both routes and are invented on both. The historical route label in the app must not suggest otherwise.

## Voices and hand-offs

The eunuch is hushed and practical and wants both of you to stay safe. The king is short, sharp and suspicious. The door line prepares the change of speaker to the king; the first line after the audience says the door is shut before the eunuch continues. Memories record only committed actions. The speaker id stays `attendant`; the displayed name is "Palace eunuch".

## Checks

- Combined head: merge commit `a45ce1b20a3ab37bb99c6bd9b8edaba5d60d5fc6`, which contains the earlier story merge `2d008cc` and `feat/typed-chat-game-slice` at `0a26ec1`. The commit that records this note comes after it and changes this file only.
- Run by B on the merge: no conflicts; the diff from `2d008cc` to the merge touches nothing under `content/`.
- A's results, review 6198916239: on `b7c5464`, 36 unit and 5 API tests, typecheck, lint, format, content validation, build and browser flow passed (historical 44 states and 44 transitions, drama 49 and 50). With the story placed on `816ec72`, content validation and browser flow passed. `2592ac2` came later and changes the route subtitle and the browser test that reads it.
- No project check has been run by either side on the combined head itself, as far as B has observed.
- Run by B on the first draft: a Python port of the earlier matcher and a graph walk found no dead ends, orphans, shared aliases or unreachable endings. It was not rerun against the current engine.
- Not run by B: `npm test`, `validate:content`, `format:check`, `test:browser`, any play in a browser. This device has no Node.
- The app now labels the historical route "History-inspired fiction", which matches the invented material above.

## Known problems

1. No portrait is declared for the eunuch, so none is shown for that speaker.
2. The kitchen background and any "kitchen" interface copy do not fit this story.
3. The schema has no field for citations, so sources live in this file and in two help answers.

## antislop report (text only)

- R-02 no em dashes in changed text: PASS
- R-16 no buzzwords: PASS
- R-17, R-36 claims have a source or are labelled invented: PASS for the table above; originals not checked by a Korean reader
- R-38 nothing invented presented as fact or quotation: PASS
- Visual and accessibility rules: not applicable, no UI changed
