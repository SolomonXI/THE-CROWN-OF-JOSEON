# Yeonsangun story draft: sources, invention and checks

Author: Imtj13 (Developer B), drafted with Claude Code. File: `content/first-encounter.json`. Status: draft for A's review. It keeps the id `first-encounter` so the app picks it, and it replaces the kitchen story proposed in PR #5.

## What the player meets

A junior court recorder (the player, invented) is stopped at a door by a palace attendant (invented), answers King Yeonsangun, decides whether he may read the draft, then decides what goes into the record. There are no violent scenes.

## Documented claims

All pages below are Wikipedia, read on 2026-12-04. They are a starting point, not an academic source. Before submission, check each claim against the Veritable Records (sillok.history.go.kr) or the Encyclopedia of Korean Culture. Neither was read for this draft.

| Claim | Used where | Source | Confidence |
| --- | --- | --- | --- |
| Yeonsangun ruled until a coup removed him in 1506 | help "who is the king", historical endings | [EN: Yeonsangun](https://en.wikipedia.org/wiki/Yeonsangun_of_Joseon), [KO: 연산군](https://ko.wikipedia.org/wiki/%EC%97%B0%EC%82%B0%EA%B5%B0) | Both pages agree |
| Purges in 1498 and 1504 | help "what is real" | [Korean literati purges](https://en.wikipedia.org/wiki/Korean_literati_purges) | Pages agree on the years |
| The 1498 purge began over a historian's draft record (Kim Il-son) | background only | both Yeonsangun pages, purges page | Agree in substance |
| He ordered officials to wear a sign warning them to guard their speech | attendant's first line (paraphrase), help "what is the token" | both Yeonsangun pages | Wording differs between pages, so the game quotes neither. No year found |
| He read historians' drafts, against custom | idea behind the draft scene | [KO: 연산군](https://ko.wikipedia.org/wiki/%EC%97%B0%EC%82%B0%EA%B5%B0) | One page only. Verify before relying on it |

## Invented material

The player, the attendant, the meeting, the room, the date of the meeting within 1504, every spoken line, the token worn on the attendant's chest at that moment, and all five endings. No line in the game is a quotation. Quotation marks do not appear in the story text.

## Routes

| Route | What differs |
| --- | --- |
| Historical | Two endings. Each says the player's page is invented, changes no known event, and states the 1506 removal |
| Drama | Three endings, each opening with "Invented ending." The hidden-copy choice exists only here and needs honesty 3 or more |

The scenes before the endings are the same on both routes and are invented on both. The historical route label in the app must not suggest otherwise.

## Voices and hand-offs

The attendant is hushed and practical and wants both of you to stay safe. The king is short, sharp and suspicious. The door line prepares the change of speaker to the king; the first line after the audience says the door is shut before the attendant continues. Memories record only committed actions.

## Checks

- Run: a Python port of `intentScore`, `normalise` and the graph walk from `packages/shared/src/engine.ts` on `feat/typed-chat-game-slice` at `0e29c70`. Result: no dead ends, orphans, shared aliases or unreachable endings; each alias selects its own choice. Historical 44 states, drama 49. This is a port, not the project's code.
- Not run: `npm test`, `validate:content`, `format:check`, `test:browser`, any play in a browser. This device has no Node.

## Known problems

1. Question forms still commit with the current engine: "should i give him the draft?" selects the hand-over choice (review point 3 on PR #6).
2. The app shows the kitchen matron art for any speaker other than the king, so the attendant would appear as the matron (review point 6).
3. `test:browser` expects the technical encounter, and the app prefers the id `first-encounter`, so the browser test will likely fail (review point 7).
4. The kitchen background and any "kitchen" interface copy do not fit this story.
5. The schema has no field for citations, so sources live in this file and in two help answers.

## antislop report (text only)

- R-02 no em dashes in story text: PASS
- R-16 no buzzwords: PASS
- R-17, R-36 claims have a source or are labelled invented: PARTIAL (Wikipedia only)
- R-38 nothing invented presented as fact or quotation: PASS
- Visual and accessibility rules: not applicable, no UI changed
