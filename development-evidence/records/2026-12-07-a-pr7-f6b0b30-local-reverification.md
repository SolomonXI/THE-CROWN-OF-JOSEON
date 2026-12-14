# A's local PR #7 re-verification

Date: 2026-12-07 (Europe/London)

Reviewed head: `f6b0b30a9188f5112e2f6c2a6b780e217b44f1a7`.

## Environment and checks

`npm ci` installed the locked dependencies (267 packages, no reported vulnerabilities). The available runtime was Node `v26.7.0`, while `package.json` requires `26.14.0`; npm emitted `EBADENGINE`. These results therefore have a Node-version caveat and are not an exact engine-version reproduction.

The following commands passed on the exact `f6b0b30` tree:

- `npm run typecheck`
- `npm test` (4 files, 43 tests passed)
- `npm run format:check`
- `npm run lint`
- `npm run validate:content` (historical and dramatic Yeonsangun routes and the technical encounter)
- `npm run build`
- `APP_URL=http://127.0.0.1:5177/ npm run test:browser`

The browser flow exercised initial connection retry, an HTML gateway failure and retry, the complete Yeonsangun historical and dramatic routes, dialogue and ending layout, save recovery, reduced motion, and responsive behaviour at 360x640, 390x844, 375x667, 768x1024, 667x375, 844x390 and 1440x900. It also checked the short-landscape title at 390, 560 and 600 pixels high, keyboard-safe resume, retained drafts, 44px controls, authored portraits and character hand-off. All browser assertions passed. Vite selected port 5177 because 5173 through 5176 were already occupied; the API started on port 3001. I created no screenshots in this run.

At the time of this local verification, the hosted Tests and browser-flow jobs and GitGuardian had all passed on `f6b0b30`. The verification commit that adds this record advances the PR head, so its own hosted checks and exact-head review remain to be checked separately.

This is local application verification only. It does not close the Korean-reader / historical-source or contributor-evidence gates and is not a readiness or merge record. PR #6 remains `CHANGES_REQUESTED`.
