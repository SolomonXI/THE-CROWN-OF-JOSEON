# The Names Under Accusation

## Change

Added sequence 35, a sourced October 1521 chapter following the Annals' report of an alleged plot, coercive questioning, recorded executions and punishment extended to relatives, then a later court debate about whether all named people participated. The story attributes the accusation and Jungjong's later argument to their recorded speakers. It does not reenact questioning, add victim dialogue, present coerced testimony as independently verified, or claim that the later debate resolves the case. The pre-play content note names coercive questioning including beatings, executions and punishment of relatives.

The chapter cites five dated entries from the National Institute of Korean History. A phone browser flow checks the pre-play note, all five exact links and the completed historical route. The README now describes the chapter and updates the public chapter count.

## Verification

- `npm test` passed: 183 tests in 37 files.
- `npm run typecheck` passed.
- `npm run lint` passed.
- `npm run format:check` passed after Prettier fixed the new test's formatting. The first format check identified only that formatting issue.
- `npm run validate:content` passed for all chapters and both routes, including every authored alias in the new chapter.
- `npm run build` passed.
- `APP_URL=http://127.0.0.1:53912/ npm run test:browser` passed. The added phone flow verifies the disclosure, five source links, ending text and absence of page errors.
- `git diff --check` passed.
- Captured phone evidence for the title selection and content note at [`../gameplay/20261213T030545Z-solomonxi-october-1521-chapter-content-note-390x844.png`](../gameplay/20261213T030545Z-solomonxi-october-1521-chapter-content-note-390x844.png), with manifest alongside it. Also captured the sources panel at [`../gameplay/20261213T030532Z-solomonxi-october-1521-accusation-sources-390x844.png`](../gameplay/20261213T030532Z-solomonxi-october-1521-accusation-sources-390x844.png). Its five links are individually asserted by the browser flow; the viewport screenshot shows the beginning of the scrollable source list.

The first screenshot attempt used the capture tool's default URL (5173), not the isolated preview (53912), and could not select the new chapter. I removed that diagnostic and repeated the capture with `--url http://127.0.0.1:53912/`; both retained captures report success.

## Self-review

The story's choices only shape attribution and distinction stats. No route changes the documented outcomes. The historical route terminates with the record's limits; the source panel preserves the dates and attribution for each claim. All source URLs point directly to the official Annals archive. The title-screen screenshot confirms the content note appears before play at 390 × 844. The source-panel screenshot clips later citations at the viewport edge because the panel is scrollable; the browser check confirms all five links are present and count once.
