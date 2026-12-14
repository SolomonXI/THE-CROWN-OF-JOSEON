# Announce changing standing values to assistive technology

## Initial failure

At A's application revision `298c44119b0bd4b53c6d8b2e5f3f01886353620b`, I added a browser regression for the stat change caused by typing `I can bring the ledger`. The test failed because `.stat-strip` had no `aria-live` attribute (`null`, expected `polite`). Sighted players saw the new value, but a screen reader had no polite live region to announce the changed standing. I classify this as a **medium accessibility failure**: it hid consequence feedback from assistive-technology users without blocking the game flow.

## Fix and retest

I added `aria-live="polite"` to the character-standing strip and kept the browser assertion that the typed action changes favour from 5 to 10. At the retest, this test and the full suite passed:

- `npm test`: 38 tests passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: both technical routes passed validation.
- `npm run build`: passed.
- `npm run test:browser`: passed at 360×640, 390×844, 375×667, 768×1024, 844×390 and 1440×900, including the changed standing value and short-landscape checks.

The browser runner explicitly skipped its Yeonsangun-specific section because the first-encounter story is absent from A's checkout. The DOM regression verifies that the updated HUD value is inside a polite live region; I did not run a screen-reader product test.
