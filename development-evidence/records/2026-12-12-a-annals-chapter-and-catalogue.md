# Annals chapter, catalogue filtering and chapter-aware UI

## Result

Added a second playable chapter, `content/a-line-in-the-annals.json`, based on the documented 1498 order to bring Kim Il-son's draft records into the palace, the historiographers' objection to the ruler reading draft histories, their proposal to select relevant passages, and the six sealed items. The game presents a fictional junior copyist and composite senior historiographer. Its source note explicitly marks all dialogue and choices as invented and keeps the documented outcome unchanged. The reference is the National Institute of Korean History, [Annals of King Yeonsangun, year 4, seventh lunar month, day 11, item 1](https://sillok.history.go.kr/id/kja_10407011_001).

The chapter has a historical route and an explicitly dramatic route. The dramatic branch can reach a separately labelled, conditional fictional private-copy ending; the historical route cannot. A graph test checks every authored choice, both route outcomes, and the condition on the additional ending. A generated interpretive portrait is supplied at `apps/web/public/assets/senior-historiographer-interpretive.webp`; it depicts the composite fictional character, not a historical individual's likeness.

## Visual review and correction

The first captures at `115650Z` were retained as diagnostics. Reviewing them showed that the technical encounter used by browser tests appeared as the third player-facing chapter, and the HUD displayed a fixed chapter label instead of the selected story. The API now excludes episodes marked internal and orders public episodes by their authored sequence. Automated tests still load the internal fixture directly. The picker and in-game HUD now derive their titles and chapter number from the selected episode.

The reviewed follow-up captures at `120330Z` show the two public chapters in order, the selected Annals summary, the cited historical note, and the chapter 02 historian exchange at 390×844. The desktop title capture shows the same selection and chapter-aware header at 1440×900. The source note remains a scrollable panel; the phone capture shows its beginning and citation, not the full scrolled content.

An extra 320×568 capture (`120954Z`) exposed the selected three-line summary pushing the primary action below the fold. It is retained and labelled as a visual failure. The optional summary is now hidden only on short portrait screens; the reviewed `121343Z` 320×568 capture shows the entire Begin action, and `121353Z` at 390×844 confirms the selected summary remains available on a taller phone. The chapter browser flow now asserts both responsive states. An earlier attempt (`120919Z`) used the default port 5173, which belonged to another worktree and did not have this chapter. Its manifest and diagnostic image are retained as a failed preview-URL setup, not as evidence about the feature. Later captures use the isolated preview URL explicitly.

All reviewed PNGs have adjacent manifests under `development-evidence/gameplay/`. Captures at `120330Z` use isolated local preview `http://127.0.0.1:5174/`, API port 3002, and identify base revision `32be4954232e5b5486591c34e4f04231a3b55c1c` plus the application changes under review. The compact-layout retests at `121343Z` and `121353Z` use the same preview, identify code revision `a1b8c4620650d4393224ad28fd64c1dfed75f25f`, and record the uncommitted CSS/test follow-up. Earlier `115650Z` and `115943Z` images remain in the evidence folder as diagnostics and intermediate review captures.

## Verification

On the isolated preview, `APP_URL=http://127.0.0.1:5174/ npm run test:browser` passed. The browser flow covered the public chapter order, internal-fixture exclusion, selected summary, chapter submission, chapter-aware HUD, sourced historical route, route guard and drama-only conditional ending, alongside the existing responsive, reduced-motion, retry and interaction checks.

After the short-phone fix, `APP_URL=http://127.0.0.1:5174/ npm run test:browser` passed again, including checks that the optional summary is hidden at 320×568, the primary action is fully visible, the preview updates at 390×844, and the desktop action remains visible. Also passed on this final code: `npm test` (52 tests across 6 files), `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build`, and `npm run validate:content`. The content validator reported 12 reachable states and 12 transitions on the historical branch, and 14 states and 14 transitions on the dramatic branch. The new story graph test covers all reachable authored aliases and verifies the gated private-copy ending.

## Environment and scope limits

The workspace ran Node.js `26.7.0`; the repository requests `26.14.0`. These local checks passed on the available version, but this is not evidence of the exact requested Node runtime. The screenshots are local previews, not hosted deployment evidence. This slice adds a chapter and fixes catalogue/UI correctness; it does not establish that the whole game is complete.
