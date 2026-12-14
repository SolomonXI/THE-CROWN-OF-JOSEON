# Chapter 19: The Annalist's Margin

## Scope

Added a playable September 1520 chapter based on the 30 September entry in the *Annals of King Jungjong*. The first scene paraphrases the court's discussion of factional labels, fair judgement and frank counsel. The next scene explicitly marks the appended historian's retrospective assessment of the 1519 purge as a different voice. It attributes that assessment's positions on the young reformers, Nam Gon, Kim Jeon and Jeong Gwang-pil instead of presenting them as an eyewitness transcript or neutral verdict. The historical route indexes the source's two voices; the dramatic route adds a clearly fictional copyist's question.

The chapter is checked against the [National Institute of Korean History's 30 September 1520 entry](https://sillok.history.go.kr/id/kka_11509030_001), with Korean translation by the Institute for the Translation of Korean Classics. The chapter is an English paraphrase. The entry's retrospective note is identified as the historian's assessment, not as words spoken in the court discussion.

## Verification

- `npm run validate:content` passed for every authored chapter and both routes; chapter 19 has five reachable historical states and seven dramatic states, and the fictional margin is route-gated.
- `npm test -- --reporter=dot` passed: 123 tests across 23 files, including chapter 19 graph validation, choice-alias determinism, source attribution and route-only ending.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5183/ npm run test:browser` passed, including the exact source link and a complete historical-route playthrough at 390×844.
- Three 390×844 captures were visually inspected: the chapter selection, the source note's fiction boundary and source link, and the shift from the court discussion to the historian's retrospective voice.

## Visual evidence

- `gameplay/20261212T205826Z-solomonxi-annalists-margin-title-phone-390x844.png`
- `gameplay/20261212T205828Z-solomonxi-annalists-margin-sources-phone-390x844.png`
- `gameplay/20261212T205830Z-solomonxi-annalists-margin-first-exchange-phone-390x844.png`
