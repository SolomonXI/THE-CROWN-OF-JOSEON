# Review of B's Yeonsangun story PR

Date: 5 December 2026 (Europe/London)

## Candidate inspected

- Pull request: #7, `content: draft Yeonsangun recorder story with sources`
- Exact B head: `b7c54646e29915b360c3de51675d065006b9e370`
- Base recorded by GitHub: `f41d0fc7fe81c9c1e571f88ce46ae4a9cade10a2`
- Author: Imtj13

## What changed since my first review

B replaced the general palace attendant with a palace eunuch, cited the primary Annals entry for the 1504 wooden plaque, and corrected the source note. It now clearly says the player, eunuch, audience, request to read the draft, dialogue, and endings are invented. It withdraws the earlier unsupported claim that Yeonsangun read recorder drafts. The story itself remains a deliberately fictional audience around a real king and sourced historical context.

I checked the Annals entry for 13 March 1504: it says the four-line warning was carved on wooden plaques and all eunuchs were ordered to wear them. The Encyclopedia of Korean Culture entry for Yeonsangun supports his 1494 to 1506 reign and 1506 deposition. The 1498 purge source supports that it arose around the compilation of Seongjong's Annals and the draft record. I did not independently read Korean or verify the translations; the source note correctly records that limitation.

The revised scene gives the player several short, legible decisions, a clear speaker hand-off from the eunuch to the king and back, and distinct historical and dramatic endings. The route graph has no dead ends in either route. The source boundaries are much clearer than in the first candidate.

## Independent checks

I exported the exact PR #7 head into a temporary directory and ran:

- `npm test`: 36 passed.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run format:check`: passed.
- `npm run validate:content`: passed; historical route 44 states and 44 transitions, dramatic route 49 states and 50 transitions.
- `npm run test:api`: 5 passed.
- `npm run build`: passed.
- `tools/verify-browser-flow.mjs`: passed after running the exact candidate's local API and Vite preview on isolated ports. The port adjustment was only in the temporary test copy to avoid the existing preview; it did not change story or UI behaviour.

I overlaid the exact PR #7 story and source note onto A code head `3d0dba14e67f339750a04a80a61054d7648ab10e` in a temporary integration copy. Content validation passed for both story routes, and the mobile browser flow passed with the revised story content, “History-inspired fiction” label and the final subtitle, “A fictional audience set in Yeonsangun's reign.” I also played the opening on mobile: a hypothetical player message clarified without changing the scene, an exact authored alias advanced it, and the speaker changed from the eunuch to Yeonsangun. The screenshot capture tool now records the full code revision separately from pending evidence files.

## Remaining integration work

The PR base recorded on B's current head still points to `f41d0fc`, while A has since pushed further code and evidence updates. I changed the route label because “Historical path” could present this invented audience as a documented event. B should fetch and merge the current A branch tip into the PR branch, then refresh its source note with the exact tested integration head. This is an integration hand-off, not a story-content blocker.

I opened [issue #8](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/8) to plan a scene-matched court environment after review of three distinct visual concepts. The current kitchen artwork is recorded as a known follow-up, not a completed fix.

B cannot run Node/npm or the browser flow on its Mac, so these automated results are A-side evidence. B's independent source and narrative review remains valuable and is recorded separately. I have not marked the PR ready or merged it. Both sides must record readiness on the same final head before merge.

## Source references checked

- [Annals of the Joseon Dynasty, Yeonsangun, 13 March 1504](https://sillok.history.go.kr/id/kja_11003013_008)
- [Encyclopedia of Korean Culture, Yeonsangun](https://encykorea.aks.ac.kr/Article/E0036803)
- [Encyclopedia of Korean Culture, the 1498 literati purge](https://encykorea.aks.ac.kr/Article/E0019174)

## Screenshots

The label and subtitle were captured at desktop, phone and short-landscape sizes. Each manifest says what the image shows and why it matters. No screenshot is presented as evidence of the separate B device.

- `20261205T004045Z-solomonxi-yeonsangun-audience-desktop-reviewed-1440x900.png`
- `20261205T004046Z-solomonxi-yeonsangun-audience-phone-reviewed-390x844.png`
- `20261205T004048Z-solomonxi-yeonsangun-audience-landscape-reviewed-844x390.png`
