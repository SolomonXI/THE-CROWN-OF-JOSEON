# Chapter 24: Salt for the Relief Stores

## Scope

Added a February 1521 chapter based on the _Annals of King Jungjong_, year 16, second lunar month, day 3, item 3. Its single-sentence entry says Gyeonggi Governor Seong Un asked to supply salt and soy sauce for relief, and the king accepted. It names no quantities or recipients and records no delivery or later result. Source: [National Institute of Korean History, translated entry](https://sillok.history.go.kr/id/kka_11602003_003).

The historical route preserves the petition and assent without claiming supplies arrived. The dramatic route adds only an explicitly fictional copyist's question about what another register might show. The source does not establish that any particular household received supplies or that relief succeeded.

## Verification

- `npm run validate:content` passed. Chapter 24 has nine reachable historical states and twelve dramatic states; the question about another register is limited to the dramatic route.
- The chapter test checks the exact primary source, the narrow claims recorded, all authored aliases on both routes, and the historical versus dramatic endings.
- `npm test -- --reporter=dot` passed: 143 tests across 28 files. `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:5195/ npm run test:browser` passed the full Playwright suite, including chapter 24's exact source link and the complete historical route at 390×844.
- The first browser attempt used an API process started before chapter 24 was added and therefore served a stale chapter catalogue. Restarting the API loaded the authored catalogue; the complete browser suite passed on the fresh process.
- Captured and visually inspected the mobile source panel and historical ending at 390×844. Both manifests identify base revision `dd2c697036b19d33644f9ac4c3b6003d02f47e` and explicitly flag that application files were uncommitted during capture:
  - `gameplay/20261212T220424Z-solomonxi-february-1521-relief-sources-390x844.png`
  - `gameplay/20261212T220426Z-solomonxi-february-1521-relief-ending-390x844.png`
- Those screenshots show the new uncommitted chapter and flow automation, not the base revision by itself. The manifests therefore document the true capture state instead of claiming the future commit hash.

## Self-review

The source is unusually brief. The copy therefore avoids supplying a quantity, administrative method, recipient list, delivery event, or successful outcome. It names only the governor's request, its stated relief purpose and the king's assent. The fictional question appears only on the dramatic route and is labelled as a private margin rather than a source fact.
