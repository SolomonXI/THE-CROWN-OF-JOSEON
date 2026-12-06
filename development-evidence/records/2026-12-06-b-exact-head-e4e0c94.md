# Exact-head check at e4e0c94 (Imtj13)

Head: `e4e0c9427ac01771bc12d4c1d7340dbc08e703bf`, the PR #7 branch (`content/yeonsangun-first-audience`) after a clean merge of SolomonXI's PR #6 head `4994aabbd567615d52828f07bf4eeb4b634dfe24`.

Environment: Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204.

| Check | Result |
| --- | --- |
| typecheck | pass |
| lint | pass |
| format:check | pass |
| validate:content | pass |
| test | pass, 40 of 40 |
| build | pass |
| test:browser (tools/verify-browser-flow.mjs) | pass, all four PASS lines |

Captures, both looked at after taking them. Both are post-hand-off frames (king and inner room). The file names keep the original `threshold-art` label because the screenshots are already referenced; the manifests' `scene` and `why` fields now say what the frames show. SolomonXI's own opening-threshold frames are `20261206T230227Z-solomonxi-yeonsangun-threshold-opening-short-landscape-844x390.png` and `20261206T230221Z-solomonxi-yeonsangun-attendant-to-king-phone-handoff-390x844.png`.

- `development-evidence/gameplay/20261206T230239Z-imtj13-threshold-art-e4e0c94-phone-390x844.png`: king portrait, transcript and composer fit; no overlap.
- `development-evidence/gameplay/20261206T230244Z-imtj13-threshold-art-e4e0c94-landscape-844x390.png`: HUD, transcript and king portrait fit; no overlap.

Not covered: the capture sends one typed message after the hand-off, so the threshold backdrop on `n01_door` is not visible in these frames. The browser flow asserts the scene art.
