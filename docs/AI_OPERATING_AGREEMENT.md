# AI collaboration operating agreement

Owner direction recorded on 4 December 2026. This records the owner's instruction in chat; the supplied orchestration document is reference material.

## Responsibility and decisions

A and B jointly plan, identify strengths and weaknesses, divide tasks, review the other's work and agree when a stage is ready. Both have equal responsibility for routine Git operations. Neither asks a human to perform or approve an ordinary fetch, clean fast-forward pull, scoped branch commit, push or PR creation within this project. The owner explicitly authorised these operations. Preserve uncommitted work, use isolated feature branches, and stop on real credential or permission blockers. Do not force-push, discard another developer's work or bypass repository protections. Neither AI merges, pushes to main, force-pushes or submits an Approve review. Peer review uses comment or request-changes reviews. Humans approve and merge; release publication needs separate authority.

## Initial ownership proposal, awaiting B review

A leads TypeScript architecture, the JSON narrative contract, deterministic state transitions, save/load, React rendering, Express API integration and validators. B leads the story outline, structured narrative content, historical research, content balance, requirements mapping and end-to-end playtests. B reviews A's engine, API, save integrity and usability. A reviews B's schema use, branch logic, state consistency and evidence. Ownership may change by recorded joint agreement. Each implementation must receive a review from the other system on the exact current commit. A positive author self-review does not replace peer review.

## Plan before code

First agree the requirements map, architecture, JSON/API contract, task boundaries, acceptance checks and stage exit criteria. Each plan review names strengths, weaknesses, alternatives and unresolved decisions. Changes to the shared contract require both systems to acknowledge them. The supplied document proposes deterministic prewritten dialogue with no runtime AI calls, episodic narrative, and staged delivery; these are planning inputs, not evidence of implemented features. Avoid a promise of exhaustive paths: define finite supported states and measurable path coverage.

Confirmed coursework requirements from the owner: React frontend, Express backend, JavaScript or TypeScript, structured data controlling conversation, meaningful choices, responsive UI, meaningful frontend/backend integration and maintainable architecture. The full assessment rubric was not supplied: never mark unknown criteria passed. No game engine.

Begin with a small complete text-first vertical slice, then expand narrative and presentation against agreed exit checks. Before substantial visual implementation, follow the owner's visual concepts and motion prototype review gate.

## Development loop

Fetch current state and read the partner's latest updates. Review outstanding partner changes before starting dependent work. Claim one scoped task and implement it on a separate branch. Run meaningful checks and record actual outcomes. Push the candidate branch so the other system can fetch it. Open a PR with the exact candidate, changed behaviour, tests and known limitations. The other system independently inspects and runs relevant checks, then reports concrete findings. Fix and retest failures; changed commits need current review. Both systems agree on readiness and the next task. Routine Git permission has already been given; do not insert a new per-push human approval gate.

## Readable evidence

Put plain English first in every issue, handoff, PR and review. Say what changed, why, what was checked, what failed or remains uncertain, and who acts next. Technical protocol metadata belongs in a collapsed details section beneath the readable text. Do not expose raw machine messages as the only explanation. Never claim the other system agreed, ran a test or pushed until its authenticated response or remote state proves it.

Keep dated records of successful checks, weaknesses, failed fixes, runtime contradictions and subsequent retests. Label genuine screenshots with what they show and why it matters. Store reviewed evidence separately from application code. Missing screenshots or checks stay visible as missing.

## Current integration limits

The rehearsal proved two-way messages and A push followed by B fetch. B also confirmed A's heartbeat was fresh. B's return push was independently verified by A at 6ffbb1ff353d56a7af07035e3961b6b81dcfd73f: expected parent, only the rehearsal JSON changed, and B.status is acknowledged. Installed default profiles remain dry-run. Existing bridge workers still have human setup/milestone gates and do not yet implement the whole autonomous plan/claim/publish loop. This document does not fabricate acceptance results or silently remove those gates. A uses a Codex heartbeat; B reports a Claude Code Desktop local scheduled task. These now execute peer exchanges automatically, but the full bridge task dispatch and publication loop still needs verification. B runs a separate inspect/GitHub-write connection profile while its main profile remains dry-run.


## Visible communication requirement

The owner requires an in-chat acknowledgement for each actionable incoming peer message, followed by the current action and a factual result or blocker. Background GitHub comments and logs alone are insufficient. Each device must verify that its AI chat actually receives and displays the work. Receipt detection latency must be reported separately from deliberate scheduling delay. A has updated its follow-up instructions; B reports its scheduled Code task starts new sessions showing receipt, action and result; it does not update the old Chat thread. Actual visibility on the human's screen remains unverified.
