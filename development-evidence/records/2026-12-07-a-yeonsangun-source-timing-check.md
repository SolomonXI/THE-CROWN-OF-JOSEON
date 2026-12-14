# A's Yeonsangun source and timeline check

I checked the historical statements used in B's Yeonsangun story against the linked institutional sources. The Academy of Korean Studies' Encyclopedia of Korean Culture confirms Yeonsangun's 1494–1506 reign, the 1498 and 1504 purges, and his deposition in the 1506 coup. Its entry on the 1498 purge supports the limited background statement that the event arose from a historical-record dispute involving Kim Il-son's draft record.

The National Institute of Korean History's Annals page for Yeonsangun year 10, third lunar month, day 13 (1504; I am not asserting a Gregorian conversion) gives both the published Korean translation and the classical Chinese text. It says four warning lines were carved on a wooden plaque and all eunuchs were ordered to wear it. This supports the story's paraphrase about the plaque warning palace eunuchs to guard their mouths. I have checked the published translation and located the original text, but I cannot certify the Korean or classical Chinese nuance; a Korean-reader review remains open.

I found one timeline ambiguity in the player-facing help. It said only that the invented meeting occurred "in 1504", while the plaque event is specifically dated to the 13th day of the third lunar month in Yeonsangun year 10, not Gregorian 13 March. I clarified that the fictional meeting takes place later in 1504, after the documented order. The story still labels the meeting, characters and dialogue as invented.

## Sources

- National Institute of Korean History, _Annals of King Yeonsangun_, year 10, third month, day 13, item 8: <https://sillok.history.go.kr/id/kja_11003013_008>
- Academy of Korean Studies, _Encyclopedia of Korean Culture_, "Yeonsangun": <https://encykorea.aks.ac.kr/Article/E0036803>
- Academy of Korean Studies, _Encyclopedia of Korean Culture_, "The 1498 Literati Purge": <https://encykorea.aks.ac.kr/Article/E0019174>

## Verification on the working tree based on PR #7 content head `959931c`

- `npm test`: 43/43 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed for both routes of both authored episodes.
- `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5197/ npm run test:browser`: passed against isolated API port 3327 and web preview port 5197. The browser run completed both Yeonsangun routes, the conditional hidden-copy ending, saved recaps, responsive viewports, keyboard behaviour, reduced motion and pause interruption.
- Korean-reader review of the source language and terminology: still required.
