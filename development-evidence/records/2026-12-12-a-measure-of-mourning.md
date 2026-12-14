# A Measure of Mourning

This eighth authored episode continues from the 1506 enthronement entry. It follows two dated entries in the Annals of King Jungjong: the seventh-day report from Gyodong that Yeonsangun was gravely ill, and the eighth-day court entry reporting his death on the sixth and debating funeral rites. The chapter identifies the illness as an epidemic disease because that is what the translated entry reports, without adding a modern diagnosis.

The player is an invented copyist who indexes the entries rather than a witness at Gyodong or in the court. Both choices at the opening preserve the distinction between a report and a response. At the funeral entry, the historical route keeps the documented debate and decision together. Only the dramatic route offers the invented private margin, and its ending explicitly says that no such note is documented. No historical person's dialogue or private emotion is invented as fact.

## Evidence and verification

- `gameplay/20261212T185706Z-solomonxi-a-measure-of-mourning-title-phone-390x844.png` shows the new chapter selected in the mobile catalogue with its authored summary. `gameplay/20261212T185708Z-solomonxi-a-measure-of-mourning-opening-phone-390x844.png` shows the first played exchange and the mobile dialogue layout. Both JSON manifests identify application revision `11cd7c59f384955616db197f205389c4a2bace6d`, confirm application files match it, and record the 390 × 844 mobile viewport.
- `npm run validate:content` validated the episode graph and enumerated the historical and dramatic route states. Both routes reached the documented ending; only the dramatic route exposed the imagined margin.
- The new unit suite checked both source URLs, the fictional framing, graph reachability, every authored alias on reachable states, and the route-gated margin.
- The full browser flow selected the chapter via the next-chapter action, opened both primary source links, played the sourced illness report and funeral-debate sequence, and reached the historical ending without browser errors.
- Full local checks: `npm run typecheck`, `npm run lint`, `npm test` (79 tests across 12 files), `npm run format:check`, and `npm run build` passed.

## Browser-run diagnostic

The first browser attempt used an already-running API process that had loaded the seven-episode catalogue before this chapter was added; its list assertion correctly failed. I then started the API on port 3302 from this working tree and a separate Vite preview on port 5190 proxied to that API. The API returned eight episodes and the complete browser flow passed against that exact preview. An initial Vite command also selected port 5175 and produced a 404 for the API health route; I discarded that run and used an explicit `--port 5190 --strictPort --bypass-lock` command. Neither failure was attributed to the game code.
