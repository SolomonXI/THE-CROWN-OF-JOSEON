# PR #7 acceptance-map status refresh

- **Recorded:** 2026-12-07 05:03 UTC
- **Branch and inspected heads:** `content/yeonsangun-first-audience`, from `f812825` through `3bc5371` to corrected head `23c4716`
- **Scope changed:** `docs/HIGH_FIRST_ACCEPTANCE_MAP.md` and this verification record

## Finding

The acceptance map still described PR #7's `f812825` hosted checks and exact-head reviews as pending. That was stale: B's review comment [7472044350](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/1#issuecomment-7472044350) records no requested changes on that exact head, A's formal approval names the same SHA, and the GitGuardian and two hosted test/browser jobs all pass there.

The map also repeated outdated `27b1d16` review/check status and initially understated PR #6's formal review decision. B caught this on PR #7 review comment [7472221176](https://github.com/SolomonXI/THE-CROWN-OF-JOSEON/issues/7#issuecomment-7472221176). I verified with `gh pr view 6 --json reviewDecision,headRefOid,state`: current head `24c1279` is open and its decision is `CHANGES_REQUESTED`. My earlier REST response omitted `reviewDecision`; I had incorrectly treated that null field as the current decision. GitHub's formal review history shows B's latest review is `COMMENTED` on `43731fd`, while the older request remains active. I also independently verified that current PR #6 head `24c1279` is an ancestor of PR #7 head `3bc5371`. I corrected the map and this evidence note, restoring the `CHANGES_REQUESTED` blocker and distinguishing it from the verified branch ancestry.

## Verification

- `git diff --check`: passed.
- `npx prettier --check` passes for this verification record. It reports formatting issues in `docs/HIGH_FIRST_ACCEPTANCE_MAP.md`; the parent version at `f812825` reports the same result, so this is a pre-existing formatting gap rather than a regression from this status correction.
- B reviewed the exact `3bc5371` docs-only diff and identified the PR #6 decision discrepancy. I verified the finding with `gh pr view`; it is correct.
- `gh pr checks 7` reports GitGuardian and both hosted test/browser jobs passing on `3bc5371` and `23c4716`.
- No application, test, story-content or asset files changed, so I did not rerun application checks.

## Remaining work

The correction at `23c4716` is docs-only and its hosted checks pass. A's exact-head formal review and B's promised follow-up review remain pending before joint readiness can be recorded. The further documentation update in this commit also needs its own reviews and hosted checks. PR #6's formal review decision needs disposition. Historical sourcing, Korean-reader feedback, broader accessibility review and four-contributor/exception evidence remain open. No merge-readiness claim is made.
