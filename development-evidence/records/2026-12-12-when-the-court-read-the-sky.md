# Chapter 27: When the Court Read the Sky

## Scope and source

Added a dated continuation to March 1521. The Annals record a solar anomaly and an earthquake on the same day. Left and right chief councillors Nam Gon and Yi Yu-cheong connect the calamities to shortcomings in government and offer to resign; Chief State Councillor Kim Jeon sends a similar message. Jungjong refuses the resignations and calls for the court to correct its shortcomings together. The chapter presents that as the court's interpretation, not a modern causal account of the natural events.

Primary source: [Annals of King Jungjong, year 16, third lunar month, day 12, item 1](https://sillok.history.go.kr/id/kka_11603012_001), translated by the National Institute of Korean History and the Institute for the Translation of Korean Classics.

The player indexes the same-day reports, attributes the officials' reading and resignation offers, then distinguishes those offers from the king's refusal. The dramatic route may leave a fictional question for a later record without supplying an answer.

## Verification

- `npm run validate:content` passed for both routes: 14 reachable historical states and 18 dramatic states.
- The focused story test passed (4 tests); the full suite passed (155 tests across 31 files). `npm run validate:content` passed, including both routes (14 historical and 18 dramatic states). Typecheck, lint, format check, production build and `git diff --check` passed. The complete Playwright suite passed, including the exact source link and historical ending at 390×844.

The labelled 390×844 ending capture is `gameplay/20261212T224442Z-solomonxi-court-natural-events-ending-390x844.png` with a JSON manifest. I inspected it: the ending fits the phone view, preserves readable type and explicitly distinguishes the court's interpretation from a modern cause. The manifest records revision `7d018d0eb91115a00886f32400b285cc096296c2` with application changes uncommitted at capture; the tested candidate is included in this feature update.

## Review note

The Annals record how officials and the king interpreted the events. The story does not present that political interpretation as scientific causation or extend the source with a modern explanation.
