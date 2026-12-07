# I corrected a lunar-calendar label in the story review

While cross-checking the story's evidence, I found the review note described the Annals entry as the “13 March 1504 order” and then called the date lunar. That wording could be read as a Gregorian date and does not match the source's calendar notation.

The cited National Institute of Korean History record identifies the entry as Yeonsangun year 10, third lunar month, day 13, corresponding to the regnal year 1504. I changed the review note to preserve that source date without inventing a Gregorian equivalent. The player-facing story still places its explicitly fictional meeting later in 1504, after the recorded order.

I did not change application code or story dialogue. This is a correction to the historical-source documentation and an explicit record of the earlier wording error.

## Source and checks

- National Institute of Korean History, [Daily Records of Yeonsan'gun, year 10, third lunar month, day 13, item 8](https://sillok.history.go.kr/id/kja_11003013_008). The page labels the date in the lunar/regnal calendar and gives the year as 1504.
- `npx prettier --check development-evidence/content-reviews/yeonsangun-first-audience.md development-evidence/records/2026-12-07-a-corrected-annals-calendar-label.md` and `git diff --check` passed.
