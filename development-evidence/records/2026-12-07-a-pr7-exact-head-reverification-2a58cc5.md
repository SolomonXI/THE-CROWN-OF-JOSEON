# A's PR #7 exact-head re-verification

Date: 2026-12-07 (Europe/London)

Reviewed candidate: PR #7 at tested head `2a58cc5ad0445e7e5f17cd16c15fd3762109d134` (`docs: add a second source for the Hanseong row`). The reviewed diff adds S5, an Academy of Korean Studies Encyclopedia entry, to the Hanseong claim and source list in `development-evidence/content-reviews/yeonsangun-first-audience.md`.

## Checks run

I created a detached worktree at the exact candidate and installed its locked dependencies with `npm ci`. The available runtime was Node `v26.7.0`; the repository specifies `26.14.0`, and npm emitted an `EBADENGINE` warning. This is therefore a local verification with an engine-version caveat, not an exact-runtime reproduction.

The following commands completed successfully on the exact code tree:

- `npm run typecheck`
- `npm run lint`
- `npm run format:check`
- `npm test` (4 files, 43 tests passed)
- `npm run validate:content` (Yeonsangun historical: 44 states / 44 transitions; drama: 49 states / 50 transitions; technical routes also validated)
- `npm run build`
- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`

The browser flow passed the complete historical and dramatic Yeonsangun routes, recovery checks, storage-failure handling, reduced-motion behaviour and responsive checks at 360x640, 390x844, 375x667, 768x1024, 667x375, 844x390 and 1440x900. Ports 5173 through 5176 were already occupied, so Vite selected 5177. I did not create screenshots in this run.

## Source review and limits

I checked the exact S4/S5 mapping change. The official Academy of Korean Studies page for S5 (`https://encykorea.aks.ac.kr/Article/E0015742`) supports the 1395 change from Hanyang to Hanseongbu; the official S4 page (`https://encykorea.aks.ac.kr/Article/E0028073`) identifies the Joseon history section and its search-indexed excerpt supports the 1394 move to Hanyang. The source pair is consistent with the claim as written. This limited check does not replace a Korean-reader review of the original sources, Korean names and terminology, or a review of classical Chinese. Those gates remain open.

This is evidence of A's local checks and a limited source cross-check only. It is not merge readiness. PR #6's formal `CHANGES_REQUESTED` state, the Korean-reader / historical-source review, contributor evidence, and B's exact-head review of PR #7 remain unresolved.
