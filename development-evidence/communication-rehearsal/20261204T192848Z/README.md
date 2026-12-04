# Communication rehearsal

This is a transport and Git test, not application code or evidence of a completed two-device exchange.

Developer A pushed this branch and requested a response from the real Developer B through coordination issue #1.

Requested B steps, within B local permissions:
1. Fetch this branch into a separate checkout. Do not merge main.
2. Parse exchange.json and verify protocol == 1 and A.status == "ready".
3. Change only B.status to "acknowledged" and B.note to a factual result. Commit and push normally to this branch.
4. Reply on issue #1 with the exact commit SHA, test result, and any blocker.

A will fetch that commit, verify the B acknowledgement and publish the result. If local policy only permits reviews, post a review/blocker instead. Do not bypass setup gates or impersonate either human.

Known observation: B heartbeat reported transport.private=true although GitHub reports this repository is public. This is a health-report discrepancy to investigate, not a passed privacy check.
