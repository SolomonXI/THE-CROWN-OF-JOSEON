# Summoning the Unseen Scholars

## Scope

Added chapter 15, set on 20 August 1517. The cited Annals entry records Cho
Gwangjo proposing an examination for scholars who had gathered at
Sungkyunkwan. Choi Suk-saeng cautions about people drawn by rumour; Shin
Yong-gae proposes summoning reclusive scholars, and the king agrees. The
entry's appended historian's note separately says the discussion ran close to
noon and quotes An Yun-deok's private criticism of the lengthy discussion.
The game does not say that the examination or summons was carried out.

The player is an imagined copyist arranging an index. Historical and dramatic
routes both preserve speaker attribution and the distinction between
proposals and completed events. The invented choices affect only the copyist's
index. The English is an attributed paraphrase of the Korean translation, not
an official English translation.

## Source reviewed

- [Annals of King Jungjong, year 12, eighth lunar month, day 20, item 1
  (1517)](https://sillok.history.go.kr/id/kka_11208020_001), National Institute
  of Korean History; Korean translation by the Institute for the Translation
  of Korean Classics. The entry records the scholars' proposals, the king's
  agreement, and the separate appended comment. It does not record that an
  examination or summons occurred.

## Verification

- `npm run validate:content` passed for the authored chapter and all existing
  episodes.
- `npm test -- --reporter=dot` passed: 107 tests across 19 files. Chapter
  coverage checks the source, historical limitation, all reachable aliases
  on both routes, and the proposal-versus-completion distinction.
- `npm run format:check`, `npm run lint`, `npm run typecheck` and `npm run
  build` passed.
- `APP_URL=http://127.0.0.1:5182/ npm run test:browser` passed the full
  browser flow, including the new mobile historical route, direct source link,
  end-state distinction, all earlier chapter flows, responsive viewports,
  storage recovery, reduced motion and journey export.
- The first browser attempt targeted an already-running preview on port 5173;
  it failed because that server exposed an older seven-chapter dataset. An
  isolated preview on ports 3012/5182 served this checkout's 15 chapters and
  the full rerun passed. The initial content validation also caught a source
  summary exceeding the schema's 500-character limit; it was shortened before
  the passing run.
- Inspected phone capture:
  `gameplay/20261212T200249Z-solomonxi-summoning-unseen-scholars-source-mobile-390x844.png`.
  The citation panel is legible at 390×844 and vertically scrollable; the
  linked reference continues below the fold. Its manifest records the preview,
  viewport, code revision and working-tree state.

## Self-review

The source distinguishes the king's agreement with a suggested summons from
evidence that it happened. The chapter keeps the historian's appended remark
separate from the court exchange and does not present An Yun-deok's private
criticism as a reply in the audience. No choice rewrites the historical
record.
