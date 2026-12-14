# Typed-play help panel

## Scope

Added an in-game Help control beside the typed composer. Its modal explains that players write natural free text, the chapter checks that text against its authored actions rather than a conversational AI, unclear intent asks for clarification without advancing the scene or changing standing, and the Record and Pause controls expose decisions and source notes. Help preserves an unsent draft, does not submit a turn, and keeps suggested replies out of the interface.

The help dialog opens with its heading focused, traps Tab and Shift+Tab, closes with Escape, and returns focus to its Help trigger. Its content scrolls within the panel on short screens. The Help touch target remains 44 by 44 pixels at the smallest tested width. The composer placeholder is shortened to `Your reply…` so it stays readable with the added control on 360×640.

## Verification

- `APP_URL=http://127.0.0.1:5177/ npm run test:browser` passes the complete browser flow, including the existing 280×480, 320×568, 360×640, tablet, landscape and desktop matrix. The added checks verify help copy, no transcript or scene change, draft preservation, heading focus, keyboard trapping, Escape/focus return, 44px control size, and access to the modal heading and return action by scrolling at 320×568 and 280×480.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run validate:content`, `npm run build` and `git diff --check` pass. Vitest reports 60 passing tests across eight files; content validation reports all chapter routes and endings.
- The final screenshot pair `gameplay/20261212T131357Z-solomonxi-typed-play-help-final-phone-320x568.png` and `gameplay/20261212T131359Z-solomonxi-typed-play-help-final-tall-phone-390x844.png` has adjacent JSON manifests. Both manifests identify application revision `52f34f3122867c93b000784bc78418f828e2d9ab` and confirm application files matched that commit. The images were inspected: the 390×844 capture shows the full modal; the 320×568 view opens at the heading and the browser check verifies the remaining content and return action are reachable by scrolling.
- The first 320×568 capture, `gameplay/20261212T130403Z-solomonxi-typed-play-help-phone-320x568.png`, is retained and its manifest marks it as a failure: initial focus on the return button opened the panel scrolled past its title. The dialog now focuses its heading and automated coverage protects that opening state. Initial test iterations also exposed a 44px target shrinking at 280px and a helper-call error in the new browser test; both were corrected and the complete flow passed afterwards.
- The first browser invocation used a Vite server whose API proxy belonged to another worktree, so the selected new chapter could not start. Rerunning the isolated preview on port 5177 against this checkout's API on port 3102 passed the selected-chapter and full browser checks. These ports are local verification details, not a product requirement.
- Local verification used Node `v26.7.0`; the repository requests `26.14.0`. The earlier exact PR #22 head `0a4175bf75c8ea146ac5920bd432e0c464ee3b62` had all three hosted checks successful. This new feature commit requires a fresh hosted run after push.

## Review

The feature is committed as `52f34f3122867c93b000784bc78418f828e2d9ab` (`feat: add typed-play help and focus-safe modal`). The source changes and browser assertions were self-reviewed at that exact commit. No merge was performed.
