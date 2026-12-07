# A checks the title screen at a narrow viewport

## Discovery and correction

I extended the short-screen title regression to include a 280×480 portrait viewport. It verifies the title content does not collide, the Begin action can be scrolled into view, and the document itself does not gain horizontal scrolling. With simulated 46px top, 42px side and 30px bottom safe-area insets, it also checks that the emblem clears the notch and the final route note remains reachable at both 280×480 and 320×568. I then checked the playable conversation at 280×480: the latest player/character exchange remains visible, the pause and decision-record buttons retain 44px touch targets, and the keyboard-focused decision-record button remains inside the viewport. The game shell intentionally clips its scaled decorative background, so an initial assertion against the shell's raw `scrollWidth` reported a false positive; the browser measurement showed the scaled `.world-scene` extended about two pixels beyond the shell while the page remained 280 pixels wide. I changed the assertion to check document and body width plus the shell's horizontal clipping contract.

## Evidence

- `../gameplay/20261207T181714Z-solomonxi-narrow-title-280x480-280x480.png` shows the initial title composition at 280×480. The route and Begin controls continue below the first viewport; the browser regression scrolls the Begin action into view. This is a headless Chromium viewport, not a physical handset.
- The paired manifest identifies application revision `b640f5f78a058330916f39698e209a2fc3c19d7d`; no application files changed in this test-only follow-up. The browser-test changes are commits `7f80ce6f0b7070c0b0fa8bb760d67dbf0c001e1b`, `e42c8b540afe93cd4a9a93af272a97e51e946595`, `43c1d3998f531ce76ad1651d3ef71e3d2ce1e164` and `2d121f8db6061bcd321a03f788020db825095063` on `a-responsive-ui-followup-20261207`, stacked on PR #10 and PR #7.
- The first shell-width assertion failed because the transformed background was intentionally clipped. I retained the initial failure in this record and did not treat it as a user-visible page overflow.

## Verification

At the test changes through `2d121f8`:

- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`: passed on the committed `2d121f8`, including the 280×480 title and gameplay layouts, 44px controls, keyboard focus visibility and reachability, both simulated safe-area sizes and both complete story routes.
- `npm test`: 43/43 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content`, `npm run build` and `git diff --check`: passed.
- Local Node was `v26.7.0`; the repository declares `26.14.0`.

The source check does not change application code. At head `10911b1`, before `43c1d39` was pushed, I checked GitHub: GitGuardian passed, the two GitHub Actions jobs were in progress, and Cursor, Vercel and Codemagic were queued. When starting the browser server for the keyboard-focus extension, Vite refused a duplicate process lock; process inspection confirmed the prior 5177 preview and API were still serving this worktree, so I ran the test against that verified preview and it passed. PR #10 remains open; I have not recorded peer readiness or a merge decision.
