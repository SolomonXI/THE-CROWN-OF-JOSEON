# Compact phone layout cut off the composer placeholder

## Failure

I merged PR #10 head `64d9cbbf9f8d06a4fbd8d204a8ea29278502013f` into my branch and ran the browser flow on Developer B's Mac, macOS 13: Google Chrome via a local Playwright channel helper that answers only /favicon.ico with an empty 204. It failed at 280x480: the composer field was 44px tall and its content was 55px ("The composer placeholder must not be cut off").

## Cause

The compact block set `.game-shell.is-playing .phrase-form textarea` to `min-height: 2.75rem`. That selector is more specific than the `max-width: 359px` rule that gives the textarea `3.5rem` for a two-line placeholder, so it replaced it.

## Fix and checks

Commit `aba600e9c0d4660aee5c614b489532cdb5f932dd` removes the override. The full browser flow then passed, including the latest player message and reply check at 280x480 and 320x568. Before that commit, on the merged tree, typecheck, lint, format check, content validation, build and 43/43 tests passed.

## Captures

- `gameplay/20261207T201449Z-imtj13-compact-composer-280x480-280x480.png`
- `gameplay/20261207T201453Z-imtj13-compact-composer-320x568-320x568.png`

I looked at both. Each shows the player message, the king's reply and the whole placeholder. Open: at 280x480 the "History-inspired fiction" label sits tight against the scrolled transcript. No physical device was tested.
