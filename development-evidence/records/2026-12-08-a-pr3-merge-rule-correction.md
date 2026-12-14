# PR #3 merge-rule correction

Reviewed the exact PR #3 head `ab44fcd63e910c270e5a2817ac5db336659e6ee3` and the current PR #2 operating-agreement text at `a0bd2437990f92aee2d7784d48683ebb1438b0f9`.

The PR #3 requirements map and description still said humans approve and merge, while the current owner rule permits either A or B to merge only after both record readiness on the identical exact head, required checks pass, known blockers are resolved, and repository rules allow it. I updated the map to reflect that rule, linked the current PR #2 agreement, removed the stale claim that the two texts disagree, and clarified that B has not replied to A's issue #1 question, so B's agreement or readiness is not being claimed. The human-only row now names the outstanding Korean and Classical Chinese source review.

Validation: documentation-only change. `git diff --check` passed. No application or browser tests were run for this documentation-only edit. No application or browser tests were run for this edit. This does not establish readiness or authorise a merge.
