# Responsive transcript test setup false negative

I extended the browser test so the latest speaker and reply are checked at the required minimum-phone, phone, tablet and desktop sizes, as well as the existing short-phone and short-landscape sizes.

## Failure and cause

My first run after adding desktop to the viewport loop failed the scroll-preservation assertion: the transcript ended at `scrollTop` 78 instead of 0. I traced this to the test fixture. It tried to simulate a player reading older messages after resizing to desktop, where the short conversation fit without scrolling. That left the app correctly tracking the player as being at the bottom. On the later resize to a smaller phone, following the latest reply was expected behaviour. The failure was in the setup, not the application.

Moving the check to a short-phone viewport fixed that first case, but a later full-check batch failed once more at `91 !== 0` when the browser suite ran alongside other checks. A standalone run passed, so I replaced the scripted `scrollTop = 0` with a real wheel gesture and explicit waits for overflow, bottom position and the top reading position. This makes the test simulate the player's scroll instead of relying on an unsynchronised programmatic assignment.

## Fix and retest

I moved the older-message scenario to an overflowing 375×667 short-phone layout. The test now confirms the transcript can scroll, moves to the bottom, uses a real upward wheel action to reach the top, waits for that state, then resizes to 360×640. This preserves the scenario the assertion intends to test.

- Before correction: the older-message scroll assertion failed once with `78 !== 0` and once with `91 !== 0`.
- After correction: `npm run test:browser` passed standalone and alongside `npm test`. It includes transcript-fit checks at 360×640, 390×844, 375×667, 768×1024, 844×390 and 1440×900.
- Existing checks also confirm 44×44 touch targets at phone/tablet sizes, reduced motion, pause behaviour, decision recap, save recovery and typed-only dialogue.

I did not change application code to hide the test failure. I corrected the test setup so the app's bottom-following behaviour is evaluated against a genuine scroll position.
