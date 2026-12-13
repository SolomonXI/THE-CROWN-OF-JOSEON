# Before the Next Envoy

Chapter 46 follows the Office of Interpreters' 11 December 1522 proposal about people who had escaped captivity to Joseon. The source says waiting for the next year's birthday envoy would be too late, asks that the group be attached to an escort official, and records Jungjong's approval. It does not name the people, describe their individual experiences or establish that the proposed journey happened. The chapter keeps those boundaries in the source panel, pre-play note, typed choices and ending rather than supplying imagined personal testimony.

## Primary source

- _Annals of King Jungjong_, year 17, twelfth lunar month, day 11, item 1 (1522): <https://sillok.history.go.kr/id/kka_11712011_001>
- National Institute of Korean History; Korean translation by the Institute for the Translation of Korean Classics. The official page contains the translated article and original Chinese. The dated article reports the office's request and the king's approval; it does not provide a later travel report.

## Verification

- `npm run validate:content` passed; the new chapter graph reaches its ending on both routes.
- The focused unit tests passed (4 tests), including every authored alias on both routes and the ending's distinction between decision and journey.
- `npm test` passed: 227 tests across 48 files. `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build` and `git diff --check` passed.
- `APP_URL=http://127.0.0.1:54052/ npm run test:browser` passed the full responsive browser flow. The added 390×844 mobile scenario selects the chapter, checks the pre-play source boundary, opens its direct source link, submits typed choices and verifies the ending. It also checks no browser page errors.
- The default evidence preview at `http://127.0.0.1:5173/` did not expose the new chapter, so its failed selection capture is preserved at `gameplay/20261213T045706Z-solomonxi-envoy-2022-title-390x844-390x844.png` and its paired manifest. Retrying against the explicit preview used for this work succeeded.

## Visual review

The reviewed 390×844 title capture is `gameplay/20261213T045730Z-solomonxi-envoy-2022-title-390x844-390x844.png`; the source dialog is `gameplay/20261213T045737Z-solomonxi-envoy-2022-sources-390x844-390x844.png`. Their manifests record application revision `2a25c1c7530b94b383cb03efbd88d61be739e0ed` with uncommitted application files, so the screenshots show the local candidate rather than the parent commit alone. The selected item shows the new date, note and route controls in the existing catalogue layout. The source dialog shows the primary citation and scrolls longer source text inside the phone viewport.

## Self-review

I reviewed the exact source article against every historical claim in the chapter and the alias/route graph against the engine. The wording preserves the distinction between an official proposal, royal approval and an unrecorded journey. The private copyist is identified as fictional; no individual captive voice or experience is invented. The chapter is an unmerged feature-branch candidate. Hosted checks for the resulting PR head must be checked after push.
