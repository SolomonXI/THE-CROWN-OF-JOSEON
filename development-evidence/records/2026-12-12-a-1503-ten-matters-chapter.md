# A sourced chapter on the 1503 ten-matters memorial

Added **Ten Matters Before the Throne** between the 1502 palace-work request and the 1506 change of rule. It uses the _Daily Records of King Yeonsangun_, year 9, second lunar month, day 19, item 6: <https://sillok.history.go.kr/id/kja_10902019_006>. The entry records officials submitting a ten-part memorial. The chapter attributes claims about court practice and hardship to those memorialists, and it does not supply a royal answer or imply that any request was implemented.

The player is an invented copyist arranging an index, not a witness. The historical route ends with the memorial's arguments attributed or the entry's limits marked. Only the dramatic route can add an explicitly invented margin asking what followed. The previous final chapter remains last at sequence 6.

The sixth selector item made the title panel too tall for compact phone and desktop viewports. The picker now scrolls within its own panel at short portrait-phone and common desktop heights, leaving both route options and Begin available. The internal picker has contained overscroll and a thin scrollbar. Browser regressions verify the six-item catalogue, the selected final-chapter preview, and the primary action's visibility.

## Verification

- The primary-source page was inspected before authoring. It labels the item as year 9, second lunar month, day 19, item 6, and its Korean translation presents the officials' ten-point memorial. The episode paraphrases the documented submission and explicitly avoids adding the missing response.
- `npm test` — passed, 70 tests across 10 files. The new route-complete tests validate the graph and every authored alias at every reachable state, preserve attribution, and keep the imagined margin off the historical route.
- `npm run validate:content` — passed for all authored stories and routes; this episode has 7 reachable historical states / 6 transitions and 8 dramatic states / 7 transitions.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` — passed.
- `APP_URL=http://127.0.0.1:5195/ npm run test:browser` — passed the complete browser flow, including the six-chapter catalogue, selected 1503 and 1506 chapters, the primary source link, both 1503 routes, all prior stories, and the existing responsive, motion, save and recovery checks.
- The first test-authoring run caught an overly literal assertion for the words “no royal answer” and the now-stale sequence assertion for the 1506 chapter; both assertions were corrected. The first six-chapter browser pass then caught Begin below the fold on a content-note phone screen. After constraining the picker for short phones, the next pass caught the same primary-action clipping on desktop. A contained scroll region at both breakpoints fixed the issue; the full browser flow passed on the next run.
- Local verification used Node 26.7.0; the repository pins Node 26.14.0. This local version mismatch is an environment limitation, not a compatibility claim.

The phone picker and source-panel screenshots are `gameplay/20261212T145132Z-solomonxi-ten-matters-phone-picker-320x568.png` and `gameplay/20261212T145134Z-solomonxi-ten-matters-source-panel-390x844.png`. I also captured and inspected the selected final chapter at `gameplay/20261212T145237Z-solomonxi-six-chapter-picker-final-chapter-phone-320x568.png` and `gameplay/20261212T145239Z-solomonxi-six-chapter-picker-final-chapter-desktop-1440x900.png`. Their manifests identify application revision `ab3f556915125aa0d93d40168767724dc371ae90`; I inspected the visible chapter selection, source attribution, route guidance and Begin control at both final-picker viewports.

## Self-review

I checked the exact feature commit `ab3f556915125aa0d93d40168767724dc371ae90` with `git show --check` and reviewed the chapter graph, aliases, source claim boundaries, route gates and sequence ordering. The source confirms submission of the memorial and its ten matters; the text does not turn memorialists' arguments into independently established facts or invent the king's response. The title list remains reachable with six chapters at 320×568 and 1440×900, and the new route/source flow passed the complete browser test. The chapter is a candidate on the existing PR branch and remains unmerged.
