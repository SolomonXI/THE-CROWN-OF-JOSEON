# Chapter 26: When the Petition Reached the Ministry

## Scope and source

Added a sourced continuation of Jeju Governor Lee Un's March 1521 petition. The Annals distinguish several outcomes in the Ministry of Revenue's reply: public grain debt remission awaits a register of households and grain received; restoration of a horse-hide grain purchase is refused because hide proceeds had been assigned to military stores; specified unpaid green tangerines and ox hair are remitted; and coastal enslaved people's personal tribute is halved for two years. The entry does not establish whether these measures were later carried out or what effects followed.

Primary source: [Annals of King Jungjong, year 16, third lunar month, day 10, item 4](https://sillok.history.go.kr/id/kka_11603010_004), translated by the National Institute of Korean History and the Institute for the Translation of Korean Classics.

The player sorts the petition from its administrative answer and distinguishes a deferred decision, a refusal and specified remissions. The dramatic route may leave a fictional question for a later register; neither route invents implementation or impact.

## Verification

- `npm run validate:content` passed: 20 reachable historical states and 25 dramatic states, including the historical ending and fictional dramatic ending.
- The focused story test passed (4 tests); the full suite passed (151 tests across 30 files). `npm run validate:content`, typecheck, lint, format check, production build and `git diff --check` passed. The complete Playwright suite passed, including the 390×844 source-link and historical-route flow for this chapter.

A labelled 390×844 final-ending capture is `gameplay/20261212T223740Z-solomonxi-jeju-petition-mixed-ruling-ending-390x844.png` with its JSON manifest. I visually checked that the final index text remains readable, fits within the phone viewport, and keeps the historical/fiction boundary visible.

## Review note

The source records the ministry's response rather than a blanket royal acceptance. Story text keeps the requests and reply attributable, identifies the people and goods specified, and does not convert decisions into evidence of later practice.

The capture manifest records source revision `62edf3c4f003dbf57e6617e8c9d9d3d7e3486437` and notes that application files were uncommitted at capture time; the screenshot shows the tested working-tree candidate, which is included in the feature commit.
