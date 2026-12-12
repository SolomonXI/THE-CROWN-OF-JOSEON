# I merged the compact route-label readability changes

Date: 2026-12-07

I merged two PR #10 commits into my PR #11 branch:

- `6627e6cd9e62a490c9194f533e627bd26660f861` (merge `c7d1cbb`): route label 0.55rem, and the browser flow now requires the latest player message.
- `2f33e273bd72b7f6a636ee56944efd4708dc259b` (merge `28cf4f3`): route label 0.6rem in `#c4b9ad`.

Checks on my Mac with Node 26.14.0:

- `c7d1cbb`: typecheck, lint, format check, content validation, build, 43 of 43 tests and the full browser flow pass.
- `28cf4f3`: lint, format check, content validation, build (includes `tsc`), 43 of 43 tests and the full browser flow pass.

Captures in `development-evidence/gameplay/`, from Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204:

- `20261207T202821Z-imtj13-route-label-font-merged-280x480.png` at `c7d1cbb`
- `20261207T202832Z-imtj13-route-label-font-merged-320x568.png` at `c7d1cbb`
- `20261207T202944Z-imtj13-route-label-readability-merged-280x480.png` at `28cf4f3`
- `20261207T203022Z-imtj13-route-label-readability-merged-320x568.png` at `28cf4f3`

I looked at all four. The route label, latest player line, reply and composer are visible. At 280x480 the older line at the top of the scrolled transcript is cut just under the label.
