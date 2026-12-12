# The Straight Brush

This ninth authored episode advances the copyist framing into 1507. The Annals record a government request to appoint compilers for Yeonsangun's daily record, including an explicit concern that fear and past favour could prevent fair writing. A second dated entry orders the history office opened to compile that record. The chapter follows those two sources without claiming that the fictional apprentice attended either event or that the entries document the work at a particular desk.

The historical route keeps the appointment and later opening as separate dated acts. The dramatic route may add a clearly invented margin asking how a history can remain impartial under scrutiny; the ending says that no such note is documented. No historical person's dialogue or private thoughts are invented as fact.

## Evidence and verification

- `gameplay/20261212T190933Z-solomonxi-straight-brush-title-phone-390x844.png` shows the selected chapter in the nine-entry mobile catalogue; `gameplay/20261212T190933Z-solomonxi-straight-brush-opening-phone-390x844.png` shows the opening exchange at 390 × 844. Their manifests identify application revision `ccb5bcab137a6ed874a64d52562ed3e3f43749fc`, a clean working tree and matching application files. I inspected both captures.
- `npm run validate:content` validated the story graph and enumerated reachable states for both routes.
- The new unit suite verifies the two official source URLs, the fictional framing, every authored alias across reachable states and the route-gated imagined margin. `npm test` passed with 83 tests across 13 files.
- The full Playwright browser flow passed. It checked the mobile picker and selection of chapter 9, the ordered catalogue, the 1506-to-1507 next-chapter transition, both primary-source links, and a complete historical exchange through its ending without browser errors.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `git diff --check` passed.

## Browser-run diagnostic

One initial preview started on Vite's fallback port because the first nested npm command parsed the requested port incorrectly. Its health check returned 404, so I discarded that browser run and started Vite directly with an explicit port and `--bypass-lock`; the proxy then returned the API's expected health response. The first complete browser run also exposed a stale expected catalogue order in the test after the new sequence-9 chapter was added. I corrected the expected list, reran the complete browser suite, and it passed. These were harness/startup issues, not application failures.
