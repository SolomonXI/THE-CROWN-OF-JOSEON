# A final sourced chapter for the Yeonsangun arc

Added **The Last Entry** as chapter 05, using the _Daily Records of King Yeonsangun_ entry for the second day of the ninth lunar month of 1506. The dated entry records Jungjong's enthronement at Gyeongbok Palace and Yeonsangun's demotion and transfer to Gyodong. The new chapter is an invented copyist's index, not a claim that a clerk witnessed the events. Its historical route preserves the two documented changes together; the dramatic route can add an explicitly fictional question about the court's retrospective account. The story does not alter the recorded events.

The source panel links directly to <https://sillok.history.go.kr/id/kja_11209002_001>. Its text distinguishes the dated facts from the entry's own political judgments. The historical-context panel and Help response describe the clerk, desk, index, dialogue and margin as invented.

Adding the fifth chapter exposed two picker regressions. At 320×568, the sensitive-content notice and Begin action no longer fit after the extra chapter row. At 1440×900, the real chapter summary pushed Begin below the viewport. The compact-phone layout now preserves 44px chapter controls, the complete pre-play notice, both route choices and Begin above the fold. The 1440×900 layout tightens the chapter rows while keeping them larger than 44px. I shortened the shared sensitive-content notice without removing its subject or method warning.

## Verification

- `npm test` — passed, 66 tests across 9 files, including the new episode's graph, source attribution, aliases and dramatic-only margin.
- `npm run validate:content` — passed for every authored episode and route; the new chapter has 5 reachable historical states and 6 dramatic states.
- `npm run typecheck` — passed.
- `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` — passed. The local runtime is Node 26.7.0 while `package.json` pins 26.14.0; this mismatch is recorded as an environment limitation, not a compatibility claim.
- `APP_URL=http://127.0.0.1:5194/ npm run test:browser` — passed the full flow, including fifth-chapter catalogue order, direct source link, and completed historical and dramatic routes. It also passed the existing 7-viewport conversation matrix, source/focus checks, save/recovery, route-specific saves, reduced-motion and responsive chapter-picker checks.
- The first full browser run after adding the chapter failed as expected: the new chapter fixture had not yet been added to the selection test. Once added, the fifth chapter exposed the short-phone content-note/Begin and desktop Begin clipping, both fixed above and rechecked in the passing full flow.

The first desktop visual review found that selecting chapter 05 clipped the lower edge of Begin even though the initial test only checked the default chapter. The diagnostic capture `gameplay/20261212T143702Z-solomonxi-final-chapter-picker-desktop-1440x900.png` is retained; its Playwright manifest says the capture succeeded, while this manual review records the visual failure. I strengthened the browser assertion to select chapter 05 and fit its three-line real summary, then tightened the desktop title layout and repeated the test.

The final compact-phone image is `gameplay/20261212T143911Z-solomonxi-final-chapter-warning-phone-320x568.png`; the final desktop image is `gameplay/20261212T143913Z-solomonxi-final-chapter-picker-desktop-1440x900.png`. I inspected both. The manifests identify application revision `b8282f692ec53d46b8c29fa5905babb9956e6b9c` and confirm application files matched that revision. The phone shows all five chapters, the complete death/suicide notice, both route labels and the 44px Begin control. The desktop shows the real final-chapter summary and both full route explanations, with Begin visible inside the 900px viewport.

## Self-review

I checked that the API exposes the new episode by authored sequence; each source claim is limited to the cited dated entry; the account's judgments are identified as the official narrative; the invented copyist and choices are disclosed; and the dramatic margin is not offered on the historical route. The route restrictions are covered in the story unit test and browser flow. Both title-screen captures are reviewed for the visible notice, full 44px choice rows, route selection and Begin action. The branch is a candidate and remains unmerged.
