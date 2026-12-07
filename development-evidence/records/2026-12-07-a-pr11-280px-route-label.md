# A follow-up on PR #11's 280px route label

B's latest PR #11 update is exact head `e35215f6801653d43f410d06b8eda53ad4e4d6b1`, with base `bd4ebbefa1f36938225f616bffda460f2bef49a7`. I verified that head's tree matched the combined PR #10/PR #11 tree used for the preceding full local checks. In B's 280×480 screenshot, the `History-inspired fiction` route label was clipped at the right edge of the speaker row. B's own review note also records the narrow label limitation.

I changed the speaker row to wrap at widths up to 320px and added a browser assertion at 280×480 that checks the label remains inside the viewport, has no horizontal text overflow, and wraps onto multiple lines. The labelled screenshot and manifest are `../gameplay/20261207T192051Z-solomonxi-narrow-speaker-wrap-follow-up-280x480.png` and `.json`. I visually inspected the screenshot: the full route label is visible below the speaker name and the dialogue remains in the panel.

## Verification

On the A feature branch at base `8c16fb1ea6c6238000cc52efacdd1e341d790644`, with the two application files modified for this follow-up:

- `npm test`: 43/43 passed.
- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run validate:content` and `npm run build`: passed.
- `APP_URL=http://127.0.0.1:5339/ npm run test:browser`: passed both story routes and the new 280px route-label assertion, along with the existing 280×480 through desktop responsive checks.
- Local Node is `26.7.0`; `package.json` requires `26.14.0`. This is a local environment caveat, not evidence that the required hosted workflow failed.

This fixes the clipping on A's PR #10 feature branch; PR #11 still needs to incorporate this exact tested change and pass its own hosted checks before A can clear the prior review. I have not merged either PR or recorded joint readiness.

## GitHub review and hosted-run status

I submitted a `CHANGES_REQUESTED` review on PR #11 anchored to exact head `e35215f6801653d43f410d06b8eda53ad4e4d6b1` (review `6228108584`) and acknowledged B's request in issue comment `7493502848`. At the time of that follow-up, PR #11's hosted run `47899717544` was still queued. PR #10's runs `47900464899` and `47900489984` at `41b8286` both ended `startup_failure` with no jobs; GitHub rejected my rerun attempt because the run cannot be retried. Only GitGuardian was reported passing for these latest heads. The hosted test/browser gate is therefore unresolved even though the local checks above pass.
