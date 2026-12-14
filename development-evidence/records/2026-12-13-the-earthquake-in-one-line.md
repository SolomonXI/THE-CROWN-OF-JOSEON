# The Earthquake in One Line

Chapter 45 continues the 16 December 1521 record with a one-sentence report that an earthquake occurred in Haeju, Hwanghae Province. The official Annals article does not describe duration, scale, injuries or damage. This chapter treats that brevity as a limit of the surviving entry, not as proof that the earthquake had no consequences.

The imagined copyist, index and private exchange are disclosed as dramatisation. The player's choices preserve the place in the heading and prevent a claim about effects from being inferred from missing detail.

## Primary source

- _Annals of King Jungjong_, year 16, twelfth lunar month, day 16, item 4 (1521): <https://sillok.history.go.kr/id/kka_11612016_004>
- National Institute of Korean History; Korean translation by the Institute for the Translation of Korean Classics. The translated article and original Chinese were read in the official browser edition on 13 December 2026. The original line reads: "黃海道 海州 地震".

## Verification

- `npm run validate:content` passed; both route graphs reach the authored ending.
- The focused unit test passed (4 tests), checking source metadata, both routes' aliases and the ending's evidence limit.
- `npm test` passed (223 tests across 47 files); typecheck, lint, format check, production build, content validation and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:54042/ npm run test:browser` passed. The mobile chapter flow verifies selection, pre-play note, exact primary source, typed choices and the ending's limit on missing details. The full suite also passed its responsive, storage-recovery, keyboard and reduced-motion checks.

Mobile screenshots at 390 × 844:

- [`earthquake-title`](../gameplay/20261213T044619Z-solomonxi-earthquake-title-390x844.png)
- [`earthquake-sources`](../gameplay/20261213T044621Z-solomonxi-earthquake-sources-390x844.png)

The capture manifests record the tested local preview revision and note that application files were uncommitted during capture. The screenshots document that working-tree preview rather than representing the parent commit alone. Visual inspection confirmed the selected chapter and note fit the phone layout and that the source panel shows the primary article context.
