# 280px route label check failed on my Mac after the merge

I merged `41b8286adecefab1196c5d1edf4b9a8cf6891894` into my PR #11 branch. The merge had no conflicts, and typecheck, lint, format, content validation, build and 43/43 tests passed. The browser flow failed on the new 280px assertion: `{"height":11,"overflowX":false,"visible":true}` against a required height above 12.

## Cause

The CSS fix works on my Mac. The label is complete, but one line of it is 11px tall, so the `height > 12` condition depended on the platform font and did not test wrapping.

## Fix (`a974cd7`)

The check now requires the label text to occupy one line, inside the speaker row, with no horizontal overflow. With the 320px media rule disabled it fails (3 lines in a 45px column). With the rule restored the full browser flow passes.

Two earlier versions of my check were wrong and were not committed: containment alone passed with the fix disabled, and "label below the speaker name" failed with the fix enabled, because the label fits beside a short name.

## Environment and capture

Node 26.14.0. Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204.

`../gameplay/20261207T192910Z-imtj13-route-label-merged-280x480.png` and its JSON manifest show the merged state at `a974cd7`. I inspected it. I tested no physical device.
