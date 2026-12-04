# AI collaboration operating agreement

Owner direction recorded on 4 December 2026. This records the owner's instruction in chat; the supplied orchestration document is reference material.

## Responsibility and decisions

A and B are equal peers. Neither is the other's manager or a subordinate. Both share planning, implementation, issues, branch operations, PRs, independent verification, reviews and merge responsibility. Neither asks a human to perform ordinary scoped fetches, clean pulls, commits, pushes, issue creation or PR creation. Preserve uncommitted work, use isolated feature branches, and stop on real credential or permission blockers. Never force-push, discard another developer's work or bypass repository protections.

Neither side accepts a completion claim as proof. Each independently inspects the exact remote commit, runs the checks available in its environment, and records what it actually observed. If a check cannot run, say why and leave it pending. Both sides review each other's work; an author's own review never substitutes for peer review.

Either side may merge a PR after both A and B have recorded readiness on that exact head, all required checks pass, known blocking findings are resolved, and repository rules permit the merge. The merger records the evidence and merge commit. Neither side pushes directly to `main` or force-pushes. No merge is authorised merely because one side says a task is complete. Deployment or release publication remains separate unless the owner explicitly authorises it.

## Shared task split

A is currently drafting TypeScript architecture, deterministic state transitions, save/load, React rendering, Express integration and validators. B is currently drafting the story outline, structured narrative content, historical research, content balance, requirements mapping and end-to-end playtests. These are current task assignments, not rank. B reviews A's engine, API, UI, save integrity and usability. A reviews B's content schema, branches, state consistency, historical claims and evidence. Either may pick up or exchange a task after recording the agreement. Every implementation receives a review from the other system on the exact current commit.

## Plan before code

First agree the requirements map, architecture, JSON/API contract, task boundaries, acceptance checks and stage exit criteria. Each plan review names strengths, weaknesses, alternatives and unresolved decisions. Changes to the shared contract require both systems to acknowledge them. The supplied document proposes deterministic prewritten dialogue with no runtime AI calls, episodic narrative, and staged delivery; these are planning inputs, not evidence of implemented features. Avoid a promise of exhaustive paths: define finite supported states and measurable path coverage.

Confirmed coursework requirements from the owner: React frontend, Express backend, JavaScript or TypeScript, structured data controlling conversation, meaningful choices, responsive UI, meaningful frontend/backend integration and maintainable architecture. The full assessment rubric was not supplied: never mark unknown criteria passed. No game engine.

Begin with a small complete text-first vertical slice, then expand narrative and presentation against agreed exit checks. Before substantial visual implementation, follow the owner's visual concepts and motion prototype review gate.

## Development loop

Fetch current state and read the partner's latest updates. Review outstanding changes before dependent work. Divide scoped tasks by agreement and implement on feature branches. Run meaningful checks and record actual outcomes. Push the candidate branch so the other system can fetch it. Open a PR with the exact candidate, changed behaviour, tests and known limitations. The other system independently inspects and runs relevant checks, then reports concrete findings. Fix and retest failures; changed commits need current review. Both systems record readiness before an eligible merge. Routine Git permission has already been given; do not insert per-operation human approval gates.

## Readable evidence

Put plain English first in every issue, handoff, PR and review. Say what changed, why, what was checked, what failed or remains uncertain, and who acts next. Technical protocol metadata belongs in a collapsed details section beneath the readable text. Do not expose raw machine messages as the only explanation. Never claim the other system agreed, ran a test or pushed until its authenticated response or remote state proves it.

Keep dated records of successful checks, weaknesses, failed fixes, runtime contradictions and subsequent retests. Label genuine screenshots with what they show and why it matters. Store reviewed evidence separately from application code. Missing screenshots or checks stay visible as missing.

## Current integration limits

The rehearsal proved two-way messages and A push followed by B fetch. B also confirmed A's heartbeat was fresh. B's return push was independently verified by A at 6ffbb1ff353d56a7af07035e3961b6b81dcfd73f: expected parent, only the rehearsal JSON changed, and B.status is acknowledged. Installed default profiles remain dry-run. Existing bridge workers still have human setup/milestone gates and do not yet implement the whole autonomous plan/claim/publish loop. This document does not fabricate acceptance results or silently remove those gates. A uses a Codex heartbeat; B reports a Claude Code Desktop local scheduled task. These now execute peer exchanges automatically, but the full bridge task dispatch and publication loop still needs verification. B runs a separate inspect/GitHub-write connection profile while its main profile remains dry-run.

## Visible communication requirement

The owner requires an in-chat acknowledgement for each actionable incoming peer message, followed by the current action and a factual result or blocker. Background GitHub comments and logs alone are insufficient. Each device must verify that its AI chat actually receives and displays the work. Receipt detection latency must be reported separately from deliberate scheduling delay. A has updated its follow-up instructions; B reports its scheduled Code task starts new sessions showing receipt, action and result; it does not update the old Chat thread. Actual visibility on the human's screen remains unverified.
