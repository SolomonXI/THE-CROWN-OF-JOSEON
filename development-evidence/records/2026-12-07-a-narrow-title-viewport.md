# A checks the title screen at a narrow viewport

## Discovery and correction

I extended the short-screen title regression to include a 280×480 portrait viewport. It verifies the title content does not collide, the Begin action can be scrolled into view, and the document itself does not gain horizontal scrolling. The game shell intentionally clips its scaled decorative background, so an initial assertion against the shell's raw `scrollWidth` reported a false positive; the browser measurement showed the scaled `.world-scene` extended about two pixels beyond the shell while the page remained 280 pixels wide. I changed the assertion to check document and body width plus the shell's horizontal clipping contract.

## Evidence

- `../gameplay/20261207T181714Z-solomonxi-narrow-title-280x480-280x480.png` shows the initial title composition at 280×480. The route and Begin controls continue below the first viewport; the browser regression scrolls the Begin action into view. This is a headless Chromium viewport, not a physical handset.
- The paired manifest identifies application revision `b640f5f78a058330916f39698e209a2fc3c19d7d`; no application files changed in this test-only follow-up. The browser-test change is commit `7f80ce6f0b7070c0b0fa8bb760d67dbf0c001e1b` on `a-responsive-ui-followup-20261207`, stacked on PR #10 and PR #7.
- The first shell-width assertion failed because the transformed background was intentionally clipped. I retained the initial failure in this record and did not treat it as a user-visible page overflow.

## Verification

At the test change `7f80ce6`:

- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`: passed, including the added 280×480 title check and both complete story routes.
- `npm test`: 43/43 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- Local Node was `v26.7.0`; the repository declares `26.14.0`.

The source check does not change application code. PR #10 remains open; I have not recorded peer readiness or a merge decision. Hosted checks on this new head have not yet been checked.
